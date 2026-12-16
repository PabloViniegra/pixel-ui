import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defaultClientConditions } from 'vite';
import { defineConfig } from 'vitest/config';

const dirname = path.dirname(fileURLToPath(import.meta.url));

const browser = (strict = false) => ({
  enabled: true,
  headless: true,
  provider: playwright(strict ? { contextOptions: { reducedMotion: 'reduce' } } : {}),
  instances: [{ browser: 'chromium' as const }],
});

const storybookProject = (theme: 'dark' | 'light', strict = false) => ({
  extends: true as const,
  plugins: [
    storybookTest({
      configDir: path.join(dirname, '.storybook'),
      // The plugin sizes the page from the viewport global; `reflow` is defined in preview.tsx.
      initialGlobals: { theme, ...(strict && { viewport: { value: 'reflow' } }) },
    }),
  ],
  define: { 'import.meta.env.PXL_STRICT': JSON.stringify(String(strict)) },
  test: { name: strict ? 'storybook-strict' : `storybook-${theme}`, browser: browser(strict) },
});

export default defineConfig({
  test: {
    projects: [
      storybookProject('dark'),
      storybookProject('light'),
      // Reflow at 320×256 and prefers-reduced-motion, checked in .storybook/preview.tsx.
      storybookProject('light', true),
      {
        // Behaviour that only trusted key presses trigger (a native <dialog> closing on Escape,
        // Shift+F10 firing contextmenu). Storybook's userEvent dispatches synthetic events, so
        // these run through Playwright's real keyboard instead.
        plugins: [react()],
        resolve: { conditions: ['source', ...defaultClientConditions] },
        test: {
          name: 'browser',
          root: path.join(dirname, '../..'),
          include: ['packages/*/src/**/*.browser.test.tsx'],
          // Real key presses go to the focused frame, so files sharing the page in parallel steal focus.
          fileParallelism: false,
          browser: browser(),
        },
      },
    ],
  },
});
