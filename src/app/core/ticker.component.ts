import { Component, AfterViewInit, ViewChild, ElementRef, PLATFORM_ID, Inject, OnDestroy, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { LanguageService } from './language.service';
import * as echarts from 'echarts';

interface Hub {
  name: string;
  nameAr: string;
  coords: [number, number];
  population: string;
  populationAr: string;
  currency: string;
  currencyAr: string;
  avgIncome: string;
  avgIncomeAr: string;
  area: string;
  areaAr: string;
  gdpGrowth: string;
  gdpGrowthAr: string;
  keyIndustries: string;
  keyIndustriesAr: string;
  trendyProject: string;
  trendyProjectAr: string;
  imageUrl: string;
  fdi: string;
  fdiAr: string;
}

@Component({
  selector: 'app-global-ticker',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="section ticker-section" id="global-reach" [class.ltr]="!lang.isArabic">
      
      <!-- Title Before Map -->
      <div class="container section-header-container">
        <div class="section-header">
          <h2 class="section-title" [class.ar-font]="lang.isArabic">{{ lang.t('ticker.title') }}</h2>
          <p class="section-subtitle" [class.ar-font]="lang.isArabic">{{ lang.t('ticker.subtitle') }}</p>
        </div>
      </div>

      <!-- Map Area (Interactive) -->
      <div class="map-area" [dir]="lang.isArabic ? 'rtl' : 'ltr'">
        <div class="map-overlay"></div>
        <div #mapContainer class="echarts-map"></div>

        <!-- Sidebar List of Countries -->
        <div class="map-sidebar">
          <h3 class="sidebar-title" [class.ar-font]="lang.isArabic">{{ lang.t('ticker.sidebarTitle') }}</h3>
          <div class="sidebar-list">
            <button class="sidebar-item" 
                    *ngFor="let hub of hubs" 
                    [class.active]="activeHub?.name === hub.name"
                    (click)="selectHub(hub)">
              <span [class.ar-font]="lang.isArabic">{{ lang.isArabic ? hub.nameAr : hub.name }}</span>
            </button>
          </div>
        </div>

        <!-- HUD Overlay (Overlaying the map) -->
        <div class="map-hud" [class.active]="activeHub">
          <!-- Idle State -->
          <div class="hud-idle" *ngIf="!displayedHub">
            <div class="pulse-ring"></div>
            <span class="idle-text" [class.ar-font]="lang.isArabic">{{ lang.t('ticker.idleText') }}</span>
          </div>

          <!-- Active Country Data Panel -->
          <div class="hud-card" 
               [class.active]="!!displayedHub" 
               [class.closing]="isClosing"
               *ngIf="displayedHub">
            <!-- IMAGE BACKGROUND WITH PATTERN -->
            <img *ngIf="displayedHub.imageUrl" [src]="displayedHub.imageUrl" class="panel-bg-img" alt="">
            <div class="panel-bg-overlay"></div>

            <div class="panel-content">
              <button class="close-btn" (click)="closeCard($event)">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 6L6 18M6 6l12 12"></path>
                </svg>
              </button>

              <div class="p-header">
                <h3 class="p-name" [class.ar-font]="lang.isArabic">{{ lang.isArabic ? displayedHub.nameAr : displayedHub.name }}</h3>
                <div class="p-status">
                  <span class="p-pulse"></span>
                  <span [class.ar-font]="lang.isArabic">{{ lang.t('ticker.liveStatus') }}</span>
                </div>
              </div>
              
              <div class="p-grid">
                <div class="p-item">
                  <span class="p-label" [class.ar-font]="lang.isArabic">{{ lang.t('ticker.population') }}</span>
                  <span class="p-value">{{ lang.isArabic ? displayedHub.populationAr : displayedHub.population }}</span>
                </div>
                <div class="p-item">
                  <span class="p-label" [class.ar-font]="lang.isArabic">{{ lang.t('ticker.gdpGrowth') }}</span>
                  <span class="p-value">{{ lang.isArabic ? displayedHub.gdpGrowthAr : displayedHub.gdpGrowth }}</span>
                </div>
                <div class="p-item">
                  <span class="p-label" [class.ar-font]="lang.isArabic">{{ lang.t('ticker.avgIncome') }}</span>
                  <span class="p-value">{{ lang.isArabic ? displayedHub.avgIncomeAr : displayedHub.avgIncome }}</span>
                </div>
                <div class="p-item">
                  <span class="p-label" [class.ar-font]="lang.isArabic">{{ lang.t('ticker.currency') }}</span>
                  <span class="p-value highlight-value">{{ lang.isArabic ? displayedHub.currencyAr : displayedHub.currency }}</span>
                </div>
                <div class="p-item">
                  <span class="p-label" [class.ar-font]="lang.isArabic">{{ lang.t('ticker.fdi') }}</span>
                  <span class="p-value highlight-value">{{ lang.isArabic ? displayedHub.fdiAr : displayedHub.fdi }}</span>
                </div>
                <div class="p-item">
                  <span class="p-label" [class.ar-font]="lang.isArabic">{{ lang.t('ticker.keyIndustries') }}</span>
                  <span class="p-value highlight-value" [class.ar-font]="lang.isArabic">{{ lang.isArabic ? displayedHub.keyIndustriesAr : displayedHub.keyIndustries }}</span>
                </div>
              </div>

              <div class="p-footer">
                <div class="p-footer-label" [class.ar-font]="lang.isArabic">{{ lang.t('ticker.trendyProject') }}</div>
                <div class="p-footer-value" [class.ar-font]="lang.isArabic">{{ lang.isArabic ? displayedHub.trendyProjectAr : displayedHub.trendyProject }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </section>
  `,
  styles: [`
    .ticker-section {
      background: var(--bg);
      border-top: 1px solid var(--line);
      border-bottom: 1px solid var(--line);
      padding-top: 80px;
      padding-bottom: 80px;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    
    .section-header-container {
      position: relative;
      z-index: 5;
    }
    .section-header {
      text-align: center;
      margin-bottom: 20px;
    }
    .section-title {
      font-family: var(--font-head);
      font-size: clamp(2rem, 4vw, 3.5rem);
      color: var(--ink);
      font-weight: 300;
      letter-spacing: -0.02em;
    }
    .section-subtitle {
      color: var(--glow-cool);
      font-family: var(--font-mono);
      text-transform: uppercase;
      letter-spacing: 0.1em;
      font-size: 0.85rem;
      margin-top: 10px;
    }

    /* MAP AREA */
    .map-area {
      position: relative;
      width: 100%;
      height: 90vh; /* EVEN BIGGER MAP */
      min-height: 800px;
      margin-top: 10px;
      margin-bottom: 10px;
      z-index: 1;
      border-radius: 20px;
      overflow: hidden;
      border: 1px solid rgba(216, 185, 120, 0.2);
      box-shadow: inset 0 0 120px rgba(0,0,0,0.9), 0 20px 40px rgba(0,0,0,0.4);
    }
    .echarts-map {
      width: 100%;
      height: 100%;
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      z-index: 2;
    }
    .map-overlay {
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at center, transparent 30%, var(--bg) 100%),
                  linear-gradient(to bottom, var(--bg) 0%, transparent 10%, transparent 90%, var(--bg) 100%);
      z-index: 3;
      pointer-events: none;
    }

    /* HUD OVERLAY */
    .map-hud {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      pointer-events: none;
      z-index: 10;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      padding: 40px;
    }
    
    .hud-idle {
      pointer-events: auto;
      background: rgba(8, 12, 24, 0.7);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(216, 185, 120, 0.2);
      border-radius: 30px;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      gap: 15px;
      animation: pulse-border 2s infinite;
    }
    @keyframes pulse-border {
      0% { border-color: rgba(216, 185, 120, 0.1); box-shadow: 0 0 0 rgba(216, 185, 120, 0); }
      50% { border-color: rgba(216, 185, 120, 0.4); box-shadow: 0 0 15px rgba(216, 185, 120, 0.2); }
      100% { border-color: rgba(216, 185, 120, 0.1); box-shadow: 0 0 0 rgba(216, 185, 120, 0); }
    }
    .idle-text {
      font-family: var(--font-head);
      font-size: 0.9rem;
      letter-spacing: 0.2em;
      color: var(--gold);
    }
    
    .hud-card {
      pointer-events: none;
      opacity: 0;
      transform: scale(0.8) translateY(20px);
      width: 100%;
      max-width: 460px;
      background: rgba(5, 8, 15, 0.4); /* Extra transparent to pop the image */
      backdrop-filter: blur(15px);
      border: 1px solid rgba(216, 185, 120, 0.4);
      border-radius: 16px;
      position: absolute;
      bottom: 40px;
      right: 40px;
      overflow: hidden;
      box-shadow: 0 40px 80px rgba(0,0,0,0.8), 0 0 40px rgba(216, 185, 120, 0.15);
      transform-origin: bottom right;
    }
    .hud-card.active {
      pointer-events: auto;
      animation: pop-in-card 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
    }
    .hud-card.closing {
      pointer-events: none;
      animation: pop-out-card 0.4s cubic-bezier(0.6, -0.28, 0.735, 0.045) forwards;
    }
    @keyframes pop-in-card {
      0% { opacity: 0; transform: scale(0.8) translateY(20px); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
    }
    @keyframes pop-out-card {
      0% { opacity: 1; transform: scale(1) translateY(0); }
      100% { opacity: 0; transform: scale(0.8) translateY(20px); }
    }

    .hud-card:hover {
      border-color: rgba(216, 185, 120, 0.8);
      box-shadow: 0 40px 80px rgba(0,0,0,0.8), 0 0 50px rgba(216, 185, 120, 0.3);
    }

    /* IMAGE BACKGROUND WITH PATTERN */
    .panel-bg-img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.6; /* Increased visibility */
      z-index: 1;
      transition: opacity 0.5s ease, transform 10s ease;
      transform: scale(1);
    }
    .hud-card.active .panel-bg-img {
      transform: scale(1.1); /* Slow zoom in when open */
    }
    .panel-bg-overlay {
      position: absolute;
      inset: 0;
      /* Elegant linear gradient to keep text at the bottom readable while showing image at the top */
      background-image: linear-gradient(to top, rgba(5, 8, 15, 0.95) 0%, rgba(5, 8, 15, 0.6) 40%, rgba(5, 8, 15, 0.1) 100%);
      z-index: 2;
    }

    /* SIDEBAR CSS */
    .map-sidebar {
      position: absolute;
      top: 40px;
      right: 40px; /* Right aligned for RTL */
      width: 260px;
      background: rgba(5, 8, 15, 0.7);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(216, 185, 120, 0.2);
      border-radius: 16px;
      padding: 20px;
      z-index: 10;
      display: flex;
      flex-direction: column;
      gap: 15px;
    }
    .sidebar-title {
      font-family: var(--font-head);
      color: var(--gold);
      font-size: 1.2rem;
      margin: 0;
      border-bottom: 1px solid rgba(216, 185, 120, 0.2);
      padding-bottom: 10px;
      text-align: right;
    }
    .sidebar-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-height: 50vh;
      overflow-y: auto;
      padding-left: 5px;
    }
    .sidebar-list::-webkit-scrollbar { width: 4px; }
    .sidebar-list::-webkit-scrollbar-thumb { background: rgba(216, 185, 120, 0.3); border-radius: 4px; }

    .sidebar-item {
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid rgba(255, 255, 255, 0.05);
      color: #fff;
      padding: 12px 15px;
      border-radius: 8px;
      cursor: pointer;
      text-align: right;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: flex-start;
      font-size: 0.95rem;
    }
    .sidebar-item:hover {
      background: rgba(216, 185, 120, 0.1);
      border-color: rgba(216, 185, 120, 0.2);
    }
    .sidebar-item.active {
      background: rgba(216, 185, 120, 0.2);
      border-color: rgba(216, 185, 120, 0.5);
      color: var(--gold);
      font-weight: 600;
    }

    .panel-content {
      position: relative;
      z-index: 3;
      padding: 30px;
    }

    .close-btn {
      position: absolute;
      top: 20px;
      right: 20px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 50%;
      color: var(--muted);
      cursor: pointer;
      padding: 8px;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .close-btn:hover { 
      color: #fff; 
      background: rgba(216, 185, 120, 0.2);
      border-color: rgba(216, 185, 120, 0.5);
      transform: rotate(90deg) scale(1.1);
    }

    /* PREMIUM FONT STYLES */
    .p-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      border-bottom: 1px solid rgba(216, 185, 120, 0.2);
      padding-bottom: 15px;
    }
    .p-name {
      font-family: var(--font-head); /* Changed back to Head font for elegance */
      font-size: 2rem;
      color: #fff;
      letter-spacing: 0.02em;
      font-weight: 500;
      margin: 0;
      text-shadow: 0 4px 10px rgba(0,0,0,0.8);
      max-width: 65%;
      line-height: 1.1;
    }
    .p-status {
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: var(--font-mono);
      font-size: 0.65rem;
      color: var(--glow-cool);
      letter-spacing: 0.15em;
      background: rgba(91, 124, 255, 0.1);
      padding: 6px 12px;
      border-radius: 4px;
      border: 1px solid rgba(91, 124, 255, 0.2);
    }
    .p-pulse {
      width: 6px; height: 6px;
      border-radius: 50%;
      background: var(--glow-cool);
      box-shadow: 0 0 10px var(--glow-cool);
      animation: pulse-dot 2s infinite;
    }

    .p-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr); 
      gap: 12px;
      margin-bottom: 20px;
    }
    .p-item {
      display: flex;
      flex-direction: column;
      background: rgba(255, 255, 255, 0.03);
      padding: 12px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(5px);
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .p-item:hover {
      background: rgba(216, 185, 120, 0.1);
      border-color: rgba(216, 185, 120, 0.4);
      transform: scale(1.05);
      box-shadow: 0 5px 15px rgba(0,0,0,0.3);
    }
    .p-label {
      font-family: var(--font-mono);
      font-size: 0.6rem;
      color: var(--gold); /* Gold labels */
      letter-spacing: 0.15em;
      margin-bottom: 6px;
    }
    .p-value {
      font-family: var(--font-sans);
      font-size: 1.1rem;
      color: #fff;
      font-weight: 500;
    }
    .highlight-value {
      font-size: 1.1rem;
      color: #fff;
      line-height: 1.4;
    }

    .p-footer {
      background: rgba(216, 185, 120, 0.05);
      padding: 20px;
      border-radius: 8px;
      border: 1px solid rgba(216, 185, 120, 0.15);
    }
    .p-footer-label {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--gold);
      letter-spacing: 0.15em;
      margin-bottom: 8px;
    }
    .p-footer-value {
      font-family: var(--font-sans);
      font-size: 1.1rem;
      color: #fff;
      line-height: 1.5;
    }

    @media (max-width: 1024px) {
      .p-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 768px) {
      .map-area { height: 600px; }
      .map-sidebar { display: none; } /* Hide sidebar on mobile */
      .p-grid { grid-template-columns: 1fr; }
      .p-name { font-size: 1.5rem; }
      .panel-content { padding: 24px; }
      .p-header { flex-direction: column; align-items: flex-start; gap: 16px; }
      .close-btn { top: 12px; right: 12px; }
    }

    /* LTR layout overrides */
    .ticker-section.ltr .map-sidebar {
      right: auto;
      left: 40px;
    }
    .ticker-section.ltr .sidebar-title {
      text-align: left;
    }
    .ticker-section.ltr .sidebar-item {
      text-align: left;
      justify-content: flex-start;
    }
    .ticker-section.ltr .hud-card {
      right: auto;
      left: 40px;
      transform-origin: bottom left;
    }
  `]
})
export class GlobalTickerComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer') mapContainer!: ElementRef;
  private chartInstance: any;

  activeHub: Hub | null = null;
  displayedHub: Hub | null = null;
  isClosing = false;

  hubs: Hub[] = [
    { name: 'Saudi Arabia', nameAr: 'السعودية', coords: [46.6753, 24.7136], population: '36.9M', populationAr: '36.9 مليون', currency: '3.75 SAR', currencyAr: '3.75 ريال', avgIncome: '$2,800', avgIncomeAr: '$2,800', area: '2.15M', areaAr: '2.15 مليون', gdpGrowth: '+8.7%', gdpGrowthAr: '+8.7%', keyIndustries: 'Energy, Tourism, Tech', keyIndustriesAr: 'الطاقة، السياحة، التكنولوجيا', trendyProject: 'Vision 2030 & NEOM', trendyProjectAr: 'رؤية 2030 و نيوم', imageUrl: 'https://images.unsplash.com/photo-1565552643952-4730fcbf0ce5?q=80&w=800', fdi: '$33.0B', fdiAr: '$33.0 مليار' },
    { name: 'UAE', nameAr: 'الإمارات', coords: [55.2708, 25.2048], population: '10.1M', populationAr: '10.1 مليون', currency: '3.67 AED', currencyAr: '3.67 درهم', avgIncome: '$4,200', avgIncomeAr: '$4,200', area: '83.6K', areaAr: '83.6 ألف', gdpGrowth: '+7.6%', gdpGrowthAr: '+7.6%', keyIndustries: 'Real Estate, Trade, AI', keyIndustriesAr: 'العقارات، التجارة، الذكاء الاصطناعي', trendyProject: 'Dubai 2040 Urban Tech', trendyProjectAr: 'دبي 2040 الحضرية', imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=800', fdi: '$22.7B', fdiAr: '$22.7 مليار' },
    { name: 'Egypt', nameAr: 'مصر', coords: [31.2357, 30.0444], population: '112.7M', populationAr: '112.7 مليون', currency: '47.5 EGP', currencyAr: '47.5 جنيه', avgIncome: '$350', avgIncomeAr: '$350', area: '1.01M', areaAr: '1.01 مليون', gdpGrowth: '+4.2%', gdpGrowthAr: '+4.2%', keyIndustries: 'Logistics, Energy, IT', keyIndustriesAr: 'اللوجستيات، الطاقة، تكنولوجيا المعلومات', trendyProject: 'New Admin Capital', trendyProjectAr: 'العاصمة الإدارية الجديدة', imageUrl: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2b50?q=80&w=800', fdi: '$11.4B', fdiAr: '$11.4 مليار' },
    { name: 'Qatar', nameAr: 'قطر', coords: [51.5310, 25.2854], population: '3.0M', populationAr: '3.0 مليون', currency: '3.64 QAR', currencyAr: '3.64 ريال', avgIncome: '$4,800', avgIncomeAr: '$4,800', area: '11.5K', areaAr: '11.5 ألف', gdpGrowth: '+4.8%', gdpGrowthAr: '+4.8%', keyIndustries: 'LNG, Finance, Sports', keyIndustriesAr: 'الغاز الطبيعي، التمويل، الرياضة', trendyProject: 'North Field Expansion', trendyProjectAr: 'توسعة حقل الشمال', imageUrl: 'https://images.unsplash.com/photo-1538905370258-7517178a9c4b?q=80&w=800', fdi: '$5.2B', fdiAr: '$5.2 مليار' },
    { name: 'Yemen', nameAr: 'اليمن', coords: [44.2066, 15.3694], population: '34.4M', populationAr: '34.4 مليون', currency: '250 YER', currencyAr: '250 ريال', avgIncome: '$100', avgIncomeAr: '$100', area: '527.9K', areaAr: '527.9 ألف', gdpGrowth: '+1.5%', gdpGrowthAr: '+1.5%', keyIndustries: 'Agriculture, Energy', keyIndustriesAr: 'الزراعة، الطاقة', trendyProject: 'Infrastructure Rehab', trendyProjectAr: 'إعادة تأهيل البنية التحتية', imageUrl: 'https://images.unsplash.com/photo-1587614295999-6c1c13675117?q=80&w=800', fdi: 'N/A', fdiAr: 'غير متوفر' },
    { name: 'United Kingdom', nameAr: 'المملكة المتحدة', coords: [-0.1278, 51.5074], population: '67.7M', populationAr: '67.7 مليون', currency: '0.79 GBP', currencyAr: '0.79 جنيه إسترليني', avgIncome: '$3,800', avgIncomeAr: '$3,800', area: '242.4K', areaAr: '242.4 ألف', gdpGrowth: '+0.5%', gdpGrowthAr: '+0.5%', keyIndustries: 'Fintech, Healthcare', keyIndustriesAr: 'التكنولوجيا المالية، الرعاية الصحية', trendyProject: 'Green Energy Transition', trendyProjectAr: 'التحول للطاقة الخضراء', imageUrl: 'https://images.unsplash.com/photo-1513635269975-5969336d9ce1?q=80&w=800', fdi: '$14.1B', fdiAr: '$14.1 مليار' },
    { name: 'United States', nameAr: 'الولايات المتحدة', coords: [-74.0060, 40.7128], population: '334.9M', populationAr: '334.9 مليون', currency: '1.00 USD', currencyAr: '1.00 دولار', avgIncome: '$5,200', avgIncomeAr: '$5,200', area: '9.83M', areaAr: '9.83 مليون', gdpGrowth: '+2.5%', gdpGrowthAr: '+2.5%', keyIndustries: 'Tech, Defense, Finance', keyIndustriesAr: 'التكنولوجيا، الدفاع، التمويل', trendyProject: 'AI & Reshoring', trendyProjectAr: 'الذكاء الاصطناعي والتوطين', imageUrl: 'https://images.unsplash.com/photo-1605130284535-11dd9eedc58a?q=80&w=800', fdi: '$388.0B', fdiAr: '$388.0 مليار' }
  ];

  private isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    public lang: LanguageService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit() {
    if (this.isBrowser) {
      this.initMap();
      window.addEventListener('resize', this.onResize);
      this.lang.currentLang$.subscribe(() => {
        if (this.chartInstance) {
          const option = this.chartInstance.getOption();
          const seriesData = option.series[0].data;
          
          const newScatterData = this.hubs.map(hub => ({
            name: this.lang.isArabic ? hub.nameAr : hub.name,
            value: [...hub.coords, 1],
            originalName: hub.name // used for matching click events
          }));

          this.chartInstance.setOption({
            series: [{ data: newScatterData }]
          });
          this.cdr.detectChanges();
        }
      });
    }
  }

  ngOnDestroy() {
    if (this.chartInstance) this.chartInstance.dispose();
    if (this.isBrowser) {
      window.removeEventListener('resize', this.onResize);
    }
  }

  selectHub(hub: Hub) {
    this.isClosing = false;
    this.activeHub = hub;
    this.displayedHub = hub;
    this.cdr.detectChanges();
  }

  closeCard(event?: MouseEvent) {
    if (event) {
      event.stopPropagation();
    }
    if (!this.activeHub) return;
    
    this.isClosing = true;
    this.activeHub = null;
    this.cdr.detectChanges();
    
    setTimeout(() => {
      this.displayedHub = null;
      this.isClosing = false;
      this.cdr.detectChanges();
    }, 400); // Wait for pop-out-card animation to finish
  }

  private onResize = () => {
    if (this.chartInstance) {
      this.chartInstance.resize();
    }
  };

  private async initMap() {
    try {
      const response = await fetch('/assets/world.json');
      const geoJson = await response.json();
      
      echarts.registerMap('world', geoJson);
      this.chartInstance = echarts.init(this.mapContainer.nativeElement);

      const scatterData = this.hubs.map(hub => ({
        name: this.lang.isArabic ? hub.nameAr : hub.name,
        value: [...hub.coords, 1],
        originalName: hub.name
      }));

      const option = {
        backgroundColor: 'transparent',
        geo: {
          map: 'world',
          roam: false,
          zoom: 1.3,
          center: [10, 30],
          itemStyle: {
            areaColor: 'rgba(255, 255, 255, 0.04)',
            borderColor: 'rgba(216, 185, 120, 0.2)',
            borderWidth: 1
          },
          emphasis: {
            itemStyle: {
              areaColor: 'rgba(216, 185, 120, 0.1)'
            },
            label: { show: false }
          }
        },
        series: [
          {
            type: 'effectScatter',
            coordinateSystem: 'geo',
            data: scatterData,
            symbolSize: 10, /* Made smaller to avoid Qatar/UAE overlap */
            showEffectOn: 'render',
            rippleEffect: {
              brushType: 'stroke',
              scale: 4,
              period: 3
            },
            label: {
              formatter: '{b}',
              position: 'right',
              show: true,
              color: '#D8B978',
              fontFamily: 'Tajawal, thmanyahSans, Cairo, sans-serif',
              fontSize: 14,
              fontWeight: 'bold',
              distance: 10,
            },
            labelLayout: {
              hideOverlap: false /* Ensure UAE and Qatar labels both show */
            },
            itemStyle: {
              color: '#D8B978',
              shadowBlur: 15,
              shadowColor: '#D8B978'
            },
            emphasis: {
              label: { show: true, color: '#fff', fontSize: 15 }
            }
          }
        ]
      };

      this.chartInstance.setOption(option);

      // Handle hover interaction via NgZone
      const handleSelection = (params: any) => {
        if (params.componentType === 'series') {
          this.ngZone.run(() => {
            const hoveredHub = this.hubs.find(h => h.name === params.data?.originalName || h.name === params.name);
            if (hoveredHub && this.activeHub?.name !== hoveredHub.name) {
              this.isClosing = false;
              this.activeHub = hoveredHub;
              this.displayedHub = hoveredHub;
              this.cdr.detectChanges();
            }
          });
        }
      };

      this.chartInstance.on('mouseover', handleSelection);
      this.chartInstance.on('click', handleSelection);

      // If user clicks empty map area in Echarts, close card
      this.chartInstance.getZr().on('click', (params: any) => {
        if (!params.target) {
          this.ngZone.run(() => {
            this.closeCard();
          });
        }
      });

    } catch (err) {
      console.error('Failed to load world map:', err);
    }
  }
}
