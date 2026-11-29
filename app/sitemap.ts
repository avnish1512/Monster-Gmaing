import type { MetadataRoute } from 'next';
import { INITIAL_GAMES } from '../lib/kolhapur-data';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://oo7gaming.vercel.app';
  const staticRoutes = ['', '/plans', '/games', '/book', '/faq', '/contact', '/terms', '/privacy'].map(
    (route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: route === '' ? 1 : 0.8,
    })
  );

  const gameRoutes = INITIAL_GAMES.map((g) => ({
    url: `${baseUrl}/games/${g.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...gameRoutes];
}
