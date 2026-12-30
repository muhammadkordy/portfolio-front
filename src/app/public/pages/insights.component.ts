import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { LanguageService } from '../../core/language.service';
import { SITE_CONFIG } from '../../core/site-config';
import { INSIGHTS, Insight, insightBySlug } from '../../core/insights';

const SHARED_STYLES = `
  .in { padding: 130px 0 90px; color: #D6E2F0; min-height: 80vh; }
  .in-eyebrow { display: block; color: #D8B978; font-weight: 600; font-size: .95rem; }
  .in-back { color: rgba(214,226,240,.7); text-decoration: none; font-size: .9rem; display: table; margin-bottom: 22px; }
  .in-back:hover { color: #E9D08C; }
  h1 { margin: 12px 0 16px; color: #fff; font-size: clamp(1.8rem, 4vw, 2.8rem); line-height: 1.35; font-weight: 600; max-width: 26ch; }
  .in-lead { max-width: 64ch; font-size: clamp(1rem, 1.5vw, 1.15rem); line-height: 1.95; color: rgba(214,226,240,.8); margin: 0; }
  .in-meta { color: rgba(214,226,240,.55); font-size: .9rem; margin: 0 0 6px; }
  .in-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 50px; padding: 0 24px; border-radius: 999px; font-weight: 800; text-decoration: none; background: linear-gradient(135deg, #E9D08C, #C9A25E); color: #0A0F1A; }
  .in-btn.ghost { background: transparent; color: #F4EEDF; border: 1px solid rgba(255,255,255,.22); font-weight: 600; }
`;

/** /insights : the list of monthly "Saudi Market Pulse" articles. */
@Component({
  selector: 'app-insights-list',
  standalone: true,
  imports: [RouterLink],
  template: `
  <section class="in" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'">
    <div class="container">
      <a routerLink="/" class="in-back">{{ lang.isArabic ? '→ الصفحة الرئيسية' : '← Home' }}</a>
      <span class="in-eyebrow">{{ lang.isArabic ? 'نبض السوق السعودي' : 'Saudi Market Pulse' }}</span>
      <h1>{{ lang.isArabic ? 'ماذا تقول أرقام السوق السعودي هذا الشهر، وماذا تعني لمشروعك؟' : 'What the Saudi market numbers say this month, and what they mean for your business' }}</h1>
      <p class="in-lead">{{ lang.isArabic
        ? 'مقال شهري قصير يقرأ أحدث الأرقام الرسمية، من البنك المركزي السعودي والهيئة العامة للإحصاء ومؤشر مديري المشتريات، ويحولها إلى خطوات عملية لصاحب المشروع.'
        : 'A short monthly read of the latest official figures, from SAMA, GASTAT and the PMI, turned into practical steps for business owners.' }}</p>
      <div class="il-list">
        @for (a of items; track a.slug; let i = $index) {
          <a class="il-card" [class.first]="i === 0" [routerLink]="['/insights', a.slug]">
            <span class="in-meta">{{ lang.isArabic ? a.dateAr : a.dateEn }} · {{ a.readMin }} {{ lang.isArabic ? 'دقائق قراءة' : 'min read' }}</span>
            <h2>{{ lang.isArabic ? a.titleAr : a.titleEn }}</h2>
            <p>{{ lang.isArabic ? a.summaryAr : a.summaryEn }}</p>
            <div class="il-nums">
              @for (n of a.numbers.slice(0, 3); track n.value) {
                <span><b dir="ltr">{{ n.value }}</b><small>{{ lang.isArabic ? n.labelAr : n.labelEn }}</small></span>
              }
            </div>
            <span class="il-more">{{ lang.isArabic ? 'اقرأ المقال ←' : 'Read the article →' }}</span>
          </a>
        }
      </div>
    </div>
  </section>
  `,
  styles: [SHARED_STYLES + `
    .il-list { display: grid; gap: 18px; margin-top: 44px; }
    .il-card { display: block; padding: clamp(22px, 3.4vw, 36px); border-radius: 24px; text-decoration: none; color: inherit; background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.08); transition: border-color .2s, transform .2s; }
    .il-card.first { background: radial-gradient(100% 140% at 0 0, rgba(216,185,120,.12), transparent 60%), rgba(255,255,255,.03); border-color: rgba(216,185,120,.3); }
    .il-card:hover { border-color: rgba(216,185,120,.55); transform: translateY(-2px); }
    .il-card h2 { color: #fff; font-size: clamp(1.25rem, 2.4vw, 1.7rem); line-height: 1.45; margin: 6px 0 12px; font-weight: 600; }
    .il-card p { margin: 0 0 20px; line-height: 1.9; color: rgba(214,226,240,.78); max-width: 75ch; }
    .il-nums { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; }
    .il-nums span { display: flex; flex-direction: column; gap: 2px; padding: 12px 16px; border-radius: 14px; background: rgba(5,8,14,.5); border: 1px solid rgba(255,255,255,.06); max-width: 240px; }
    .il-nums b { color: #E9D08C; font-size: 1.35rem; } .il-nums small { color: rgba(214,226,240,.65); line-height: 1.5; font-size: .8rem; }
    .il-more { color: #E9D08C; font-weight: 700; }
  `],
})
export class InsightsListComponent implements OnInit, OnDestroy {
  lang = inject(LanguageService);
  private title = inject(Title);
  private meta = inject(Meta);
  private doc = inject(DOCUMENT);
  items = INSIGHTS;
  private sub?: Subscription;

