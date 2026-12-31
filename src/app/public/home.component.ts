import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { QuickCheckComponent } from './components/quick-check/quick-check.component';
import { MethodComponent } from './components/method/method.component';
import { ChapterRailComponent } from './components/chapter-rail/chapter-rail.component';
import { NextTeaserComponent } from './components/next-teaser/next-teaser.component';
import { ScrambleDirective } from '../core/scramble.directive';
import { ClientVoicesComponent } from './components/client-voices/client-voices.component';
import { PricingBuilderComponent, QuoteRequest } from './components/pricing-builder/pricing-builder.component';
import { PhotoDeckComponent } from './components/photo-deck/photo-deck.component';
import { ServicesOfferComponent } from './components/services-offer/services-offer.component';
import { SITE_CONFIG } from '../core/site-config';
import { SaudiFocusComponent } from './components/saudi-focus/saudi-focus.component';
import { PulseTeaserComponent } from './components/pulse-teaser/pulse-teaser.component';
import { Component, OnInit, AfterViewInit, OnDestroy, inject, signal, computed, HostListener, effect, ViewChild, ElementRef } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NgFor, NgIf, NgClass, NgSwitch, NgSwitchCase, NgSwitchDefault, UpperCasePipe, DecimalPipe } from '@angular/common';
import Swiper from 'swiper';
import { EffectCoverflow, Navigation, Pagination, Autoplay, Keyboard } from 'swiper/modules';
import { Router, RouterModule } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { Project, Service, Stat } from '../core/models';
import { CountUpDirective } from '../core/countup.directive';
import { RevealDirective } from '../core/reveal.directive';
import { IconComponent } from '../core/icon.component';
import { HeroChartComponent } from '../core/hero-chart.component';
import { GalleryPlaceholderComponent } from '../core/gallery-placeholder.component';
import { LanguageService } from '../core/language.service';
import { TranslatePipe } from '../core/translate.pipe';
import { ContactComponent } from './components/contact/contact';


interface Toast {
  message: string;
  type: 'success' | 'error';
  visible: boolean;
}

export interface GalleryItem {
  id: number;
  title: string;
  type: 'dashboard' | 'report' | 'presentation' | 'budget' | 'strategy';
  image: string;
  description: string;
  tags: string[];
  year: string;
  confidentiality: string;
  views?: number;
  reportUrl?: string;
  dashboardUrl?: string;
  presentationUrl?: string;
  budgetUrl?: string;
  coverKpi1?: { label: string; value: string; trend: string; positive: boolean };
  coverKpi2?: { label: string; value: string; trend: string; positive: boolean };
  coverChartData?: number[];
}

interface CaseStudy {
  category: string;
  title: string;
  context: string;
  role: string;
  methods: string;
  output: string;
  visual: string;
  icon?: string;
  impact?: string;
  reportUrl?: string;
}

interface TimelineEntry {
  company: string;
  role: string;
  period: string;
  description: string;
  current: boolean;
}

interface Certification {
  title: string;
  issuer: string;
}

interface Testimonial {
  name: string;
  role: string;
  review: string;
  lang?: 'ar' | 'en';
  stars?: number;
  sector?: 'feasibility' | 'research' | 'exhibitions' | 'dashboards';
}

