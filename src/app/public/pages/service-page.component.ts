import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { LanguageService } from '../../core/language.service';
import { SITE_CONFIG } from '../../core/site-config';
import { SERVICES, ServiceInfo, serviceBySlug } from '../../core/services-data';
import { QuickCheckComponent } from '../components/quick-check/quick-check.component';

/**
 * One page per service (/services/:slug), written for the search a buyer types,
 * e.g. "دراسة جدوى في السعودية". Prerendered so Google reads the full text.
 */
@Component({
  selector: 'app-service-page',
  standalone: true,
  imports: [RouterLink, QuickCheckComponent],
  template: `
  @if (svc(); as s) {
    <article class="sp" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'">
      <header class="sp-hero">
        <div class="container">
          <nav class="sp-crumbs">
            <a routerLink="/">{{ lang.isArabic ? 'الرئيسية' : 'Home' }}</a>
            <span>/</span>
            <a routerLink="/" fragment="services">{{ lang.isArabic ? 'الخدمات' : 'Services' }}</a>
            <span>/</span>
            <span>{{ lang.isArabic ? s.ar : s.en }}</span>
          </nav>
          <span class="sp-eyebrow">{{ lang.isArabic ? s.ar : s.en }}</span>
          <h1>{{ lang.isArabic ? s.h1Ar : s.h1En }}</h1>
          <p class="sp-intro">{{ lang.isArabic ? s.introAr : s.introEn }}</p>
          <div class="sp-ctas">
            <a class="sp-btn" [href]="booking" target="_blank" rel="noopener">{{ lang.isArabic ? 'احجز مكالمة مجانية 30 دقيقة' : 'Book a free 30-minute call' }}</a>
            <a class="sp-btn ghost" [href]="wa(s)" target="_blank" rel="noopener">{{ lang.isArabic ? 'اسألني على واتساب' : 'Ask me on WhatsApp' }}</a>
            @if (s.sample) { <a class="sp-link" [routerLink]="s.sample">{{ lang.isArabic ? s.sampleAr : s.sampleEn }}</a> }
          </div>
          <ul class="sp-proof">
            <li><b dir="ltr">347</b>{{ lang.isArabic ? 'دراسة جدوى وبحث سوق' : 'feasibility and market studies' }}</li>
            <li><b dir="ltr">5</b>{{ lang.isArabic ? 'أسواق عربية' : 'Arab markets' }}</li>
            <li><b>NDA</b>{{ lang.isArabic ? 'قبل أن تشارك بياناتك' : 'before you share any data' }}</li>
          </ul>
        </div>
      </header>

      <section class="sp-sec container">
        <div class="sp-grid">
          <div class="sp-card">
            <h2>{{ lang.isArabic ? 'لمن هذه الخدمة؟' : 'Who is it for?' }}</h2>
            <ul class="sp-list">
              @for (x of (lang.isArabic ? s.forAr : s.forEn); track x) { <li>{{ x }}</li> }
            </ul>
          </div>
          <div class="sp-card gold">
            <h2>{{ lang.isArabic ? 'ما الذي تستلمه؟' : 'What do you receive?' }}</h2>
            <ul class="sp-list check">
              @for (x of (lang.isArabic ? s.getAr : s.getEn); track x) { <li>{{ x }}</li> }
            </ul>
          </div>
        </div>
      </section>

      <section class="sp-sec container">
        <h2 class="sp-h2">{{ lang.isArabic ? 'كيف نعمل' : 'How we work' }}</h2>
        <ol class="sp-steps">
          @for (x of (lang.isArabic ? s.stepsAr : s.stepsEn); track x; let i = $index) {
            <li><span dir="ltr">{{ (i + 1).toString().padStart(2, '0') }}</span><p>{{ x }}</p></li>
          }
        </ol>
        <p class="sp-weeks"><b>{{ lang.isArabic ? 'المدة:' : 'Timeline:' }}</b> {{ lang.isArabic ? 'نتفق عليها حسب احتياجك وموعد قرارك، ولو مستعجل أقدر أسلّم أسرع. تُكتب بوضوح في العرض.' : 'Set around your need and your decision date; if you are in a hurry I can deliver faster. It is written in the proposal.' }}</p>
        <p class="sp-price">{{ lang.isArabic
          ? 'السعر يتحدد حسب النطاق، وتستلمه في عرض مكتوب بسعر نهائي بالريال أو بعملتك قبل أن تلتزم بشيء.'
          : 'The price depends on the scope. You get it in a written proposal with a fixed price, in riyals or your currency, before you commit to anything.' }}</p>
      </section>

      <section class="sp-sec container">
        <h2 class="sp-h2">{{ lang.isArabic ? 'أسئلة شائعة' : 'Questions' }}</h2>
        <div class="sp-faq">
          @for (f of s.faq; track f.qEn) {
            <details>
              <summary>{{ lang.isArabic ? f.qAr : f.qEn }}</summary>
              <p>{{ lang.isArabic ? f.aAr : f.aEn }}</p>
            </details>
          }
        </div>
      </section>

      <section class="sp-sec container">
        <div class="sp-end">
          <div>
            <h2>{{ lang.isArabic ? 'مش متأكد إنها الخدمة المناسبة؟' : 'Not sure this is the right service?' }}</h2>
            <p>{{ lang.isArabic ? 'ثلاثة أسئلة سريعة تقول لك من أين تبدأ.' : 'Three quick questions tell you where to start.' }}</p>
          </div>
          <button type="button" class="sp-btn" (click)="checkOpen.set(true)">{{ lang.isArabic ? 'اعرف خطوتك الأولى في 30 ثانية' : 'Find your first step in 30 seconds' }}</button>
        </div>
        <h3 class="sp-others-h">{{ lang.isArabic ? 'خدمات أخرى' : 'Other services' }}</h3>
        <div class="sp-others">
          @for (o of others(s); track o.slug) {
            <a [routerLink]="['/services', o.slug]"><b>{{ lang.isArabic ? o.ar : o.en }}</b><small>{{ lang.isArabic ? o.qAr : o.qEn }}</small></a>
          }
        </div>
      </section>
    </article>
    @if (checkOpen()) { <app-quick-check (closed)="checkOpen.set(false)"></app-quick-check> }
  }
  `,
  styles: [`
    .sp { padding-bottom: 80px; color: #D6E2F0; }
    .sp-hero { padding: 130px 0 56px; background: radial-gradient(80% 120% at 85% 0%, rgba(216,185,120,.13), transparent 60%), linear-gradient(180deg, #0A0F1A, #070A12); border-bottom: 1px solid rgba(216,185,120,.14); }
    .sp-crumbs { display: flex; flex-wrap: wrap; gap: 8px; font-size: .85rem; color: rgba(214,226,240,.55); margin-bottom: 26px; }
    .sp-crumbs a { color: rgba(214,226,240,.75); text-decoration: none; } .sp-crumbs a:hover { color: #E9D08C; }
    .sp-eyebrow { color: #D8B978; font-weight: 600; font-size: .95rem; }
    h1 { margin: 12px 0 18px; color: #fff; font-size: clamp(1.9rem, 4.4vw, 3.1rem); line-height: 1.3; font-weight: 600; max-width: 22ch; }
    .sp-intro { max-width: 62ch; font-size: clamp(1.02rem, 1.6vw, 1.2rem); line-height: 1.95; color: rgba(214,226,240,.82); margin: 0 0 28px; }
    .sp-ctas { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 18px; }
    .sp-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 52px; padding: 0 26px; border-radius: 999px; border: 0; cursor: pointer; font: inherit; font-weight: 800; text-decoration: none; background: linear-gradient(135deg, #E9D08C, #C9A25E); color: #0A0F1A; }
    .sp-btn.ghost { background: transparent; color: #F4EEDF; border: 1px solid rgba(255,255,255,.22); font-weight: 600; }
    .sp-link { color: #E9D08C; font-weight: 600; text-decoration: none; border-bottom: 1px solid rgba(233,208,140,.45); }
    .sp-proof { list-style: none; display: flex; flex-wrap: wrap; gap: 10px 28px; padding: 0; margin: 34px 0 0; color: rgba(214,226,240,.7); font-size: .95rem; }
    .sp-proof b { color: #E9D08C; font-size: 1.35rem; margin-inline-end: 8px; }
    .sp-sec { padding-top: clamp(48px, 6vw, 76px); }
    .sp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .sp-card { padding: clamp(24px, 3.4vw, 36px); border-radius: 22px; background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.07); }
    .sp-card.gold { background: radial-gradient(120% 120% at 0 0, rgba(216,185,120,.12), transparent 60%), rgba(255,255,255,.03); border-color: rgba(216,185,120,.25); }
    .sp-card h2, .sp-h2 { color: #fff; font-size: clamp(1.3rem, 2.4vw, 1.75rem); margin: 0 0 18px; font-weight: 600; }
    .sp-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
    .sp-list li { position: relative; padding-inline-start: 22px; line-height: 1.8; }
    .sp-list li::before { content: ""; position: absolute; inset-inline-start: 0; top: .8em; width: 8px; height: 8px; border-radius: 50%; background: #D8B978; }
    .sp-list.check li::before { content: "✓"; width: auto; height: auto; background: none; color: #2ED18B; top: 0; font-weight: 700; }
    .sp-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; counter-reset: none; }
    .sp-steps li { padding: 22px; border-radius: 18px; background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.07); }
    .sp-steps span { color: #D8B978; font-weight: 700; font-size: 1.4rem; }
    .sp-steps p { margin: 10px 0 0; line-height: 1.75; }
    .sp-weeks { margin: 22px 0 6px; } .sp-weeks b { color: #E9D08C; }
    .sp-price { margin: 0; color: rgba(214,226,240,.7); line-height: 1.8; }
    .sp-faq { display: grid; gap: 10px; max-width: 860px; }
    details { border-radius: 16px; background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.07); padding: 4px 20px; }
    summary { cursor: pointer; padding: 16px 0; color: #fff; font-weight: 600; list-style: none; }
    summary::-webkit-details-marker { display: none; }
    summary::after { content: "+"; float: inline-end; color: #D8B978; font-size: 1.3rem; line-height: 1; }
    details[open] summary::after { content: "−"; }
    details p { margin: 0 0 18px; line-height: 1.9; color: rgba(214,226,240,.8); }
    .sp-end { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; padding: clamp(24px, 4vw, 40px); border-radius: 24px; border: 1px solid rgba(216,185,120,.25); background: radial-gradient(100% 140% at 100% 0, rgba(25,227,193,.08), transparent 60%), rgba(255,255,255,.03); }
    .sp-end h2 { color: #fff; margin: 0 0 6px; font-size: clamp(1.25rem, 2.2vw, 1.6rem); } .sp-end p { margin: 0; color: rgba(214,226,240,.7); }
    .sp-others-h { color: #fff; margin: 44px 0 14px; font-size: 1.15rem; }
    .sp-others { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 12px; }
    .sp-others a { display: flex; flex-direction: column; gap: 6px; padding: 18px; border-radius: 16px; text-decoration: none; background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.07); transition: border-color .2s, transform .2s; }
    .sp-others a:hover { border-color: rgba(216,185,120,.5); transform: translateY(-2px); }
    .sp-others b { color: #fff; } .sp-others small { color: rgba(214,226,240,.62); line-height: 1.6; }
    @media (max-width: 900px) { .sp-grid { grid-template-columns: 1fr; } .sp-steps { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 520px) { .sp-steps { grid-template-columns: 1fr; } .sp-ctas .sp-btn { width: 100%; } }
  `],
})
export class ServicePageComponent implements OnInit, OnDestroy {
  lang = inject(LanguageService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private title = inject(Title);
  private meta = inject(Meta);
  private doc = inject(DOCUMENT);
  svc = signal<ServiceInfo | null>(null);
  checkOpen = signal(false);
  booking = SITE_CONFIG.bookingUrl;
  private subs: Subscription[] = [];

  ngOnInit(): void {
    this.subs.push(this.route.paramMap.subscribe((p) => {
      const s = serviceBySlug(p.get('slug'));
      if (!s) { this.router.navigate(['/']); return; }
      this.svc.set(s);
      this.applySeo();
      if (typeof window !== 'undefined') window.scrollTo(0, 0);
    }));
    this.subs.push(this.lang.currentLang$.subscribe(() => this.applySeo()));
  }
  ngOnDestroy(): void { this.subs.forEach((s) => s.unsubscribe()); this.doc.getElementById('svc-ld')?.remove(); }

  others(s: ServiceInfo): ServiceInfo[] { return SERVICES.filter((o) => o.slug !== s.slug); }
  wa(s: ServiceInfo): string {
    const msg = this.lang.isArabic ? `السلام عليكم محمد، عندي سؤال عن خدمة ${s.ar}.` : `Hi Muhammad, I have a question about your ${s.en} service.`;
    return `https://wa.me/${SITE_CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
  }

  private applySeo(): void {
    const s = this.svc();
    if (!s) return;
    const ar = this.lang.isArabic;
    const url = `${SITE_CONFIG.siteUrl}/services/${s.slug}`;
    const t = ar ? `${s.ar} في السعودية والخليج | محمد كردي` : `${s.en} in Saudi Arabia & the Gulf | Muhammad Kordy`;
    const d = ar ? s.metaAr : s.metaEn;
    this.title.setTitle(t);
    this.meta.updateTag({ name: 'description', content: d });
    this.meta.updateTag({ property: 'og:title', content: t });
    this.meta.updateTag({ property: 'og:description', content: d });
    this.meta.updateTag({ property: 'og:url', content: url });
    let link = this.doc.querySelector('link[rel="canonical"]');
    if (!link) { link = this.doc.createElement('link'); link.setAttribute('rel', 'canonical'); this.doc.head.appendChild(link); }
    link.setAttribute('href', url);
    let ld = this.doc.getElementById('svc-ld');
    if (!ld) { ld = this.doc.createElement('script'); ld.id = 'svc-ld'; ld.setAttribute('type', 'application/ld+json'); this.doc.head.appendChild(ld); }
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'Service', name: ar ? s.ar : s.en, description: d, url, areaServed: ['SA', 'AE', 'QA', 'KW', 'BH', 'OM', 'EG'],
          provider: { '@type': 'Person', name: 'Muhammad Kordy', url: SITE_CONFIG.siteUrl } },
        { '@type': 'FAQPage', mainEntity: s.faq.map((f) => ({ '@type': 'Question', name: ar ? f.qAr : f.qEn, acceptedAnswer: { '@type': 'Answer', text: ar ? f.aAr : f.aEn } })) },
      ],
    });
  }
}
