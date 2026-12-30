import {
  Component, OnInit, OnDestroy, HostListener,
  ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef, inject, PLATFORM_ID
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { RevealDirective } from '../core/reveal.directive';
import { FormsModule } from '@angular/forms';
import * as echarts from 'echarts';
import { LanguageService } from '../core/language.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-market-research-report',
  standalone: true,
  imports: [CommonModule, RouterModule, RevealDirective, FormsModule],
  templateUrl: './market-research-report.component.html',
  styleUrl: './market-research-report.component.css'
})
export class MarketResearchReportComponent implements OnInit, AfterViewInit, OnDestroy {
  lang = inject(LanguageService);
  private platformId = inject(PLATFORM_ID);
  private langSub!: Subscription;

  charts: echarts.ECharts[] = [];
  currentYear = new Date().getFullYear();

  // Settings
  currency: 'USD' | 'EGP' = 'USD';
  scenario: 'base' | 'optimistic' | 'conservative' = 'base';

  // AI State
  aiExplanationActive = false;
  chatMessages: { role: string, content: string, actions?: any[] }[] = [];
  isTyping = false;
  chatInput = '';

  @ViewChild('chatContainer') chatContainer!: ElementRef;

  // Active TOC section tracking
  activeSection = 's1';

  reportData = {
    macro: {
      years: [2020, 2021, 2022, 2023, 2024, 2025, 2026],
      gdpGrowth: [3.2, 2.1, 6.8, 5.4, 4.7, 4.9, 5.2],
      inflation: [5.1, 4.8, 13.9, 33.9, 27.5, 20.0, 15.0],
      digitalAdoption: [48, 55, 62, 70, 77, 84, 90]
    },
    historical: {
      years: [2020, 2021, 2022, 2023, 2024, 2025],
      values: [1.2, 1.6, 2.1, 2.7, 3.4, 4.2]
    },
    scenarios: {
      years: [2025, 2026, 2027, 2028, 2029, 2030],
      base: [4.2, 5.1, 6.2, 7.5, 9.1, 11.0],
      optimistic: [4.2, 5.5, 7.0, 9.0, 11.5, 14.8],
      conservative: [4.2, 4.9, 5.7, 6.6, 7.6, 8.8]
    },
    segments: [
      { name: 'الشركات الكبرى', nameEn: 'Large Enterprises', share: 52, growth: 9 },
      { name: 'الشركات الصغيرة والمتوسطة', nameEn: 'SMEs', share: 32, growth: 24 },
      { name: 'الحكومة والقطاع العام', nameEn: 'Government & Public Sector', share: 16, growth: 14 }
    ],
    products: {
      categories: ['تحليلات متقدمة', 'مشتريات رقمية', 'حلول سلسلة التوريد', 'أسواق B2B'],
      categoriesEn: ['Advanced Analytics', 'Digital Procurement', 'Supply Chain Solutions', 'B2B Marketplaces'],
      sizes: [2.2, 1.6, 0.6, 0.4],
      growth: [16, 20, 13, 28]
    },
    demandDrivers: [
      { name: 'التحول الرقمي الحكومي', nameEn: 'Government Digitalization', impact: 96 },
      { name: 'نمو قطاع التجارة الإلكترونية', nameEn: 'E-commerce Sector Growth', impact: 91 },
      { name: 'تطور البنية التحتية للبيانات', nameEn: 'Data Infrastructure Evolution', impact: 84 },
      { name: 'الضغوط التنافسية', nameEn: 'Competitive Pressures', impact: 78 },
      { name: 'دعم ريادة الأعمال', nameEn: 'Entrepreneurship Support', impact: 72 }
    ],
    pestle: [
      { factor: 'سياسي', factorEn: 'Political', desc: 'استراتيجية رقمنة الحكومة 2030', descEn: 'Government Digitization Strategy 2030', impact: 'إيجابي عالي', impactEn: 'High Positive', time: 'طويل المدى', timeEn: 'Long-term' },
      { factor: 'اقتصادي', factorEn: 'Economic', desc: 'نمو الناتج المحلي خارج النفط', descEn: 'Non-oil GDP Growth', impact: 'إيجابي', impactEn: 'Positive', time: 'متوسط المدى', timeEn: 'Medium-term' },
      { factor: 'اجتماعي', factorEn: 'Social', desc: 'جيل Z الرقمي الأصيل', descEn: 'Digital-native Gen Z', impact: 'إيجابي', impactEn: 'Positive', time: 'طويل المدى', timeEn: 'Long-term' },
      { factor: 'تقني', factorEn: 'Technological', desc: 'الذكاء الاصطناعي التوليدي', descEn: 'Generative AI Adoption', impact: 'مُخِل', impactEn: 'Disruptive', time: 'قصير المدى', timeEn: 'Short-term' },
      { factor: 'قانوني', factorEn: 'Legal', desc: 'قوانين حماية البيانات الشخصية', descEn: 'Personal Data Protection Laws', impact: 'مقيِّد', impactEn: 'Restrictive', time: 'قصير المدى', timeEn: 'Short-term' },
      { factor: 'بيئي', factorEn: 'Environmental', desc: 'التجارة الخضراء المستدامة', descEn: 'Sustainable Green Commerce', impact: 'إيجابي', impactEn: 'Positive', time: 'متوسط المدى', timeEn: 'Medium-term' }
    ],
    competitors: [
      { name: 'المنصات العالمية الكبرى', nameEn: 'Global Megaplatforms', share: 18, growth: 6, local: 35 },
      { name: 'الشركات المحلية الرائدة', nameEn: 'Local Market Leaders', share: 14, growth: 22, local: 92 },
      { name: 'الشركات الناشئة المتخصصة', nameEn: 'Specialized Startups', share: 10, growth: 38, local: 80 },
      { name: 'أخرى (مجزأة)', nameEn: 'Others (Fragmented)', share: 58, growth: 11, local: 55 }
    ],
    channels: [
      { name: 'المبيعات المباشرة', nameEn: 'Direct Sales', share: 38, growth: 6 },
      { name: 'شركاء التكامل النظامي', nameEn: 'System Integrators', share: 36, growth: 14 },
      { name: 'الأسواق الرقمية السحابية', nameEn: 'Cloud Marketplaces', share: 26, growth: 38 }
    ],
    consumerDecision: [
      { factor: 'السعر والتكلفة الإجمالية', factorEn: 'Price & Total Cost', score: 88 },
      { factor: 'سهولة التكامل', factorEn: 'Ease of Integration', score: 82 },
      { factor: 'الدعم المحلي', factorEn: 'Local Support', score: 79 },
      { factor: 'الأمان والامتثال', factorEn: 'Security & Compliance', score: 76 },
      { factor: 'سمعة العلامة التجارية', factorEn: 'Brand Reputation', score: 68 }
    ],
    consumerBehavior: {
      years: [2021, 2022, 2023, 2024, 2025, 2026],
      online: [30, 38, 47, 56, 65, 73],
      offline: [70, 62, 53, 44, 35, 27]
    },
    opportunities: [
      { x: 72, y: 38, name: 'برمجيات SME السحابية', nameEn: 'Cloud SME Software', size: 85 },
      { x: 45, y: 52, name: 'المدن الأقل تنافساً', nameEn: 'Under-penetrated Cities', size: 65 },
      { x: 85, y: 15, name: 'استبدال ERP الكبيرة', nameEn: 'Legacy ERP Replacement', size: 35 },
      { x: 28, y: 68, name: 'حلول الذكاء الاصطناعي', nameEn: 'AI-driven Analytics', size: 55 },
      { x: 60, y: 44, name: 'تحليلات التجزئة', nameEn: 'Retail Analytics Platform', size: 70 }
    ],
    risks: [
      { prob: 3, impact: 5, name: 'غرامات حماية البيانات', nameEn: 'Data Protection Penalties', mitigation: 'الامتثال المبكر', mitigationEn: 'Early Compliance' },
      { prob: 4, impact: 4, name: 'نقص الكوادر التقنية', nameEn: 'Tech Talent Shortage', mitigation: 'برامج التدريب', mitigationEn: 'Training Programs' },
      { prob: 2, impact: 3, name: 'تراجع اقتصادي', nameEn: 'Economic Downturn', mitigation: 'تنويع العملاء', mitigationEn: 'Customer Diversification' },
      { prob: 3, impact: 4, name: 'إغراق أسعار خارجي', nameEn: 'Foreign Price Dumping', mitigation: 'التمييز بالجودة', mitigationEn: 'Quality Differentiation' }
    ]
  };

