import { Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { LanguageService } from './language.service';

/**
 * Opening intro, "Gulf map" (about 3.4 s, then a 0.9 s fade out):
 *  1. A dot map of the Arabian Peninsula appears, spreading out from Riyadh.
 *  2. Gulf cities light up one after another with their names.
 *  3. Gold arcs run from every city to Riyadh, the light gathers and moves to the centre.
 *  4. The site's MK logo is traced in light, filled with gold, and the specialty line rises in.
 * The land dots come from Natural Earth (world-atlas, 50m), pre-sampled into a 100 x 84 grid
 * and run-length encoded below (0 = sea, 1 = neighbouring land, 2 = the Peninsula).
 * Canvas 2D + SVG, plays once per browser session, can be skipped, respects prefers-reduced-motion.
 */
const GRID = { cols: 100, rows: 84, lon0: 33.5, lon1: 61, lat0: 11.5, lat1: 33 };
const LAND = '00612m|00512n|00512n|00510f201127|00410e208122|00410a20d121|00310a20g11z|10e20h11x|10f20h11w|10g20i11u|10f20k10l001117|10f20l10e202104002101001114|10c20q10b205007113|10b20s10a20300a112|10520110420u108205009112|10400121c00a111|10400121d00a110|10400121d00a110|10300121f009110|00110200321d00a10z|00721d00c10w|00721e00c10v|10100721e00c10u|10100821e00d10900410f|10200721f00d10600110200410e|10200821e00q10e|10300821e00p10e|10300921c00420100h20100310e|10400821d00220300f20200510c|10400921c00220200f203009108|10500821d00120300d20400h|10500921c00120300c20500h|10600821f00c20700g|10600821f00b20800g|10700921e00720100120a00f|10800921x00e|10700b22000a|10700c221008|10800b222007|10800c222006|10900b222006|10b009224004|10c008223005|10c008223005|10c008222006|10d007222006|10e00721z008|10d00821z008|10d00921x009|10d00a21u00b|10d00c21s00b|10e00c21q00c|10e00d21p00c|10e00d21p00c|10e00e21o00c|10e00e21m00e|10g00c21k00g|10h00c21j00g|10i00b21j00g|10j00b21e00k|10j00c21c00l|10k00c21b00l|10k00d21900m|10k00a20100221400r|10l00d21000u|10l00d20y00w|10l00d20y00w|10m00110100a20y00w|10m00c20x00x|10o00920w00z|10o00a20s012|10q00820p015|10s00720m017|10t00620l018|10u00320100120h01c|10v00520f01d|10w00320e01f|10w00320901k|10y00220601m|10z00120401o|11001020400o|11001s|10z01t|10y00s102010|';

const MK_M = 'M 12 48 V 24 L 20 16 L 28 24 L 36 16 L 44 24 V 48 L 36 40 V 28 L 28 36 L 20 28 V 40 Z';
const MK_K = 'M 50 48 V 16 H 58 V 28 L 68 18 H 76 L 64 30 L 76 48 H 68 L 58 34 V 48 Z';

interface City { ar: string; en: string; lat: number; lon: number; up: boolean; }
const CITIES: City[] = [
  { ar: 'الرياض', en: 'Riyadh', lat: 24.71, lon: 46.68, up: true },
  { ar: 'جدة', en: 'Jeddah', lat: 21.49, lon: 39.19, up: true },
  { ar: 'مكة', en: 'Makkah', lat: 21.39, lon: 39.86, up: false },
  { ar: 'المدينة', en: 'Madinah', lat: 24.47, lon: 39.61, up: true },
  { ar: 'الدمام', en: 'Dammam', lat: 26.43, lon: 50.10, up: true },
  { ar: '', en: '', lat: 26.23, lon: 50.59, up: true },            // Manama: dot only, its name would sit on Dammam and Doha
  { ar: 'الدوحة', en: 'Doha', lat: 25.29, lon: 51.53, up: false },
  { ar: 'أبوظبي', en: 'Abu Dhabi', lat: 24.45, lon: 54.38, up: false },
  { ar: 'دبي', en: 'Dubai', lat: 25.20, lon: 55.27, up: true },
  { ar: 'مسقط', en: 'Muscat', lat: 23.59, lon: 58.41, up: true },
  { ar: 'الكويت', en: 'Kuwait', lat: 29.38, lon: 47.99, up: true },
  { ar: 'أبها', en: 'Abha', lat: 18.22, lon: 42.50, up: true },
  { ar: 'تبوك', en: 'Tabuk', lat: 28.38, lon: 36.57, up: true },
];

@Component({
  selector: 'app-loader',
  standalone: true,
  template: `
    @if (visible()) {
      <div class="intro" [class.leaving]="leaving()" [class.show-logo]="showLogo()" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'" role="presentation" aria-hidden="true">
        <canvas #sky class="sky"></canvas>
        <div class="center">
          <svg class="mk" viewBox="0 0 80 64" aria-hidden="true">
            <defs>
              <linearGradient id="introGold" x1="0" y1="0" x2="80" y2="64" gradientUnits="userSpaceOnUse">
                <stop offset="0" stop-color="#E7CF9E"/><stop offset="1" stop-color="#B8945A"/>
              </linearGradient>
            </defs>
            <g class="mk-bevel" transform="translate(-1.5, 1.5)"><path [attr.d]="M" fill="#FFFFFF"/><path [attr.d]="K" fill="#FFFFFF"/></g>
            <g class="mk-fill"><path [attr.d]="M" fill="url(#introGold)"/><path [attr.d]="K" fill="url(#introGold)"/></g>
            <path class="mk-trace" [attr.d]="M" pathLength="1"/>
            <path class="mk-trace k" [attr.d]="K" pathLength="1"/>
          </svg>
          <div class="tag">
            @if (lang.isArabic) { <span>أبحاث السوق</span><i>·</i><span>دراسات الجدوى</span><i>·</i><span>ذكاء الأعمال</span> }
            @else { <span>Market research</span><i>·</i><span>Feasibility</span><i>·</i><span>Business intelligence</span> }
          </div>
        </div>
        <button type="button" class="skip" (click)="leave()" tabindex="-1">{{ lang.isArabic ? 'تخطّي' : 'Skip' }}</button>
      </div>
    }
  `,
  styles: [`
    .intro { position: fixed; inset: 0; z-index: 10000; overflow: hidden; background: radial-gradient(70% 80% at 55% 50%, #0E1626 0%, #070A12 60%, #03050A 100%);
             transition: opacity .75s ease .1s, transform .9s cubic-bezier(.7,0,.2,1); }
    .intro.leaving { opacity: 0; transform: scale(1.06); pointer-events: none; }
    .sky { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
    .center { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; gap: 16px; pointer-events: none; }
    .mk { width: clamp(110px, 14vw, 180px); height: auto; overflow: visible; filter: drop-shadow(0 0 22px rgba(216,185,120,.35)); }
    .mk-trace { fill: none; stroke: #FFE7A8; stroke-width: 1.4; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; }
    .mk-fill, .mk-bevel { opacity: 0; }
    .tag { opacity: 0; color: #F4EEDF; font: 700 clamp(.85rem, 1.6vw, 1.15rem) 'Tajawal', 'Inter', sans-serif; white-space: nowrap; transform: translateY(8px); }
    .tag span { white-space: nowrap; }
    .tag i { font-style: normal; color: #E9D08C; margin: 0 .5em; }
    .show-logo .mk-trace { animation: introTrace .65s cubic-bezier(.6,0,.3,1) forwards, introOut .4s ease .9s forwards; }
    .show-logo .mk-trace.k { animation-delay: .12s, 1s; }
    .show-logo .mk-fill { animation: introIn .4s ease .65s forwards; }
    .show-logo .mk-bevel { animation: introBevel .4s ease .7s forwards; }
    .show-logo .tag { animation: introTag .5s cubic-bezier(.2,.8,.2,1) .7s forwards; }
    @keyframes introTrace { 0% { opacity: 1; stroke-dashoffset: 1; } 100% { opacity: 1; stroke-dashoffset: 0; } }
    @keyframes introOut { from { opacity: 1; } to { opacity: 0; } }
    @keyframes introIn { to { opacity: 1; } }
    @keyframes introBevel { to { opacity: .9; } }
    @keyframes introTag { to { opacity: 1; transform: none; } }
    .skip { position: absolute; bottom: 26px; inset-inline-end: 28px; background: rgba(255,255,255,.04); border: 1px solid rgba(216,185,120,.3); color: rgba(246,227,184,.85);
            font: 500 .8rem 'Tajawal', 'Inter', sans-serif; padding: 8px 18px; border-radius: 999px; cursor: pointer; backdrop-filter: blur(6px); }
    .skip:hover { background: rgba(216,185,120,.14); }
    @media (max-width: 560px) { .tag { white-space: normal; text-align: center; max-width: 86vw; line-height: 1.7; } }
    @media (prefers-reduced-motion: reduce) {
      .show-logo .mk-trace { animation: none; }
      .show-logo .mk-fill, .show-logo .mk-bevel, .show-logo .tag { animation-duration: .01s !important; animation-delay: 0s !important; }
    }
  `],
})
export class LoaderComponent implements OnInit, OnDestroy {
  lang = inject(LanguageService);
  private zone = inject(NgZone);
  readonly M = MK_M;
  readonly K = MK_K;
  @ViewChild('sky') set skyRef(ref: ElementRef<HTMLCanvasElement> | undefined) {
    if (ref && !this.canvas) { this.canvas = ref.nativeElement; if (this.started) this.startMap(); }
  }

  visible = signal(true);
  leaving = signal(false);
  showLogo = signal(false);

  private canvas?: HTMLCanvasElement;
  private started = false;
  private raf = 0;
  private t0 = 0;
  private dots: { x: number; y: number; pen: boolean; rnd: number }[] = [];
  private timers: ReturnType<typeof setTimeout>[] = [];
  private readonly KEY = 'mk_intro_v4_shown';
  private readonly T = 3400;
  private readonly onResize = () => this.fit();

  ngOnInit(): void {
    if (typeof document === 'undefined') return; // server-side render: no DOM

    const reduce = typeof window !== 'undefined' && !!window.matchMedia
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let alreadyShown = false;
    try { alreadyShown = sessionStorage.getItem(this.KEY) === '1'; } catch { /* ignore */ }
    if (alreadyShown) {
      this.visible.set(false);
      document.body.classList.add('loaded');
      return;
    }
    try { sessionStorage.setItem(this.KEY, '1'); } catch { /* ignore */ }
    document.body.style.overflow = 'hidden';

    if (reduce) {
      this.showLogo.set(true);
      this.timers.push(setTimeout(() => this.leave(), 1200));
      return;
    }

    this.started = true;
    if (this.canvas) this.startMap();
    this.timers.push(setTimeout(() => this.showLogo.set(true), this.T * 0.66));
    this.timers.push(setTimeout(() => this.leave(), this.T));
  }

  /* ---------------- map ---------------- */
  private startMap(): void {
    // decode the land grid
    let r = 0, c = 0;
    for (let i = 0; i < LAND.length;) {
      if (LAND[i] === '|') { r++; c = 0; i++; continue; }
      const v = LAND[i], n = parseInt(LAND.substr(i + 1, 2), 36);
      if (v !== '0') for (let k = 0; k < n; k++) this.dots.push({ x: (c + k + 0.5) / GRID.cols, y: (r + 0.5) / GRID.rows, pen: v === '2', rnd: Math.random() });
      c += n; i += 3;
    }
    this.fit();
    window.addEventListener('resize', this.onResize);
    this.zone.runOutsideAngular(() => {
      this.t0 = performance.now();
      const loop = (now: number) => { this.draw(now - this.t0, now); this.raf = requestAnimationFrame(loop); };
      this.raf = requestAnimationFrame(loop);
    });
  }

  private fit(): void {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(window.innerWidth * dpr);
    this.canvas.height = Math.round(window.innerHeight * dpr);
  }

  private draw(ms: number, now: number): void {
    const cv = this.canvas; if (!cv) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    const dpr = cv.width / window.innerWidth;
    const W = cv.width, H = cv.height;
    const t = ms / this.T;
    const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
    const ar = this.lang.isArabic;

    // fit the map: as large as the screen allows, keeping the grid's shape
    const aspect = GRID.cols / GRID.rows;
    const mapW = Math.min(W * 0.94, H * 0.86 * aspect), mapH = mapW / aspect;
    const ox = (W - mapW) / 2, oy = (H - mapH) / 2;
    const P = (lat: number, lon: number): [number, number] =>
      [ox + (lon - GRID.lon0) / (GRID.lon1 - GRID.lon0) * mapW, oy + (GRID.lat1 - lat) / (GRID.lat1 - GRID.lat0) * mapH];
    const hub = P(24.71, 46.68);

    ctx.clearRect(0, 0, W, H);
    const dim = 1 - clamp((t - 0.62) / 0.14);           // the map dims while the logo forms
    const grow = clamp(t / 0.2);
    const dsz = Math.max(1.3 * dpr, mapW / GRID.cols * 0.26);
    for (const d of this.dots) {
      const x = ox + d.x * mapW, y = oy + d.y * mapH;
      const dist = Math.hypot(x - hub[0], y - hub[1]) / (mapW * 0.75);
      const a = clamp((grow * 1.4 - dist) * 3) * (d.pen ? 0.26 + 0.14 * d.rnd : 0.07 + 0.04 * d.rnd) * (0.25 + 0.75 * dim);
      if (a <= 0) continue;
      ctx.fillStyle = `rgba(214,226,240,${a})`;
      ctx.fillRect(x - dsz / 2, y - dsz / 2, dsz, dsz);
    }

    ctx.font = `600 ${Math.round(Math.max(11, Math.min(14, W / dpr / 90)) * dpr)}px Tajawal, Inter, sans-serif`;
    ctx.textAlign = 'center';
    CITIES.forEach((city, i) => {
      const p = P(city.lat, city.lon);
      const k = clamp((t - (0.16 + i * 0.028)) / 0.08);
      if (k > 0) {
        const pulse = (now / 900 + i * 0.3) % 1;
        ctx.strokeStyle = `rgba(233,208,140,${(1 - pulse) * 0.55 * k * dim})`; ctx.lineWidth = dpr;
        ctx.beginPath(); ctx.arc(p[0], p[1], (3 + pulse * 14) * dpr, 0, 7); ctx.stroke();
        ctx.fillStyle = `rgba(255,242,207,${k * (0.3 + 0.7 * dim)})`;
        ctx.beginPath(); ctx.arc(p[0], p[1], 2.6 * dpr, 0, 7); ctx.fill();
        const name = ar ? city.ar : city.en;
        if (name) { ctx.fillStyle = `rgba(244,238,223,${k * dim * 0.9})`; ctx.fillText(name, p[0], p[1] + (city.up ? -10 : 18) * dpr); }
      }
      // gold arcs from every city to Riyadh
      const l = ease((t - 0.40 - i * 0.012) / 0.16);
      if (l > 0 && i !== 0) {
        const mx = (p[0] + hub[0]) / 2, my = Math.min(p[1], hub[1]) - Math.hypot(p[0] - hub[0], p[1] - hub[1]) * 0.25;
        ctx.save();
        ctx.strokeStyle = '#E9D08C'; ctx.globalAlpha = 0.75 * dim; ctx.lineWidth = 1.4 * dpr;
        ctx.shadowColor = 'rgba(233,208,140,.7)'; ctx.shadowBlur = 10 * dpr;
        ctx.beginPath(); ctx.moveTo(p[0], p[1]);
        const N = 24, upto = Math.round(N * l);
        for (let s = 1; s <= upto; s++) {
          const u = s / N;
          ctx.lineTo((1 - u) * (1 - u) * p[0] + 2 * (1 - u) * u * mx + u * u * hub[0], (1 - u) * (1 - u) * p[1] + 2 * (1 - u) * u * my + u * u * hub[1]);
        }
        ctx.stroke(); ctx.restore();
      }
    });

    // the light gathers at Riyadh, then glides to the centre where the logo appears
    const conv = clamp((t - 0.56) / 0.12);
    if (conv > 0) {
      const e = ease(conv);
      const cx = hub[0] + (W / 2 - hub[0]) * e, cy = hub[1] + (H / 2 - hub[1]) * e;
      const rad = (70 + 70 * conv) * dpr;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, `rgba(255,242,207,${0.55 * (1 - clamp((t - 0.7) / 0.12))})`);
      g.addColorStop(1, 'rgba(233,208,140,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
  }

  leave(): void {
    if (this.leaving() || !this.visible()) return;
    this.showLogo.set(true);
    this.leaving.set(true);
    document.body.classList.add('loaded');
    this.timers.push(setTimeout(() => {
      this.visible.set(false);
      document.body.style.overflow = '';
      this.stop();
    }, 950));
  }

  private stop(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (typeof window !== 'undefined') window.removeEventListener('resize', this.onResize);
  }

  ngOnDestroy(): void {
    this.timers.forEach(clearTimeout);
    this.stop();
    if (typeof document !== 'undefined') document.body.style.overflow = '';
  }
}
