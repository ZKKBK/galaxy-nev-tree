import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    // Keep font files as separate cacheable requests instead of base64-inlining the small subsets.
    assetsInlineLimit: 0,
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    watch: {
      // 某些编辑器/代理会以「临时目录 + 原子改名」的方式写文件，忽略这些临时目录可避免 Windows 上 EBUSY 导致 dev server 退出。
      ignored: ['**/.esbuild-tmp/**', '**/*.tmpdir/**', '**/*.tmp'],
    },
  },
});
