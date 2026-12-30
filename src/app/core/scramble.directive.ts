import { Directive, ElementRef, HostListener, OnDestroy, inject } from '@angular/core';

/**
 * Small surprise: hovering a number makes its digits spin like a slot counter for half a second,
 * then land back on the real value. The text itself never changes for screen readers.
 */
@Directive({ selector: '[appScramble]', standalone: true })
export class ScrambleDirective implements OnDestroy {
  private el = inject(ElementRef<HTMLElement>);
  private timer?: ReturnType<typeof setInterval>;
  private busy = false;

  @HostListener('mouseenter')
  @HostListener('focusin')
  run(): void {
    if (this.busy || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const host = this.el.nativeElement as HTMLElement;
    const target = (host.querySelector('[appCountUp]') as HTMLElement) || host;
    const final = target.textContent || '';
    if (!/\d/.test(final)) return;
    this.busy = true;
    let ticks = 0;
    this.timer = setInterval(() => {
      ticks++;
      const settle = Math.floor((ticks / 12) * final.length);   // digits lock in from the left
      target.textContent = final.split('').map((ch, i) => (/\d/.test(ch) && i >= settle ? String(Math.floor(Math.random() * 10)) : ch)).join('');
      if (ticks >= 12) { clearInterval(this.timer); target.textContent = final; this.busy = false; }
    }, 40);
  }

  ngOnDestroy(): void { if (this.timer) clearInterval(this.timer); }
}
