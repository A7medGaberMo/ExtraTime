import type { MetadataRoute } from 'next';
import { ET_CANVAS } from '@/config/theme';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ExtraTime | Live Multiplayer Football Strategy & Trivia',
    short_name: 'ExtraTime',
    description:
      'Compete in Snipe auctions, official Rank trivia duels, and Bank It challenges.',
    start_url: '/',
    display: 'standalone',
    background_color: ET_CANVAS,
    theme_color: ET_CANVAS,
    icons: [
      {
        src: '/ETIcon.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/ExtraTimeLogo.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
    categories: ['games', 'sports', 'entertainment'],
  };
}
