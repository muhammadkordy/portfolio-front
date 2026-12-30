import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { SITE_CONFIG } from './site-config';
import { en } from './translations/en';
import { ar } from './translations/ar';

export type Lang = 'en' | 'ar';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private translations: Record<Lang, Record<string, any>> = { en, ar };
  private langSubject = new BehaviorSubject<Lang>(this.getInitialLang());

  currentLang$ = this.langSubject.asObservable();

  constructor() {
    this.applyLang(this.langSubject.value);
  }

  get currentLang(): Lang {
    return this.langSubject.value;
  }

  get isArabic(): boolean {
    return this.langSubject.value === 'ar';
  }

  setLanguage(lang: Lang): void {
    this.langSubject.next(lang);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('portfolio-lang', lang);
    }
    this.applyLang(lang);
  }

  toggleLanguage(): void {
    this.setLanguage(this.currentLang === 'en' ? 'ar' : 'en');
  }

  t(key: string): any {
    const keys = key.split('.');
    let result: any = this.translations[this.currentLang];
    for (const k of keys) {
      if (result == null) return key;
      result = result[k];
    }
    return result ?? key;
  }

  private getInitialLang(): Lang {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('portfolio-lang');
      if (saved === 'en' || saved === 'ar') return saved;
    }
    // Arabic first: the main audience is Saudi and Gulf decision makers.
    return 'ar';
  }

  private applyLang(lang: Lang): void {
    if (typeof document === 'undefined') return;
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';

    if (lang === 'ar') {
      document.body.style.fontFamily = '"Thmanyah Serif Text", "IBM Plex Sans", sans-serif';
    } else {
      document.body.style.fontFamily = '';
    }

    try {
      // In Angular 14+, inject works if used in constructor or we can just use document for title/meta directly since we already have document
      const title = lang === 'ar' ? 'محمد الكردي | ذكاء الأعمال واستراتيجيات السوق' : 'Muhammad Kordy | Business & Market Intelligence';
      const desc = lang === 'ar' ? 'ذكاء الأعمال، أبحاث السوق، والاستراتيجيات التجارية. رؤى تنفيذية للمؤسسات والشركات وفرق القيادة.' : 'Business Intelligence, Market Research, and Commercial Strategy. Executive intelligence for institutions, brands, and leadership teams.';
      
      document.title = title;
      
      const setMeta = (name: string, content: string, isProperty = false) => {
        const attr = isProperty ? 'property' : 'name';
        let el = document.querySelector(`meta[${attr}="${name}"]`);
        if (!el) {
          el = document.createElement('meta');
          el.setAttribute(attr, name);
          document.head.appendChild(el);
        }
        el.setAttribute('content', content);
      };

      setMeta('description', desc);
      setMeta('og:title', title, true);
      setMeta('og:description', desc, true);
      setMeta('twitter:title', title, true);
      setMeta('twitter:description', desc, true);

      // Canonical and hreflang
      const setLink = (rel: string, href: string, hreflang?: string) => {
        let selector = `link[rel="${rel}"]`;
        if (hreflang) selector += `[hreflang="${hreflang}"]`;
        
        let el = document.querySelector(selector);
        if (!el) {
          el = document.createElement('link');
          el.setAttribute('rel', rel);
          if (hreflang) el.setAttribute('hreflang', hreflang);
          document.head.appendChild(el);
        }
        el.setAttribute('href', href);
      };

      const baseUrl = SITE_CONFIG.siteUrl;
      const path = typeof location !== 'undefined' && location.pathname ? location.pathname : '/';
      setLink('canonical', baseUrl + path);
      setLink('alternate', baseUrl + '/?lang=en', 'en');
      setLink('alternate', baseUrl + '/?lang=ar', 'ar');
      setLink('alternate', baseUrl, 'x-default');

    } catch(e) {}
  }
}