@Component({
  selector: 'app-home',
  imports: [PulseTeaserComponent, QuickCheckComponent, ChapterRailComponent, NextTeaserComponent, ScrambleDirective, MethodComponent, ClientVoicesComponent, PricingBuilderComponent, PhotoDeckComponent, ServicesOfferComponent, SaudiFocusComponent, NgFor, NgIf, NgClass, NgSwitch, NgSwitchCase, RouterModule, FormsModule, CountUpDirective, RevealDirective, IconComponent, GalleryPlaceholderComponent,
    TranslatePipe,
    UpperCasePipe,
    DecimalPipe,
    ContactComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  private api = inject(ApiService);
  lang = inject(LanguageService);
  private meta = inject(Meta);
  private title = inject(Title);

  stats    = signal<Stat[]>([]);
  services = signal<Service[]>([]);
  projects = signal<Project[]>([]);

  private router = inject(Router);

  loadingStats    = signal(true);
  loadingServices = signal(true);
  loadingProjects = signal(true);

  toast = signal<Toast | null>(null);

  // Contact form state
  submitting  = signal(false);
  serverError = signal<string | null>(null);
  fieldErrors = signal<Record<string, string>>({});
  submitted   = signal(false);
  form = { name: '', organization: '', email: '', service: '', message: '' };

  @ViewChild('processSection') processSection?: ElementRef<HTMLElement>;
  isProcessVisible = false;
  private processObserver?: IntersectionObserver;

  // Hero mouse-parallax
  px = signal(0);
  py = signal(0);
  private rafPending = false;

  // Command Center Split View tracking
  activeCaseIndex = 0;

  /** Command Center items: projects from the admin panel when there are any, otherwise the built-in case studies. */
  caseList(): CaseStudy[] {
    const ar = this.lang.isArabic;
    const fromApi = this.projects();
    if (fromApi.length) {
      return fromApi.map((p) => ({
        category: (ar && p.category_ar) || p.category || '',
        title: (ar && p.title_ar) || p.title,
        context: (ar && p.scope_ar) || p.scope,
        role: (ar && p.role_ar) || p.role || '',
        methods: (ar && p.methods_ar) || p.methods || '',
        output: (ar && p.output_ar) || p.output || '',
        impact: ((ar && p.key_result_ar) || p.key_result || undefined) as string | undefined,
        visual: p.visual || 'case-bi',
        icon: p.icon || 'document',
        reportUrl: p.report_url || undefined,
      }));
    }
    const tr = this.lang.t('services.cases') as Partial<CaseStudy>[] | undefined;
    return this.caseStudies.map((cs, i) => ({ ...cs, ...(tr?.[i] ?? {}), impact: tr?.[i]?.impact || cs.impact }));
  }

  setActiveCase(index: number) {
    this.activeCaseIndex = index;
  }

  // FAQ Accordion
  activeFaqIndex: number | null = null;
  toggleFaq(index: number): void {
    this.activeFaqIndex = this.activeFaqIndex === index ? null : index;
  }

  // Quick Connect
  quickMessage = signal<string>('');

  openWhatsApp(): void {
    const text = encodeURIComponent(this.quickMessage() || 'Hi Muhammad, I would like to connect.');
    window.open(`https://wa.me/201000969003?text=${text}`, '_blank');
  }

  openLinkedIn(): void {
    window.open('https://www.linkedin.com/in/mohammed-kordy-/', '_blank');
  }


  activeFilter = signal<string>('all');
  selectedGalleryItem = signal<GalleryItem | null>(null);
  featuredGalleryItem = signal<GalleryItem | null>(null);
  selectedTestimonialSector = signal<string>('all');
  interactiveCompare = signal<boolean>(true);
  roiSpending = signal<number>(250000);
  isSubmittingLead = false;
  currentLang = signal<'en' | 'ar'>('en');

  getRoiWaste(): number {
    return this.roiSpending() * 0.22;
  }

  getRoiConversion(): number {
    return this.roiSpending() * 0.14;
  }

  getRoiTotal(): number {
    return this.getRoiWaste() + this.getRoiConversion();
  }

  /** Selected work shows the first few cards; the rest open on request so the page stays short. */
  readonly workLimit = 6;
  /** Background block: experience, education and certifications share one section with tabs. */
  bgTab = signal<'exp' | 'edu' | 'cert'>('exp');
  showAllWork = signal(false);
  visibleWork = computed(() => {
    const items = this.filteredGalleryItems();
    return this.showAllWork() ? items : items.slice(0, this.workLimit);
  });

  filteredGalleryItems = computed(() => {
    const f = this.activeFilter();
    const isAr = this.currentLang() === 'ar';
    const items = isAr ? this.galleryItemsAr : this.galleryItemsEn;
    if (f !== 'all') {
      return items.filter(item => item.type === f);
    }
    return items;
  });

  constructor() {
    // Sync current lang signal with service
    this.lang.currentLang$.subscribe(lang => {
      this.currentLang.set(lang as 'en' | 'ar');
    });

    // Automatically select the first item when the list changes
    effect(() => {
      const items = this.filteredGalleryItems();
      if (items.length > 0) {
        // Small timeout to avoid ExpressionChangedAfterItHasBeenCheckedError if called during render
        setTimeout(() => this.featuredGalleryItem.set(items[0]), 0);
      } else {
        setTimeout(() => this.featuredGalleryItem.set(null), 0);
      }
    });
  }

  /** Fallback when the API is unreachable. Same CV-backed figures as the backend StatsSeeder. */
  staticStats: Stat[] = [
    { id: 1, label: 'Feasibility & market studies delivered', label_ar: 'دراسة جدوى وأبحاث سوق تم تسليمها', value: '347', suffix: null, order: 1, active: true },
    { id: 2, label: 'Reports & Power BI dashboards built', label_ar: 'تقريرًا ولوحة Power BI تم بناؤها', value: '27', suffix: null, order: 2, active: true },
    { id: 3, label: 'Average ROI on exhibitions (direct sales)', label_ar: 'متوسط العائد على الاستثمار في المعارض (مبيعات مباشرة)', value: '412', suffix: '%', order: 3, active: true },
    { id: 4, label: 'Average sales growth for the brands I worked with, over 5 years', label_ar: 'متوسط نمو مبيعات البراندات التي عملت معها، على مدى 5 سنوات', value: '26.4', suffix: '%', order: 4, active: true },
    { id: 5, label: 'Markets covered: KSA, Qatar, UAE, Yemen, Egypt', label_ar: 'أسواق: السعودية، قطر، الإمارات، اليمن، مصر', value: '5', suffix: null, order: 5, active: true },
    { id: 6, label: 'Studies delivered on time', label_ar: 'من الدراسات سُلّمت في موعدها', value: '100', suffix: '%', order: 6, active: true },
  ];

  staticCapabilities: (Service & { tags?: string[] })[] = [
    { id: 1, icon: 'chart', title: 'Business Intelligence & Dashboards', description: 'KPI systems, Power BI dashboards, monthly performance reporting, and leadership follow-up.', order: 1, active: true, tags: ['POWER BI', 'KPI TRACKING', 'DASHBOARDS', 'DAX'] },
    { id: 2, icon: 'search', title: 'Market Research & Feasibility Studies', description: 'Market sizing, demand assessment, consumer insights, feasibility logic, and decision-ready recommendations.', order: 2, active: true, tags: ['MARKET SIZING', 'CONSUMER INSIGHTS', 'FEASIBILITY'] },
    { id: 3, icon: 'compass', title: 'Competitive & Desk Research', description: 'Competitor mapping, pricing intelligence, benchmark analysis, market structure, and strategic implications.', order: 3, active: true, tags: ['COMPETITOR MAPPING', 'PRICING INTEL', 'BENCHMARKING'] },
    { id: 4, icon: 'map', title: 'Strategy & Go-to-Market', description: 'Market entry logic, geographic prioritization, channel thinking, brand positioning, and commercial planning.', order: 4, active: true, tags: ['MARKET ENTRY', 'POSITIONING', 'CHANNEL STRATEGY'] },
    { id: 5, icon: 'calendar', title: 'Exhibition Strategy & ROI Evaluation', description: 'Annual exhibition calendars, event KPIs, lead tracking, ROI analysis, post-event reporting, and improvement plans.', order: 5, active: true, tags: ['ROI ANALYSIS', 'EVENT KPIs', 'POST-EVENT'] },
    { id: 6, icon: 'document', title: 'Executive Reporting & Storytelling', description: 'Board-ready narratives, executive briefs, presentation decks, insight summaries, and action plans.', order: 6, active: true, tags: ['BOARD DECKS', 'EXEC BRIEFS', 'STORYTELLING'] },
  ];

  /** How a figure was measured, shown under the stats that buyers usually question. Matched by value, never by position. */
  statNote(s: Stat): string {
    const key = `${s.value}${s.suffix || ''}`;
    const ar = this.lang.isArabic;
    if (key === '412%') return ar
      ? 'طريقة الحساب: (مبيعات المعارض المباشرة + صفقات البايبلاين الناتجة عنها − تكاليف المعارض) ÷ تكاليف المعارض.'
      : 'Method: (direct exhibition sales + pipeline deals they generated − exhibition costs) ÷ exhibition costs.';
    if (key === '100%') return ar
      ? 'الـ 347 دراسة كلها سُلّمت في الموعد المكتوب في العقد.'
      : 'All 347 studies were delivered on the date written in the contract.';
    return '';
  }

  /** A stat's label in the current language, taken from the stat itself (never matched by position). */
  statLabel(s: Stat): string {
    return this.lang.isArabic ? (s.label_ar || s.label) : s.label;
  }

  displayStats = computed<Stat[]>(() => {
    const api = this.stats();
    if (api.length > 0) return api;
    return this.loadingStats() ? [] : this.staticStats;
  });

  displayCapabilities = computed<Service[]>(() => {
    const api = this.services();
    if (api.length > 0) return api;
    return this.loadingServices() ? [] : this.staticCapabilities;
  });

  getToolIcon(tool: string): string {
    const t = tool.toLowerCase();
    if (t.includes('power bi') || t.includes('dashboard')) return 'bar-chart-2';
    if (t.includes('dax') || t.includes('sql') || t.includes('data')) return 'database';
    if (t.includes('excel') || t.includes('financial') || t.includes('budget')) return 'activity';
    if (t.includes('sizing') || t.includes('research') || t.includes('insight')) return 'search';
    if (t.includes('storytelling') || t.includes('review') || t.includes('report')) return 'file-text';
    if (t.includes('location') || t.includes('strategy')) return 'globe';
    if (t.includes('scenario') || t.includes('planning')) return 'target';
    if (t.includes('market entry') || t.includes('competitive')) return 'crosshair';
    return 'zap'; // default high-tech icon
  }

  caseStudies: CaseStudy[] = [
    {
      category: 'Business Intelligence',
      title: 'Enterprise BI Reports',
      context: 'Designed and deployed a centralized ecosystem of executive Power BI dashboards, eliminating data silos and equipping leadership with real-time visibility into mission-critical KPIs.',
      role: 'Dashboard design, DAX modeling, KPI tracking, and automated reporting.',
      methods: 'Power BI · DAX · Data Modelling · Storytelling',
      output: 'Automated leadership dashboards and monthly performance ecosystem.',
      visual: 'case-bi',
      icon: 'chart'
    },
    {
      category: 'Market Intelligence',
      title: 'Market Research Insights',
      context: 'Authored comprehensive market research reports covering market sizing, demand assessment, competitive mapping, and consumer insights across key expansion markets.',
      role: 'Research design, competitor review, qualitative & quantitative synthesis.',
      methods: 'Market Sizing · Consumer Insights · Competitive Review',
      output: 'Board-approved executive strategy reports and intelligence briefs.',
      visual: 'case-consumer',
      icon: 'search'
    },
    {
      category: 'Strategy / Feasibility',
      title: 'Feasibility Studies',
      context: 'Built dynamic spatial and commercial feasibility models for expansion opportunities, analyzing catchment demographics and commercial viability to de-risk investment.',
      role: 'Desk research, market scanning, feasibility logic structuring.',
      methods: 'Location Analysis · Financial Projections · Competitive Benchmarking',
      output: 'Investment decision briefs and site selection frameworks.',
      visual: 'case-feasibility',
    },
    {
      category: 'Finance / Strategy',
      title: 'Commercial Budgets',
      context: 'Structured high-fidelity financial and commercial planning models enabling rigorous budget allocation, dynamic scenario analysis, and ROI tracking.',
      role: 'Budget logic design, scenario planning, reporting structure.',
      methods: 'Financial Modelling · Scenario Analysis · Resource Allocation',
      output: 'Dynamic budget frameworks and executive financial views.',
      visual: 'case-budget',
    },
    {
      category: 'Strategy / Go-To-Market',
      title: 'Marketing Action Plans',
      context: 'Developed the foundational commercial logic and annual marketing action plans, defining precise geographic market entry strategies and tactical execution roadmaps.',
      role: 'Strategy formulation, segmentation, tactical planning, execution roadmap.',
      methods: 'Market Entry · Channel Strategy · Tactical Planning',
      output: 'Comprehensive marketing action plans and go-to-market strategies.',
      visual: 'case-gtm',
    },
  ];

  // --- Selected Work (Command Center) ---

  galleryItemsEn: GalleryItem[] = [
    { 
      id: 1, title: 'Exhibition ROI Dashboard', type: 'dashboard', image: '', description: 'A Power BI dashboard tracking exhibition ROI, lead generation, and performance metrics across annual trade programs.', tags: ['Power BI', 'ROI Tracking', 'Exhibitions', 'KPIs'], year: '2025', confidentiality: 'Client identity withheld. Figures and entity names abstracted.', dashboardUrl: '/dashboard/exhibition-roi', views: 1250,
      coverKpi1: { label: 'Total ROI', value: '315%', trend: '+22.0%', positive: true },
      coverKpi2: { label: 'Cost Per Lead', value: '$247', trend: '-8.0%', positive: true },
      coverChartData: [15, 25, 45, 80, 150, 240, 315]
    },
    { 
      id: 2, title: 'Commercial Performance Dashboard', type: 'dashboard', image: '', description: 'Monthly leadership dashboard consolidating commercial KPIs, trend analysis, and executive summary views.', tags: ['Power BI', 'Leadership Reporting', 'Commercial KPIs'], year: '2024', confidentiality: 'Internal Strategy Only', dashboardUrl: '/dashboard/commercial', views: 840,
      coverKpi1: { label: 'Annual Rev (ARR)', value: '$12.5M', trend: '+15.4%', positive: true },
      coverKpi2: { label: 'Op. Costs', value: '$4.2M', trend: '-2.1%', positive: true },
      coverChartData: [50, 60, 55, 70, 85, 110, 125]
    },
    { 
      id: 3, title: 'Marketing KPI Dashboard', type: 'dashboard', image: '', description: 'Marketing performance dashboard tracking campaign spend, lead quality, and channel contribution.', tags: ['Power BI', 'Marketing Analytics', 'Campaign KPIs'], year: '2025', confidentiality: 'Client identity withheld.', dashboardUrl: '/dashboard/marketing', views: 3200,
      coverKpi1: { label: 'Generated MQLs', value: '26,850', trend: '+15.2%', positive: true },
      coverKpi2: { label: 'Total Spend', value: '$1.2M', trend: '-5.0%', positive: true },
      coverChartData: [100, 120, 150, 140, 180, 220, 268]
    },
    { 
      id: 4, title: 'Market Research Report', type: 'report', image: '', description: 'Comprehensive market research report covering market sizing, demand assessment, and segment insights for a B2B commercial strategy.', tags: ['Market Research', 'B2B', 'Market Sizing'], year: '2024', confidentiality: 'Client details withheld. Sensitive data abstracted.', reportUrl: '/report/market-research',
      coverKpi1: { label: 'Total TAM', value: '$5.2B', trend: '+12.5%', positive: true },
      coverKpi2: { label: 'Market Pen.', value: '18%', trend: '+2.1%', positive: true },
      coverChartData: [20, 22, 28, 35, 42, 48, 52]
    },
    { 
      id: 5, title: 'Feasibility Study Brief', type: 'report', image: '', description: 'Executive feasibility assessment covering location analysis, financial projections, and strategic recommendations.', tags: ['Feasibility', 'Retail', 'Location Analysis'], year: '2023', confidentiality: 'Client details withheld.', reportUrl: '/report/feasibility-study',
      coverKpi1: { label: 'Project IRR', value: '18.5%', trend: '+4.2%', positive: true },
      coverKpi2: { label: 'Payback', value: '3.2 Yrs', trend: '-1.1 Yrs', positive: true },
      coverChartData: [5, 8, 12, 14, 16, 17, 18.5]
    },
    { 
      id: 6, title: 'Competitive Intelligence Report', type: 'report', image: '', description: 'Structured competitor mapping, pricing intelligence, and benchmark analysis for a national textile ecosystem.', tags: ['Competitive Intelligence', 'Benchmarking', 'Pricing'], year: '2024', confidentiality: 'Client identity withheld.', reportUrl: '/report/competitive-intelligence',
      coverKpi1: { label: 'Market Share', value: '22.0%', trend: '+3.5%', positive: true },
      coverKpi2: { label: 'Price Index', value: '105', trend: '+1.2%', positive: true },
      coverChartData: [15, 16, 16, 18, 19, 21, 22]
    },
    { 
      id: 13, title: 'Egypt E-Commerce & Online Shopping Report', type: 'report', image: '', description: 'Comprehensive report analyzing the e-commerce landscape, online shopping consumer behaviors, and market growth trends in Egypt.', tags: ['E-Commerce', 'Egypt', 'Market Research'], year: '2025', confidentiality: 'Client details withheld.', reportUrl: '/report/egypt-ecommerce-2025',
      coverKpi1: { label: 'Market Size', value: '$8.4B', trend: '+18.0%', positive: true },
      coverKpi2: { label: 'Mobile Share', value: '65.0%', trend: '+12.0%', positive: true },
      coverChartData: [40, 48, 55, 62, 70, 78, 84]
    },
    { 
      id: 14, title: 'KSA Food Delivery Market Analysis', type: 'report', image: '', description: 'Comprehensive market intelligence report detailing the SAR 24B KSA food delivery ecosystem, promotional margin compression, cloud kitchen profitability, and tier 2 expansion opportunities.', tags: ['Market Intelligence', 'KSA', 'Food Delivery'], year: '2025', confidentiality: 'Public Report', reportUrl: '/report/ksa-food-delivery-2025',
      coverKpi1: { label: 'KSA TAM', value: 'SAR 24B', trend: '+14.0%', positive: true },
      coverKpi2: { label: 'Cloud Margin', value: '12.0%', trend: '+2.5%', positive: true },
      coverChartData: [120, 140, 160, 180, 200, 220, 240]
    },
    { 
      id: 7, title: 'GCC Go-to-Market Deck', type: 'presentation', image: '', description: 'Which GCC market to enter first, which customers to win first, and a four-quarter plan to the first 50 accounts.', tags: ['Strategy', 'B2B', 'Market Entry', 'Go-to-Market'], year: '2024', confidentiality: 'Client identity withheld.', presentationUrl: '/presentation/b2b-strategy',
      coverKpi1: { label: 'Target Reach', value: '15,000', trend: '+8.0%', positive: true },
      coverKpi2: { label: 'Pipeline Val', value: '$45M', trend: '+25.0%', positive: true },
      coverChartData: [10, 15, 20, 25, 30, 40, 45]
    },
    { 
      id: 8, title: 'DTC Consumer Intelligence Deck', type: 'presentation', image: '', description: 'Why customers love an online brand but abandon checkout: funnel leaks, profitable segments and three moves worth about +18% in sales.', tags: ['Consumer Insights', 'DTC', 'Brand Strategy'], year: '2023', confidentiality: 'Sensitive consumer data abstracted.', presentationUrl: '/presentation/dtc-insights',
      coverKpi1: { label: 'Brand Equity', value: '84/100', trend: '+5.0pts', positive: true },
      coverKpi2: { label: 'CAC', value: '$45', trend: '-12.0%', positive: true },
      coverChartData: [70, 72, 75, 78, 80, 82, 84]
    },
    { 
      id: 9, title: 'Board Executive Brief', type: 'presentation', image: '', description: 'One-page answer for a board: where growth comes from, which KPI is off target, and the three decisions needed this quarter.', tags: ['Executive Reporting', 'Board Brief', 'Intelligence'], year: '2025', confidentiality: 'Client identity withheld. Sensitive data abstracted.', presentationUrl: '/presentation/executive-brief',
      coverKpi1: { label: 'Overall NPS', value: '65', trend: '+8pts', positive: true },
      coverKpi2: { label: 'Client Ret.', value: '92.0%', trend: '+3.0%', positive: true },
      coverChartData: [50, 52, 55, 58, 60, 62, 65]
    },
    { 
      id: 10, title: 'Exhibitions Budget Sheet', type: 'budget', image: '', description: 'Annual exhibitions budget framework tracking planned vs. actual spend, ROI, and cost-per-lead across trade events.', tags: ['Budget Planning', 'Exhibitions', 'ROI'], year: '2025', confidentiality: 'Financial figures abstracted.', budgetUrl: '/budget/exhibitions',
      coverKpi1: { label: 'Total Spend', value: '$850K', trend: '-5.0%', positive: true },
      coverKpi2: { label: 'Total Leads', value: '4,500', trend: '+15.0%', positive: true },
      coverChartData: [20, 25, 30, 40, 55, 70, 85]
    },
    { 
      id: 11, title: 'Marketing Plan Budget', type: 'budget', image: '', description: 'Structured marketing budget plan covering campaign allocation, channel spend, and scenario modelling.', tags: ['Budget Planning', 'Marketing', 'Scenarios'], year: '2024', confidentiality: 'Financial figures abstracted.', budgetUrl: '/budget/marketing-plan',
      coverKpi1: { label: 'Budget Alloc.', value: '$2.5M', trend: '+10.0%', positive: true },
      coverKpi2: { label: 'Target ROAS', value: '4.5x', trend: '+0.8x', positive: true },
      coverChartData: [100, 120, 140, 160, 190, 220, 250]
    },
    { 
      id: 12, title: 'Go-to-Market Strategy Framework', type: 'strategy', image: '', description: 'Market entry framework covering geographic prioritization, channel strategy, and commercial action plan for regional expansion.', tags: ['Strategy', 'Go-to-Market', 'Market Entry'], year: '2024', confidentiality: 'Client identity withheld.',
      coverKpi1: { label: 'Entry TAM', value: '$1.2B', trend: '+5.0%', positive: true },
      coverKpi2: { label: 'Target CAC', value: '$120', trend: '-10.0%', positive: true },
      coverChartData: [20, 30, 45, 60, 80, 100, 120]
    }
  ];

  galleryItemsAr: GalleryItem[] = [
    { 
      id: 1, title: 'لوحة تحكم عائد استثمار المعارض', type: 'dashboard', image: '', description: 'لوحة تحكم Power BI لتتبع عائد الاستثمار، وتوليد العملاء المحتملين، ومؤشرات الأداء.', tags: ['Power BI', 'تتبع العائد', 'معارض', 'مؤشرات أداء'], year: '2025', confidentiality: 'هوية العميل وأرقامه مخفية.', dashboardUrl: '/dashboard/exhibition-roi', views: 1250,
      coverKpi1: { label: 'العائد الإجمالي', value: '315%', trend: '+22.0%', positive: true },
      coverKpi2: { label: 'تكلفة العميل', value: '$247', trend: '-8.0%', positive: true },
      coverChartData: [15, 25, 45, 80, 150, 240, 315]
    },
    { 
      id: 2, title: 'لوحة الأداء التجاري', type: 'dashboard', image: '', description: 'لوحة قيادة شهرية تجمع مؤشرات الأداء التجارية، تحليل الاتجاهات، والملخصات التنفيذية.', tags: ['Power BI', 'تقارير الإدارة', 'مؤشرات تجارية'], year: '2024', confidentiality: 'استراتيجية داخلية فقط', dashboardUrl: '/dashboard/commercial',
      coverKpi1: { label: 'الإيرادات السنوية', value: '$12.5M', trend: '+15.4%', positive: true },
      coverKpi2: { label: 'التكاليف', value: '$4.2M', trend: '-2.1%', positive: true },
      coverChartData: [50, 60, 55, 70, 85, 110, 125]
    },
    { 
      id: 3, title: 'لوحة مؤشرات التسويق', type: 'dashboard', image: '', description: 'لوحة أداء تسويقي لتتبع الإنفاق على الحملات، جودة العملاء، ومساهمة قنوات التسويق.', tags: ['Power BI', 'تحليلات التسويق', 'حملات إعلانية'], year: '2025', confidentiality: 'هوية العميل مخفية.', dashboardUrl: '/dashboard/marketing',
      coverKpi1: { label: 'العملاء المحتملين', value: '26,850', trend: '+15.2%', positive: true },
      coverKpi2: { label: 'إجمالي الإنفاق', value: '$1.2M', trend: '-5.0%', positive: true },
      coverChartData: [100, 120, 150, 140, 180, 220, 268]
    },
    { 
      id: 4, title: 'تقرير أبحاث السوق', type: 'report', image: '', description: 'تقرير شامل يغطي حجم السوق، تقييم الطلب، واستراتيجيات القطاعات.', tags: ['أبحاث السوق', 'B2B', 'حجم السوق'], year: '2024', confidentiality: 'بيانات حساسة مخفية.', reportUrl: '/report/market-research',
      coverKpi1: { label: 'إجمالي السوق (TAM)', value: '$5.2B', trend: '+12.5%', positive: true },
      coverKpi2: { label: 'اختراق السوق', value: '18%', trend: '+2.1%', positive: true },
      coverChartData: [20, 22, 28, 35, 42, 48, 52]
    },
    { 
      id: 5, title: 'دراسة جدوى', type: 'report', image: '', description: 'تقييم جدوى تنفيذي يغطي تحليل الموقع، التوقعات المالية، والتوصيات الاستراتيجية.', tags: ['جدوى', 'تجزئة', 'تحليل المواقع'], year: '2023', confidentiality: 'تفاصيل العميل مخفية.', reportUrl: '/report/feasibility-study',
      coverKpi1: { label: 'معدل العائد (IRR)', value: '18.5%', trend: '+4.2%', positive: true },
      coverKpi2: { label: 'فترة الاسترداد', value: '3.2 Yrs', trend: '-1.1 Yrs', positive: true },
      coverChartData: [5, 8, 12, 14, 16, 17, 18.5]
    },
    { 
      id: 6, title: 'تقرير الاستخبارات التنافسية', type: 'report', image: '', description: 'رسم خرائط المنافسين، تسعير، وتحليل مرجعي لنظام النسيج الوطني.', tags: ['استخبارات تنافسية', 'تحليل مرجعي', 'تسعير'], year: '2024', confidentiality: 'هوية العميل مخفية.', reportUrl: '/report/competitive-intelligence',
      coverKpi1: { label: 'الحصة السوقية', value: '22.0%', trend: '+3.5%', positive: true },
      coverKpi2: { label: 'مؤشر السعر', value: '105', trend: '+1.2%', positive: true },
      coverChartData: [15, 16, 16, 18, 19, 21, 22]
    },
    { 
      id: 13, title: 'تقرير التجارة الإلكترونية في مصر', type: 'report', image: '', description: 'تحليل شامل لمشهد التجارة الإلكترونية وسلوك المستهلك واتجاهات النمو.', tags: ['تجارة إلكترونية', 'مصر', 'أبحاث السوق'], year: '2025', confidentiality: 'تفاصيل العميل مخفية.', reportUrl: '/report/egypt-ecommerce-2025', views: 4500,
      coverKpi1: { label: 'حجم السوق', value: '$8.4B', trend: '+18.0%', positive: true },
      coverKpi2: { label: 'حصة الموبايل', value: '65.0%', trend: '+12.0%', positive: true },
      coverChartData: [40, 48, 55, 62, 70, 78, 84]
    },
    { 
      id: 14, title: 'تحليل سوق توصيل الطعام بالسعودية', type: 'report', image: '', description: 'تقرير استخبارات شامل لتفاصيل سوق بقيمة 24 مليار ريال، وربحية المطابخ السحابية.', tags: ['استخبارات سوق', 'السعودية', 'توصيل الطعام'], year: '2025', confidentiality: 'تقرير عام', reportUrl: '/report/ksa-food-delivery-2025',
      coverKpi1: { label: 'حجم السوق (TAM)', value: 'SAR 24B', trend: '+14.0%', positive: true },
      coverKpi2: { label: 'هامش الربح', value: '12.0%', trend: '+2.5%', positive: true },
      coverChartData: [120, 140, 160, 180, 200, 220, 240]
    },
    { 
      id: 7, title: 'عرض دخول سوق الخليج', type: 'presentation', image: '', description: 'أي سوق خليجي نبدأ به، ومن العملاء الأوائل، وخطة من أربعة أرباع حتى أول 50 عميلًا.', tags: ['استراتيجية', 'B2B', 'دخول السوق', 'Go-to-Market'], year: '2024', confidentiality: 'هوية العميل مخفية.', presentationUrl: '/presentation/b2b-strategy',
      coverKpi1: { label: 'الوصول المستهدف', value: '15,000', trend: '+8.0%', positive: true },
      coverKpi2: { label: 'قيمة المبيعات', value: '$45M', trend: '+25.0%', positive: true },
      coverChartData: [10, 15, 20, 25, 30, 40, 45]
    },
    { 
      id: 8, title: 'عرض رؤى مستهلكي البيع المباشر', type: 'presentation', image: '', description: 'لماذا يحب العملاء علامة إلكترونية ثم يتركون السلة: أين يتسربون، وأي الشرائح أربح، وثلاث خطوات ترفع المبيعات نحو 18%.', tags: ['رؤى المستهلك', 'DTC', 'استراتيجية العلامة'], year: '2023', confidentiality: 'بيانات استهلاكية حساسة مخفية.', presentationUrl: '/presentation/dtc-insights',
      coverKpi1: { label: 'قيمة العلامة', value: '84/100', trend: '+5.0pts', positive: true },
      coverKpi2: { label: 'تكلفة الاستحواذ', value: '$45', trend: '-12.0%', positive: true },
      coverChartData: [70, 72, 75, 78, 80, 82, 84]
    },
    { 
      id: 9, title: 'الموجز التنفيذي لمجلس الإدارة', type: 'presentation', image: '', description: 'إجابة في صفحة لمجلس الإدارة: من أين يأتي النمو، وأي مؤشر خارج المستهدف، وثلاثة قرارات مطلوبة هذا الربع.', tags: ['تقارير تنفيذية', 'موجز إداري', 'استخبارات'], year: '2025', confidentiality: 'هوية العميل والبيانات الحساسة مخفية.', presentationUrl: '/presentation/executive-brief',
      coverKpi1: { label: 'صافي نقاط الترويج', value: '65', trend: '+8pts', positive: true },
      coverKpi2: { label: 'احتفاظ العملاء', value: '92.0%', trend: '+3.0%', positive: true },
      coverChartData: [50, 52, 55, 58, 60, 62, 65]
    },
    { 
      id: 10, title: 'ميزانية المعارض', type: 'budget', image: '', description: 'إطار ميزانية المعارض السنوية لتتبع الإنفاق المخطط مقابل الفعلي وعائد الاستثمار.', tags: ['تخطيط الميزانية', 'معارض', 'العائد الاستثماري'], year: '2025', confidentiality: 'الأرقام المالية مخفية.', budgetUrl: '/budget/exhibitions',
      coverKpi1: { label: 'إجمالي الإنفاق', value: '$850K', trend: '-5.0%', positive: true },
      coverKpi2: { label: 'العملاء المحتملين', value: '4,500', trend: '+15.0%', positive: true },
      coverChartData: [20, 25, 30, 40, 55, 70, 85]
    },
    { 
      id: 11, title: 'ميزانية خطة التسويق', type: 'budget', image: '', description: 'خطة ميزانية منظمة تغطي مخصصات الحملات والإنفاق الإعلاني.', tags: ['ميزانية', 'تسويق', 'تخطيط سيناريوهات'], year: '2024', confidentiality: 'الأرقام المالية مخفية.', budgetUrl: '/budget/marketing-plan',
      coverKpi1: { label: 'الميزانية', value: '$2.5M', trend: '+10.0%', positive: true },
      coverKpi2: { label: 'العائد الإعلاني', value: '4.5x', trend: '+0.8x', positive: true },
      coverChartData: [100, 120, 140, 160, 190, 220, 250]
    },
    { 
      id: 12, title: 'استراتيجية الدخول للسوق (Go-to-Market)', type: 'strategy', image: '', description: 'إطار عمل لتحديد الأولويات الجغرافية واستراتيجية القنوات لخطة التوسع.', tags: ['استراتيجية', 'Go-to-Market', 'دخول السوق'], year: '2024', confidentiality: 'هوية العميل مخفية.', reportUrl: '/report/go-to-market',
      coverKpi1: { label: 'حجم السوق المستهدف', value: '$1.2B', trend: '+5.0%', positive: true },
      coverKpi2: { label: 'تكلفة الاستحواذ', value: '$120', trend: '-10.0%', positive: true },
      coverChartData: [20, 30, 45, 60, 80, 100, 120]
    },
    { 
      id: 15, title: 'تقرير التوسع لعلامة تجزئة (سلسلة صيدليات)', type: 'report', image: '', description: 'دراسة استراتيجية شاملة لتوسعة سلسلة صيدليات، تغطي تحليل المواقع الجغرافية، سلوك المستهلك، والجدوى المالية.', tags: ['استراتيجية', 'توسع', 'تجزئة', 'صيدليات'], year: '2025', confidentiality: 'دراسة حالة', reportUrl: '/report/retail-expansion',
      coverKpi1: { label: 'العائد المتوقع', value: '22%', trend: '+3.5%', positive: true },
      coverKpi2: { label: 'فترة الاسترداد', value: '2.8 Yrs', trend: '-0.4 Yrs', positive: true },
      coverChartData: [10, 15, 25, 40, 60, 85, 120]
    }
  ];

  get galleryItems(): GalleryItem[] {
    return this.lang.isArabic ? this.galleryItemsAr : this.galleryItemsEn;
  }

  galleryFilters = [
    { key: 'all', label: 'All' },
    { key: 'dashboard', label: 'Dashboards' },
    { key: 'report', label: 'Reports' },
    { key: 'presentation', label: 'Presentations' },
    { key: 'budget', label: 'Budgets' },
    { key: 'strategy', label: 'Strategies' },
  ];

  coreDomains: { title: string, desc: string, icon: string, tags?: string[] }[] = [
    { title: 'Business Intelligence', desc: 'Transform raw data into actionable corporate strategy.', icon: 'activity', tags: ['Power BI', 'Microsoft Power Platform', 'KPI Tracking', 'Data Cleaning'] },
    { title: 'Market Insights', desc: 'Deep-dive analysis into consumer behavior and market trends.', icon: 'search', tags: ['Desk Research', 'Questionnaire Design', 'Discussion Guides'] },
    { title: 'Market Research', desc: 'Comprehensive studies tailored to specific industry verticals.', icon: 'globe', tags: ['Market Sizing', 'Desk Research', 'Vendor / Fieldwork Coordination'] },
    { title: 'Feasibility Studies', desc: 'Rigorous financial and operational modeling for new ventures.', icon: 'shield', tags: ['Feasibility Assessment', 'ROI Analysis', 'Microsoft Excel'] },
    { title: 'Data Analysis', desc: 'Advanced quantitative modeling and statistical forecasting.', icon: 'database', tags: ['Data Cleaning', 'Microsoft Excel', 'Power BI'] },
    { title: 'Marketing Strategy', desc: 'Data-driven positioning and brand equity development.', icon: 'target', tags: ['Competitive Intelligence', 'Market Sizing'] },
    { title: 'Marketing Plan', desc: 'Tactical execution roadmaps for market penetration.', icon: 'file-text', tags: ['ROI Analysis', 'KPI Tracking'] },
    { title: 'Action Plan', desc: 'Step-by-step operational blueprints for immediate impact.', icon: 'zap', tags: ['Executive Reporting', 'PowerPoint'] },
    { title: 'Go-To-Market', desc: 'End-to-end launch strategies for products and services.', icon: 'send', tags: ['Desk Research', 'Competitive Intelligence'] },
    { title: 'Competitive Intel', desc: 'Strategic mapping of competitor landscapes and threats.', icon: 'crosshair', tags: ['Competitive Intelligence', 'Desk Research'] },
    { title: 'Commercial Strategy', desc: 'Revenue optimization and high-level pricing strategies.', icon: 'trending-up', tags: ['ROI Analysis', 'Executive Reporting'] },
    { title: 'Performance Analytics', desc: 'Real-time tracking of KPIs and financial outcomes.', icon: 'bar-chart-2', tags: ['KPI Tracking', 'Dashboard Storytelling', 'Power BI'] }
  ];

  activeCapabilityIndex = signal(0);

  setActiveCapability(index: number) {
    this.activeCapabilityIndex.set(index);
  }



  tools: string[] = ['Power BI', 'Microsoft Excel', 'PowerPoint', 'Microsoft Power Platform'];

  methods: string[] = [
    'Market Sizing', 'Competitive Intelligence', 'Desk Research',
    'Questionnaire Design', 'Discussion Guides', 'Data Cleaning',
    'KPI Tracking', 'Dashboard Storytelling', 'Executive Reporting',
    'Feasibility Assessment', 'ROI Analysis', 'Vendor / Fieldwork Coordination',
  ];

  timeline: TimelineEntry[] = [
    { company: 'Misr University for Science and Technology (MUST)', role: 'Head of Market Research & Business Intelligence', period: 'Since 11 August 2026', description: '', current: true },
    { company: 'Egyptian Cotton Hub', role: 'BI & Market Insights Lead', period: 'May 2024 – 10 August 2026', description: 'Led business intelligence, market insights, exhibitions intelligence, and commercial decision support for a government-affiliated textile development entity.', current: false },
    { company: 'BSS Group', role: 'Senior Market Researcher', period: 'Previous', description: 'Managed quantitative and qualitative research projects, client reports, field coordination, and high-throughput research delivery.', current: false },
    { company: 'Arkaan Economic Consulting', role: 'Junior Market Analyst', period: 'Previous', description: 'Desk research, consulting support, structured summaries, and presentation decks for advisory projects.', current: false },
    { company: 'Al-Hadara Centre for Research and Studies', role: 'Academic Researcher', period: 'Previous', description: 'Academic research, literature review, research writing, and methodology support.', current: false },
  ];

  education: Certification[] = [
    { title: 'B.A. in Political Science (2016–2020)', issuer: 'Beni-Suef University' },
    { title: 'Economics, Double Major (2023–2024)', issuer: 'Beni-Suef University' },
  ];

  /** Organizations he has delivered work for. Logos come from each organization's own website/profile. */
  @ViewChild(ContactComponent) contactCmp?: ContactComponent;

  /** "Request a proposal" on a service: pre-selects the matching option in the contact form. */
  requestService(name: string): void {
    const map: Record<string, number> = {
      'دراسة جدوى': 2, 'Feasibility study': 2,
      'بحث سوق وحجم السوق': 1, 'Market research & sizing': 1,
      'تحليل المنافسين': 3, 'Competitor analysis': 3,
      'خطة دخول السوق والتسويق': 4, 'Go-to-market & marketing plan': 4,
      'لوحات Power BI': 0, 'Power BI dashboards': 0,
      'حجم السوق': 1, 'Market size': 1,
      'خطة دخول السوق': 4, 'Go-to-market plan': 4,
      'لوحة Power BI': 0, 'Power BI dashboard': 0,
    };
    const options = this.lang.t('contact.serviceOptions') as string[];
    const idx = map[name] ?? options.length - 1;
    if (this.contactCmp && Array.isArray(options) && options[idx]) {
      this.contactCmp.form.service = options[idx];
      if (!this.contactCmp.form.message) {
        this.contactCmp.form.message = this.lang.isArabic ? `أحتاج: ${name}. ` : `I need: ${name}. `;
      }
    }
    this.scrollTo('contact');
  }

  /** Formal photos only, untouched faces (the AI-edited photo and the casual one are left out). */
  deckPhotos = [
    { src: '/assets/deck-1.webp', altAr: 'محمد كردي ببدلة رسمية', altEn: 'Muhammad Kordy in a suit' },
    { src: '/assets/deck-2.webp', altAr: 'محمد كردي', altEn: 'Muhammad Kordy' },
  ]

  /** Hero portrait: a small 3D tilt that follows the pointer (mouse and pen only). */
  tiltOrbit(e: PointerEvent): void {
    if (e.pointerType === 'touch') return;
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
    el.style.setProperty('--px', `${(x * 14).toFixed(1)}px`);
  }

  resetOrbit(e: PointerEvent): void {
    const el = e.currentTarget as HTMLElement;
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--px', '0px');
  }

  /** Real screenshot of each sample, taken from the sample page itself (assets/work/<lang>-<id>.webp). */
  workThumb(item: GalleryItem): string {
    return `/assets/work/${this.lang.isArabic ? 'ar' : 'en'}-${item.id}.webp`;
  }

  /** The buyer's question each kind of sample answers. */
  workQuestion(item: GalleryItem): string {
    const ar: Record<string, string> = {
      dashboard: 'كيف أتابع أداء شركتي بنظرة واحدة؟',
      report: 'ماذا يقول السوق قبل أن أقرر؟',
      presentation: 'كيف أعرض القرار على الإدارة أو المستثمر؟',
      budget: 'أين يذهب كل ريال، وكم يعود؟',
      strategy: 'من أين أبدأ دخول السوق؟',
    };
    const en: Record<string, string> = {
      dashboard: 'How do I see my business at a glance?',
      report: 'What does the market say before I decide?',
      presentation: 'How do I put the decision to management or investors?',
      budget: 'Where does every riyal go, and what comes back?',
      strategy: 'Where do I start entering the market?',
    };
    return (this.lang.isArabic ? ar : en)[item.type] ?? '';
  }

  /** Quote request built in the pricing section: picks the service and writes the message in the contact form. */
  onQuote(q: QuoteRequest): void {
    this.requestService(q.service);
    if (this.contactCmp) this.contactCmp.form.message = q.message;
  }

  /** "I want one like this": opens the contact form with the matching service picked. */
  /* ---------- Showroom cover-flow ---------- */
  cfDragX: number | null = null;
  cfIndex(): number {
    const list = this.filteredGalleryItems(); const f = this.featuredGalleryItem();
    return Math.max(0, list.findIndex((x) => x.id === f?.id));
  }
  /** Position of card i relative to the front card; mirrored in Arabic so "next" sits on the reading side. */
  cfOffset(i: number): number {
    const n = this.filteredGalleryItems().length;
    let d = i - this.cfIndex();
    if (n > 2) { if (d > n / 2) d -= n; if (d < -n / 2) d += n; }   // loop, so both sides always have cards
    return d * (this.lang.isArabic ? -1 : 1);
  }
  cfAbs(i: number): number { return Math.abs(this.cfOffset(i)); }
  cfTransform(i: number): string {
    const o = this.cfOffset(i), a = Math.abs(o), sign = Math.sign(o);
    if (o === 0) return 'translate(-50%, 0) translateZ(0) rotateY(0deg) scale(1)';
    const x = sign * (34 + (a - 1) * 15);            // % of the stage width
    return `translate(calc(-50% + ${x}%), 0) translateZ(${-120 * a}px) rotateY(${-sign * 42}deg) scale(${1 - a * 0.08})`;
  }
  cfStep(d: number): void {
    const list = this.filteredGalleryItems(); if (!list.length) return;
    const n = list.length, k = (this.cfIndex() + d + n) % n;
    this.featuredGalleryItem.set(list[k]);
  }
  cfDown(e: PointerEvent): void { this.cfDragX = e.clientX; }
  cfUp(e: PointerEvent): void {
    if (this.cfDragX === null) return;
    const dx = e.clientX - this.cfDragX; this.cfDragX = null;
    if (Math.abs(dx) > 60) this.cfStep((dx < 0 ? 1 : -1) * (this.lang.isArabic ? -1 : 1));
  }

  /** "Egyptian Cotton Hub (ECH)" → "ECH" in the one-line career strip. */
  shortCompany(name: string): string {
    const m = name.match(/\(([^)]+)\)/);
    return m ? m[1] : name;
  }

  askReference(): void {
    this.requestService(this.lang.isArabic ? 'أخرى' : 'Other');
    setTimeout(() => {
      if (this.contactCmp) this.contactCmp.form.message = this.lang.isArabic
        ? 'أود التحدث مع أحد عملائك السابقين قبل أن نبدأ. مشروعي عن: '
        : 'I would like to speak with one of your past clients before we start. My project is about: ';
    });
  }

  requestLike(item: GalleryItem): void {
    const byType: Record<string, [string, string]> = {
      dashboard: ['لوحات Power BI', 'Power BI dashboards'],
      report: ['بحث سوق وحجم السوق', 'Market research & sizing'],
      presentation: ['بحث سوق وحجم السوق', 'Market research & sizing'],
      budget: ['خطة عمل وميزانية تجارية', 'Business plan & commercial budget'],
      strategy: ['خطة دخول السوق والتسويق', 'Go-to-market & marketing plan'],
    };
    if (/جدوى|feasibility/i.test(item.title)) { this.requestService(this.lang.isArabic ? 'دراسة جدوى' : 'Feasibility study'); return; }
    if (/منافس|competitive/i.test(item.title)) { this.requestService(this.lang.isArabic ? 'تحليل المنافسين' : 'Competitor analysis'); return; }
    const pair = byType[item.type] ?? byType['report'];
    this.requestService(this.lang.isArabic ? pair[0] : pair[1]);
  }

  scrollRail(el: HTMLElement, dir: 1 | -1): void {
    const rtl = getComputedStyle(el).direction === 'rtl';
    el.scrollBy({ left: dir * (rtl ? -1 : 1) * el.clientWidth * 0.8, behavior: 'smooth' });
  }

  toggleAllWork(): void {
    const opening = !this.showAllWork();
    this.showAllWork.set(opening);
    if (!opening) this.scrollTo('reports');
  }

  /** Opens the Cal.com booking page when configured, otherwise the contact form. */
  bookCall(): void {
    if (SITE_CONFIG.bookingUrl && typeof window !== 'undefined') {
      window.open(SITE_CONFIG.bookingUrl, '_blank', 'noopener');
    } else {
      this.scrollTo('contact');
    }
  }

  /** Logos load from /assets/clients/. If a file is missing, the name shows as text instead (see logoFailed). */
  /** Logos load from /assets/clients/. If a file is missing, the name shows as text instead (see logoFailed).
   *  roleAr/roleEn: what I did there, shown when a visitor hovers the logo. Only real facts. */
  clientLogos: { name: string; name_ar?: string; src: string; h: number; roleAr?: string; roleEn?: string; failed?: boolean }[] = [
    { name: 'Misr University for Science and Technology (MUST)', name_ar: 'جامعة مصر للعلوم والتكنولوجيا', src: '/assets/clients/must.webp', h: 40,
      roleAr: 'رئيس قسم أبحاث السوق وذكاء الأعمال', roleEn: 'Head of Market Research & BI' },
    { name: 'Egyptian Cotton Hub (ECH)', src: '/assets/clients/ech.webp', h: 36,
      roleAr: 'قيادة ذكاء الأعمال ورؤى السوق', roleEn: 'Led BI and market insights' },
    { name: 'nit Home', src: '/assets/clients/nit.webp', h: 22, roleAr: 'علامة تحت مظلة ECH', roleEn: 'A brand under ECH' },
    { name: 'Mehalla Home', src: '/assets/clients/mehalla.webp', h: 40, roleAr: 'علامة تحت مظلة ECH', roleEn: 'A brand under ECH' },
    { name: 'Mashroo3k (BSS Group)', src: '/assets/clients/mashroo3k.svg', h: 24,
      roleAr: '347 دراسة جدوى وبحث سوق', roleEn: '347 feasibility and market studies' },
    { name: 'MIX & MATCH', src: '/assets/clients/mix-and-match.webp', h: 34, roleAr: 'مشروع مستقل (فريلانس)', roleEn: 'Freelance project' },
  ];

  logoFailed(c: { failed?: boolean }): void { c.failed = true; }

  /** Moves the gold spotlight inside a logo plate to follow the cursor. */
  spotLogo(e: PointerEvent): void {
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }

  certifications: Certification[] = [
    { title: 'Power BI Engineer Track', issuer: 'MCIT · 2025' },
    { title: 'AI Automation Workflow with n8n (Professional)', issuer: 'MCIT · 2026' },
    { title: 'Advanced Business Intelligence Analysis', issuer: 'Maven Analytics · 2024' },
    { title: 'How to Think Like an Analyst', issuer: 'Maven Analytics' },
    { title: 'Business Intelligence', issuer: 'DataCamp · 2024' },
    { title: 'Market Research and Consumer Behavior', issuer: 'Coursera · Alison · 2024–2025' },
    { title: 'Price Policy Analyst', issuer: 'Udemy · Dr. Ehab Mosallum · 2023' },
    { title: 'Maverick Marketing', issuer: 'Mr. Waleed Saied · 2022' },
    { title: 'Leadership and Decision-Making', issuer: 'The American University in Cairo (AUC) · 2017' },
    { title: 'English Language', issuer: 'The American University in Cairo (AUC) · 2016' },
  ];

  get filteredTestimonials(): Testimonial[] {
    const langKey = this.lang.isArabic ? 'ar' : 'en';
    const sector = this.selectedTestimonialSector();
    let list = this.testimonials.filter(t => t.lang === langKey);
    if (sector !== 'all') {
      list = list.filter(t => t.sector === sector);
    }
    return list;
  }

  setTestimonialSector(sector: string): void {
    this.selectedTestimonialSector.set(sector);
    setTimeout(() => {
      if (this.testiSwiper) {
        this.testiSwiper.update();
        this.testiSwiper.slideTo(0);
      }
    }, 100);
  }

  /**
   * Real client testimonials only. The section stays hidden while this list is empty.
   * Each quote is added twice: once in Arabic (lang 'ar') and once in its English translation (lang 'en'),
   * so visitors see it in the site's current language. Get the client's permission before publishing.
   * Template:
   *   { name: 'Client name', role: 'Title, Company', review: 'Quote', lang: 'en', sector: 'research', stars: 5 },
   *   { name: 'اسم العميل', role: 'المسمى، الشركة', review: 'النص', lang: 'ar', sector: 'research', stars: 5 },
   * sector: 'feasibility' | 'research' | 'exhibitions' | 'dashboards'
   */
  testimonials: Testimonial[] = [];

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      // Force scroll to top on refresh
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    this.api.getStats().subscribe({
      next: (d) => { this.stats.set(d); this.loadingStats.set(false); },
      error: () => this.loadingStats.set(false),
    });
    this.api.getServices().subscribe({
      next: (d) => { this.services.set(d); this.loadingServices.set(false); },
      error: () => this.loadingServices.set(false),
    });
    this.api.getProjects().subscribe({
      next: (d) => { this.projects.set(d); this.loadingProjects.set(false); },
      error: () => this.loadingProjects.set(false),
    });
  }

  private testiSwiper: any;
  private gallerySwiper: any;

  ngAfterViewInit(): void {
    if (typeof document !== 'undefined') {
      this.lang.currentLang$.subscribe(() => {
        this.updateMetaTags();
        setTimeout(() => this.initSwipers(), 50);
      });

      this.processObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry.isIntersecting) {
            this.isProcessVisible = true;
            this.processObserver?.disconnect();
          }
        },
        { threshold: 0.3 }
      );

      if (this.processSection) {
        this.processObserver.observe(this.processSection.nativeElement);
      }
    }
  }

  ngOnDestroy(): void {
    this.processObserver?.disconnect();
  }

  private updateMetaTags(): void {
    const pageTitle = this.lang.isArabic ? 'محمد كردي | استراتيجية الأعمال والبيانات' : 'Muhammad Kordy | Business Strategy & Data';
    const pageDescription = this.lang.isArabic 
      ? 'خبير في تحليل البيانات والذكاء التجاري. أساعد الشركات على تحويل البيانات المعقدة إلى رؤى استراتيجية تدعم اتخاذ القرار وتضاعف الأرباح.'
      : 'Expert in Data Analytics and Business Intelligence. I help companies turn complex data into strategic insights that drive decisions and maximize profits.';
    
    this.title.setTitle(pageTitle);
    
    // Update existing tags if they exist, or add new ones
    this.meta.updateTag({ name: 'description', content: pageDescription });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: pageDescription });
    this.meta.updateTag({ property: 'og:image', content: 'https://kordy-portfolio.web.app/assets/mohammed_profile.png' });
    this.meta.updateTag({ property: 'og:url', content: 'https://kordy-portfolio.web.app' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
  }

  private initSwipers(): void {
    if (this.testiSwiper) this.testiSwiper.destroy(true, true);
    if (this.gallerySwiper) this.gallerySwiper.destroy(true, true);

    this.testiSwiper = !document.querySelector('.testimonials-swiper') ? null : new Swiper('.testimonials-swiper', {
      modules: [Navigation, Pagination, Autoplay, Keyboard],
      grabCursor: true,
      centeredSlides: true,
      slidesPerView: 'auto',
      spaceBetween: 30,
      loop: true,
      autoplay: {
        delay: 4000,
        disableOnInteraction: false,
      },
      navigation: {
        nextEl: '.testi-btn-next',
        prevEl: '.testi-btn-prev',
      },
      pagination: {
        el: '.swiper-pagination',
        clickable: true,
      },
      keyboard: {
        enabled: true,
        onlyInViewport: true,
      }
    });

    this.gallerySwiper = !document.querySelector('.gallery-swiper') ? null : new Swiper('.gallery-swiper', {
      modules: [Navigation, Keyboard],
      grabCursor: true,
      centeredSlides: true,
      slidesPerView: 'auto',
      spaceBetween: 40,
      navigation: {
        nextEl: '.gallery-next',
        prevEl: '.gallery-prev',
      },
      keyboard: {
        enabled: true,
        onlyInViewport: true,
      }
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void { this.closeGalleryItem(); }



  @HostListener('window:mousemove', ['$event'])
  onMouseMove(e: MouseEvent): void {
    // Only react near the top of the page (hero region) and throttle to rAF.
    if (window.scrollY > window.innerHeight) return;
    if (this.rafPending) return;
    this.rafPending = true;
    requestAnimationFrame(() => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;   // -1..1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;  // -1..1
      this.px.set(nx);
      this.py.set(ny);
      this.rafPending = false;
    });
  }

  scrollTo(id: string): void {
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 20;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }

  downloadCV(event: Event): void {
    event.preventDefault();
    const link = document.createElement('a');
    link.href = '/assets/Muhammad_Kordy_CV.pdf';
    link.target = '_blank';
    link.download = 'Muhammad_Kordy_CV.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  downloadLeadMagnet(event: Event, emailInput: HTMLInputElement, honeypotInput: HTMLInputElement): void {
    event.preventDefault();
    const email = emailInput.value;
    if (!email || this.isSubmittingLead) return;

    // Honeypot check: bots will fill this field, humans won't
    if (honeypotInput && honeypotInput.value) {
      emailInput.value = '';
      this.showToast(this.lang.isArabic ? 'تم استلام طلبك! جاري تحميل النموذج المبدئي...' : 'Request received! The sample report is downloading...', 'success');
      return;
    }
    
    this.isSubmittingLead = true;
    const message = this.lang.isArabic 
      ? `[عاجل / هام جداً] هذا البريد الإلكتروني (${email}) يطلب الحصول على نموذج التقرير الاستخباري.`
      : `[HIGH IMPORTANCE] This email (${email}) requested the sample intelligence report.`;

    this.api.submitContact({
      name: 'Lead Magnet Request',
      email: email,
      service: 'Lead Magnet / Report Sample',
      message: message
    }).subscribe({
      next: () => {
        this.isSubmittingLead = false;
        emailInput.value = '';
        
        // Trigger file download
        const link = document.createElement('a');
        link.href = '/assets/Kordy_Market_Intelligence_Sample.pdf';
        link.download = 'Kordy_Market_Intelligence_Sample.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        this.showToast(this.lang.isArabic ? 'تم استلام طلبك! جاري تحميل النموذج المبدئي...' : 'Request received! The sample report is downloading...', 'success');
      },
      error: () => {
        this.isSubmittingLead = false;
        this.showToast(this.lang.isArabic ? 'حدث خطأ في الإرسال. يرجى المحاولة لاحقاً.' : 'An error occurred. Please try again.', 'error');
      }
    });
  }

  parseValue(v: string): number {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  setFilter(filter: string): void { this.activeFilter.set(filter); }

  openGalleryItem(item: GalleryItem): void {
    if (item.dashboardUrl) {
      this.router.navigate([item.dashboardUrl]);
    } else if (item.reportUrl) {
      this.router.navigate([item.reportUrl]);
    } else if (item.presentationUrl) {
      this.router.navigate([item.presentationUrl]);
    } else if (item.budgetUrl) {
      this.router.navigate([item.budgetUrl]);
    }
  }

  /* ---------- Quick look: open a sample in a window over the page, without leaving it ---------- */
  private sanitizer = inject(DomSanitizer);
  checkOpen = signal(false);
  quickLook = signal<GalleryItem | null>(null);
  quickUrl = signal<SafeResourceUrl | null>(null);
  quickLoaded = signal(false);
  openQuick(item: GalleryItem): void {
    const url = item.dashboardUrl || item.reportUrl || item.presentationUrl || item.budgetUrl;
    if (!url) return;
    this.quickLoaded.set(false);
    this.quickUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(url));
    this.quickLook.set(item);
    document.body.style.overflow = 'hidden';
    document.body.classList.add('ql-open');
  }
  closeQuick(): void {
    this.quickLook.set(null); this.quickUrl.set(null);
    document.body.style.overflow = '';
    document.body.classList.remove('ql-open');
  }

  closeGalleryItem(): void {
    this.selectedGalleryItem.set(null);
    document.body.style.overflow = '';
  }

  onGalleryItemHover(item: GalleryItem): void {
    this.featuredGalleryItem.set(item);
  }


  generateSparkline(data?: number[]): {stroke: string, area: string, lastY: number} {
    if (!data || data.length === 0) return {stroke: '', area: '', lastY: 0};
    const width = 300;
    const height = 60;
    const padding = 5;
    
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    
    const stepX = (width - padding * 2) / (data.length - 1);
    
    const points = data.map((val, i) => {
      const x = padding + i * stepX;
      const y = height - padding - ((val - min) / range) * (height - padding * 2);
      return {x, y};
    });

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const xMid = (points[i].x + points[i + 1].x) / 2;
      path += ` C ${xMid} ${points[i].y}, ${xMid} ${points[i+1].y}, ${points[i+1].x} ${points[i+1].y}`;
    }
    
    const area = `${path} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;
    return { stroke: path, area: area, lastY: points[points.length - 1].y };
  }

  stepFraction(i: number, total: number): string {
    return (i + 1).toString().padStart(2, '0') + ' / ' + total.toString().padStart(2, '0');
  }

  showToast(message: string, type: 'success' | 'error' = 'success'): void {
    this.toast.set({ message, type, visible: true });
    setTimeout(() => {
      const current = this.toast();
      if (current) {
        this.toast.set({ ...current, visible: false });
      }
    }, 4500);
  }

  submit(formRef: NgForm): void {
    if (formRef.invalid || this.submitting()) return;
    this.submitting.set(true);
    this.serverError.set(null);
    this.fieldErrors.set({});
    this.api
      .submitContact({
        name: this.form.name.trim(),
        organization: this.form.organization.trim() || null,
        email: this.form.email.trim() || null,
        service: this.form.service || null,
        message: this.form.message.trim(),
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.submitted.set(true);
          this.form = { name: '', organization: '', email: '', service: '', message: '' };
          formRef.resetForm();
        },
        error: (err) => {
          this.submitting.set(false);
          if (err?.status === 422 && err?.error?.errors) {
            this.fieldErrors.set(err.error.errors);
          } else {
            this.serverError.set('Something went wrong. Please try again or email muhammadkordy98@gmail.com.');
          }
        },
      });
  }

  fieldErr(name: string): string | null {
    const errs = this.fieldErrors()[name];
    return errs && errs.length ? errs[0] : null;
  }
}