  ngOnInit(): void {
    this.sub = this.lang.currentLang$.subscribe(() => this.seo());
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
  }
  ngOnDestroy(): void { this.sub?.unsubscribe(); }
  private seo(): void {
    const ar = this.lang.isArabic;
    this.title.setTitle(ar ? 'نبض السوق السعودي: قراءة شهرية لأرقام السوق | محمد كردي' : 'Saudi Market Pulse: a monthly read of the numbers | Muhammad Kordy');
    this.meta.updateTag({ name: 'description', content: ar
      ? 'مقال شهري يقرأ أحدث أرقام السوق السعودي الرسمية: التضخم والإنفاق ومؤشر مديري المشتريات، وما تعنيه لصاحب المشروع.'
      : 'A monthly article on the latest official Saudi market numbers: inflation, spending and the PMI, and what they mean for business owners.' });
    setCanonical(this.doc, `${SITE_CONFIG.siteUrl}/insights`);
  }
}

/** /insights/:slug : one article. */
@Component({
  selector: 'app-insight-page',
  standalone: true,
  imports: [RouterLink],
  template: `
  @if (a(); as a) {
    <article class="in" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'">
      <div class="container ia">
        <a routerLink="/insights" class="in-back">{{ lang.isArabic ? '→ كل مقالات نبض السوق' : '← All Market Pulse articles' }}</a>
        <span class="in-eyebrow">{{ lang.isArabic ? 'نبض السوق السعودي' : 'Saudi Market Pulse' }}</span>
        <h1>{{ lang.isArabic ? a.titleAr : a.titleEn }}</h1>
        <p class="in-meta">{{ lang.isArabic ? 'بقلم محمد كردي' : 'By Muhammad Kordy' }} · {{ lang.isArabic ? a.dateAr : a.dateEn }} · {{ a.readMin }} {{ lang.isArabic ? 'دقائق قراءة' : 'min read' }}</p>
        <p class="in-lead ia-sum">{{ lang.isArabic ? a.summaryAr : a.summaryEn }}</p>

        <div class="ia-nums">
          @for (n of a.numbers; track n.value) {
            <div class="ia-num">
              <b dir="ltr">{{ n.value }}</b>
              <span>{{ lang.isArabic ? n.labelAr : n.labelEn }}</span>
              <small>{{ lang.isArabic ? n.periodAr : n.periodEn }} · {{ n.source }}</small>
            </div>
          }
        </div>

        <div class="ia-body">
          @for (s of a.sections; track s.hEn) {
            <h2>{{ lang.isArabic ? s.hAr : s.hEn }}</h2>
            @for (p of (lang.isArabic ? s.pAr : s.pEn); track p) { <p>{{ p }}</p> }
          }

          <div class="ia-act">
            <h2>{{ lang.isArabic ? 'ماذا يعني هذا لمشروعك؟' : 'What does this mean for your business?' }}</h2>
            <ol>
              @for (x of (lang.isArabic ? a.actionsAr : a.actionsEn); track x) { <li>{{ x }}</li> }
            </ol>
          </div>

          <div class="ia-cta">
            <p>{{ lang.isArabic ? 'تريد أن تعرف ماذا تعني هذه الأرقام لمشروعك أنت تحديدًا؟' : 'Want to know what these numbers mean for your business specifically?' }}</p>
            <div>
              <a class="in-btn" [href]="booking" target="_blank" rel="noopener">{{ lang.isArabic ? 'احجز مكالمة مجانية' : 'Book a free call' }}</a>
              <a class="in-btn ghost" routerLink="/services/feasibility-study-saudi-arabia">{{ lang.isArabic ? 'دراسة جدوى في السعودية' : 'Feasibility study in Saudi Arabia' }}</a>
            </div>
          </div>

          <h3>{{ lang.isArabic ? 'المصادر' : 'Sources' }}</h3>
          <ul class="ia-src">
            @for (s of a.sources; track s.url) { <li><a [href]="s.url" target="_blank" rel="noopener">{{ s.name }}</a></li> }
          </ul>
          <p class="ia-note">{{ lang.isArabic
            ? 'كل رقم في المقال منسوب إلى مصدره والفترة التي يغطيها. الحسابات المشتقة (مثل متوسط قيمة العملية) محسوبة من أرقام المصدر نفسه.'
            : 'Every figure is attributed to its source and period. Derived figures (such as the average ticket) are calculated from the source’s own numbers.' }}</p>
        </div>
      </div>
    </article>
  }
  `,
  styles: [SHARED_STYLES + `
    .ia-sum { margin-top: 18px; }
    .ia-nums { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin: 34px 0 10px; }
    .ia-num { padding: 18px; border-radius: 18px; background: rgba(255,255,255,.03); border: 1px solid rgba(216,185,120,.2); display: flex; flex-direction: column; gap: 6px; }
    .ia-num b { color: #E9D08C; font-size: 1.9rem; line-height: 1.1; }
    .ia-num span { color: #fff; line-height: 1.6; font-size: .95rem; }
    .ia-num small { color: rgba(214,226,240,.55); font-size: .78rem; line-height: 1.5; }
    .ia-body { max-width: 760px; }
    .ia-body h2 { color: #fff; font-size: clamp(1.25rem, 2.3vw, 1.6rem); margin: 44px 0 14px; font-weight: 600; line-height: 1.45; }
    .ia-body p { line-height: 2; font-size: 1.05rem; color: rgba(214,226,240,.85); margin: 0 0 16px; }
    .ia-act { margin-top: 40px; padding: clamp(20px, 3vw, 32px); border-radius: 22px; background: radial-gradient(100% 140% at 100% 0, rgba(25,227,193,.08), transparent 60%), rgba(255,255,255,.03); border: 1px solid rgba(25,227,193,.2); }
    .ia-act h2 { margin-top: 0; }
    .ia-act ol { margin: 0; padding-inline-start: 22px; display: grid; gap: 12px; } .ia-act li { line-height: 1.85; }
    .ia-cta { margin: 36px 0; padding: 24px; border-radius: 20px; border: 1px solid rgba(216,185,120,.25); }
    .ia-cta p { color: #fff; font-weight: 600; margin: 0 0 16px; }
    .ia-cta div { display: flex; flex-wrap: wrap; gap: 10px; }
    .ia-body h3 { color: #fff; margin: 30px 0 10px; font-size: 1.05rem; }
    .ia-src { margin: 0; padding-inline-start: 18px; display: grid; gap: 8px; font-size: .9rem; }
    .ia-src a { color: #E9D08C; text-decoration: none; word-break: break-word; } .ia-src a:hover { text-decoration: underline; }
    .ia-note { font-size: .85rem !important; color: rgba(214,226,240,.55) !important; margin-top: 16px !important; }
    @media (max-width: 900px) { .ia-nums { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 460px) { .ia-nums { grid-template-columns: 1fr; } }
  `],
})
export class InsightPageComponent implements OnInit, OnDestroy {
  lang = inject(LanguageService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private title = inject(Title);
  private meta = inject(Meta);
  private doc = inject(DOCUMENT);
  a = signal<Insight | null>(null);
  booking = SITE_CONFIG.bookingUrl;
  private subs: Subscription[] = [];

  ngOnInit(): void {
    this.subs.push(this.route.paramMap.subscribe((p) => {
      const a = insightBySlug(p.get('slug'));
      if (!a) { this.router.navigate(['/insights']); return; }
      this.a.set(a); this.seo();
      if (typeof window !== 'undefined') window.scrollTo(0, 0);
    }));
    this.subs.push(this.lang.currentLang$.subscribe(() => this.seo()));
  }
  ngOnDestroy(): void { this.subs.forEach((s) => s.unsubscribe()); this.doc.getElementById('art-ld')?.remove(); }

  private seo(): void {
    const a = this.a();
    if (!a) return;
    const ar = this.lang.isArabic;
    const url = `${SITE_CONFIG.siteUrl}/insights/${a.slug}`;
    const t = ar ? a.titleAr : a.titleEn;
    const d = ar ? a.summaryAr : a.summaryEn;
    this.title.setTitle(`${t} | ${ar ? 'محمد كردي' : 'Muhammad Kordy'}`);
    this.meta.updateTag({ name: 'description', content: d });
    this.meta.updateTag({ property: 'og:title', content: t });
    this.meta.updateTag({ property: 'og:description', content: d });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:type', content: 'article' });
    setCanonical(this.doc, url);
    let ld = this.doc.getElementById('art-ld');
    if (!ld) { ld = this.doc.createElement('script'); ld.id = 'art-ld'; ld.setAttribute('type', 'application/ld+json'); this.doc.head.appendChild(ld); }
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: t, description: d, datePublished: a.date, inLanguage: ar ? 'ar' : 'en',
      author: { '@type': 'Person', name: 'Muhammad Kordy', url: SITE_CONFIG.siteUrl }, mainEntityOfPage: url });
  }
}

function setCanonical(doc: Document, url: string): void {
  let link = doc.querySelector('link[rel="canonical"]');
  if (!link) { link = doc.createElement('link'); link.setAttribute('rel', 'canonical'); doc.head.appendChild(link); }
  link.setAttribute('href', url);
}
