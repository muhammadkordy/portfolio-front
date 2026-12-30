import { Component, EventEmitter, Output, computed, inject, signal } from '@angular/core';
import { LanguageService } from '../../../core/language.service';

type Field = 'investment' | 'revenue' | 'margin' | 'fixed';

/**
 * Quick feasibility check from the visitor's OWN numbers (SAR).
 * No market assumptions are built in: every output is plain arithmetic on what was typed,
 * so the result is only as good as the inputs, which is exactly the pitch for a full study.
 */
@Component({
  selector: 'app-feasibility-calc',
  standalone: true,
  template: `
    <section class="section fc" id="feasibility" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'">
      <div class="container fc-box">
        <div class="fc-intro">
          <span class="fc-eyebrow">{{ lang.isArabic ? 'حاسبة مجانية' : 'Free calculator' }}</span>
          <h2 class="fc-title">{{ lang.isArabic ? 'حسبة جدوى سريعة لمشروعك' : 'A quick feasibility check for your project' }}</h2>
          <p class="fc-sub">
            {{ lang.isArabic
              ? 'اكتب أرقامك أنت بالريال السعودي، وستظهر لك نقطة التعادل ومدة استرداد رأس المال فورًا. الحاسبة لا تضيف أي افتراضات من عندها.'
              : 'Type your own numbers in Saudi riyals and see your break-even point and payback period instantly. The calculator adds no assumptions of its own.' }}
          </p>

          <div class="fc-fields">
            @for (f of fields(); track f.key) {
              <label class="fc-field">
                <span class="fc-label">{{ f.label }}</span>
                <span class="fc-input-wrap">
                  <input type="text" inputmode="decimal" dir="ltr" [placeholder]="f.placeholder"
                         [value]="raw()[f.key]" (input)="set(f.key, $any($event.target).value)" [attr.aria-label]="f.label">
                  <span class="fc-unit">{{ f.unit }}</span>
                </span>
                <span class="fc-hint">{{ f.hint }}</span>
              </label>
            }
          </div>
        </div>

        <div class="fc-result" aria-live="polite">
          @if (!ready()) {
            <p class="fc-empty">{{ lang.isArabic ? 'املأ الخانات الأربع لتظهر النتيجة.' : 'Fill in all four fields to see the result.' }}</p>
          } @else {
            <div class="fc-kpis">
              <div class="fc-kpi">
                <span class="fc-k">{{ lang.isArabic ? 'صافي الربح الشهري' : 'Monthly net profit' }}</span>
                <span class="fc-v" [class.neg]="r().profit < 0" dir="ltr">{{ money(r().profit) }}</span>
              </div>
              <div class="fc-kpi">
                <span class="fc-k">{{ lang.isArabic ? 'إيراد التعادل الشهري' : 'Break-even monthly revenue' }}</span>
                <span class="fc-v" dir="ltr">{{ r().breakEven === null ? '-' : money(r().breakEven!) }}</span>
              </div>
              <div class="fc-kpi">
                <span class="fc-k">{{ lang.isArabic ? 'مدة استرداد رأس المال' : 'Payback period' }}</span>
                <span class="fc-v">{{ paybackText() }}</span>
              </div>
              <div class="fc-kpi">
                <span class="fc-k">{{ lang.isArabic ? 'العائد في السنة الأولى' : 'First-year return' }}</span>
                <span class="fc-v" [class.neg]="r().roi < 0" dir="ltr">{{ pct(r().roi) }}</span>
              </div>
            </div>

            <div class="fc-bar" [attr.aria-label]="lang.isArabic ? 'الإيراد مقارنة بنقطة التعادل' : 'Revenue compared with break-even'">
              <div class="fc-bar-fill" [style.width.%]="coverage()"></div>
              @if (r().breakEven !== null) { <div class="fc-bar-mark" [style.inset-inline-start.%]="markPos()"></div> }
            </div>
            <p class="fc-verdict" [class.neg]="r().profit <= 0">{{ verdict() }}</p>
          }

          <div class="fc-note">
            <p>
              {{ lang.isArabic
                ? 'هذه حسبة من أرقامك فقط. دراسة الجدوى الكاملة تختبر الإيراد والتكاليف نفسها مقابل بيانات السوق الفعلية قبل أن تدفع ريالًا.'
                : 'This uses your numbers only. A full feasibility study tests the same revenue and costs against real market data before you spend a riyal.' }}
            </p>
            <button type="button" class="btn btn--solid-gold" (click)="requestStudy.emit()">
              {{ lang.isArabic ? 'اطلب دراسة جدوى كاملة' : 'Request a full feasibility study' }}
            </button>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .fc-box {
      display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); gap: 28px; padding: 34px;
      border-radius: 22px; border: 1px solid rgba(216,185,120,.18);
      background: radial-gradient(120% 140% at 0% 0%, rgba(216,185,120,.08), transparent 55%), rgba(12,16,32,.6);
    }
    .fc-eyebrow { font-family: var(--font-head); font-size: .9rem; letter-spacing: .2em; font-weight: 600; color: var(--gold); text-transform: uppercase; }
    .fc-title { margin: 10px 0 10px; font-family: var(--font-head); font-weight: 400; font-size: clamp(1.7rem, 3vw, 2.2rem); color: #fff; }
    .fc-sub { margin: 0 0 22px; color: var(--ink-soft); line-height: 1.8; }
    .fc-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
    .fc-field { display: flex; flex-direction: column; gap: 6px; }
    .fc-label { font-size: .86rem; color: #f2e6cc; font-weight: 600; }
    .fc-input-wrap { position: relative; display: flex; align-items: center; }
    .fc-input-wrap input {
      width: 100%; min-width: 0; height: 48px; padding: 0 64px 0 14px; border-radius: 12px; font: inherit; font-size: 1rem; color: #fff;
      background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.14);
    }
    .fc-input-wrap input:focus { outline: none; border-color: var(--gold); box-shadow: 0 0 0 3px rgba(216,185,120,.15); }
    .fc-unit { position: absolute; right: 12px; font-size: .78rem; color: var(--muted); pointer-events: none; }
    .fc-hint { font-size: .75rem; color: var(--muted); line-height: 1.5; }
    .fc-result { display: flex; flex-direction: column; gap: 16px; padding: 22px; border-radius: 16px; background: rgba(0,0,0,.25); border: 1px solid rgba(255,255,255,.07); }
    .fc-empty { margin: 0; color: var(--muted); }
    .fc-kpis { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .fc-kpi { display: flex; flex-direction: column; gap: 4px; padding: 14px; border-radius: 12px; background: rgba(255,255,255,.03); }
    .fc-k { font-size: .78rem; color: var(--muted); }
    .fc-v { font-family: var(--font-head); font-size: 1.25rem; color: #fff; }
    .fc-v.neg, .fc-verdict.neg { color: #ff8a7a; }
    .fc-bar { position: relative; height: 10px; border-radius: 999px; background: rgba(255,255,255,.08); overflow: visible; }
    .fc-bar-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #b8975a, #E7CF9E); }
    [dir=rtl] .fc-bar-fill { background: linear-gradient(270deg, #b8975a, #E7CF9E); margin-inline-start: 0; }
    .fc-bar-mark { position: absolute; top: -5px; width: 2px; height: 20px; background: #fff; }
    .fc-verdict { margin: 0; color: #cfe9d8; line-height: 1.7; font-size: .92rem; }
    .fc-note { margin-top: auto; padding-top: 14px; border-top: 1px solid rgba(255,255,255,.08); }
    .fc-note p { margin: 0 0 12px; color: var(--ink-soft); font-size: .86rem; line-height: 1.7; }
    @media (max-width: 900px) { .fc-box { grid-template-columns: minmax(0, 1fr); padding: 22px; } }
    @media (max-width: 520px) { .fc-fields, .fc-kpis { grid-template-columns: minmax(0, 1fr); } }
  `],
})
export class FeasibilityCalcComponent {
  lang = inject(LanguageService);
  @Output() requestStudy = new EventEmitter<void>();

