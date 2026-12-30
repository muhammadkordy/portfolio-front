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
        <div class="cv-stage">
          <svg class="cv-mark" viewBox="0 0 120 90" aria-hidden="true"><path d="M48 6C22 14 6 34 6 60c0 15 9 24 21 24 11 0 19-8 19-19S38 46 28 46c-2 0-3 0-4 .5C26 33 36 22 50 16L48 6zm62 0C84 14 68 34 68 60c0 15 9 24 21 24 11 0 19-8 19-19s-8-19-18-19c-2 0-3 0-4 .5C88 33 98 22 112 16L110 6z"/></svg>
          @for (t of items(); track t.id; let i = $index) {
            <figure class="cv-slide" [class.on]="i === idx()">
              <blockquote>{{ quote(t) }}</blockquote>
              <figcaption>
                @if (t.photo_url) { <img [src]="t.photo_url" [alt]="t.name"> }
                @else { <span class="cv-ini">{{ initials(t.name) }}</span> }
                <span class="cv-who"><b>{{ t.name }}</b><small>{{ meta(t) }}</small></span>
              </figcaption>
            </figure>
          }
          @if (items().length > 1) {
            <div class="cv-nav">
              <button type="button" (click)="go(-1)" [attr.aria-label]="lang.isArabic ? 'السابق' : 'Previous'">‹</button>
              <div class="cv-dots">
                @for (t of items(); track t.id; let i = $index) {
                  <span [class.on]="i === idx()" (click)="set(i)"><i [style.animation-duration.ms]="dwell"></i></span>
                }
              </div>
              <button type="button" (click)="go(1)" [attr.aria-label]="lang.isArabic ? 'التالي' : 'Next'">›</button>
            </div>
          }
        </div>
        <div class="cv-after">
          <span>{{ lang.isArabic ? 'تحب تسمع منهم مباشرة؟' : 'Want to hear it from them directly?' }}</span>
          <button type="button" class="cv-link" (click)="reference.emit()">{{ lang.isArabic ? 'اطلب التحدث مع عميل سابق' : 'Ask to speak with a past client' }}</button>
        </div>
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
    .cv-mark { width: 92px; fill: url(#none); fill: rgba(216,185,120,.18); position: absolute; top: -18px; inset-inline-start: -8px; }
    .cv-mark.sm { position: static; width: 54px; fill: rgba(216,185,120,.5); margin-bottom: 14px; }
    .cv-stage { position: relative; border-radius: 28px; padding: clamp(36px, 5vw, 64px); background:
        radial-gradient(120% 140% at 0% 0%, rgba(216,185,120,.10), transparent 55%), linear-gradient(160deg, rgba(255,255,255,.04), rgba(255,255,255,.01));
        border: 1px solid rgba(216,185,120,.18); min-height: 300px; overflow: hidden; }
    .cv-slide { margin: 0; position: absolute; inset: clamp(36px, 5vw, 64px); opacity: 0; transform: translateY(16px); transition: opacity .6s ease, transform .6s ease; pointer-events: none; }
    .cv-slide.on { position: relative; inset: auto; opacity: 1; transform: none; pointer-events: auto; }
    blockquote { margin: 0 0 30px; color: #F4EEDF; font-size: clamp(1.25rem, 2.3vw, 1.85rem); line-height: 1.7; font-weight: 500; max-width: 34ch; }
    figcaption { display: flex; align-items: center; gap: 14px; }
    figcaption img, .cv-ini { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; border: 1px solid rgba(216,185,120,.5); }
    .cv-ini { display: grid; place-items: center; background: rgba(216,185,120,.12); color: #E9D08C; font-weight: 700; }
    .cv-who { display: flex; flex-direction: column; gap: 3px; } .cv-who b { color: #fff; } .cv-who small { color: rgba(214,226,240,.6); font-size: .85rem; }
    .cv-nav { display: flex; align-items: center; gap: 16px; margin-top: 34px; }
    .cv-nav button { width: 42px; height: 42px; border-radius: 50%; border: 1px solid rgba(216,185,120,.35); background: transparent; color: #E9D08C; font-size: 1.4rem; cursor: pointer; }
    [dir=rtl] .cv-nav button { transform: scaleX(-1); }
    .cv-dots { display: flex; gap: 8px; } .cv-dots span { width: 34px; height: 3px; border-radius: 3px; background: rgba(255,255,255,.12); overflow: hidden; cursor: pointer; }
    .cv-dots span.on i { display: block; height: 100%; background: #D8B978; animation: fill linear forwards; transform-origin: left; }
    [dir=rtl] .cv-dots span.on i { transform-origin: right; }
    @keyframes fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }

    .cv-ref { display: grid; grid-template-columns: 1.3fr 1fr; gap: clamp(24px, 4vw, 56px); align-items: center; border-radius: 28px; padding: clamp(30px, 4.5vw, 56px);
              background: radial-gradient(120% 140% at 100% 0%, rgba(216,185,120,.12), transparent 55%), rgba(255,255,255,.025); border: 1px solid rgba(216,185,120,.2); }
    .cv-ref h3 { color: #fff; font-size: clamp(1.3rem, 2.4vw, 1.9rem); margin: 0 0 14px; line-height: 1.4; }
    .cv-ref p { color: rgba(214,226,240,.75); line-height: 1.9; margin: 0 0 26px; }
    .cv-btn { background: linear-gradient(135deg, #E9D08C, #C9A25E); color: #0A0F1A; border: 0; border-radius: 999px; padding: 14px 26px; font-weight: 700; cursor: pointer; font-family: inherit; font-size: 1rem; }
    .cv-btn:hover { filter: brightness(1.08); }
    .cv-proof { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; }
    .cv-proof li { display: flex; align-items: baseline; gap: 16px; padding: 18px 20px; border-radius: 16px; background: rgba(5,8,14,.55); border: 1px solid rgba(255,255,255,.06); }
    .cv-proof b { color: #E9D08C; font-size: 1.7rem; min-width: 3.4ch; } .cv-proof span { color: rgba(214,226,240,.78); line-height: 1.6; }
    .cv-after { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 22px; color: rgba(214,226,240,.7); }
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
  readonly dwell = 7000;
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
  meta(t: Testimonial): string { return [t.role, t.company].filter((x) => !!x).join(' · '); }
  initials(n: string): string { return n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join(''); }
  set(i: number): void { this.idx.set(i); this.auto(); }
  go(d: number): void { const n = this.items().length; if (n) this.set((this.idx() + d + n) % n); }
  private auto(): void {
    if (this.timer) clearInterval(this.timer);
    if (typeof window === 'undefined' || this.items().length < 2) return;
    this.timer = setInterval(() => this.idx.set((this.idx() + 1) % this.items().length), this.dwell);
  }
  ngOnDestroy(): void { if (this.timer) clearInterval(this.timer); }
}
