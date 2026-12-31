import { AssistantWidgetComponent } from '../core/assistant/assistant-widget.component';
import { SERVICES } from '../core/services-data';
import { INSIGHTS } from '../core/insights';
import { SITE_CONFIG } from '../core/site-config';
import { Component, signal, HostListener, inject, PLATFORM_ID } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { LoaderComponent } from '../core/loader.component';
import { LanguageService } from '../core/language.service';
import { TranslatePipe } from '../core/translate.pipe';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-public-layout',
  imports: [AssistantWidgetComponent, RouterOutlet, RouterLink, LoaderComponent, TranslatePipe],
  template: `
    <app-loader />

    <!-- Scroll progress -->
    <div class="scroll-progress" [style.transform]="'scaleX(' + progress() + ')'"></div>



    <!-- Global Navbar (Only on public layout) -->
    <nav class="global-navbar" [dir]="langService.isArabic ? 'rtl' : 'ltr'">
      <div class="nav-content" [class.nav-scrolled]="scrolled()">
        <!-- Brand Logo -->
        <a routerLink="/" class="nav-logo" aria-label="Home">
          <svg viewBox="0 0 80 64" fill="none" xmlns="http://www.w3.org/2000/svg" class="nav-logo-svg" style="height: 32px; filter: drop-shadow(0px 0px 12px rgba(216,185,120,0.4));">
            <defs>
              <linearGradient id="mk-gold-nav" x1="0" y1="0" x2="80" y2="64">
                <stop offset="0" stop-color="#E7CF9E"/>
                <stop offset="1" stop-color="#B8945A"/>
              </linearGradient>
              <linearGradient id="mk-glow-travel" x1="0" y1="0" x2="80" y2="64">
                <stop offset="0" stop-color="#FFFFFF"/>
                <stop offset="0.5" stop-color="#FFD700"/>
                <stop offset="1" stop-color="#FFFFFF"/>
              </linearGradient>
            </defs>
            
            <!-- White Highlight (shifted left and down for bevel effect) -->
            <g transform="translate(-1.5, 1.5)">
              <path d="M 12 48 V 24 L 20 16 L 28 24 L 36 16 L 44 24 V 48 L 36 40 V 28 L 28 36 L 20 28 V 40 Z" fill="#FFFFFF"/>
              <path d="M 50 48 V 16 H 58 V 28 L 68 18 H 76 L 64 30 L 76 48 H 68 L 58 34 V 48 Z" fill="#FFFFFF"/>
            </g>

            <!-- Main Gold Fill -->
            <path class="logo-path" d="M 12 48 V 24 L 20 16 L 28 24 L 36 16 L 44 24 V 48 L 36 40 V 28 L 28 36 L 20 28 V 40 Z" fill="url(#mk-gold-nav)"/>
            <path class="logo-path" d="M 50 48 V 16 H 58 V 28 L 68 18 H 76 L 64 30 L 76 48 H 68 L 58 34 V 48 Z" fill="url(#mk-gold-nav)"/>

            <!-- Animated Infinity Traveling Stroke -->
            <path class="logo-travel-path" d="M 12 48 V 24 L 20 16 L 28 24 L 36 16 L 44 24 V 48 L 36 40 V 28 L 28 36 L 20 28 V 40 Z" fill="none" stroke="url(#mk-glow-travel)" stroke-width="1.5" />
            <path class="logo-travel-path delay" d="M 50 48 V 16 H 58 V 28 L 68 18 H 76 L 64 30 L 76 48 H 68 L 58 34 V 48 Z" fill="none" stroke="url(#mk-glow-travel)" stroke-width="1.5" />
          </svg>
        </a>

        <!-- Desktop Links -->
        <div class="nav-links">
          <a routerLink="/" fragment="reports" class="nav-link">{{ 'nav.reports' | translate }}</a>
          <a routerLink="/" fragment="services" class="nav-link">{{ 'nav.services' | translate }}</a>
          <a routerLink="/pulse" class="nav-link">{{ langService.isArabic ? 'نبض الأسواق' : 'Market Pulse' }}</a>
          <a routerLink="/" fragment="faq" class="nav-link">{{ langService.isArabic ? 'الأسئلــــة الشائعــــة' : 'FAQ' }}</a>
        </div>

        <!-- Right Side: CTA + Mobile Menu -->
        <div class="nav-right">
          <a href="https://cal.com/muhammad-kordy" target="_blank" rel="noopener" class="nav-cta" aria-label="Book Consultation">
            <span>{{ langService.isArabic ? 'احجز استشارتك الآن' : 'BOOK CONSULTATION' }}</span>
            <svg class="cta-arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              @if (!langService.isArabic) {
                <path d="M5 12h14M12 5l7 7-7 7"/>
              } @else {
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              }
            </svg>
          </a>
          
          <div class="nav-menu-wrapper">
            <div class="nav-controls-pill">
              <button class="nav-menu-btn" [class.open]="menuOpen()" aria-label="Menu" (click)="toggleMenu()">
                <div class="toggle-icon">
                  <div class="bar bar--top"></div>
                  <div class="bar bar--middle"></div>
                  <div class="bar bar--bottom"></div>
                </div>
              </button>
              <button class="lang-switch-tab" (click)="langService.toggleLanguage()" [attr.aria-label]="langService.isArabic ? 'Switch to English' : 'التبديل إلى العربية'">
                <span class="lang-opt" [class.active]="langService.isArabic">ع</span>
                <span class="lang-opt" [class.active]="!langService.isArabic">EN</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <!-- Full Screen Menu Overlay moved outside nav to prevent containment bugs -->
    <div class="menu-overlay" [class.is-open]="menuOpen()" [dir]="langService.isArabic ? 'rtl' : 'ltr'">
      <div class="menu-overlay-bg"></div>
      <div class="menu-links">
        <a routerLink="/" fragment="about" class="menu-link" (click)="toggleMenu()">
          <span class="menu-link-idx">01</span>
          <span class="ml-text">{{ 'nav.about' | translate }}</span>
        </a>
        <a routerLink="/" fragment="services" class="menu-link" (click)="toggleMenu()">
          <span class="menu-link-idx">02</span>
          <span class="ml-text">{{ 'nav.services' | translate }}</span>
        </a>
        <a routerLink="/" fragment="reports" class="menu-link" (click)="toggleMenu()">
          <span class="menu-link-idx">03</span>
          <span class="ml-text">{{ 'nav.reports' | translate }}</span>
        </a>
        <a routerLink="/pulse" class="menu-link" (click)="toggleMenu()">
          <span class="menu-link-idx">04</span>
          <span class="ml-text">{{ langService.isArabic ? 'نبض الأسواق' : 'Market Pulse' }}</span>
        </a>
        <a routerLink="/" fragment="pricing" class="menu-link" (click)="toggleMenu()">
          <span class="menu-link-idx">05</span>
          <span class="ml-text">{{ langService.isArabic ? 'القيمة والسعر' : 'Pricing' }}</span>
        </a>
        <a routerLink="/" fragment="faq" class="menu-link" (click)="toggleMenu()">
          <span class="menu-link-idx">06</span>
          <span class="ml-text">{{ langService.isArabic ? 'الأسئلــــة الشائعــــة' : 'FAQ' }}</span>
        </a>
        <a routerLink="/" fragment="experience" class="menu-link" (click)="toggleMenu()">
          <span class="menu-link-idx">07</span>
          <span class="ml-text">{{ 'nav.experience' | translate }}</span>
        </a>
        <a routerLink="/" fragment="contact" class="menu-link" (click)="toggleMenu()">
          <span class="menu-link-idx">08</span>
          <span class="ml-text">{{ 'nav.contact' | translate }}</span>
        </a>
      </div>
    </div>

    <main><router-outlet /></main>



    <!-- Scroll-to-top -->
    @if (showScrollTop()) {
      <button class="scroll-top-btn" [class.lift]="showStickyCta() && !stickyCtaClosed()" (click)="scrollToTop()" aria-label="Back to top">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <line x1="7" y1="12" x2="7" y2="2" stroke="currentColor" stroke-width="1.5"/>
          <polyline points="3,6 7,2 11,6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
        </svg>
      </button>
    }

    <!-- Sticky CTA Bar -->
    <div class="sticky-cta-bar" [class.show]="showStickyCta()" [dir]="langService.isArabic ? 'rtl' : 'ltr'">
      <div class="sticky-cta-content">
        <span class="sticky-cta-text ar-font">{{ langService.isArabic ? 'أمامك قرار استثماري؟ اختبره بالأرقام قبل أن تدفع.' : 'Big decision ahead? Test it with numbers before you pay.' }}</span>
        <a href="https://cal.com/muhammad-kordy" target="_blank" rel="noopener" class="sticky-cta-btn">{{ langService.isArabic ? 'احجز استشارتك المجانية' : 'Book Free Consultation' }}</a>
      </div>
      <button class="sticky-close-btn" (click)="closeStickyCta($event)" [attr.aria-label]="langService.isArabic ? 'إغلاق' : 'Close'">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>

    <!-- Bawsala: site assistant -->
    <app-assistant-widget [lifted]="showStickyCta() && !stickyCtaClosed()"></app-assistant-widget>

    <!-- Floating WhatsApp -->
    <a href="https://wa.me/201000969003?text={{ langService.isArabic ? 'مرحباً محمد، أود مناقشة تفاصيل مشروع...' : 'Hello Muhammad, I would like to discuss a project...' }}" 
       target="_blank" rel="noopener" 
       class="wa-float" 
       [class.lift]="showStickyCta() && !stickyCtaClosed()"
       [dir]="langService.isArabic ? 'rtl' : 'ltr'"
       aria-label="Contact on WhatsApp">
      <svg width="24" height="24" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M3 21l1.65 -3.8a9 9 0 1 1 3.4 2.9l-5.05 .9" />
        <path d="M9 10a.5 .5 0 0 0 1 0v-1a.5 .5 0 0 0 -1 0v1a5 5 0 0 0 5 5h1a.5 .5 0 0 0 0 -1h-1a.5 .5 0 0 0 0 1" />
      </svg>
      <span class="wa-tooltip">{{ langService.isArabic ? 'سؤال سريع؟' : 'Quick Question?' }}</span>
    </a>

    <footer class="site-footer" [dir]="langService.isArabic ? 'rtl' : 'ltr'">
      <div class="footer-bg-pattern" aria-hidden="true">
        <svg class="infinity-bg-svg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(216,185,120,0.03)" stroke-width="1"/>
            </pattern>
            <linearGradient id="inf-stroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="transparent"/>
              <stop offset="50%" stop-color="rgba(216,185,120,0.3)"/>
              <stop offset="100%" stop-color="transparent"/>
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-pattern)" />
          
          <g class="infinity-group" transform="translate(400, 200) scale(2.5)">
            <path class="inf-track" d="M 0 0 C 50 -80, 150 -80, 150 0 C 150 80, 50 80, 0 0 C -50 -80, -150 -80, -150 0 C -150 80, -50 80, 0 0 Z" fill="none" stroke="rgba(255,255,255,0.02)" stroke-width="1"/>
            <path class="inf-animated" d="M 0 0 C 50 -80, 150 -80, 150 0 C 150 80, 50 80, 0 0 C -50 -80, -150 -80, -150 0 C -150 80, -50 80, 0 0 Z" fill="none" stroke="url(#inf-stroke)" stroke-width="2" stroke-linecap="round"/>
            <circle cx="0" cy="0" r="2" fill="rgba(216,185,120,0.5)" class="inf-dot inf-dot-1" />
            <circle cx="150" cy="0" r="2" fill="rgba(59,130,246,0.5)" class="inf-dot inf-dot-2" />
            <circle cx="-150" cy="0" r="2" fill="rgba(59,130,246,0.5)" class="inf-dot inf-dot-3" />
          </g>
        </svg>
      </div>
      <div class="footer-glow" aria-hidden="true"></div>
      <div class="container fa">
        <div class="fa-cta">
          @if (langService.isArabic) {
            <h3>عندك قرار استثماري؟ <em>دعنا نختبره بالأرقام</em> قبل أن تدفع.</h3>
          } @else {
            <h3>Facing an investment decision? <em>Let's test it with numbers</em> before you pay.</h3>
          }
          <div class="fa-btns">
            <a class="fa-btn" [href]="'https://wa.me/' + whatsapp" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.8-.1 1.4z"/></svg> {{ langService.isArabic ? 'كلمني على واتساب' : 'Message me on WhatsApp' }}</a>
            <a class="fa-btn ghost" href="https://cal.com/muhammad-kordy" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg> {{ langService.isArabic ? 'احجز مكالمة مجانية' : 'Book a free call' }}</a>
          </div>
        </div>
        <div class="fa-grid">
          <div class="fa-brand">
          <a class="footer-brand" routerLink="/" aria-label="Muhammad Kordy, home">
            <svg viewBox="0 0 80 64" fill="none" xmlns="http://www.w3.org/2000/svg" class="logo-svg nav-logo-svg">
              <defs>
                <linearGradient id="mk-gold-footer" x1="0" y1="0" x2="80" y2="64">
                  <stop offset="0" stop-color="#E7CF9E"/>
                  <stop offset="1" stop-color="#B8945A"/>
                </linearGradient>
                <linearGradient id="mk-glow-travel-footer" x1="0" y1="0" x2="80" y2="64">
                  <stop offset="0" stop-color="#FFFFFF"/>
                  <stop offset="0.5" stop-color="#FFD700"/>
                  <stop offset="1" stop-color="#FFFFFF"/>
                </linearGradient>
              </defs>
              <g class="logo-scale">
                <path class="logo-path" d="M 12 48 V 24 L 20 16 L 28 24 L 36 16 L 44 24 V 48 L 36 40 V 28 L 28 36 L 20 28 V 40 Z" fill="url(#mk-gold-footer)"/>
                <path class="logo-path" d="M 50 48 V 16 H 58 V 28 L 68 18 H 76 L 64 30 L 76 48 H 68 L 58 34 V 48 Z" fill="url(#mk-gold-footer)"/>
                <!-- Animated Infinity Traveling Stroke -->
                <path class="logo-travel-path" d="M 12 48 V 24 L 20 16 L 28 24 L 36 16 L 44 24 V 48 L 36 40 V 28 L 28 36 L 20 28 V 40 Z" fill="none" stroke="url(#mk-glow-travel-footer)" stroke-width="1.5" />
                <path class="logo-travel-path delay" d="M 50 48 V 16 H 58 V 28 L 68 18 H 76 L 64 30 L 76 48 H 68 L 58 34 V 48 Z" fill="none" stroke="url(#mk-glow-travel-footer)" stroke-width="1.5" />
              </g>
            </svg>
          </a>
            <p>{{ 'footer.lead' | translate }}</p>
          </div>
          <div>
            <h5>{{ langService.isArabic ? 'الخدمات' : 'Services' }}</h5>
            <div class="fa-svc">
              @for (f of footerServices; track f.slug) {
                <a [routerLink]="['/services', f.slug]">{{ langService.isArabic ? f.ar : f.en }}</a>
              }
              <a class="fa-tool" routerLink="/tools/payback-calculator">{{ langService.isArabic ? 'حاسبة استرداد رأس المال (مجانية)' : 'Free payback calculator' }}</a>
              <a class="fa-tool" routerLink="/guides/choose-feasibility-study-consultant-saudi-arabia">{{ langService.isArabic ? 'دليل اختيار مستشار دراسة الجدوى' : 'Guide: choosing a feasibility consultant' }}</a>
            </div>
          </div>
          <div>
            <h5>{{ langService.isArabic ? 'تواصل' : 'Contact' }}</h5>
            <div class="fa-ct">
              <a href="mailto:muhammadkordy98@gmail.com"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="m22 6-10 7L2 6"/></svg> <span>muhammadkordy98&#64;gmail.com</span></a>
              <a href="tel:+201000969003"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg> <span dir="ltr">+20 100 096 9003</span></a>
              <a href="https://www.linkedin.com/in/mohammed-kordy-/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/></svg> <span>LinkedIn</span></a>
            </div>
          </div>
          <div>
            <h5>{{ langService.isArabic ? 'نبض السوق السعودي' : 'Saudi Market Pulse' }}</h5>
            <a class="fa-pulse" routerLink="/pulse">{{ langService.isArabic ? 'نبض الأسواق العربية: السعودية ومصر وقطر واليمن ←' : 'Arab Markets Pulse →' }}</a>
            @if (latestInsight; as a) {
              <a class="fa-art" [routerLink]="['/insights', a.slug]">
                <small>{{ langService.isArabic ? 'آخر مقال · ' + a.dateAr : 'Latest · ' + a.dateEn }}</small>
                <b>{{ langService.isArabic ? a.titleAr : a.titleEn }}</b>
                <span>{{ langService.isArabic ? 'اقرأ المقال ←' : 'Read the article →' }}</span>
              </a>
            }
          </div>
        </div>
        <div class="fa-bar">
          <span>{{ langService.t('footer.copyright').replace('{year}', year.toString()) }}</span>
          <nav>
            <a routerLink="/privacy">{{ langService.isArabic ? 'سياسة الخصوصية' : 'Privacy policy' }}</a>
            <a routerLink="/insights">{{ langService.isArabic ? 'كل المقالات' : 'All articles' }}</a>
            <a class="fa-ic" href="https://www.linkedin.com/in/mohammed-kordy-/" target="_blank" rel="noopener" aria-label="LinkedIn"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/></svg></a>
          </nav>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    a.focus-item { text-decoration: none; color: inherit; }
    /* Footer, design A: closing call to action */
    .fa { position: relative; z-index: 1; color: #D6E2F0; }
    .fa a { color: inherit; text-decoration: none; }
    .fa h5 { margin: 0 0 16px; color: #E9D08C; font-size: .9rem; font-weight: 700; letter-spacing: 0; }
    .fa-cta { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 24px; padding: 48px 0 40px; border-bottom: 1px solid rgba(233,208,140,.18); }
    .fa-cta h3 { margin: 0; color: #fff; font-size: clamp(1.5rem, 3vw, 2.4rem); line-height: 1.4; font-weight: 700; max-width: 22ch; }
    .fa-cta h3 em { font-style: normal; color: #E9D08C; }
    .fa-btns { display: flex; flex-wrap: wrap; gap: 12px; }
    .fa-btn { display: inline-flex; align-items: center; gap: 10px; min-height: 50px; padding: 0 24px; border-radius: 999px; font-weight: 800; background: linear-gradient(135deg, #E9D08C, #C9A25E); color: #0A0F1A !important; transition: transform .2s, box-shadow .2s; }
    .fa-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(233,208,140,.25); }
    .fa-btn.ghost { background: transparent; color: #F4EEDF !important; border: 1px solid rgba(255,255,255,.22); font-weight: 600; }
    .fa-btn.ghost:hover { border-color: #E9D08C; box-shadow: none; }
    .fa-grid { display: grid; grid-template-columns: 1.1fr 1fr 1.1fr 1.2fr; gap: 40px; padding: 44px 0; }
    .fa-brand p { margin: 14px 0 0; line-height: 1.9; color: rgba(214,226,240,.7); }
    .fa-svc { display: grid; gap: 11px; }
    .fa-svc a { display: flex; gap: 8px; align-items: center; color: rgba(214,226,240,.82); font-size: .95rem; }
    .fa-svc a::before { content: ''; width: 5px; height: 5px; border-radius: 50%; background: #19E3C1; flex: none; }
    .fa-svc a:hover, .fa-ct a:hover { color: #E9D08C; }
    .fa-svc a.fa-tool { color: #E9D08C; font-weight: 600; margin-top: 4px; }
    .fa-svc a.fa-tool::before { background: #E9D08C; }
    .fa-ct { display: grid; gap: 14px; }
    .fa-ct a { display: flex; align-items: center; gap: 10px; color: rgba(214,226,240,.85); font-size: .95rem; }
    .fa-ct svg { color: #E9D08C; flex: none; }
    .fa-pulse { display: block; margin: -6px 0 12px; color: #19E3C1 !important; font-size: .88rem; font-weight: 600; }
    .fa-pulse:hover { color: #E9D08C !important; }
    .fa-art { display: block; padding: 18px; border-radius: 16px; background: rgba(255,255,255,.035); border: 1px solid rgba(233,208,140,.2); transition: border-color .2s; }
    .fa-art:hover { border-color: #E9D08C; }
    .fa-art small { color: #19E3C1; font-weight: 600; }
    .fa-art b { display: block; margin: 6px 0 10px; color: #fff; line-height: 1.6; font-size: .95rem; }
    .fa-art span { color: #E9D08C; font-size: .88rem; font-weight: 600; }
    .fa-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 22px 0; border-top: 1px solid rgba(255,255,255,.08); font-size: .85rem; color: rgba(214,226,240,.55); }
    .fa-bar nav { display: flex; align-items: center; gap: 18px; }
    .fa-bar a:hover { color: #E9D08C; }
    .fa-ic { width: 38px; height: 38px; border-radius: 50%; display: inline-grid; place-items: center; border: 1px solid rgba(233,208,140,.3); color: #E9D08C; }
    .fa-ic:hover { background: rgba(233,208,140,.12); }
    @media (max-width: 900px) { .fa-grid { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 560px) { .fa-grid { grid-template-columns: 1fr; } .fa-btns { width: 100%; flex-direction: column; } .fa-btn { justify-content: center; } }
    .footer-privacy { color: inherit; font-size: .8rem; text-decoration: underline; text-underline-offset: 3px; opacity: .8; }
    .footer-privacy:hover { opacity: 1; color: var(--gold); }
    .scroll-progress {
      position: fixed; top: 0; left: 0; right: 0; height: 2px; z-index: 70;
      background: linear-gradient(90deg, #E7CF9E, #D8B978, #5B7CFF);
      transform-origin: left; transform: scaleX(0);
      box-shadow: 0 0 10px rgba(216,185,120,0.5);
    }

    /* ====== TOP NAVBAR ====== */
    .top-nav {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 60;
      padding: 16px var(--gutter, 24px);
      transition: background .35s, backdrop-filter .35s;
    }
    .top-nav.nav-scrolled {
      background: rgba(7, 9, 15, 0.85);
      backdrop-filter: blur(20px) saturate(160%);
      -webkit-backdrop-filter: blur(20px) saturate(160%);
    }
    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: var(--container, 1240px);
      margin: 0 auto;
    }

    /* Brand */
    .nav-brand, .footer-brand {
      display: block;
      width: 50px;
      height: 40px;
      opacity: 0.95;
      transition: opacity .25s, transform .35s var(--ease, cubic-bezier(0.22,1,0.36,1));
      z-index: 62;
      position: relative;
      overflow: hidden;
      margin-bottom: 24px;
    }
    .nav-brand { margin-bottom: 0; }
    .nav-brand:hover, .footer-brand:hover { opacity: 1; transform: scale(1.05); }
    .nav-brand svg, .footer-brand svg { width: 50px; height: 40px; overflow: visible; }
    
    .logo-scale {
      transform-origin: center;
      animation: logo-entrance 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards,
                 logo-gold-pulse 3.5s ease-in-out 1.6s infinite;
    }
    @keyframes logo-gold-pulse {
      0%, 100% { filter: drop-shadow(0 0 2px rgba(216,185,120,0.35)); }
      50%       { filter: drop-shadow(0 0 10px rgba(216,185,120,0.85)); }
    }

    /* Logo Hover Shimmer */
    .nav-brand::after, .footer-brand::after {
      content: '';
      position: absolute;
      top: 0; left: -100%; width: 50%; height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent);
      transform: skewX(-20deg);
      opacity: 0;
      pointer-events: none;
    }
    .nav-brand:hover::after, .footer-brand:hover::after {
      animation: logo-shimmer 0.6s ease forwards;
      opacity: 1;
    }
    @keyframes logo-shimmer {
      100% { left: 200%; }
    }

    /* Initial entrance animation */
    .logo-path {
      opacity: 0;
      animation: logo-fade-in 1.2s ease forwards 0.2s;
    }
    
    @keyframes logo-entrance {
      0% { transform: scale(0.8) translateY(10px); }
      100% { transform: scale(1) translateY(0); }
    }
    @keyframes logo-fade-in {
      to { opacity: 1; }
    }

    /* Right group */
    .nav-right {
      display: flex;
      align-items: center;
      gap: 12px;
      z-index: 62;
      position: relative;
    }

    /* ====== NAV LINKS، تكسيدة مشدودة ====== */
    .nav-links {
      display: flex;
      align-items: center;
      gap: 32px;
    }
    .nav-link {
      position: relative;
      color: rgba(244,242,236,0.7);
      font-family: var(--font-head, 'Space Grotesk', sans-serif);
      font-size: 0.8rem;
      font-weight: 600;
      letter-spacing: 0.22em;         /* مشدود دائماً */
      text-transform: uppercase;
      text-decoration: none;
      transition: color 0.25s, letter-spacing 0.35s cubic-bezier(0.22,1,0.36,1);
    }
    .nav-link::after {
      content: '';
      position: absolute;
      bottom: -3px; left: 0; right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, #D8B978, transparent);
      transform: scaleX(0);
      transition: transform 0.35s cubic-bezier(0.22,1,0.36,1);
    }
    .nav-link:hover {
      color: #E7CF9E;
      letter-spacing: 0.32em;         /* ينبسط أكثر عند الهوفر */
    }
    .nav-link:hover::after { transform: scaleX(1); }

    /* ====== NAV CTA، ديزاين جديد ====== */
    .nav-cta {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 10px 24px;
      border-radius: 50px;
      background: transparent;
      border: 1px solid #D8B978;
      color: #D8B978;
      font-family: var(--font-head, 'Space Grotesk', sans-serif);
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      text-decoration: none;
      cursor: pointer;
      overflow: hidden;
      transition: color 0.3s ease, box-shadow 0.3s ease;
      box-shadow: 0 0 0 0 rgba(216,185,120,0);
    }
    /* Sweep fill on hover */
    .nav-cta::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, #D8B978 0%, #E7CF9E 50%, #B8945A 100%);
      transform: translateX(-101%);
      transition: transform 0.4s cubic-bezier(0.22,1,0.36,1);
      border-radius: inherit;
    }
    /* Arrow icon */
    .nav-cta .cta-arr {
      position: relative;
      z-index: 1;
      display: inline-block;
      width: 18px;
      height: 18px;
      transition: transform 0.3s cubic-bezier(0.22,1,0.36,1);
      flex-shrink: 0;
    }
    .nav-cta span:not(.cta-arr) {
      position: relative;
      z-index: 1;
    }
    .nav-cta:hover {
      color: #0A0A0B;
      box-shadow: 0 4px 24px rgba(216,185,120,0.45), 0 0 0 3px rgba(216,185,120,0.15);
    }
    .nav-cta:hover::before { transform: translateX(0); }
    [dir="ltr"] .nav-cta:hover .cta-arr {
      transform: translateX(4px);
    }
    [dir="rtl"] .nav-cta:hover .cta-arr {
      transform: translateX(-4px);
    }
    /* Ambient glow pulse */
    @keyframes cta-glow-pulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(216,185,120,0), 0 0 8px rgba(216,185,120,0.2); }
      50%       { box-shadow: 0 0 0 6px rgba(216,185,120,0), 0 0 16px rgba(216,185,120,0.4); }
    }
    .nav-cta { animation: cta-glow-pulse 3s ease-in-out infinite; }

    /* Hamburger button */
    .nav-burger {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: 6px;
      width: 42px;
      height: 42px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 8px;
      cursor: pointer;
      transition: background .25s, border-color .25s;
      padding: 0;
    }
    .nav-burger:hover {
      background: rgba(255, 255, 255, 0.08);
      border-color: rgba(255, 255, 255, 0.2);
    }
    .nav-burger span {
      display: block;
      width: 18px;
      height: 1.5px;
      background: var(--ink, #F4F2EC);
      border-radius: 2px;
      transition: transform .35s var(--ease), opacity .25s;
    }
    /* X state */
    .nav-burger.is-open span:first-child {
      transform: translateY(3.75px) rotate(45deg);
    }
    .nav-burger.is-open span:last-child {
      transform: translateY(-3.75px) rotate(-45deg);
    }

    /* ====== FULL-SCREEN OVERLAY ====== */
    .menu-overlay {
      position: fixed;
      inset: 0;
      z-index: 9990; /* High enough to render on top of page content but below global-navbar (9999) */
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      padding: 120px var(--gutter, 24px) 80px;
      pointer-events: none;
      visibility: hidden;
      overflow-y: auto;
      overflow-x: hidden;
    }
    .menu-overlay.is-open {
      pointer-events: auto;
      visibility: visible;
    }

    .menu-overlay-bg {
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 15% 25%, rgba(216, 185, 120, 0.12) 0%, transparent 50%),
                  radial-gradient(circle at 85% 75%, rgba(91, 124, 255, 0.07) 0%, transparent 50%),
                  #0A0A0B;
      backdrop-filter: blur(20px);
      transform: translateY(-100%);
      transition: transform .55s var(--ease);
    }
    .menu-overlay.is-open .menu-overlay-bg {
      transform: translateY(0);
    }

    .menu-links {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      gap: 16px;
      align-items: center;
      text-align: center;
      margin-bottom: 40px;
      min-height: min-content;
    }

    .menu-link {
      display: flex;
      align-items: center;
      justify-content: center;
      text-decoration: none;
      color: var(--ink, #F4F2EC);
      cursor: pointer;
      opacity: 0;
      transform: translateY(30px);
      transition: opacity .4s var(--ease), transform .4s var(--ease), color .25s, letter-spacing .3s ease;
      position: relative;
      padding: 6px 0;
    }
    .menu-link::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      width: 0;
      height: 1.5px;
      background: linear-gradient(90deg, transparent, var(--gold), transparent);
      transform: translateX(-50%);
      transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .menu-link:hover::after {
      width: 100px;
    }
    .menu-overlay.is-open .menu-link {
      opacity: 1;
      transform: translateY(0);
    }
    /* Stagger */
    .menu-overlay.is-open .menu-link:nth-child(1) { transition-delay: .15s; }
    .menu-overlay.is-open .menu-link:nth-child(2) { transition-delay: .20s; }
    .menu-overlay.is-open .menu-link:nth-child(3) { transition-delay: .25s; }
    .menu-overlay.is-open .menu-link:nth-child(4) { transition-delay: .30s; }
    .menu-overlay.is-open .menu-link:nth-child(5) { transition-delay: .35s; }
    .menu-overlay.is-open .menu-link:nth-child(6) { transition-delay: .40s; }
    .menu-overlay.is-open .menu-link:nth-child(7) { transition-delay: .45s; }

    .menu-link:hover {
      color: var(--gold);
      letter-spacing: 0.03em;
      text-shadow: 0 0 15px rgba(216, 185, 120, 0.35);
    }
    .menu-link-idx {
      font-family: var(--font-mono, monospace);
      font-size: 0.8rem;
      color: var(--gold);
      margin-inline-end: 16px;
      opacity: 0.4;
      transition: opacity 0.3s ease, transform 0.3s ease;
      display: inline-block;
      line-height: 1;
    }
    .menu-link:hover .menu-link-idx {
      opacity: 1;
      transform: scale(1.15);
    }

    .ml-text {
      font-family: var(--font-head, 'Space Grotesk', sans-serif);
      font-size: clamp(1.8rem, 4.5vw, 3rem);
      font-weight: 700;
      line-height: 1.3;
      letter-spacing: 0;
    }

    .menu-footer {
      position: relative;
      z-index: 1;
      margin-top: auto;
      opacity: 0;
      transform: translateY(10px);
      transition: opacity .4s var(--ease) .45s, transform .4s var(--ease) .45s;
    }
    .menu-overlay.is-open .menu-footer {
      opacity: 1;
      transform: translateY(0);
    }
    .mf-lang {
      font-family: var(--font-mono, monospace);
      font-size: 0.72rem;
      letter-spacing: 0.16em;
      color: #D8B978;
      padding: 6px 14px;
      border: 1px solid rgba(216,185,120,0.3);
      border-radius: 6px;
    }

    /* ====== Scroll-to-top ====== */
    .scroll-top-btn {
      position: fixed;
      bottom: 32px;
      right: 24px;
      z-index: 55;
      width: 40px; height: 40px;
      display: grid; place-items: center;
      background: rgba(8,10,20,0.88);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(200,216,62,0.25);
      border-radius: 10px;
      color: #D8B978;
      cursor: pointer;
      transition: background .25s, border-color .25s, transform .3s var(--ease), box-shadow .3s, bottom 0.4s cubic-bezier(0.22, 1, 0.36, 1);
      animation: stt-in .3s var(--ease);
    }
    .scroll-top-btn.lift { bottom: 105px !important; }
    @media (max-width: 768px) { .scroll-top-btn.lift { bottom: 84px !important; } }
    .scroll-top-btn:hover {
      background: #D8B978;
      border-color: #D8B978;
      color: #0A0A0B;
      transform: translateY(-3px);
      box-shadow: 0 10px 24px -6px rgba(200,216,62,0.4);
    }
    @keyframes stt-in {
      from { opacity: 0; transform: translateY(10px); }
      to   { opacity: 1; transform: none; }
    }

    main { min-height: 60vh; }

    /* ---- Footer ---- */
    .site-footer {
      position: relative;
      background: linear-gradient(180deg, transparent, rgba(6,10,22,0.5) 20%, #04060D);
      color: var(--ink-soft); padding: 40px 0 90px;
      margin-top: 80px;
      border-top: 1px solid var(--line-soft);
      overflow: hidden;
    }
    .footer-glow {
      position: absolute; top: -100px; left: 50%; transform: translateX(-50%);
      width: 700px; height: 320px;
      background: radial-gradient(ellipse at center, rgba(91,124,255,0.12), transparent 60%);
      pointer-events: none;
    }
    .footer-bg-pattern {
      position: absolute; inset: 0; z-index: 0; opacity: 0.8; pointer-events: none;
    }
    .footer-bg-pattern svg { width: 100%; height: 100%; object-fit: cover; }
    .inf-animated { stroke-dasharray: 800; stroke-dashoffset: 800; animation: dashInf 10s linear infinite; }
    @keyframes dashInf { to { stroke-dashoffset: 0; } }
    .inf-dot { animation: pulseDot 2s ease-in-out infinite alternate; }
    .inf-dot-1 { animation-delay: 0s; } .inf-dot-2 { animation-delay: 0.6s; } .inf-dot-3 { animation-delay: 1.2s; }
    @keyframes pulseDot { from { transform: scale(1); opacity: 0.3; } to { transform: scale(2); opacity: 1; box-shadow: 0 0 10px var(--gold); } }
    
    .site-footer .container { position: relative; z-index: 1; }
    .footer-logo-svg { width: 52px; height: 52px; }
    .site-footer .lead {
      color: var(--muted); max-width: 300px; margin-top: 16px;
      font-family: var(--font-serif); font-size: 1.2rem; line-height: 1.45; font-style: italic;
    }
    .footer-grid {
      display: grid; grid-template-columns: 1.4fr 1fr 1fr; gap: 48px;
      padding-bottom: 60px; border-bottom: 1px solid var(--line-soft);
    }
    .footer-col h4 {
      color: var(--ink); font-size: 0.66rem; letter-spacing: 0.32em;
      text-transform: uppercase; margin-bottom: 24px;
      font-weight: 600; font-family: var(--font-mono);
      position: relative; display: inline-block;
    }
    .footer-col h4::after {
      content: ''; position: absolute; bottom: -6px; left: 0; width: 20px; height: 1px;
      background: var(--gold); transition: width 0.3s ease;
    }
    .footer-col:hover h4::after { width: 100%; }

    /* Engage Links */
    .engage-links { display: flex; flex-direction: column; gap: 12px; }
    .engage-link {
      display: flex; align-items: center; gap: 12px;
      color: var(--muted); text-decoration: none;
      font-family: var(--font-sans); font-size: 0.95rem;
      transition: all 0.3s ease; position: relative;
      padding: 8px 12px; border-radius: 8px;
      background: transparent; border: 1px solid transparent;
      margin-left: -12px; /* optical alignment */
    }
    .engage-link svg {
      width: 16px; height: 16px; opacity: 0.6;
      transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }
    .engage-link:hover {
      color: var(--gold); background: rgba(216, 185, 120, 0.05);
      border-color: rgba(216, 185, 120, 0.15); transform: translateX(5px);
    }
    .engage-link:hover svg {
      opacity: 1; transform: scale(1.2) rotate(5deg); color: var(--gold);
    }

    /* AI Focus Items */
    .focus-links { display: flex; flex-direction: column; gap: 14px; }
    .focus-item {
      display: flex; align-items: center; gap: 12px;
      padding: 8px 0; cursor: default;
    }
    .f-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: rgba(255,255,255,0.1);
      position: relative; transition: all 0.4s ease;
    }
    .f-dot::before {
      content: ''; position: absolute; inset: -4px; border-radius: 50%;
      border: 1px solid transparent; transition: all 0.4s ease;
    }
    .focus-item:hover .f-dot { background: var(--gold); box-shadow: 0 0 10px var(--gold); }
    .focus-item:hover .f-dot::before {
      border-color: rgba(216, 185, 120, 0.4); animation: radar-pulse 1.5s infinite;
    }
    @keyframes radar-pulse {
      0% { transform: scale(1); opacity: 1; }
      100% { transform: scale(2.5); opacity: 0; }
    }
    .f-text {
      color: var(--muted); font-family: var(--font-sans); font-size: 0.95rem;
      transition: all 0.3s ease; position: relative;
    }
    .focus-item:hover .f-text { color: #FFF; letter-spacing: 0.02em; text-shadow: 0 0 8px rgba(255,255,255,0.5); }
    .focus-item:hover .f-text::after {
      content: attr(data-text); position: absolute; left: 2px; top: 0;
      color: var(--gold); opacity: 0.5; filter: blur(2px); z-index: -1;
    }
    .footer-base {
      display: flex; justify-content: space-between; padding-top: 26px;
      font-size: 0.76rem; color: var(--muted-2); letter-spacing: 0.05em;
    }
    .footer-base .thin { font-style: italic; }
    .footer-social { display: flex; align-items: center; gap: 14px; }
    .footer-social a {
      display: flex; align-items: center; justify-content: center;
      width: 32px; height: 32px;
      border: 1px solid var(--line); border-radius: 8px; color: var(--muted-2);
      transition: color .25s, border-color .25s, background .25s;
    }
    .footer-social a:hover { color: #D8B978; border-color: #D8B978; background: var(--surface); }
    @media (max-width: 720px) {
      .footer-grid { grid-template-columns: 1fr; gap: 36px; padding-bottom: 36px; }
      .footer-base { flex-direction: column; gap: 8px; }
      .nav-cta { display: none; }
      /* Phones: links live in the hamburger menu, so the language switch stays on screen */
      .nav-links { display: none; }
    }

    /* Floating WhatsApp Button */
    .wa-float {
      position: fixed;
      bottom: 32px;
      left: 24px;
      z-index: 55;
      width: 50px;
      height: 50px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(8,10,20,0.88);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(216,185,120,0.3);
      border-radius: 50%;
      color: #D8B978;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(0,0,0,0.5), inset 0 0 10px rgba(216,185,120,0.1);
      transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1), bottom 0.4s cubic-bezier(0.22, 1, 0.36, 1);
      animation: wa-pulse 3s infinite;
    }
    .wa-float.lift { bottom: 105px !important; }
    @media (max-width: 768px) {
      .wa-float { left: 14px; bottom: 18px; width: 42px; height: 42px; animation: none; }
      .wa-float.lift { bottom: 84px !important; }
    }
    @keyframes wa-pulse {
      0% { transform: scale(1); box-shadow: 0 4px 15px rgba(0,0,0,0.5), inset 0 0 10px rgba(216,185,120,0.1), 0 0 0 0 rgba(216,185,120, 0.7); }
      50% { transform: scale(1.1); box-shadow: 0 4px 15px rgba(0,0,0,0.5), inset 0 0 10px rgba(216,185,120,0.1), 0 0 0 15px rgba(216,185,120, 0); }
      100% { transform: scale(1); box-shadow: 0 4px 15px rgba(0,0,0,0.5), inset 0 0 10px rgba(216,185,120,0.1), 0 0 0 0 rgba(216,185,120, 0); }
    }
    
    /* Sticky CTA Bar */
    .sticky-cta-bar {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: linear-gradient(135deg, rgba(8, 10, 20, 0.96), rgba(15, 23, 42, 0.94));
      backdrop-filter: blur(15px);
      border-top: 1px solid rgba(216, 185, 120, 0.25);
      padding: 16px;
      transform: translateY(100%);
      transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
      z-index: 54; /* Below wa-float */
      display: flex;
      justify-content: center;
      align-items: center;
      box-shadow: 0 -10px 40px rgba(0,0,0,0.6);
      
      /* Infinite Seamless Particles / Constellation Pattern */
      background-image: 
        linear-gradient(135deg, rgba(8, 10, 20, 0.98), rgba(15, 23, 42, 0.96)),
        url("data:image/svg+xml,%3Csvg width='150' height='150' viewBox='0 0 150 150' xmlns='http://www.w3.org/2000/svg'%3E%3Cg stroke='rgba(216,185,120,0.15)' stroke-width='1.5' fill='rgba(216,185,120,0.3)'%3E%3Ccircle cx='20' cy='30' r='2.5'/%3E%3Ccircle cx='80' cy='20' r='3.5'/%3E%3Ccircle cx='130' cy='50' r='2'/%3E%3Ccircle cx='40' cy='90' r='4'/%3E%3Ccircle cx='100' cy='110' r='2.5'/%3E%3Ccircle cx='10' cy='130' r='2'/%3E%3Ccircle cx='140' cy='140' r='3'/%3E%3Ccircle cx='150' cy='30' r='2'/%3E%3Ccircle cx='170' cy='90' r='2'/%3E%3C!-- Connections --%3E%3Cline x1='20' y1='30' x2='80' y2='20'/%3E%3Cline x1='80' y1='20' x2='130' y2='50'/%3E%3Cline x1='20' y1='30' x2='40' y2='90'/%3E%3Cline x1='80' y1='20' x2='40' y2='90'/%3E%3Cline x1='130' y1='50' x2='100' y2='110'/%3E%3Cline x1='40' y1='90' x2='100' y2='110'/%3E%3Cline x1='40' y1='90' x2='10' y2='130'/%3E%3Cline x1='100' y1='110' x2='140' y2='140'/%3E%3Cline x1='10' y1='130' x2='140' y2='140' stroke-dasharray='4,4' stroke='rgba(59,130,246,0.1)'/%3E%3C!-- Cross boundary connections for seamless tile --%3E%3Cline x1='130' y1='50' x2='150' y2='30'/%3E%3Cline x1='100' y1='110' x2='170' y2='90'/%3E%3C/g%3E%3C/svg%3E");
      background-repeat: repeat;
      animation: ctaBgMove 18s linear infinite;
    }
    
    @keyframes ctaBgMove {
      0% {
        background-position: 0 0, 0 0;
      }
      100% {
        background-position: 0 0, 100px 100px;
      }
    }
    
    .sticky-cta-bar.show {
      transform: translateY(0);
    }
    .sticky-cta-content {
      display: flex;
      align-items: center;
      gap: 24px;
      max-width: var(--container);
      width: 100%;
      justify-content: center;
    }
    .sticky-cta-text {
      color: #FFF;
      font-size: 1.05rem;
      font-weight: 500;
      letter-spacing: 0.02em;
    }
    .sticky-cta-btn {
      background: linear-gradient(135deg, #D8B978, #B8945A);
      color: #080A14;
      padding: 12px 28px;
      border-radius: 30px;
      font-weight: 600;
      font-family: var(--font-head);
      text-decoration: none;
      position: relative;
      overflow: hidden;
      z-index: 1;
      box-shadow: 0 4px 15px rgba(216,185,120,0.25);
      transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
      font-size: 0.95rem;
    }
    .sticky-cta-btn::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
      transition: all 0.6s ease;
      z-index: -1;
    }
    .sticky-cta-btn:hover::before {
      left: 100%;
    }
    .sticky-cta-btn:hover {
      transform: translateY(-3px) scale(1.03);
      box-shadow: 0 8px 25px rgba(216,185,120,0.5), 0 0 10px rgba(216,185,120,0.3);
      color: #FFF;
      background: linear-gradient(135deg, #B8945A, #9E7D46);
    }
    @media (max-width: 600px) {
      .sticky-cta-content { flex-direction: column; gap: 12px; text-align: center; }
      .wa-float { bottom: 160px !important; } /* Push WA float above the sticky bar on mobile safely */
    }
    [dir="rtl"] .wa-float {
      left: auto;
      right: 24px;
    }
    .wa-float:hover {
      background: #D8B978;
      color: #0A0A0B;
      transform: translateY(-4px) scale(1.05);
      box-shadow: 0 10px 24px -6px rgba(216,185,120,0.4);
    }
    .wa-float svg {
      width: 26px;
      height: 26px;
    }
    .wa-tooltip {
      position: absolute;
      left: 100%;
      margin-left: 14px;
      top: 50%;
      transform: translateY(-50%) translateX(10px);
      background: #D8B978;
      color: #0A0A0B;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 600;
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
      font-family: var(--font-sans);
    }
    [dir="rtl"] .wa-float .wa-tooltip {
      left: auto;
      right: 100%;
      margin-left: 0;
      margin-right: 14px;
      transform: translateY(-50%) translateX(-10px);
    }
    .wa-float:hover .wa-tooltip {
      opacity: 1;
      transform: translateY(-50%) translateX(0);
    }
    .sticky-close-btn {
      position: absolute;
      top: 50%;
      right: 20px;
      transform: translateY(-50%);
      width: 32px;
      height: 32px;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.25);
      color: rgba(255, 255, 255, 0.7);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      transition: all 0.3s ease;
      z-index: 99;
      /* Highlight close button */
      background: rgba(216, 185, 120, 0.15);
      border: 1px solid rgba(216, 185, 120, 0.4);
      color: var(--gold);
    }
    .sticky-close-btn:hover {
      background: rgba(216, 185, 120, 0.35);
      border-color: var(--gold);
      color: var(--gold);
      transform: translateY(-50%) scale(1.05);
    }
    /* Put close button on the left in RTL, opposite to WhatsApp on the right */
    .sticky-cta-bar[dir="rtl"] .sticky-close-btn {
      left: 20px;
      right: auto;
    }
    @media (max-width: 600px) {
      .sticky-cta-bar {
        padding: 24px 36px 16px 16px;
      }
      [dir="rtl"] .sticky-cta-bar {
        padding: 24px 36px 16px 16px;
      }
      .sticky-close-btn {
        top: 10px;
        transform: none;
        right: 10px;
      }
      .sticky-cta-bar[dir="rtl"] .sticky-close-btn {
        left: 10px;
        right: auto;
      }
    }
  `],
})
export class PublicLayoutComponent {
  footerServices = SERVICES;
  latestInsight = INSIGHTS[0];
  whatsapp = SITE_CONFIG.whatsapp;
  langService = inject(LanguageService);
  private platformId = inject(PLATFORM_ID);
  scrolled      = signal(false);
  progress      = signal(0);
  year = new Date().getFullYear();

