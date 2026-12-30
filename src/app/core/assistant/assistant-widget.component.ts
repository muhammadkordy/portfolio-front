import { Component, ElementRef, Input, ViewChild, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LanguageService } from '../language.service';
import { environment } from '../../../environments/environment';

interface ChatMsg { role: 'user' | 'assistant'; content: string }

/**
 * "Bawsala | بوصلة"، the site assistant. Answers only from the site's own content (server side,
 * Gemini free tier). Without an API key, or if the free quota runs out, it falls back to
 * WhatsApp and the contact form instead of failing silently.
 */
@Component({
  selector: 'app-assistant-widget',
  standalone: true,
  template: `
    <button type="button" class="aw-fab" [class.lift]="lifted" [class.open]="open()" (click)="toggle()"
            [attr.aria-expanded]="open()" [attr.aria-label]="lang.isArabic ? 'افتح بوصلة، المساعد الذكي' : 'Open Bawsala, the site assistant'">
      @if (!open()) {
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="9"></circle><path d="M15.5 8.5l-2 5-5 2 2-5z"></path>
        </svg>
        <span class="aw-tip">{{ lang.isArabic ? 'اسأل بوصلة' : 'Ask Bawsala' }}</span>
      } @else {
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>
      }
    </button>

    @if (open()) {
      <section class="aw-panel" [class.lift]="lifted" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'" role="dialog"
               [attr.aria-label]="lang.isArabic ? 'بوصلة، المساعد الذكي' : 'Bawsala assistant'">
        <header class="aw-head">
          <span class="aw-logo" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"></circle><path d="M15.5 8.5l-2 5-5 2 2-5z"></path></svg>
          </span>
          <div>
            <strong>{{ lang.isArabic ? 'بوصلة' : 'Bawsala' }}</strong>
            <span>{{ lang.isArabic ? 'مساعد محمد كردي الذكي' : "Muhammad Kordy's assistant" }}</span>
          </div>
        </header>

        <div class="aw-body" #body aria-live="polite">
          <div class="aw-msg assistant">
            {{ lang.isArabic
              ? 'أهلًا بك. أنا بوصلة، أجيبك عن خدمات محمد وأعماله، وأساعدك تعرف إن كان مشروعك يحتاج دراسة سوق أو جدوى. بماذا أبدأ؟'
              : "Hi. I'm Bawsala. I can tell you about Muhammad's services and work, and help you see whether your project needs a market or feasibility study. Where should we start?" }}
          </div>

          @for (m of messages(); track $index) {
            <div class="aw-msg" [class.user]="m.role === 'user'" [class.assistant]="m.role === 'assistant'">{{ m.content }}</div>
          }

          @if (loading()) {
            <div class="aw-msg assistant aw-typing" aria-label="typing"><i></i><i></i><i></i></div>
          }

          @if (offline()) {
            <div class="aw-offline">
              <p>{{ lang.isArabic ? 'بوصلة غير متاح الآن. يمكنك التواصل مع محمد مباشرة:' : 'Bawsala is not available right now. You can reach Muhammad directly:' }}</p>
              <a class="btn btn--solid-gold aw-small" [href]="waLink()" target="_blank" rel="noopener">{{ lang.isArabic ? 'واتساب' : 'WhatsApp' }}</a>
              <a class="btn btn--ghost-gold aw-small" href="/#contact" (click)="open.set(false)">{{ lang.isArabic ? 'نموذج التواصل' : 'Contact form' }}</a>
            </div>
          }

          @if (!messages().length && !offline()) {
            <div class="aw-chips">
              @for (q of starters(); track q) {
                <button type="button" (click)="ask(q)">{{ q }}</button>
              }
            </div>
          }
        </div>

        <form class="aw-form" (submit)="submit($event, input)">
          <input #input type="text" maxlength="600" [placeholder]="lang.isArabic ? 'اكتب سؤالك…' : 'Type your question…'"
                 [disabled]="loading()" [attr.aria-label]="lang.isArabic ? 'سؤالك' : 'Your question'" autocomplete="off">
          <button type="submit" [disabled]="loading()" [attr.aria-label]="lang.isArabic ? 'إرسال' : 'Send'">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"></path></svg>
          </button>
        </form>
        <p class="aw-foot">{{ lang.isArabic ? 'يجيب من محتوى الموقع فقط، وقد يخطئ. لا تشارك بيانات حساسة.' : 'Answers from this site only and can make mistakes. Do not share sensitive data.' }}</p>
      </section>
    }
  `,
  styles: [`
    :host { --aw-left: 24px; }
    .aw-fab {
      position: fixed; left: var(--aw-left); bottom: 94px; z-index: 56; width: 50px; height: 50px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center; cursor: pointer; color: #0A0F1A;
      background: linear-gradient(135deg, #F0D9AA, #C9A464); border: 1px solid #D8B978;
      box-shadow: 0 8px 24px rgba(0,0,0,.45), 0 0 0 4px rgba(216,185,120,.12); transition: transform .2s, bottom .3s;
    }
    .aw-fab:hover { transform: translateY(-2px); }
    .aw-fab.lift { bottom: 167px; }
    @media (max-width: 768px) {
      .aw-fab { width: 42px; height: 42px; bottom: 72px; --aw-left: 14px; }
      .aw-fab.lift { bottom: 140px; }
    }
    .aw-tip {
      position: absolute; left: 60px; white-space: nowrap; padding: 6px 10px; border-radius: 8px; font-size: .78rem; font-weight: 600;
      background: rgba(8,10,20,.92); color: #F0D9AA; border: 1px solid rgba(216,185,120,.3); opacity: 0; pointer-events: none; transition: opacity .2s;
    }
    .aw-fab:hover .aw-tip { opacity: 1; }
    .aw-panel {
      position: fixed; left: var(--aw-left); bottom: 156px; z-index: 57; width: min(380px, calc(100vw - 32px)); height: min(560px, calc(100vh - 190px));
      display: flex; flex-direction: column; border-radius: 18px; overflow: hidden;
      background: rgba(10,13,26,.97); border: 1px solid rgba(216,185,120,.28); box-shadow: 0 24px 60px rgba(0,0,0,.6);
      backdrop-filter: blur(18px); animation: aw-in .22s ease-out;
    }
    .aw-panel.lift { bottom: 229px; height: min(520px, calc(100vh - 260px)); }
    @keyframes aw-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
    .aw-head { display: flex; align-items: center; gap: 10px; padding: 14px 16px; border-bottom: 1px solid rgba(255,255,255,.08); }
    .aw-head div { display: flex; flex-direction: column; }
    .aw-head strong { color: #fff; font-size: .98rem; }
    .aw-head span { color: var(--muted); font-size: .76rem; }
    .aw-logo { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; color: #0A0F1A; background: linear-gradient(135deg, #F0D9AA, #C9A464); }
    .aw-body { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
    .aw-msg { max-width: 88%; padding: 10px 13px; border-radius: 14px; font-size: .9rem; line-height: 1.7; white-space: pre-wrap; word-break: break-word; }
    .aw-msg.assistant { align-self: flex-start; background: rgba(255,255,255,.05); color: #E8E4DA; border-start-start-radius: 4px; }
    .aw-msg.user { align-self: flex-end; background: rgba(216,185,120,.16); color: #fff; border-start-end-radius: 4px; }
    .aw-typing { display: flex; gap: 4px; }
    .aw-typing i { width: 6px; height: 6px; border-radius: 50%; background: #D8B978; animation: aw-dot 1s infinite; }
    .aw-typing i:nth-child(2) { animation-delay: .15s; } .aw-typing i:nth-child(3) { animation-delay: .3s; }
    @keyframes aw-dot { 0%, 100% { opacity: .3; } 50% { opacity: 1; } }
    .aw-chips { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; }
    .aw-chips button {
      text-align: start; padding: 9px 12px; border-radius: 10px; cursor: pointer; font: inherit; font-size: .85rem;
      color: #F0D9AA; background: transparent; border: 1px solid rgba(216,185,120,.3);
    }
    .aw-chips button:hover { background: rgba(216,185,120,.1); }
    .aw-offline { padding: 12px; border-radius: 12px; border: 1px dashed rgba(216,185,120,.35); }
    .aw-offline p { margin: 0 0 10px; color: var(--ink-soft); font-size: .86rem; }
    .aw-small { padding: 8px 14px !important; font-size: .82rem !important; margin-inline-end: 6px; }
    .aw-form { display: flex; gap: 8px; padding: 10px 12px; border-top: 1px solid rgba(255,255,255,.08); }
    .aw-form input {
      flex: 1; min-width: 0; height: 42px; padding: 0 12px; border-radius: 10px; font: inherit; font-size: .9rem; color: #fff;
      background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.12);
    }
    .aw-form input:focus { outline: none; border-color: #D8B978; }
    .aw-form button { width: 42px; height: 42px; border-radius: 10px; border: 0; cursor: pointer; color: #0A0F1A; background: linear-gradient(135deg, #F0D9AA, #C9A464); }
    [dir=rtl] .aw-form button svg { transform: scaleX(-1); }
    .aw-form button:disabled, .aw-form input:disabled { opacity: .5; cursor: default; }
    .aw-foot { margin: 0; padding: 0 14px 10px; font-size: .7rem; color: var(--muted); }
    @media (max-width: 768px) {
      .aw-fab { bottom: 222px; } .aw-fab.lift { bottom: 222px; }
      .aw-panel, .aw-panel.lift { left: 16px; bottom: 284px; height: min(480px, calc(100vh - 310px)); }
    }
  `],
})
export class AssistantWidgetComponent {
  lang = inject(LanguageService);
  private http = inject(HttpClient);

