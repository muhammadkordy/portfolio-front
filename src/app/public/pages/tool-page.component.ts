import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { LanguageService } from '../../core/language.service';
import { FeasibilityCalcComponent } from '../components/feasibility-calc/feasibility-calc.component';
import { MarketPulseComponent } from '../components/market-pulse/market-pulse.component';

/**
 * Standalone pages for the tools that used to sit on the home page:
 *  /feasibility  , the quick feasibility calculator
 *  /market-pulse , the weekly Saudi market pulse podcast
 * Keeping them off the home page keeps the story short; each tool links back to booking.
 */
@Component({
  selector: 'app-tool-page',
  standalone: true,
  imports: [RouterLink, FeasibilityCalcComponent, MarketPulseComponent],
  template: `
    <div class="tp" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'">
      <div class="container tp-top">
        <a routerLink="/" class="tp-back">{{ lang.isArabic ? '→ العودة للصفحة الرئيسية' : '← Back to the home page' }}</a>
      </div>
      @if (tool === 'feasibility') {
        <app-feasibility-calc (requestStudy)="toContact()"></app-feasibility-calc>
      } @else {
        <app-market-pulse></app-market-pulse>
      }
    </div>
  `,
  styles: [`
    .tp { padding-top: 110px; min-height: 80vh; }
    .tp-top { padding-bottom: 0; }
    .tp-back { color: #D8B978; text-decoration: none; font-size: .92rem; }
    .tp-back:hover { text-decoration: underline; }
  `],
})
export class ToolPageComponent implements OnInit {
  lang = inject(LanguageService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private title = inject(Title);
  tool: 'feasibility' | 'market-pulse' = 'feasibility';

  ngOnInit(): void {
    this.tool = (this.route.snapshot.data['tool'] as 'feasibility' | 'market-pulse') || 'feasibility';
    this.title.setTitle(this.tool === 'feasibility'
      ? (this.lang.isArabic ? 'حاسبة الجدوى السريعة · محمد كردي' : 'Quick feasibility calculator · Muhammad Kordy')
      : (this.lang.isArabic ? 'نبض السوق السعودي · محمد كردي' : 'Saudi Market Pulse · Muhammad Kordy'));
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
  }

  toContact(): void { this.router.navigate(['/'], { fragment: 'contact' }); }
}
