import type { Metadata, Viewport } from 'next';
import { Be_Vietnam_Pro, Noto_Sans, Noto_Sans_TC } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import { AppShell } from '@/components/app-shell';
import './globals.css';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-be-vietnam',
  display: 'swap',
});

const notoSans = Noto_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-noto-sans',
  display: 'swap',
});

const notoSansTC = Noto_Sans_TC({
  weight: ['400', '500', '600', '700'],
  preload: false,
  variable: '--font-noto-tc',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'HanShroom — Taiwan Mandarin Mastery',
  description:
    'Learn Taiwan Mandarin (Traditional Chinese + Pinyin) with FSRS spaced repetition, four-dimension mastery, and adaptive daily plans.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.png', type: 'image/png' },
      { url: '/logo.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#5240D4',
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
    <html
      lang={locale}
      data-theme="light"
      className={`${beVietnamPro.variable} ${notoSans.variable} ${notoSansTC.variable}`}
    >
      <body>
        <NextIntlClientProvider messages={messages}>
          <AppShell dueCount={4}>{children}</AppShell>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
