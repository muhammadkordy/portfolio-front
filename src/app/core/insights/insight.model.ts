/**
 * A monthly "Saudi Market Pulse" article. Every article is one file in this folder,
 * listed in index.ts. The monthly scheduled task adds a new file and one line in index.ts.
 * Rules for writers: plain Arabic, every number with its source and period, no em dash.
 */
export interface InsightNumber {
  value: string;        // e.g. "1.7%"
  labelAr: string; labelEn: string;
  periodAr: string; periodEn: string;   // e.g. "نوفمبر 2026، مقارنة بنوفمبر 2025"
  source: string;       // short source name, e.g. "GASTAT"
}

export interface InsightSection {
  hAr: string; hEn: string;
  pAr: string[]; pEn: string[];
}

export interface InsightSource { name: string; url: string; }

export interface Insight {
  slug: string;              // e.g. "saudi-market-pulse-december-2026"
  date: string;              // ISO publish date, e.g. "2026-12-30"
  dateAr: string; dateEn: string;   // e.g. "30 ديسمبر 2026" / "30 December 2026"
  titleAr: string; titleEn: string;
  summaryAr: string; summaryEn: string;
  readMin: number;
  numbers: InsightNumber[];
  sections: InsightSection[];
  actionsAr: string[]; actionsEn: string[];   // "what this means for you"
  sources: InsightSource[];
}
