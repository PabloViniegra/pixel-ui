/**
 * Text contrast check run after every story in the test runner (WCAG 1.4.3).
 *
 * axe returns "incomplete" instead of a verdict when it cannot resolve a colour: color-mix(),
 * inherited opacity or a translucent background. Here the browser resolves every colour through a
 * canvas and the background is composited in paint order, so those cases get a real ratio.
 * Text over an image or gradient is skipped and listed, since no single ratio describes it.
 */

type Rgba = [number, number, number, number];

export interface ContrastIssue {
  text: string;
  selector: string;
  ratio: number;
  required: number;
  color: string;
  background: string;
}

const ctx = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  return canvas.getContext('2d', { willReadFrequently: true });
})();

/** Any CSS colour string, including color-mix() and color(srgb ...), as 0–255 RGBA. */
function parse(color: string): Rgba {
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = '#000';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0, a = 0] = ctx.getImageData(0, 0, 1, 1).data;
  return [r, g, b, a / 255];
}

const over = (top: Rgba, below: Rgba): Rgba => {
  const a = top[3] + below[3] * (1 - top[3]);
  if (a === 0) return [0, 0, 0, 0];
  const mix = (i: 0 | 1 | 2) => (top[i] * top[3] + below[i] * below[3] * (1 - top[3])) / a;
  return [mix(0), mix(1), mix(2), a];
};

const luminance = ([r, g, b]: Rgba) => {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

const ratio = (a: Rgba, b: Rgba) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

const css = ([r, g, b, a]: Rgba) =>
  `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a.toFixed(2)})`;

/**
 * Background painted behind the point, in the browser's own paint order so absolutely placed
 * surfaces count (a button's fill layer is a sibling of its label). `null` when an image or
 * gradient makes a single colour meaningless.
 */
function backgroundAt(el: Element, x: number, y: number): Rgba | null {
  const stack = document.elementsFromPoint(x, y);
  const index = stack.findIndex((node) => node === el || node.contains(el));
  // Not hit-testable (pointer-events: none, or covered): fall back to the ancestor chain.
  const behind = index >= 0 ? stack.slice(index) : ancestors(el);
  const layers: Rgba[] = [];
  for (const node of behind) {
    const style = getComputedStyle(node);
    if (style.backgroundImage !== 'none') return null;
    const color = parse(style.backgroundColor);
    if (color[3] > 0) layers.push(color);
    if (color[3] >= 1) break;
  }
  return layers.reduceRight<Rgba>((below, top) => over(top, below), [255, 255, 255, 1]);
}

function ancestors(el: Element) {
  const list: Element[] = [];
  for (let node: Element | null = el; node; node = node.parentElement) list.push(node);
  return list;
}

function opacityOf(el: Element) {
  let opacity = 1;
  for (let node: Element | null = el; node; node = node.parentElement) {
    opacity *= Number(getComputedStyle(node).opacity);
  }
  return opacity;
}

// WCAG 1.4.3 exempts the text of inactive controls, their labels included, and decorative text.
const isExempt = (el: Element) =>
  el.closest(
    ':disabled, [aria-disabled="true"], [data-disabled], [inert], [aria-hidden="true"], .sb-wrapper, #storybook-docs, .sb-pxl-version',
  ) !== null ||
  (el.closest('label')?.control as HTMLInputElement | null)?.disabled === true ||
  // A modal dialog makes everything outside it inert.
  isOutsideModal(el);

function isOutsideModal(el: Element) {
  const modal = document.querySelector('dialog:modal');
  return modal !== null && !modal.contains(el);
}

function selectorOf(el: Element) {
  const cls = [...el.classList].slice(0, 2).join('.');
  return `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ''}`;
}

export function findContrastIssues(root: ParentNode = document.body) {
  const issues: ContrastIssue[] = [];
  const skipped: string[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const seen = new Set<Element>();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    if (!el || seen.has(el) || !node.textContent?.trim()) continue;
    seen.add(el);
    if (isExempt(el)) continue;
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const rect = range.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) continue;

    const style = getComputedStyle(el);
    const background = backgroundAt(el, rect.left + rect.width / 2, rect.top + rect.height / 2);
    if (!background) {
      skipped.push(selectorOf(el));
      continue;
    }
    const fg = parse(style.color);
    const color = over([fg[0], fg[1], fg[2], fg[3] * opacityOf(el)], background);
    const size = Number.parseFloat(style.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
    const required = large ? 3 : 4.5;
    const value = ratio(color, background);
    if (value + 0.005 < required) {
      issues.push({
        text: node.textContent.trim().slice(0, 40),
        selector: selectorOf(el),
        ratio: Math.round(value * 100) / 100,
        required,
        color: css(color),
        background: css(background),
      });
    }
  }
  return { issues, skipped };
}

/**
 * Outermost elements that leave the viewport sideways with no clipping or scrolling
 * ancestor. Both edges count: the centered layout pushes overflow off the left too.
 */
export function findHorizontalOverflow(): string[] {
  const width = document.documentElement.clientWidth;
  const outside = (el: Element) => {
    if (!el.checkVisibility({ visibilityProperty: true })) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && (rect.left < -0.5 || rect.right > width + 0.5);
  };
  const clipped = (el: Element) => {
    if (getComputedStyle(el).clipPath !== 'none') return true;
    for (let node = el.parentElement; node && node !== document.body; node = node.parentElement)
      if (getComputedStyle(node).overflowX !== 'visible') return true;
    return false;
  };
  return [...document.body.querySelectorAll('*')]
    .filter((el) => !el.closest('.sb-wrapper, #storybook-docs') && outside(el) && !clipped(el))
    .filter((el, _, all) => !all.some((other) => other !== el && other.contains(el)))
    .slice(0, 5)
    .map((el) => {
      const { left, right } = el.getBoundingClientRect();
      return `  ${selectorOf(el)}: spans ${Math.round(left)}px to ${Math.round(right)}px`;
    });
}

/** CSS or Web Animations that are still playing and not near-instant. */
export function findMotion(): string[] {
  return document
    .getAnimations()
    .filter((animation) => {
      if (animation.playState !== 'running') return false;
      const timing = animation.effect?.getComputedTiming();
      return timing?.iterations === Number.POSITIVE_INFINITY || Number(timing?.duration) > 1;
    })
    .slice(0, 5)
    .map((animation) => {
      const target = (animation.effect as KeyframeEffect | null)?.target;
      const name =
        animation instanceof CSSAnimation
          ? animation.animationName
          : animation instanceof CSSTransition
            ? animation.transitionProperty
            : 'script';
      const pseudo = (animation.effect as KeyframeEffect | null)?.pseudoElement ?? '';
      return `  ${target ? selectorOf(target) : '?'}${pseudo}: ${name}`;
    });
}
