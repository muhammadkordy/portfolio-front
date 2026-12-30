import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../core/language.service';

export interface QuoteRequest { service: string; message: string }

/**
 * Pricing, shown honestly: there are no packages, so the section explains the three things
 * the price depends on as an equation, then lets the visitor build a quote request in a few taps.
 */
@Component({
  selector: 'app-pricing-builder',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="section pb" id="pricing" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'">
      <div class="container">
        <div class="pb-head">
          <span class="pb-eyebrow">{{ lang.isArabic ? 'الفصل 04 · السعر' : 'Chapter 04 · The price' }}</span>
          <h2 class="pb-title">{{ lang.isArabic ? 'سعرك على قدّ سؤالك. لا أكثر.' : 'You pay for the size of your question. Nothing more.' }}</h2>
          <p class="pb-sub">{{ lang.isArabic
            ? 'لا توجد باقات جاهزة تدفع فيها ثمن أشياء لا تحتاجها. ثلاثة أشياء فقط تحدد السعر:'
            : 'No ready-made packages where you pay for things you don’t need. Only three things set the price:' }}</p>
        </div>

        <!-- The equation -->
        <div class="pb-eq" role="list">
          @for (t of terms(); track t.k; let last = $last) {
            <div class="pb-term" role="listitem">
              <span class="pb-k">{{ t.k }}</span>
              <strong>{{ t.t }}</strong>
              <small>{{ t.d }}</small>
            </div>
            @if (!last) { <span class="pb-op" aria-hidden="true">×</span> }
          }
          <span class="pb-op pb-eq-sign" aria-hidden="true">=</span>
          <div class="pb-term pb-result" role="listitem">
            <span class="pb-k">✦</span>
            <strong>{{ lang.isArabic ? 'عرض مكتوب بسعر نهائي' : 'A written proposal with a fixed price' }}</strong>
            <small>{{ lang.isArabic ? 'بالريال أو بعملتك، قبل أن تلتزم بشيء' : 'In riyals or your currency, before you commit to anything' }}</small>
          </div>
        </div>

        <!-- Build a request -->
        <div class="pb-builder">
          <div class="pb-builder-head">
            <h3>{{ lang.isArabic ? 'جهّز طلبك في 10 ثوانٍ' : 'Build your request in 10 seconds' }}</h3>
            <span class="pb-free">{{ lang.isArabic ? 'المكالمة الأولى مجانية · 30 دقيقة' : 'The first call is free · 30 minutes' }}</span>
          </div>

          <div class="pb-group">
            <span class="pb-label">{{ lang.isArabic ? 'ماذا تحتاج؟' : 'What do you need?' }}</span>
            <div class="pb-chips">
              @for (n of needs(); track n; let i = $index) {
                <button type="button" class="pb-chip" [class.on]="picked().has(i)" [attr.aria-pressed]="picked().has(i)" (click)="toggle(i)">{{ n }}</button>
              }
            </div>
          </div>

          <div class="pb-row">
            <div class="pb-group">
              <span class="pb-label">{{ lang.isArabic ? 'البيانات' : 'Data' }}</span>
              <div class="pb-seg">
                @for (o of dataOpts(); track o; let i = $index) {
                  <button type="button" [class.on]="data() === i" (click)="data.set(i)">{{ o }}</button>
                }
              </div>
            </div>
            <div class="pb-group">
              <span class="pb-label">{{ lang.isArabic ? 'متى تحتاجها؟' : 'When do you need it?' }}</span>
              <div class="pb-seg">
                @for (o of timeOpts(); track o; let i = $index) {
                  <button type="button" [class.on]="time() === i" (click)="time.set(i)">{{ o }}</button>
                }
              </div>
            </div>
          </div>

          <div class="pb-out">
            <p class="pb-summary">{{ summary() }}</p>
            <div class="pb-actions">
              <button type="button" class="btn btn--solid-gold" [disabled]="!picked().size" (click)="send()">
                {{ lang.isArabic ? 'اطلب عرض السعر' : 'Request my quote' }}
              </button>
              <a class="btn btn--ghost-gold" [class.disabled]="!picked().size" [attr.aria-disabled]="!picked().size"
                 [href]="picked().size ? waLink() : null" target="_blank" rel="noopener">{{ lang.isArabic ? 'أرسله على واتساب' : 'Send on WhatsApp' }}</a>
            </div>
          </div>
        </div>

        <p class="pb-nda">{{ lang.isArabic ? 'يمكن توقيع اتفاقية عدم إفشاء (NDA) قبل أن تشارك أي بيانات.' : 'An NDA can be signed before you share any data.' }}</p>
        <a class="pb-calc" routerLink="/feasibility">
          <span class="pb-calc-ico" aria-hidden="true">%</span>
          <span><b>{{ lang.isArabic ? 'قبل أن تطلب: جرّب حاسبة الجدوى المجانية' : 'Before you ask: try the free feasibility calculator' }}</b>
          <small>{{ lang.isArabic ? 'أربعة أرقام، ودقيقة واحدة، وتعرف نقطة التعادل ومدة الاسترداد.' : 'Four numbers, one minute: break-even and payback period.' }}</small></span>
          <span aria-hidden="true">{{ lang.isArabic ? '←' : '→' }}</span>
        </a>
      </div>
    </section>
  `,
  styles: [`
    .pb-head { max-width: 760px; margin-bottom: 30px; }
    .pb-eyebrow { font-family: var(--font-head); font-size: .9rem; letter-spacing: .2em; font-weight: 600; color: var(--gold); text-transform: uppercase; }
    .pb-title { margin: 10px 0 12px; font-family: var(--font-head); font-weight: 400; font-size: clamp(1.9rem, 3.6vw, 2.7rem); line-height: 1.25; color: #fff; }
    .pb-sub { margin: 0; color: var(--ink-soft); line-height: 1.8; }
    .pb-eq { display: flex; align-items: stretch; gap: 10px; flex-wrap: wrap; }
    .pb-term {
      flex: 1 1 180px; display: flex; flex-direction: column; gap: 6px; padding: 18px; border-radius: 16px;
      border: 1px solid rgba(255,255,255,.08); background: rgba(255,255,255,.025);
    }
    .pb-k { font-family: var(--font-mono); font-size: .75rem; color: var(--gold); }
    .pb-term strong { color: #fff; font-size: 1.02rem; font-weight: 600; }
    .pb-term small { color: var(--muted); font-size: .83rem; line-height: 1.6; }
    .pb-op { align-self: center; font-family: var(--font-head); font-size: 2rem; color: rgba(216,185,120,.7); line-height: 1; }
    .pb-result { border-color: rgba(216,185,120,.55); background: linear-gradient(135deg, rgba(216,185,120,.16), rgba(216,185,120,.03)); }
    .pb-result strong { color: #F0D9AA; }

    .pb-builder { margin-top: 30px; padding: clamp(18px, 3vw, 30px); border-radius: 22px; border: 1px solid rgba(216,185,120,.22); background: radial-gradient(90% 120% at 0% 0%, rgba(216,185,120,.08), transparent 60%), rgba(12,16,32,.7); }
    .pb-builder-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 18px; }
    .pb-builder-head h3 { margin: 0; color: #fff; font-size: 1.25rem; font-weight: 600; }
    .pb-free { padding: 6px 12px; border-radius: 999px; font-size: .8rem; color: #dff5ea; border: 1px solid rgba(47,182,124,.4); background: rgba(47,182,124,.08); }
    .pb-group { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
    .pb-label { font-size: .82rem; color: var(--muted); }
    .pb-chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .pb-chip { padding: 9px 14px; border-radius: 999px; cursor: pointer; font: inherit; font-size: .88rem; color: var(--ink-soft); background: transparent; border: 1px solid rgba(255,255,255,.14); transition: all .2s; }
    .pb-chip:hover { border-color: rgba(216,185,120,.45); color: #fff; }
    .pb-chip.on { color: #0A0F1A; background: linear-gradient(135deg, #F0D9AA, #C9A464); border-color: transparent; font-weight: 600; }
    .pb-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
    .pb-seg { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 4px; border-radius: 12px; background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.07); width: fit-content; }
    .pb-seg button { padding: 8px 14px; border-radius: 9px; cursor: pointer; font: inherit; font-size: .85rem; color: var(--ink-soft); background: transparent; border: 0; }
    .pb-seg button.on { color: #0A0F1A; background: #D8B978; font-weight: 600; }
    .pb-out { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; margin-top: 8px; padding-top: 18px; border-top: 1px dashed rgba(216,185,120,.25); }
    .pb-summary { margin: 0; flex: 1 1 320px; color: #f2e6cc; line-height: 1.7; font-size: .95rem; }
    .pb-actions { display: flex; flex-wrap: wrap; gap: 10px; }
    .btn.disabled { opacity: .45; pointer-events: none; }
    .pb-calc { display: flex; align-items: center; gap: 14px; max-width: 620px; margin: 22px auto 0; padding: 14px 18px; border-radius: 14px; text-decoration: none;
      border: 1px dashed rgba(216,185,120,.4); color: #F4EEDF; transition: background .2s, border-color .2s; }
    .pb-calc:hover { background: rgba(216,185,120,.08); border-style: solid; }
    .pb-calc b { display: block; font-weight: 600; } .pb-calc small { color: var(--muted); font-size: .82rem; }
    .pb-calc span:nth-child(2) { flex: 1; }
    .pb-calc-ico { width: 38px; height: 38px; border-radius: 10px; display: grid; place-items: center; background: rgba(216,185,120,.14); color: #E9D08C; font-weight: 800; flex: none; }
    .pb-nda { margin: 16px 0 0; text-align: center; font-size: .82rem; color: var(--muted); }
    @media (max-width: 860px) { .pb-op { display: none; } .pb-row { grid-template-columns: minmax(0, 1fr); } }
  `],
})
export class PricingBuilderComponent {
  lang = inject(LanguageService);
  @Output() quote = new EventEmitter<QuoteRequest>();

  picked = signal<Set<number>>(new Set());
  data = signal(2);
  time = signal(0);

  terms() {
    return this.lang.isArabic
      ? [
          { k: '01', t: 'عدد الأسئلة', d: 'كم سؤالًا يجب أن تجيب عنه الدراسة لتتخذ قرارك؟' },
          { k: '02', t: 'نوع البيانات', d: 'مصادر مكتبية ورسمية، أم بحث ميداني واستبيانات؟' },
          { k: '03', t: 'موعد التسليم', d: 'التسليم المستعجل يحتاج فريقًا ووقتًا أكبر.' },
        ]
      : [
          { k: '01', t: 'Number of questions', d: 'How many questions must the study answer for your decision?' },
          { k: '02', t: 'Type of data', d: 'Desk and official sources, or field research and surveys?' },
          { k: '03', t: 'Delivery date', d: 'A rush delivery needs more people and hours.' },
        ];
  }

  needs(): string[] {
    return this.lang.isArabic
      ? ['دراسة جدوى', 'حجم السوق', 'تحليل المنافسين', 'خطة دخول السوق', 'لوحة Power BI', 'خطة عمل وميزانية', 'عرض للمستثمرين']
      : ['Feasibility study', 'Market size', 'Competitor analysis', 'Go-to-market plan', 'Power BI dashboard', 'Business plan & budget', 'Investor deck'];
  }

  dataOpts(): string[] {
    return this.lang.isArabic ? ['مكتبية', 'ميدانية', 'لا أعرف بعد'] : ['Desk', 'Field', 'Not sure yet'];
  }

  timeOpts(): string[] {
    return this.lang.isArabic ? ['عادي', 'مستعجل'] : ['Standard', 'Urgent'];
  }

  toggle(i: number): void {
    const s = new Set(this.picked());
    s.has(i) ? s.delete(i) : s.add(i);
    this.picked.set(s);
  }

  private chosen(): string[] {
    const n = this.needs();
    return [...this.picked()].sort((a, b) => a - b).map(i => n[i]);
  }

  summary(): string {
    const items = this.chosen();
    const ar = this.lang.isArabic;
    if (!items.length) return ar ? 'اختر ما تحتاجه، وسأجهّز لك عرضًا مكتوبًا بعد مكالمة قصيرة.' : 'Pick what you need, and I will prepare a written proposal after a short call.';
    const d = this.dataOpts()[this.data()];
    const t = this.timeOpts()[this.time()];
    return ar
      ? `طلبك: ${items.join('، ')} · بيانات: ${d} · التسليم: ${t}`
      : `Your request: ${items.join(', ')} · Data: ${d} · Delivery: ${t}`;
  }

  private message(): string {
    return this.lang.isArabic
      ? `أريد عرض سعر لـ: ${this.chosen().join('، ')}. البيانات: ${this.dataOpts()[this.data()]}. التسليم: ${this.timeOpts()[this.time()]}.`
      : `I would like a quote for: ${this.chosen().join(', ')}. Data: ${this.dataOpts()[this.data()]}. Delivery: ${this.timeOpts()[this.time()]}.`;
  }

  waLink(): string {
    return `https://wa.me/201000969003?text=${encodeURIComponent(this.message())}`;
  }

  send(): void {
    if (!this.picked().size) return;
    this.quote.emit({ service: this.chosen()[0], message: this.message() });
  }
}
