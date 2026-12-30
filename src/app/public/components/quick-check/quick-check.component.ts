import { Component, EventEmitter, HostListener, OnDestroy, OnInit, Output, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../core/language.service';
import { ServiceInfo, serviceByKey } from '../../../core/services-data';

interface Opt { ar: string; en: string; go?: string; svc?: string; }
interface Step { id: string; ar: string; en: string; opts: Opt[]; }

/**
 * "Your first step in 30 seconds": three taps that point any visitor (new idea, existing
 * business, expansion, dashboards or an investor plan) to the service that fits.
 * The first question asks what the visitor needs, so nobody is pushed into a feasibility study.
 */
@Component({
  selector: 'app-quick-check',
  standalone: true,
  imports: [RouterLink],
  template: `
  <div class="qc" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'" (click)="onBackdrop($event)">
    <div class="qc-card" role="dialog" aria-modal="true" [attr.aria-label]="lang.isArabic ? 'اعرف خطوتك الأولى' : 'Find your first step'">
      <button type="button" class="qc-x" (click)="close()" [attr.aria-label]="lang.isArabic ? 'إغلاق' : 'Close'">×</button>
      <div class="qc-top">
        <span>{{ label() }}</span>
        <span class="qc-clock">⏱ <b dir="ltr">{{ left() }}</b> {{ lang.isArabic ? 'ثانية' : 'sec' }}</span>
      </div>
      <div class="qc-bar"><i [style.width.%]="progress()"></i></div>

      @if (phase() === 'intro') {
        <div class="qc-step">
          <h2>{{ lang.isArabic ? 'اعرف خطوتك الأولى في 30 ثانية.' : 'Find your first step in 30 seconds.' }}</h2>
          <p class="qc-lead">{{ lang.isArabic
            ? 'ثلاثة أسئلة سريعة، سواء عندك فكرة جديدة أو مشروع قائم أو أرقام متفرقة، وتعرف من أين تبدأ قبل أن تدفع شيئًا.'
            : 'Three quick questions, whether you have a new idea, a running business or scattered numbers, and you will know where to start before you pay anything.' }}</p>
          <button type="button" class="qc-btn" (click)="begin()">{{ lang.isArabic ? 'ابدأ ←' : 'Start →' }}</button>
        </div>
      } @else if (phase() === 'q' && step(); as s) {
        <div class="qc-step">
          <p class="qc-q">{{ lang.isArabic ? s.ar : s.en }}</p>
          <div class="qc-opts">
            @for (o of s.opts; track o.en; let k = $index) {
              <button type="button" class="qc-opt" (click)="pick(o)"><span dir="ltr">{{ k + 1 }}</span>{{ lang.isArabic ? o.ar : o.en }}</button>
            }
          </div>
          @if (trail.length > 1) {
            <button type="button" class="qc-back" (click)="back()">{{ lang.isArabic ? '→ السؤال السابق' : '← Previous question' }}</button>
          }
        </div>
      } @else if (phase() === 'result' && result(); as r) {
        <div class="qc-step qc-res">
          <span class="qc-verdict">✓ {{ lang.isArabic ? 'خطوتك الأولى، في ' + used() + ' ثانية' : 'Your first step, in ' + used() + ' seconds' }}</span>
          <h2>{{ lang.isArabic ? 'ابدأ بـ' + r.ar + '.' : 'Start with ' + lowerFirst(r.en) + '.' }}</h2>
          <p>{{ lang.isArabic ? r.introAr : r.introEn }}</p>
          <div class="qc-facts">
            <div><small>{{ lang.isArabic ? 'السؤال الذي نجيبه' : 'The question we answer' }}</small><b>{{ lang.isArabic ? r.qAr : r.qEn }}</b></div>
            <div><small>{{ lang.isArabic ? 'المدة' : 'Timeline' }}</small><b>{{ lang.isArabic ? 'حسب موعد قرارك، ونسرّع لو مستعجل' : 'Set by your decision date; faster if you are in a hurry' }}</b></div>
            <div><small>{{ lang.isArabic ? 'أرقامك' : 'Your numbers' }}</small><b>{{ dataNote() }}</b></div>
          </div>
          <div class="qc-acts">
            <a class="qc-btn" href="https://cal.com/muhammad-kordy" target="_blank" rel="noopener">{{ lang.isArabic ? 'احجز مكالمة مجانية' : 'Book a free call' }}</a>
            <a class="qc-btn ghost" [href]="waLink(r)" target="_blank" rel="noopener">{{ lang.isArabic ? 'أرسل النتيجة على واتساب' : 'Send the result on WhatsApp' }}</a>
            <a class="qc-link" [routerLink]="['/services', r.slug]" (click)="close()">{{ lang.isArabic ? 'تفاصيل الخدمة' : 'Service details' }}</a>
          </div>
          <button type="button" class="qc-back" (click)="restart()">↺ {{ lang.isArabic ? 'أعد الاختبار' : 'Start again' }}</button>
        </div>
      }
    </div>
  </div>
  `,
  styles: [`
    .qc { position: fixed; inset: 0; z-index: 10001; display: grid; place-items: center; padding: 18px; background: rgba(3,5,10,.78); backdrop-filter: blur(8px); animation: qcIn .25s ease; }
    @keyframes qcIn { from { opacity: 0; } to { opacity: 1; } }
    .qc-card { position: relative; width: min(640px, 100%); max-height: calc(100vh - 36px); overflow: auto; background: #0D1322; border: 1px solid rgba(233,208,140,.22); border-radius: 22px; padding: clamp(22px, 5vw, 40px); box-shadow: 0 40px 100px rgba(0,0,0,.55); color: #F4EEDF; }
    .qc-card::before { content: ""; position: absolute; inset: 0 0 auto; height: 3px; background: linear-gradient(90deg, #E9D08C, #19E3C1); }
    .qc-x { position: absolute; top: 12px; inset-inline-end: 14px; width: 38px; height: 38px; border-radius: 50%; border: 1px solid rgba(255,255,255,.14); background: transparent; color: #F4EEDF; font-size: 1.4rem; cursor: pointer; line-height: 1; }
    .qc-top { display: flex; justify-content: space-between; gap: 12px; margin: 0 48px 16px 0; color: #AEB8C8; font-size: .9rem; }
    [dir=rtl] .qc-top { margin: 0 0 16px 48px; }
    .qc-clock b { color: #E9D08C; font-variant-numeric: tabular-nums; }
    .qc-bar { height: 4px; border-radius: 4px; background: rgba(255,255,255,.08); overflow: hidden; margin-bottom: 24px; }
    .qc-bar i { display: block; height: 100%; background: linear-gradient(90deg, #E9D08C, #19E3C1); transition: width .45s ease; }
    .qc-step { animation: qcStep .4s ease; }
    @keyframes qcStep { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
    h2 { font-size: clamp(1.5rem, 4.6vw, 2.1rem); line-height: 1.3; margin: 0 0 10px; color: #fff; }
    .qc-lead, .qc-res p { color: #AEB8C8; line-height: 1.8; margin: 0 0 22px; }
    .qc-q { font-size: clamp(1.2rem, 3.4vw, 1.5rem); font-weight: 700; line-height: 1.45; margin: 0 0 16px; }
    .qc-opts { display: grid; gap: 10px; }
    .qc-opt { display: flex; align-items: center; gap: 14px; width: 100%; text-align: start; padding: 14px 16px; min-height: 56px; border-radius: 14px; border: 1px solid rgba(255,255,255,.1); background: rgba(255,255,255,.03); color: inherit; font: inherit; cursor: pointer; transition: border-color .2s, background .2s; }
    .qc-opt:hover, .qc-opt:focus-visible { border-color: #E9D08C; background: rgba(233,208,140,.07); outline: none; }
    .qc-opt span { width: 30px; height: 30px; flex: none; border-radius: 50%; display: grid; place-items: center; border: 1px solid rgba(233,208,140,.3); color: #E9D08C; font-weight: 700; font-size: .85rem; }
    .qc-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 50px; padding: 0 24px; border-radius: 999px; border: 0; cursor: pointer; font: inherit; font-weight: 800; text-decoration: none; background: linear-gradient(135deg, #E9D08C, #C9A25E); color: #0A0F1A; }
    .qc-btn.ghost { background: transparent; color: #F4EEDF; border: 1px solid rgba(255,255,255,.22); font-weight: 600; }
    .qc-link { align-self: center; color: #E9D08C; font-weight: 600; text-decoration: none; border-bottom: 1px solid rgba(233,208,140,.5); }
    .qc-back { background: none; border: 0; color: #AEB8C8; cursor: pointer; margin-top: 14px; padding: 8px 0; font: inherit; font-size: .9rem; }
    .qc-verdict { display: inline-block; padding: 6px 14px; border-radius: 999px; background: rgba(46,209,139,.12); color: #2ED18B; font-weight: 700; font-size: .88rem; margin-bottom: 14px; }
    .qc-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 0 0 22px; }
    .qc-facts div { padding: 13px; border-radius: 14px; background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.08); }
    .qc-facts small { display: block; color: #AEB8C8; font-size: .78rem; margin-bottom: 4px; }
    .qc-facts b { color: #F4EEDF; font-size: .9rem; font-weight: 600; line-height: 1.55; display: block; }
    .qc-acts { display: flex; flex-wrap: wrap; gap: 10px 14px; }
    @media (max-width: 560px) { .qc-facts { grid-template-columns: 1fr; } .qc-acts .qc-btn { width: 100%; } }
    @media (prefers-reduced-motion: reduce) { .qc, .qc-step { animation: none; } }
  `],
})
export class QuickCheckComponent implements OnInit, OnDestroy {
  lang = inject(LanguageService);
  @Output() closed = new EventEmitter<void>();

  private readonly steps: Record<string, Step> = {
    need: { id: 'need', ar: 'ما الذي يشغلك الآن؟', en: 'What is on your mind right now?', opts: [
      { ar: 'أفكر في مشروع أو فرع جديد', en: 'I am thinking about a new project or branch', go: 'idea' },
      { ar: 'مشروعي قائم ومبيعاتي ليست كما أريد', en: 'My business runs, but sales are not where I want them', go: 'grow' },
      { ar: 'أريد دخول مدينة أو دولة جديدة', en: 'I want to enter a new city or country', go: 'expand' },
      { ar: 'أرقام شركتي متفرقة ولا أرى الصورة كاملة', en: 'My numbers are scattered and I can’t see the full picture', go: 'see' },
      { ar: 'أحتاج خطة وأرقامًا لمستثمر أو ممول', en: 'I need a plan and numbers for an investor or funder', go: 'fund' },
    ] },
    idea: { id: 'idea', ar: 'ما أكثر شيء لا تعرفه عن فكرتك؟', en: 'What do you know least about your idea?', opts: [
      { ar: 'هل يوجد طلب كافٍ عليها', en: 'Whether there is enough demand', svc: 'market' },
      { ar: 'هل الأرقام مربحة ومتى أسترد رأس المال', en: 'Whether it pays, and when I get my capital back', svc: 'feasibility' },
      { ar: 'من المنافسون وكيف أتميز عنهم', en: 'Who the competitors are and how to stand out', svc: 'competitors' },
    ] },
    grow: { id: 'grow', ar: 'ما الذي تلاحظه؟', en: 'What are you noticing?', opts: [
      { ar: 'عملاء يذهبون إلى المنافسين', en: 'Customers are going to competitors', svc: 'competitors' },
      { ar: 'لا أعرف من هو عميلي الحقيقي', en: 'I am not sure who my real customer is', svc: 'market' },
      { ar: 'لا أعرف أين يضيع الربح', en: 'I don’t know where the profit goes', svc: 'bi' },
      { ar: 'أصرف على التسويق بلا نتيجة واضحة', en: 'I spend on marketing without a clear result', svc: 'gtm' },
    ] },
    expand: { id: 'expand', ar: 'ما الذي تحتاج معرفته أولًا؟', en: 'What do you need to know first?', opts: [
      { ar: 'أي مدينة أو شريحة أبدأ بها', en: 'Which city or segment to start with', svc: 'gtm' },
      { ar: 'كم حجم السوق هناك', en: 'How big the market is there', svc: 'market' },
      { ar: 'هل الدخول مربح بالأرقام', en: 'Whether entering pays off', svc: 'feasibility' },
    ] },
    see: { id: 'see', ar: 'ما الذي تريد رؤيته أولًا؟', en: 'What do you want to see first?', opts: [
      { ar: 'المبيعات والهوامش والخصومات', en: 'Sales, margins and discounts', svc: 'bi' },
      { ar: 'أداء الفروع أو المنتجات', en: 'Branch or product performance', svc: 'bi' },
      { ar: 'نتائج التسويق والحملات', en: 'Marketing and campaign results', svc: 'bi' },
    ] },
    fund: { id: 'fund', ar: 'لمن الخطة؟', en: 'Who is the plan for?', opts: [
      { ar: 'مستثمر أو شريك', en: 'An investor or partner', svc: 'plan' },
      { ar: 'بنك أو جهة تمويل', en: 'A bank or funding body', svc: 'plan' },
      { ar: 'الإدارة لميزانية السنة القادمة', en: 'Management, for next year’s budget', svc: 'plan' },
    ] },
    data: { id: 'data', ar: 'ما الأرقام التي في يدك اليوم؟', en: 'Which numbers do you have today?', opts: [
      { ar: 'لا شيء تقريبًا', en: 'Almost nothing' },
      { ar: 'تقديرات تقريبية من خبرتي', en: 'Rough estimates from experience' },
      { ar: 'بيانات مبيعات أو تكاليف حقيقية', en: 'Real sales or cost data' },
    ] },
  };

  phase = signal<'intro' | 'q' | 'result'>('intro');
  step = signal<Step | null>(null);
  result = signal<ServiceInfo | null>(null);
  left = signal(30);
  trail: string[] = [];
  private svc = '';
  private dataIdx = 0;
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void { if (typeof document !== 'undefined') document.body.classList.add('ql-open'); }
  ngOnDestroy(): void { this.stop(); if (typeof document !== 'undefined') document.body.classList.remove('ql-open'); }

  label(): string {
    if (this.phase() === 'intro') return this.lang.isArabic ? 'ابدأ' : 'Start';
    if (this.phase() === 'result') return this.lang.isArabic ? 'النتيجة' : 'Result';
    const n = this.trail.length;
    return this.lang.isArabic ? `السؤال ${n} من 3` : `Question ${n} of 3`;
  }
  progress(): number { return this.phase() === 'result' ? 100 : this.phase() === 'intro' ? 0 : ((this.trail.length - 1) / 3) * 100; }
  used(): number { return 30 - this.left(); }

  begin(): void {
    this.left.set(30); this.trail = []; this.stop();
    this.timer = setInterval(() => { if (this.left() > 0) this.left.update((v) => v - 1); }, 1000);
    this.show('need');
  }
  restart(): void { this.phase.set('intro'); this.left.set(30); this.trail = []; this.stop(); }
  private show(id: string): void { this.trail.push(id); this.step.set(this.steps[id]); this.phase.set('q'); }
  back(): void { this.trail.pop(); const id = this.trail.pop(); if (id) this.show(id); }

  pick(o: Opt): void {
    const cur = this.step();
    if (!cur) return;
    if (cur.id === 'data') {
      this.dataIdx = cur.opts.indexOf(o);
      this.stop();
      this.result.set(serviceByKey(this.svc) || null);
      this.phase.set('result');
      return;
    }
    if (o.go) { this.show(o.go); return; }
    if (o.svc) { this.svc = o.svc; this.show('data'); }
  }

  dataNote(): string {
    const ar = ['سنعتمد على مصادر رسمية وبحث ميداني.', 'تقديراتك نقطة بداية جيدة، وسنختبرها بالأرقام.', 'بياناتك الحقيقية تختصر الوقت وتزيد دقة النتيجة.'];
    const en = ['We will rely on official sources and field research.', 'Your estimates are a good start; we will test them with numbers.', 'Your real data saves time and sharpens the result.'];
    return (this.lang.isArabic ? ar : en)[this.dataIdx] || '';
  }
  lowerFirst(s: string): string { return s.charAt(0).toLowerCase() + s.slice(1); }
  waLink(r: ServiceInfo): string {
    const msg = this.lang.isArabic
      ? `السلام عليكم محمد، جربت اختبار الـ30 ثانية على موقعك والنتيجة: أبدأ بـ${r.ar}. ممكن نتكلم؟`
      : `Hi Muhammad, I tried the 30-second check on your site. Result: start with ${r.en}. Can we talk?`;
    return 'https://wa.me/201000969003?text=' + encodeURIComponent(msg);
  }

  close(): void { this.closed.emit(); }
  onBackdrop(e: MouseEvent): void { if (e.target === e.currentTarget) this.close(); }
  @HostListener('document:keydown.escape') onEsc(): void { this.close(); }
  private stop(): void { if (this.timer) { clearInterval(this.timer); this.timer = undefined; } }
}