  /** True while the sticky CTA bar is visible, so the button sits above it like the WhatsApp button. */
  @Input() lifted = false;
  @ViewChild('body') body?: ElementRef<HTMLElement>;

  open = signal(false);
  loading = signal(false);
  offline = signal(false);
  messages = signal<ChatMsg[]>([]);

  starters(): string[] {
    return this.lang.isArabic
      ? ['ما الخدمات التي يقدمها محمد؟', 'كم تكلفة دراسة الجدوى؟', 'عندي مشروع في السعودية، من أين أبدأ؟', 'أرني نموذجًا من أعماله']
      : ['What services does Muhammad offer?', 'How much does a feasibility study cost?', 'I have a project in Saudi Arabia. Where do I start?', 'Show me a sample of his work'];
  }

  toggle() {
    this.open.update(v => !v);
  }

  submit(e: Event, input: HTMLInputElement) {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    input.value = '';
    this.ask(q);
  }

  ask(q: string) {
    if (this.loading()) return;
    this.messages.update(m => [...m, { role: 'user', content: q }]);
    this.loading.set(true);
    this.scroll();
    const history = this.messages().slice(-12);
    this.http.post<{ ok: boolean; reply?: string; reason?: string }>(`${environment.apiUrl}/assistant/chat`, {
      lang: this.lang.isArabic ? 'ar' : 'en',
      messages: history,
    }).subscribe({
      next: r => {
        this.loading.set(false);
        if (r.ok && r.reply) {
          this.messages.update(m => [...m, { role: 'assistant', content: r.reply! }]);
        } else {
          this.offline.set(true);
        }
        this.scroll();
      },
      error: err => {
        this.loading.set(false);
        if (err?.status === 429) {
          this.messages.update(m => [...m, { role: 'assistant', content: this.lang.isArabic
            ? 'وصلت لحد الأسئلة في الدقيقة. انتظر قليلًا ثم اسأل مرة أخرى.'
            : 'You have reached the question limit for this minute. Please wait a moment and ask again.' }]);
        } else {
          this.offline.set(true);
        }
        this.scroll();
      },
    });
  }

  waLink(): string {
    const t = this.lang.isArabic ? 'السلام عليكم محمد، عندي سؤال عن خدماتك.' : 'Hello Muhammad, I have a question about your services.';
    return `https://wa.me/201000969003?text=${encodeURIComponent(t)}`;
  }

  private scroll() {
    setTimeout(() => {
      const el = this.body?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }
}
