import path from 'path'
import { defineConfig, UserConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import viteCompression from 'vite-plugin-compression'

export default defineConfig(({mode}): UserConfig => {
  const env = loadEnv(mode, process.cwd())
  const {
    VITE_PORT,
    VITE_HOST,
  } = env
  const PORT: number = Number(VITE_PORT) || 8080
  const HOST: string = VITE_HOST || '0.0.0.0'
  return  {
    plugins: [
      vue(),
      viteCompression()
    ],
    server: {
      headers: {
        "Cross-Origin-Embedder-Policy": "require-corp",
        "Cross-Origin-Opener-Policy": "same-origin"
      },
      host: HOST,
      port: PORT,
    },
    build: {
      // sourcemap: true
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src')
      }
    }
  }
})

