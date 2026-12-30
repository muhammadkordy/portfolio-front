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
  selector: 'app-feasibility-report',
  standalone: true,
  imports: [CommonModule, RouterModule, RevealDirective, FormsModule],
  templateUrl: './feasibility-study-report.component.html',
  styleUrl: './feasibility-study-report.component.css'
})
export class FeasibilityStudyReportComponent implements OnInit, AfterViewInit, OnDestroy {
  lang = inject(LanguageService);
  private platformId = inject(PLATFORM_ID);
  private langSub!: Subscription;

  charts: echarts.ECharts[] = [];
  currentYear = new Date().getFullYear();
  activeSection = 's1';
  currency: 'EGP' | 'USD' = 'EGP';
  scenario: 'base' | 'optimistic' | 'conservative' = 'base';

  // AI State
  aiExplanationActive = false;
  chatMessages: { role: string, content: string, actions?: any[] }[] = [];
  isTyping = false;
  chatInput = '';
  @ViewChild('chatContainer') chatContainer!: ElementRef;

  reportData = {
    projectInfo: {
      name: 'مشروع متجر تجزئة متعدد الفروع',
      nameEn: 'Multi-branch Retail Store Project',
      sector: 'التجزئة والاستهلاك',
      sectorEn: 'Retail & Consumer Goods',
      location: 'القاهرة الكبرى، مرحلة أولى',
      locationEn: 'Greater Cairo, Phase 1',
      investment: 8500000,
      horizon: '5 سنوات (2025–2030)',
      horizonEn: '5 Years (2025–2030)'
    },
    financials: {
      years: ['2025', '2026', '2027', '2028', '2029', '2030'],
      revenue: { base: [0, 4200000, 6800000, 9100000, 11500000, 14200000], optimistic: [0, 5100000, 8500000, 11800000, 15200000, 19000000], conservative: [0, 3400000, 5200000, 6900000, 8500000, 10200000] },
      ebitda:  { base: [0, 630000, 1360000, 2275000, 3335000, 4544000], optimistic: [0, 765000, 1700000, 2950000, 4560000, 6650000], conservative: [0, 510000, 1040000, 1725000, 2295000, 3060000] },
      capex: [-8500000, -1200000, -800000, -600000, -400000, -200000],
      cashFlow: { base: [-8500000, -570000, 560000, 1675000, 2935000, 4344000], optimistic: [-8500000, -435000, 900000, 2350000, 4160000, 6450000], conservative: [-8500000, -690000, 240000, 1125000, 1895000, 2860000] }
    },
    kpis: {
      base: { irr: 18.5, npv: 3200000, payback: 3.2, roi: 2.4, dsc: 1.85, profitabilityIndex: 1.38 },
      optimistic: { irr: 26.0, npv: 6800000, payback: 2.4, roi: 3.8, dsc: 2.4, profitabilityIndex: 1.8 },
      conservative: { irr: 11.0, npv: 800000, payback: 4.2, roi: 1.5, dsc: 1.2, profitabilityIndex: 1.09 }
    },
    sensitivity: [
      { variable: 'نمو الإيرادات +10%', variableEn: 'Revenue Growth +10%', irrImpact: 3.2, npvImpact: 1400000 },
      { variable: 'تكلفة التشغيل +10%', variableEn: 'Operating Cost +10%', irrImpact: -2.8, npvImpact: -1100000 },
      { variable: 'الاستثمار الرأسمالي +10%', variableEn: 'Capital Capex +10%', irrImpact: -1.5, npvImpact: -850000 },
      { variable: 'سعر الخصم +2%', variableEn: 'Discount Rate +2%', irrImpact: 0, npvImpact: -920000 }
    ],
    locationScores: [
      { name: 'مدينة نصر', nameEn: 'Nasr City', traffic: 88, rent: 65, competition: 70, accessibility: 92, total: 83 },
      { name: 'التجمع الخامس', nameEn: 'Fifth Settlement', traffic: 75, rent: 80, competition: 55, accessibility: 85, total: 76 },
      { name: 'الشيخ زايد', nameEn: 'Sheikh Zayed', traffic: 70, rent: 72, competition: 60, accessibility: 78, total: 72 },
      { name: 'العبور', nameEn: 'El Obour', traffic: 60, rent: 90, competition: 40, accessibility: 70, total: 68 }
    ],
    marketSize: {
      tam: 28000000000, sam: 4200000000, som: 420000000
    },
    risks: [
      { name: 'ارتفاع التضخم وتكاليف الاستيراد', nameEn: 'High Inflation & Import Costs', prob: 4, impact: 4, mitigation: 'عقود توريد طويلة الأجل بالجنيه', mitigationEn: 'Long-term supply contracts in EGP' },
      { name: 'تصاعد المنافسة من التجارة الإلكترونية', nameEn: 'E-commerce Competition Growth', prob: 4, impact: 3, mitigation: 'نموذج هجين (متجر + أونلاين)', mitigationEn: 'Hybrid business model (Physical + Online)' },
      { name: 'شواغر الموقع وتأخير الترخيص', nameEn: 'Location Vacancy & License Delays', prob: 3, impact: 4, mitigation: 'خطة مواقع بديلة جاهزة', mitigationEn: 'Alternative contingency sites list ready' },
      { name: 'تراجع القوة الشرائية', nameEn: 'Decline in Purchasing Power', prob: 3, impact: 3, mitigation: 'منتجات بأسعار متعددة الشرائح', mitigationEn: 'Diversified product range across price tiers' }
    ],
    swot: {
      strengths: ['موقع استراتيجي عالي الكثافة السكانية', 'فريق إدارة ذو خبرة 10+ سنوات', 'علاقات موردين راسخة', 'نموذج تشغيل مختبر مسبقاً'],
      strengthsEn: ['Strategic high-density location', 'Management team with 10+ years experience', 'Established supplier relations', 'Pre-tested operating model'],
      weaknesses: ['ارتفاع التكاليف التشغيلية الأولية', 'اعتماد على العملة المحلية المتقلبة', 'تدفق نقدي سلبي في السنة الأولى'],
      weaknessesEn: ['High initial operational costs', 'Reliance on volatile local currency', 'Negative cash flow in Year 1'],
      opportunities: ['توسع ديموغرافي: 60% من السكان تحت 35 سنة', 'نقص حاد في محلات التجزئة الجودة', 'دعم حكومي لريادة الأعمال والتوسع'],
      opportunitiesEn: ['Demographic expansion: 60% of population under 35', 'Acute shortage of quality retail stores', 'Government support for entrepreneurship & expansion'],
      threats: ['تصاعد أسعار الإيجارات التجارية', 'دخول علامات تجارية دولية جديدة', 'تذبذب أسعار الصرف'],
      threatsEn: ['Escalating commercial rental prices', 'Entry of new international brands', 'Exchange rate fluctuations']
    },
    competition: [
      { name: 'المنافس الأول (محلي كبير)', nameEn: 'Competitor 1 (Large Local)', share: 32, growth: 8, price: 'متوسط-عالي', priceEn: 'Mid-High' },
      { name: 'المنافس الثاني (دولي)', nameEn: 'Competitor 2 (International)', share: 24, growth: 5, price: 'عالي', priceEn: 'High' },
      { name: 'محلات متفرقة صغيرة', nameEn: 'Scattered Small Shops', share: 30, growth: 2, price: 'منخفض', priceEn: 'Low' },
      { name: 'التجارة الإلكترونية', nameEn: 'E-commerce Platforms', share: 14, growth: 35, price: 'متنوع', priceEn: 'Diverse' }
    ]
  };

