import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../core/language.service';

interface Sector {
  ar: string; en: string;
  qAr: string; qEn: string;
  link?: string; linkAr?: string; linkEn?: string;
}

/**
 * "Built for Saudi decisions", the sectors where Saudi Vision 2030 is creating demand,
 * each framed as the decision a client actually has to make. Only real work samples are linked;
 * no Saudi client is claimed.
 */
@Component({
  selector: 'app-saudi-focus',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="section ksa" id="saudi" [class.ksa--light]="light" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'">
      <div class="container">
        <div class="ksa-head">
          <span class="ksa-eyebrow">{{ lang.isArabic ? 'الفصل 01 · المشكلة' : 'Chapter 01 · The problem' }}</span>
          <h2 class="ksa-title">{{ lang.isArabic ? 'أغلب المشاريع لا تخسر بسبب الفكرة… بل بسبب سؤال لم يُسأل قبل الدفع.' : 'Most projects don’t lose money on the idea. They lose it on a question nobody asked before paying.' }}</h2>
          <p class="ksa-sub">
            {{ lang.isArabic
              ? 'هذه الأسئلة التي يسألها أصحاب المشاريع في السوق السعودي، في القطاعات التي تفتح فيها رؤية 2030 طلبًا جديدًا. أيّها يشبه سؤالك؟'
              : 'These are the questions business owners ask in the Saudi market, in the sectors where Vision 2030 is opening new demand. Which one sounds like yours?' }}
          </p>
        </div>

        <div class="ksa-grid">
          @for (s of sectors; track s.en; let i = $index) {
            <article class="ksa-card">
              <span class="ksa-num">{{ (i + 1).toString().padStart(2, '0') }}</span>
              <h3>{{ lang.isArabic ? s.ar : s.en }}</h3>
              <p class="ksa-q">{{ lang.isArabic ? s.qAr : s.qEn }}</p>
              @if (s.link) {
                <a class="ksa-link" [routerLink]="s.link">{{ lang.isArabic ? s.linkAr : s.linkEn }}<span aria-hidden="true">{{ lang.isArabic ? ' ←' : ' →' }}</span></a>
              }
            </article>
          }
        </div>

        <div class="ksa-terms">
          @for (t of terms(); track t) {
            <span class="ksa-chip"><span class="ksa-dot" aria-hidden="true"></span>{{ t }}</span>
          }
        </div>

        <a class="ksa-pulse" routerLink="/market-pulse">
          <span class="ksa-live"></span>{{ lang.isArabic ? 'استمع إلى «نبض السوق السعودي»: ملخص أسبوعي لإنفاق المستهلكين من بيانات ساما' : 'Listen to “Saudi Market Pulse”: a weekly recap of consumer spending from SAMA data' }}
          <span aria-hidden="true">{{ lang.isArabic ? '←' : '→' }}</span>
        </a>

        <div class="ksa-cta">
          <a class="btn btn--solid-gold" [href]="whatsAppLink()" target="_blank" rel="noopener">
            {{ lang.isArabic ? 'تواصل عبر واتساب' : 'Message me on WhatsApp' }}
          </a>
          <button type="button" class="btn btn--ghost-gold" (click)="bookCall.emit()">
            {{ lang.isArabic ? 'اطلب عرضًا مبدئيًا' : 'Request an initial proposal' }}
          </button>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .ksa { position: relative; }
    .ksa-head { max-width: 760px; margin-bottom: 34px; }
    .ksa-eyebrow { font-family: var(--font-head); font-size: .9rem; letter-spacing: .2em; font-weight: 600; color: var(--gold); text-transform: uppercase; }
    .ksa-title { margin: 10px 0 12px; font-family: var(--font-head); font-weight: 400; font-size: clamp(1.8rem, 3.4vw, 2.4rem); color: #fff; line-height: 1.3; }
    .ksa-sub { margin: 0; color: var(--ink-soft); line-height: 1.8; font-size: 1rem; }
    .ksa-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
    .ksa-card {
      display: flex; flex-direction: column; gap: 8px; padding: 22px; border-radius: 16px;
      background: linear-gradient(180deg, rgba(255,255,255,.035), rgba(255,255,255,.01));
      border: 1px solid rgba(255,255,255,.08); transition: border-color .25s, transform .25s;
    }
    .ksa-card:hover { border-color: rgba(216,185,120,.4); transform: translateY(-2px); }
    .ksa-num { font-family: var(--font-mono); font-size: .72rem; color: var(--gold); }
    .ksa-card h3 { margin: 0; font-family: var(--font-head); font-weight: 500; font-size: 1.1rem; color: #fff; }
    .ksa-q { margin: 0; color: var(--ink-soft); font-size: .92rem; line-height: 1.7; flex: 1; }
    .ksa-link { margin-top: 4px; color: var(--gold); font-size: .85rem; font-weight: 600; text-decoration: none; }
    .ksa-link:hover { text-decoration: underline; text-underline-offset: 3px; }
    .ksa-terms { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 26px; }
    .ksa-chip {
      display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; border-radius: 999px;
      border: 1px solid rgba(216,185,120,.22); background: rgba(216,185,120,.05); color: #f2e6cc; font-size: .85rem;
    }
    .ksa-dot { width: 6px; height: 6px; border-radius: 50%; background: #2fb67c; box-shadow: 0 0 0 3px rgba(47,182,124,.18); }
    .ksa-cta { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px; }
    .ksa-pulse { display: inline-flex; align-items: center; gap: 10px; margin-top: 22px; color: var(--gold); text-decoration: none; font-weight: 600; font-size: .92rem; }
    .ksa-pulse:hover { text-decoration: underline; text-underline-offset: 4px; }
    .ksa-live { width: 9px; height: 9px; border-radius: 50%; background: #D9483B; box-shadow: 0 0 0 0 rgba(217,72,59,.5); animation: ksaLive 1.6s infinite; }
    @keyframes ksaLive { 70% { box-shadow: 0 0 0 9px rgba(217,72,59,0); } 100% { box-shadow: 0 0 0 0 rgba(217,72,59,0); } }
    .ksa--light .ksa-pulse { color: #8A6A2F; }
    /* Light "paper" version: breaks the run of dark sections */
    .ksa--light { background: #E4DAC7; color: #141925; background-image: radial-gradient(rgba(20,25,37,.05) 1px, transparent 1px); background-size: 18px 18px; }
    .ksa--light .ksa-eyebrow { color: #8A6A2F; }
    .ksa--light .ksa-title { color: #141925; font-weight: 600; }
    .ksa--light .ksa-sub, .ksa--light .ksa-q { color: #4A5262; }
    .ksa--light .ksa-card { background: #fff; border-color: rgba(20,25,37,.08); box-shadow: 0 1px 2px rgba(20,25,37,.04), 0 10px 24px rgba(20,25,37,.06); }
    .ksa--light .ksa-card:hover { border-color: rgba(138,106,47,.45); box-shadow: 0 16px 34px rgba(20,25,37,.1); }
    .ksa--light .ksa-card h3 { color: #141925; font-weight: 600; }
    .ksa--light .ksa-num, .ksa--light .ksa-link { color: #8A6A2F; }
    .ksa--light .ksa-chip { background: #fff; border-color: rgba(20,25,37,.12); color: #1D2230; }
    .ksa--light .btn--ghost-gold { color: #141925; border-color: rgba(20,25,37,.35); }
    @media (max-width: 960px) { .ksa-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 600px) { .ksa-grid { grid-template-columns: minmax(0, 1fr); } .ksa-cta .btn { width: 100%; justify-content: center; } }
  `],
})
export class SaudiFocusComponent {
  lang = inject(LanguageService);
  @Output() bookCall = new EventEmitter<void>();
  @Input() light = false;

  sectors: Sector[] = [
    { ar: 'التجزئة والتجارة الإلكترونية', en: 'Retail & e-commerce',
      qAr: 'أي مدينة وأي فئة منتجات أبدأ بها، وكم يصرف المستهلك فيها فعلًا؟',
      qEn: 'Which city and which category do I start with, and how much do shoppers there actually spend?' },
    { ar: 'المطاعم وتوصيل الطعام', en: 'Restaurants & food delivery',
      qAr: 'هل السوق مشبع؟ ومن يسيطر على التوصيل؟ وأين توجد الفجوة؟',
      qEn: 'Is the market saturated, who controls delivery, and where is the gap?',
      link: '/report/ksa-food-delivery-2025', linkAr: 'شاهد تقرير السوق السعودي', linkEn: 'See the Saudi market report' },
    { ar: 'السياحة والضيافة', en: 'Tourism & hospitality',
      qAr: 'هل يكفي الطلب لتشغيل فندق أو تجربة سياحية جديدة، وبأي سعر ليلة؟',
      qEn: 'Is there enough demand for a new hotel or experience, and at what nightly rate?' },
    { ar: 'التعليم والتدريب', en: 'Education & training',
      qAr: 'ما البرامج المطلوبة فعلًا، ومن المنافسون، وما السعر الذي يقبله السوق؟',
      qEn: 'Which programs are really in demand, who competes, and what price will the market accept?' },
    { ar: 'الفعاليات والمعارض والترفيه', en: 'Events, exhibitions & entertainment',
      qAr: 'هل تستحق المشاركة في المعرض تكلفتها؟ وكيف أقيس العائد بعده؟',
      qEn: 'Is the exhibition worth its cost, and how do I measure the return afterwards?',
      link: '/dashboard/exhibition-roi', linkAr: 'شاهد لوحة عائد المعارض', linkEn: 'See the exhibition ROI dashboard' },
    { ar: 'العقار والسكن', en: 'Real estate & housing',
      qAr: 'ما الإيجار الواقعي في الحي، ونسبة الإشغال المتوقعة، ومدة استرداد رأس المال؟',
      qEn: 'What is the realistic rent in the district, the expected occupancy, and the payback period?' },
  ];

  terms(): string[] {
    return this.lang.isArabic
      ? ['التقارير بالعربية والإنجليزية', 'الأسعار بالريال السعودي', 'الاجتماعات بتوقيت الرياض', 'بيانات من ساما والهيئة العامة للإحصاء']
      : ['Reports in Arabic and English', 'Prices in Saudi riyals', 'Meetings on Riyadh time', 'Data from SAMA and GASTAT'];
  }

  whatsAppLink(): string {
    const text = this.lang.isArabic
      ? 'السلام عليكم محمد، عندي مشروع في السوق السعودي وأحتاج دراسة. ممكن نتكلم؟'
      : 'Hello Muhammad, I have a project in the Saudi market and need a study. Can we talk?';
    return `https://wa.me/201000969003?text=${encodeURIComponent(text)}`;
  }
}
