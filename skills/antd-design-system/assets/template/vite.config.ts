import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 框架与组件库单独分包：业务代码更新时，用户浏览器里的 React / antd / 图表缓存仍然有效。
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1300, // antd 单独成包压缩后约 1.24 MB（gzip 约 0.4 MB），长期缓存，属正常
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (!id.includes('node_modules')) return undefined;
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
          if (/node_modules\/(antd|@ant-design\/(colors|cssinjs|cssinjs-utils|fast-color|icons|icons-svg|react-slick)|@rc-component|rc-[\w-]+|dayjs)\//.test(id)) return 'antd';
          if (/node_modules\/(recharts|victory-vendor|d3-[\w-]+|internmap)\//.test(id)) return 'charts';
          return undefined;
        },
      },
    },
  },
});
