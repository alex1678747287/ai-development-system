/**
 * 危险操作确认：标题 = 动词 + 对象 + ？；正文 = 后果 + 可否恢复 + 影响范围；
 * 确认按钮 = 标题里的动词（危险样式），默认焦点在“取消”上，防止误按回车。
 * 极高风险（删除店铺、清空数据）传 requireText，用户输入对象名称后才能确认。
 * 可撤销的批量操作优先用“撤销”提示，不弹确认（见 references/ux.md）。
 */
import { App, Flex, Input, Typography, theme } from 'antd';
import type { ReactNode } from 'react';

interface DangerOptions {
  title: ReactNode;
  content: ReactNode;
  /** 确认按钮文字，用标题里的动词，如“删除”“关闭订单” */
  okText: string;
  /** 需要用户原样输入的对象名称，输入一致才可确认 */
  requireText?: string;
  onOk?: () => Promise<unknown> | void;
}

export function useConfirmDanger() {
  const { modal } = App.useApp();
  const { token } = theme.useToken();
  return (opts: DangerOptions): Promise<boolean> =>
    new Promise((resolve) => {
      const typed = opts.requireText;
      const content = typed ? (
        <Flex vertical gap={token.marginXS}>
          {opts.content}
          <Typography.Text>
            请输入 <Typography.Text strong>{typed}</Typography.Text> 以确认
          </Typography.Text>
          <Input
            aria-label={`输入 ${typed} 以确认`}
            onChange={(e) => inst.update({ okButtonProps: { danger: true, disabled: e.target.value.trim() !== typed } })}
          />
        </Flex>
      ) : (
        opts.content
      );
      const inst = modal.confirm({
        title: opts.title,
        content,
        okText: opts.okText,
        cancelText: '取消',
        okButtonProps: { danger: true, disabled: Boolean(typed) },
        autoFocusButton: typed ? null : 'cancel',
        onOk: async () => {
          await opts.onOk?.();
          resolve(true);
        },
        onCancel: () => resolve(false),
      });
    });
}
