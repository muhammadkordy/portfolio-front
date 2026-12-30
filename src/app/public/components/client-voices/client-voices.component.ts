import { Component, OnDestroy, OnInit, Output, EventEmitter, Input, inject, signal, computed } from '@angular/core';
import { ApiService } from '../../../core/api.service';
import { LanguageService } from '../../../core/language.service';
import { Testimonial } from '../../../core/models';

/**
 * "Client voices": the original client testimonials, plus any new ones published from the admin panel.
 */
@Component({
  selector: 'app-client-voices',
  standalone: true,
  template: `
  <section class="cv section" id="testimonials" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'">
    <div class="container">
      <div class="cv-head">
        <span class="cv-eyebrow">{{ lang.isArabic ? 'شهادات العملاء' : 'Client voices' }}</span>
        <h2>{{ lang.isArabic ? 'الحكم على عملي عند من جرّبه.' : 'The verdict on my work belongs to the people who used it.' }}</h2>
      </div>

      @if (items().length) {
        <div class="gd-wrap">
          <div class="gd-copy">
            <p>{{ lang.isArabic ? 'كل ورقة رأي عميل اشتغلت معاه. دوس على الورقة أو الأسهم عشان تقلب للي بعدها.' : 'Each card is a client I worked with. Tap a card or the arrows to see the next one.' }}</p>
            @if (items().length > 1) {
              <div class="gd-nav">
                <button type="button" (click)="go(-1)" [attr.aria-label]="lang.isArabic ? 'السابق' : 'Previous'">‹</button>
                <button type="button" (click)="next()" [attr.aria-label]="lang.isArabic ? 'التالي' : 'Next'">›</button>
                <span class="gd-count" dir="ltr">{{ idx() + 1 }} / {{ items().length }}</span>
              </div>
            }
            <div class="cv-after">
              <span>{{ lang.isArabic ? 'تحب تسمع منهم مباشرة؟' : 'Want to hear it from them directly?' }}</span>
              <button type="button" class="cv-link" (click)="reference.emit()">{{ lang.isArabic ? 'اطلب التحدث مع عميل سابق' : 'Ask to speak with a past client' }}</button>
            </div>
          </div>
          <div class="gd-stage" (mouseenter)="paused = true" (mouseleave)="paused = false">
            <div class="gd-deck" (click)="next()">
              @for (t of items(); track t.id; let i = $index) {
                <figure class="gd-card" [class.back]="pos(i) !== 0" [style.z-index]="20 - pos(i)" [style.transform]="cardTransform(i)" [style.opacity]="cardOpacity(i)"
                        [style.filter]="pos(i) ? 'brightness(' + (1 - pos(i) * .14) + ')' : 'none'" [attr.aria-hidden]="pos(i) !== 0">
                  <span class="gd-stamp">{{ lang.isArabic ? 'عميل' : 'Client' }} <b dir="ltr">{{ (i + 1).toString().padStart(2, '0') }}</b></span>
                  <svg class="gd-mark" viewBox="0 0 120 90" aria-hidden="true"><path d="M48 6C22 14 6 34 6 60c0 15 9 24 21 24 11 0 19-8 19-19S38 46 28 46c-2 0-3 0-4 .5C26 33 36 22 50 16L48 6zm62 0C84 14 68 34 68 60c0 15 9 24 21 24 11 0 19-8 19-19s-8-19-18-19c-2 0-3 0-4 .5C88 33 98 22 112 16L110 6z"/></svg>
                  <blockquote>{{ quote(t) }}</blockquote>
                  <figcaption>
                    <span class="gd-who">
                      @if (t.photo_url) { <img [src]="t.photo_url" [alt]="t.name"> }
                      @else { <span class="cv-ini" dir="ltr">{{ initials(t.name) }}</span> }
                      <span class="cv-who"><b dir="ltr">{{ t.name }}</b><small>{{ meta(t) }}</small></span>
                    </span>
                    @if (svcOf(t); as sv) { <span class="gd-svc">◆ {{ sv }}</span> }
                  </figcaption>
                </figure>
              }
            </div>
          </div>
        </div>
        @if (lang.isArabic) { <p class="gd-note">الآراء الأصلية مكتوبة بالإنجليزية، والنص العربي ترجمة لها.</p> }
      } @else {
        <div class="cv-ref">
          <div class="cv-ref-copy">
            <svg class="cv-mark sm" viewBox="0 0 120 90" aria-hidden="true"><path d="M48 6C22 14 6 34 6 60c0 15 9 24 21 24 11 0 19-8 19-19S38 46 28 46c-2 0-3 0-4 .5C26 33 36 22 50 16L48 6zm62 0C84 14 68 34 68 60c0 15 9 24 21 24 11 0 19-8 19-19s-8-19-18-19c-2 0-3 0-4 .5C88 33 98 22 112 16L110 6z"/></svg>
            <h3>{{ lang.isArabic ? 'اسأل عميلًا سابقًا بنفسك.' : 'Ask a past client yourself.' }}</h3>
            <p>{{ lang.isArabic
              ? 'عملت مع جهات حكومية وشركات قابضة وعلامات تجارية في 5 أسواق عربية. عند الطلب، أرتب لك حديثًا قصيرًا مع أحد العملاء السابقين، بعد موافقته، لتسأله بنفسك عن الالتزام وجودة الأرقام.'
              : 'I have worked with government bodies, holding companies and brands across 5 Arab markets. On request, I arrange a short call with a past client, with their consent, so you can ask them yourself about delivery and the quality of the numbers.' }}</p>
            <button type="button" class="cv-btn" (click)="reference.emit()">{{ lang.isArabic ? 'اطلب التحدث مع عميل سابق' : 'Ask to speak with a past client' }}</button>
          </div>
          <ul class="cv-proof">
            <li><b dir="ltr">347</b><span>{{ lang.isArabic ? 'دراسة جدوى وبحث سوق سُلّمت كلها في موعدها' : 'feasibility and market studies, all delivered on time' }}</span></li>
            <li><b dir="ltr">5</b><span>{{ lang.isArabic ? 'أسواق: السعودية، قطر، الإمارات، اليمن، مصر' : 'markets: KSA, Qatar, UAE, Yemen, Egypt' }}</span></li>
            <li><b dir="ltr">26.4%</b><span>{{ lang.isArabic ? 'متوسط نمو مبيعات البراندات التي عملت معها' : 'average sales growth for the brands I worked with' }}</span></li>
          </ul>
        </div>
      }
    </div>
  </section>
  `,
  styles: [`
    :host { display: block; }
    .cv { padding: clamp(70px, 9vw, 120px) 0; position: relative; }
    .cv-head { max-width: 760px; margin-bottom: 42px; }
    .cv-eyebrow { color: var(--gold, #D8B978); font-size: .82rem; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; }
    [dir=rtl] .cv-eyebrow { letter-spacing: 0; font-size: .95rem; }
    .cv-head h2 { margin: 12px 0 0; color: #fff; font-size: clamp(1.7rem, 3.4vw, 2.7rem); line-height: 1.25; font-weight: 600; }
    .cv-mark.sm { width: 54px; fill: rgba(216,185,120,.5); margin-bottom: 14px; }
    /* glass deck */
    .gd-wrap { display: grid; grid-template-columns: .8fr 1.2fr; gap: clamp(28px, 5vw, 64px); align-items: center; }
    .gd-copy p { color: rgba(214,226,240,.75); line-height: 1.9; margin: 0 0 24px; }
    .gd-nav { display: flex; align-items: center; gap: 12px; }
    .gd-nav button { width: 52px; height: 52px; border-radius: 50%; border: 1px solid rgba(216,185,120,.4); background: transparent; color: #E9D08C; font-size: 1.5rem; cursor: pointer; transition: background .2s; }
    .gd-nav button:hover { background: rgba(216,185,120,.12); }
    [dir=rtl] .gd-nav button { transform: scaleX(-1); }
    .gd-count { color: rgba(214,226,240,.55); font-size: .9rem; margin-inline-start: 6px; }
    .gd-stage { position: relative; }
    .gd-stage::before, .gd-stage::after { content: ''; position: absolute; border-radius: 50%; filter: blur(50px); pointer-events: none; z-index: 0; }
    .gd-stage::before { width: 300px; height: 300px; top: 0; inset-inline-end: 6%; background: radial-gradient(circle, rgba(233,208,140,.5), transparent 70%); animation: gdFloat 9s ease-in-out infinite; }
    .gd-stage::after { width: 260px; height: 260px; bottom: -30px; inset-inline-start: 4%; background: radial-gradient(circle, rgba(25,227,193,.38), transparent 70%); animation: gdFloat 11s ease-in-out infinite reverse; }
    @keyframes gdFloat { 50% { transform: translate(30px, -24px) scale(1.1); } }
    .gd-deck { position: relative; height: 400px; cursor: pointer; z-index: 1; }
    .gd-card { position: absolute; inset: 0; margin: 0; padding: clamp(24px, 3.2vw, 36px); border-radius: 24px; display: flex; flex-direction: column; justify-content: space-between; gap: 16px;
      background: linear-gradient(150deg, rgba(255,255,255,.15), rgba(255,255,255,.04)); color: #F4EEDF;
      -webkit-backdrop-filter: blur(22px) saturate(140%); backdrop-filter: blur(22px) saturate(140%);
      border: 1px solid rgba(255,255,255,.2); box-shadow: inset 0 1px 0 rgba(255,255,255,.32), 0 30px 70px rgba(0,0,0,.45);
      transform-origin: 50% 110%; transition: transform .7s cubic-bezier(.2,.8,.2,1), opacity .45s, filter .5s; overflow: hidden; }
    .gd-card::after { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
      background: linear-gradient(115deg, transparent 30%, rgba(255,255,255,.13) 45%, transparent 60%); background-size: 250% 100%; animation: gdShine 6s ease-in-out infinite; }
    @keyframes gdShine { 0%, 60% { background-position: 120% 0; } 100% { background-position: -120% 0; } }
    .gd-card > * { transition: opacity .35s; } .gd-card.back > * { opacity: 0; }
    .gd-stamp { position: absolute; top: 20px; inset-inline-end: 22px; transform: rotate(-6deg); border: 1.5px solid rgba(233,208,140,.55); color: #E9D08C; padding: 3px 11px; border-radius: 8px; font-weight: 700; font-size: .78rem; }
    .gd-mark { width: 54px; fill: #E9D08C; opacity: .85; }
    blockquote { margin: 0; color: #fff; font-size: clamp(1.1rem, 1.9vw, 1.45rem); line-height: 1.8; font-weight: 500; }
    figcaption { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding-top: 16px; border-top: 1px solid rgba(255,255,255,.14); }
    .gd-who { display: flex; align-items: center; gap: 12px; }
    figcaption img, .cv-ini { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
    .cv-ini { display: grid; place-items: center; background: linear-gradient(135deg, #F6E3B8, #C9A25E); color: #0A0F1A; font-weight: 700; font-size: .9rem; }
    .cv-who { display: flex; flex-direction: column; gap: 3px; } .cv-who b { color: #fff; } .cv-who small { color: rgba(214,226,240,.72); font-size: .85rem; }
    .gd-svc { display: inline-flex; padding: 5px 12px; border-radius: 999px; font-size: .78rem; font-weight: 600; color: #19E3C1; background: rgba(25,227,193,.1); border: 1px solid rgba(25,227,193,.3); }
    .gd-note { margin: 26px 0 0; color: rgba(214,226,240,.45); font-size: .82rem; }
    @media (max-width: 860px) { .gd-wrap { grid-template-columns: 1fr; } .gd-copy { order: 2; } .gd-deck { height: 420px; margin-bottom: 64px; } }
    @media (prefers-reduced-motion: reduce) { .gd-stage::before, .gd-stage::after, .gd-card::after { animation: none; } }

    .cv-ref { display: grid; grid-template-columns: 1.3fr 1fr; gap: clamp(24px, 4vw, 56px); align-items: center; border-radius: 28px; padding: clamp(30px, 4.5vw, 56px);
              background: radial-gradient(120% 140% at 100% 0%, rgba(216,185,120,.12), transparent 55%), rgba(255,255,255,.025); border: 1px solid rgba(216,185,120,.2); }
    .cv-ref h3 { color: #fff; font-size: clamp(1.3rem, 2.4vw, 1.9rem); margin: 0 0 14px; line-height: 1.4; }
    .cv-ref p { color: rgba(214,226,240,.75); line-height: 1.9; margin: 0 0 26px; }
    .cv-btn { background: linear-gradient(135deg, #E9D08C, #C9A25E); color: #0A0F1A; border: 0; border-radius: 999px; padding: 14px 26px; font-weight: 700; cursor: pointer; font-family: inherit; font-size: 1rem; }
    .cv-btn:hover { filter: brightness(1.08); }
    .cv-proof { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; }
    .cv-proof li { display: flex; align-items: baseline; gap: 16px; padding: 18px 20px; border-radius: 16px; background: rgba(5,8,14,.55); border: 1px solid rgba(255,255,255,.06); }
    .cv-proof b { color: #E9D08C; font-size: 1.7rem; min-width: 3.4ch; } .cv-proof span { color: rgba(214,226,240,.78); line-height: 1.6; }
    .cv-after { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 28px; color: rgba(214,226,240,.7); }
    .cv-link { background: none; border: 0; border-bottom: 1px solid rgba(216,185,120,.6); color: #E9D08C; padding: 2px 0; font: inherit; font-weight: 600; cursor: pointer; }
    .cv-link:hover { color: #fff; }
    @media (max-width: 860px) { .cv-ref { grid-template-columns: 1fr; } }
  `],
})
export class ClientVoicesComponent implements OnInit, OnDestroy {
  lang = inject(LanguageService);
  private api = inject(ApiService);
  @Output() reference = new EventEmitter<void>();

