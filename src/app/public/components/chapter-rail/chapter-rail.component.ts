import { Component, Input, NgZone, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { LanguageService } from '../../../core/language.service';

export interface Chapter { n: number; ar: string; en: string }

export const CHAPTERS: Chapter[] = [
  { n: 1, ar: 'التحدي', en: 'The challenge' },
  { n: 2, ar: 'كيف أعمل', en: 'How I work' },
  { n: 3, ar: 'أعمالي', en: 'My work' },
  { n: 4, ar: 'التكلفة', en: 'Cost' },
  { n: 5, ar: 'تواصل', en: 'Contact' },
];

/**
 * The page reads as a story in five chapters. This rail shows which chapter the visitor
 * is in and how far through the story they are, and jumps to any chapter on click.
 * Chapters are the elements on the page marked with data-ch="1..5".
 * Desktop: a slim vertical rail on the reading-end side. Phones: a small pill under the nav.
 */
@Component({
  selector: 'app-chapter-rail',
  standalone: true,
  template: `
    <nav class="cr" [class.show]="active() > 0" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'" [attr.aria-label]="lang.isArabic ? 'فصول الصفحة' : 'Page chapters'">
      <ol>
        @for (c of chapters; track c.n) {
          <li [class.on]="active() === c.n" [class.done]="active() > c.n">
            <button type="button" (click)="go(c.n)">
              <span class="cr-n" dir="ltr">0{{ c.n }}</span>
              <span class="cr-t">{{ lang.isArabic ? c.ar : c.en }}</span>
              <span class="cr-bar"><i [style.transform]="'scaleY(' + fill(c.n) + ')'"></i></span>
            </button>
          </li>
        }
      </ol>
    </nav>
    <div class="cr-pill" [class.show]="active() > 0" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'" aria-hidden="true">
      <span class="cr-pn" dir="ltr">0{{ active() }} / 05</span>
      <b>{{ title() }}</b>
      <i [style.width.%]="overall() * 100"></i>
    </div>
  `,
  styles: [`
    .cr { position: fixed; top: 50%; inset-inline-end: 18px; z-index: 900; transform: translateY(-50%) translateX(var(--off, -20px)); opacity: 0; pointer-events: none;
          transition: opacity .4s ease, transform .4s ease; }
    [dir=rtl].cr { --off: 20px; }
    .cr.show { opacity: 1; transform: translateY(-50%); pointer-events: auto; }
    .cr ol { list-style: none; margin: 0; padding: 10px 8px; display: flex; flex-direction: column; gap: 4px; border-radius: 16px;
             background: rgba(8,11,19,.55); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border: 1px solid rgba(216,185,120,.16); }
    .cr button { position: relative; display: flex; align-items: center; gap: 10px; background: none; border: 0; padding: 6px 8px; cursor: pointer; color: rgba(214,226,240,.45); font: inherit; }
    .cr button { padding-inline-start: 14px; }
    .cr-n { font-family: 'mkNum', var(--font-mono); font-size: .9rem; font-weight: 700; width: 22px; line-height: 1; transition: color .25s; }
    .cr li.on .cr-n { color: #E9D08C; }
    .cr-t { font-size: .8rem; white-space: nowrap; transition: color .25s, transform .25s; }
    .cr li.on .cr-t { color: #E9D08C; font-weight: 700; transform: translateX(var(--nudge, -3px)); }
    [dir=rtl].cr { --nudge: 3px; }
    .cr-bar { position: absolute; inset-inline-start: 0; top: 4px; bottom: 4px; width: 2px; border-radius: 2px; background: rgba(255,255,255,.08); overflow: hidden; }
    .cr-bar i { position: absolute; inset: 0; background: linear-gradient(#E9D08C, #19E3C1); transform-origin: top; transform: scaleY(0); transition: transform .2s linear; }
    .cr li.on button, .cr li.done button { color: #F6E3B8; }
    .cr button:hover { color: #fff; }

    .cr-pill { display: none; }
    @media (max-width: 1100px) {
      .cr { display: none; }
      .cr-pill { display: flex; position: fixed; z-index: 900; top: 98px; left: 50%; transform: translate(-50%, -8px); opacity: 0; pointer-events: none;
                 align-items: center; gap: 8px; padding: 6px 14px 8px; border-radius: 999px; overflow: hidden;
                 background: rgba(8,11,19,.78); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border: 1px solid rgba(216,185,120,.25);
                 color: rgba(214,226,240,.7); font-size: .74rem; transition: opacity .35s, transform .35s; }
      .cr-pill.show { opacity: 1; transform: translate(-50%, 0); }
      .cr-pill .cr-pn { font-family: 'mkNum', var(--font-mono); font-size: .82rem; font-weight: 700; }
      .cr-pill b { color: #F6E3B8; font-weight: 600; }
      .cr-pill i { position: absolute; bottom: 0; inset-inline-start: 0; height: 2px; background: linear-gradient(90deg, #E9D08C, #19E3C1); }
    }
    @media (prefers-reduced-motion: reduce) { .cr, .cr-pill, .cr-t { transition: none; } }
  `],
})
export class ChapterRailComponent implements OnInit, OnDestroy {
  lang = inject(LanguageService);
  private zone = inject(NgZone);
  @Input() chapters: Chapter[] = CHAPTERS;

  active = signal(0);
  private progress = signal<Record<number, number>>({});
  private raf = 0;
  private readonly onScroll = () => { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.measure(); }); };

  ngOnInit(): void {
    if (typeof window === 'undefined') return;
    this.zone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.onScroll, { passive: true });
      window.addEventListener('resize', this.onScroll, { passive: true });
    });
    setTimeout(() => this.measure(), 300);
  }

  private measure(): void {
    const mid = window.innerHeight * 0.45;
    let act = 0; const prog: Record<number, number> = {};
    for (const c of this.chapters) {
      const els = Array.from(document.querySelectorAll<HTMLElement>(`[data-ch="${c.n}"]`));
      if (!els.length) continue;
      const top = Math.min(...els.map((e) => e.getBoundingClientRect().top));
      const bottom = Math.max(...els.map((e) => e.getBoundingClientRect().bottom));
      const p = Math.min(1, Math.max(0, (mid - top) / Math.max(1, bottom - top)));
      prog[c.n] = p;
      if (top <= mid && bottom > mid) act = c.n;
    }
    this.zone.run(() => { this.active.set(act); this.progress.set(prog); });
  }

  fill(n: number): number { return this.progress()[n] ?? 0; }
  overall(): number {
    const a = this.active(); if (!a) return 0;
    return (a - 1 + (this.progress()[a] ?? 0)) / this.chapters.length;
  }
  title(): string {
    const c = this.chapters.find((x) => x.n === this.active());
    return c ? (this.lang.isArabic ? c.ar : c.en) : '';
  }
  go(n: number): void {
    const el = document.querySelector<HTMLElement>(`[data-ch="${n}"]`);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: 'smooth' });
  }

  ngOnDestroy(): void {
    if (typeof window === 'undefined') return;
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
    if (this.raf) cancelAnimationFrame(this.raf);
  }
}
