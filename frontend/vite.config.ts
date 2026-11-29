import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'fs';

export default defineConfig({
  plugins: [
      react(),
      tailwindcss(),
  ],
    server: {
        host: 'localhost',
        port: 3000,
        https: {
            key: fs.readFileSync("certs/dev-key.pem"),
            cert: fs.readFileSync("certs/dev-cert.pem"),
        },
        proxy: {
            '/api': {
                target: 'https://localhost:8000',
                changeOrigin: true,
                secure: false,
            },
        },
    },
    test: {
        environment: 'jsdom',
        setupFiles: './src/test/setup.ts',
        globals: true,
    },
})