  strategicRecs = [
    { num: '01', color: '#D8B978', priority: 'عاجل', priorityEn: 'Urgent', title: 'اختيار موقع مدينة نصر أولاً', titleEn: 'Target Nasr City Site First', body: 'الدراسة تؤكد أن مدينة نصر تحقق أعلى نقاط إجمالية (83/100) من حيث الكثافة المرورية وإمكانية الوصول. ابدأ بها وعد إليها.', bodyEn: 'Study confirms Nasr City scores highest (83/100) on traffic and accessibility. Initiate operations here first.' },
    { num: '02', color: '#10B981', priority: 'مهم', priorityEn: 'Important', title: 'نموذج هجين من اليوم الأول', titleEn: 'Hybrid Model from Day 1', body: 'لا تفصل بين الفرع المادي والمتجر الإلكتروني. الدمج من البداية يخفض تكلفة الاستحواذ على عميل بنسبة 40%.', bodyEn: 'Integrate physical and online channels immediately to lower customer acquisition cost by 40%.' },
    { num: '03', color: '#3B82F6', priority: 'استراتيجي', priorityEn: 'Strategic', title: 'تأمين عقود توريد بالجنيه', titleEn: 'Secure Contracts in EGP', body: 'التضخم وتقلب العملة المخاطر الأعلى. عقود طويلة الأجل مع موردين محليين تحمي هامش الربح من التآكل.', bodyEn: 'Mitigate inflation and FX risks by securing long-term local currency supply agreements.' },
    { num: '04', color: '#8B5CF6', priority: 'مستقبلي', priorityEn: 'Future', title: 'التوسع للشريحة الأسرع نمواً', titleEn: 'Target Fastest Growing Segment', body: 'الفئة 25–40 سنة هي المحرك الأساسي. صمم تجربة التسوق لهم: دفع رقمي، self-checkout، تطبيق ولاء.', bodyEn: 'Focus on 25-40 age bracket. Deliver tailored digital checkout, loyalty systems, and mobile convenience.' }
  ];

