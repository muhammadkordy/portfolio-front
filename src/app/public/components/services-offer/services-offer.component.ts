import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../core/language.service';
import { serviceByKey } from '../../../core/services-data';

interface Offer {
  key: string;
  ar: string; en: string;
  whenAr: string; whenEn: string;
  qAr: string; qEn: string;
  getAr: string[]; getEn: string[];
  sample?: string; sampleAr?: string; sampleEn?: string;
}

/**
 * Services written the way a buyer thinks: when do I need it, what question does it answer,
 * what exactly do I receive, and can I see an example. Replaces the old "service modules"
 * and "capabilities" sections.
 */
@Component({
  selector: 'app-services-offer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="section so" id="services" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'">
      <div class="container">
        <div class="so-head">
          <span class="so-eyebrow">{{ lang.isArabic ? 'الفصل 02 · الطريقة' : 'Chapter 02 · The method' }}</span>
          <h2 class="so-title">{{ lang.isArabic ? 'اختر السؤال الذي يقلقك، وأنا أجيبك عنه بالأرقام' : 'Pick the question that keeps you up. I answer it with numbers.' }}</h2>
          <p class="so-sub">
            {{ lang.isArabic
              ? 'كل خدمة تبدأ بسؤال واضح وتنتهي بتوصية تستطيع أن تتخذ عليها قرارك. لا تقارير طويلة بلا فائدة.'
              : 'Every service starts with one clear question and ends with a recommendation you can act on. No long reports that go nowhere.' }}
          </p>
        </div>

        <div class="so-layout">
          <div class="so-list" role="tablist" [attr.aria-label]="lang.isArabic ? 'الخدمات' : 'Services'">
            @for (o of offers; track o.key; let i = $index) {
              <button type="button" role="tab" class="so-tab" [class.active]="active() === i" [attr.aria-selected]="active() === i" (click)="active.set(i)">
                <span class="so-n">{{ (i + 1).toString().padStart(2, '0') }}</span>
                <span class="so-tab-text">
                  <strong>{{ lang.isArabic ? o.ar : o.en }}</strong>
                  <small>{{ lang.isArabic ? o.qAr : o.qEn }}</small>
                </span>
              </button>
            }
          </div>

          @if (offers[active()]; as o) {
            <article class="so-panel" role="tabpanel">
              <span class="so-when">{{ lang.isArabic ? o.whenAr : o.whenEn }}</span>
              <h3>{{ lang.isArabic ? o.ar : o.en }}</h3>
              <p class="so-q">{{ lang.isArabic ? o.qAr : o.qEn }}</p>

              <h4>{{ lang.isArabic ? 'ما الذي تستلمه' : 'What you receive' }}</h4>
              <ul class="so-get">
                @for (g of (lang.isArabic ? o.getAr : o.getEn); track g) {
                  <li><span class="so-check" aria-hidden="true">✓</span>{{ g }}</li>
                }
              </ul>

              <div class="so-actions">
                <button type="button" class="btn btn--solid-gold" (click)="request.emit(lang.isArabic ? o.ar : o.en)">
                  {{ lang.isArabic ? 'اطلب عرضًا لهذه الخدمة' : 'Request a proposal for this' }}
                </button>
                @if (o.sample) {
                  <a class="btn btn--ghost-gold" [routerLink]="o.sample">{{ lang.isArabic ? o.sampleAr : o.sampleEn }}</a>
                }
              </div>
              @if (slugOf(o.key); as slug) {
                <a class="so-more" [routerLink]="['/services', slug]">{{ lang.isArabic ? 'كل التفاصيل: لمن الخدمة، الخطوات، المدة والأسئلة ←' : 'Full details: who it is for, steps, timeline and FAQ →' }}</a>
              }
            </article>
          }
        </div>

        <div class="so-always">
          <h3>{{ lang.isArabic ? 'في كل مشروع، مهما كان حجمه' : 'In every project, whatever its size' }}</h3>
          <div class="so-always-grid">
            @for (a of always(); track a.t) {
              <div class="so-a">
                <strong>{{ a.t }}</strong>
                <span>{{ a.d }}</span>
              </div>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .so-more { display: inline-block; margin-top: 18px; color: #E9D08C; font-weight: 600; text-decoration: none; border-bottom: 1px solid rgba(233,208,140,.45); padding-bottom: 2px; }
    .so-more:hover { color: #fff; }
    .so-head { max-width: 820px; margin-bottom: 30px; }
    .so-eyebrow { font-family: var(--font-head); font-size: .9rem; letter-spacing: .2em; font-weight: 600; color: var(--gold); text-transform: uppercase; }
    .so-title { margin: 10px 0 12px; font-family: var(--font-head); font-weight: 400; font-size: clamp(1.8rem, 3.4vw, 2.5rem); line-height: 1.3; color: #fff; }
    .so-sub { margin: 0; color: var(--ink-soft); line-height: 1.8; font-size: 1.02rem; }
    .so-layout { display: grid; grid-template-columns: minmax(0, .95fr) minmax(0, 1.05fr); gap: 18px; align-items: start; }
    .so-list { display: flex; flex-direction: column; gap: 8px; }
    .so-tab {
      display: flex; align-items: center; gap: 14px; width: 100%; padding: 14px 16px; text-align: start; cursor: pointer;
      border-radius: 14px; border: 1px solid rgba(255,255,255,.07); background: rgba(255,255,255,.02); color: inherit; font: inherit;
      transition: border-color .2s, background .2s;
    }
    .so-tab:hover { border-color: rgba(216,185,120,.3); }
    .so-tab.active { border-color: rgba(216,185,120,.55); background: linear-gradient(90deg, rgba(216,185,120,.12), rgba(216,185,120,.02)); }
    [dir=rtl] .so-tab.active { background: linear-gradient(270deg, rgba(216,185,120,.12), rgba(216,185,120,.02)); }
    .so-n { font-family: var(--font-mono); font-size: .75rem; color: var(--gold); flex: none; }
    .so-tab-text { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .so-tab-text strong { color: #fff; font-weight: 600; font-size: .98rem; }
    .so-tab-text small { color: var(--muted); font-size: .82rem; line-height: 1.5; }
    .so-panel {
      position: sticky; top: 110px; padding: 28px; border-radius: 20px;
      border: 1px solid rgba(216,185,120,.25);
      background: radial-gradient(120% 80% at 100% 0%, rgba(216,185,120,.10), transparent 55%), rgba(12,16,32,.75);
      animation: so-in .25s ease-out;
    }
    @keyframes so-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    .so-when { display: inline-block; padding: 5px 12px; border-radius: 999px; font-size: .78rem; color: #f2e6cc; border: 1px solid rgba(216,185,120,.3); }
    .so-panel h3 { margin: 14px 0 6px; font-family: var(--font-head); font-weight: 500; font-size: 1.6rem; color: #fff; }
    .so-q { margin: 0 0 20px; font-size: 1.12rem; color: var(--gold); line-height: 1.6; }
    .so-panel h4 { margin: 0 0 10px; font-size: .85rem; font-weight: 600; letter-spacing: .06em; color: var(--muted); text-transform: uppercase; }
    .so-get { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }
    .so-get li { display: flex; gap: 10px; color: var(--ink-soft); line-height: 1.6; }
    .so-check { flex: none; width: 20px; height: 20px; border-radius: 50%; display: grid; place-items: center; font-size: .7rem; color: #0A0F1A; background: #D8B978; margin-top: 3px; }
    .so-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 24px; }
    .so-always { margin-top: 34px; padding: 24px; border-radius: 18px; border: 1px dashed rgba(216,185,120,.3); }
    .so-always h3 { margin: 0 0 16px; font-size: 1.05rem; font-weight: 600; color: #fff; }
    .so-always-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
    .so-a { display: flex; flex-direction: column; gap: 4px; }
    .so-a strong { color: #f2e6cc; font-size: .95rem; }
    .so-a span { color: var(--muted); font-size: .85rem; line-height: 1.6; }
    @media (max-width: 980px) {
      .so-layout { grid-template-columns: minmax(0, 1fr); }
      .so-panel { position: static; }
      .so-always-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 560px) { .so-always-grid { grid-template-columns: minmax(0, 1fr); } .so-panel { padding: 20px; } }
  `],
})
export class ServicesOfferComponent {
  lang = inject(LanguageService);
  @Output() request = new EventEmitter<string>();
  active = signal(0);

  offers: Offer[] = [
    {
      key: 'feasibility',
      ar: 'دراسة جدوى', en: 'Feasibility study',
      whenAr: 'قبل أن تفتح مشروعًا أو فرعًا جديدًا', whenEn: 'Before you open a new business or branch',
      qAr: 'هل سيربح المشروع؟ ومتى يسترد رأس ماله؟', qEn: 'Will it make money, and when will it pay back?',
      getAr: ['تقدير الطلب والإيرادات من أرقام السوق الفعلية', 'رأس المال والتكاليف الشهرية بالتفصيل', 'نقطة التعادل ومدة استرداد رأس المال', 'ثلاثة سيناريوهات: متحفظ ومتوقع ومتفائل', 'توصية صريحة: ادخل، أو عدّل الخطة، أو توقّف'],
      getEn: ['Demand and revenue estimates from real market figures', 'Detailed start-up capital and monthly costs', 'Break-even point and payback period', 'Three scenarios: conservative, expected and optimistic', 'A plain recommendation: go, adjust the plan, or stop'],
      sample: '/report/feasibility-study', sampleAr: 'شاهد نموذج دراسة جدوى', sampleEn: 'See a sample feasibility study',
    },
    {
      key: 'market',
      ar: 'بحث سوق وحجم السوق', en: 'Market research & sizing',
      whenAr: 'قبل دخول سوق جديد أو إطلاق منتج', whenEn: 'Before entering a market or launching a product',
      qAr: 'كم حجم السوق فعلًا؟ ومن سيشتري منك؟', qEn: 'How big is the market really, and who will buy from you?',
      getAr: ['حجم السوق الكلي والقابل للاستهداف', 'شرائح العملاء وما يدفعهم للشراء', 'الأسعار السائدة وما يقبله العميل', 'المدن والقنوات الأكثر وعدًا', 'الفرص والمخاطر مرتبة حسب الأولوية'],
      getEn: ['Total and addressable market size', 'Customer segments and what makes them buy', 'Going prices and what customers will accept', 'The most promising cities and channels', 'Opportunities and risks, ranked by priority'],
      sample: '/report/ksa-food-delivery-2025', sampleAr: 'شاهد تقرير السوق السعودي', sampleEn: 'See the Saudi market report',
    },
    {
      key: 'competitors',
      ar: 'تحليل المنافسين', en: 'Competitor analysis',
      whenAr: 'عندما تخسر عملاء أو تراجع أسعارك', whenEn: 'When you are losing customers or reviewing prices',
      qAr: 'من ينافسك فعلًا؟ وأين تستطيع التفوق عليه؟', qEn: 'Who really competes with you, and where can you win?',
      getAr: ['خريطة المنافسين المباشرين وغير المباشرين', 'مقارنة الأسعار والعروض والخدمة', 'نقاط القوة والضعف لكل منافس', 'فجوات في السوق تستطيع أن تملأها'],
      getEn: ['A map of direct and indirect competitors', 'Price, offer and service comparison', 'Strengths and weaknesses of each competitor', 'Gaps in the market you can fill'],
      sample: '/report/competitive-intelligence', sampleAr: 'شاهد نموذج تحليل منافسين', sampleEn: 'See a sample competitor analysis',
    },
    {
      key: 'gtm',
      ar: 'خطة دخول السوق والتسويق', en: 'Go-to-market & marketing plan',
      whenAr: 'عند الإطلاق أو التوسع إلى مدينة أو دولة جديدة', whenEn: 'When launching or expanding to a new city or country',
      qAr: 'من أين أبدأ؟ وبأي قناة؟ وبكم؟', qEn: 'Where do I start, through which channel, and with what budget?',
      getAr: ['اختيار المدن والشرائح التي تبدأ بها', 'القنوات المناسبة وتوزيع الميزانية عليها', 'الرسائل التسويقية لكل شريحة', 'خطة تنفيذ مرحلية بأهداف قابلة للقياس'],
      getEn: ['Which cities and segments to start with', 'The right channels and how to split the budget', 'Marketing messages for each segment', 'A phased plan with measurable targets'],
      sample: '/report/go-to-market', sampleAr: 'شاهد نموذج خطة دخول سوق', sampleEn: 'See a sample go-to-market plan',
    },
    {
      key: 'bi',
      ar: 'لوحات Power BI', en: 'Power BI dashboards',
      whenAr: 'عندما تضيع أرقامك بين ملفات Excel', whenEn: 'When your numbers are lost across Excel files',
      qAr: 'كيف أعرف أداء شركتي بنظرة واحدة؟', qEn: 'How do I see how my business is doing at a glance?',
      getAr: ['لوحة مؤشرات مربوطة ببياناتك', 'المبيعات والهوامش والخصومات في مكان واحد', 'مقارنة بالشهر والسنة السابقة وبالأهداف', 'تدريب فريقك على استخدامها'],
      getEn: ['A KPI dashboard connected to your data', 'Sales, margins and discounts in one place', 'Comparisons with last month, last year and targets', 'Training for your team'],
      sample: '/dashboard/commercial', sampleAr: 'جرّب لوحة تجريبية', sampleEn: 'Try a sample dashboard',
    },
    {
      key: 'plan',
      ar: 'خطة عمل وميزانية تجارية', en: 'Business plan & commercial budget',
      whenAr: 'للتمويل، أو للمستثمرين، أو لخطة السنة القادمة', whenEn: 'For funding, investors or next year’s plan',
      qAr: 'كم أحتاج؟ وما الأرقام التي سأُحاسَب عليها؟', qEn: 'How much do I need, and which numbers will I be held to?',
      getAr: ['نموذج مالي تفتحه وتعدّل عليه', 'ميزانية تجارية وأهداف مبيعات شهرية', 'مؤشرات الأداء التي تتابعها', 'عرض تقديمي جاهز للمستثمر أو الإدارة'],
      getEn: ['A financial model you can open and edit', 'Commercial budget and monthly sales targets', 'The KPIs to track', 'A deck ready for investors or management'],
    },
  ];

  slugOf(key: string): string | undefined { return serviceByKey(key)?.slug; }

  always(): { t: string; d: string }[] {
    return this.lang.isArabic
      ? [
          { t: 'مكالمة أولى مجانية', d: '30 دقيقة نفهم فيها قرارك، وأقول لك بصراحة إن كانت الدراسة تستحق.' },
          { t: 'عرض مكتوب قبل البدء', d: 'النطاق والتسليمات والمدة والسعر، ولا يبدأ أي عمل قبل موافقتك.' },
          { t: 'مصادر موثّقة', d: 'كل رقم مذكور مصدره، من ساما والهيئة العامة للإحصاء إلى السوق مباشرة.' },
          { t: 'جلسة لمناقشة النتائج', d: 'نراجع التوصية معًا، وتسأل عن أي رقم قبل أن تقرر.' },
        ]
      : [
          { t: 'A free first call', d: '30 minutes to understand your decision, and an honest view on whether a study is worth it.' },
          { t: 'A written proposal first', d: 'Scope, deliverables, timeline and price. Nothing starts before you approve.' },
          { t: 'Sourced numbers', d: 'Every figure comes with its source, from SAMA and GASTAT to the market itself.' },
          { t: 'A results session', d: 'We go through the recommendation together, and you can question any number before you decide.' },
        ];
  }
}
