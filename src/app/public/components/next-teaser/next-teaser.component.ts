import { Component, Input, inject } from '@angular/core';
import { LanguageService } from '../../../core/language.service';

/**
 * The "open loop" at the end of a chapter: one question the next chapter answers,
 * so the visitor keeps scrolling to close it. Clicking jumps to that chapter.
 */
@Component({
  selector: 'app-next-teaser',
  standalone: true,
  template: `
    <div class="nt" [class.nt--light]="light" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'">
      <div class="container">
        <button type="button" class="nt-btn" (click)="go()">
          <span class="nt-k">{{ lang.isArabic ? 'بعد قليل' : 'Coming up' }} · <span dir="ltr">0{{ next }}</span> {{ lang.isArabic ? nextAr : nextEn }}</span>
          <span class="nt-q">{{ lang.isArabic ? qAr : qEn }}</span>
          <span class="nt-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12l7 7 7-7"/></svg></span>
        </button>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .nt { padding: 0 0 clamp(36px, 5vw, 64px); }
    .nt-btn { width: 100%; display: grid; grid-template-columns: 1fr auto; grid-template-rows: auto auto; column-gap: 18px; row-gap: 6px; text-align: start;
      background: none; border: 0; border-top: 1px dashed rgba(216,185,120,.3); padding: 22px 4px 0; cursor: pointer; font: inherit; color: inherit; }
    .nt-k { grid-column: 1; color: #D8B978; font-size: .8rem; font-weight: 600; letter-spacing: .04em; }
    .nt-q { grid-column: 1; color: #fff; font-family: var(--font-head); font-size: clamp(1.15rem, 2.2vw, 1.55rem); line-height: 1.45; }
    .nt-arrow { grid-column: 2; grid-row: 1 / span 2; align-self: center; width: 46px; height: 46px; border-radius: 50%; display: grid; place-items: center;
      border: 1px solid rgba(216,185,120,.45); color: #E9D08C; animation: nt-bob 2.2s ease-in-out infinite; }
    .nt-btn:hover .nt-arrow { background: rgba(216,185,120,.14); }
    .nt-btn:hover .nt-q { color: #F6E3B8; }
    @keyframes nt-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(6px); } }
    .nt--light { background: #E4DAC7; background-image: radial-gradient(rgba(20,25,37,.05) 1px, transparent 1px); background-size: 18px 18px; }
    .nt--light .nt-btn { border-top-color: rgba(20,25,37,.2); }
    .nt--light .nt-k { color: #8A6A2F; }
    .nt--light .nt-q { color: #141925; }
    .nt--light .nt-arrow { border-color: rgba(20,25,37,.35); color: #141925; }
    .nt--light .nt-btn:hover .nt-q { color: #8A6A2F; }
    @media (prefers-reduced-motion: reduce) { .nt-arrow { animation: none; } }
  `],
})
export class NextTeaserComponent {
  lang = inject(LanguageService);
  @Input() next = 2;
  @Input() nextAr = '';
  @Input() nextEn = '';
  @Input() qAr = '';
  @Input() qEn = '';
  @Input() light = false;

  go(): void {
    const el = document.querySelector<HTMLElement>(`[data-ch="${this.next}"]`);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: 'smooth' });
  }
}
