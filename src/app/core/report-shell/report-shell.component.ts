import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterOutlet } from '@angular/router';
import { LanguageService } from '../language.service';

/**
 * One frame for every report and dashboard, so they read as one body of work:
 * the same MK brand bar on top, the same sample notice, the same footer and call to action,
 * and shared base styles (background, headings, accent, back links) applied on top of each page.
 * Used as the parent route of /report/* and /dashboard/*.
 */
@Component({
  selector: 'app-report-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="mk-shell" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'" [class.mk-ar]="lang.isArabic">
      <div class="mk-brandbar">
        <a class="mk-brand" routerLink="/" fragment="reports" [attr.aria-label]="lang.isArabic ? 'العودة إلى الأعمال' : 'Back to selected work'">
          <svg class="mk-mark" viewBox="8 12 72 40" aria-hidden="true">
            <defs>
              <linearGradient id="mkShellGold" x1="0" y1="0" x2="80" y2="64" gradientUnits="userSpaceOnUse">
                <stop offset="0" stop-color="#E7CF9E" /><stop offset="1" stop-color="#B8945A" />
              </linearGradient>
            </defs>
            <path fill="url(#mkShellGold)" d="M 12 48 V 24 L 20 16 L 28 24 L 36 16 L 44 24 V 48 L 36 40 V 28 L 28 36 L 20 28 V 40 Z" />
            <path fill="url(#mkShellGold)" d="M 50 48 V 16 H 58 V 28 L 68 18 H 76 L 64 30 L 76 48 H 68 L 58 34 V 48 Z" />
          </svg>
          <span class="mk-brand-text">
            <span class="mk-brand-name">{{ lang.isArabic ? 'محمد كردي' : 'Muhammad Kordy' }}</span>
            <span class="mk-brand-role">{{ lang.isArabic ? 'أبحاث السوق وذكاء الأعمال' : 'Market Research & Business Intelligence' }}</span>
          </span>
        </a>

        <span class="mk-kind">{{ kindLabel() }}</span>

        <div class="mk-actions">
          <a class="mk-link" routerLink="/" fragment="reports">{{ lang.isArabic ? 'كل الأعمال' : 'All work' }}</a>
          <button type="button" class="mk-lang" (click)="lang.toggleLanguage()" [attr.aria-label]="lang.isArabic ? 'English' : 'العربية'">
            {{ lang.isArabic ? 'EN' : 'ع' }}
          </button>
          <a class="mk-cta" routerLink="/" fragment="contact">{{ lang.isArabic ? 'احجز مكالمة' : 'Book a call' }}</a>
        </div>
      </div>

      <p class="mk-notice">
        {{ lang.isArabic
          ? 'نموذج من أعمالي: أسماء العملاء مخفية، والأرقام معدّلة أو توضيحية حفاظًا على سرية البيانات.'
          : 'Portfolio sample: client names are withheld and figures are modified or illustrative to protect confidential data.' }}
      </p>

      <router-outlet />

      <footer class="mk-foot">
        <div class="mk-foot-inner">
          <div class="mk-foot-who">
            <strong>{{ lang.isArabic ? 'إعداد: محمد كردي' : 'Prepared by Muhammad Kordy' }}</strong>
            <span>{{ lang.isArabic ? 'رئيس قسم أبحاث السوق وذكاء الأعمال' : 'Head of Market Research & Business Intelligence' }}</span>
          </div>
          <div class="mk-foot-ask">
            <span>{{ lang.isArabic ? 'محتاج تقرير أو داشبورد زي ده لشغلك؟' : 'Need a report or dashboard like this for your business?' }}</span>
            <a class="mk-cta" routerLink="/" fragment="contact">{{ lang.isArabic ? 'كلّمني' : 'Get in touch' }}</a>
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .mk-shell { background: #07090F; min-height: 100vh; }

    /* ---- Brand bar (same on every report and dashboard) ---- */
    .mk-brandbar {
      display: flex; align-items: center; gap: 18px;
      padding: 14px clamp(16px, 4vw, 48px);
      background: #07090F;
      border-bottom: 1px solid rgba(216, 185, 120, 0.18);
      position: relative; z-index: 300;
    }
    .mk-brand { display: inline-flex; align-items: center; gap: 12px; text-decoration: none; color: #fff; }
    .mk-mark { width: 40px; height: 22px; flex: none; }
    .mk-brand-text { display: flex; flex-direction: column; line-height: 1.15; }
    .mk-brand-name { font-family: var(--font-head); font-size: 0.98rem; letter-spacing: 0.02em; }
    .mk-brand-role { font-size: 0.7rem; color: rgba(255, 255, 255, 0.55); letter-spacing: 0.06em; }
    .mk-kind {
      font-family: var(--font-mono); font-size: 0.66rem; letter-spacing: 0.18em; text-transform: uppercase;
      color: var(--gold); padding: 4px 10px; border: 1px solid rgba(216, 185, 120, 0.35); border-radius: 99px;
    }
    .mk-actions { margin-inline-start: auto; display: flex; align-items: center; gap: 12px; }
    .mk-link { color: rgba(255, 255, 255, 0.75); font-size: 0.82rem; text-decoration: none; }
    .mk-link:hover { color: #fff; }
    .mk-lang {
      width: 34px; height: 34px; border-radius: 50%; cursor: pointer; font: inherit; font-size: 0.8rem;
      color: #fff; background: transparent; border: 1px solid rgba(255, 255, 255, 0.18);
    }
    .mk-lang:hover { border-color: var(--gold); }
    .mk-cta {
      display: inline-flex; align-items: center; padding: 8px 16px; border-radius: 99px;
      background: var(--gold); color: #0b0f1c; font-size: 0.8rem; font-weight: 700; text-decoration: none; white-space: nowrap;
    }
    .mk-cta:hover { filter: brightness(1.08); }
    .mk-notice {
      margin: 0; padding: 8px clamp(16px, 4vw, 48px);
      font-size: 0.76rem; color: rgba(255, 255, 255, 0.6);
      background: rgba(216, 185, 120, 0.06); border-bottom: 1px solid rgba(216, 185, 120, 0.12);
    }

    /* ---- Footer ---- */
    .mk-foot { border-top: 1px solid rgba(216, 185, 120, 0.18); background: #07090F; }
    .mk-foot-inner {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 18px;
      padding: 28px clamp(16px, 4vw, 48px);
    }
    .mk-foot-who { display: flex; flex-direction: column; gap: 4px; color: #fff; }
    .mk-foot-who strong { font-family: var(--font-head); font-weight: 500; }
    .mk-foot-who span, .mk-foot-ask span { font-size: 0.82rem; color: rgba(255, 255, 255, 0.6); }
    .mk-foot-ask { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }

    /* ---- Shared base applied to every report and dashboard inside the frame ---- */
    .mk-shell > router-outlet + * { display: block; background-color: #07090F !important; }
    .mk-shell .back-link, .mk-shell .back-btn { display: none !important; }
    .mk-shell h1, .mk-shell h2 { font-family: var(--font-head) !important; color: #fff; }
    .mk-shell h1 { letter-spacing: -0.01em; }
    .mk-shell .report-header, .mk-shell .dashboard-header { border-bottom: 1px solid rgba(216, 185, 120, 0.16) !important; }
    .mk-shell .toc-link:hover, .mk-shell .toc-link.active, .mk-shell .toc-nav a.active { color: var(--gold) !important; }
    .mk-shell .toc-link.active { border-color: var(--gold) !important; }
    .mk-shell ::selection { background: rgba(216, 185, 120, 0.35); }

    /* One accent (gold) for page chrome: tags, summary cards and their titles/icons */
    .mk-shell .report-tag {
      background: rgba(216, 185, 120, 0.1) !important; color: var(--gold) !important;
      border: 1px solid rgba(216, 185, 120, 0.35) !important;
    }
    .mk-shell .executive-summary {
      background: rgba(216, 185, 120, 0.05) !important;
      border: 1px solid rgba(216, 185, 120, 0.2) !important;
      border-inline-start: 4px solid var(--gold) !important;
    }
    .mk-shell .summary-title, .mk-shell .executive-summary h3 { color: var(--gold) !important; }
    .mk-shell .summary-icon { background: rgba(216, 185, 120, 0.1) !important; color: var(--gold) !important; }
    .mk-shell .summary-icon svg { stroke: var(--gold) !important; }

    @media (max-width: 720px) {
      .mk-brand-role, .mk-link { display: none; }
      .mk-brandbar { gap: 10px; }
      .mk-kind { display: none; }
      .mk-cta { padding: 7px 12px; }
    }
  `],
})
export class ReportShellComponent {
  lang = inject(LanguageService);
  private route = inject(ActivatedRoute);

  kindLabel(): string {
    const kind = this.route.snapshot.routeConfig?.path;
    if (kind === 'dashboard') return this.lang.isArabic ? 'داشبورد' : 'Dashboard';
    return this.lang.isArabic ? 'تقرير' : 'Report';
  }
}
