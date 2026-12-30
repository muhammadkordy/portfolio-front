import { Component, Input, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { LanguageService } from '../../../core/language.service';

export interface DeckPhoto { src: string; altAr: string; altEn: string }

/**
 * A stack of tilted photo cards inside a living frame: a turning gold/teal ring, viewfinder corners,
 * a light sweep and story-style progress bars. Cards advance on their own every few seconds
 * (paused on hover/focus), or on tap, swipe and the arrow keys. Pure CSS transforms.
 */
@Component({
  selector: 'app-photo-deck',
  standalone: true,
  template: `
    <div class="pd" tabindex="0" role="group"
         [attr.aria-label]="lang.isArabic ? 'صور محمد كردي، اضغط للصورة التالية' : 'Photos of Muhammad Kordy, press for the next photo'"
         (keydown.arrowright)="next()" (keydown.arrowleft)="next()" (keydown.enter)="next()" (keydown.space)="$event.preventDefault(); next()"
         (pointerdown)="down($event)" (pointermove)="move($event)" (pointerup)="up()" (pointercancel)="up()" (pointerleave)="up(); paused = false"
         (pointerenter)="paused = true" (focusin)="paused = true" (focusout)="paused = false">
      <div class="pd-orbit" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="pd-ring" aria-hidden="true"></div>
      <div class="pd-bars" aria-hidden="true">
        @for (p of photos; track p.src; let i = $index) {
          <span [class.done]="i < index()" [class.on]="i === index()"><b [style.animation-duration.ms]="dwell"></b></span>
        }
      </div>
      @for (p of photos; track p.src; let i = $index) {
        <figure class="pd-card" [class.pd-front]="pos(i) === 0" [class.pd-out]="leaving() === i"
                [attr.data-pos]="pos(i)" [style.z-index]="photos.length - pos(i)"
                [style.--dx]="(pos(i) === 0 ? dragX() : 0) + 'px'">
          <img [src]="p.src" width="720" height="900" loading="lazy" decoding="async" draggable="false"
               [alt]="lang.isArabic ? p.altAr : p.altEn">
          @if (pos(i) === 0) {
            <span class="pd-sweep" aria-hidden="true"></span>
            <span class="pd-corner tl"></span><span class="pd-corner tr"></span><span class="pd-corner bl"></span><span class="pd-corner br"></span>
            <figcaption class="pd-cap">
              <span class="pd-dot"></span>
              <span>{{ lang.isArabic ? 'محمد كردي · أبحاث السوق وذكاء الأعمال' : 'Muhammad Kordy · Market research & BI' }}</span>
            </figcaption>
          }
        </figure>
      }
      <div class="pd-meta">
        <span class="pd-count" dir="ltr">{{ index() + 1 }} / {{ photos.length }}</span>
        <span class="pd-hint">{{ lang.isArabic ? 'اضغط أو اسحب' : 'Tap or swipe' }}</span>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .pd { position: relative; width: 100%; max-width: 380px; aspect-ratio: 4 / 5; margin: 0 auto 46px; outline: none; touch-action: pan-y; cursor: grab; user-select: none; }
    .pd:active { cursor: grabbing; }
    .pd:focus-visible { box-shadow: 0 0 0 3px rgba(216,185,120,.5); border-radius: 22px; }
    .pd-card {
      position: absolute; inset: 0; margin: 0; border-radius: 22px; overflow: hidden;
      border: 1px solid rgba(216,185,120,.35); background: #0C1020;
      box-shadow: 0 24px 60px rgba(0,0,0,.5);
      transition: transform .55s cubic-bezier(.2,.8,.2,1), opacity .4s, filter .4s;
      transform-origin: 50% 90%;
    }
    .pd-card img { display: block; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
    .pd-card[data-pos="0"] { transform: translateX(var(--dx, 0px)) rotate(calc(var(--dx, 0px) / 18)); }
    .pd-card[data-pos="1"] { transform: translate(18px, -10px) rotate(5deg) scale(.97); filter: brightness(.7); }
    .pd-card[data-pos="2"] { transform: translate(-20px, -16px) rotate(-6deg) scale(.94); filter: brightness(.55); }
    .pd-card[data-pos="3"], .pd-card[data-pos="4"], .pd-card[data-pos="5"] { transform: translate(0, -20px) rotate(2deg) scale(.9); opacity: 0; }
    .pd-card.pd-out { transform: translate(-130%, 30px) rotate(-18deg) !important; opacity: 0; transition: transform .45s ease-in, opacity .45s; }
    :host-context([dir="rtl"]) .pd-card.pd-out { transform: translate(130%, 30px) rotate(18deg) !important; }
    .pd-card.pd-front { cursor: inherit; }
    .pd-meta { position: absolute; left: 0; right: 0; bottom: -40px; display: flex; justify-content: space-between; align-items: center; font-size: .8rem; color: var(--muted); }
    .pd-count { font-family: var(--font-mono); color: #F0D9AA; }
    @media (prefers-reduced-motion: reduce) { .pd-card { transition: none; } }
    @property --pdang { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
    .pd-ring { position: absolute; inset: -7px; border-radius: 28px; padding: 2px; z-index: 0; pointer-events: none;
      background: conic-gradient(from var(--pdang), rgba(216,185,120,0) 0deg, #E9D08C 60deg, rgba(25,227,193,.85) 140deg, rgba(216,185,120,0) 210deg, rgba(216,185,120,0) 360deg);
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
      animation: pdspin 6s linear infinite; filter: drop-shadow(0 0 10px rgba(233,208,140,.35)); }
    @keyframes pdspin { to { --pdang: 360deg; } }
    .pd-orbit { position: absolute; inset: -14%; z-index: -1; pointer-events: none; }
    .pd-orbit::before { content: ''; position: absolute; inset: 0; border-radius: 50%; border: 1px dashed rgba(216,185,120,.22); animation: pdorbit 40s linear infinite; }
    .pd-orbit i { position: absolute; width: 7px; height: 7px; border-radius: 50%; background: #E9D08C; box-shadow: 0 0 12px #E9D08C; top: 50%; left: 50%;
      offset-path: circle(50% at 50% 50%); animation: pdtravel 14s linear infinite; }
    .pd-orbit i:nth-child(2) { background: #19E3C1; box-shadow: 0 0 12px #19E3C1; animation-delay: -5s; width: 5px; height: 5px; }
    .pd-orbit i:nth-child(3) { animation-delay: -9.5s; width: 4px; height: 4px; opacity: .7; }
    @keyframes pdorbit { to { transform: rotate(360deg); } }
    @keyframes pdtravel { from { offset-distance: 0%; } to { offset-distance: 100%; } }
    .pd-bars { position: absolute; top: 14px; left: 16px; right: 16px; z-index: 50; display: flex; gap: 6px; pointer-events: none; }
    .pd-bars span { flex: 1; height: 3px; border-radius: 3px; background: rgba(255,255,255,.22); overflow: hidden; }
    .pd-bars span.done b { display: block; height: 100%; background: #F6E3B8; }
    .pd-bars span.on b { display: block; height: 100%; background: #F6E3B8; transform-origin: left; animation: pdfill linear forwards; }
    :host-context([dir="rtl"]) .pd-bars span.on b { transform-origin: right; }
    .pd:hover .pd-bars span.on b, .pd:focus-within .pd-bars span.on b { animation-play-state: paused; }
    @keyframes pdfill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    .pd-sweep { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(115deg, transparent 35%, rgba(255,246,221,.22) 48%, transparent 60%);
      transform: translateX(-120%); animation: pdsweep 4.2s ease-in-out 1s infinite; }
    @keyframes pdsweep { 0%, 55% { transform: translateX(-120%); } 85%, 100% { transform: translateX(120%); } }
    .pd-corner { position: absolute; width: 26px; height: 26px; border-color: #E9D08C; border-style: solid; border-width: 0; opacity: 0; animation: pdcorner .7s ease .25s forwards; pointer-events: none; }
    .pd-corner.tl { top: 30px; left: 14px; border-top-width: 2px; border-left-width: 2px; border-top-left-radius: 6px; }
    .pd-corner.tr { top: 30px; right: 14px; border-top-width: 2px; border-right-width: 2px; border-top-right-radius: 6px; }
    .pd-corner.bl { bottom: 62px; left: 14px; border-bottom-width: 2px; border-left-width: 2px; border-bottom-left-radius: 6px; }
    .pd-corner.br { bottom: 62px; right: 14px; border-bottom-width: 2px; border-right-width: 2px; border-bottom-right-radius: 6px; }
    @keyframes pdcorner { from { opacity: 0; transform: scale(1.5); } to { opacity: .9; transform: none; } }
    .pd-cap { position: absolute; left: 12px; right: 12px; bottom: 12px; display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 14px;
      background: rgba(7,10,18,.62); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border: 1px solid rgba(216,185,120,.25);
      color: #F4EEDF; font-size: .82rem; font-weight: 600; transform: translateY(12px); opacity: 0; animation: pdcap .6s ease .35s forwards; }
    .pd-dot { width: 8px; height: 8px; border-radius: 50%; background: #2ED18B; box-shadow: 0 0 0 0 rgba(46,209,139,.6); animation: pdpulse 2s infinite; flex: none; }
    @keyframes pdpulse { 70% { box-shadow: 0 0 0 9px rgba(46,209,139,0); } 100% { box-shadow: 0 0 0 0 rgba(46,209,139,0); } }
    @keyframes pdcap { to { transform: none; opacity: 1; } }
    .pd-card { z-index: 1; }
    @media (prefers-reduced-motion: reduce) { .pd-ring, .pd-orbit::before, .pd-orbit i, .pd-sweep { animation: none; } }

  `],
})
export class PhotoDeckComponent implements OnInit, OnDestroy {
  lang = inject(LanguageService);
  @Input() photos: DeckPhoto[] = [];
  readonly dwell = 5000;
  paused = false;
  private timer?: ReturnType<typeof setInterval>;
  private elapsed = 0;