  buyerPersonas = [
    { icon: '👩‍👧', title: 'ربة الأسرة المنظمة', titleEn: 'Organized Mother', desc: 'تشتري بانتظام، تبحث عن الجودة والاتساق، وفية للعلامة إذا نالت ثقتها.', descEn: 'Regular buyer looking for quality and consistency; highly loyal if satisfied.', trigger: 'الجودة الثابتة وبرامج الولاء', triggerEn: 'Consistent quality and loyalty rewards' },
    { icon: '👨‍💼', title: 'المدير الشاب', titleEn: 'Young Executive', desc: 'يريد تجربة سريعة وراقية، يدفع رقمياً، يتأثر بالتوصيات الاجتماعية.', descEn: 'Wants a fast premium experience, digital payments, influenced by social proof.', trigger: 'الراحة والسرعة والمكانة الاجتماعية', triggerEn: 'Convenience, speed, and status' },
    { icon: '👴', title: 'كبار السن المحافظون', titleEn: 'Conservative Seniors', desc: 'يفضلون الموثوقية والخدمة الشخصية على الجدة والابتكار.', descEn: 'Value reliability and personalized service over new trends.', trigger: 'الخدمة الودية والعروض المنتظمة', triggerEn: 'Friendly customer care and regular offers' },
    { icon: '🎓', title: 'الشباب والطلاب', titleEn: 'Students & Youth', desc: 'حساسون للسعر لكن مدفوعون بالتجربة والجماليات والتوصيات الرقمية.', descEn: 'Price-sensitive but highly driven by aesthetics and social recommendations.', trigger: 'السعر والتجربة البصرية وتيك توك', triggerEn: 'Price, visual appeal, and social buzz' }
  ];

  private viewInitialized = false;

  constructor(private titleService: Title, private meta: Meta, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.langSub = this.lang.currentLang$.subscribe(() => {
      const isAr = this.lang.isArabic;
      const title = isAr ? 'دراسة الجدوى الاقتصادية الشاملة، محمد كردي' : 'Comprehensive Feasibility Study, Mohammed Kordy';
      const desc = isAr 
        ? 'دراسة جدوى اقتصادية شاملة: نمذجة مالية، تحليل موقع، تقييم مخاطر، وتوصيات استراتيجية.' 
        : 'Comprehensive economic feasibility study: financial modeling, location analysis, risk assessment, and strategic recommendations.';
      this.titleService.setTitle(title);
      this.meta.updateTag({ name: 'description', content: desc });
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
    for (const id of [...sections].reverse()) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 120) { this.activeSection = id; break; }
    }
  }

