import react from '@vitejs/plugin-react';
import { defaultClientConditions } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Resolve workspace packages to their TypeScript sources, no build needed.
    conditions: ['source', ...defaultClientConditions],
  },
  test: {
    environment: 'jsdom',
    include: ['packages/*/src/**/*.test.{ts,tsx}'],
    // Real-browser tests run in the apps/docs Vitest project.
    exclude: ['**/node_modules/**', '**/*.browser.test.tsx'],
    setupFiles: ['./vitest.setup.ts'],
    css: false,
  },
});
