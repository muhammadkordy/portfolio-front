import { Insight } from './insight.model';
import { pulse202612 } from './2026-12-saudi-market-pulse';
// NEW-ARTICLE-IMPORTS (the monthly task adds one import line above this comment)

/** All articles, newest first. The monthly task adds the new article at the top of this list. */
export const INSIGHTS: Insight[] = [
  // NEW-ARTICLE-ENTRY (the monthly task adds the new article name above this comment)
  pulse202612,
];

export function insightBySlug(slug: string | null | undefined): Insight | undefined {
  return INSIGHTS.find((i) => i.slug === slug);
}
export type { Insight } from './insight.model';
