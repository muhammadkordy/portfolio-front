import { Component, OnInit, inject, ViewChild, ElementRef, AfterViewInit, OnDestroy, ChangeDetectorRef, PLATFORM_ID, Inject, HostListener } from '@angular/core';
import { CommonModule, Location, CurrencyPipe, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { LanguageService } from '../../core/language.service';
import { TranslatePipe } from '../../core/translate.pipe';
import { FormsModule } from '@angular/forms';
import * as echarts from 'echarts';

interface BudgetItem {
  nameEn: string;
  nameAr: string;
  planned: number;
  actual: number;
  variance: number; // percentage
  status: 'on-track' | 'warning' | 'over-budget';
  tipEn?: string;
  tipAr?: string;
}

interface BudgetModel {
  id: string;
  titleEn: string;
  titleAr: string;
  totalBudget: number;
  totalSpent: number;
  currency: string;
  kpis: { labelEn: string, labelAr: string, value: string, trend: string, positive: boolean, tipEn: string, tipAr: string }[];
  categories: {
    categoryEn: string;
    categoryAr: string;
    items: BudgetItem[];
  }[];
  aiInsights: { textEn: string, textAr: string }[];
}

@Component({
  selector: 'app-budget-viewer',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslatePipe, CurrencyPipe, FormsModule],
  templateUrl: './budget-viewer.html',
  styleUrl: './budget-viewer.css',
})
export class BudgetViewerComponent implements OnInit, AfterViewInit, OnDestroy {
  route = inject(ActivatedRoute);
  location = inject(Location);
  lang = inject(LanguageService);
  private titleService = inject(Title);
  private meta = inject(Meta);
  private cdr = inject(ChangeDetectorRef);
  @Inject(PLATFORM_ID) private platformId = inject(PLATFORM_ID);

  budgetId = '';
  budget: BudgetModel | null = null;
  activeSection = 's1';

  // ECharts properties
  @ViewChild('budgetChart') budgetChartRef!: ElementRef;
  private budgetChartInst?: echarts.ECharts;
  private resizeListener?: () => void;

  // AI Chatbot properties
  aiExplanationActive = false;
  chatMessages: { role: string, content: string, actions?: { label: string, type: string, payload: string }[] }[] = [];
  isTyping = false;
  chatInput = '';
  @ViewChild('chatContainer') chatContainer!: ElementRef;
  
