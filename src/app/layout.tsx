import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import { AppShell } from '@/components/app-shell';
import './globals.css';

export const metadata: Metadata = {
  title: 'hanshroom — Taiwan Mandarin Mastery',
  description:
    'Learn Taiwan Mandarin (Traditional Chinese + Pinyin) with FSRS spaced repetition, four-dimension mastery, and adaptive daily plans.',
  manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = {
  themeColor: '#1F6E6C',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} data-theme="light">
      <body>
        <NextIntlClientProvider messages={messages}>
          <AppShell dueCount={4}>{children}</AppShell>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
