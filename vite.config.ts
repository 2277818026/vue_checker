// import { fileURLToPath, URL } from 'node:url'
// import { defineConfig } from 'vite'
// import vue from '@vitejs/plugin-vue'

// export default defineConfig({
//   plugins: [vue()], // 仅保留必要插件
//   resolve: {
//     alias: {
//       '@': fileURLToPath(new URL('./src', import.meta.url))
//     }
//   }
// })

// // 项目根目录 /vite.config.ts
// import { defineConfig } from 'vite'
// import vue from '@vitejs/plugin-vue'

// export default defineConfig({
//   plugins: [vue()],
//   server: {
//     host: '0.0.0.0', // 监听所有网络接口（关键）
//     port: 5173,       // 端口可自定义
//   }
// })

// // vite.config.ts
// import { defineConfig } from 'vite'
// import vue from '@vitejs/plugin-vue'

// export default defineConfig({
//   plugins: [vue()],
//   server: {
//     host: true,
//     port: 3000
//   }
// })

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    host: true,
    port: 3000
  },
  esbuild: {
    supported: {
      "decorators": true
    },
  },
  // 关键配置：放宽构建目标
  build: {
    target: 'es2020' // 支持更多现代语法，解决module.exports问题
  },
  // 额外配置：优化依赖处理
  optimizeDeps: {
  esbuildOptions: {
    target: 'es2020',
    supported: { 
      "decorators": true
    },
  }
}
})
