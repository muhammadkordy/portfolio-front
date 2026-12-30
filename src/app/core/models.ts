export interface Stat {
  id: number;
  label: string;
  /** Arabic label; the English one is shown when it is empty */
  label_ar?: string | null;
  value: string;
  suffix: string | null;
  order: number;
  active: boolean;
}

export interface Service {
  id: number;
  icon: string | null;
  title: string;
  description: string;
  order: number;
  active: boolean;
}

export interface Project {
  id: number;
  title: string;            // English title
  scope: string;            // English context / description
  key_result: string | null; // English measured impact (optional)
  category?: string | null;
  role?: string | null;
  methods?: string | null;  // separated by " · "
  output?: string | null;
  title_ar?: string | null;
  category_ar?: string | null;
  scope_ar?: string | null;
  key_result_ar?: string | null;
  role_ar?: string | null;
  methods_ar?: string | null;
  output_ar?: string | null;
  icon?: string | null;     // app-icon name, e.g. chart, document
  visual?: string | null;   // case-bi | case-consumer | case-feasibility | case-budget | case-gtm | case-roi
  report_url?: string | null; // internal route, e.g. /report/market-research
  order: number;
  active: boolean;
}

export interface Client {
  id: number;
  name: string;
  logo_path: string | null;
  logo_url: string | null;
  affiliation_note: string | null;
  order: number;
  active: boolean;
}

export interface ContactMessage {
  id: number;
  name: string;
  organization: string | null;
  email: string | null;
  service: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface PulseSector { name_ar: string; name_en?: string | null; value_bn: number; change_pct?: number | null }
export interface PulseMover { name_ar: string; name_en?: string | null; change_pct: number }
export interface PulseCity { name_ar: string; name_en?: string | null; value_bn: number; share_pct?: number | null }

/** One weekly "Saudi Market Pulse" episode, built from SAMA's weekly point-of-sale report. */
export interface MarketPulse {
  id: number;
  episode_no: number;
  week_start: string;
  week_end: string;
  total_value_bn: number;
  prev_value_bn: number | null;
  transactions_m: number;
  prev_transactions_m: number | null;
  sectors: PulseSector[] | null;
  movers: PulseMover[] | null;
  cities: PulseCity[] | null;
  script_ar: string | null;
  script_en: string | null;
  source_url: string | null;
  published: boolean;
  /** Public URL of the ElevenLabs MP3, when one was generated. */
  audio_url?: string | null;
}

export interface Testimonial {
  id: number;
  name: string;
  role: string | null;
  company: string | null;
  quote_ar: string | null;
  quote_en: string | null;
  photo_url: string | null;
  consent?: boolean;
  order: number;
  active?: boolean;
}