  summaryHighlights = [
    { label: 'حجم السوق الحالي (2026)', labelEn: 'Current Market Size (2026)', value: '4.2B', unit: 'USD', unitEn: 'USD', trend: '+21%', trendEn: '+21%', pos: true },
    { label: 'معدل النمو السنوي المركب', labelEn: 'Compound Annual Growth Rate', value: '14.8%', unit: 'CAGR', unitEn: 'CAGR', trend: '2026–2030', trendEn: '2026–2030', pos: true },
    { label: 'القطاع الأسرع نمواً', labelEn: 'Fastest Growing Segment', value: '24%', unit: 'سنوياً', unitEn: '/yr', trend: 'SME', trendEn: 'SME', pos: true },
    { label: 'التوقع عام 2030', labelEn: 'Forecast Size (2030)', value: '11.0B', unit: 'USD', unitEn: 'USD', trend: 'سيناريو القاعدة', trendEn: 'Base Scenario', pos: true },
    { label: 'الاختراق الرقمي', labelEn: 'Digital Penetration', value: '84%', unit: 'من السوق', unitEn: 'of Market', trend: '+7%', trendEn: '+7%', pos: true },
    { label: 'متوسط العائد لكل مستخدم (ARPU)', labelEn: 'Avg Revenue Per User (ARPU)', value: '$180', unit: 'سنوياً', unitEn: '/yr', trend: '+15%', trendEn: '+15%', pos: true },
    { label: 'حصة التجارة الإلكترونية للجوال', labelEn: 'Mobile Commerce Share', value: '78%', unit: 'من المعاملات', unitEn: 'of Txns', trend: '+12%', trendEn: '+12%', pos: true }
  ];

