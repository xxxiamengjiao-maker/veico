import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/veico/',  // GitHub Pages 仓库名
  build: {
    outDir: '../docs',  // 输出到 docs 文件夹
    emptyOutDir: true,  // 清空输出目录
  },
  server: {
    port: 5177,
    proxy: {
      '/api': {
        target: 'http://localhost:8013',
        changeOrigin: true,
      }
    }
  }
})
