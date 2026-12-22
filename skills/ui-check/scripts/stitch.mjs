#!/usr/bin/env node
// Stitch 辅助脚本：处理 MCP 工具调用里不方便做的三件事——大文件上传、长时间生成、下载落盘。
// 密钥读取顺序：环境变量 STITCH_API_KEY → ~/.gemini/config/mcp_config.json 里的 stitch 配置。不会打印密钥。
//
// 用法：
//   node stitch.mjs call <工具名> '<JSON 参数>'            调用任意 Stitch MCP 工具（最长等待 9 分钟）
//   node stitch.mjs upload-design-md <projectId> <文件>     上传 DESIGN.md 并创建设计系统，输出 assetId
//   node stitch.mjs screens <projectId>                     列出页面及其 HTML / 截图文件名
//   node stitch.mjs download <projectId> <screenId> <目录>  下载页面的 screen.html 与 screen.png
//   node stitch.mjs wait <projectId> <已有页面数>           生成超时后轮询新页面（每 30 秒，最多 10 次），不要重复提交生成
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const ENDPOINT = 'https://stitch.googleapis.com/mcp';

function apiKey() {
  if (process.env.STITCH_API_KEY) return process.env.STITCH_API_KEY;
  const cfg = join(homedir(), '.gemini/config/mcp_config.json');
  if (existsSync(cfg)) {
    const key = JSON.parse(readFileSync(cfg, 'utf8')).mcpServers?.stitch?.headers?.['X-Goog-Api-Key'];
    if (key) return key;
  }
  throw new Error('找不到 Stitch 密钥：请设置环境变量 STITCH_API_KEY');
}

async function call(name, args, timeoutMs = 540000) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'X-Goog-Api-Key': apiKey() },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  const json = JSON.parse(text.startsWith('{') ? text : text.split('data:').pop());
  if (json.error) throw new Error(`${name} 失败：${JSON.stringify(json.error).slice(0, 400)}`);
  if (json.result?.isError) throw new Error(`${name} 失败：${JSON.stringify(json.result.content).slice(0, 400)}`);
  return json.result.structuredContent ?? JSON.parse(json.result.content?.[0]?.text ?? '{}');
}

const designScreens = async (projectId) =>
  ((await call('list_screens', { projectId })).screens ?? []).filter((s) => s.screenType !== 'DOCUMENT');

const brief = (s) => ({ id: s.name.split('/').pop(), title: s.title, width: s.width, height: s.height, html: s.htmlCode?.name, screenshot: s.screenshot?.name });

const commands = {
  async call(tool, json = '{}') {
    console.log(JSON.stringify(await call(tool, JSON.parse(json)), null, 1));
  },
  async 'upload-design-md'(projectId, file) {
    const up = await call('upload_design_md', { projectId, designMdBase64: readFileSync(file).toString('base64') });
    const ds = await call('create_design_system_from_design_md', {
      projectId, deviceType: 'DESKTOP', selectedScreenInstance: { id: up.id, sourceScreen: up.sourceScreen },
    });
    console.log(`设计系统已创建：assets/${ds.assetId}`);
  },
  async screens(projectId) {
    console.log(JSON.stringify((await designScreens(projectId)).map(brief), null, 1));
  },
  async download(projectId, screenId, dir) {
    const s = await call('get_screen', { name: `projects/${projectId}/screens/${screenId}` });
    mkdirSync(dir, { recursive: true });
    const html = await call('download_file', { name: s.htmlCode.name });
    writeFileSync(join(dir, 'screen.html'), html.html);
    const shot = await call('download_file', { name: s.screenshot.name });
    writeFileSync(join(dir, 'screen.png'), Buffer.from(shot.image?.data ?? shot.image, 'base64'));
    console.log(`已保存 ${dir}/screen.html、screen.png（${s.title}）`);
  },
  async wait(projectId, known = '0') {
    for (let i = 0; i < 10; i++) {
      const list = await designScreens(projectId);
      if (list.length > Number(known)) return console.log(JSON.stringify(list.map(brief), null, 1));
      await new Promise((r) => setTimeout(r, 30000));
    }
    console.log('5 分钟内没有新页面，可判定本次生成失败，再重新提交一次。');
    process.exitCode = 1;
  },
};

const [cmd, ...rest] = process.argv.slice(2);
if (!commands[cmd]) {
  console.error(`用法：node stitch.mjs <${Object.keys(commands).join(' | ')}> ...`);
  process.exit(2);
}
commands[cmd](...rest).catch((e) => {
  console.error(`✖ ${e.name === 'TimeoutError' ? '等待超时：生成可能仍在进行，用 wait 命令查询，不要重复提交' : e.message}`);
  process.exit(1);
});