  // High-end mock data for Budgets
  budgets: Record<string, BudgetModel> = {
    'exhibitions': {
      id: 'exhibitions',
      titleEn: 'Annual Exhibitions Budget 2025',
      titleAr: 'ميزانية المعارض السنوية 2025',
      totalBudget: 850000,
      totalSpent: 620500,
      currency: 'USD',
      kpis: [
        { labelEn: 'Cost Per Lead', labelAr: 'تكلفة العميل (CPL)', value: '$247', trend: '-8%', positive: true, tipEn: 'Average cost to acquire a qualified lead.', tipAr: 'متوسط تكلفة اكتساب عميل محتمل.' },
        { labelEn: 'Total Leads generated', labelAr: 'إجمالي العملاء المحتملين', value: '4,520', trend: '+15%', positive: true, tipEn: 'Total MQLs captured at events.', tipAr: 'العملاء المحتملين المؤهلين تسويقياً.' },
        { labelEn: 'Expected ROI', labelAr: 'العائد المتوقع', value: '315%', trend: '+8%', positive: true, tipEn: 'Projected pipeline value vs total spend.', tipAr: 'قيمة المبيعات المتوقعة مقابل الإنفاق الإجمالي.' }
      ],
      aiInsights: [
        { textEn: 'Reallocating $15k from On-site Activations to Digital Promotion could decrease CPL by an additional 4%.', textAr: 'إعادة تخصيص 15 ألف دولار من الفعاليات المباشرة للترويج الرقمي قد يخفض تكلفة العميل (CPL) بنسبة 4% إضافية.' },
        { textEn: 'Custom Stand Build is trending 8.3% over budget due to increased material costs. Recommend capping Q4 build scope.', textAr: 'بناء الأجنحة يتجاوز الميزانية بنسبة 8.3% بسبب زيادة التكاليف. يُنصح بتحجيم نطاق الربع الرابع.' }
      ],
      categories: [
        {
          categoryEn: 'Space & Construction', categoryAr: 'المساحات والإنشاءات',
          items: [
            { nameEn: 'Booth Space Rental', nameAr: 'إيجار مساحة الأجنحة', planned: 250000, actual: 245000, variance: -2, status: 'on-track', tipEn: 'Prime floor space across 4 major expos', tipAr: 'مساحات مميزة في 4 معارض رئيسية' },
            { nameEn: 'Custom Stand Build', nameAr: 'بناء الأجنحة المخصصة', planned: 180000, actual: 195000, variance: 8.3, status: 'warning', tipEn: 'Modular stand design & contractor fees', tipAr: 'تصميم جناح مقسم وتكاليف المقاولين' },
            { nameEn: 'Furniture & Fixtures', nameAr: 'الأثاث والتجهيزات', planned: 35000, actual: 32000, variance: -8.5, status: 'on-track', tipEn: 'Premium seating, display counters', tipAr: 'كراسي وطاولات وشاشات عرض' },
            { nameEn: 'AV & Lighting Equipment', nameAr: 'الصوتيات والإضاءة', planned: 45000, actual: 48000, variance: 6.6, status: 'warning' },
          ]
        },
        {
          categoryEn: 'Marketing & Activation', categoryAr: 'التسويق والتفعيل',
          items: [
            { nameEn: 'Digital Promotion', nameAr: 'الترويج الرقمي', planned: 75000, actual: 68000, variance: -9.3, status: 'on-track' },
            { nameEn: 'On-site Activations', nameAr: 'الفعاليات المباشرة', planned: 45000, actual: 52000, variance: 15.5, status: 'over-budget', tipEn: 'Interactive displays, AR setups, hosts', tipAr: 'شاشات تفاعلية ومضيفين' },
            { nameEn: 'Collaterals & Swag', nameAr: 'المطبوعات والهدايا', planned: 30000, actual: 28500, variance: -5, status: 'on-track' },
            { nameEn: 'Lead Capture Tech', nameAr: 'تقنيات جمع البيانات', planned: 15000, actual: 14000, variance: -6.6, status: 'on-track' },
          ]
        },
        {
          categoryEn: 'Logistics & Travel', categoryAr: 'اللوجستيات والسفر',
          items: [
            { nameEn: 'Freight & Shipping', nameAr: 'الشحن والتخليص', planned: 40000, actual: 42000, variance: 5, status: 'warning' },
            { nameEn: 'Team Travel & Acc.', nameAr: 'سفر وإقامة الفريق', planned: 55000, actual: 48000, variance: -12.7, status: 'on-track' },
            { nameEn: 'On-site Catering', nameAr: 'الضيافة داخل المعرض', planned: 20000, actual: 23000, variance: 15, status: 'over-budget' },
          ]
        },
        {
          categoryEn: 'Miscellaneous', categoryAr: 'مصروفات أخرى',
          items: [
            { nameEn: 'Event Insurance', nameAr: 'تأمين الفعاليات', planned: 10000, actual: 9500, variance: -5, status: 'on-track' },
            { nameEn: 'Contingency Fund', nameAr: 'احتياطي الطوارئ', planned: 50000, actual: 15500, variance: -69, status: 'on-track', tipEn: 'Unused contingency buffer', tipAr: 'ميزانية طوارئ لم يتم استخدامها بالكامل' },
          ]
        }
      ]
    },
    'marketing-plan': {
      id: 'marketing-plan',
      titleEn: 'Performance Marketing Budget 2024',
      titleAr: 'ميزانية تسويق الأداء 2024',
      totalBudget: 2500000,
      totalSpent: 2150000,
      currency: 'USD',
      kpis: [
        { labelEn: 'Overall ROAS', labelAr: 'العائد الإعلاني (ROAS)', value: '4.8x', trend: '+0.5x', positive: true, tipEn: 'Return on Ad Spend across all channels.', tipAr: 'العائد على الإنفاق الإعلاني عبر جميع القنوات.' },
        { labelEn: 'Blended CAC', labelAr: 'تكلفة الاستحواذ الإجمالية', value: '$42', trend: '-5%', positive: true, tipEn: 'Customer Acquisition Cost blended.', tipAr: 'متوسط تكلفة الاستحواذ على العميل.' },
        { labelEn: 'Customer LTV', labelAr: 'القيمة الدائمة للعميل', value: '$380', trend: '+12%', positive: true, tipEn: 'Estimated Lifetime Value over 24 months.', tipAr: 'القيمة الدائمة المتوقعة خلال 24 شهر.' }
      ],
      aiInsights: [
        { textEn: 'TikTok Ads are generating leads at a 11.4% lower cost than planned. Scaling budget by 20% is recommended.', textAr: 'إعلانات تيك توك تولد عملاء بتكلفة أقل بـ 11.4% من المخطط. يُنصح بزيادة ميزانيتها بنسبة 20%.' },
        { textEn: 'Programmatic Display spend is slightly over budget (+10%) with minimal contribution to ROAS. Pause lower-performing creatives.', textAr: 'الإنفاق على الإعلانات المبرمجة يتجاوز الميزانية بـ 10% مع تأثير ضعيف على العائد. أوقف الحملات الضعيفة.' }
      ],
      categories: [
        {
          categoryEn: 'Paid Social', categoryAr: 'الشبكات الاجتماعية المدفوعة',
          items: [
            { nameEn: 'Meta (Facebook/IG)', nameAr: 'ميتا (فيسبوك/انستجرام)', planned: 800000, actual: 820000, variance: 2.5, status: 'warning' },
            { nameEn: 'TikTok Ads', nameAr: 'إعلانات تيك توك', planned: 350000, actual: 310000, variance: -11.4, status: 'on-track', tipEn: 'High engagement Gen-Z campaigns', tipAr: 'حملات تفاعل عالي للجيل Z' },
            { nameEn: 'Snapchat Ads', nameAr: 'إعلانات سناب شات', planned: 200000, actual: 215000, variance: 7.5, status: 'warning' },
            { nameEn: 'LinkedIn B2B', nameAr: 'إعلانات لينكد إن', planned: 150000, actual: 140000, variance: -6.6, status: 'on-track' },
          ]
        },
        {
          categoryEn: 'Search & Display', categoryAr: 'البحث والشبكات الإعلانية',
          items: [
            { nameEn: 'Google Search Ads', nameAr: 'إعلانات بحث جوجل', planned: 600000, actual: 580000, variance: -3.3, status: 'on-track' },
            { nameEn: 'Programmatic Display', nameAr: 'الإعلانات المبرمجة', planned: 150000, actual: 165000, variance: 10, status: 'over-budget' },
            { nameEn: 'YouTube Pre-roll', nameAr: 'إعلانات يوتيوب', planned: 100000, actual: 95000, variance: -5, status: 'on-track' },
          ]
        },
        {
          categoryEn: 'Retention & CRM', categoryAr: 'الاحتفاظ بالعملاء (CRM)',
          items: [
            { nameEn: 'Email/SMS Marketing', nameAr: 'التسويق بالبريد والرسائل', planned: 120000, actual: 110000, variance: -8.3, status: 'on-track' },
            { nameEn: 'Loyalty Program', nameAr: 'برنامج الولاء', planned: 80000, actual: 82000, variance: 2.5, status: 'warning' },
            { nameEn: 'Automation Tools', nameAr: 'أدوات الأتمتة', planned: 50000, actual: 48000, variance: -4, status: 'on-track' },
          ]
        },
        {
          categoryEn: 'Influencers & PR', categoryAr: 'المؤثرين والعلاقات العامة',
          items: [
            { nameEn: 'Macro Influencers', nameAr: 'المؤثرين الكبار', planned: 250000, actual: 280000, variance: 12, status: 'over-budget' },
            { nameEn: 'Micro Influencers', nameAr: 'المؤثرين الصغار', planned: 100000, actual: 85000, variance: -15, status: 'on-track' },
            { nameEn: 'PR Events & Press', nameAr: 'فعاليات العلاقات العامة', planned: 100000, actual: 95000, variance: -5, status: 'on-track' },
          ]
        }
      ]
    }
  };

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.budgetId = params.get('id') || '';
      this.budget = this.budgets[this.budgetId] || null;
      if (this.budget) {
        const title = this.lang.isArabic ? this.budget.titleAr : this.budget.titleEn;
        this.titleService.setTitle(`${title} - Budget - Mohammed Kordy`);
        this.meta.updateTag({ name: 'description', content: `View the ${title} financial breakdown.` });
        
        // Re-init chart if budget changes while viewer is active
        if (isPlatformBrowser(this.platformId) && this.budgetChartInst) {
          setTimeout(() => this.initChart(), 50);
        }
      } else {
        this.titleService.setTitle('Budget Not Found');
      }
    });
    window.scrollTo(0, 0);
  }

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        this.initChart();
      }, 150);

      this.resizeListener = () => {
        this.budgetChartInst?.resize();
      };
      window.addEventListener('resize', this.resizeListener);
    }
  }

  ngOnDestroy() {
    if (this.resizeListener && isPlatformBrowser(this.platformId)) {
      window.removeEventListener('resize', this.resizeListener);
    }
    if (this.budgetChartInst) {
      this.budgetChartInst.dispose();
    }
  }

  initChart() {
    if (!this.budget || !this.budgetChartRef) return;

    const el = this.budgetChartRef.nativeElement;
    this.budgetChartInst = echarts.init(el);

    const categories = this.budget.categories;
    const categoryNames = categories.map(c => this.lang.isArabic ? c.categoryAr : c.categoryEn);
    const plannedData = categories.map(c => c.items.reduce((sum, item) => sum + item.planned, 0));
    const actualData = categories.map(c => c.items.reduce((sum, item) => sum + item.actual, 0));

    const isRtl = this.lang.isArabic;

    const option = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      legend: {
        data: [
          isRtl ? 'المخطط' : 'Planned',
          isRtl ? 'الفعلي' : 'Actual'
        ],
        textStyle: { color: '#64748B' },
        bottom: 0
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: categoryNames,
        axisLabel: { color: '#64748B' },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#64748B',
          formatter: (value: number) => {
            return '$' + (value >= 1000 ? (value / 1000) + 'k' : value);
          }
        },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } }
      },
      series: [
        {
          name: isRtl ? 'المخطط' : 'Planned',
          type: 'bar',
          data: plannedData,
          itemStyle: {
            color: '#D8B978',
            borderRadius: [4, 4, 0, 0]
          }
        },
        {
          name: isRtl ? 'الفعلي' : 'Actual',
          type: 'bar',
          data: actualData,
          itemStyle: {
            color: '#5B7CFF',
            borderRadius: [4, 4, 0, 0]
          }
        }
      ]
    };

    this.budgetChartInst.setOption(option);
  }

  // ─── AI COMPANION ───────────────────────────────────────────────
  openAi() {
    this.aiExplanationActive = true;
    this.chatMessages = [];
    document.body.style.overflow = 'hidden';
    this.isTyping = true;

    setTimeout(() => {
      const isRtl = this.lang.isArabic;
      let initialMsg = '';
      let actions: { label: string, type: string, payload: string }[] = [];

      if (this.budgetId === 'exhibitions') {
        initialMsg = isRtl ?
          `أهلاً بك. أنا رفيقك الذكي لميزانية المعارض.\n\nلقد قمت بتحليل التكاليف وتدفقات العمل. إليك أبرز ما وجدته:\n\n📍 إيجار مساحة الأجنحة تحت السيطرة تماماً (-2% عن المخطط).\n\n⚠️ بناء الأجنحة المخصصة يتجاوز الميزانية بنسبة 8.3% بسبب ارتفاع أسعار المواد.\n\n💡 يُنصح بإعادة تخصيص 15 ألف دولار من تفعيل الأجنحة للترويج الرقمي لتقليل تكلفة العميل (CPL).\n\nما الذي ترغب في استكشافه بالتفصيل الآن؟` :
          `Welcome! I am your smart companion for the Exhibitions Budget.\n\nI have analyzed your costs and lead workflows. Here are the top highlights:\n\n📍 Booth Space Rental is fully on track (-2% vs. planned).\n\n⚠️ Custom Stand Build is currently trending 8.3% over budget due to material costs.\n\n💡 Reallocating $15k from On-site Activations to Digital Promotion could decrease Cost Per Lead (CPL) by 4%.\n\nWhat would you like to explore in detail?`;

        actions = isRtl ? [
          { label: 'تفاصيل مشكلة تكلفة بناء الأجنحة المخصصة', type: 'msg', payload: 'تفاصيل مشكلة تكلفة بناء الأجنحة المخصصة' },
          { label: 'كيف يمكن خفض تكلفة العميل (CPL) بالترويج الرقمي؟', type: 'msg', payload: 'كيف يمكن خفض تكلفة العميل (CPL) بالترويج الرقمي؟' },
          { label: 'ما هي استراتيجية الربع الرابع لتقليل الإنفاق؟', type: 'msg', payload: 'ما هي استراتيجية الربع الرابع لتقليل الإنفاق?' }
        ] : [
          { label: 'Details on Custom Stand Build overrun', type: 'msg', payload: 'Details on Custom Stand Build overrun' },
          { label: 'How to reduce CPL via Digital Promotion?', type: 'msg', payload: 'How to reduce CPL via Digital Promotion?' },
          { label: 'What is the Q4 mitigation strategy?', type: 'msg', payload: 'What is the Q4 mitigation strategy?' }
        ];
      } else {
        initialMsg = isRtl ?
          `مرحباً بك. أنا رفيقك الذكي لتحليل ميزانية تسويق الأداء.\n\nلقد قمت بتقييم أداء الحملات وقنوات الاستثمار. إليك أهم الخلاصة:\n\n📈 إعلانات TikTok تحقق نتائج ممتازة وتوفر عملاء بتكلفة أقل بـ 11.4% من المخطط.\n\n⚠️ الإنفاق الإعلاني المبرمج (Programmatic Display) يتجاوز الميزانية (+10%) مع أداء ضعيف للـ ROAS.\n\n💰 إجمالي العائد على الإنفاق الإعلاني (ROAS) الإجمالي مستقر عند 4.8x.\n\nما الذي تود تحليله الآن؟` :
          `Welcome! I am your smart companion for the Performance Marketing Budget.\n\nI have evaluated campaign performance and acquisition channels. Here are the key findings:\n\n📈 TikTok Ads are generating leads at an 11.4% lower cost than planned.\n\n⚠️ Programmatic Display is 10% over budget with minimal ROAS contribution.\n\n💰 Blended ROAS is currently strong at 4.8x.\n\nWhat would you like to analyze?`;

        actions = isRtl ? [
          { label: 'كيف نقوم بزيادة الإنفاق على إعلانات تيك توك؟', type: 'msg', payload: 'كيف نقوم بزيادة الإنفاق على إعلانات تيك توك؟' },
          { label: 'تفاصيل إيقاف الإعلانات المبرمجة ضعيفة الأداء', type: 'msg', payload: 'تفاصيل إيقاف الإعلانات المبرمجة ضعيفة الأداء' },
          { label: 'ما هي القيمة الدائمة للعميل (LTV) المتوقعة؟', type: 'msg', payload: 'ما هي القيمة الدائمة للعميل (LTV) المتوقعة؟' }
        ] : [
          { label: 'How do we scale TikTok Ads?', type: 'msg', payload: 'How do we scale TikTok Ads?' },
          { label: 'Details on optimizing Programmatic Display', type: 'msg', payload: 'Details on optimizing Programmatic Display' },
          { label: 'What is the projected Customer LTV?', type: 'msg', payload: 'What is the projected Customer LTV?' }
        ];
      }

      this.chatMessages.push({ role: 'ai', content: initialMsg, actions });
      this.isTyping = false;
      this.cdr.detectChanges();
      this.scrollToBottom();
    }, 800);
  }

  handleAction(act: any) {
    if (act.type === 'msg') {
      this.chatInput = act.payload;
      this.sendMessage();
    } else if (act.type === 'link') {
      if (act.payload.startsWith('javascript:')) {
        if (act.payload === 'javascript:window.print()') {
          window.print();
        }
      } else {
        window.open(act.payload, '_blank');
      }
    }
  }

  sendMessage() {
    if (!this.chatInput.trim() || this.isTyping) return;
    const userMsg = this.chatInput.trim();
    this.chatMessages.push({ role: 'user', content: userMsg });
    this.chatInput = '';
    this.isTyping = true;
    this.cdr.detectChanges();
    this.scrollToBottom();

    setTimeout(() => {
      const isRtl = this.lang.isArabic;
      const u = userMsg.toLowerCase();
      let response = '';

      if (this.budgetId === 'exhibitions') {
        const kbStand = isRtl ?
          'تجاوز تكلفة بناء الأجنحة المخصصة (بنسبة 8.3٪) يعود بشكل مباشر إلى ارتفاع أسعار المواد والخدمات اللوجستية للمقاولين. نوصي بالاعتماد على الهياكل الجاهزة أو النماذج المعيارية القابلة لإعادة الاستخدام في المعارض القادمة، مع تطبيق شروط تعاقدية صارمة لتحديد التكاليف مسبقاً.' :
          'The 8.3% cost overrun in Custom Stand Build is primarily driven by rising raw material prices and contractor logistics. For future expos, we recommend transitioning to reusable modular designs and locking in fixed-price service contracts to cap contractor fees.';

        const kbCpl = isRtl ?
          'الترويج الرقمي يثبت كفاءة عالية جداً. إعادة توجيه 15 ألف دولار من ميزانية تفعيل الأجنحة (المحجوزة حالياً للضيافة أو الفعاليات البصرية المكلفة) إلى الحملات الإعلانية المستهدفة على لينكد إن وجوجل قبل وأثناء المعرض ستعزز عدد العملاء المحتملين وتخفض تكلفة العميل (CPL) الإجمالية بنسبة 4٪ إضافية.' :
          'Digital promotion has shown superior efficiency. Shifting $15k from on-site catering or custom collateral to hyper-targeted pre-show social and search campaigns will drive higher pre-registration, reducing the overall CPL by 4%.';

        const kbQ4 = isRtl ?
          'استراتيجية الربع الرابع المقترحة:\n\n1️⃣ إيقاف أي تعديلات مخصصة إضافية وتجميد ميزانية الطوارئ.\n\n2️⃣ استخدام الضيافة المعتدلة بدلاً من الفاخرة لتوفير 15% من بند الأطعمة والمشروبات.\n\n3️⃣ التخلص من المطبوعات الورقية والاعتماد بالكامل على رموز QR الرقمية لجمع البيانات.' :
          'Q4 mitigation strategy:\n\n1️⃣ Freeze all custom stand adjustments and maintain the remaining contingency buffer.\n\n2️⃣ Opt for standard on-site catering rather than premium configurations, saving 15%.\n\n3️⃣ Go paperless: replace printed brochures with digital QR code downloads to save on swag/collateral.';

        const kbFallback = isRtl ?
          'سؤال رائع. بالنظر إلى ميزانية المعارض السنوية ٢٠٢٥، نرى أن الكفاءة التشغيلية والاعتماد على التقنيات الرقمية لجمع بيانات العملاء هما المفتاح لتحقيق عائد استثمار ممتاز (315٪). هل ترغب في مناقشة تفاصيل بند معين؟' :
          'Great question. Looking at the FY 2025 Exhibitions Budget, maintaining operational efficiency and relying on digital lead capture workflows are key to delivering our projected 315% ROI. Would you like to deep dive into a specific line item?';

        if (u.includes('بناء') || u.includes('أجنح') || u.includes('stand') || u.includes('booth') || u.includes('build')) response = kbStand;
        else if (u.includes('cpl') || u.includes('عميل') || u.includes('ترويج') || u.includes('digital') || u.includes('promotion')) response = kbCpl;
        else if (u.includes('رابع') || u.includes('q4') || u.includes('استراتيج') || u.includes('mitigation')) response = kbQ4;
        else response = kbFallback;
      } else {
        const kbTiktok = isRtl ?
          'إعلانات TikTok تحقق أداءً رائعاً في تكلفة الاستحواذ (CPA) بنسبة أقل بـ 11.4% من المخطط. نوصي بنقل 20% من ميزانية الإعلانات المبرمجة (Programmatic Display) وتوجيهها لتوسيع حملات TikTok لاستهداف شريحة أوسع من الجمهور وتحسين الـ ROAS الإجمالي.' :
          'TikTok Ads are outperforming with a CPA 11.4% lower than planned. We recommend scaling TikTok spend by 20% by shifting budget from lower-performing programmatic display channels to maximize qualified lead volume.';

        const kbProg = isRtl ?
          'الإعلانات المبرمجة تتجاوز الميزانية بـ 10% دون تحسين ملحوظ في المبيعات. نوصي بإيقاف التصاميم الإعلانية منخفضة النقر فوراً، وإعادة هيكلة الاستهداف الجغرافي، ونقل الميزانية المتبقية إلى إعلانات البحث بجوجل التي تحقق معدل تحويل أعلى.' :
          'Programmatic Display has run 10% over budget with minimal ROAS contribution. We recommend pausing low-performing banner ad creatives immediately and reallocating their budget to high-intent Google Search campaigns.';

        const kbLtv = isRtl ?
          'القيمة الدائمة للعميل (LTV) المتوقعة هي 380 دولاراً بزيادة 12% بفضل حملات الولاء وإعادة الاستهداف عبر البريد الإلكتروني. هذا يعطينى نسبة LTV:CAC متميزة تبلغ 9:1، مما يتيح لنا زيادة ميزانية التسويق بأمان لتسريع التوسع.' :
          'The projected Customer Lifetime Value (LTV) is $380 (up 12% YoY), driven by effective loyalty programs and automated email/SMS remarketing. This yields an excellent 9:1 LTV:CAC ratio, giving us headroom to safely increase ad spend.';

        const kbFallback = isRtl ?
          'سؤال ممتاز. بيانات تسويق الأداء لعام ٢٠٢٤ تشير إلى عائد إعلاني قوي (4.8x ROAS). تحسين القنوات المدفوعة وتقليل الهدر في القنوات منخفضة العائد هما محور التركيز الحالي. هل تود استكشاف تفاصيل ميزانية معينة؟' :
          'Excellent question. Our 2024 performance marketing data highlights a healthy 4.8x ROAS. Optimizing active channels and eliminating wastage on display ads is our primary focus. What specific area would you like to review?';

        if (u.includes('تيك') || u.includes('tiktok') || u.includes('scale')) response = kbTiktok;
        else if (u.includes('مبرمج') || u.includes('programmatic') || u.includes('display')) response = kbProg;
        else if (u.includes('ltv') || u.includes('قيمة') || u.includes('دائمة') || u.includes('lifetime')) response = kbLtv;
        else response = kbFallback;
      }

      this.chatMessages.push({
        role: 'ai',
        content: response,
        actions: isRtl ? [
          { label: 'تواصل عبر واتساب لمناقشة النموذج المالي', type: 'link', payload: 'https://wa.me/201000969003' },
          { label: 'تحميل التقرير الكامل كـ PDF', type: 'link', payload: 'javascript:window.print()' }
        ] : [
          { label: 'Discuss financial model on WhatsApp', type: 'link', payload: 'https://wa.me/201000969003' },
          { label: 'Print this report', type: 'link', payload: 'javascript:window.print()' }
        ]
      });

      this.isTyping = false;
      this.cdr.detectChanges();
      this.scrollToBottom();
    }, 1200);
  }

  closeAi() {
    this.aiExplanationActive = false;
    document.body.style.overflow = '';
  }

  scrollToBottom() {
    setTimeout(() => {
      try {
        if (this.chatContainer?.nativeElement) {
          this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
        }
      } catch (e) {}
    }, 50);
  }

  exportPdf() {
    window.print();
  }

  exportHtml() {
    const htmlContent = document.documentElement.outerHTML;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.budget ? this.budget.id : 'budget'}-report.html`;
    a.click();
    URL.revokeObjectURL(url);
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

  goBack() {
    this.location.back();
  }

  getSpentPercentage(budget: BudgetModel): number {
    if (!budget || budget.totalBudget === 0) return 0;
    return (budget.totalSpent / budget.totalBudget) * 100;
  }

  getVarianceClass(variance: number, status: string): string {
    if (status === 'over-budget') return 'var-danger';
    if (status === 'warning') return 'var-warning';
    return 'var-success';
  }

  @HostListener('window:scroll')
  onScroll() {
    const sections = ['s1', 's2', 's3', 's4', 's5'];
    for (const id of sections.reverse()) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 120) {
        this.activeSection = id;
        break;
      }
    }
  }
}
