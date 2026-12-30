import { Component, HostListener, OnInit, inject, signal } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { LanguageService } from '../../core/language.service';
import { DECKS, Deck, Slide } from './decks';
import { SITE_CONFIG } from '../../core/site-config';

/** Consulting-style deck viewer: action titles, real charts, matrices and roadmaps. */
@Component({
  selector: 'app-presentation-viewer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './presentation-viewer.html',
  styleUrl: './presentation-viewer.css',
})
export class PresentationViewerComponent implements OnInit {
  route = inject(ActivatedRoute);
  location = inject(Location);
  lang = inject(LanguageService);
  private titleService = inject(Title);
  private meta = inject(Meta);
  readonly bookingUrl = SITE_CONFIG.bookingUrl;

  deck: Deck | null = null;
  idx = signal(0);
  dir = signal<1 | -1>(1);
  private touchX: number | null = null;

  ngOnInit(): void {
    this.route.paramMap.subscribe((p) => {
      this.deck = DECKS[p.get('id') || ''] || null;
      this.idx.set(0);
      if (this.deck) {
        this.titleService.setTitle(`${this.deck.title.en} · Muhammad Kordy`);
        this.meta.updateTag({ name: 'description', content: `${this.deck.title.en}: a sample consulting deck by Muhammad Kordy.` });
      } else {
        this.titleService.setTitle('Presentation not found');
      }
    });
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
  }

  get slides(): Slide[] { return this.deck ? (this.lang.isArabic ? this.deck.ar : this.deck.en) : []; }
  get slide(): Slide | null { return this.slides[this.idx()] ?? null; }
  get deckTitle(): string { return this.deck ? (this.lang.isArabic ? this.deck.title.ar : this.deck.title.en) : ''; }
  get sections(): string[] { return [...new Set(this.slides.map((s) => s.section).filter((s): s is string => !!s))]; }

  go(i: number): void {
    if (i < 0 || i >= this.slides.length || i === this.idx()) return;
    this.dir.set(i > this.idx() ? 1 : -1);
    this.idx.set(i);
  }
  next(): void { this.go(this.idx() + 1); }
  prev(): void { this.go(this.idx() - 1); }
  back(): void { this.location.back(); }

  maxBar(s: Slide): number { return Math.max(...(s.bars || []).map((b) => b.value), 1); }

  touchStart(e: TouchEvent): void { this.touchX = e.touches[0].clientX; }
  touchEnd(e: TouchEvent): void {
    if (this.touchX === null) return;
    const dx = e.changedTouches[0].clientX - this.touchX; this.touchX = null;
    if (Math.abs(dx) < 50) return;
    const forward = this.lang.isArabic ? dx > 0 : dx < 0;
    forward ? this.next() : this.prev();
  }

  @HostListener('window:keydown', ['$event'])
  key(e: KeyboardEvent): void {
    const fwd = this.lang.isArabic ? 'ArrowLeft' : 'ArrowRight';
    const bwd = this.lang.isArabic ? 'ArrowRight' : 'ArrowLeft';
    if (e.key === fwd || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); this.next(); }
    else if (e.key === bwd || e.key === 'PageUp') { e.preventDefault(); this.prev(); }
    else if (e.key === 'Escape') this.back();
  }
}
