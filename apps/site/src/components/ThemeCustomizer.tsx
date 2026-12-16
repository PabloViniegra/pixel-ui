import {
  Badge,
  Button,
  Checkbox,
  ColorPicker,
  Field,
  Link,
  Progress,
  SegmentedControl,
  Select,
  Switch,
} from '@pablo-v/react';
import { type CSSProperties, useState } from 'react';

type Mode = 'light' | 'dark';
type Rgb = [number, number, number];

const presets = [
  { id: 'vercel', label: 'Vercel Blue', light: '#0070f3', dark: '#3291ff' },
  { id: 'emerald', label: 'Terminal Emerald', light: '#047857', dark: '#10b981' },
  { id: 'amber', label: 'CRT Amber', light: '#b45309', dark: '#ffb000' },
  { id: 'mono', label: 'Monochrome', light: '#0a0a0a', dark: '#ededed' },
] as const;

const fonts = ['Square', 'Grid', 'Circle', 'Triangle', 'Line'] as const;
type Font = (typeof fonts)[number];

const background: Record<Mode, string> = { light: '#ffffff', dark: '#000000' };

const toRgb = (hex: string): Rgb => {
  const n = Number.parseInt(hex.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const toHex = (rgb: Rgb) => `#${rgb.map((c) => c.toString(16).padStart(2, '0')).join('')}`;

const mix = (a: string, b: string, amount: number) => {
  const [x, y] = [toRgb(a), toRgb(b)];
  return toHex(x.map((c, i) => Math.round(c + ((y[i] ?? 0) - c) * amount)) as Rgb);
};

function luminance(hex: string) {
  const [r = 0, g = 0, b = 0] = toRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
}

/** Derives the accent tokens for one theme from a single colour, as tokens.css does by hand. */
function accentTokens(accent: string, mode: Mode) {
  const bg = background[mode];
  const fg =
    contrast(accent, '#ffffff') >= Math.min(4.5, contrast(accent, '#000000'))
      ? '#ffffff'
      : '#000000';
  const subtle = mix(bg, accent, mode === 'light' ? 0.09 : 0.2);
  const toward = mode === 'light' ? '#000000' : '#ffffff';
  let text = accent;
  // Subtle badges put accent text on the tinted surface, which is the harder of the two to pass.
  for (let step = 1; contrast(text, subtle) < 4.5 && step <= 20; step++) {
    text = mix(accent, toward, step * 0.05);
  }
  return {
    '--pxl-accent': accent,
    '--pxl-accent-fg': fg,
    '--pxl-accent-subtle': subtle,
    '--pxl-accent-text': text,
  };
}

const fontStack = (font: Font) =>
  `var(--font-geist-pixel-${font.toLowerCase()}, "Geist Pixel ${font}"), ui-monospace, monospace`;

function exportCss(colors: Record<Mode, string>, font: Font) {
  const block = (selector: string, mode: Mode, indent = '') =>
    [
      `${indent}${selector} {`,
      ...Object.entries(accentTokens(colors[mode], mode)).map(
        ([name, value]) => `${indent}  ${name}: ${value};`,
      ),
      `${indent}}`,
    ].join('\n');
  const fontRule =
    font === 'Square' ? '' : `\n\n:root {\n  --pxl-font-pixel: ${fontStack(font)};\n}`;
  return `${block(':root,\n[data-theme="light"]', 'light')}

${block('[data-theme="dark"]', 'dark')}

@media (prefers-color-scheme: dark) {
${block(':root:not([data-theme])', 'dark', '  ')}
}${fontRule}`;
}

function Checks({ accent, mode }: { accent: string; mode: Mode }) {
  const tokens = accentTokens(accent, mode);
  const bg = background[mode];
  const checks = [
    { label: 'Text on accent', ratio: contrast(tokens['--pxl-accent-fg'], accent), min: 4.5 },
    { label: 'Links and text', ratio: contrast(tokens['--pxl-accent-text'], bg), min: 4.5 },
    {
      label: 'Subtle badge',
      ratio: contrast(tokens['--pxl-accent-text'], tokens['--pxl-accent-subtle']),
      min: 4.5,
    },
    { label: 'Focus ring and borders', ratio: contrast(accent, bg), min: 3 },
  ];
  return (
    <ul className="theme__checks" aria-label={`Contrast in ${mode} theme`}>
      {checks.map((check) => {
        const pass = check.ratio >= check.min;
        return (
          <li key={check.label}>
            <span>{check.label}</span>
            <span className="theme__ratio">{check.ratio.toFixed(2)}:1</span>
            <Badge tone={pass ? 'success' : 'danger'} appearance="subtle" animateIn={false}>
              {pass ? 'AA' : `Needs ${check.min}:1`}
            </Badge>
          </li>
        );
      })}
    </ul>
  );
}

function Preview({ accent, mode, font }: { accent: string; mode: Mode; font: Font }) {
  const style = { ...accentTokens(accent, mode), '--pxl-font-pixel': fontStack(font) };
  return (
    <section
      className="theme__preview"
      data-theme={mode}
      style={style as CSSProperties}
      aria-label={`${mode === 'light' ? 'Light' : 'Dark'} preview`}
    >
      <p className="theme__heading">Deploy ready</p>
      <div className="theme__row">
        <Button>Promote</Button>
        <Button variant="secondary">Logs</Button>
        <Badge tone="accent" appearance="solid" animateIn={false}>
          Live
        </Badge>
        <Badge tone="accent" appearance="subtle" animateIn={false}>
          Preview
        </Badge>
      </div>
      <Progress label="Build" value={64} showValue />
      <div className="theme__row">
        <Switch label="Auto-deploy" defaultChecked />
        <Checkbox label="Notify me" defaultChecked />
      </div>
      <Link href="#theme">View deployment</Link>
      <Checks accent={accent} mode={mode} />
    </section>
  );
}

export function ThemeCustomizer() {
  const [preset, setPreset] = useState<string>('vercel');
  const [colors, setColors] = useState<Record<Mode, string>>({
    light: presets[0].light,
    dark: presets[0].dark,
  });
  const [font, setFont] = useState<Font>('Square');
  const css = exportCss(colors, font);

  const choosePreset = (id: string) => {
    const next = presets.find((p) => p.id === id);
    if (!next) return;
    setPreset(id);
    setColors({ light: next.light, dark: next.dark });
  };

  const setColor = (mode: Mode) => (value: string) => {
    setPreset('custom');
    setColors((current) => ({ ...current, [mode]: value.slice(0, 7) }));
  };

  return (
    <div className="theme">
      <div className="theme__controls">
        <Field label="Preset">
          <Select value={preset} onChange={(event) => choosePreset(event.target.value)}>
            {presets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
            {preset === 'custom' && <option value="custom">Custom</option>}
          </Select>
        </Field>
        <div className="theme__colors">
          {(['light', 'dark'] as const).map((mode) => (
            <div key={mode} className="pxl-field">
              <span className="pxl-field__label" aria-hidden="true">
                {mode === 'light' ? 'Light accent' : 'Dark accent'}
              </span>
              <ColorPicker
                label={mode === 'light' ? 'Light accent' : 'Dark accent'}
                value={colors[mode]}
                onValueChange={setColor(mode)}
              />
            </div>
          ))}
        </div>
        <div className="pxl-field">
          <span id="theme-font-label" className="pxl-field__label">
            Geist Pixel variant
          </span>
          <SegmentedControl
            aria-labelledby="theme-font-label"
            options={fonts.map((f) => ({ value: f, label: f }))}
            value={font}
            onValueChange={(value) => setFont(value as Font)}
            size="sm"
          />
        </div>
      </div>
      <div className="theme__previews">
        <Preview accent={colors.light} mode="light" font={font} />
        <Preview accent={colors.dark} mode="dark" font={font} />
      </div>
      <div className="code theme__export">
        <div className="code__bar">
          <span className="code__label">theme.css</span>
          <span className="code__lang" aria-hidden="true">
            css
          </span>
          <button type="button" className="code__copy" data-copy={css} data-copy-label="Theme CSS">
            Copy<span className="sr-only"> theme CSS</span>
          </button>
        </div>
        <pre tabIndex={0} translate="no">
          <code>{css}</code>
        </pre>
      </div>
    </div>
  );
}
