import { RenderMode, ServerRoute } from '@angular/ssr';
import { SERVICES } from './core/services-data';
import { INSIGHTS } from './core/insights';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'presentation/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'budget/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'admin/**',
    renderMode: RenderMode.Client
  },
  {
    // One prerendered page per service, so Google reads the full text
    path: 'services/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => SERVICES.map((s) => ({ slug: s.slug })),
  },
  {
    // One prerendered page per monthly Saudi Market Pulse article
    path: 'insights/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => INSIGHTS.map((a) => ({ slug: a.slug })),
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