  // Starts with a worked example (a small café in Riyadh) so visitors see a result at once, then type their own numbers
  raw = signal<Record<Field, string>>({ investment: '500,000', revenue: '120,000', margin: '35', fixed: '30,000' });

  private num(key: Field): number | null {
    const v = this.raw()[key].replace(/[,\s٬]/g, '').replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    if (v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  ready = computed(() => {
    const i = this.num('investment'), r = this.num('revenue'), m = this.num('margin'), f = this.num('fixed');
    return i !== null && i > 0 && r !== null && r >= 0 && m !== null && m > 0 && m <= 100 && f !== null && f >= 0;
  });

  r = computed(() => {
    const inv = this.num('investment') ?? 0, rev = this.num('revenue') ?? 0, f = this.num('fixed') ?? 0;
    const m = (this.num('margin') ?? 0) / 100;
    const profit = rev * m - f;
    const breakEven = m > 0 ? f / m : null;
    const payback = profit > 0 ? inv / profit : null;
    const roi = inv > 0 ? (profit * 12 - inv) / inv : 0;
    return { inv, rev, profit, breakEven, payback, roi };
  });

  coverage = computed(() => {
    const { rev, breakEven } = this.r();
    if (!breakEven) return 100;
    const max = Math.max(rev, breakEven) * 1.15;
    return max > 0 ? Math.min(100, (rev / max) * 100) : 0;
  });

  markPos = computed(() => {
    const { rev, breakEven } = this.r();
    if (!breakEven) return 0;
    const max = Math.max(rev, breakEven) * 1.15;
    return Math.min(100, (breakEven / max) * 100);
  });

  fields() {
    const ar = this.lang.isArabic;
    return [
      { key: 'investment' as Field, unit: ar ? 'ر.س' : 'SAR', placeholder: '500,000',
        label: ar ? 'رأس المال المطلوب' : 'Initial investment',
        hint: ar ? 'التجهيز والديكور والمعدات والتراخيص' : 'Fit-out, equipment and licences' },
      { key: 'revenue' as Field, unit: ar ? 'ر.س' : 'SAR', placeholder: '120,000',
        label: ar ? 'الإيراد الشهري المتوقع' : 'Expected monthly revenue',
        hint: ar ? 'متوسط المبيعات في الشهر' : 'Average sales per month' },
      { key: 'margin' as Field, unit: '%', placeholder: '35',
        label: ar ? 'هامش الربح الإجمالي' : 'Gross margin',
        hint: ar ? 'ما يتبقى من كل ريال بعد تكلفة البضاعة' : 'What is left of each riyal after the cost of goods' },
      { key: 'fixed' as Field, unit: ar ? 'ر.س' : 'SAR', placeholder: '30,000',
        label: ar ? 'التكاليف الثابتة الشهرية' : 'Fixed monthly costs',
        hint: ar ? 'الإيجار والرواتب والكهرباء والاشتراكات' : 'Rent, salaries, utilities and subscriptions' },
    ];
  }

  set(key: Field, value: string) {
    this.raw.update(r => ({ ...r, [key]: value }));
  }

  money(v: number): string {
    const s = Math.round(Math.abs(v)).toLocaleString('en-US');
    const sign = v < 0 ? '-' : '';
    return this.lang.isArabic ? `${sign}${s} ر.س` : `SAR ${sign}${s}`;
  }

  pct(v: number): string {
    return `${(v * 100).toFixed(0)}%`;
  }

  paybackText(): string {
    const p = this.r().payback;
    const ar = this.lang.isArabic;
    if (p === null) return ar ? 'لا يسترد' : 'Never';
    const months = Math.ceil(p);
    if (months <= 24) return ar ? `${months} شهر` : `${months} months`;
    const years = (p / 12).toFixed(1);
    return ar ? `${years} سنة` : `${years} years`;
  }

  verdict(): string {
    const { profit, breakEven, rev, payback } = this.r();
    const ar = this.lang.isArabic;
    if (profit <= 0) {
      return ar
        ? `بهذه الأرقام يخسر المشروع شهريًا. يحتاج إيرادًا لا يقل عن ${this.money(breakEven ?? 0)} في الشهر حتى يغطي تكاليفه.`
        : `With these numbers the project loses money every month. It needs at least ${this.money(breakEven ?? 0)} a month just to cover its costs.`;
    }
    const cushion = breakEven ? ((rev - breakEven) / rev) * 100 : 100;
    const months = Math.ceil(payback ?? 0);
    return ar
      ? `إيرادك أعلى من نقطة التعادل بنسبة ${cushion.toFixed(0)}%، ويسترد المشروع رأس ماله في ${months} شهر تقريبًا إذا تحققت هذه الأرقام.`
      : `Your revenue is ${cushion.toFixed(0)}% above break-even, and the project pays back its investment in about ${months} months if these numbers hold.`;
  }
}
