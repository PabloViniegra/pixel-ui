import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentPropsWithRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { RouterProvider, useLinkClick } from './router.js';

function A({ onClick, ...rest }: ComponentPropsWithRef<'a'>) {
  return <a {...rest} onClick={useLinkClick(onClick)} />;
}

function setup(props: ComponentPropsWithRef<'a'> = {}) {
  const navigate = vi.fn();
  render(
    <RouterProvider navigate={navigate}>
      <A href="/deploys?page=2" {...props}>
        Deploys
      </A>
    </RouterProvider>,
  );
  return { navigate, link: screen.getByRole('link', { name: 'Deploys' }) };
}

describe('RouterProvider', () => {
  it('hands a plain click to the router with the href as written', () => {
    const { navigate, link } = setup();
    expect(fireEvent.click(link)).toBe(false);
    expect(navigate).toHaveBeenCalledWith('/deploys?page=2');
  });

  it.each([
    ['a modified click', { metaKey: true }, {}],
    ['a middle click', { button: 1 }, {}],
    ['a new-tab target', {}, { target: '_blank' }],
    ['a download', {}, { download: '' }],
    ['another origin', {}, { href: 'https://example.com/' }],
  ])('leaves %s to the browser', (_, init, props) => {
    const { navigate, link } = setup(props);
    expect(fireEvent.click(link, init)).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('skips the router when the own handler prevents the default', () => {
    const { navigate, link } = setup({ onClick: (event) => event.preventDefault() });
    fireEvent.click(link);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('does nothing without a provider', () => {
    render(<A href="/x">Plain</A>);
    expect(fireEvent.click(screen.getByRole('link', { name: 'Plain' }))).toBe(true);
  });
});
