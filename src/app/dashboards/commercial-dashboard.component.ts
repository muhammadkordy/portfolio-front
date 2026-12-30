import { Component, ElementRef, OnInit, ViewChild, AfterViewInit, OnDestroy, Inject, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import * as echarts from 'echarts';
import { LanguageService } from '../core/language.service';

@Component({
  selector: 'app-commercial-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-wrapper" [dir]="lang.isArabic ? 'rtl' : 'ltr'">
      <header class="dashboard-header">
        <div class="header-left">
          <a routerLink="/" class="back-btn" [attr.aria-label]="lang.isArabic ? 'العودة' : 'Back'">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" [attr.transform]="lang.isArabic ? 'rotate(180)' : ''">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            {{ lang.isArabic ? 'العودة' : 'Back' }}
          </a>
          <div>
            <h1>{{ lang.isArabic ? 'لوحة الأداء التجاري للشركة' : 'Commercial Performance Dashboard' }}</h1>
            <p class="subtitle">{{ lang.isArabic ? 'عرض متكامل للإيرادات، والمؤشرات الإقليمية، وأداء المنتجات.' : 'Consolidated view of revenue, regional metrics, and product performance.' }}</p>
          </div>
        </div>
        <div class="header-right">
          <!-- AI Explain Button -->
          <div class="void-wrapper" style="margin-top: 0; margin-inline-end: 15px;">
            <div class="singularity"></div>
            <button class="event-horizon" (click)="openAi()">
              <svg viewBox="0 0 24 24" fill="currentColor" class="sparkle-icon" style="position: relative; z-index: 3; width: 16px; height: 16px; margin-inline-end: 8px;">
                <path d="M9 2c-.1 2.4-.6 4-1.6 5-1 .9-2.6 1.4-5 1.5.1 2.4.6 4 1.6 5 1 .9 2.6 1.4 5 1.5.1-2.4.6-4 1.6-5 1-.9 2.6-1.4 5-1.5-.1-2.4-.6-4-1.6-5-1-.9-2.6-1.4-5-1.5zM17 12c0 1.2-.3 2-1 2.5-.7.5-1.7.7-3 .8.1 1.2.3 2 1 2.5.7.5 1.7.7 3 .8.1-1.2.3-2 1-2.5.7-.5 1.7-.7 3-.8-.1-1.2-.3-2-1-2.5-.7-.5-1.7-.7-3-.8z"/>
              </svg>
              <span style="position: relative; z-index: 3;">{{ lang.isArabic ? 'تحليل بالذكاء الاصطناعي' : 'AI EXPLAIN' }}</span>
            </button>
            <div class="content">SYSTEM ONLINE</div>
          </div>

          <div class="filter-pill" [class.active]="activeYear === '2024'" (click)="setYear('2024')">{{ lang.isArabic ? 'السنة المالية 2024' : 'FY 2024' }}</div>
          <div class="filter-pill" [class.active]="activeYear === '2023'" (click)="setYear('2023')">{{ lang.isArabic ? 'السنة المالية 2023' : 'FY 2023' }}</div>

          <!-- Export Button -->
          <div class="tooltip-container">
            <div class="button-content">
              <span class="text">{{ lang.isArabic ? 'تصدير التقرير' : 'Export Report' }}</span>
              <svg class="share-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="18" cy="5" r="3"></circle>
                <circle cx="6" cy="12" r="3"></circle>
                <circle cx="18" cy="19" r="3"></circle>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
              </svg>
            </div>
            <div class="tooltip-content">
              <div class="social-icons">
                <a (click)="exportReport('pdf')" class="social-icon pdf-icon" [title]="lang.isArabic ? 'تصدير كـ PDF' : 'Export as PDF'">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                    <polyline points="10 9 9 9 8 9"></polyline>
                  </svg>
                </a>
                <a (click)="exportReport('html')" class="social-icon html-icon" [title]="lang.isArabic ? 'تصدير كـ HTML' : 'Export as HTML'">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="16 18 22 12 16 6"></polyline>
                    <polyline points="8 6 2 12 8 18"></polyline>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- Share Widget -->
      <div class="share-widget" style="margin-top: 1rem; margin-bottom: 1rem;">
        <span class="share-label">{{ lang.isArabic ? 'مشاركة التقرير:' : 'Share Report:' }}</span>
        <button class="share-btn" (click)="share('linkedin')" [attr.aria-label]="lang.isArabic ? 'مشاركة على لينكد إن' : 'Share on LinkedIn'" [title]="lang.isArabic ? 'مشاركة على لينكد إن' : 'Share on LinkedIn'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
        </button>
        <button class="share-btn" (click)="share('facebook')" [attr.aria-label]="lang.isArabic ? 'مشاركة على فيسبوك' : 'Share on Facebook'" [title]="lang.isArabic ? 'مشاركة على فيسبوك' : 'Share on Facebook'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
        </button>
        <button class="share-btn" (click)="share('whatsapp')" [attr.aria-label]="lang.isArabic ? 'مشاركة عبر واتساب' : 'Share on WhatsApp'" [title]="lang.isArabic ? 'مشاركة عبر واتساب' : 'Share on WhatsApp'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
        </button>
        <button class="share-btn" (click)="share('mail')" [attr.aria-label]="lang.isArabic ? 'مشاركة عبر البريد الإلكتروني' : 'Share via Email'" [title]="lang.isArabic ? 'مشاركة عبر البريد الإلكتروني' : 'Share via Email'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
        </button>
      </div>

      <!-- Executive Summary -->
      <div class="executive-summary glass-panel">
        <h3>{{ lang.isArabic ? 'الملخص التنفيذي' : 'Executive Summary' }}</h3>
        <p *ngIf="activeYear === '2024'">
          {{ lang.isArabic ? 
            'شهدت المحفظة التجارية في السنة المالية 2024 نمواً استثنائياً، مدفوعاً بزيادة قدرها 12.4% في إجمالي الإيرادات وانخفاض كبير في تكلفة الاستحواذ على العملاء (CAC) بنسبة 4.3%. وتستمر أمريكا الشمالية في ريادة التوزيع الإقليمي لدينا، في حين شهد قطاع برمجيات الشركات (Enterprise Software) تبنياً واسعاً. وظل رضا العملاء مرتفعاً للغاية عند 94%.' : 
            'In FY 2024, the commercial portfolio saw exceptional growth, driven by a 12.4% increase in total revenue and a significant reduction in Customer Acquisition Cost (CAC) by 4.3%. North America continues to lead our regional distribution, while our Enterprise Software tier has seen massive adoption. Customer satisfaction remains extremely high at 94%.'
          }}
        </p>
        <p *ngIf="activeYear === '2023'">
          {{ lang.isArabic ? 
            'رست السنة المالية 2023 أساساً قوياً بنمو مستقر في الإيرادات بنسبة 8.1%. وقد ركزنا بشكل كبير على تحسين مسارات المبيعات لدينا، مما أدى إلى مؤشرات مبكرة على خفض تكلفة الاستحواذ ونمو مستقر في قاعدة عملائنا النشطين من الشركات عبر الأسواق الأوروبية. وأغلق رضا العملاء عند 88%.' : 
            'FY 2023 established a strong foundation with stable 8.1% revenue growth. We focused heavily on optimizing our sales pipelines, resulting in early indicators of CAC reduction and steady growth in our active enterprise client base across the European markets. Customer satisfaction closed at 88%.'
          }}
        </p>
      </div>

      <!-- KPIs -->
      <div class="kpi-grid">
        <div class="kpi-card">
          <span class="kpi-label">{{ lang.isArabic ? 'إجمالي الإيرادات' : 'Total Revenue' }}</span>
          <span class="kpi-value">{{ metrics[activeYear].revenue }}</span>
          <span class="kpi-trend" [ngClass]="metrics[activeYear].revUp ? 'positive' : 'negative'">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <polyline [attr.points]="metrics[activeYear].revUp ? '22 7 13.5 15.5 8.5 10.5 2 17' : '22 17 13.5 8.5 8.5 13.5 2 7'"></polyline>
              <polyline [attr.points]="metrics[activeYear].revUp ? '16 7 22 7 22 13' : '16 17 22 17 22 11'"></polyline>
            </svg> 
            {{ metrics[activeYear].revGrowth }} {{ lang.isArabic ? 'مقارنة بالعام الماضي' : 'vs Last Year' }}
          </span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">{{ lang.isArabic ? 'هامش EBITDA' : 'EBITDA Margin' }}</span>
          <span class="kpi-value">{{ metrics[activeYear].margin }}</span>
          <span class="kpi-trend" [ngClass]="metrics[activeYear].marginUp ? 'positive' : 'negative'">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <polyline [attr.points]="metrics[activeYear].marginUp ? '22 7 13.5 15.5 8.5 10.5 2 17' : '22 17 13.5 8.5 8.5 13.5 2 7'"></polyline>
              <polyline [attr.points]="metrics[activeYear].marginUp ? '16 7 22 7 22 13' : '16 17 22 17 22 11'"></polyline>
            </svg> 
            {{ metrics[activeYear].marginGrowth }} {{ lang.isArabic ? 'مقارنة بالعام الماضي' : 'vs Last Year' }}
          </span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">{{ lang.isArabic ? 'تكلفة الاستحواذ (CAC)' : 'Customer Acquisition Cost' }}</span>
          <span class="kpi-value">{{ metrics[activeYear].cac }}</span>
          <span class="kpi-trend" [ngClass]="metrics[activeYear].cacUp ? 'positive' : 'negative'">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <polyline [attr.points]="metrics[activeYear].cacUp ? '22 7 13.5 15.5 8.5 10.5 2 17' : '22 17 13.5 8.5 8.5 13.5 2 7'"></polyline>
              <polyline [attr.points]="metrics[activeYear].cacUp ? '16 7 22 7 22 13' : '16 17 22 17 22 11'"></polyline>
            </svg> 
            {{ metrics[activeYear].cacGrowth }} {{ lang.isArabic ? 'مقارنة بالعام الماضي' : 'vs Last Year' }}
          </span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">{{ lang.isArabic ? 'العملاء النشطون' : 'Active Enterprise Clients' }}</span>
          <span class="kpi-value">{{ metrics[activeYear].clients }}</span>
          <span class="kpi-trend" [ngClass]="metrics[activeYear].clientsUp ? 'positive' : 'negative'">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <polyline [attr.points]="metrics[activeYear].clientsUp ? '22 7 13.5 15.5 8.5 10.5 2 17' : '22 17 13.5 8.5 8.5 13.5 2 7'"></polyline>
              <polyline [attr.points]="metrics[activeYear].clientsUp ? '16 7 22 7 22 13' : '16 17 22 17 22 11'"></polyline>
            </svg> 
            {{ metrics[activeYear].clientsGrowth }} {{ lang.isArabic ? 'مقارنة بالعام الماضي' : 'vs Last Year' }}
          </span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">{{ lang.isArabic ? 'معدل الحفاظ على الإيرادات (NRR)' : 'Net Revenue Retention (NRR)' }}</span>
          <span class="kpi-value">{{ metrics[activeYear].nrr }}</span>
          <span class="kpi-trend" [ngClass]="metrics[activeYear].nrrUp ? 'positive' : 'negative'">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <polyline [attr.points]="metrics[activeYear].nrrUp ? '22 7 13.5 15.5 8.5 10.5 2 17' : '22 17 13.5 8.5 8.5 13.5 2 7'"></polyline>
              <polyline [attr.points]="metrics[activeYear].nrrUp ? '16 7 22 7 22 13' : '16 17 22 17 22 11'"></polyline>
            </svg> 
            {{ metrics[activeYear].nrrGrowth }} {{ lang.isArabic ? 'مقارنة بالعام الماضي' : 'vs Last Year' }}
          </span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">{{ lang.isArabic ? 'متوسط قيمة العقد (ACV)' : 'Average Contract Value (ACV)' }}</span>
          <span class="kpi-value">{{ metrics[activeYear].acv }}</span>
          <span class="kpi-trend" [ngClass]="metrics[activeYear].acvUp ? 'positive' : 'negative'">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <polyline [attr.points]="metrics[activeYear].acvUp ? '22 7 13.5 15.5 8.5 10.5 2 17' : '22 17 13.5 8.5 8.5 13.5 2 7'"></polyline>
              <polyline [attr.points]="metrics[activeYear].acvUp ? '16 7 22 7 22 13' : '16 17 22 17 22 11'"></polyline>
            </svg> 
            {{ metrics[activeYear].acvGrowth }} {{ lang.isArabic ? 'مقارنة بالعام الماضي' : 'vs Last Year' }}
          </span>
        </div>
      </div>

      <!-- Charts Grid -->
      <div class="charts-grid">
        <div class="chart-card span-2 rev-card">
          <div class="rev-head">
            <div>
              <h3>{{ lang.isArabic ? 'الإيرادات الشهرية' : 'Monthly revenue' }}</h3>
              <p class="rev-sum">
                {{ lang.isArabic ? 'إجمالي السنة المالية ' + activeYear + ': ' : 'FY ' + activeYear + ' total: ' }}<strong dir="ltr">{{ money(revTotal()) }}</strong>
                · {{ lang.isArabic ? 'أفضل شهر: ' : 'Best month: ' }}<strong>{{ monthName(revBestMonth()) }}</strong>
              </p>
            </div>
            <ul class="rev-legend" aria-hidden="true">
              <li><i class="lg-actual"></i>{{ lang.isArabic ? 'فعلي' : 'Actual' }}</li>
              <li *ngIf="hasForecast()"><i class="lg-fc"></i>{{ lang.isArabic ? 'توقّع' : 'Forecast' }}</li>
              <li><i class="lg-avg"></i>{{ lang.isArabic ? 'المتوسط' : 'Average' }}</li>
            </ul>
          </div>
          <div class="chart-container" #revenueChart></div>
          <p class="rev-note" *ngIf="hasForecast()">
            {{ lang.isArabic
              ? 'التوقّع لأول 3 شهور من ' + (+activeYear + 1) + ' محسوب بخط اتجاه بسيط لشهور ' + activeYear + '، وليس رقمًا فعليًا.'
              : 'Forecast for the first 3 months of ' + (+activeYear + 1) + ' uses a simple linear trend of ' + activeYear + '; it is not actual data.' }}
          </p>
        </div>

        <div class="chart-card">
          <h3>{{ lang.isArabic ? 'معدل رضا العملاء (CSAT)' : 'Customer Satisfaction (CSAT)' }}</h3>
          <div class="chart-container" #gaugeChart></div>
        </div>

        <div class="chart-card span-2">
          <h3>{{ lang.isArabic ? 'التوزيع الإقليمي الجغرافي' : 'Regional Distribution' }}</h3>
          <div class="chart-container" #regionChart></div>
        </div>

        <div class="chart-card">
          <h3>{{ lang.isArabic ? 'مصفوفة مؤشرات الأداء' : 'Performance Metrics' }}</h3>
          <div class="chart-container" #radarChart></div>
        </div>

        <div class="chart-card span-3">
          <h3>{{ lang.isArabic ? 'أداء قطاعات المنتجات الفردية' : 'Product Category Performance' }}</h3>
          <div class="chart-container" #productChart></div>
        </div>
      </div>

      <!-- Contact CTA Section -->
      <div class="cta-section">
        <div class="cta-card glass interactive-card">
          <div class="background"></div>
          <div class="box box1"></div>
          <div class="box box2"></div>
          <div class="box box3"></div>
          <div class="cta-inner">
            <div class="cta-text-block">
              <div class="section-badge" style="margin-bottom: 1rem;">{{ lang.isArabic ? 'تواصل معي' : 'Contact Me' }}</div>
              <h2 class="cta-title">{{ lang.isArabic ? 'هل هذا التحليل ينطبق على مشروعك؟' : 'Does this analysis apply to your project?' }}</h2>
              <p class="cta-desc">{{ lang.isArabic ? 'لنناقش كيف تُترجم هذه الرؤى إلى خطوات عملية تناسب عملياتك وأهدافك التجارية المحددة. الاستشارة الأولى مجانية.' : 'Let’s discuss how to translate these insights into actionable steps tailored to your operations and commercial goals. First consultation is free.' }}</p>
            </div>
            <div class="cta-buttons">
              <a href="https://wa.me/201000969003" target="_blank" class="cta-btn cta-btn--primary">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                {{ lang.isArabic ? 'واتساب' : 'WhatsApp' }}
              </a>
              <a href="mailto:muhammadkordy98@gmail.com" class="cta-btn cta-btn--secondary">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                {{ lang.isArabic ? 'إيميل' : 'Email' }}
              </a>
              <a href="https://linkedin.com/in/mohammed-kordy-" target="_blank" class="cta-btn cta-btn--secondary">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                {{ lang.isArabic ? 'لينكد إن' : 'LinkedIn' }}
              </a>
            </div>
          </div>
        </div>
        <div class="report-footer-note">
          <p>{{ lang.isArabic ? 'هذا التقرير مُنشأ بشكل ديناميكي. التوقعات مبنية على خوارزميات داخلية ومصادر بيانات خارجية معتمدة.' : 'This report is dynamically generated. Projections are based on internal algorithms and verified external data sources.' }}</p>
          <p>© {{ currentYear }} {{ lang.isArabic ? 'محمد كردي. جميع الحقوق محفوظة.' : 'Muhammad Kordy. All rights reserved.' }}</p>
        </div>
      </div>
    </div>

    <!-- رفيقك الذكي، AI COMPANION MODAL -->
    <div class="ai-modal-overlay" *ngIf="aiExplanationActive">
      <div class="ai-modal-border"></div>
      <div class="ai-modal glass" [dir]="lang.isArabic ? 'rtl' : 'ltr'">
        <div class="ai-header">
          <div class="ai-title-wrap">
            <div class="ai-icon-glow">
              <svg viewBox="0 0 80 64" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 24px; height: 24px;">
                <defs><linearGradient id="mk-gold-ai-comm" x1="0" y1="0" x2="80" y2="64"><stop offset="0" stop-color="#E7CF9E"/><stop offset="1" stop-color="#B8945A"/></linearGradient></defs>
                <path d="M 12 48 V 24 L 20 16 L 28 24 L 36 16 L 44 24 V 48 L 36 40 V 28 L 28 36 L 20 28 V 40 Z" fill="url(#mk-gold-ai-comm)"/>
                <path d="M 50 48 V 16 H 58 V 28 L 68 18 H 76 L 64 30 L 76 48 H 68 L 58 34 V 48 Z" fill="url(#mk-gold-ai-comm)"/>
              </svg>
            </div>
            <div>
              <h3 class="ai-title">{{ lang.isArabic ? 'رفيقك الذكي' : 'MK Intelligence Engine' }}</h3>
              <span class="ai-subtitle">{{ lang.isArabic ? 'محلل لوحات التحكم' : 'Dashboard Analyst' }}</span>
            </div>
          </div>
          <button class="ai-close-btn" (click)="closeExplanation()" [attr.aria-label]="lang.isArabic ? 'إغلاق' : 'Close'">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="ai-body">
          <div class="chat-container">
            <div *ngFor="let msg of chatMessages; let last = last" class="chat-message" [ngClass]="msg.role === 'ai' ? 'ai-msg' : 'user-msg'">
              <div class="msg-avatar">
                <span *ngIf="msg.role === 'user'">{{ lang.isArabic ? 'أنت' : 'You' }}</span>
                <svg *ngIf="msg.role === 'ai'" viewBox="0 0 80 64" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:16px;height:16px;">
                  <path d="M 12 48 V 24 L 20 16 L 28 24 L 36 16 L 44 24 V 48 L 36 40 V 28 L 28 36 L 20 28 V 40 Z" fill="currentColor"/><path d="M 50 48 V 16 H 58 V 28 L 68 18 H 76 L 64 30 L 76 48 H 68 L 58 34 V 48 Z" fill="currentColor"/>
                </svg>
              </div>
              <div class="msg-content">
                <div style="white-space: pre-line;">{{ msg.content }}</div>
                <div *ngIf="last && msg.role === 'ai' && !isTyping && msg.actions" class="msg-actions">
                  <button *ngFor="let action of msg.actions" class="msg-action-btn" (click)="chatInput.value = action; chatInput.focus()">
                    {{ action }}
                  </button>
                </div>
              </div>
            </div>
            <div class="typing-indicator" *ngIf="isTyping">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>
        <div class="ai-footer">
          <div class="chat-input-wrapper">
            <input #chatInput type="text" 
                   [placeholder]="lang.isArabic ? 'اسأل رفيقك الذكي عن أي شيء في التقرير...' : 'Ask your smart companion anything about the report...'"
                   (keyup.enter)="sendMessage(chatInput)"
                   [disabled]="isTyping">
            <button class="chat-send-btn" (click)="sendMessage(chatInput)" [disabled]="isTyping">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" [attr.transform]="lang.isArabic ? 'rotate(180)' : ''"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      background: #090C16;
      color: #E2E8F0;
      font-family: 'Inter', sans-serif;
    }
    .dashboard-wrapper {
      padding: 2rem;
      max-width: 1600px;
      margin: 0 auto;
    }
    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 2rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      padding-bottom: 1.5rem;
    }
    .header-left {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .back-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      color: #B8945A;
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
      transition: color 0.2s ease;
    }
    .back-btn:hover { color: #E7CF9E; }
    
    h1 {
      margin: 0 0 0.5rem 0;
      font-size: 1.8rem;
      font-weight: 600;
      color: #F8FAFC;
      letter-spacing: -0.02em;
    }
    .subtitle {
      margin: 0;
      color: #94A3B8;
      font-size: 0.95rem;
    }
    .header-right {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }
    .filter-pill {
      padding: 0.5rem 1rem;
      border-radius: 20px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      font-size: 0.85rem;
      color: #94A3B8;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .filter-pill.active {
      background: rgba(200, 169, 110, 0.15);
      border-color: #B8945A;
      color: #E7CF9E;
    }

    /* Export Button Styles */
    .tooltip-container {
      position: relative;
      display: inline-block;
      font-family: "Inter", sans-serif;
      overflow: visible;
      margin-left: 1rem;
    }
    .button-content {
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #1f2937, #0f172a);
      color: white;
      padding: 10px 20px;
      border-radius: 50px;
      border: 1px solid rgba(184, 148, 90, 0.4);
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
      position: relative;
      z-index: 10;
      overflow: hidden;
    }
    .button-content::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(135deg, rgba(184, 148, 90, 0.2), rgba(216, 185, 120, 0.2));
      filter: blur(15px);
      opacity: 0;
      transition: opacity 0.5s ease;
      z-index: -1;
    }
    .button-content:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(184, 148, 90, 0.2);
      border-color: #B8945A;
    }
    .button-content:hover::before { opacity: 1; }
    .text {
      font-size: 14px;
      font-weight: 600;
      letter-spacing: 0.5px;
      margin-right: 8px;
    }
    .share-icon {
      width: 18px;
      height: 18px;
      transition: transform 0.4s ease, filter 0.4s ease;
    }
    .button-content:hover .share-icon {
      transform: rotate(15deg) scale(1.1);
      filter: drop-shadow(0 0 5px rgba(255, 255, 255, 0.5));
    }
    .tooltip-content {
      position: absolute;
      top: calc(100% + 15px);
      left: 50%;
      transform: translateX(-50%) translateY(-10px) scale(0.95);
      background: rgba(15, 23, 42, 0.8);
      backdrop-filter: blur(15px);
      -webkit-backdrop-filter: blur(15px);
      border: 1px solid rgba(184, 148, 90, 0.3);
      padding: 12px;
      border-radius: 16px;
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3);
      opacity: 0;
      visibility: hidden;
      transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
      z-index: 100;
    }
    .tooltip-container:hover .tooltip-content {
      opacity: 1;
      visibility: visible;
      transform: translateX(-50%) translateY(0) scale(1);
    }
    .tooltip-content::before {
      content: "";
      position: absolute;
      top: -6px;
      left: 50%;
      transform: translateX(-50%) rotate(45deg);
      width: 12px;
      height: 12px;
      background: rgba(15, 23, 42, 0.8);
      border-top: 1px solid rgba(184, 148, 90, 0.3);
      border-left: 1px solid rgba(184, 148, 90, 0.3);
      z-index: -1;
    }
    .social-icons {
      display: flex;
      gap: 12px;
    }
    .social-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.05);
      color: #94A3B8;
      text-decoration: none;
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
      cursor: pointer;
    }
    .social-icon::before {
      content: "";
      position: absolute;
      inset: 0;
      background: inherit;
      filter: blur(8px);
      opacity: 0;
      transition: opacity 0.3s ease;
    }
    .social-icon:hover {
      transform: translateY(-3px);
      color: #fff;
    }
    .social-icon:hover::before { opacity: 1; }
    .social-icon svg {
      width: 18px;
      height: 18px;
      position: relative;
      z-index: 1;
      transition: transform 0.3s ease;
    }
    .social-icon:hover svg { transform: scale(1.1); }
    .pdf-icon:hover {
      background: rgba(220, 38, 38, 0.2);
      color: #ef4444;
      box-shadow: 0 0 15px rgba(220, 38, 38, 0.4);
    }
    .html-icon:hover {
      background: rgba(249, 115, 22, 0.2);
      color: #f97316;
      box-shadow: 0 0 15px rgba(249, 115, 22, 0.4);
    }

    .executive-summary {
      background: linear-gradient(135deg, rgba(15, 23, 42, 0.6), rgba(30, 41, 59, 0.6));
      border: 1px solid rgba(184, 148, 90, 0.3);
      border-radius: 12px;
      padding: 1.5rem 2rem;
      margin-bottom: 2rem;
      backdrop-filter: blur(10px);
    }
    .executive-summary h3 {
      color: #E7CF9E;
      margin-top: 0;
      margin-bottom: 0.5rem;
      font-size: 1.1rem;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    .executive-summary p {
      color: #CBD5E1;
      margin: 0;
      line-height: 1.6;
      font-size: 1.05rem;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }
    .kpi-card {
      background: #0E121B;
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 12px;
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      position: relative;
      overflow: hidden;
    }
    .kpi-card::before {
      content: '';
      position: absolute;
      top: 0; left: 0; width: 100%; height: 3px;
      background: linear-gradient(90deg, #E7CF9E, #B8945A);
      opacity: 0;
      transition: opacity 0.3s ease;
    }
    .kpi-card:hover::before { opacity: 1; }
    
    .kpi-label {
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #64748B;
      margin-bottom: 0.5rem;
    }
    .kpi-value {
      font-size: 2.2rem;
      font-weight: 700;
      color: #F8FAFC;
      margin-bottom: 0.5rem;
      font-family: var(--font-head, 'Space Grotesk'), sans-serif;
    }
    .kpi-trend {
      font-size: 0.85rem;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }
    .kpi-trend.positive { color: #10B981; }
    .kpi-trend.negative { color: #EF4444; }

    .rev-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; margin-bottom: 4px; }
    .rev-head h3 { margin-bottom: 4px !important; }
    .rev-sum { margin: 0; font-size: 0.82rem; color: #94A3B8; }
    .rev-sum strong { color: #F8FAFC; font-weight: 600; }
    .rev-legend { list-style: none; display: flex; gap: 14px; margin: 4px 0 0; padding: 0; font-size: 0.75rem; color: #94A3B8; }
    .rev-legend li { display: inline-flex; align-items: center; gap: 6px; }
    .rev-legend i { display: inline-block; width: 12px; height: 12px; border-radius: 3px; }
    .lg-actual { background: linear-gradient(180deg, #E7CF9E, #B8945A); }
    .lg-fc { border: 1.5px dashed #D8B978; background: repeating-linear-gradient(-45deg, rgba(216,185,120,.45) 0 2px, transparent 2px 5px); }
    .lg-avg { height: 0 !important; border-top: 2px dashed #7DD3C0; border-radius: 0 !important; }
    .rev-note { margin: 6px 0 0; font-size: 0.72rem; color: #64748B; }
    .charts-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
    }
    .chart-card {
      background: #0E121B;
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 12px;
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
    }
    .chart-card h3 {
      margin: 0 0 1.5rem 0;
      font-size: 1rem;
      font-weight: 500;
      color: #CBD5E1;
    }
    .span-2 { grid-column: span 2; }
    .span-3 { grid-column: span 3; }
    
    .chart-container {
      width: 100%;
      height: 350px;
      flex: 1;
    }

    @media (max-width: 1024px) {
      .charts-grid { grid-template-columns: 1fr; }
      .span-2, .span-3 { grid-column: span 1; }
    }

    /* Void Wrapper & AI Button Styles */
    .void-wrapper {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .void-wrapper .singularity {
      position: absolute;
      bottom: 50px;
      width: 60px;
      height: 60px;
      background: #000;
      border-radius: 50%;
      opacity: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
      transform: translateY(40px) scale(0.1);
    }
    .void-wrapper .content {
      opacity: 0;
      transition: 0.3s;
      color: #fff;
      font-family: "Syncopate", sans-serif;
      font-size: 0.6rem;
      letter-spacing: 2px;
      text-shadow: 0 0 10px #fff;
      position: absolute;
      top: 110%;
      white-space: nowrap;
    }
    .void-wrapper .event-horizon {
      position: relative;
      z-index: 2;
      padding: 8px 16px;
      background: #000;
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 50px;
      cursor: pointer;
      font-family: var(--font-sans);
      font-size: 0.85rem;
      font-weight: 600;
      letter-spacing: 1px;
      overflow: hidden;
      display: flex;
      align-items: center;
      transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 0 15px rgba(0, 0, 0, 0.3), inset 0 0 10px rgba(0, 0, 0, 0.3);
    }
    .void-wrapper .event-horizon::before {
      content: "";
      position: absolute;
      inset: -2px;
      background: conic-gradient(from 0deg, transparent, var(--gold, #D8B978), transparent);
      animation: rotate 4s linear infinite;
      opacity: 0;
      transition: opacity 0.3s;
    }
    .void-wrapper .event-horizon::after {
      content: "";
      position: absolute;
      inset: 2px;
      background: #000;
      border-radius: 50px;
      z-index: 1;
    }
    .void-wrapper:hover .event-horizon::before {
      opacity: 1;
    }
    .void-wrapper:hover .event-horizon {
      transform: translateY(-2px);
      box-shadow: 0 0 20px rgba(216, 185, 120, 0.3), inset 0 0 15px rgba(216, 185, 120, 0.15);
      border-color: var(--gold, #D8B978);
      letter-spacing: 2px;
    }
    .void-wrapper:hover .content {
      opacity: 1;
      transform: translateY(5px);
    }
    @keyframes rotate {
      100% {
        transform: rotate(360deg);
      }
    }
  `]
})
export class CommercialDashboardComponent implements AfterViewInit, OnDestroy {
  lang = inject(LanguageService);
  currentYear = new Date().getFullYear();

  // AI State
  aiExplanationActive = false;
  chatMessages: { role: string, content: string, actions?: any[] }[] = [];
  isTyping = false;
  chatInput = '';

  @ViewChild('revenueChart') revenueChartRef!: ElementRef;
  @ViewChild('regionChart') regionChartRef!: ElementRef;
  @ViewChild('productChart') productChartRef!: ElementRef;
  @ViewChild('radarChart') radarChartRef!: ElementRef;
  @ViewChild('gaugeChart') gaugeChartRef!: ElementRef;

  private revenueChartInst: any;
  private regionChartInst: any;
  private productChartInst: any;
  private radarChartInst: any;
  private gaugeChartInst: any;
  private resizeListener: any;

  activeYear: '2024' | '2023' = '2024';

  metrics: Record<'2024' | '2023', any> = {
    '2024': {
      revenue: '$24.8M', revGrowth: '+12.4%', revUp: true,
      margin: '18.2%', marginGrowth: '+2.1%', marginUp: true,
      cac: '$1,240', cacGrowth: '-4.3%', cacUp: false,
      clients: '1,402', clientsGrowth: '+8.9%', clientsUp: true,
      nrr: '118.4%', nrrGrowth: '+3.1%', nrrUp: true,
      acv: '$42.5K', acvGrowth: '+8.4%', acvUp: true
    },
    '2023': {
      revenue: '$22.0M', revGrowth: '+8.1%', revUp: true,
      margin: '16.1%', marginGrowth: '+1.5%', marginUp: true,
      cac: '$1,300', cacGrowth: '-2.1%', cacUp: false,
      clients: '1,287', clientsGrowth: '+5.4%', clientsUp: true,
      nrr: '115.3%', nrrGrowth: '+2.4%', nrrUp: true,
      acv: '$39.2K', acvGrowth: '+6.1%', acvUp: true
    }
  };

  chartData: Record<'2024' | '2023', any> = {
    '2024': {
      revenue: [1.2, 1.4, 1.3, 1.8, 2.1, 2.4, 2.2, 2.5, 2.7, 2.4, 2.9, 3.1],
      product: [8500, 6200, 4100, 3800, 2200],
      region: [
        { name: 'North America', value: [-100, 40, 35] },
        { name: 'Europe', value: [15, 50, 25] },
        { name: 'APAC', value: [110, 20, 20] },
        { name: 'MENA', value: [45, 25, 20] }
      ],
      radar: [85, 90, 75, 88, 92, 80],
      csat: 94
    },
    '2023': {
      revenue: [1.0, 1.1, 1.3, 1.2, 1.5, 1.7, 1.8, 1.9, 2.0, 2.2, 2.5, 2.8],
      product: [7100, 5800, 3600, 2900, 1500],
      region: [
        { name: 'North America', value: [-100, 40, 40] },
        { name: 'Europe', value: [15, 50, 30] },
        { name: 'APAC', value: [110, 20, 15] },
        { name: 'MENA', value: [45, 25, 15] }
      ],
      radar: [70, 80, 60, 75, 85, 70],
      csat: 88
    }
  };

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  setYear(year: '2024' | '2023') {
    this.activeYear = year;
    this.updateChartsData();
  }

  ngAfterViewInit(): void {
    if (typeof window !== 'undefined') {
      setTimeout(() => {
        try {
          if (!this.revenueChartRef || !this.revenueChartRef.nativeElement) {
             throw new Error('revenueChartRef is undefined or missing nativeElement. ViewChild failed to bind.');
          }
          
          this.revenueChartRef.nativeElement.style.minHeight = '350px';
          this.regionChartRef.nativeElement.style.minHeight = '350px';
          this.productChartRef.nativeElement.style.minHeight = '350px';
          if (this.radarChartRef) this.radarChartRef.nativeElement.style.minHeight = '350px';
          if (this.gaugeChartRef) this.gaugeChartRef.nativeElement.style.minHeight = '350px';

          this.initRevenueChart();
          this.initRegionChart();
          this.initProductChart();
          if (this.radarChartRef) this.initRadarChart();
          if (this.gaugeChartRef) this.initGaugeChart();
        } catch (error: any) {
          console.error(error);
        }
      }, 500);

      this.resizeListener = () => {
        if (this.revenueChartInst) this.revenueChartInst.resize();
        if (this.regionChartInst) this.regionChartInst.resize();
        if (this.productChartInst) this.productChartInst.resize();
        if (this.radarChartInst) this.radarChartInst.resize();
        if (this.gaugeChartInst) this.gaugeChartInst.resize();
      };
      window.addEventListener('resize', this.resizeListener);
    }
  }

  ngOnDestroy(): void {
    if (this.resizeListener && typeof window !== 'undefined') {
      window.removeEventListener('resize', this.resizeListener);
    }
    this.langSub?.unsubscribe();
    if (this.revenueChartInst) this.revenueChartInst.dispose();
    if (this.regionChartInst) this.regionChartInst.dispose();
    if (this.productChartInst) this.productChartInst.dispose();
    if (this.radarChartInst) this.radarChartInst.dispose();
    if (this.gaugeChartInst) this.gaugeChartInst.dispose();
  }

  updateChartsData() {
    if (this.revenueChartInst) {
      this.revenueChartInst.setOption(this.revenueOption(), true);
    }
    if (this.productChartInst) {
      this.productChartInst.setOption({
        series: [{ data: this.chartData[this.activeYear].product }]
      });
    }
    if (this.regionChartInst) {
      this.regionChartInst.setOption({
        series: [{ data: this.chartData[this.activeYear].region }]
      });
    }
    if (this.radarChartInst) {
      this.radarChartInst.setOption({
        series: [{ data: [{ value: this.chartData[this.activeYear].radar, name: 'Performance' }] }]
      });
    }
    if (this.gaugeChartInst) {
      this.gaugeChartInst.setOption({
        series: [{ data: [{ value: this.chartData[this.activeYear].csat, name: 'CSAT' }] }]
      });
    }
  }

  async exportReport(format: 'pdf' | 'html') {
    if (format === 'pdf') {
      window.print();
    } else if (format === 'html') {
      const dashboardElement = document.querySelector('.dashboard-wrapper') as HTMLElement;
      if (!dashboardElement) return;
      const clone = dashboardElement.cloneNode(true) as HTMLElement;
      
      let cssText = '';
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          if (sheet.href && sheet.href.startsWith(window.location.origin)) {
            const res = await fetch(sheet.href);
            cssText += await res.text() + '\\n';
          } else {
            Array.from(sheet.cssRules).forEach(rule => { cssText += rule.cssText + '\\n'; });
          }
        } catch(e) {}
      }
      document.head.querySelectorAll('style').forEach(style => { cssText += style.innerHTML + '\\n'; });

      const originalChartContainers = Array.from(dashboardElement.querySelectorAll('[_echarts_instance_]'));
      const clonedChartContainers = Array.from(clone.querySelectorAll('[_echarts_instance_]'));
      
      for (let i = 0; i < originalChartContainers.length; i++) {
        const chart = echarts.getInstanceByDom(originalChartContainers[i] as HTMLElement);
        if (chart) {
          const base64Url = chart.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: 'transparent' });
          const img = document.createElement('img');
          img.src = base64Url;
          img.style.width = '100%';
          img.style.height = '100%';
          img.style.objectFit = 'contain';
          img.style.display = 'block';
          clonedChartContainers[i].innerHTML = '';
          clonedChartContainers[i].appendChild(img);
        }
      }

      const exportBtn = clone.querySelector('.tooltip-container') as HTMLElement;
      if (exportBtn) exportBtn.style.display = 'none';

      const htmlContent = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <title>Commercial Dashboard Export</title>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
          <style>
            ${cssText}
            body, html { background-color: #090C16; color: #E2E8F0; font-family: 'Inter', sans-serif; margin: 0; padding: 0; min-height: 100vh; }
          </style>
        </head>
        <body>
          ${clone.outerHTML}
        </body>
        </html>
      `;

      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Commercial_Dashboard.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  }

  /* ---------- Monthly revenue: actual vs forecast, average line, year-on-year in the tooltip ---------- */
  private readonly MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  private readonly MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  private readonly FORECAST_MONTHS = 3;
  private langSub?: { unsubscribe(): void };

  monthName(i: number): string {
    return (this.lang.isArabic ? this.MONTHS_AR : this.MONTHS_EN)[i % 12];
  }
  money(m: number): string {
    return '$' + (Math.round(m * 10) / 10).toFixed(1) + 'M';
  }
  private actual(): number[] { return this.chartData[this.activeYear].revenue; }
  private previous(): number[] | null {
    const prev = String(+this.activeYear - 1) as '2024' | '2023';
    return this.chartData[prev]?.revenue ?? null;
  }
  revTotal(): number { return this.actual().reduce((a, b) => a + b, 0); }
  revBestMonth(): number { const a = this.actual(); return a.indexOf(Math.max(...a)); }
  /** Forecast only after the latest full year: there is no later actual data to show. */
  hasForecast(): boolean {
    const years = Object.keys(this.chartData).map(Number);
    return +this.activeYear === Math.max(...years);
  }
  /** Least-squares straight line through the year's 12 months, extended a few months. */
  private forecast(): number[] {
    const y = this.actual(); const n = y.length;
    const mx = (n - 1) / 2, my = y.reduce((a, b) => a + b, 0) / n;
    let num = 0, den = 0;
    y.forEach((v, i) => { num += (i - mx) * (v - my); den += (i - mx) ** 2; });
    const slope = num / den, icpt = my - slope * mx;
    return Array.from({ length: this.FORECAST_MONTHS }, (_, k) => Math.max(0, Math.round((icpt + slope * (n + k)) * 100) / 100));
  }
  private stripes(): any {
    const c = document.createElement('canvas'); c.width = c.height = 8;
    const x = c.getContext('2d')!;
    x.strokeStyle = 'rgba(216,185,120,0.55)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(0, 8); x.lineTo(8, 0); x.moveTo(-2, 2); x.lineTo(2, -2); x.moveTo(6, 10); x.lineTo(10, 6); x.stroke();
    return { image: c, repeat: 'repeat' };
  }

  private revenueOption(): echarts.EChartsOption {
    const ar = this.lang.isArabic;
    const act = this.actual(), prev = this.previous();
    const fc = this.hasForecast() ? this.forecast() : [];
    const year = +this.activeYear;
    const labels = [...act.map((_, i) => this.monthName(i)), ...fc.map((_, k) => this.monthName(k) + ' ' + String(year + 1).slice(2))];
    const avg = act.reduce((a, b) => a + b, 0) / act.length;
    const gold = new echarts.graphic.LinearGradient(0, 0, 0, 1, [
      { offset: 0, color: '#E7CF9E' }, { offset: 1, color: 'rgba(184,148,90,0.55)' },
    ]);
    const fmtPct = (v: number) => (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(1) + '%';

    return {
      backgroundColor: 'transparent',
      textStyle: { fontFamily: 'Inter, "Thmanyah Sans", sans-serif' },
      animationDuration: 900,
      animationEasing: 'cubicOut',
      grid: { left: 8, right: 16, bottom: 8, top: 28, containLabel: true },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(216,185,120,0.08)' } },
        backgroundColor: 'rgba(11,15,28,0.96)',
        borderColor: 'rgba(216,185,120,0.35)',
        textStyle: { color: '#F8FAFC' },
        extraCssText: 'border-radius:10px;padding:10px 12px;min-width:170px;' + (ar ? 'direction:rtl;text-align:right;' : ''),
        formatter: (ps: any) => {
          const p = (Array.isArray(ps) ? ps : [ps]).find((x: any) => x.value != null && x.value !== '-');
          if (!p) return '';
          const i = p.dataIndex as number;
          const isFc = i >= act.length;
          const v = isFc ? fc[i - act.length] : act[i];
          const yr = isFc ? year + 1 : year;
          const base = isFc ? act[i - act.length] : prev ? prev[i] : null;
          const yoy = base ? (v - base) / base : null;
          const tag = isFc ? `<span style="margin-inline-start:6px;padding:1px 6px;border-radius:5px;background:rgba(216,185,120,.18);color:#E7CF9E;font-size:11px">${ar ? 'توقّع' : 'Forecast'}</span>` : '';
          const row = (k: string, val: string, color = '#F8FAFC') =>
            `<div style="display:flex;justify-content:space-between;gap:16px;margin-top:4px"><span style="color:#94A3B8">${k}</span><b style="color:${color}" dir="ltr">${val}</b></div>`;
          return `<div style="font-weight:600">${this.monthName(i % 12)} ${yr}${tag}</div>` +
            row(ar ? 'الإيرادات' : 'Revenue', this.money(v)) +
            row(ar ? 'مقارنة بالسنة السابقة' : 'vs last year', yoy == null ? '-' : fmtPct(yoy), yoy == null ? '#94A3B8' : yoy >= 0 ? '#34D399' : '#F87171') +
            row(ar ? 'مقارنة بالمتوسط' : 'vs average', fmtPct((v - avg) / avg), '#CBD5E1');
        },
      },
      xAxis: {
        type: 'category',
        data: labels,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
        axisLabel: { color: '#94A3B8', fontSize: ar ? 10 : 11, interval: 0, hideOverlap: false },
      },
      yAxis: {
        type: 'value',
        splitNumber: 4,
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)', type: 'dashed' } },
        axisLabel: { color: '#94A3B8', formatter: (v: number) => '$' + v + 'M' },
      },
      series: [
        {
          name: ar ? 'فعلي' : 'Actual',
          type: 'bar',
          barWidth: '46%',
          data: [...act, ...fc.map(() => '-')] as any,
          itemStyle: { color: gold, borderRadius: [6, 6, 0, 0] },
          emphasis: { itemStyle: { color: '#F1DDB3', shadowBlur: 14, shadowColor: 'rgba(216,185,120,0.45)' } },
          markLine: {
            silent: true,
            symbol: 'none',
            lineStyle: { color: '#7DD3C0', type: 'dashed', width: 1.5 },
            label: { color: '#7DD3C0', fontSize: 11, position: ar ? 'insideStartTop' : 'insideEndTop', formatter: () => (ar ? 'المتوسط ' : 'avg ') + '\u2066' + this.money(avg) + '\u2069' },
            data: [{ yAxis: Math.round(avg * 100) / 100 }],
          },
        },
        {
          name: ar ? 'توقّع' : 'Forecast',
          type: 'bar',
          barWidth: '46%',
          barGap: '-100%',
          data: [...act.map(() => '-'), ...fc] as any,
          itemStyle: { color: fc.length ? this.stripes() : 'transparent', borderColor: '#D8B978', borderType: 'dashed', borderWidth: 1.5, borderRadius: [6, 6, 0, 0] },
          emphasis: { itemStyle: { borderColor: '#F1DDB3' } },
        },
      ],
    };
  }

  private initRevenueChart() {
    this.revenueChartInst = echarts.init(this.revenueChartRef.nativeElement);
    this.revenueChartInst.setOption(this.revenueOption());
    this.langSub = this.lang.currentLang$.subscribe(() => this.revenueChartInst?.setOption(this.revenueOption(), true));
  }

  private async initRegionChart() {
    this.regionChartInst = echarts.init(this.regionChartRef.nativeElement);
    
    this.regionChartInst.showLoading({
      text: 'Loading Map...',
      color: '#D8B978',
      textColor: '#94A3B8',
      maskColor: 'rgba(14, 18, 27, 0.8)'
    });

    try {
      const response = await fetch('https://fastly.jsdelivr.net/npm/echarts@4.9.0/map/json/world.json');
      const worldJson = await response.json();
      echarts.registerMap('world', worldJson);

      const option: echarts.EChartsOption = {
        backgroundColor: 'transparent',
        textStyle: { fontFamily: 'Inter, sans-serif' },
        tooltip: {
          trigger: 'item',
          backgroundColor: 'rgba(15, 15, 15, 0.9)',
          borderColor: 'rgba(255,255,255,0.1)',
          textStyle: { color: '#fff' },
          formatter: function (params: any) {
            if (!params.value) return '';
            return `<div style="font-weight:600">${params.name}</div>
                    <div style="color:#D8B978">${params.value[2]}% of Revenue</div>`;
          }
        },
        geo: {
          map: 'world',
          roam: true,
          zoom: 1.2,
          itemStyle: {
            areaColor: '#1f2937',
            borderColor: '#0f172a',
            borderWidth: 1
          },
          emphasis: {
            itemStyle: {
              areaColor: '#374151',
              borderColor: '#D8B978'
            },
            label: { show: false }
          }
        },
        series: [
          {
            name: 'Regional Revenue',
            type: 'effectScatter',
            coordinateSystem: 'geo',
            data: this.chartData[this.activeYear].region,
            symbolSize: function (val: any) {
              return val[2] * 0.8;
            },
            showEffectOn: 'render',
            rippleEffect: {
              brushType: 'stroke',
              scale: 4
            },
            itemStyle: {
              color: '#D8B978',
              shadowBlur: 10,
              shadowColor: 'rgba(216, 185, 120, 0.5)'
            },
            label: {
              formatter: '{b}',
              position: 'right',
              show: false
            },
            emphasis: {
              label: {
                show: true,
                color: '#fff',
                fontWeight: 'bold'
              }
            }
          }
        ]
      };
      
      this.regionChartInst.hideLoading();
      this.regionChartInst.setOption(option);
    } catch (error) {
      console.error('Failed to load map data:', error);
      this.regionChartInst.hideLoading();
    }
  }

  private initProductChart() {
    this.productChartInst = echarts.init(this.productChartRef.nativeElement);
    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      textStyle: { fontFamily: 'Inter, sans-serif' },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: 'rgba(15, 15, 15, 0.9)',
        borderColor: 'rgba(255,255,255,0.1)',
        textStyle: { color: '#fff' }
      },
      grid: { left: '5%', right: '5%', bottom: '15%', top: '10%', containLabel: true },
      xAxis: {
        type: 'category',
        data: ['Enterprise SaaS', 'Cloud Analytics', 'Data APIs', 'Consulting', 'Training'],
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
        axisLabel: { color: '#94A3B8', interval: 0, rotate: 30 }
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)', type: 'dashed' } },
        axisLabel: { color: '#94A3B8' }
      },
      series: [
        {
          name: 'Revenue',
          type: 'bar',
          barWidth: '40%',
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#B8945A' },
              { offset: 1, color: 'rgba(184, 148, 90, 0.2)' }
            ]),
            borderRadius: [4, 4, 0, 0]
          },
          data: this.chartData[this.activeYear].product
        }
      ]
    };
    this.productChartInst.setOption(option);
  }

  private initRadarChart() {
    this.radarChartInst = echarts.init(this.radarChartRef.nativeElement);
    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      textStyle: { fontFamily: 'Inter, sans-serif' },
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(15, 15, 15, 0.9)',
        borderColor: 'rgba(255,255,255,0.1)',
        textStyle: { color: '#fff' }
      },
      radar: {
        indicator: [
          { name: 'Sales Growth', max: 100 },
          { name: 'Retention', max: 100 },
          { name: 'Market Share', max: 100 },
          { name: 'Innovation', max: 100 },
          { name: 'Brand Value', max: 100 },
          { name: 'Efficiency', max: 100 }
        ],
        splitNumber: 4,
        axisName: { color: '#94A3B8' },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
        splitArea: { show: false },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } }
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: this.chartData[this.activeYear].radar,
              name: 'Performance',
              itemStyle: { color: '#D8B978' },
              areaStyle: { color: 'rgba(216, 185, 120, 0.4)' }
            }
          ]
        }
      ]
    };
    this.radarChartInst.setOption(option);
  }

  private initGaugeChart() {
    this.gaugeChartInst = echarts.init(this.gaugeChartRef.nativeElement);
    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      textStyle: { fontFamily: 'Inter, sans-serif' },
      series: [
        {
          type: 'gauge',
          startAngle: 180,
          endAngle: 0,
          min: 0,
          max: 100,
          splitNumber: 10,
          itemStyle: {
            color: '#D8B978',
            shadowColor: 'rgba(216,185,120,0.45)',
            shadowBlur: 10,
            shadowOffsetX: 2,
            shadowOffsetY: 2
          },
          progress: {
            show: true,
            roundCap: true,
            width: 18
          },
          pointer: {
            icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
            length: '12%',
            width: 20,
            offsetCenter: [0, '-60%'],
            itemStyle: { color: 'auto' }
          },
          axisLine: {
            roundCap: true,
            lineStyle: { width: 18, color: [[1, 'rgba(255,255,255,0.05)']] }
          },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          title: { show: false },
          detail: {
            width: 50,
            height: 14,
            fontSize: 40,
            color: '#fff',
            fontWeight: 'bolder',
            formatter: '{value}%',
            offsetCenter: [0, '-20%']
          },
          data: [
            { value: this.chartData[this.activeYear].csat, name: 'CSAT' }
          ]
        }
      ]
    };
    this.gaugeChartInst.setOption(option);
  }

  openAi() {
    this.aiExplanationActive = true;
    if (this.chatMessages.length === 0) {
      this.chatMessages.push({
        role: 'ai',
        content: this.lang.isArabic ?
          `أهلاً بك في لوحة أداء الأداء التجاري للشركة.\n\nأنا رفيقك الذكي، وقد قمت بتحليل البيانات المالية للعامين 2023 و 2024.\n\nإليك أبرز الملاحظات الاستراتيجية:\n\n📈 الإيرادات الإجمالية حققت نمواً ملحوظاً بنسبة 12.4% لتصل إلى 24.8 مليون دولار في 2024.\n\n💰 هامش الأرباح قبل الفوائد والضرائب والإهلاك والاستهلاك (EBITDA) تحسن ليصل إلى 18.2%.\n\n📉 تكلفة الاستحواذ على العملاء (CAC) انخفضت بمعدل 4.3% بفضل كفاءة قنوات البيع.\n\nما الذي ترغب في تحليله بالتفصيل الآن؟` :
          `Welcome to the Commercial Performance Dashboard.\n\nI am your AI companion, and I have analyzed the financial data for FY 2023 and FY 2024.\n\nHere are the top strategic highlights:\n\n📈 Total Revenue grew by 12.4% to reach $24.8M in FY 2024.\n\n💰 EBITDA Margin improved to 18.2%.\n\n📉 Customer Acquisition Cost (CAC) decreased by 4.3% due to sales channel efficiency.\n\nWhat would you like to explore in detail?`,
        actions: this.lang.isArabic ?
          ['تحليل الإيرادات بالتفصيل', 'تأثير خفض تكلفة الاستحواذ', 'معدل رضا العملاء'] :
          ['Analyze revenue details', 'Impact of CAC reduction', 'CSAT breakdown']
      });
    }
  }

  closeExplanation() {
    this.aiExplanationActive = false;
  }

  sendMessage(input: HTMLInputElement) {
    const text = input.value.trim();
    if (!text) return;
    this.chatMessages.push({ role: 'user', content: text });
    input.value = '';
    this.isTyping = true;
    
    setTimeout(() => {
      this.isTyping = false;
      let response = '';
      let actions: string[] = [];
      
      if (this.lang.isArabic) {
        response = `بناءً على البيانات التجارية في لوحة التحكم:\n\n• قطاع البرمجيات الكبرى (Enterprise SaaS) يساهم بالجزء الأكبر من نمو الأرباح.\n\n• التحسن المستمر في رضا العملاء (CSAT 94%) يرجع إلى تحسين خدمات الدعم والتحليلات السحابية.\n\n• نوصي بتركيز الميزانية التسويقية القادمة على قنوات التحليلات السحابية (Cloud Analytics) نظراً لمعدل نموها السريع.`;
        actions = ['عرض التوصيات', 'تفاصيل نمو القطاعات'];
      } else {
        response = `Based on the commercial performance data:\n\n• Enterprise SaaS segment contributes the largest share of our profit growth.\n\n• The continuous improvement in customer satisfaction (CSAT 94%) is driven by better support services and cloud analytics.\n\n• We recommend focusing the upcoming marketing budget on Cloud Analytics due to its rapid growth rate.`;
        actions = ['Show recommendations', 'Segment growth details'];
      }
      
      this.chatMessages.push({ role: 'ai', content: response, actions });
    }, 1000);
  }

  share(platform: string) {
    if (typeof window === 'undefined') return;
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(document.title || 'Report');
    let shareUrl = '';

    switch (platform) {
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
        break;
      case 'twitter':
      case 'x':
        shareUrl = `https://twitter.com/intent/tweet?url=${url}&text=${title}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
        break;
      case 'whatsapp':
        shareUrl = `https://api.whatsapp.com/send?text=${title}%20${url}`;
        break;
      case 'mail':
        shareUrl = `mailto:?subject=${title}&body=${title}:%20${url}`;
        break;
    }

    if (shareUrl) {
      if (platform === 'mail') {
        window.location.href = shareUrl;
      } else {
        window.open(shareUrl, '_blank', 'noopener,noreferrer');
      }
    }
  }
}