  showScrollTop = signal(false);
  showStickyCta = signal(false);
  stickyCtaClosed = signal(false);
  menuOpen = signal(false);

  constructor() {
    // Microsoft Clarity visitor analytics: public pages only (never the admin area), browser only.
    if (isPlatformBrowser(this.platformId)) loadClarity('101csyg5utd');
  }

  activeSection = signal<string>('home');

  setActive(section: string) {
    this.activeSection.set(section);
  }

  closeStickyCta(ev: Event) {
    ev.stopPropagation();
    this.stickyCtaClosed.set(true);
    this.showStickyCta.set(false);
  }

  scrollToContact(ev: Event) {
    if (isPlatformBrowser(this.platformId)) {
      const isHome = window.location.pathname === '/' || window.location.pathname === '/index.html' || window.location.pathname === '';
      if (isHome) {
        ev.preventDefault();
        const el = document.getElementById('contact');
        if (el) {
          const y = el.getBoundingClientRect().top + window.scrollY - 20;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }
    }
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    if (typeof window !== 'undefined') {
      const offset = window.scrollY || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      this.progress.set(offset / height);
      this.scrolled.set(offset > 50);
      this.showScrollTop.set(offset > 500);
      // Show sticky CTA after scrolling past the hero section, only if not manually closed
      this.showStickyCta.set(offset > 800 && !this.stickyCtaClosed());
      // Phones: floating buttons step aside while reading (scrolling down) and come back on scroll up or pause
      const down = offset > this.lastY + 4, up = offset < this.lastY - 4;
      if (down && offset > 300) document.body.classList.add('fabs-hide');
      if (up) document.body.classList.remove('fabs-hide');
      this.lastY = offset;
      clearTimeout(this.fabTimer);
      this.fabTimer = setTimeout(() => document.body.classList.remove('fabs-hide'), 1400);
    }
  }
  private lastY = 0;
  private fabTimer?: ReturnType<typeof setTimeout>;

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.menuOpen()) this.toggleMenu();
  }

  scrollToTop(): void { 
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  toggleMenu(): void {
    const next = !this.menuOpen();
    this.menuOpen.set(next);
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = next ? 'hidden' : '';
    }
  }

  navigate(id: string, ev: Event): void {
    if (isPlatformBrowser(this.platformId)) {
      ev.preventDefault();
      const el = document.getElementById(id);
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 20;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }
  }

  navigateAndClose(id: string, ev: Event): void {
    this.menuOpen.set(false);
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = '';
    }
    // Small delay so the overlay closes smoothly before scrolling
    setTimeout(() => this.navigate(id, ev), 350);
  }
}

/** Loads Microsoft Clarity once. Clarity masks what visitors type into form fields by default. */
function loadClarity(id: string): void {
  const w = window as unknown as { clarity?: ((...a: unknown[]) => void) & { q?: unknown[] } };
  if (w.clarity) return;
  const fn = ((...a: unknown[]) => { (fn.q = fn.q || []).push(a); }) as ((...a: unknown[]) => void) & { q?: unknown[] };
  w.clarity = fn;
  const t = document.createElement('script');
  t.async = true;
  t.src = 'https://www.clarity.ms/tag/' + id;
  document.head.appendChild(t);
}