  get mult() { return this.currency === 'USD' ? 1/49 : 1; }
  formatCurrency(val: number, short = true): string {
    const v = val * this.mult;
    const isAr = this.lang.isArabic;
    if (isAr) {
      const sym = this.currency === 'EGP' ? 'جنيه' : 'دولار';
      if (Math.abs(v) >= 1000000) return `${(v/1000000).toFixed(1)} مليون ${sym}`;
      if (Math.abs(v) >= 1000) return `${(v/1000).toFixed(0)} ألف ${sym}`;
      return `${v.toFixed(0)} ${sym}`;
    } else {
      const sym = this.currency === 'EGP' ? 'EGP' : 'USD';
      if (Math.abs(v) >= 1000000) return `${(v/1000000).toFixed(1)}M ${sym}`;
      if (Math.abs(v) >= 1000) return `${(v/1000).toFixed(0)}K ${sym}`;
      return `${v.toFixed(0)} ${sym}`;
    }
  }

  get currentKpis() { return this.reportData.kpis[this.scenario]; }
  get currentRevenue() { return (this.reportData.financials.revenue as any)[this.scenario]; }
  get currentCashFlow() { return (this.reportData.financials.cashFlow as any)[this.scenario]; }
  get currentEbitda() { return (this.reportData.financials.ebitda as any)[this.scenario]; }
  getKpi(sc: string) { return this.reportData.kpis[sc as 'base' | 'optimistic' | 'conservative']; }

  changeScenario(sc: 'base' | 'optimistic' | 'conservative') { this.scenario = sc; this.initAllCharts(); this.cdr.detectChanges(); }
  changeCurrency(c: 'EGP' | 'USD') { this.currency = c; this.initAllCharts(); this.cdr.detectChanges(); }

