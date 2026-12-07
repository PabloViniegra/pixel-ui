import type { HTMLAttributes, Ref } from 'react';

export type Space = 0 | 1 | 2 | 3 | 4 | 6 | 8;

export type LayoutElement =
  | 'div'
  | 'section'
  | 'article'
  | 'aside'
  | 'header'
  | 'footer'
  | 'main'
  | 'nav'
  | 'ul'
  | 'ol'
  | 'li';

export interface LayoutProps extends HTMLAttributes<HTMLElement> {
  ref?: Ref<HTMLElement>;
  /** Element to render. @default 'div' */
  as?: LayoutElement;
}
