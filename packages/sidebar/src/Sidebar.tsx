'use client';

import {
  cx,
  useControllableState,
  useDismiss,
  useIsomorphicLayoutEffect,
  useLinkClick,
  useMergedRefs,
} from '@pablo-v/core';
import { ChevronLeftIcon, MenuIcon } from '@pablo-v/pixel-icons';
import {
  type ComponentPropsWithRef,
  createContext,
  type ReactNode,
  type RefObject,
  use,
  useId,
  useRef,
} from 'react';

interface SidebarProviderValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  id: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

const SidebarProviderContext = createContext<SidebarProviderValue | null>(null);

export interface SidebarProviderProps {
  /** Controlled off-canvas state on narrow screens. */
  open?: boolean;
  /** @default false */
  defaultOpen?: boolean;
  /** Called when the off-canvas sidebar opens or closes. */
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

/**
 * Wrap the app shell to make the `Sidebar` slide in from the side below 768px,
 * opened by a `SidebarTrigger`. CSS picks the mode, so server and client markup match.
 */
export function SidebarProvider({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
}: SidebarProviderProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  return (
    <SidebarProviderContext value={{ open, setOpen, id, triggerRef }}>
      {children}
    </SidebarProviderContext>
  );
}

interface SidebarContextValue {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  id: string;
  close: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

function useSidebar(part: string) {
  const ctx = use(SidebarContext);
  if (!ctx) throw new Error(`${part} must be used inside Sidebar`);
  return ctx;
}

export interface SidebarProps extends ComponentPropsWithRef<'aside'> {
  /** Shrinks to an icon rail; labels stay available to assistive tech. */
  collapsed?: boolean;
  /** Starts collapsed to icons when uncontrolled. @default false */
  defaultCollapsed?: boolean;
  /** Called when the user collapses or expands it. */
  onCollapsedChange?: (collapsed: boolean) => void;
}

/** Application side navigation that can collapse to an icon rail. */
export function Sidebar({
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  id: idProp,
  ref,
  onBlur,
  ...rest
}: SidebarProps) {
  const provider = use(SidebarProviderContext);
  const open = provider?.open ?? false;
  const asideRef = useRef<HTMLElement>(null);
  const mergedRef = useMergedRefs(asideRef, ref);
  const [collapsed, setCollapsed] = useControllableState({
    value: collapsedProp,
    defaultValue: defaultCollapsed,
    onChange: onCollapsedChange,
  });
  const generatedId = useId();
  const id = idProp ?? provider?.id ?? generatedId;
  const close = () => provider?.setOpen(false);

  useDismiss(open, () => {
    const hadFocus = asideRef.current?.contains(document.activeElement);
    close();
    if (hadFocus) provider?.triggerRef.current?.focus();
  }, [asideRef, provider?.triggerRef ?? asideRef]);

  useIsomorphicLayoutEffect(() => {
    const aside = asideRef.current;
    if (!open || !aside) return;
    const items = aside.querySelectorAll<HTMLElement>('.pxl-sidebar__item');
    (
      aside.querySelector<HTMLElement>('.pxl-sidebar__item[aria-current="page"]') ?? items[0]
    )?.focus();
  }, [open]);

  return (
    <SidebarContext value={{ collapsed, setCollapsed, id, close }}>
      <aside
        ref={mergedRef}
        id={id}
        className={cx('pxl-sidebar', className)}
        data-collapsed={collapsed || undefined}
        data-mobile={provider ? 'offcanvas' : undefined}
        data-open={open || undefined}
        onBlur={(event) => {
          onBlur?.(event);
          // Tabbing out on a narrow screen would leave the panel covering the page.
          const to = event.relatedTarget as Node | null;
          if (open && to && !event.currentTarget.contains(to)) close();
        }}
        {...rest}
      />
      {provider && <div className="pxl-sidebar__backdrop" data-open={open || undefined} />}
    </SidebarContext>
  );
}

export function SidebarHeader({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return <div className={cx('pxl-sidebar__header', className)} {...rest} />;
}

/** Scrollable middle section; wraps the groups in a `<nav>`. Give it an `aria-label`. */
export function SidebarContent({ className, ...rest }: ComponentPropsWithRef<'nav'>) {
  return <nav className={cx('pxl-sidebar__content', className)} {...rest} />;
}

export function SidebarFooter({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return <div className={cx('pxl-sidebar__footer', className)} {...rest} />;
}

export interface SidebarGroupProps extends ComponentPropsWithRef<'div'> {
  /** Heading above the group, hidden while collapsed. */
  label?: ReactNode;
}

export function SidebarGroup({ label, className, children, ...rest }: SidebarGroupProps) {
  const id = useId();
  return (
    <div
      role="group"
      aria-labelledby={label != null ? id : undefined}
      className={cx('pxl-sidebar__group', className)}
      {...rest}
    >
      {label != null && (
        <div id={id} className="pxl-sidebar__group-label">
          {label}
        </div>
      )}
      <ul className="pxl-sidebar__list">{children}</ul>
    </div>
  );
}

interface SidebarItemBaseProps {
  icon?: ReactNode;
  /** Marks the current page (`aria-current="page"`). */
  current?: boolean;
  /** Trailing count or tag, hidden when collapsed. */
  badge?: ReactNode;
  children: ReactNode;
}

export type SidebarItemProps = SidebarItemBaseProps &
  (
    | ({ href: string } & Omit<ComponentPropsWithRef<'a'>, 'children'>)
    | ({ href?: undefined } & Omit<ComponentPropsWithRef<'button'>, 'children'>)
  );

/** Navigation row: a link with `href`, otherwise a button. */
export function SidebarItem({
  icon,
  current,
  badge,
  children,
  className,
  ...rest
}: SidebarItemProps) {
  const { collapsed, close } = useSidebar('SidebarItem');
  const onClick = rest.href != null ? (rest as ComponentPropsWithRef<'a'>).onClick : undefined;
  const handleClick = useLinkClick<HTMLAnchorElement>((event) => {
    onClick?.(event);
    if (!event.defaultPrevented) close();
  });
  const content = (
    <>
      {icon != null && (
        <span className="pxl-sidebar__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="pxl-sidebar__label">{children}</span>
      {badge != null && <span className="pxl-sidebar__badge">{badge}</span>}
    </>
  );
  const shared = {
    className: cx('pxl-sidebar__item', className),
    'aria-current': current ? ('page' as const) : undefined,
    title: collapsed && typeof children === 'string' ? children : undefined,
  };
  return (
    <li>
      {rest.href != null ? (
        <a {...shared} {...(rest as ComponentPropsWithRef<'a'>)} onClick={handleClick}>
          {content}
        </a>
      ) : (
        <button
          type="button"
          {...shared}
          {...(rest as ComponentPropsWithRef<'button'>)}
          onClick={(event) => {
            (rest as ComponentPropsWithRef<'button'>).onClick?.(event);
            if (!event.defaultPrevented) close();
          }}
        >
          {content}
        </button>
      )}
    </li>
  );
}

export interface SidebarToggleProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  /** @default 'Collapse sidebar' / 'Expand sidebar' */
  label?: string;
}

/** Collapses and expands the surrounding `Sidebar`. */
export function SidebarToggle({ label, className, onClick, ...rest }: SidebarToggleProps) {
  const { collapsed, setCollapsed, id } = useSidebar('SidebarToggle');
  return (
    <button
      type="button"
      className={cx('pxl-sidebar__toggle', className)}
      aria-label={label ?? (collapsed ? 'Expand sidebar' : 'Collapse sidebar')}
      aria-expanded={!collapsed}
      aria-controls={id}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setCollapsed(!collapsed);
      }}
      {...rest}
    >
      <ChevronLeftIcon />
    </button>
  );
}

export interface SidebarTriggerProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  /** @default 'Open navigation' */
  label?: string;
}

/** Opens the off-canvas `Sidebar` on narrow screens; hidden from 768px up. Needs a `SidebarProvider`. */
export function SidebarTrigger({
  label = 'Open navigation',
  className,
  onClick,
  ref,
  ...rest
}: SidebarTriggerProps) {
  const provider = use(SidebarProviderContext);
  if (!provider) throw new Error('SidebarTrigger must be used inside SidebarProvider');
  const mergedRef = useMergedRefs(provider.triggerRef, ref);
  return (
    <button
      ref={mergedRef}
      type="button"
      className={cx('pxl-sidebar__trigger', className)}
      aria-label={label}
      aria-expanded={provider.open}
      aria-controls={provider.id}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) provider.setOpen(!provider.open);
      }}
      {...rest}
    >
      <MenuIcon />
    </button>
  );
}
