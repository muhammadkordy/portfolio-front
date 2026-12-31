import { Component, OnDestroy, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { LanguageService } from '../../core/language.service';
import { SITE_CONFIG } from '../../core/site-config';
import { PULSE_COMPARE, PULSE_COUNTRIES, PULSE_UPDATED, PulseCountry, PulseMetric } from '../../core/pulse/markets';

type Code = PulseCountry['code'];

/**
 * /pulse : "نبض الأسواق العربية". Latest official numbers for Saudi Arabia, Egypt, Qatar
 * and Yemen. Numbers in plain Arabic; what they mean, in each country's own dialect.
 * Each number can be saved as an image with the source and the site name on it.
 */
@Component({
  selector: 'app-markets-pulse',
  standalone: true,
  imports: [RouterLink],
  template: `
  <article class="mp" dir="rtl">
    <header class="mp-head">
      <svg class="ekg" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
        <path class="ekg-base" d="M0 60 H1200" />
        <path class="ekg-line" d="M0 60 H170 L195 60 L210 22 L228 98 L244 40 L258 60 H470 L495 60 L510 14 L528 104 L544 44 L558 60 H770 L795 60 L810 30 L828 92 L844 50 L858 60 H1070 L1095 60 L1110 36 L1128 86 L1144 52 L1158 60 H1200" />
      </svg>
      <div class="container">
        <nav class="mp-crumbs"><a routerLink="/">الرئيسية</a><span>/</span><span>نبض الأسواق العربية</span></nav>
        <h1>نبض <span>الأسواق العربية</span></h1>
        <p class="mp-lead">أحدث الأرقام الرسمية لأربع أسواق، وتحت كل رقم شرح بلهجة أهل البلد: ماذا يعني لصاحب المشروع. كل رقم معه مصدره وتاريخه.</p>
        <p class="mp-upd">آخر تحديث: {{ updated.ar }} · يتحدث كل شهر</p>
      </div>
    </header>

    <div class="container">
      <div class="tabs" role="tablist" aria-label="الدولة">
        @for (c of countries; track c.code) {
          <button type="button" role="tab" [attr.aria-selected]="c.code === code()" [class.on]="c.code === code()" (click)="pick(c.code)">
            <b>{{ c.name }}</b><span>{{ c.hello }}</span>
          </button>
        }
      </div>

      @if (country(); as c) {
        <section class="panel" role="tabpanel" [attr.aria-label]="c.name">
          <p class="p-kicker">{{ c.name }} · {{ updated.ar }}</p>
          <h2 class="p-head">{{ c.headline }}</h2>
          <p class="p-lead">{{ c.lead }}</p>
          @if (c.note) { <p class="p-note">{{ c.note }}</p> }

          <div class="cards">
            @for (m of c.metrics; track m.id) {
              <div class="card" [id]="m.id">
                <p class="c-label">{{ m.label }}</p>
                <p class="c-val"><span dir="ltr">{{ m.value }}</span>@if (m.unit) { <small>{{ m.unit }}</small> }</p>
                <p class="c-per">{{ m.period }}</p>
                @if (m.change) {
                  <p class="c-chg" [class.good]="m.good" [class.bad]="m.good === false">
                    <i>{{ m.trend === 'up' ? '▲' : m.trend === 'down' ? '▼' : '■' }}</i>{{ m.change }}
                  </p>
                }
                <div class="c-mean">
                  <span>{{ c.askLabel }}</span>
                  <p>{{ m.meaning }}</p>
                </div>
                <div class="c-foot">
                  <a [href]="m.source.url" target="_blank" rel="noopener">المصدر: {{ m.source.name }}</a>
                  <button type="button" (click)="saveImage(c, m)" [disabled]="busy() === m.id">{{ busy() === m.id ? 'جارٍ التجهيز...' : 'حفظ كصورة' }}</button>
                </div>
              </div>
            }
          </div>
        </section>
      }

      <section class="cmp">
        <h2>مقارنة سريعة بين الأسواق الأربعة</h2>
        @for (t of compare; track t.title) {
          <div class="cmp-block">
            <h3>{{ t.title }}</h3>
            <p class="cmp-note">{{ t.note }}</p>
            <div class="bars">
              @for (r of t.rows; track r.code) {
                <div class="bar-row" [class.on]="r.code === code()">
                  <span class="b-name">{{ nameOf(r.code) }}</span>
                  <span class="b-track">
                    @if (r.value !== null) { <i [style.width.%]="pos(t, r.value)" [class.below]="t.threshold && r.value < t.threshold"></i> }
                    @if (t.threshold) { <b class="th" [style.right.%]="pos(t, t.threshold)"></b> }
                  </span>
                  <span class="b-val" [class.none]="r.value === null" dir="auto">{{ r.label }}</span>
                </div>
              }
            </div>
          </div>
        }
      </section>

      <section class="mp-cta">
        <h2>تحتاج هذه الأرقام لقطاعك أنت؟</h2>
        <p>الأرقام العامة تقول لك اتجاه السوق. دراسة الجدوى تقول لك ماذا تعني لمشروعك بالتحديد: حجم الطلب في مدينتك، والمنافسين، والسعر الذي سيدفعه عميلك.</p>
        <div class="cta-btns">
          <a class="b-gold" [href]="'https://wa.me/' + wa + '?text=' + waText()" target="_blank" rel="noopener">كلمني على واتساب</a>
          <a class="b-line" routerLink="/tools/payback-calculator">جرّب حاسبة استرداد رأس المال</a>
          <a class="b-line" routerLink="/insights">اقرأ تحليل الشهر للسوق السعودي</a>
        </div>
      </section>

      <section class="mp-how">
        <h3>كيف نجمع هذه الأرقام</h3>
        <p>نأخذ كل رقم من الجهة التي نشرته: البنوك المركزية، وأجهزة الإحصاء، ومؤشرات S&amp;P Global لمديري المشتريات، ومشروع ACAPS لأسعار الصرف في اليمن. الأرقام والمصادر بالفصحى، والشرح تحتها بلهجة كل بلد. لو وجدت خطأ في رقم أو في لهجة، راسلني وأصححه في نفس اليوم.</p>
      </section>
    </div>
  </article>
  `,
  styles: [`
    :host { display: block; }
    .mp { color: #D6E2F0; padding-bottom: 90px; background: #070A12; }
    .mp-head { position: relative; padding: 128px 0 34px; overflow: hidden;
               background: radial-gradient(60% 80% at 80% 0%, rgba(25,227,193,.08), transparent 60%), radial-gradient(50% 70% at 10% 10%, rgba(216,185,120,.10), transparent 60%); }
    .ekg { position: absolute; left: 0; right: 0; top: 88px; width: 100%; height: 120px; opacity: .55; pointer-events: none; }
    .ekg-base { stroke: rgba(255,255,255,.05); stroke-width: 1; fill: none; }
    .ekg-line { stroke: #19E3C1; stroke-width: 2; fill: none; stroke-dasharray: 2600; stroke-dashoffset: 2600; animation: beat 4.5s ease-in-out infinite; filter: drop-shadow(0 0 6px rgba(25,227,193,.6)); }
    @keyframes beat { 0% { stroke-dashoffset: 2600; } 55% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -2600; } }
    .container { position: relative; }
    .mp-crumbs { display: flex; gap: 8px; font-size: .85rem; color: rgba(214,226,240,.5); margin-bottom: 22px; }
    .mp-crumbs a { color: inherit; text-decoration: none; } .mp-crumbs a:hover { color: #E9D08C; }
    h1 { margin: 0; font-size: clamp(2.5rem, 6.4vw, 5rem); line-height: 1.1; color: #fff; font-weight: 700; }
    h1 span { color: #E9D08C; }
    .mp-lead { max-width: 58ch; margin: 18px 0 0; font-size: 1.12rem; line-height: 1.95; color: rgba(214,226,240,.8); }
    .mp-upd { margin: 14px 0 0; color: #19E3C1; font-size: .88rem; font-weight: 600; }

    .tabs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 10px; }
    .tabs button { font: inherit; cursor: pointer; text-align: start; padding: 16px 18px; border-radius: 16px; color: #D6E2F0;
                   background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.1); transition: .25s; }
    .tabs button b { display: block; font-size: 1.15rem; color: #fff; }
    .tabs button span { display: block; margin-top: 2px; font-size: .9rem; color: rgba(214,226,240,.55); }
    .tabs button:hover { border-color: rgba(233,208,140,.45); }
    .tabs button.on { background: linear-gradient(150deg, rgba(233,208,140,.16), rgba(233,208,140,.03)); border-color: #E9D08C; }
    .tabs button.on span { color: #E9D08C; }

    .panel { margin-top: 26px; animation: rise .45s ease; }
    @keyframes rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
    .p-kicker { margin: 0; color: rgba(214,226,240,.5); font-size: .88rem; }
    .p-head { margin: 6px 0 10px; color: #fff; font-size: clamp(1.6rem, 3.6vw, 2.5rem); line-height: 1.4; font-weight: 700; max-width: 28ch; }
    .p-lead { margin: 0; max-width: 70ch; line-height: 1.95; color: rgba(214,226,240,.78); font-size: 1.05rem; }
    .p-note { margin: 14px 0 0; max-width: 80ch; padding: 10px 14px; border-radius: 10px; border-inline-start: 3px solid #E9D08C; background: rgba(233,208,140,.06); font-size: .88rem; line-height: 1.85; color: rgba(214,226,240,.75); }

    .cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-top: 24px; }
    .card { display: flex; flex-direction: column; padding: 22px 22px 16px; border-radius: 20px; background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.08); transition: border-color .2s, transform .2s; }
    .card:hover { border-color: rgba(233,208,140,.35); transform: translateY(-2px); }
    .c-label { margin: 0; font-weight: 700; color: #F4EEDF; line-height: 1.6; }
    .c-val { margin: 8px 0 0; display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
    .c-val span { font-family: var(--font-head); font-size: clamp(2.4rem, 4.6vw, 3.4rem); font-weight: 700; color: #E9D08C; line-height: 1.1; }
    .c-val small { color: rgba(214,226,240,.65); font-size: .95rem; }
    .c-per { margin: 4px 0 0; color: rgba(214,226,240,.55); font-size: .86rem; }
    .c-chg { margin: 6px 0 0; font-size: .86rem; color: rgba(214,226,240,.7); }
    .c-chg i { font-style: normal; font-size: .7rem; margin-inline-end: 6px; }
    .c-chg.good i { color: #19E3C1; } .c-chg.bad i { color: #F2A38C; }
    .c-mean { margin-top: 16px; padding: 14px 16px; border-radius: 14px; background: rgba(25,227,193,.05); border: 1px dashed rgba(25,227,193,.25); flex: 1; }
    .c-mean span { display: inline-block; font-size: .8rem; font-weight: 700; color: #19E3C1; margin-bottom: 4px; }
    .c-mean p { margin: 0; line-height: 1.9; color: #EAF2F8; font-size: 1.02rem; }
    .c-foot { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-top: 12px; flex-wrap: wrap; }
    .c-foot a { color: rgba(214,226,240,.55); font-size: .8rem; text-decoration: underline; text-underline-offset: 3px; }
    .c-foot a:hover { color: #E9D08C; }
    .c-foot button { font: inherit; font-size: .8rem; font-weight: 700; cursor: pointer; padding: 7px 14px; border-radius: 999px; background: transparent; color: #E9D08C; border: 1px solid rgba(233,208,140,.4); }
    .c-foot button:hover { background: rgba(233,208,140,.1); }

    .cmp { margin-top: 64px; }
    .cmp h2, .mp-cta h2 { margin: 0 0 6px; color: #fff; font-size: clamp(1.4rem, 2.8vw, 1.9rem); font-weight: 700; }
    .cmp-block { margin-top: 26px; padding: 22px; border-radius: 20px; border: 1px solid rgba(255,255,255,.08); }
    .cmp-block h3 { margin: 0; color: #F4EEDF; font-size: 1.1rem; }
    .cmp-note { margin: 4px 0 16px; color: rgba(214,226,240,.55); font-size: .86rem; }
    .bars { position: relative; display: grid; gap: 10px; }
    .th { position: absolute; top: -3px; bottom: -3px; width: 0; border-right: 2px dashed #E9D08C; }
    .bar-row { display: grid; grid-template-columns: 88px 1fr 170px; align-items: center; gap: 8px; }
    .b-name { font-weight: 700; color: rgba(214,226,240,.75); }
    .bar-row.on .b-name { color: #E9D08C; }
    .b-track { position: relative; height: 14px; border-radius: 7px; background: rgba(255,255,255,.04); display: flex; justify-content: flex-start; }
    .b-track i { display: block; height: 100%; border-radius: 7px; background: linear-gradient(270deg, #19E3C1, rgba(25,227,193,.5)); transition: width .6s ease; }
    .b-track i.below { background: linear-gradient(270deg, #F2A38C, rgba(242,163,140,.5)); }
    .bar-row.on .b-track i { box-shadow: 0 0 12px rgba(233,208,140,.5); }
    .b-val { font-family: var(--font-head); font-weight: 700; color: #fff; }
    .b-val.none { font-family: inherit; font-weight: 400; font-size: .82rem; color: rgba(214,226,240,.5); }

    .mp-cta { margin-top: 60px; padding: 28px; border-radius: 22px; background: linear-gradient(160deg, rgba(233,208,140,.12), rgba(233,208,140,.02) 70%); border: 1px solid rgba(233,208,140,.28); }
    .mp-cta p { margin: 8px 0 18px; max-width: 70ch; line-height: 1.95; color: rgba(214,226,240,.8); }
    .cta-btns { display: flex; flex-wrap: wrap; gap: 10px; }
    .b-gold, .b-line { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 22px; border-radius: 999px; font-weight: 700; text-decoration: none; }
    .b-gold { background: linear-gradient(135deg, #E9D08C, #C9A25E); color: #0A0F1A; }
    .b-line { border: 1px solid rgba(255,255,255,.22); color: #F4EEDF; font-weight: 600; }
    .mp-how { margin-top: 40px; max-width: 80ch; }
    .mp-how h3 { margin: 0 0 8px; color: #F4EEDF; }
    .mp-how p { margin: 0; line-height: 1.95; color: rgba(214,226,240,.65); font-size: .95rem; }

    @media (max-width: 860px) { .tabs { grid-template-columns: repeat(2, 1fr); } .cards { grid-template-columns: 1fr; } }
    @media (max-width: 560px) {
      .mp-head { padding-top: 112px; }
      .bar-row { grid-template-columns: 64px 1fr; } .b-val { grid-column: 2; font-size: .9rem; }
      .cta-btns a { width: 100%; }
    }
    @media (prefers-reduced-motion: reduce) { .ekg-line { animation: none; stroke-dashoffset: 0; } .panel { animation: none; } }
  `],
})
export class MarketsPulseComponent implements OnInit, OnDestroy {
  lang = inject(LanguageService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private title = inject(Title);
  private meta = inject(Meta);
  private doc = inject(DOCUMENT);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private subs: Subscription[] = [];

  countries = PULSE_COUNTRIES;
  compare = PULSE_COMPARE;
  updated = PULSE_UPDATED;
  wa = SITE_CONFIG.whatsapp;
  code = signal<Code>('sa');
  busy = signal<string | null>(null);
  country = computed(() => this.countries.find((c) => c.code === this.code())!);

  ngOnInit(): void {
    this.subs.push(this.route.queryParamMap.subscribe((q) => {
      const c = q.get('c') as Code | null;
      if (c && this.countries.some((x) => x.code === c)) this.code.set(c);
    }));
    this.applySeo();
  }
  ngOnDestroy(): void { this.subs.forEach((s) => s.unsubscribe()); this.doc.getElementById('pulse-ld')?.remove(); }

  pick(c: Code): void {
    this.code.set(c);
    this.router.navigate([], { queryParams: { c: c === 'sa' ? null : c }, replaceUrl: true, queryParamsHandling: 'merge' });
  }
  nameOf(c: Code): string { return this.countries.find((x) => x.code === c)?.name ?? c; }
  pos(t: { rows: { value: number | null }[]; threshold?: number }, v: number): number {
    const max = Math.max(...t.rows.map((r) => r.value ?? 0), t.threshold ?? 0) * 1.08;
    return Math.max(2, (v / max) * 100);
  }
  waText(): string {
    return encodeURIComponent(`مرحبًا محمد، شفت نبض الأسواق العربية عن ${this.country().name}، وأريد أن أفهم ماذا تعني هذه الأرقام لمشروعي.`);
  }

  /** Draws one number as a square image (1080 x 1080) with the source and the site name, then downloads it. */
  async saveImage(c: PulseCountry, m: PulseMetric): Promise<void> {
    if (!this.isBrowser) return;
    this.busy.set(m.id);
    try {
      await (this.doc as Document).fonts?.ready;
      const S = 1080, cv = this.doc.createElement('canvas');
      cv.width = S; cv.height = S;
      const x = cv.getContext('2d')!;
      const g = x.createRadialGradient(S * 0.85, 0, 0, S * 0.85, 0, S);
      g.addColorStop(0, '#13202f'); g.addColorStop(1, '#070A12');
      x.fillStyle = g; x.fillRect(0, 0, S, S);
      x.strokeStyle = 'rgba(25,227,193,.55)'; x.lineWidth = 4; x.beginPath();
      x.moveTo(0, 150); x.lineTo(700, 150); x.lineTo(730, 100); x.lineTo(760, 205); x.lineTo(790, 125); x.lineTo(815, 150); x.lineTo(S, 150); x.stroke();
      x.direction = 'rtl'; x.textAlign = 'right';
      const R = S - 90, body = "'Thmanyah Serif Text', 'Tajawal', serif";
      x.fillStyle = '#E9D08C'; x.font = `700 40px ${body}`; x.fillText(`نبض الأسواق العربية · ${c.name}`, R, 90);
      // measure first, so long labels or meanings never run into the footer
      x.font = `700 44px ${body}`; const labelLines = this.lines(x, m.label, S - 180).length;
      x.font = `400 38px ${body}`; const meanLines = this.lines(x, m.meaning, S - 240).length;
      const big = labelLines > 1 || meanLines > 2 ? 170 : 210;
      x.fillStyle = '#F4EEDF'; x.font = `700 44px ${body}`;
      let y = this.wrap(x, m.label, R, 290, S - 180, 58);
      x.direction = 'ltr'; x.fillStyle = '#E9D08C'; x.font = `700 ${big}px 'mkNum', 'Thmanyah Serif Display', serif`;
      y += big + 10; x.fillText(m.value, R, y);
      x.direction = 'rtl';
      if (m.unit) { x.fillStyle = 'rgba(214,226,240,.75)'; x.font = `400 38px ${body}`; y += 62; x.fillText(m.unit, R, y); }
      x.fillStyle = 'rgba(214,226,240,.6)'; x.font = `400 32px ${body}`; y += 58; x.fillText(m.period, R, y);
      const boxTop = y + 36, boxH = 90 + meanLines * 52;
      x.fillStyle = 'rgba(25,227,193,.10)'; x.fillRect(90, boxTop, S - 180, boxH);
      x.fillStyle = '#19E3C1'; x.font = `700 30px ${body}`; x.fillText(c.askLabel, R - 30, boxTop + 48);
      x.fillStyle = '#EAF2F8'; x.font = `400 38px ${body}`; this.wrap(x, m.meaning, R - 30, boxTop + 100, S - 240, 52);
      x.fillStyle = 'rgba(214,226,240,.5)'; x.font = `400 26px ${body}`; x.fillText(`المصدر: ${m.source.name}`, R, S - 112);
      x.fillStyle = '#E9D08C'; x.font = `700 28px ${body}`; x.fillText('محمد كردي · muhammed-kordy.runasp.net/pulse', R, S - 64);
      const a = this.doc.createElement('a');
      a.href = cv.toDataURL('image/png'); a.download = `nabd-${m.id}.png`; a.click();
    } finally { this.busy.set(null); }
  }
  private lines(x: CanvasRenderingContext2D, text: string, maxW: number): string[] {
    const out: string[] = []; let line = '';
    for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
    if (line) out.push(line);
    return out;
  }
  private wrap(x: CanvasRenderingContext2D, text: string, right: number, y: number, maxW: number, lh: number): number {
    const words = text.split(' '); let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (x.measureText(t).width > maxW && line) { x.fillText(line, right, y); y += lh; line = w; } else line = t;
    }
    if (line) x.fillText(line, right, y);
    return y;
  }

  private applySeo(): void {
    const url = `${SITE_CONFIG.siteUrl}/pulse`;
    const t = 'نبض الأسواق العربية: أرقام السعودية ومصر وقطر واليمن هذا الشهر | محمد كردي';
    const d = 'أحدث الأرقام الرسمية للتضخم ونشاط الشركات والفائدة وسعر الصرف في السعودية ومصر وقطر واليمن، مع شرح بلهجة كل بلد لما تعنيه لصاحب المشروع. يتحدث كل شهر.';
    this.title.setTitle(t);
    this.meta.updateTag({ name: 'description', content: d });
    this.meta.updateTag({ property: 'og:title', content: t });
    this.meta.updateTag({ property: 'og:description', content: d });
    this.meta.updateTag({ property: 'og:url', content: url });
    let link = this.doc.querySelector('link[rel="canonical"]');
    if (!link) { link = this.doc.createElement('link'); link.setAttribute('rel', 'canonical'); this.doc.head.appendChild(link); }
    link.setAttribute('href', url);
    let ld = this.doc.getElementById('pulse-ld');
    if (!ld) { ld = this.doc.createElement('script'); ld.id = 'pulse-ld'; ld.setAttribute('type', 'application/ld+json'); this.doc.head.appendChild(ld); }
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Dataset', name: 'نبض الأسواق العربية', description: d, url, inLanguage: 'ar',
      dateModified: this.updated.iso, creator: { '@id': `${SITE_CONFIG.siteUrl}/#person` },
      spatialCoverage: ['Saudi Arabia', 'Egypt', 'Qatar', 'Yemen'].map((n) => ({ '@type': 'Country', name: n })),
      variableMeasured: PULSE_COUNTRIES.flatMap((c) => c.metrics.map((m) => `${c.name}: ${m.label}`)),
      isAccessibleForFree: true,
    });
  }
}