  exportHtml() {
    if (!isPlatformBrowser(this.platformId)) return;
    const blob = new Blob([document.documentElement.outerHTML], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'دراسة_الجدوى_محمد_كردي.html'; a.click();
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
    this.charts.forEach(c => c.dispose()); this.charts = [];
    const yrs = this.reportData.financials.years;
    const isAr = this.lang.isArabic;

    // 1. Revenue vs EBITDA
    this.createChart('chart-revenue', {
      tooltip: { trigger: 'axis' },
      legend: { data: [isAr ? 'الإيرادات' : 'Revenue', 'EBITDA'], textStyle: { color: this.tc }, bottom: 0 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: yrs, axisLabel: { color: this.tc } },
      yAxis: { type: 'value', name: isAr ? 'مليون' : 'Millions', axisLabel: { color: this.tc, formatter: (v: number) => (v/1000000).toFixed(1)+(isAr ? 'م' : 'M') }, splitLine: this.sl },
      series: [
        { name: isAr ? 'الإيرادات' : 'Revenue', type: 'bar', data: this.currentRevenue.map((v: number) => v * this.mult), itemStyle: { borderRadius: [4,4,0,0], color: '#D8B978' } },
        { name: 'EBITDA', type: 'line', data: this.currentEbitda.map((v: number) => v * this.mult), smooth: true, lineStyle: { color: '#10B981', width: 3 }, symbolSize: 8 }
      ]
    });

    // 2. Cumulative Cash Flow
    const cumCF: number[] = [];
    let running = 0;
    this.currentCashFlow.forEach((v: number) => { running += v; cumCF.push(running * this.mult); });
    this.createChart('chart-cashflow', {
      tooltip: { trigger: 'axis', formatter: (p: any) => `${p[0].name}<br/>${isAr ? 'صافي تدفق نقدي' : 'Net Cash Flow'}: ${this.formatCurrency(p[0].value / this.mult)}` },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: yrs, axisLabel: { color: this.tc } },
      yAxis: { type: 'value', name: isAr ? 'مليون' : 'Millions', axisLabel: { color: this.tc, formatter: (v: number) => (v/1000000).toFixed(1)+(isAr ? 'م' : 'M') }, splitLine: this.sl },
      series: [{
        type: 'line', data: cumCF, smooth: true,
        areaStyle: { opacity: 0.2, color: (params: any) => params.value >= 0 ? '#10B981' : '#EF4444' },
        lineStyle: { color: '#10B981', width: 3 },
        itemStyle: { color: (params: any) => params.value >= 0 ? '#10B981' : '#EF4444' },
        markLine: { data: [{ yAxis: 0 }], lineStyle: { color: '#D8B978', type: 'dashed' }, label: { show: false } }
      }]
    });

    // 3. Scenarios comparison
    this.createChart('chart-scenarios', {
      tooltip: { trigger: 'axis' },
      legend: { data: [isAr ? 'متفائل' : 'Optimistic', isAr ? 'قاعدة' : 'Base', isAr ? 'متحفظ' : 'Conservative'], textStyle: { color: this.tc }, bottom: 0 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: yrs, axisLabel: { color: this.tc } },
      yAxis: { type: 'value', name: isAr ? 'مليون' : 'Millions', axisLabel: { color: this.tc, formatter: (v: number) => (v/1000000).toFixed(1)+(isAr ? 'م' : 'M') }, splitLine: this.sl },
      series: [
        { name: isAr ? 'متفائل' : 'Optimistic', type: 'line', data: this.reportData.financials.cashFlow.optimistic.map((v: number) => v * this.mult), itemStyle: { color: '#10B981' }, smooth: true, lineStyle: { width: 2 } },
        { name: isAr ? 'قاعدة' : 'Base', type: 'line', data: this.reportData.financials.cashFlow.base.map((v: number) => v * this.mult), itemStyle: { color: '#D8B978' }, smooth: true, areaStyle: { opacity: 0.1 }, lineStyle: { width: 3 } },
        { name: isAr ? 'متحفظ' : 'Conservative', type: 'line', data: this.reportData.financials.cashFlow.conservative.map((v: number) => v * this.mult), itemStyle: { color: '#EF4444' }, smooth: true, lineStyle: { width: 2 } }
      ]
    });

    // 4. Location Scoring Radar
    this.createChart('chart-location', {
      tooltip: {},
      legend: { bottom: 0, textStyle: { color: this.tc } },
      radar: {
        indicator: [
          { name: isAr ? 'حركة المرور' : 'Traffic', max: 100 },
          { name: isAr ? 'تكلفة الإيجار' : 'Rent Cost', max: 100 },
          { name: isAr ? 'المنافسة' : 'Competition', max: 100 },
          { name: isAr ? 'سهولة الوصول' : 'Accessibility', max: 100 }
        ],
        axisName: { color: '#CBD5E1' }, center: ['50%', '45%']
      },
      series: [{ type: 'radar', data: this.reportData.locationScores.map((l, i) => ({
        value: [l.traffic, l.rent, l.competition, l.accessibility],
        name: isAr ? l.name : l.nameEn,
        itemStyle: { color: ['#D8B978','#10B981','#3B82F6','#8B5CF6'][i] },
        areaStyle: { opacity: 0.1 }
      })) }]
    });

    // 5. Sensitivity Analysis
    this.createChart('chart-sensitivity', {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '4%', bottom: '5%', containLabel: true },
      xAxis: { type: 'value', name: isAr ? 'تأثير NPV' : 'NPV Impact', axisLabel: { color: this.tc, formatter: (v: number) => (v/1000000).toFixed(1)+(isAr ? 'م' : 'M') }, splitLine: this.sl },
      yAxis: { type: 'category', data: this.reportData.sensitivity.map(s => isAr ? s.variable : s.variableEn), axisLabel: { color: this.tc } },
      series: [{
        type: 'bar',
        data: this.reportData.sensitivity.map(s => ({ value: s.npvImpact * this.mult, itemStyle: { color: s.npvImpact > 0 ? '#10B981' : '#EF4444', borderRadius: s.npvImpact > 0 ? [0,6,6,0] : [6,0,0,6] } })),
        label: { show: true, position: (params: any) => params.value >= 0 ? 'right' : 'left', formatter: (p: any) => this.formatCurrency(Math.abs(p.value / this.mult)), color: '#fff' }
      }]
    });

    // 6. Competition pie
    this.createChart('chart-competition', {
      tooltip: { trigger: 'item', formatter: '{b}: {c}%' },
      legend: { bottom: 0, textStyle: { color: this.tc } },
      series: [{
        type: 'pie', radius: ['40%', '65%'], center: ['50%', '45%'],
        data: this.reportData.competition.map(c => ({ name: isAr ? c.name : c.nameEn, value: c.share })),
        label: { color: '#fff', formatter: '{b}\n{d}%' },
        itemStyle: { borderWidth: 2, borderColor: '#07090F' }
      }]
    });