  buyerPersonas = [
    { icon: '🏢', title: 'المدير التنفيذي', titleEn: 'Executive CEO', desc: 'يبحث عن رؤية استراتيجية شاملة وتقارير على مستوى مجلس الإدارة.', descEn: 'Looks for comprehensive strategic vision and board-level reports.', trigger: 'ROI الواضح والمقارنة التنافسية', triggerEn: 'Clear ROI and competitive comparison' },
    { icon: '📊', title: 'مدير التحليلات', titleEn: 'Analytics Manager', desc: 'يريد بيانات دقيقة وأدوات قابلة للتخصيص ودعم تقني متاح.', descEn: 'Requires accurate data, customizable tools, and reliable tech support.', trigger: 'جودة البيانات وعمق التحليل', triggerEn: 'Data quality and deep analysis' },
    { icon: '🚀', title: 'صاحب الشركة الناشئة', titleEn: 'Startup Owner', desc: 'يبحث عن حلول سريعة التطبيق واقتصادية تناسب ميزانيته.', descEn: 'Looks for fast-deployment, cost-effective solutions for tight budgets.', trigger: 'السرعة والتكلفة المنخفضة', triggerEn: 'Speed and low cost' },
    { icon: '🏛️', title: 'مسؤول القطاع العام', titleEn: 'Public Sector Officer', desc: 'يولي الامتثال والأمان أولوية قصوى فوق كل اعتبار.', descEn: 'Prioritizes compliance, security, and official certifications above all.', trigger: 'الامتثال القانوني والشهادات الرسمية', triggerEn: 'Legal compliance and certifications' }
  ];

  strategicRecs = [
    {
      num: '01', color: '#D8B978',
      title: 'اختراق قطاع الشركات الصغيرة والمتوسطة', titleEn: 'Penetrate the SME Segment',
      body: 'مع نمو يتجاوز 24% سنوياً، يمثل هذا القطاع الذهب غير المستخرج. ابنِ حزمة "plug-and-play" خفيفة بأسعار اشتراك شهرية مرنة.', bodyEn: 'Growing at 24% annually, this segment is gold. Build a lightweight plug-and-play tier with flexible monthly pricing.',
      priority: 'عاجل', priorityEn: 'Urgent'
    },
    {
      num: '02', color: '#3B82F6',
      title: 'التوسع الجغرافي في المحافظات', titleEn: 'Geographic Expansion to Provinces',
      body: 'هناك نقص حاد في الخدمات الرقمية الموثوقة خارج العواصم. دخول هذه المناطق يمنحك موقعاً احتكارياً بتكلفة تنافسية أقل.', bodyEn: 'There is a severe lack of reliable digital services outside the capitals. Entering these markets grants first-mover advantage.',
      priority: 'مهم', priorityEn: 'Important'
    },
    {
      num: '03', color: '#10B981',
      title: 'الامتثال كحاجز تنافسي', titleEn: 'Compliance as a Competitive Barrier',
      body: 'الاستثمار المبكر في قوانين حماية البيانات سيكون درعاً دائماً يمنع المنافسين الأجانب الرخيصين من دخول سوقك.', bodyEn: 'Early investment in local data protection regulations forms a moat that keeps cheap foreign platforms out.',
      priority: 'استراتيجي', priorityEn: 'Strategic'
    },
    {
      num: '04', color: '#8B5CF6',
      title: 'الذكاء الاصطناعي كميزة تمييزية', titleEn: 'AI as a Differentiator',
      body: 'المنافسون لم يدمجوا الذكاء الاصطناعي التوليدي بعد في منتجاتهم. الفرصة الآن لتقديم رؤى تنبؤية لا يستطيع غيرك تقديمها.', bodyEn: 'Competitors have not yet embedded generative AI in their offerings. Integrate it now to provide predictive insights.',
      priority: 'مستقبلي', priorityEn: 'Future'
    }
  ];

  private viewInitialized = false;

