import { Component, ElementRef, OnDestroy, OnInit, PLATFORM_ID, ViewChild, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ApiService } from '../../../core/api.service';
import { LanguageService } from '../../../core/language.service';
import { MarketPulse } from '../../../core/models';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/**
 * "Saudi Market Pulse", a weekly podcast-style episode on Saudi consumer spending, built from
 * SAMA's weekly point-of-sale report. Episodes are managed in the admin panel; the "listen" button
 * uses the visitor's own browser voice (free, nothing is uploaded).
 */
@Component({
  selector: 'app-market-pulse',
  standalone: true,
  template: `
    @if (ep(); as e) {
      <section class="section mp" id="market-pulse" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'">
        <div class="container">
          <div class="mp-head">
            <span class="mp-eyebrow">{{ lang.isArabic ? 'كل أسبوع' : 'Every week' }}</span>
            <h2 class="mp-title">{{ lang.isArabic ? 'نبض السوق السعودي' : 'Saudi Market Pulse' }}</h2>
            <p class="mp-sub">
              {{ lang.isArabic
                ? 'حلقة قصيرة كل أسبوع عن صرف المستهلكين في السعودية: أين ذهب المال، وأي قطاع صعد، وماذا يعني ذلك لمشروعك. الأرقام من تقرير نقاط البيع الأسبوعي للبنك المركزي السعودي.'
                : 'A short weekly episode on Saudi consumer spending: where the money went, which sector moved, and what it means for your business. Figures from the Saudi Central Bank weekly point-of-sale report.' }}
            </p>
          </div>

          <div class="mp-grid">
            <!-- Player -->
            <article class="mp-player">
              <div class="mp-ep">
                <span class="mp-badge">{{ lang.isArabic ? 'الحلقة' : 'Episode' }} {{ e.episode_no }}</span>
                <span class="mp-week" dir="ltr">{{ weekLabel() }}</span>
              </div>

              <div class="mp-cover" aria-hidden="true">
                <div class="mp-wave" [class.on]="playing()">
                  @for (b of bars; track $index) { <i [style.height.%]="b" [style.animation-delay.ms]="$index * 70"></i> }
                </div>
              </div>

              <div class="mp-controls">
                <button type="button" class="mp-play" (click)="togglePlay()" [disabled]="!script() || waitingForRecording()"
                        [attr.aria-label]="playing() ? (lang.isArabic ? 'إيقاف' : 'Stop') : (lang.isArabic ? 'استمع للحلقة' : 'Listen to the episode')">
                  @if (!playing()) {
                    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>
                  } @else {
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="6" y="5" width="4" height="14" fill="currentColor"/><rect x="14" y="5" width="4" height="14" fill="currentColor"/></svg>
                  }
                </button>
                <div class="mp-ctext">
                  <strong>{{ playing() ? (lang.isArabic ? 'يتم التشغيل الآن…' : 'Playing…') : (waitingForRecording() ? 'الحلقة الصوتية في الطريق' : (lang.isArabic ? 'استمع للحلقة' : 'Listen to the episode')) }}</strong>
                  <span>{{ lang.isArabic ? 'حوالي' : 'About' }} {{ minutes() }} {{ lang.isArabic ? 'دقيقة' : 'min' }} · {{ voiceLabel() }}</span>
                </div>
              </div>
              @if (useRecording()) {
                <audio #rec class="mp-audio" [src]="e.audio_url" preload="none" (ended)="playing.set(false)" (pause)="playing.set(false)" (play)="playing.set(true)"></audio>
              }
              @if (noVoice()) {
                <p class="mp-novoice">{{ lang.isArabic ? 'متصفحك لا يدعم القراءة الصوتية بهذه اللغة. اقرأ النص بالأسفل.' : 'Your browser has no voice for this language. Read the script below.' }}</p>
              }

              <button type="button" class="mp-toggle" (click)="showScript.set(!showScript())" [attr.aria-expanded]="showScript()">
                {{ showScript() ? (lang.isArabic ? 'إخفاء نص الحلقة' : 'Hide the script') : (lang.isArabic ? 'اقرأ نص الحلقة' : 'Read the script') }}
              </button>
              @if (showScript()) {
                <div class="mp-script">{{ script() }}</div>
              }
            </article>

            <!-- Numbers -->
            <div class="mp-data">
              <div class="mp-kpis">
                <div class="mp-kpi">
                  <span class="k">{{ lang.isArabic ? 'إجمالي الصرف' : 'Total spending' }}</span>
                  <span class="v">{{ sar(e.total_value_bn) }}</span>
                  @if (valueChange() !== null) { <span class="d" [class.neg]="valueChange()! < 0"><bdi dir="ltr">{{ pct(valueChange()!) }}</bdi> {{ lang.isArabic ? 'عن الأسبوع السابق' : 'vs last week' }}</span> }
                </div>
                <div class="mp-kpi">
                  <span class="k">{{ lang.isArabic ? 'عدد العمليات' : 'Transactions' }}</span>
                  <span class="v">{{ e.transactions_m }}{{ lang.isArabic ? ' مليون' : 'M' }}</span>
                  @if (txChange() !== null) { <span class="d" [class.neg]="txChange()! < 0"><bdi dir="ltr">{{ pct(txChange()!) }}</bdi> {{ lang.isArabic ? 'عن الأسبوع السابق' : 'vs last week' }}</span> }
                </div>
                <div class="mp-kpi">
                  <span class="k">{{ lang.isArabic ? 'متوسط العملية' : 'Average ticket' }}</span>
                  <span class="v">{{ avgTicket() }}</span>
                  <span class="d muted">{{ lang.isArabic ? 'الإجمالي ÷ عدد العمليات' : 'Total ÷ transactions' }}</span>
                </div>
              </div>

              @if (e.sectors?.length) {
                <h3 class="mp-h3">{{ lang.isArabic ? 'أين ذهب الصرف' : 'Where the money went' }}</h3>
                <ul class="mp-bars">
                  @for (s of e.sectors; track s.name_ar) {
                    <li>
                      <span class="n">{{ name(s) }}</span>
                      <span class="track"><span class="fill" [style.width.%]="share(s.value_bn)"></span></span>
                      <span class="val">{{ sar(s.value_bn) }}</span>
                      @if (s.change_pct !== null && s.change_pct !== undefined) { <span class="chg" [class.neg]="s.change_pct < 0" dir="ltr">{{ pct(s.change_pct) }}</span> }
                    </li>
                  }
                </ul>
              }

              <div class="mp-row">
                @if (e.movers?.length) {
                  <div class="mp-col">
                    <h3 class="mp-h3">{{ lang.isArabic ? 'أكبر الحركات' : 'Biggest moves' }}</h3>
                    <div class="mp-chips">
                      @for (m of e.movers; track m.name_ar) {
                        <span class="mp-chip" [class.neg]="m.change_pct < 0">{{ name(m) }} <b dir="ltr">{{ pct(m.change_pct) }}</b></span>
                      }
                    </div>
                  </div>
                }
                @if (e.cities?.length) {
                  <div class="mp-col">
                    <h3 class="mp-h3">{{ lang.isArabic ? 'المدن' : 'Cities' }}</h3>
                    <div class="mp-chips">
                      @for (c of e.cities; track c.name_ar) {
                        <span class="mp-chip city">{{ name(c) }} <b>{{ sar(c.value_bn) }}@if (c.share_pct) { · <bdi dir="ltr">{{ c.share_pct }}%</bdi> }</b></span>
                      }
                    </div>
                  </div>
                }
              </div>

              <p class="mp-source">
                {{ lang.isArabic ? 'المصدر: البنك المركزي السعودي (ساما)، تقرير عمليات نقاط البيع الأسبوعية.' : 'Source: Saudi Central Bank (SAMA), weekly point-of-sale transactions report.' }}
                @if (e.source_url) { <a [href]="e.source_url" target="_blank" rel="noopener">{{ lang.isArabic ? 'التقرير الأصلي' : 'Original report' }}</a> }
              </p>
            </div>
          </div>
        </div>
      </section>
    }
  `,
  styles: [`
    .mp-head { max-width: 780px; margin-bottom: 30px; }
    .mp-eyebrow { font-family: var(--font-head); font-size: .9rem; letter-spacing: .2em; font-weight: 600; color: var(--gold); text-transform: uppercase; }
    .mp-title { margin: 10px 0 12px; font-family: var(--font-head); font-weight: 400; font-size: clamp(1.8rem, 3.4vw, 2.4rem); color: #fff; }
    .mp-sub { margin: 0; color: var(--ink-soft); line-height: 1.8; }
    .mp-grid { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); gap: 18px; align-items: start; }
    .mp-player, .mp-data { padding: 24px; border-radius: 20px; border: 1px solid rgba(255,255,255,.08); background: rgba(12,16,32,.6); }
    .mp-player { background: radial-gradient(120% 90% at 100% 0%, rgba(47,182,124,.12), transparent 55%), radial-gradient(120% 90% at 0% 100%, rgba(216,185,120,.12), transparent 55%), rgba(12,16,32,.7); }
    .mp-ep { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
    .mp-badge { padding: 5px 12px; border-radius: 999px; font-size: .78rem; font-weight: 700; color: #0A0F1A; background: linear-gradient(135deg, #F0D9AA, #C9A464); }
    .mp-week { font-family: var(--font-mono); font-size: .78rem; color: var(--muted); }
    .mp-cover { margin: 22px 0; height: 120px; border-radius: 16px; display: grid; place-items: center; background: rgba(0,0,0,.25); border: 1px solid rgba(255,255,255,.06); }
    .mp-wave { display: flex; align-items: center; gap: 5px; height: 80px; }
    .mp-wave i { display: block; width: 5px; border-radius: 3px; background: linear-gradient(180deg, #E7CF9E, #2fb67c); opacity: .55; }
    .mp-wave.on i { opacity: 1; animation: mp-b 1s ease-in-out infinite alternate; }
    @keyframes mp-b { from { transform: scaleY(.35); } to { transform: scaleY(1); } }
    .mp-controls { display: flex; align-items: center; gap: 14px; }
    .mp-play { width: 56px; height: 56px; flex: none; border-radius: 50%; border: 0; cursor: pointer; display: grid; place-items: center; color: #0A0F1A; background: linear-gradient(135deg, #F0D9AA, #C9A464); box-shadow: 0 10px 24px rgba(216,185,120,.25); }
    .mp-play:disabled { opacity: .4; cursor: default; }
    .mp-ctext { display: flex; flex-direction: column; gap: 2px; }
    .mp-ctext strong { color: #fff; }
    .mp-ctext span { color: var(--muted); font-size: .82rem; }
    .mp-audio { display: none; }
    .mp-novoice { margin: 12px 0 0; color: #ffb4a8; font-size: .82rem; }
    .mp-toggle { margin-top: 18px; background: none; border: 0; padding: 0; cursor: pointer; color: var(--gold); font: inherit; font-size: .88rem; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; }
    .mp-script { margin-top: 12px; max-height: 320px; overflow-y: auto; padding: 16px; border-radius: 12px; background: rgba(0,0,0,.25); color: #E8E4DA; font-size: .92rem; line-height: 1.9; white-space: pre-wrap; }
    .mp-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
    .mp-kpi { display: flex; flex-direction: column; gap: 4px; padding: 14px; border-radius: 12px; background: rgba(255,255,255,.03); }
    .mp-kpi .k { font-size: .78rem; color: var(--muted); }
    .mp-kpi .v { font-family: var(--font-head); font-size: 1.35rem; color: #fff; text-align: start; }
    .mp-kpi .d { font-size: .76rem; color: #7fe0b0; text-align: start; }
    .mp-kpi .d.neg, .chg.neg { color: #ff8a7a; }
    .mp-kpi .d.muted { color: var(--muted); }
    .mp-h3 { margin: 22px 0 10px; font-size: .9rem; font-weight: 600; color: #f2e6cc; }
    .mp-bars { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }
    .mp-bars li { display: grid; grid-template-columns: 9.5rem minmax(0, 1fr) 6rem 3.6rem; align-items: center; gap: 10px; font-size: .86rem; }
    .mp-bars .n { color: var(--ink-soft); }
    .mp-bars .track { height: 8px; border-radius: 999px; background: rgba(255,255,255,.06); overflow: hidden; }
    .mp-bars .fill { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg, #C9A464, #E7CF9E); }
    [dir=rtl] .mp-bars .fill { background: linear-gradient(270deg, #C9A464, #E7CF9E); }
    .mp-bars .val { color: #fff; text-align: end; }
    .chg { color: #7fe0b0; font-size: .8rem; text-align: end; }
    .mp-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
    .mp-chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .mp-chip { padding: 6px 11px; border-radius: 999px; font-size: .82rem; color: #dff5ea; border: 1px solid rgba(47,182,124,.35); background: rgba(47,182,124,.08); }
    .mp-chip.neg { color: #ffd6cf; border-color: rgba(255,138,122,.35); background: rgba(255,138,122,.08); }
    .mp-chip.city { color: #f2e6cc; border-color: rgba(216,185,120,.3); background: rgba(216,185,120,.06); }
    .mp-source { margin: 22px 0 0; color: var(--muted); font-size: .78rem; line-height: 1.7; }
    .mp-source a { color: var(--gold); margin-inline-start: 6px; }
    @media (max-width: 980px) { .mp-grid { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 560px) {
      .mp-kpis, .mp-row { grid-template-columns: minmax(0, 1fr); }
      .mp-bars li { grid-template-columns: 7rem minmax(0, 1fr) 5.2rem; }
      .mp-bars .chg { display: none; }
    }
  `],
})
export class MarketPulseComponent implements OnInit, OnDestroy {
  lang = inject(LanguageService);
  private api = inject(ApiService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  @ViewChild('rec') rec?: ElementRef<HTMLAudioElement>;

  ep = signal<MarketPulse | null>(null);
  playing = signal(false);
  noVoice = signal(false);
  showScript = signal(false);
  bars = [38, 62, 80, 55, 92, 70, 45, 84, 60, 96, 52, 74, 88, 48, 66, 90, 58, 76, 42, 68, 86, 50];

  ngOnInit(): void {
    this.load();
    this.lang.currentLang$.subscribe(() => this.stop());
  }

  ngOnDestroy(): void { this.stop(); if (this.retry) clearTimeout(this.retry); }

  private retry?: ReturnType<typeof setTimeout>;
  private tries = 0;

  /** Loads the episode; while the ElevenLabs recording is being made, checks again a few times. */
  private load(): void {
    this.api.getMarketPulse().subscribe({
      next: e => {
        this.ep.set(e && e.id ? e : null);
        if (this.isBrowser && e && e.id && !e.audio_url && e.script_ar && this.tries < 4) {
          this.tries++;
          this.retry = setTimeout(() => this.load(), 25000);
        }
      },
      error: () => this.ep.set(null),
    });
  }

  /** Arabic visitors only ever hear the real recording; English visitors get the English script read aloud. */
  waitingForRecording(): boolean {
    return this.lang.isArabic && !this.ep()?.audio_url;
  }

  script(): string {
    const e = this.ep();
    if (!e) return '';
    return (this.lang.isArabic ? e.script_ar : e.script_en) || e.script_ar || e.script_en || '';
  }

  minutes(): number { return Math.max(1, Math.round(this.script().split(/\s+/).length / 130)); }

  valueChange = computed(() => {
    const e = this.ep();
    return e && e.prev_value_bn ? ((e.total_value_bn - e.prev_value_bn) / e.prev_value_bn) * 100 : null;
  });

  txChange = computed(() => {
    const e = this.ep();
    return e && e.prev_transactions_m ? ((e.transactions_m - e.prev_transactions_m) / e.prev_transactions_m) * 100 : null;
  });

  avgTicket(): string {
    const e = this.ep();
    if (!e || !e.transactions_m) return '-';
    const v = (e.total_value_bn * 1000) / e.transactions_m; // SAR
    return this.lang.isArabic ? `${v.toFixed(0)} ر.س` : `SAR ${v.toFixed(0)}`;
  }

  weekLabel(): string {
    const e = this.ep();
    if (!e) return '';
    const f = (s: string) => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return { y, m: MONTHS[m - 1], d }; };
    const a = f(e.week_start), b = f(e.week_end);
    return a.y === b.y ? `${a.d} ${a.m} – ${b.d} ${b.m} ${b.y}` : `${a.d} ${a.m} ${a.y} – ${b.d} ${b.m} ${b.y}`;
  }