  private all = signal<Testimonial[]>([]);
  items = computed(() => this.all().filter((t) => (this.lang.isArabic ? t.quote_ar || t.quote_en : t.quote_en || t.quote_ar)));
  idx = signal(0);
  private flying = signal(-1);
  paused = false;
  readonly dwell = 7000;
  private readonly roleAr: Record<number, string> = { [-1]: 'مدير تجاري', [-2]: 'رئيسة استراتيجية التسويق', [-3]: 'الرئيس التنفيذي، شركة قابضة', [-4]: 'مدير المعارض' };
  private readonly svc: Record<number, [string, string]> = {
    [-1]: ['لوحات بيانات ودراسة مواقع', 'Dashboards & location study'], [-2]: ['تحليل منافسين وفهم المستهلك', 'Competitor & consumer insight'],
    [-3]: ['تقارير تنفيذية', 'Executive reporting'], [-4]: ['قياس عائد المعارض', 'Exhibition ROI tracking'],
  };
  private timer?: ReturnType<typeof setInterval>;

  /** The original client testimonials from the first version of the site, kept in both languages. */
  private readonly base: Testimonial[] = [
    { id: -1, order: 1, name: 'Tariq Mansour', role: 'Commercial Director', company: null, photo_url: null,
      quote_en: 'Muhammad transformed our raw retail data into a dynamic intelligence system. The feasibility logic and location dashboards allowed us to expand confidently.',
      quote_ar: 'حوّل محمد بيانات التجزئة الخام عندنا إلى نظام معلومات حيّ. منطق الجدوى ولوحات المواقع جعلانا نتوسع بثقة.' },
    { id: -2, order: 2, name: 'Fatima Al-Sayed', role: 'Head of Marketing Strategy', company: null, photo_url: null,
      quote_en: 'His competitive benchmarking and consumer insight reports were absolute game-changers. The strategy decks are board-ready and visually stunning.',
      quote_ar: 'تقارير مقارنة المنافسين وفهم المستهلك التي قدمها غيّرت طريقة عملنا بالكامل. العروض الاستراتيجية جاهزة لمجلس الإدارة وشكلها مبهر.' },
    { id: -3, order: 3, name: 'Youssef Ibrahim', role: 'CEO, Holding Company', company: null, photo_url: null,
      quote_en: "The executive reporting ecosystem Muhammad built gave us unprecedented visibility into our portfolio's performance. Clear, precise, and highly actionable.",
      quote_ar: 'منظومة التقارير التنفيذية التي بناها محمد أعطتنا رؤية غير مسبوقة لأداء شركاتنا. واضحة ودقيقة ونستطيع أن نتخذ عليها قرارات فورًا.' },
    { id: -4, order: 4, name: 'Ahmed Hassan', role: 'Director of Exhibitions', company: null, photo_url: null,
      quote_en: 'We finally have a robust ROI tracking framework for our trade events. The data modeling was complex, but the final dashboards are incredibly intuitive.',
      quote_ar: 'أخيرًا أصبح عندنا نظام قوي لقياس العائد من المعارض التجارية. بناء البيانات كان معقدًا، لكن اللوحات النهائية سهلة جدًا في الاستخدام.' },
  ];

