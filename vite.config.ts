import { traderspost } from '@traderspost/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
    plugins: [react(), traderspost({ port: 8900 })],
    build: {
        target: 'es2024',
        sourcemap: true,
        chunkSizeWarningLimit: 1_000,
    },
    test: { include: ['test/**/*.test.{ts,tsx}'] },
})
