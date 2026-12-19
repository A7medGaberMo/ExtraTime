import type { Metadata, Viewport } from 'next';
import {
  Alexandria,
  Barlow_Condensed,
  Barlow_Semi_Condensed,
  IBM_Plex_Sans_Arabic,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import './globals.css';
import { ConvexClientProvider } from '@/providers/convex-provider';
import { ToastProvider } from '@/components/shared/toast';
import { I18nProvider } from '@/lib/i18n';
import { Header } from '@/components/layout/header';
import { MainWrapper } from '@/components/layout/main-wrapper';
import { ErrorBoundary } from '@/components/shared/error-boundary';

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-barlow-condensed',
  display: 'swap',
});

const barlowSemiCondensed = Barlow_Semi_Condensed({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-barlow-semi',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const alexandria = Alexandria({
  subsets: ['arabic', 'latin'],
  weight: ['600', '700', '800'],
  variable: '--font-alexandria',
  display: 'swap',
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-arabic',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://extratime.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'ExtraTime | Snipe, Rank & Bank It',
    template: '%s | ExtraTime',
  },
  description:
    'Compete in Snipe auctions, official Rank trivia duels, and Bank It challenges.',
  keywords: [
    'ExtraTime Football',
    'Snipe Secret Bid',
    'Rank Trivia Duel',
    'Tactical Football Arena',
  ],
  authors: [{ name: 'ExtraTime' }],
  creator: 'ExtraTime',
  publisher: 'ExtraTime',
  alternates: {
    canonical: '/',
    languages: {
      'en-US': '/?lang=en',
      'ar-EG': '/?lang=ar',
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [{ url: '/ETIcon.png?v=2', type: 'image/png' }],
    shortcut: '/ETIcon.png?v=2',
    apple: '/ETIcon.png?v=2',
  },
  manifest: '/manifest.webmanifest',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    title: 'ExtraTime | Snipe, Rank & Bank It',
    description:
      'Compete in Snipe auctions, official Rank trivia duels, and Bank It challenges.',
    siteName: 'ExtraTime',
    images: [
      {
        url: '/ExtraTimeLogo.png',
        width: 1200,
        height: 630,
        alt: 'ExtraTime Football Arena',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ExtraTime | Snipe, Rank & Bank It',
    description:
      'Compete in Snipe auctions, official Rank trivia duels, and Bank It challenges.',
    images: ['/ExtraTimeLogo.png'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: 'ExtraTime',
      description:
        'Live Snipe auctions, official record Rank trivia, and Bank It challenges.',
      publisher: {
        '@type': 'Organization',
        name: 'ExtraTime',
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}/ExtraTimeLogo.png`,
        },
      },
      inLanguage: ['en-US', 'ar-EG'],
    },
    {
      '@type': 'WebApplication',
      '@id': `${siteUrl}/#app`,
      name: 'ExtraTime',
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`dark ${barlowCondensed.variable} ${barlowSemiCondensed.variable} ${plusJakarta.variable} ${alexandria.variable} ${ibmPlexArabic.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-canvas text-foreground selection:bg-brand selection:text-canvas flex h-[100dvh] min-h-[100dvh] max-h-[100dvh] w-full max-w-[100vw] flex-col justify-between overflow-x-clip font-ui antialiased">
        <ConvexClientProvider>
          <I18nProvider>
            <ToastProvider>
              <ErrorBoundary fallback={null}>
                <Header />
              </ErrorBoundary>
              <MainWrapper>{children}</MainWrapper>
            </ToastProvider>
          </I18nProvider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