  share(v: number): number {
    const max = Math.max(...(this.ep()?.sectors ?? []).map(s => s.value_bn), 0.0001);
    return (v / max) * 100;
  }

  name(x: { name_ar: string; name_en?: string | null }): string {
    return this.lang.isArabic ? x.name_ar : (x.name_en || x.name_ar);
  }

  sar(bn: number): string {
    return this.lang.isArabic ? `${bn.toFixed(2)} مليار ر.س` : `SAR ${bn.toFixed(2)}B`;
  }

  pct(v: number): string {
    return `${v > 0 ? '+' : ''}${v.toFixed(1)}%`;
  }

  /** The ElevenLabs recording is Arabic; English visitors get their browser voice reading the English script. */
  useRecording(): boolean {
    return !!this.ep()?.audio_url && this.lang.isArabic;
  }

  voiceLabel(): string {
    if (this.useRecording()) return this.lang.isArabic ? 'بصوت حقيقي من ElevenLabs' : 'ElevenLabs voice';
    if (this.waitingForRecording()) return 'التسجيل الصوتي يُجهَّز الآن';
    return 'read aloud by your browser';
  }

  togglePlay(): void {
    const audio = this.rec?.nativeElement;
    if (this.useRecording() && audio) {
      if (audio.paused) { audio.play().catch(() => this.playing.set(false)); } else { audio.pause(); }
      return;
    }
    if (this.playing()) { this.stop(); return; }
    if (!this.isBrowser || !('speechSynthesis' in window)) { this.noVoice.set(true); return; }
    const synth = window.speechSynthesis;
    const want = this.lang.isArabic ? 'ar' : 'en';
    const start = () => {
      const voices = synth.getVoices();
      const voice = voices.find(v => v.lang.toLowerCase() === (want === 'ar' ? 'ar-sa' : 'en-us'))
        || voices.find(v => v.lang.toLowerCase().startsWith(want));
      if (!voice) { this.noVoice.set(true); return; }
      this.noVoice.set(false);
      synth.cancel();
      // Chrome cuts long utterances, so speak paragraph by paragraph.
      const parts = this.script().split(/\n+/).map(p => p.trim()).filter(Boolean);
      parts.forEach((p, i) => {
        const u = new SpeechSynthesisUtterance(p);
        u.voice = voice; u.lang = voice.lang; u.rate = want === 'ar' ? 0.95 : 1;
        if (i === parts.length - 1) u.onend = () => this.playing.set(false);
        u.onerror = () => this.playing.set(false);
        synth.speak(u);
      });
      this.playing.set(true);
    };
    if (synth.getVoices().length) start();
    else { synth.onvoiceschanged = () => { synth.onvoiceschanged = null; start(); }; setTimeout(() => { if (!this.playing()) start(); }, 700); }
  }

  stop(): void {
    this.rec?.nativeElement.pause();
    if (this.isBrowser && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    this.playing.set(false);
  }
}