  constructor(private titleService: Title, private meta: Meta, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.langSub = this.lang.currentLang$.subscribe(() => {
      const isAr = this.lang.isArabic;
      const title = isAr ? 'تقرير أبحاث السوق الشامل، محمد كردي' : 'Comprehensive Market Research Report, Mohammed Kordy';
      const desc = isAr 
        ? 'تقرير استخباراتي عميق يغطي حجم السوق، محركات الطلب، تحليل المنافسة، ورسم خريطة الفرص.' 
        : 'In-depth market research report covering market sizing, demand drivers, competitive landscape, and opportunity mapping.';
      this.titleService.setTitle(title);
      this.meta.updateTag({ name: 'description', content: desc });
      this.meta.updateTag({ name: 'robots', content: 'index, follow' });
      if (this.viewInitialized) {
        this.initAllCharts();
      }
      this.cdr.detectChanges();
    });
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo(0, 0);
    }
  }

  ngAfterViewInit() {
    this.viewInitialized = true;
    if (isPlatformBrowser(this.platformId)) {
      this.initAllCharts();
      this.initScrollSpy();
    }
    this.cdr.detectChanges();
  }

  ngOnDestroy() {
    this.charts.forEach(c => c.dispose());
    if (this.langSub) {
      this.langSub.unsubscribe();
    }
  }

  @HostListener('window:resize')
  onResize() { this.charts.forEach(c => c.resize()); }

  @HostListener('window:scroll')
  onScroll() {
    if (!isPlatformBrowser(this.platformId)) return;
    const sections = ['s1','s2','s3','s4','s5','s6','s7','s8','s9','s10','s11','s12'];
    for (const id of sections.reverse()) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 120) {
        this.activeSection = id;
        break;
      }
    }
  }

  initScrollSpy() {
    this.onScroll();
  }

  get mult() { return this.currency === 'EGP' ? 49 : 1; }
  formatCurrency(val: number, decimals = 1) {
    const v = val * this.mult;
    if (this.lang.isArabic) {
      if (this.currency === 'EGP') return `${v.toFixed(0)} مليار جنيه`;
      return `${v.toFixed(decimals)} مليار دولار`;
    } else {
      if (this.currency === 'EGP') return `${v.toFixed(0)}B EGP`;
      return `${v.toFixed(decimals)}B USD`;
    }
  }

  get currentCagr() {
    if (this.scenario === 'optimistic') return '20.0%';
    if (this.scenario === 'conservative') return '10.0%';
    return '14.8%';
  }

  get currentForecastSize() {
    if (this.scenario === 'optimistic') return 14.8;
    if (this.scenario === 'conservative') return 8.8;
    return 11.0;
  }

  changeScenario(sc: 'base' | 'optimistic' | 'conservative') {
    this.scenario = sc;
    this.initAllCharts();
    this.cdr.detectChanges();
  }

  changeCurrency(cur: 'USD' | 'EGP') {
    this.currency = cur;
    this.initAllCharts();
    this.cdr.detectChanges();
  }

  exportHtml() {
    if (!isPlatformBrowser(this.platformId)) return;
    const htmlContent = document.documentElement.outerHTML;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'تقرير_ابحاث_السوق_محمد_كردي.html';
    a.click();
    URL.revokeObjectURL(url);
  }

  exportPdf() { 
    if (isPlatformBrowser(this.platformId)) {
      window.print();
    }
  }

  share(platform: string) {
    if (!isPlatformBrowser(this.platformId)) return;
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

  private tc = '#94A3B8';
  private sl = { lineStyle: { color: 'rgba(255,255,255,0.05)' } };

  private initAllCharts() {
    this.charts.forEach(c => c.dispose());
    this.charts = [];
    const isAr = this.lang.isArabic;

    // 1. Macro Environment
    this.createChart('chart-macro', {
      tooltip: { trigger: 'axis' },
      legend: { data: [isAr ? 'نمو الناتج المحلي %' : 'GDP Growth %', isAr ? 'اعتماد رقمي %' : 'Digital Adoption %', isAr ? 'التضخم %' : 'Inflation %'], textStyle: { color: this.tc }, bottom: 0 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: this.reportData.macro.years, axisLabel: { color: this.tc } },
      yAxis: [
        { type: 'value', name: '%', axisLabel: { color: this.tc }, splitLine: this.sl },
        { type: 'value', name: isAr ? 'اعتماد %' : 'Adoption %', position: 'right', axisLabel: { color: this.tc }, splitLine: { show: false } }
      ],
      series: [
        { name: isAr ? 'نمو الناتج المحلي %' : 'GDP Growth %', type: 'bar', data: this.reportData.macro.gdpGrowth, itemStyle: { color: '#D8B978' } },
        { name: isAr ? 'التضخم %' : 'Inflation %', type: 'bar', data: this.reportData.macro.inflation, itemStyle: { color: '#EF4444', opacity: 0.7 } },
        { name: isAr ? 'اعتماد رقمي %' : 'Digital Adoption %', type: 'line', yAxisIndex: 1, data: this.reportData.macro.digitalAdoption, smooth: true, lineStyle: { color: '#3B82F6', width: 3 }, symbolSize: 8 }
      ]
    });

    // 2. Historical market
    this.createChart('chart-historical', {
      tooltip: { trigger: 'axis', formatter: (p: any) => `${p[0].name}<br/>${p[0].marker} ${this.formatCurrency(p[0].value / this.mult)}` },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: this.reportData.historical.years, axisLabel: { color: this.tc } },
      yAxis: { type: 'value', name: isAr ? 'مليار' : 'Billion', axisLabel: { color: this.tc }, splitLine: this.sl },
      series: [{
        data: this.reportData.historical.values.map(v => v * this.mult),
        type: 'line',
        areaStyle: { opacity: 0.25, color: '#10B981' },
        lineStyle: { color: '#10B981', width: 3 },
        smooth: true,
        symbolSize: 10,
        label: { show: true, position: 'top', formatter: (p: any) => p.value.toFixed(1), color: '#fff' }
      }]
    });

    // 3. Forecast
    const forecastData = (this.reportData.scenarios as any)[this.scenario].map((v: number) => v * this.mult);
    this.createChart('chart-forecast', {
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: this.reportData.scenarios.years, axisLabel: { color: this.tc } },
      yAxis: { type: 'value', name: isAr ? 'مليار' : 'Billion', axisLabel: { color: this.tc }, splitLine: this.sl },
      series: [{
        data: forecastData,
        type: 'bar',
        itemStyle: { borderRadius: [6, 6, 0, 0], color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#D8B978' }, { offset: 1, color: '#8B6914' }] } },
        label: { show: true, position: 'top', formatter: (p: any) => p.value.toFixed(1), color: '#fff' }
      }]
    });

    // 4. Scenarios comparison
    this.createChart('chart-scenarios', {
      tooltip: { trigger: 'axis' },
      legend: { data: [isAr ? 'متفائل' : 'Optimistic', isAr ? 'قاعدة' : 'Base', isAr ? 'متحفظ' : 'Conservative'], textStyle: { color: this.tc }, bottom: 0 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: this.reportData.scenarios.years, axisLabel: { color: this.tc } },
      yAxis: { type: 'value', name: isAr ? 'مليار' : 'Billion', axisLabel: { color: this.tc }, splitLine: this.sl },
      series: [
        { name: isAr ? 'متفائل' : 'Optimistic', type: 'line', data: this.reportData.scenarios.optimistic.map(v => v * this.mult), itemStyle: { color: '#10B981' }, smooth: true, lineStyle: { width: 3 } },
        { name: isAr ? 'قاعدة' : 'Base', type: 'line', data: this.reportData.scenarios.base.map(v => v * this.mult), itemStyle: { color: '#D8B978' }, smooth: true, areaStyle: { opacity: 0.1 }, lineStyle: { width: 3 } },
        { name: isAr ? 'متحفظ' : 'Conservative', type: 'line', data: this.reportData.scenarios.conservative.map(v => v * this.mult), itemStyle: { color: '#EF4444' }, smooth: true, lineStyle: { width: 3 } }
      ]
    });

    // 5. Segments Donut
    this.createChart('chart-segment-donut', {
      tooltip: { trigger: 'item', formatter: '{b}: {c}%' },
      legend: { bottom: 0, textStyle: { color: this.tc } },
      series: [{
        type: 'pie', radius: ['42%', '68%'], center: ['50%', '45%'],
        data: this.reportData.segments.map(s => ({ name: isAr ? s.name : s.nameEn, value: s.share })),
        label: { color: '#fff', formatter: '{b}\n{d}%' },
        itemStyle: { borderWidth: 2, borderColor: '#07090F' }
      }]
    });

    // 6. Segment Growth
    this.createChart('chart-segment-growth', {
      tooltip: { trigger: 'axis', formatter: isAr ? '{b}: {c}% سنوياً' : '{b}: {c}% /yr' },
      grid: { left: '3%', right: '15%', bottom: '5%', containLabel: true },
      xAxis: { type: 'value', name: isAr ? 'نمو %' : 'Growth %', axisLabel: { color: this.tc }, splitLine: this.sl },
      yAxis: { type: 'category', data: this.reportData.segments.map(s => isAr ? s.name : s.nameEn), axisLabel: { color: this.tc } },
      series: [{
        type: 'bar', data: this.reportData.segments.map(s => s.growth),
        label: { show: true, position: 'right', formatter: '{c}%', color: '#fff' },
        itemStyle: { borderRadius: [0, 6, 6, 0], color: '#8B5CF6' }
      }]
    });

    // 7. Product categories
    this.createChart('chart-product-category', {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { data: [isAr ? 'حجم السوق' : 'Market Size', isAr ? 'نمو سنوي %' : 'Annual Growth %'], textStyle: { color: this.tc }, bottom: 0 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: isAr ? this.reportData.products.categories : this.reportData.products.categoriesEn, axisLabel: { color: this.tc, interval: 0 } },
      yAxis: [
        { type: 'value', name: isAr ? 'مليار' : 'Billion', axisLabel: { color: this.tc }, splitLine: this.sl },
        { type: 'value', name: isAr ? 'نمو %' : 'Growth %', position: 'right', axisLabel: { color: this.tc }, splitLine: { show: false } }
      ],
      series: [
        { name: isAr ? 'حجم السوق' : 'Market Size', type: 'bar', data: this.reportData.products.sizes.map(v => v * this.mult), itemStyle: { borderRadius: [4, 4, 0, 0], color: '#0EA5E9' } },
        { name: isAr ? 'نمو سنوي %' : 'Annual Growth %', type: 'line', yAxisIndex: 1, data: this.reportData.products.growth, lineStyle: { color: '#F59E0B', width: 3 }, symbolSize: 10 }
      ]
    });

    // 8. Demand Drivers horizontal bars
    this.createChart('chart-demand-drivers', {
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '5%', containLabel: true },
      xAxis: { type: 'value', max: 100, name: isAr ? 'درجة التأثير' : 'Impact Score', axisLabel: { color: this.tc }, splitLine: this.sl },
      yAxis: { type: 'category', data: this.reportData.demandDrivers.map(d => isAr ? d.name : d.nameEn).reverse(), axisLabel: { color: this.tc } },
      series: [{
        type: 'bar',
        data: this.reportData.demandDrivers.map(d => d.impact).reverse(),
        itemStyle: {
          borderRadius: [0, 6, 6, 0],
          color: (params: any) => {
            const colors = ['#D8B978', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6'];
            return colors[params.dataIndex % colors.length];
          }
        },
        label: { show: true, position: 'right', color: '#fff' }
      }]
    });

    // 9. Competitor Scatter
    this.createChart('chart-competitor-scatter', {
      tooltip: { trigger: 'item', formatter: (p: any) => `<b>${p.data[2]}</b><br/>${isAr ? 'الحصة' : 'Share'}: ${p.data[0]}%<br/>${isAr ? 'النمو' : 'Growth'}: ${p.data[1]}%` },
      grid: { left: '3%', right: '15%', bottom: '15%', containLabel: true },
      xAxis: { type: 'value', name: isAr ? 'الحصة السوقية %' : 'Market Share %', axisLabel: { color: this.tc }, splitLine: this.sl },
      yAxis: { type: 'value', name: isAr ? 'نمو سنوي %' : 'Annual Growth %', axisLabel: { color: this.tc }, splitLine: this.sl },
      series: [{
        type: 'scatter', symbolSize: 35,
        data: this.reportData.competitors.map(c => [c.share, c.growth, isAr ? c.name : c.nameEn]),
        itemStyle: { color: '#3B82F6', opacity: 0.85 },
        label: { show: true, formatter: (p: any) => p.data[2], position: 'right', color: '#fff', fontSize: 11 }
      }]
    });

    // 10. Competitor Radar
    this.createChart('chart-competitor-radar', {
      tooltip: {},
      legend: { bottom: 0, textStyle: { color: this.tc } },
      radar: {
        indicator: [
          { name: isAr ? 'العلامة التجارية' : 'Brand Strength', max: 5 },
          { name: isAr ? 'التوطين' : 'Localization', max: 5 },
          { name: isAr ? 'السعر' : 'Pricing', max: 5 },
          { name: isAr ? 'الدعم المحلي' : 'Local Support', max: 5 },
          { name: isAr ? 'الابتكار' : 'Innovation', max: 5 }
        ],
        axisName: { color: '#CBD5E1' },
        center: ['50%', '45%']
      },
      series: [{ type: 'radar', data: [
        { value: [5, 3, 1, 2, 4], name: isAr ? 'المنصات العالمية' : 'Global Platforms', itemStyle: { color: '#EF4444' }, areaStyle: { opacity: 0.1 } },
        { value: [3, 5, 4, 5, 3], name: isAr ? 'المحليون الرائدون' : 'Local Leaders', itemStyle: { color: '#10B981' }, areaStyle: { opacity: 0.1 } },
        { value: [2, 3, 5, 4, 5], name: isAr ? 'الناشئون' : 'Startups', itemStyle: { color: '#3B82F6' }, areaStyle: { opacity: 0.1 } }
      ]}]
    });

    // 11. Consumer Decision Factors
    this.createChart('chart-consumer-decision', {
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '5%', containLabel: true },
      xAxis: { type: 'value', max: 100, axisLabel: { color: this.tc }, splitLine: this.sl },
      yAxis: { type: 'category', data: this.reportData.consumerDecision.map(d => isAr ? d.factor : d.factorEn).reverse(), axisLabel: { color: this.tc } },
      series: [{
        type: 'bar',
        data: this.reportData.consumerDecision.map(d => d.score).reverse(),
        itemStyle: { borderRadius: [0, 6, 6, 0], color: '#D8B978' },
        label: { show: true, position: 'right', color: '#fff' }
      }]
    });

    // 12. Consumer Behavior Trend
    this.createChart('chart-consumer-behavior', {
      tooltip: { trigger: 'axis', formatter: isAr ? '{b}<br/>رقمي: {c0}%<br/>تقليدي: {c1}%' : '{b}<br/>Digital: {c0}%<br/>Traditional: {c1}%' },
      legend: { data: [isAr ? 'قنوات رقمية' : 'Digital Channels', isAr ? 'قنوات تقليدية' : 'Traditional Channels'], textStyle: { color: this.tc }, bottom: 0 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: this.reportData.consumerBehavior.years, axisLabel: { color: this.tc } },
      yAxis: { type: 'value', max: 100, name: '%', axisLabel: { color: this.tc }, splitLine: this.sl },
      series: [
        { name: isAr ? 'قنوات رقمية' : 'Digital Channels', type: 'line', areaStyle: { opacity: 0.3 }, stack: 'total', data: this.reportData.consumerBehavior.online, lineStyle: { color: '#10B981' }, itemStyle: { color: '#10B981' }, smooth: true },
        { name: isAr ? 'قنوات تقليدية' : 'Traditional Channels', type: 'line', areaStyle: { opacity: 0.3 }, stack: 'total', data: this.reportData.consumerBehavior.offline, lineStyle: { color: '#64748B' }, itemStyle: { color: '#64748B' }, smooth: true }
      ]
    });

    // 13. Channels
    this.createChart('chart-channels', {
      tooltip: { trigger: 'axis' },
      legend: { data: [isAr ? 'الحصة %' : 'Share %', isAr ? 'النمو %' : 'Growth %'], textStyle: { color: this.tc }, bottom: 0 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: this.reportData.channels.map(c => isAr ? c.name : c.nameEn), axisLabel: { color: this.tc } },
      yAxis: { type: 'value', name: '%', axisLabel: { color: this.tc }, splitLine: this.sl },
      series: [
        { name: isAr ? 'الحصة %' : 'Share %', type: 'bar', data: this.reportData.channels.map(c => c.share), itemStyle: { borderRadius: [4, 4, 0, 0], color: '#D8B978' } },
        { name: isAr ? 'النمو %' : 'Growth %', type: 'line', data: this.reportData.channels.map(c => c.growth), symbolSize: 10, lineStyle: { color: '#EF4444', width: 3 } }
      ]
    });

    // 14. Opportunity Bubble
    this.createChart('chart-opportunity', {
      tooltip: { trigger: 'item', formatter: (p: any) => `<b>${p.data[2]}</b><br/>${isAr ? 'الجاذبية' : 'Attractiveness'}: ${p.data[0]}<br/>${isAr ? 'النمو' : 'Growth'}: ${p.data[1]}%` },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'value', name: isAr ? 'جاذبية السوق' : 'Market Attractiveness', axisLabel: { color: this.tc }, splitLine: this.sl },
      yAxis: { type: 'value', name: isAr ? 'معدل النمو %' : 'Growth Rate %', axisLabel: { color: this.tc }, splitLine: this.sl },
      series: [{
        type: 'scatter',
        symbolSize: (data: any) => data[3],
        data: this.reportData.opportunities.map(o => [o.x, o.y, isAr ? o.name : o.nameEn, o.size]),
        itemStyle: { color: '#10B981', opacity: 0.75 },
        label: { show: true, formatter: (p: any) => p.data[2], position: 'top', color: '#fff', fontSize: 11 }
      }]
    });

    // 15. Risk Heatmap
    const riskXData = isAr ? ['منخفض', 'متوسط', 'عالٍ', 'عالٍ جداً', 'حرج'] : ['Low', 'Medium', 'High', 'Very High', 'Critical'];
    this.createChart('chart-risk', {
      tooltip: { position: 'top', formatter: (p: any) => `<b>${p.data[2]}</b><br/>${isAr ? 'الاحتمالية' : 'Likelihood'}: ${p.data[0]}<br/>${isAr ? 'التأثير' : 'Impact'}: ${p.data[1]}` },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: riskXData, name: isAr ? 'الاحتمالية' : 'Likelihood', axisLabel: { color: this.tc } },
      yAxis: { type: 'category', data: riskXData, name: isAr ? 'التأثير' : 'Impact', axisLabel: { color: this.tc } },
      visualMap: { min: 0, max: 10, calculable: true, orient: 'horizontal', left: 'center', bottom: '0%', textStyle: { color: this.tc }, inRange: { color: ['#10B981', '#F59E0B', '#EF4444'] } },
      series: [{
        type: 'heatmap',
        data: this.reportData.risks.map(r => [r.prob - 1, r.impact - 1, isAr ? r.name : r.nameEn, r.prob + r.impact]),
        label: { show: true, formatter: (p: any) => p.data[2], color: '#fff', fontSize: 10 }
      }]
    });
  }

  private createChart(id: string, option: any) {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = document.getElementById(id);
    if (!el) return;
    const chart = echarts.init(el);
    option.backgroundColor = 'transparent';
    chart.setOption(option);
    this.charts.push(chart);
  }

  // ─── AI COMPANION ───────────────────────────────────────────────
  openAi() {
    this.aiExplanationActive = true;
    this.chatMessages = [];
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = 'hidden';
    }
    this.isTyping = true;
    const isAr = this.lang.isArabic;
    setTimeout(() => {
      this.chatMessages.push({
        role: 'ai',
        content: isAr
          ? 'أهلاً بك. أنا رفيقك الذكي في هذا التقرير.\n\nلقد تعمقت في تحليل بيانات السوق من أجلك. دعني أشاركك أبرز ما وجدت:\n\n📊 حجم السوق الإجمالي وصل إلى 4.2 مليار دولار بمعدل نمو سنوي 14.8%.\n\n🚀 الشركات الصغيرة والمتوسطة تنمو بـ 24% سنوياً، وهذا يمثل الفرصة الذهبية غير المستغلة.\n\n⚠️ التنافس لا يزال مجزأً: أكبر 3 لاعبين يمتلكون 42% فقط من السوق.\n\nما الجانب الذي تريد أن نستكشفه أولاً؟'
          : 'Welcome! I am your AI Companion for this report.\n\nI have analyzed the market data in-depth for you. Here are the highlights:\n\n📊 The total market size reached $4.2B with an annual CAGR of 14.8%.\n\n🚀 SMEs are growing at 24% annually, representing an untapped golden opportunity.\n\n⚠️ Competition remains fragmented: the top 3 players hold only 42% of the market.\n\nWhich aspect would you like to explore first?',
        actions: isAr ? [
          { label: 'أخبرني أكثر عن فرص الشركات الصغيرة والمتوسطة', type: 'msg', payload: 'أخبرني أكثر عن فرص الشركات الصغيرة والمتوسطة' },
          { label: 'ما هي أكبر مخاطر دخول هذا السوق؟', type: 'msg', payload: 'ما هي أكبر مخاطر دخول هذا السوق' },
          { label: 'كيف أتمركز في مواجهة المنافسين العالميين؟', type: 'msg', payload: 'كيف أتمركز في مواجهة المنافسين العالميين' }
        ] : [
          { label: 'Tell me more about SME opportunities', type: 'msg', payload: 'Tell me more about SME opportunities' },
          { label: 'What are the biggest risks in entering this market?', type: 'msg', payload: 'What are the biggest risks in entering this market?' },
          { label: 'How do I position against global competitors?', type: 'msg', payload: 'How do I position against global competitors?' }
        ]
      });
      this.isTyping = false;
      this.cdr.detectChanges();
      this.scrollToBottom();
    }, 800);
  }

  handleAction(act: any) {
    if (act.type === 'msg') { this.chatInput = act.payload; this.sendMessage(); }
    else if (act.type === 'link' && isPlatformBrowser(this.platformId)) {
      window.open(act.payload, '_blank');
    }
  }

  sendMessage() {
    if (!this.chatInput.trim() || this.isTyping) return;
    const userMsg = this.chatInput.trim();
    this.chatMessages.push({ role: 'user', content: userMsg });
    this.chatInput = '';
    this.isTyping = true;
    this.scrollToBottom();
    const isAr = this.lang.isArabic;

    setTimeout(() => {
      const u = userMsg.toLowerCase();
      const kbSmb = isAr
        ? 'قطاع الشركات الصغيرة والمتوسطة يعيش تسارعاً استثنائياً بنسبة 24% سنوياً. المفتاح هنا هو تقديم حزمة "plug-and-play" خفيفة الوزن، سعرها يناسب الميزانية المحدودة، مع واجهة استخدام بسيطة تناسب فريقاً صغيراً بلا كادر تقني متخصص. نافذة الفرصة لا تتجاوز 18-24 شهراً قبل أن يتشبع القطاع.'
        : 'The SME segment is accelerating exceptionally at 24% annually. The key is offering a lightweight, budget-friendly plug-and-play package with a simple interface suitable for small teams without dedicated tech staff. The opportunity window is 18-24 months before saturation.';
      const kbMakhatir = isAr
        ? 'أبرز 3 مخاطر حرجة:\n\n1️⃣ غرامات حماية البيانات: التنظيمات تتطور بسرعة والغرامات باهظة.\n2️⃣ نقص الكوادر التقنية: السوق يتنافس بشراسة على نفس المواهب النادرة.\n3️⃣ إغراق أسعار خارجي: المنصات العالمية قد تدخل بأسعار مدعومة لتقتل المنافسين المحليين.\n\nالحل: ابنِ الامتثال القانوني والعلاقات المحلية كحاجز أمامهم.'
        : 'Top 3 critical risks:\n\n1️⃣ Data Protection Fines: Regulations evolve rapidly and fines are heavy.\n2️⃣ Tech Talent Shortage: Highly competitive market for rare talent.\n3️⃣ Foreign Price Dumping: Global platforms entering with subsidized pricing.\n\nSolution: Build compliance and local partnerships as entry barriers.';
      const kbMunafis = isAr
        ? 'ميزتك الرئيسية على المنافسين العالميين هي ثلاثية: الفهم الثقافي العميق، الدعم المحلي الفوري، والامتثال لقوانين البيانات. هؤلاء لا يستطيعون تقليدها بسهولة. ابنِ عليها قصة علامتك التجارية وضعها في صدارة رسالتك التسويقية.'
        : 'Your main advantage over global competitors is threefold: deep cultural understanding, immediate local support, and compliance with data laws. Global giants cannot easily replicate these. Build your brand story around them.';
      const kbFallback = isAr
        ? 'سؤال ممتاز. البيانات تشير إلى أن الفرصة الأمثل تكمن في الجمع بين التخصص القطاعي العميق والانتشار الجغرافي في المناطق الأقل تنافساً. هل تريد أن نتعمق في قطاع معين أو منطقة جغرافية محددة لبناء استراتيجية مخصصة لك؟'
        : 'Excellent question. Data indicates the best opportunity lies in combining deep sector specialization with geographical spread to less competitive regions. Would you like to dive deeper into a specific sector or region?';

      let response = kbFallback;
      if (u.includes('صغير') || u.includes('متوسط') || u.includes('sme') || u.includes('smb')) response = kbSmb;
      else if (u.includes('مخاطر') || u.includes('خطر') || u.includes('تهديد') || u.includes('risk') || u.includes('threat')) response = kbMakhatir;
      else if (u.includes('منافس') || u.includes('عالمي') || u.includes('تمرك') || u.includes('competit') || u.includes('position')) response = kbMunafis;

      this.chatMessages.push({
        role: 'ai', content: response,
        actions: isAr ? [
          { label: 'تواصل عبر واتساب لمناقشة مشروعك', type: 'link', payload: 'https://wa.me/201000969003' },
          { label: 'ما هو حجم الفرصة في قطاع الحكومة؟', type: 'msg', payload: 'ما هو حجم الفرصة في قطاع الحكومة؟' }
        ] : [
          { label: 'Contact on WhatsApp to discuss your project', type: 'link', payload: 'https://wa.me/201000969003' },
          { label: 'What is the opportunity size in government?', type: 'msg', payload: 'What is the opportunity size in government?' }
        ]
      });
      this.isTyping = false;
      this.cdr.detectChanges();
      this.scrollToBottom();
    }, 1200);
  }

  closeAi() {
    this.aiExplanationActive = false;
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = '';
    }
  }

  scrollToBottom() {
    setTimeout(() => {
      try { this.chatContainer?.nativeElement && (this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight); } catch (e) {}
    }, 50);
  }
}
