'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  BookOpen,
  Compass,
  Home,
  Layers,
  Settings,
  WifiOff,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

export function AppShell({
  children,
  dueCount = 0,
}: {
  children: ReactNode;
  dueCount?: number;
}) {
  const pathname = usePathname();
  const t = useTranslations('nav');
  const tc = useTranslations('common');
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);

  // Focused distraction-free routes hide persistent chrome
  const isFocusedRoute =
    pathname.startsWith('/study/') || pathname.startsWith('/practice/session');

  const navItems = [
    { href: '/', label: t('home'), icon: Home },
    { href: '/discover', label: t('discover'), icon: Compass },
    { href: '/learning', label: t('myLearning'), icon: BookOpen },
    {
      href: '/practice',
      label: t('practice'),
      icon: Layers,
      badge: dueCount > 0 ? dueCount : undefined,
    },
    { href: '/progress', label: t('progress'), icon: BarChart3 },
    { href: '/settings', label: t('settings'), icon: Settings },
  ];

  if (isFocusedRoute) {
    return (
      <div className="min-h-screen bg-[var(--surface-canvas)]">
        {offline && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 bg-[var(--status-warning)]/15 px-4 py-2 text-xs text-[var(--status-warning)]"
          >
            <WifiOff className="h-3.5 w-3.5" aria-hidden />
            {tc('offlineBanner')}
          </div>
        )}
        <main className="mx-auto max-w-[680px] px-4 py-6">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--surface-canvas)] md:flex">
      {/* Desktop Sidebar (256px) */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 py-7 md:flex">
        <Link
          href="/"
          className="mb-10 flex items-center gap-3 px-2 focus-visible:rounded-lg"
        >
          <span
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-[17px] font-semibold text-white hanzi"
            lang="zh-Hant-TW"
          >
            漢
          </span>
          <span className="text-[17px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            hanshroom
          </span>
        </Link>

        <nav aria-label="Primary" className="flex flex-1 flex-col gap-1">
          {navItems.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-[44px] items-center justify-between rounded-lg px-3 text-sm font-medium transition-colors',
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]'
                )}
              >
                {active && (
                  <span
                    aria-hidden
                    className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-full bg-[var(--accent-primary)]"
                  />
                )}
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      'h-[17px] w-[17px] shrink-0',
                      active
                        ? 'text-[var(--accent-primary)]'
                        : 'text-[var(--text-muted)]'
                    )}
                    strokeWidth={active ? 2 : 1.75}
                    aria-hidden
                  />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    data-testid="due-badge"
                    className="rounded-md bg-[var(--accent-primary)] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white"
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header (keeps Settings cleanly reachable so Vietnamese bottom tabs never clip) */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-card)]/95 px-4 py-2.5 backdrop-blur md:hidden">
          <Link href="/" className="flex items-center gap-2.5">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-sm font-semibold text-white hanzi"
              lang="zh-Hant-TW"
            >
              漢
            </span>
            <span className="text-[16px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              hanshroom
            </span>
          </Link>
          <Link
            href="/settings"
            aria-label={t('settings')}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
          >
            <Settings className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          </Link>
        </header>

        {offline && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 bg-[var(--status-warning)]/12 px-4 py-2 text-xs font-medium text-[var(--status-warning)]"
          >
            <WifiOff className="h-3.5 w-3.5" aria-hidden />
            {tc('offlineBanner')}
          </div>
        )}

        <main className="mx-auto w-full max-w-[920px] flex-1 px-5 py-7 pb-28 md:px-10 md:py-10 md:pb-12">
          {children}
        </main>

        {/* Mobile Bottom Tab Bar (5 primary tabs) */}
        <nav
          aria-label="Mobile Primary"
          className="safe-bottom fixed right-0 bottom-0 left-0 z-20 grid grid-cols-5 border-t border-[var(--border-subtle)] bg-[var(--surface-card)]/95 px-1 backdrop-blur md:hidden"
        >
          {navItems.slice(0, 5).map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-[54px] flex-col items-center justify-center gap-1 px-1 pt-1.5 text-[11px] font-medium leading-tight transition-colors',
                  active
                    ? 'text-[var(--accent-primary)]'
                    : 'text-[var(--text-muted)]'
                )}
              >
                {active && (
                  <span
                    aria-hidden
                    className="absolute top-0 left-3 right-3 h-[2px] rounded-full bg-[var(--accent-primary)]"
                  />
                )}
                <span className="relative">
                  <Icon
                    className="h-5 w-5"
                    strokeWidth={active ? 2 : 1.75}
                    aria-hidden
                  />
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--accent-primary)] px-1 text-[10px] font-semibold tabular-nums text-white">
                      {item.badge}
                    </span>
                  )}
                </span>
                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
