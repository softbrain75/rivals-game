import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    port: 3000,
    open: true // 개발 서버 시작시 브라우저 자동 실행
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets'
  }
})