    // 7. Risk heatmap
    this.createChart('chart-risk', {
      tooltip: { position: 'top', formatter: (p: any) => `<b>${p.data[2]}</b>` },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: ['1','2','3','4','5'], name: isAr ? 'الاحتمالية' : 'Likelihood', axisLabel: { color: this.tc } },
      yAxis: { type: 'category', data: ['1','2','3','4','5'], name: isAr ? 'التأثير' : 'Impact', axisLabel: { color: this.tc } },
      visualMap: { min: 0, max: 10, calculable: true, orient: 'horizontal', left: 'center', bottom: '0%', textStyle: { color: this.tc }, inRange: { color: ['#10B981','#F59E0B','#EF4444'] } },
      series: [{ type: 'heatmap', data: this.reportData.risks.map(r => [r.prob-1, r.impact-1, isAr ? r.name : r.nameEn, r.prob+r.impact]), label: { show: true, formatter: (p: any) => p.data[2], color: '#fff', fontSize: 10 } }]
    });
  }

  private createChart(id: string, option: any) {
    const el = document.getElementById(id); if (!el) return;
    const chart = echarts.init(el); option.backgroundColor = 'transparent';
    chart.setOption(option); this.charts.push(chart);
  }

  // ─── AI ───
  openAi() {
    this.aiExplanationActive = true; this.chatMessages = [];
    document.body.style.overflow = 'hidden'; this.isTyping = true;
    const isAr = this.lang.isArabic;
    setTimeout(() => {
      this.chatMessages.push({
        role: 'ai',
        content: isAr
          ? `أهلاً بك. أنا رفيقك الذكي في دراسة الجدوى هذه.\n\nلقد حللت الأرقام بعمق وإليك أبرز ما وجدت:\n\n📊 في سيناريو القاعدة، معدل العائد الداخلي (IRR) يبلغ ${this.currentKpis.irr}%، وهو أعلى بكثير من تكلفة رأس المال المعتادة.\n\n⏱️ فترة الاسترداد ${this.currentKpis.payback} سنوات، أقل من المتوسط القطاعي البالغ 4-5 سنوات.\n\n🎯 موقع مدينة نصر يحقق أعلى نقاط في تحليل الموقع.\n\nماذا تريد أن نستكشف أولاً؟`
          : `Welcome! I am your AI Companion for this feasibility study.\n\nI have analyzed the numbers in-depth, and here are the highlights:\n\n📊 In the Base scenario, the Internal Rate of Return (IRR) is ${this.currentKpis.irr}%, well above typical cost of capital.\n\n⏱️ Payback period is ${this.currentKpis.payback} years, shorter than the industry average of 4-5 years.\n\n🎯 Nasr City scores highest in our location analysis.\n\nWhat would you like to explore first?`,
        actions: isAr ? [
          { label: 'كيف أقلل مخاطر التضخم على الهامش؟', type: 'msg', payload: 'كيف أقلل مخاطر التضخم على الهامش؟' },
          { label: 'ما هو السيناريو المتحفظ وهل المشروع ما زال مجدياً فيه؟', type: 'msg', payload: 'ما هو السيناريو المتحفظ وهل المشروع ما زال مجدياً فيه؟' },
          { label: 'لماذا مدينة نصر الأفضل موقعاً؟', type: 'msg', payload: 'لماذا مدينة نصر الأفضل موقعاً؟' }
        ] : [
          { label: 'How can I reduce inflation risks on the margin?', type: 'msg', payload: 'How can I reduce inflation risks on the margin?' },
          { label: 'What is the conservative scenario and is it still feasible?', type: 'msg', payload: 'What is the conservative scenario and is it still feasible?' },
          { label: 'Why is Nasr City the best location?', type: 'msg', payload: 'Why is Nasr City the best location?' }
        ]
      });
      this.isTyping = false; this.cdr.detectChanges(); this.scrollToBottom();
    }, 800);
  }

  handleAction(act: any) {
    if (act.type === 'msg') { this.chatInput = act.payload; this.sendMessage(); }
    else if (act.type === 'link' && isPlatformBrowser(this.platformId)) { window.open(act.payload, '_blank'); }
  }

  sendMessage() {
    if (!this.chatInput.trim() || this.isTyping) return;
    const userMsg = this.chatInput.trim();
    this.chatMessages.push({ role: 'user', content: userMsg });
    this.chatInput = ''; this.isTyping = true; this.scrollToBottom();
    const isAr = this.lang.isArabic;
    setTimeout(() => {
      const u = userMsg.toLowerCase();
      const kbTadakhumAr = 'لحماية هامشك من التضخم: (1) وقّع عقوداً سنوية مع الموردين بسعر ثابت بالجنيه. (2) راجع قائمة أسعارك كل ربع سنة وليس سنوياً. (3) ركز على منتجات هامش الربح فيها 40%+ حتى تتحمل ضغط التكاليف.';
      const kbMutahaffizAr = `في السيناريو المتحفظ، IRR يبلغ ${this.reportData.kpis.conservative.irr}% وهو لا يزال إيجابياً. المشروع مجدي حتى في أصعب الظروف، لكن فترة الاسترداد ترتفع إلى ${this.reportData.kpis.conservative.payback} سنوات. الأهم أن NPV لا يزال موجباً بـ ${this.formatCurrency(this.reportData.kpis.conservative.npv)}.`;
      const kbNasrAr = 'مدينة نصر تحقق 92/100 في سهولة الوصول و88/100 في حركة المرور. كثافتها السكانية من الشريحة المستهدفة (25-45 سنة، دخل متوسط-مرتفع) هي الأعلى في القاهرة. إيجاراتها أعلى لكن عائد الاستثمار يبرر الفارق بوضوح.';
      const kbFallbackAr = 'سؤال ممتاز. البيانات المالية تشير إلى أن المشروع قوي بما يكفي لتحمل صدمات متعددة في آنٍ واحد. هل تريد أن نتعمق في تحليل نقطة التعادل أو في هيكل التمويل الأمثل لتحقيق أعلى عائد؟';

      const kbTadakhumEn = 'To protect your margin from inflation: (1) Sign annual supply contracts at fixed local currency rates. (2) Review prices quarterly rather than annually. (3) Focus on products with 40%+ gross margins to absorb cost pressures.';
      const kbMutahaffizEn = `In the Conservative scenario, IRR is ${this.reportData.kpis.conservative.irr}% and remains positive. The project is viable even under harsh conditions, though payback increases to ${this.reportData.kpis.conservative.payback} years. Importantly, NPV remains positive at ${this.formatCurrency(this.reportData.kpis.conservative.npv)}.`;
      const kbNasrEn = 'Nasr City scores 92/100 for access and 88/100 for foot traffic. Its demographic density for the target segment (25-45 age group, middle-to-high income) is Cairo\'s highest. Higher rent is fully justified by the ROI.';
      const kbFallbackEn = 'Excellent question. The financial data indicates that the project is resilient enough to withstand multiple shocks. Would you like to dive deeper into break-even analysis or the optimal financing structure to maximize returns?';

      let response = isAr ? kbFallbackAr : kbFallbackEn;
      if (u.includes('تضخم') || u.includes('هامش') || u.includes('تكلفة') || u.includes('inflation') || u.includes('margin') || u.includes('cost')) response = isAr ? kbTadakhumAr : kbTadakhumEn;
      else if (u.includes('متحفظ') || u.includes('أسوأ') || u.includes('مجدي') || u.includes('conservative') || u.includes('worst') || u.includes('feasible')) response = isAr ? kbMutahaffizAr : kbMutahaffizEn;
      else if (u.includes('نصر') || u.includes('موقع') || u.includes('أفضل') || u.includes('nasr') || u.includes('location') || u.includes('best')) response = isAr ? kbNasrAr : kbNasrEn;

      this.chatMessages.push({ role: 'ai', content: response, actions: [
        { label: isAr ? 'تواصل عبر واتساب لمناقشة دراستك' : 'Contact on WhatsApp to discuss', type: 'link', payload: 'https://wa.me/201000969003' }
      ]});
      this.isTyping = false; this.cdr.detectChanges(); this.scrollToBottom();
    }, 1200);
  }

  closeAi() { 
    this.aiExplanationActive = false; 
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = '';
    }
  }
  scrollToBottom() { setTimeout(() => { try { this.chatContainer?.nativeElement && (this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight); } catch(e){} }, 50); }
}