  ngOnInit(): void {
    this.all.set(this.base);
    this.auto();
    this.api.getTestimonials().subscribe({
      next: (d) => {
        const extra = (d || []).filter((t) => !this.base.some((b) => b.name.toLowerCase() === (t.name || '').toLowerCase()));
        if (extra.length) { this.all.set([...this.base, ...extra]); this.auto(); }
      },
      error: () => {},
    });
  }
  quote(t: Testimonial): string { return (this.lang.isArabic ? t.quote_ar || t.quote_en : t.quote_en || t.quote_ar) || ''; }
  meta(t: Testimonial): string {
    const role = this.lang.isArabic && this.roleAr[t.id] ? this.roleAr[t.id] : t.role;
    return [role, t.company].filter((x) => !!x).join(' · ');
  }
  svcOf(t: Testimonial): string | null { const v = this.svc[t.id]; return v ? (this.lang.isArabic ? v[0] : v[1]) : null; }
  /** Position of a card in the stack: 0 is the top card. */
  pos(i: number): number { const n = this.items().length; return (i - this.idx() + n) % n; }
  cardTransform(i: number): string {
    if (i === this.flying()) return this.lang.isArabic ? 'translateX(115%) rotate(14deg)' : 'translateX(-115%) rotate(-14deg)';
    const p = Math.min(this.pos(i), 3);
    const rot = [0, -4, 3.5, -2][p];
    return `translateY(${p * 14}px) rotate(${rot}deg) scale(${1 - p * 0.04})`;
  }
  cardOpacity(i: number): number { return i === this.flying() || this.pos(i) > 3 ? 0 : 1; }
  next(): void {
    const n = this.items().length;
    if (n < 2 || this.flying() >= 0) return;
    this.flying.set(this.idx());
    setTimeout(() => { this.idx.set((this.idx() + 1) % n); this.flying.set(-1); }, 380);
    this.auto();
  }
  initials(n: string): string { return n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join(''); }
  set(i: number): void { this.idx.set(i); this.auto(); }
  go(d: number): void { const n = this.items().length; if (n) this.set((this.idx() + d + n) % n); }
  private auto(): void {
    if (this.timer) clearInterval(this.timer);
    if (typeof window === 'undefined' || this.items().length < 2) return;
    this.timer = setInterval(() => { if (!this.paused) this.next(); }, this.dwell);
  }
  ngOnDestroy(): void { if (this.timer) clearInterval(this.timer); }
}
