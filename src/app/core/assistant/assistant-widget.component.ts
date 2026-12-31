import { Component, ElementRef, Input, PLATFORM_ID, ViewChild, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { LanguageService } from '../language.service';
import { SITE_CONFIG } from '../site-config';
import { PULSE_COUNTRIES, PulseMetric } from '../pulse/markets';
import { environment } from '../../../environments/environment';

interface ChatMsg { role: 'user' | 'assistant'; content: string }
interface Action { label: string; path?: string; wa?: boolean }

/** Pages the assistant may link to. Anything else it writes as a link is dropped. */
const ALLOWED = ['/tools/payback-calculator', '/guides/', '/services/', '/pulse', '/insights', '/'];

const NUMBERS: Record<'sa' | 'eg' | 'qa', string[]> = {
  sa: ['sa-pos', 'sa-wpi', 'sa-pmi'], eg: ['eg-cpi', 'eg-food', 'eg-rate'], qa: ['qa-cpi', 'qa-pmi', 'qa-rate'],
};
const STORE = 'sanad_v2';

/**
 * «سَنَد», Muhammad Kordy's site assistant. The visitor writes freely about any project or
 * service and the conversation goes on as long as they like. When a country is mentioned, that
 * market's numbers from /pulse are passed along so the answer can use them. Answers come from the server (site content
 * only). Every answer can carry buttons to the right page, and the whole conversation can be
 * sent to Muhammad on WhatsApp.
 */
@Component({
  selector: 'app-assistant-widget',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (!open()) {
      <button type="button" class="sd-fab" [class.lift]="lifted" (click)="toggle()"
              [attr.aria-label]="lang.isArabic ? 'افتح سَنَد، المساعد الآلي لمحمد كردي' : 'Open Sanad, Muhammad Kordy\\'s assistant'">
        <img src="/assets/hero-cutout.webp" alt="" width="40" height="40">
        <span class="sd-fab-t"><b>{{ lang.isArabic ? 'سَنَد' : 'Sanad' }}</b><small>{{ lang.isArabic ? 'حدّثني عن مشروعك' : 'Tell me about your project' }}</small></span>
      </button>
    }

    @if (open()) {
      <section class="sd" [class.lift]="lifted" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'" role="dialog"
               [attr.aria-label]="lang.isArabic ? 'سَنَد، المساعد الآلي' : 'Sanad assistant'">
        <header class="sd-head">
          <img src="/assets/hero-cutout.webp" alt="" width="38" height="38">
          <div class="sd-id">
            <b>{{ lang.isArabic ? 'سَنَد' : 'Sanad' }}</b>
            <small>{{ lang.isArabic ? 'المساعد الآلي لمحمد كردي، يرد من محتوى الموقع' : "Muhammad Kordy's AI assistant, answers from this site" }}</small>
          </div>
          @if (messages().length) { <button type="button" class="sd-ghost" (click)="reset()">{{ lang.isArabic ? 'بداية جديدة' : 'Start over' }}</button> }
          <button type="button" class="sd-x" (click)="toggle()" [attr.aria-label]="lang.isArabic ? 'إغلاق' : 'Close'">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </header>

        <div class="sd-body" #body>
          @if (!messages().length) {
            <div class="sd-hello">
              <p>{{ lang.isArabic ? 'أهلًا بك، أنا سَنَد.' : "Hi, I'm Sanad." }}</p>
              <p>{{ lang.isArabic
                ? 'احكِ لي عن مشروعك أو اسأل عن أي شيء بطريقتك: فكرة جديدة، توسع، دراسة جدوى، بحث سوق، منافسين، أو داشبورد لبياناتك. أرد عليك وأكمل معك خطوة بخطوة.'
                : 'Tell me about your project or ask anything in your own words: a new idea, an expansion, a feasibility study, market research, competitors or a dashboard for your data. I will answer and take it step by step with you.' }}</p>
            </div>
          }
            @for (m of shown(); track $index) {
              @if (m.role === 'user') {
                <div class="sd-q"><small>{{ lang.isArabic ? 'أنت' : 'You' }}</small>{{ m.content }}</div>
              } @else {
                <div class="sd-a">
                  @for (p of paras(m.content); track $index) { <p>{{ p }}</p> }
                  @if (actions(m.content).length) {
                    <div class="sd-acts">
                      @for (a of actions(m.content); track a.label) {
                        @if (a.wa) { <a class="sd-act solid" [href]="waLink()" target="_blank" rel="noopener">{{ a.label }}</a> }
                        @else { <a class="sd-act" [routerLink]="a.path" (click)="toggle()">{{ a.label }}</a> }
                      }
                    </div>
                  }
                </div>
              }
            }
            @if (loading()) {
              <div class="sd-think" aria-label="writing"><i></i><span>{{ lang.isArabic ? 'سَنَد يكتب...' : 'Sanad is writing...' }}</span></div>
            }
            @if (offline()) {
              <div class="sd-off">
                <p>{{ lang.isArabic ? 'سَنَد غير متاح الآن. يمكنك التواصل مع محمد مباشرة:' : 'Sanad is not available right now. You can reach Muhammad directly:' }}</p>
                <a class="sd-act solid" [href]="waLink()" target="_blank" rel="noopener">{{ lang.isArabic ? 'واتساب' : 'WhatsApp' }}</a>
              </div>
            }
        </div>

          <form class="sd-form" (submit)="submit($event, input)">
            <textarea #input rows="1" maxlength="1500" [placeholder]="messages().length ? (lang.isArabic ? 'اكتب ردك أو سؤالك...' : 'Write your reply or question...') : (lang.isArabic ? 'اكتب عن مشروعك أو سؤالك...' : 'Write about your project or question...')"
                      [disabled]="loading()" (keydown.enter)="enter($event, input)" (input)="grow(input)"
                      [attr.aria-label]="lang.isArabic ? 'سؤالك' : 'Your question'"></textarea>
            <button type="submit" [disabled]="loading()" [attr.aria-label]="lang.isArabic ? 'إرسال' : 'Send'">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg>
            </button>
          </form>
          <div class="sd-foot">
            @if (messages().length) { <a class="sd-wa" [href]="waLink()" target="_blank" rel="noopener">{{ lang.isArabic ? 'أرسل المحادثة كاملة لمحمد على واتساب' : 'Send this whole conversation to Muhammad on WhatsApp' }}</a> }
            <small>{{ lang.isArabic ? 'سَنَد مساعد آلي وقد يخطئ. يراجع محمد كل محادثة تصله.' : 'Sanad is an AI assistant and can make mistakes. Muhammad reviews every conversation he receives.' }}</small>
          </div>
      </section>
    }
  `,
  styles: [`
    :host { --sd-left: 24px; }
    .sd-fab { position: fixed; left: var(--sd-left); bottom: 94px; z-index: 56; display: flex; align-items: center; gap: 10px; padding: 5px 16px 5px 5px;
              border-radius: 999px; cursor: pointer; font: inherit; color: #F4EEDF; background: rgba(12,14,22,.94);
              border: 1px solid rgba(233,208,140,.5); box-shadow: 0 12px 30px rgba(0,0,0,.5), 0 0 0 5px rgba(233,208,140,.07);
              transition: transform .2s, bottom .3s, box-shadow .2s; backdrop-filter: blur(10px); }
    [dir=rtl] .sd-fab, .sd-fab { flex-direction: row; }
    .sd-fab:hover { transform: translateY(-2px); box-shadow: 0 16px 36px rgba(0,0,0,.55), 0 0 0 6px rgba(233,208,140,.12); }
    .sd-fab.lift { bottom: 167px; }
    .sd-fab img { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; object-position: top; background: linear-gradient(160deg, #2a2416, #0b0d14); border: 1px solid rgba(233,208,140,.5); }
    .sd-fab-t { display: flex; flex-direction: column; text-align: start; line-height: 1.25; }
    .sd-fab-t b { color: #E9D08C; font-size: .95rem; } .sd-fab-t small { font-size: .74rem; color: rgba(214,226,240,.75); }

    .sd { position: fixed; left: var(--sd-left); bottom: 94px; z-index: 10050; width: min(640px, calc(100vw - 48px)); height: min(700px, calc(100vh - 210px));
          display: flex; flex-direction: column; border-radius: 22px; overflow: hidden; color: #D6E2F0;
          background: radial-gradient(70% 40% at 50% 0%, rgba(233,208,140,.08), transparent 70%), #090B12;
          border: 1px solid rgba(233,208,140,.3); box-shadow: 0 30px 80px rgba(0,0,0,.65); animation: sd-in .25s ease-out; }
    @keyframes sd-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
    .sd-head { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-bottom: 1px solid rgba(255,255,255,.07); }
    .sd-head img { width: 38px; height: 38px; border-radius: 50%; object-fit: cover; object-position: top; background: #15171f; border: 1px solid rgba(233,208,140,.5); }
    .sd-id { flex: 1; display: flex; flex-direction: column; line-height: 1.35; min-width: 0; }
    .sd-id b { color: #fff; } .sd-id small { color: rgba(214,226,240,.55); font-size: .74rem; }
    .sd-ghost { font: inherit; font-size: .78rem; cursor: pointer; padding: 6px 12px; border-radius: 999px; background: transparent; color: #E9D08C; border: 1px solid rgba(233,208,140,.35); }
    .sd-x { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; background: rgba(255,255,255,.05); color: #fff; border: 0; }

    .sd-body { flex: 1; overflow-y: auto; padding: 20px 22px 14px; display: flex; flex-direction: column; gap: 14px; overscroll-behavior: contain; }

    .sd-hello { margin: 6px 0 4px; }
    .sd-hello p { margin: 0 0 10px; font-size: 1.02rem; line-height: 1.9; color: #D6E2F0; }
    .sd-hello p:first-child { font-size: 1.35rem; font-weight: 800; color: #E9D08C; }
    .sd-q { align-self: stretch; padding: 10px 14px; border-radius: 12px; background: rgba(233,208,140,.08); border-inline-start: 3px solid #E9D08C; color: #fff; line-height: 1.75; }
    .sd-q small { display: block; color: #E9D08C; font-size: .72rem; font-weight: 700; margin-bottom: 2px; }
    .sd-a { line-height: 1.95; color: #ECE8DF; font-size: .97rem; }
    .sd-a p { margin: 0 0 8px; white-space: pre-wrap; }
    .sd-acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
    .sd-act { display: inline-flex; align-items: center; padding: 8px 14px; border-radius: 12px; font-size: .84rem; font-weight: 700; text-decoration: none;
              border: 1px solid rgba(233,208,140,.45); color: #E9D08C; background: rgba(233,208,140,.05); }
    .sd-act.solid { background: #E9D08C; color: #0A0F1A; border-color: transparent; }
    .sd-act:hover { background: rgba(233,208,140,.15); } .sd-act.solid:hover { background: #F0DCA4; }
    .sd-think { display: flex; align-items: center; gap: 10px; color: rgba(214,226,240,.6); font-size: .85rem; }
    .sd-think i { width: 46px; height: 3px; border-radius: 2px; background: linear-gradient(90deg, transparent, #E9D08C, transparent); background-size: 200% 100%; animation: sd-scan 1.1s linear infinite; }
    @keyframes sd-scan { from { background-position: 200% 0; } to { background-position: -200% 0; } }
    .sd-off { padding: 12px; border-radius: 12px; border: 1px dashed rgba(233,208,140,.35); } .sd-off p { margin: 0 0 10px; font-size: .88rem; }

    .sd-form { display: flex; gap: 8px; align-items: flex-end; padding: 10px 14px; border-top: 1px solid rgba(255,255,255,.07); }
    .sd-form textarea { flex: 1; min-width: 0; min-height: 44px; max-height: 140px; resize: none; padding: 11px 13px; border-radius: 12px; font: inherit; font-size: .92rem; line-height: 1.5; color: #fff;
                        background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.12); }
    .sd-form textarea:focus { outline: none; border-color: #E9D08C; }
    .sd-form button { width: 44px; height: 44px; flex: none; border-radius: 12px; border: 0; cursor: pointer; color: #0A0F1A; background: linear-gradient(135deg, #E9D08C, #C9A25E); }
    [dir=rtl] .sd-form button svg { transform: scaleX(-1); }
    .sd-form button:disabled, .sd-form textarea:disabled { opacity: .5; cursor: default; }
    .sd-foot { padding: 0 14px 12px; display: flex; flex-direction: column; gap: 4px; }
    .sd-wa { font-size: .82rem; font-weight: 700; color: #19E3C1; text-decoration: none; } .sd-wa:hover { text-decoration: underline; }
    .sd-foot small { font-size: .68rem; color: rgba(214,226,240,.45); }

    @media (max-width: 768px) {
      .sd-fab { bottom: 222px; --sd-left: 14px; padding: 4px; } .sd-fab.lift { bottom: 222px; }
      .sd-fab-t { display: none; }
      .sd, .sd.lift { left: 0; right: 0; bottom: 0; top: 0; width: 100%; height: 100%; max-height: none; border-radius: 0; border: 0; }
      .sd-body { padding: 16px; }
    }
    @media (prefers-reduced-motion: reduce) { .sd, .sd-think i { animation: none; } }
  `],
})
export class AssistantWidgetComponent {
  lang = inject(LanguageService);
  private http = inject(HttpClient);
  private router = inject(Router);
  private browser = isPlatformBrowser(inject(PLATFORM_ID));

  /** True while the sticky CTA bar is visible, so the button sits above it like the WhatsApp button. */
  @Input() lifted = false;
  @ViewChild('body') body?: ElementRef<HTMLElement>;

  open = signal(false);
  loading = signal(false);
  offline = signal(false);
  messages = signal<ChatMsg[]>([]);
  shown = this.messages;

  /** Latest country the visitor mentioned, so answers can use that market's numbers from /pulse. */
  country = computed<'sa' | 'eg' | 'qa' | null>(() => {
    const qs = this.messages().filter((m) => m.role === 'user');
    for (let i = qs.length - 1; i >= 0; i--) { const c = this.guessCountry(qs[i].content); if (c) return c; }
    return null;
  });
  numbers = computed<PulseMetric[]>(() => {
    const c = this.country(); if (!c) return [];
    const country = PULSE_COUNTRIES.find((x) => x.code === c);
    return (NUMBERS[c] || []).map((id) => country?.metrics.find((m) => m.id === id)).filter((m): m is PulseMetric => !!m);
  });

  constructor() {
    if (this.browser) {
      try {
        const s = JSON.parse(sessionStorage.getItem(STORE) || 'null');
        if (s?.messages?.length) this.messages.set(s.messages);
      } catch { /* storage may be unavailable */ }
      effect(() => {
        try { sessionStorage.setItem(STORE, JSON.stringify({ messages: this.messages() })); } catch { /* ignore */ }
      });
    }
  }

  toggle(): void { this.open.update((v) => !v); if (this.open()) this.scroll(); }

  private guessCountry(t: string): 'sa' | 'eg' | 'qa' | null {
    if (/قطر|الدوحة|qatar|doha/i.test(t)) return 'qa';
    if (/مصر|القاهرة|الإسكندرية|الاسكندرية|egypt|cairo/i.test(t)) return 'eg';
    if (/السعودية|السعوديه|الرياض|جدة|جده|مكة|المدينة المنورة|الدمام|الخبر|القصيم|أبها|ابها|تبوك|الطائف|حائل|جازان|نجران|الأحساء|ينبع|saudi|riyadh|jeddah|ksa/i.test(t)) return 'sa';
    return null;
  }

  reset(): void { this.messages.set([]); this.offline.set(false); this.loading.set(false); }

  enter(e: Event, input: HTMLTextAreaElement): void {
    const k = e as KeyboardEvent;
    if (k.shiftKey) return;
    e.preventDefault(); this.send(input);
  }
  submit(e: Event, input: HTMLTextAreaElement): void { e.preventDefault(); this.send(input); }
  private send(input: HTMLTextAreaElement): void {
    const q = input.value.trim(); if (!q) return;
    input.value = ''; this.grow(input); this.ask(q);
  }
  grow(t: HTMLTextAreaElement): void { t.style.height = 'auto'; t.style.height = Math.min(140, t.scrollHeight) + 'px'; }

  ask(q: string): void {
    if (this.loading()) return;
    this.offline.set(false);
    this.messages.update((m) => [...m, { role: 'user', content: q }]);
    this.loading.set(true);
    this.scroll();
    // Keep the last 30 messages, starting with one of the visitor's (the server expects that).
    let history = this.messages().slice(-30);
    while (history.length && history[0].role !== 'user') history = history.slice(1);
    this.http.post<{ ok: boolean; reply?: string }>(`${environment.apiUrl}/assistant/chat`, {
      lang: this.lang.isArabic ? 'ar' : 'en',
      mode: 'chat',
      page: this.browser ? this.router.url.slice(0, 120) : '/',
      context: this.contextText(),
      messages: history,
    }).subscribe({
      next: (r) => {
        this.loading.set(false);
        if (r.ok && r.reply) this.messages.update((m) => [...m, { role: 'assistant', content: r.reply! }]);
        else this.offline.set(true);
        this.scroll();
      },
      error: (err) => {
        this.loading.set(false);
        if (err?.status === 429) {
          this.messages.update((m) => [...m, { role: 'assistant', content: this.lang.isArabic
            ? 'وصلت إلى حد الأسئلة في الدقيقة. انتظر قليلًا ثم اسأل مرة أخرى.' : 'You have reached the question limit for this minute. Please wait a moment.' }]);
        } else this.offline.set(true);
        this.scroll();
      },
    });
  }

  /** Market numbers shown to the visitor, passed so the answer can use the same figures. */
  private contextText(): string {
    const nums = this.numbers();
    if (!nums.length) return '';
    return nums.map((n) => `${n.label}: ${n.value}${n.unit ? ' ' + n.unit : ''} (${n.period}، المصدر: ${n.source.name})`).join('\n').slice(0, 2500);
  }

  /** Answer text without the [[...]] action markers, split into paragraphs. */
  paras(t: string): string[] {
    return t.replace(/\[\[[^\]]*\]\]/g, '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  }
  /** Buttons the answer asked for: [[/path|label]] or [[whatsapp|label]]. Only known pages are allowed. */
  actions(t: string): Action[] {
    const out: Action[] = [];
    for (const m of t.matchAll(/\[\[([^\]|]+)\|([^\]]+)\]\]/g)) {
      const target = m[1].trim(), label = m[2].trim().slice(0, 60);
      if (target === 'whatsapp') out.push({ label, wa: true });
      else if (target.startsWith('/') && ALLOWED.some((a) => a === '/' ? target === '/' : target.startsWith(a))) out.push({ label, path: target.split('#')[0] });
      if (out.length >= 3) break;
    }
    return out;
  }

  waLink(): string {
    const ar = this.lang.isArabic;
    const lines: string[] = [ar ? 'مرحبًا محمد، كنت أتكلم مع سَنَد في موقعك.' : 'Hi Muhammad, I was talking with Sanad on your site.'];
    const qs = this.messages().filter((m) => m.role === 'user').map((m) => m.content);
    if (qs.length) { lines.push(ar ? 'ما كتبته:' : 'What I wrote:'); qs.slice(-6).forEach((q) => lines.push('- ' + q.slice(0, 250))); }
    lines.push(ar ? 'أرغب في التواصل معك بخصوص مشروعي.' : 'I would like to talk about my project.');
    return `https://wa.me/${SITE_CONFIG.whatsapp}?text=${encodeURIComponent(lines.join('\n').slice(0, 1800))}`;
  }

  private scroll(): void {
    setTimeout(() => { const el = this.body?.nativeElement; if (el) el.scrollTop = el.scrollHeight; });
  }
}
