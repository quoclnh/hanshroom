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
      <div className="ambient-canvas min-h-screen">
        {offline && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 bg-[var(--pastel-peach)] px-4 py-2 text-xs font-semibold text-[var(--status-warning)]"
          >
            <WifiOff className="h-3.5 w-3.5" aria-hidden />
            {tc('offlineBanner')}
          </div>
        )}
        <main className="mx-auto max-w-[680px] px-4 py-6 sm:py-10">{children}</main>
      </div>
    );
  }

  return (
    <div className="ambient-canvas min-h-screen md:flex">
      {/* Desktop Frosted Glass Sidebar (256px) */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--border-glass)] bg-[var(--surface-glass)] px-5 py-7 backdrop-blur-xl md:flex">
        <Link
          href="/"
          className="press-spring mb-10 flex items-center gap-3 rounded-2xl px-2 py-1 focus-visible:rounded-2xl"
        >
          <span
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5240D4] to-[#6E56F0] text-[18px] font-bold text-white shadow-[0_6px_18px_rgba(82,64,212,0.30)] hanzi"
            lang="zh-Hant-TW"
          >
            漢
          </span>
          <span className="text-[18px] font-extrabold tracking-[-0.025em] text-[var(--text-primary)]">
            hanshroom
          </span>
        </Link>

        <nav aria-label="Primary" className="flex flex-1 flex-col gap-1.5">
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
                  'press-spring flex min-h-[46px] items-center justify-between rounded-2xl px-3.5 text-sm font-semibold transition-all',
                  active
                    ? 'bg-gradient-to-r from-[#5240D4] to-[#6E56F0] text-white shadow-[0_6px_18px_rgba(82,64,212,0.25)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--accent-soft)] hover:text-[var(--text-primary)]'
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      'h-[18px] w-[18px] shrink-0',
                      active ? 'text-white' : 'text-[var(--text-muted)]'
                    )}
                    strokeWidth={active ? 2.2 : 1.85}
                    aria-hidden
                  />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    data-testid="due-badge"
                    className={cn(
                      'rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums',
                      active
                        ? 'bg-white/25 text-white'
                        : 'bg-gradient-to-r from-[#5240D4] to-[#6E56F0] text-white shadow-[0_2px_8px_rgba(82,64,212,0.3)]'
                    )}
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
        {/* Sticky Frosted Mobile Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[var(--border-glass)] bg-[var(--surface-glass-strong)] px-4 py-2.5 backdrop-blur-xl md:hidden">
          <Link href="/" className="flex items-center gap-2.5">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#5240D4] to-[#6E56F0] text-base font-bold text-white shadow-[0_4px_12px_rgba(82,64,212,0.28)] hanzi"
              lang="zh-Hant-TW"
            >
              漢
            </span>
            <span className="text-[17px] font-extrabold tracking-[-0.025em] text-[var(--text-primary)]">
              hanshroom
            </span>
          </Link>
          <Link
            href="/settings"
            aria-label={t('settings')}
            className="press-spring flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)]/90 text-[var(--text-secondary)] shadow-sm hover:text-[var(--accent-primary)]"
          >
            <Settings className="h-5 w-5" strokeWidth={1.85} aria-hidden />
          </Link>
        </header>

        {offline && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 bg-[var(--pastel-peach)] px-4 py-2 text-xs font-semibold text-[var(--status-warning)]"
          >
            <WifiOff className="h-3.5 w-3.5" aria-hidden />
            {tc('offlineBanner')}
          </div>
        )}

        <main className="mx-auto w-full max-w-[960px] flex-1 px-4 py-6 pb-32 sm:px-6 md:px-10 md:py-10 md:pb-12">
          {children}
        </main>

        {/* Floating Glass Pill Mobile Bottom Navigation Bar */}
        <div className="safe-bottom pointer-events-none fixed right-0 bottom-0 left-0 z-30 flex justify-center px-3 pb-3 md:hidden">
          <nav
            aria-label="Mobile Primary"
            className="glass-pill pointer-events-auto grid w-full max-w-[460px] grid-cols-5 items-center rounded-full p-1.5"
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
                    'press-spring relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1 text-[10px] font-semibold leading-tight transition-all',
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <span className="relative">
                    <Icon
                      className="h-[19px] w-[19px]"
                      strokeWidth={active ? 2.2 : 1.8}
                      aria-hidden
                    />
                    {item.badge !== undefined && (
                      <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gradient-to-r from-[#5240D4] to-[#6E56F0] px-1 text-[9px] font-bold tabular-nums text-white shadow-sm">
                        {item.badge}
                      </span>
                    )}
                  </span>
                  <span className="max-w-full truncate text-center">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
