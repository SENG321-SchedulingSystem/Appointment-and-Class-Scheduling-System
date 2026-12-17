import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Unit-test setup. Kept in its own file (not vite.config.js) so the app build
// config stays untouched. Run with `npm test` or `npm run test:coverage`.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}'],
    setupFiles: ['./src/test/setup.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', ['lcov', { projectRoot: '..' }]],
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/main.jsx', 'src/test/**', 'src/**/*.test.{js,jsx}'],
    },
  },
})