  ngOnInit(): void {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    // advance on our own; the progress bar runs on the same clock and pauses with it
    this.timer = setInterval(() => {
      if (this.paused || this.startX !== null) return;
      this.elapsed += 250;
      if (this.elapsed >= this.dwell) this.next();
    }, 250);
  }
  ngOnDestroy(): void { if (this.timer) clearInterval(this.timer); }

  index = signal(0);
  leaving = signal<number | null>(null);
  dragX = signal(0);
  private startX: number | null = null;
  private moved = false;

  pos(i: number): number {
    const n = this.photos.length;
    return (i - this.index() + n) % n;
  }

  next(): void {
    if (this.leaving() !== null) return;
    const out = this.index();
    this.elapsed = 0;
    this.leaving.set(out);
    setTimeout(() => {
      this.index.set((out + 1) % this.photos.length);
      this.leaving.set(null);
      this.dragX.set(0);
    }, 380);
  }

  down(e: PointerEvent): void {
    this.startX = e.clientX;
    this.moved = false;
  }

  move(e: PointerEvent): void {
    if (this.startX === null) return;
    const dx = e.clientX - this.startX;
    if (Math.abs(dx) > 4) this.moved = true;
    this.dragX.set(dx);
  }

  up(): void {
    if (this.startX === null) return;
    const dx = this.dragX();
    this.startX = null;
    if (!this.moved || Math.abs(dx) > 80) {
      this.next();
    } else {
      this.dragX.set(0);
    }
  }
}
