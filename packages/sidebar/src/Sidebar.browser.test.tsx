import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
} from './Sidebar.js';
import './sidebar.css';

let root: Root | undefined;
afterEach(async () => {
  root?.unmount();
  document.body.replaceChildren();
  await page.viewport(414, 896);
});

function render() {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(
    <SidebarProvider>
      <Sidebar>
        <SidebarContent aria-label="Main">
          <SidebarGroup>
            <SidebarItem href="#overview">Overview</SidebarItem>
            <SidebarItem href="#projects">Projects</SidebarItem>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarTrigger />
    </SidebarProvider>,
  );
}

describe('Sidebar off-canvas', () => {
  it('opens from the trigger on a narrow screen, Escape and links close it', async () => {
    await page.viewport(375, 700);
    render();
    const nav = page.getByRole('navigation', { name: 'Main', includeHidden: true });
    const trigger = page.getByRole('button', { name: 'Open navigation' });
    await expect.element(nav).not.toBeVisible();

    await userEvent.click(trigger);
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect.element(page.getByRole('link', { name: 'Overview' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect.element(trigger).toHaveFocus();
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(trigger);
    await userEvent.click(page.getByRole('link', { name: 'Projects' }));
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect.element(nav).not.toBeVisible();
  });

  it('scrolls a long collapsed rail without stretching the page', async () => {
    await page.viewport(1024, 600);
    const host = document.body.appendChild(document.createElement('div'));
    host.style.height = '400px';
    host.style.setProperty('--pxl-size-sm', '32px');
    root = createRoot(host);
    root.render(
      <Sidebar defaultCollapsed>
        <SidebarContent aria-label="Main">
          {['One', 'Two', 'Three', 'Four', 'Five', 'Six'].map((label) => (
            <SidebarGroup key={label} label={label}>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <SidebarItem key={n} href="#">
                  {`${label} ${n}`}
                </SidebarItem>
              ))}
            </SidebarGroup>
          ))}
        </SidebarContent>
      </Sidebar>,
    );
    await expect.element(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    expect(document.documentElement.scrollHeight).toBeLessThanOrEqual(600);
  });

  it('stays in place with no trigger on a wide screen', async () => {
    await page.viewport(1024, 700);
    render();
    await expect.element(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect
      .element(page.getByRole('button', { name: 'Open navigation', includeHidden: true }))
      .not.toBeVisible();
  });
});
