import type { Decorator, Preview } from '@storybook/react-vite';
import { useEffect } from 'react';
import { waitForAnimations } from 'storybook/preview-api';
import { findContrastIssues, findHorizontalOverflow, findMotion } from './a11y-checks.js';
import { pixelTheme } from './theme.js';
import '@pablo-v/tokens/styles.css';
import './preview.css';

// Defined by the Storybook Vitest plugin, so only set while the test runner drives the preview.
const isTestRun = import.meta.env.VITEST_STORYBOOK !== undefined;
// The decorative grid behind stories is a gradient, which leaves axe unable to rate contrast.
if (isTestRun) document.documentElement.dataset.sbTest = '';
// The storybook-strict project: reflow viewport and reduced motion.
const isStrictRun = import.meta.env.PXL_STRICT === 'true';

interface PixelUIParams {
  name?: string;
  version?: string;
}

/** Syncs the toolbar theme with `data-theme` on <html>. */
const withTheme: Decorator = (Story, context) => {
  const theme = context.globals.theme as 'light' | 'dark';
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return <Story />;
};

/** Pixel badge showing the package name + version of the component on screen. */
const withVersion: Decorator = (Story, context) => {
  const meta = context.parameters.pixelui as PixelUIParams | undefined;
  return (
    <>
      {meta?.version && context.viewMode === 'story' && !isTestRun && (
        <a
          className="sb-pxl-version"
          href={`https://www.npmjs.com/package/${meta.name}/v/${meta.version}`}
          target="_blank"
          rel="noreferrer"
          title={`${meta.name}@${meta.version}`}
        >
          <span className="sb-pxl-version__name">{meta.name}</span>
          <span className="sb-pxl-version__tag">v{meta.version}</span>
        </a>
      )}
      <Story />
    </>
  );
};

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Colour theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'dark', title: 'Dark', icon: 'moon' },
          { value: 'light', title: 'Light', icon: 'sun' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'dark' },
  decorators: [withVersion, withTheme],
  async afterEach({ parameters, viewMode }) {
    if (!isTestRun || viewMode !== 'story') return;
    // Sampled before waiting: under reduced motion nothing should still be moving.
    const moving = isStrictRun && parameters.motion !== false ? findMotion() : [];
    await waitForAnimations();
    const errors: string[] = [];
    if (parameters.contrast !== false) {
      const { issues } = findContrastIssues();
      if (issues.length > 0)
        errors.push(
          'Text contrast below WCAG 1.4.3:',
          ...issues.map(
            (i) =>
              `  ${i.selector} "${i.text}": ${i.ratio}:1 (needs ${i.required}:1), ${i.color} on ${i.background}`,
          ),
        );
    }
    if (moving.length > 0)
      errors.push('Animations still running under prefers-reduced-motion:', ...moving);
    if (isStrictRun && parameters.reflow !== false) {
      const overflow = findHorizontalOverflow();
      if (overflow.length > 0)
        errors.push('Horizontal scroll at 320 CSS px (WCAG 1.4.10 Reflow):', ...overflow);
    }
    if (errors.length > 0) throw new Error(errors.join('\n'));
  },
  parameters: {
    layout: 'centered',
    controls: { expanded: true, sort: 'requiredFirst' },
    backgrounds: { disabled: true },
    viewport: {
      options: {
        // 400% zoom of a 1280×1024 window, the WCAG 1.4.10 reflow reference.
        reflow: { name: 'Reflow (400% zoom)', styles: { width: '320px', height: '256px' } },
      },
    },
    a11y: {
      test: 'error',
      // axe's defaults stop at WCAG 2.1; wcag22aa adds target-size (2.5.8).
      options: {
        runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
      },
    },
    docs: { theme: pixelTheme },
    options: {
      storySort: {
        order: [
          'Introduction',
          'Versions',
          'Accessibility',
          'Foundations',
          'Actions',
          'Forms',
          'Feedback',
          'Data display',
          'Layout',
          'Navigation',
          'Overlays',
          'Signature',
        ],
      },
    },
  },
};

export default preview;
