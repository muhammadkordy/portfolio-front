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
  selector: 'app-competitive-intel-report',
  standalone: true,
  imports: [CommonModule, RouterModule, RevealDirective, FormsModule],
  templateUrl: './competitive-intel-report.component.html',
  styleUrl: './competitive-intel-report.component.css'
})
export class CompetitiveIntelReportComponent implements OnInit, AfterViewInit, OnDestroy {
  lang = inject(LanguageService);
  private platformId = inject(PLATFORM_ID);
  private langSub!: Subscription;

  charts: echarts.ECharts[] = [];
  colors = ['#D8B978', '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B'];
  currentYear = new Date().getFullYear();
  activeSection = 's1';

  aiExplanationActive = false;
  chatMessages: { role: string, content: string, actions?: any[] }[] = [];
  isTyping = false;
  chatInput = '';
  @ViewChild('chatContainer') chatContainer!: ElementRef;

  // ─────────────────────────────────────────────
  //  REPORT DATA، ثري وعميق
  // ─────────────────────────────────────────────
  reportData = {
    overview: {
      market: 'قطاع التجزئة المتخصصة، الملابس والأزياء',
      marketEn: 'Specialized Retail, Apparel & Fashion',
      geography: 'جمهورية مصر العربية، السوق الوطني',
      geographyEn: 'Arab Republic of Egypt, National Market',
      totalMarket: '47 مليار جنيه',
      totalMarketEn: '47 Billion EGP',
      cagr: '11.4%',
      cagrEn: '11.4%',
      period: '2024–2025',
      periodEn: '2024–2025',
      dataPoints: '+1,200 نقطة بيانات',
      dataPointsEn: '+1,200 data points',
      topPlayers: 5,
      coverage: '78% من الحصة السوقية',
      coverageEn: '78% of Market Share',
      digitalPenetration: '42.8%',
      topCompetitorGrowth: '+22.4%',
      topCompetitorGrowthEn: '+22.4%'
    },

    // ── الحصص والنمو ── (أسماء حقيقية بناءً على نماذج سوق قطاع الأزياء في مصر)
    players: [
      {
        id: 'A', name: 'LC Waikiki، الرائد التركي–المحلي', nameEn: 'LC Waikiki, Turkish-Local Leader',
        share: 22, shareChange: +1.2, growth: 8,
        revenue: '10.3B EGP', employees: 4200,
        price: 'متوسط–مرتفع', priceEn: 'Mid-High', avgTicket: 380,
        digital: 72, local: 95, satisfaction: 4.2, nps: 48,
        founded: 1998, branches: 87,
        usp: 'أوسع شبكة فروع في مصر وولاء راسخ لدى الأسر والجيل 35+',
        uspEn: 'Widest branch network in Egypt, strong loyalty among families & Gen 35+',
        weakness: 'بطء واضح في تبني تيك توك والتجارة الاجتماعية مقارنة بالناشئين',
        weaknessEn: 'Slow adoption of TikTok & social commerce compared to digital natives',
        strategy: 'توسع مستمر في المحافظات + تعزيز بطاقات الولاء التقليدية',
        strategyEn: 'Continued expansion in provinces + enhancing traditional loyalty cards'
      },
      {
        id: 'B', name: 'H&M، الرائد الدولي السويدي', nameEn: 'H&M, Swedish Global Leader',
        share: 18, shareChange: -0.8, growth: 5,
        revenue: '8.5B EGP', employees: 2800,
        price: 'مرتفع', priceEn: 'High', avgTicket: 620,
        digital: 88, local: 45, satisfaction: 4.0, nps: 42,
        founded: 2008, branches: 42,
        usp: 'علامة تجارية عالمية راسخة وجودة موثوقة تستهدف الشريحة المرتفعة',
        uspEn: 'Established global brand, trusted quality targeting high-income tier',
        weakness: 'أسعار مرتفعة تُبعده عن الشريحة الوسطى الواسعة رغم ضغط التضخم',
        weaknessEn: 'Premium pricing distances it from the large middle class under inflation',
        strategy: 'تعزيز Premium Positioning وتوسع في التجارة الإلكترونية',
        strategyEn: 'Reinforcing premium positioning + e-commerce expansion'
      },
      {
        id: 'C', name: 'Namshi، الناشئ الرقمي الأول', nameEn: 'Namshi, Leading Digital Native',
        share: 9, shareChange: +3.1, growth: 42,
        revenue: '4.2B EGP', employees: 780,
        price: 'متوسط', priceEn: 'Mid', avgTicket: 260,
        digital: 96, local: 80, satisfaction: 4.3, nps: 61,
        founded: 2019, branches: 18,
        usp: 'تجربة تسوق رقمية متكاملة + قوة هائلة على تيك توك وإنستغرام + أسرع توصيل',
        uspEn: 'Fully integrated digital shopping, high TikTok/IG presence, fastest delivery',
        weakness: 'شبكة فروع مادية محدودة جداً وضعف نسبي في الخدمة بعد البيع',
        weaknessEn: 'Very limited physical footprint, relatively weak post-sales service',
        strategy: 'البيع عبر البث المباشر + البيع المباشر للمستهلك + توسع سريع بنموذج امتياز تجاري خفيف',
        strategyEn: 'Live Shopping + D2C model + rapid asset-light franchise expansion'
      },
      {
        id: 'D', name: 'Concrete، المحلي المتخصص', nameEn: 'Concrete, Specialized Local Player',
        share: 7, shareChange: +0.4, growth: 12,
        revenue: '3.3B EGP', employees: 1100,
        price: 'منخفض–متوسط', priceEn: 'Low-Mid', avgTicket: 180,
        digital: 40, local: 98, satisfaction: 3.8, nps: 28,
        founded: 2005, branches: 55,
        usp: 'أسعار تنافسية وفهم عميق للمستهلك المحلي في الأحياء الشعبية والمحافظات',
        uspEn: 'Competitive pricing, deep understanding of local consumers in neighborhoods',
        weakness: 'غياب شبه كامل رقمياً وجودة متذبذبة بين الفروع',
        weaknessEn: 'Almost zero digital presence, inconsistent store-to-store quality',
        strategy: 'التركيز على النطاق الجغرافي الحصري والتسعير الجذاب',
        strategyEn: 'Focus on exclusive geographic range + attractive pricing'
      },
      {
        id: 'E', name: 'السوق المتنوع، محلات ومولات متفرقة', nameEn: 'Diverse Market, Scattered Shops & Malls',
        share: 44, shareChange: -3.9, growth: 6,
        revenue: '20.7B EGP', employees: 18000,
        price: 'متنوع', priceEn: 'Diverse', avgTicket: 140,
        digital: 25, local: 72, satisfaction: 3.4, nps: 15,
        founded: 0, branches: 600,
        usp: 'تخصص جغرافي وعلاقات محلية قوية وقرب من المستهلك في كل حي',
        uspEn: 'Geographic niche focus, close customer relationships in local districts',
        weakness: 'تشرذم حاد وضعف قدرة التفاوض مع الموردين وجودة غير متسقة',
        weaknessEn: 'Severe fragmentation, low supplier bargaining power, inconsistent quality',
        strategy: 'البقاء في نطاق محلي دون توسع منهجي',
        strategyEn: 'Local survival without structured expansion'
      }
    ],

    // ── التسعير عبر الفئات ──
    pricing: {
      categories: ['كاجوال رجالي', 'ملابس نسائية', 'رياضي', 'أطفال', 'فاخر', 'عمل رسمي'],
      categoriesEn: ['Men Casual', 'Women Wear', 'Sportswear', 'Kids', 'Premium', 'Formal Wear'],
      players: ['LC Waikiki', 'H&M', 'Namshi', 'Concrete'],
      data: [
        [280, 450, 230, 160],
        [340, 520, 290, 200],
        [190, 280, 170, 125],
        [160, 240, 140, 100],
        [920, 1400, 760, 450],
        [480, 680, 390, 270]
      ]
    },

    // ── الحضور الرقمي ──
    digitalPresence: [
      { name: 'LC Waikiki', instagram: 920000, tiktok: 480000, youtube: 145000, website: 76, appRating: 3.8, monthlyVisitors: 1200000 },
      { name: 'H&M', instagram: 2300000, tiktok: 1050000, youtube: 420000, website: 93, appRating: 4.2, monthlyVisitors: 2800000 },
      { name: 'Namshi', instagram: 1700000, tiktok: 4100000, youtube: 280000, website: 89, appRating: 4.5, monthlyVisitors: 3600000 },
      { name: 'Concrete', instagram: 180000, tiktok: 320000, youtube: 28000, website: 44, appRating: 3.1, monthlyVisitors: 290000 }
    ],

    // ── رادار المقارنة ──
    radar: {
      indicators: ['التسعير التنافسي', 'جودة المنتج', 'الحضور الرقمي', 'التوطين', 'الابتكار', 'خدمة العملاء', 'التوزيع'],
      indicatorsEn: ['Competitive Pricing', 'Product Quality', 'Digital Presence', 'Localization', 'Innovation', 'Customer Service', 'Distribution'],
      players: [
        { name: 'LC Waikiki', data: [3, 4, 3, 5, 2, 4, 5], color: '#D8B978' },
        { name: 'H&M',        data: [2, 5, 4, 2, 4, 4, 3], color: '#3B82F6' },
        { name: 'Namshi',     data: [4, 3, 5, 4, 5, 3, 2], color: '#10B981' }
      ]
    },

    // ── خريطة التموضع ──
    positioningMap: [
      { x: 38, y: 72, name: 'لاعب A', nameEn: 'Player A (LC Waikiki)', size: 88, color: '#D8B978', quadrant: 'قوة' },
      { x: 18, y: 88, name: 'لاعب B', nameEn: 'Player B (H&M)', size: 62, color: '#3B82F6', quadrant: 'ممتاز' },
      { x: 72, y: 68, name: 'لاعب C', nameEn: 'Player C (Namshi)', size: 44, color: '#10B981', quadrant: 'نمو' },
      { x: 52, y: 38, name: 'لاعب D', nameEn: 'Player D (Concrete)', size: 38, color: '#8B5CF6', quadrant: 'متخصص' },
      { x: 82, y: 52, name: '🎯 الفرصة المتاحة', nameEn: '🎯 Whitespace Opportunity', size: 100, color: '#EF4444', quadrant: 'whitespace' }
    ],

    // ── الفجوات السوقية ──
    gaps: [
      { gap: 'فجوة سعرية حرجة: شريحة 200–300 جنيه بجودة عالية غائبة تماماً', gapEn: 'Critical price gap: 200-300 EGP high-quality tier is completely vacant', size: 94, urgency: 'حرج', urgencyEn: 'Critical', value: '4.8B EGP' },
      { gap: 'تجربة تسوق رقمية للفئة العمرية 35–55 سنة شبه معدومة', gapEn: 'Digital shopping experience for ages 35-55 is non-existent', size: 82, urgency: 'حرج', urgencyEn: 'Critical', value: '2.9B EGP' },
      { gap: 'غياب العرض المنظم في 14 محافظة خارج القاهرة والإسكندرية', gapEn: 'Lack of organized retail in 14 provinces outside Cairo & Alex', size: 88, urgency: 'حرج', urgencyEn: 'Critical', value: '6.2B EGP' },
      { gap: 'برامج ولاء رقمية متكاملة (نقاط + تخصيص + مجتمع) غير موجودة', gapEn: 'Lack of integrated digital loyalty programs (points + personalization + community)', size: 74, urgency: 'مهم', urgencyEn: 'Important', value: '1.4B EGP' },
      { gap: 'خدمة ما بعد البيع (استرداد سلس، إصلاح، ضمان) ضعيفة عند الجميع', gapEn: 'Weak customer support (returns, exchange, warranties) across all players', size: 68, urgency: 'مهم', urgencyEn: 'Important', value: '0.9B EGP' },
      { gap: 'نموذج اشتراك شهري للملابس غير موجود محلياً', gapEn: 'Subscription-based fashion rental model is non-existent locally', size: 55, urgency: 'متوسط', urgencyEn: 'Medium', value: '0.6B EGP' }
    ],

    // ── اتجاهات المستهلك ──
    trends: [
      { name: 'Live Shopping، تيك توك وإنستغرام', nameEn: 'Live Shopping, TikTok & Instagram', growth: 94, maturity: 'انفجار', maturityEn: 'Explosive', impact: 5 },
      { name: 'التجارة الاجتماعية D2C', nameEn: 'Social Commerce D2C', growth: 71, maturity: 'نمو قوي', maturityEn: 'Strong Growth', impact: 5 },
      { name: 'تخصيص المنتج بالذكاء الاصطناعي', nameEn: 'AI Personalized Recommendations', growth: 58, maturity: 'نمو', maturityEn: 'Growth', impact: 4 },
      { name: 'نموذج الاشتراك الشهري للملابس', nameEn: 'Subscription Fashion', growth: 48, maturity: 'ناشئ', maturityEn: 'Emerging', impact: 4 },
      { name: 'الاستدامة والأزياء المُعادة', nameEn: 'Sustainability & Circular Fashion', growth: 41, maturity: 'ظهور', maturityEn: 'Inception', impact: 3 },
      { name: 'BNPL، الشراء الآن والدفع لاحقاً', nameEn: 'BNPL, Buy Now Pay Later', growth: 86, maturity: 'انفجار', maturityEn: 'Explosive', impact: 5 },
      { name: 'التسوق عبر الواقع المعزز (AR)', nameEn: 'AR Shopping (Virtual Try-on)', growth: 32, maturity: 'مبكر', maturityEn: 'Early', impact: 3 }
    ],

    // ── SWOT للسوق ككل ──
    marketSwot: {
      strengths: [
        'سوق ضخم 47B جنيه بنمو مركب 11.4% سنوياً',
        'ديموغرافيا شابة: 60% من السكان تحت 35 سنة',
        'تنوع ثقافي يخلق تعددية في احتياجات الأزياء'
      ],
      strengthsEn: [
        'Massive 47B EGP market with 11.4% CAGR',
        'Young demographic: 60% of population under 35',
        'Cultural diversity driving various fashion needs'
      ],
      weaknesses: [
        'ضغط التضخم يُقلص الإنفاق التقديري',
        'تذبذب سعر الصرف يرفع تكلفة الاستيراد',
        'سوق مجزأ يصعب فيه بناء علامة تجارية سريعة'
      ],
      weaknessesEn: [
        'Inflation pressures reducing discretionary spending',
        'Currency volatility raising import costs',
        'Highly fragmented market making rapid branding hard'
      ],
      opportunities: [
        'رقمنة السوق بسرعة: فرصة لأول متحرك رقمي',
        '14 محافظة دون تجزئة منظمة، whitespace جغرافي',
        'قناة تيك توك Live غير مستغلة تجارياً بعد',
        'شريحة 200-300 جنيه فارغة تماماً من الجودة'
      ],
      opportunitiesEn: [
        'Rapid digitization: first-mover advantage for digital native',
        '14 provinces lack organized retail - geographic whitespace',
        'TikTok Live channels under-utilized commercially',
        'High-quality 200-300 EGP price tier is completely empty'
      ],
      threats: [
        'دخول علامات تجارية عالمية جديدة بدعم قوي',
        'تصاعد منصات البيع الصيني (Shein, Temu)',
        'ارتفاع أسعار الإيجارات التجارية في القاهرة'
      ],
      threatsEn: [
        'Entry of new global brands with heavy backing',
        'Ascension of Chinese low-cost apps (Shein, Temu)',
        'Surging commercial rental rates in Cairo'
      ]
    },

    // ── المقاييس المرجعية ──
    benchmarks: [
      { metric: 'معدل تحويل المتجر الإلكتروني', metricEn: 'E-commerce Conversion Rate', playerA: '2.1%', playerB: '3.4%', playerC: '4.8%', industry: '2.9%', tooltip: 'نسبة الزوار الذين يُكملون عملية الشراء، كلما ارتفعت دلّت على تجربة تسوق أكثر إقناعاً وثقةً', tooltipEn: 'Percentage of visitors completing purchases - higher indicates trusted and smooth UX' },
      { metric: 'متوسط قيمة الطلب (AOV)', metricEn: 'Average Order Value (AOV)', playerA: '380 ج', playerAEn: '380 EGP', playerB: '620 ج', playerBEn: '620 EGP', playerC: '260 ج', playerCEn: '260 EGP', industry: '340 ج', industryEn: '340 EGP', tooltip: 'متوسط ما ينفقه العميل في طلب واحد، مرتفعه يعني قدرة على البيع المتعدد أو جذب شريحة أعلى دخلاً', tooltipEn: 'Average customer spend per order - higher indicates upselling/cross-selling ability' },
      { metric: 'معدل الاحتفاظ بالعملاء', metricEn: 'Customer Retention Rate', playerA: '52%', playerB: '44%', playerC: '61%', industry: '48%', tooltip: 'نسبة العملاء الذين يعودون للشراء مجدداً خلال 12 شهراً، المؤشر الأقوى لقياس جودة تجربة العلامة التجارية', tooltipEn: 'Percentage of customers returning to buy within 12 months - strong brand loyalty indicator' },
      { metric: 'تكلفة الاستحواذ على عميل (CAC)', metricEn: 'Customer Acquisition Cost (CAC)', playerA: '180 ج', playerAEn: '180 EGP', playerB: '420 ج', playerBEn: '420 EGP', playerC: '95 ج', playerCEn: '95 EGP', industry: '210 ج', industryEn: '210 EGP', tooltip: 'التكلفة الإجمالية لاستقطاب عميل جديد عبر كل القنوات، انخفاضها مؤشر كفاءة التسويق وقوة الانتشار العضوي', tooltipEn: 'Total marketing cost to acquire one customer - lower means higher efficiency' },
      { metric: 'هامش الربح الإجمالي (Gross Margin)', metricEn: 'Gross Profit Margin', playerA: '38%', playerB: '52%', playerC: '44%', industry: '41%', tooltip: 'نسبة الربح بعد خصم تكلفة البضاعة المباعة مباشرة، يعكس قوة التسعير وكفاءة سلسلة الإمداد', tooltipEn: 'Percentage of profit after direct cost of goods - reflects pricing power' },
      { metric: 'صافي نقاط الترويج (NPS)', metricEn: 'Net Promoter Score (NPS)', playerA: '48', playerB: '42', playerC: '61', industry: '38', tooltip: 'مقياس احتمالية توصية العميل للعلامة لأصدقائه (من -100 إلى 100)، فوق 50 يُعدّ ممتازاً ويُنبئ بنمو عضوي قوي', tooltipEn: 'Likelihood of customers to recommend the brand to friends - above 50 is excellent' }
    ],

    // ── مسار العميل ──
    customerJourney: [
      { stage: 'الوعي', stageEn: 'Awareness', playerA: 65, playerB: 82, playerC: 91, gap: 'Namshi يتصدر بمحتوى تيك توك عضوي يصل ملايين بدون إعلانات مدفوعة', gapEn: 'Namshi leads with organic TikTok content reaching millions without paid ads' },
      { stage: 'الاعتبار', stageEn: 'Consideration', playerA: 71, playerB: 68, playerC: 78, gap: 'H&M يمتلك أفضل تجربة موقع وفلترة منتجات لكن Namshi يتفوق في التوصيات الذكية', gapEn: 'H&M has the best site UI/filtering, but Namshi wins on smart recommendations' },
      { stage: 'الشراء', stageEn: 'Purchase', playerA: 80, playerB: 62, playerC: 74, gap: 'LC Waikiki أقوى في نقطة البيع المادية بسبب 87 فرع، Namshi يتفوق أونلاين', gapEn: 'LC Waikiki is strongest physically with 87 stores; Namshi dominates online' },
      { stage: 'الاحتفاظ', stageEn: 'Retention', playerA: 52, playerB: 44, playerC: 61, gap: 'Namshi يحتفظ بالعملاء أطول بفضل برنامج ولاء رقمي ذكي وتخصيص التوصيات', gapEn: 'Namshi retains customers longer via smart digital loyalty & personalized offers' },
      { stage: 'الترويج', stageEn: 'Advocacy', playerA: 34, playerB: 31, playerC: 58, gap: 'فجوة ضخمة، Namshi يولّد UGC ومراجعات عضوية أكثر بفارق كبير عن الجميع', gapEn: 'Massive gap - Namshi generates significantly more UGC & reviews than others' }
    ],

    // ── المخاطر ──
    risks: [
      { name: 'دخول Shein/Temu بأسعار مدمرة', nameEn: 'Chinese apps (Shein/Temu) entry with aggressive pricing', prob: 4, impact: 5, mitigation: 'بناء هوية محلية قوية كحاجز دفاعي', mitigationEn: 'Build a strong local brand identity as a barrier' },
      { name: 'تسارع التحول للأونلاين يُضعف الفروع', nameEn: 'Rapid online shift weakening physical store sales', prob: 5, impact: 4, mitigation: 'نموذج O2O متكامل (Online-to-Offline)', mitigationEn: 'Implement an integrated O2O (Online-to-Offline) model' },
      { name: 'ارتفاع تكاليف الاستيراد مع تضخم العملة', nameEn: 'Surging import costs due to currency inflation', prob: 4, impact: 4, mitigation: 'تنويع الموردين وزيادة المحتوى المحلي', mitigationEn: 'Diversify suppliers and increase local production' },
      { name: 'تقليد منتجات ناجحة من منافسين أصغر', nameEn: 'Imitation of hot products by smaller competitors', prob: 3, impact: 3, mitigation: 'تمييز بتصميم حصري وعلامة مسجّلة', mitigationEn: 'Differentiate with exclusive designs and registered trademark' },
      { name: 'خسارة المواهب الرقمية لصالح شركات ناشئة', nameEn: 'Losing tech talent to well-funded startups', prob: 4, impact: 3, mitigation: 'بيئة عمل مرنة + حزم تحفيز تنافسية', mitigationEn: 'Provide flexible working conditions & competitive incentives' }
    ]
  };

  // ── بطاقات SWOT مسطحة للـ template ──
  swotItems = [
    { type: 'strength', label: 'نقاط قوة السوق', labelEn: 'Market Strengths', items: this.reportData.marketSwot.strengths, itemsEn: this.reportData.marketSwot.strengthsEn },
    { type: 'weakness', label: 'نقاط ضعف السوق', labelEn: 'Market Weaknesses', items: this.reportData.marketSwot.weaknesses, itemsEn: this.reportData.marketSwot.weaknessesEn },
    { type: 'opportunity', label: 'الفرص المتاحة', labelEn: 'Opportunities', items: this.reportData.marketSwot.opportunities, itemsEn: this.reportData.marketSwot.opportunitiesEn },
    { type: 'threat', label: 'التهديدات', labelEn: 'Threats', items: this.reportData.marketSwot.threats, itemsEn: this.reportData.marketSwot.threatsEn }
  ];

  strategicRecs = [
    {
      num: '01', color: '#D8B978', priority: 'عاجل', priorityEn: 'Urgent',
      title: 'اخترق الفجوة السعرية 200–300 جنيه', titleEn: 'Penetrate the 200-300 EGP Price Gap',
      body: 'هذه الشريحة تمثل فرصة بـ 4.8B جنيه غير مستغلة. لا يوجد لاعب واحد يقدم جودة حقيقية في هذا النطاق السعري. ادخل بمنتج ذو هوية واضحة وجودة تتجاوز التوقعات وستبني حصة سوقية سريعة.', bodyEn: 'This segment represents an untapped 4.8B EGP opportunity. No single player offers real quality in this price range. Enter with a clear product identity and superior quality to build rapid market share.',
      kpi: 'الفرصة: 4.8B EGP', kpiEn: 'Opportunity: 4.8B EGP'
    },
    {
      num: '02', color: '#10B981', priority: 'عاجل', priorityEn: 'Urgent',
      title: 'ابنِ قناة تيك توك Live من اليوم الأول', titleEn: 'Build a TikTok Live Channel from Day 1',
      body: 'لاعب C يحقق 4.1 مليون متابع على تيك توك ويحقق 42% نمو بسببها. Live Shopping لا يزال غير مستغل تجارياً في القطاع. الداخل الأول سيبني جمهوراً لا يُشترى بالمال لاحقاً.', bodyEn: 'Player C reaches 4.1M followers on TikTok and grows 42% because of it. Live Shopping remains commercially untapped in the sector. First movers will build an irreplaceable audience.',
      kpi: 'نمو تيك توك: 94% سنوياً', kpiEn: 'TikTok Growth: 94% /yr'
    },
    {
      num: '03', color: '#3B82F6', priority: 'استراتيجي', priorityEn: 'Strategic',
      title: 'توسع جغرافي فوري في 5 محافظات', titleEn: 'Immediate Geographic Expansion to 5 Provinces',
      body: '14 محافظة بلا تجزئة منظمة، فرصة 6.2B جنيه. الداخل الأول يبني ولاءً يصعب كسره. ابدأ بالمحافظات الأعلى كثافة (أسيوط، المنصورة، الزقازيق) بنموذج فروع خفيف التكلفة.', bodyEn: '14 provinces lack organized retail, a 6.2B EGP opportunity. The first mover builds unbreakable loyalty. Start with high-density provinces (Asyut, Mansoura, Zagazig) using an asset-light branch model.',
      kpi: 'الفرصة الجغرافية: 6.2B EGP', kpiEn: 'Geographic Opportunity: 6.2B EGP'
    },
    {
      num: '04', color: '#8B5CF6', priority: 'مهم', priorityEn: 'Important',
      title: 'برنامج ولاء رقمي تحويلي', titleEn: 'Transformative Digital Loyalty Program',
      body: 'NPS لاعب C يبلغ 61 مقابل 28 للاعب D، الفارق صنعه برنامج الولاء الذكي. أنشئ نظاماً يجمع: النقاط، التخصيص بالذكاء الاصطناعي، المجتمع الرقمي، والعروض الحصرية.', bodyEn: 'Player C NPS is 61 vs 28 for Player D - the difference is the smart loyalty program. Create a system combining points, AI personalization, digital community, and exclusive offers.',
      kpi: 'معدل احتفاظ +61%', kpiEn: 'Retention Rate +61%'
    }
  ];

  private viewInitialized = false;

  constructor(private titleService: Title, private meta: Meta, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.langSub = this.lang.currentLang$.subscribe(() => {
      const isAr = this.lang.isArabic;
      const title = isAr ? 'تقرير الاستخبارات التنافسية، محمد كردي' : 'Competitive Intelligence Report, Mohammed Kordy';
      const desc = isAr 
        ? 'تقرير استخباراتي تنافسي شامل: رسم خرائط المنافسين، تحليل التسعير، الحضور الرقمي، وخريطة الفرص.' 
        : 'Comprehensive competitive intelligence report: competitor mapping, pricing analysis, digital presence, and whitespace opportunities.';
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
    }
    this.cdr.detectChanges();
  }

  ngOnDestroy() {
    this.charts.forEach(c => c.dispose());
    if (this.langSub) {
      this.langSub.unsubscribe();
    }
  }

  private tc = '#94A3B8';
  private sl = { lineStyle: { color: 'rgba(255,255,255,0.05)' } };

  private initAllCharts() {
    this.charts.forEach(c => c.dispose()); this.charts = [];
    const isAr = this.lang.isArabic;

    // 1. Donut, Market Share
    this.createChart('chart-shares', {
      tooltip: { trigger: 'item', formatter: (p: any) => `<b>${isAr ? p.name : (this.reportData.players[p.dataIndex]?.nameEn || p.name)}</b><br/>${isAr ? 'الحصة' : 'Share'}: ${p.value}%<br/>${isAr ? 'التغير' : 'Change'}: ${p.dataIndex < 4 ? ['+1.2%','-0.8%','+3.1%','+0.4%'][p.dataIndex] : '-3.9%'}` },
      legend: { bottom: 0, textStyle: { color: this.tc }, type: 'scroll' },
      series: [{
        type: 'pie', radius: ['40%', '68%'], center: ['50%','44%'],
        data: this.reportData.players.map((p, i) => ({
          name: isAr ? p.name : p.nameEn, value: p.share,
          itemStyle: { color: this.colors[i], borderWidth: 2, borderColor: '#07090F' }
        })),
        label: { color: '#fff', formatter: '{b|{b}}\n{c}%', rich: { b: { fontSize: 10 } } }
      }]
    });

    // 2. Scatter, Positioning Map (Growth vs Digital Score)
    this.createChart('chart-positioning', {
      tooltip: { formatter: (p: any) => `<b>${isAr ? p.data[4] : (this.reportData.players[p.dataIndex]?.nameEn || p.data[4])}</b><br/>${isAr ? 'حصة سوقية' : 'Market Share'}: ${p.data[0]}%<br/>${isAr ? 'نمو سنوي' : 'Annual Growth'}: ${p.data[1]}%<br/>${isAr ? 'نقاط رقمية' : 'Digital Score'}: ${p.data[2]}/100` },
      grid: { left: '5%', right: '8%', bottom: '12%', top: '5%', containLabel: true },
      xAxis: { type: 'value', name: isAr ? 'الحصة السوقية %' : 'Market Share %', min: 0, max: 100, axisLabel: { color: this.tc }, splitLine: this.sl, nameTextStyle: { color: this.tc } },
      yAxis: { type: 'value', name: isAr ? 'نمو سنوي %' : 'Annual Growth %', min: 0, max: 55, axisLabel: { color: this.tc }, splitLine: this.sl, nameTextStyle: { color: this.tc } },
      series: [{
        type: 'scatter',
        symbolSize: (d: any) => Math.sqrt(d[3]) * 8 + 12,
        data: this.reportData.players.map((p, i) => [p.share, p.growth, p.digital, p.share * 2.5, isAr ? p.name : p.nameEn]),
        itemStyle: { color: (params: any) => this.colors[params.dataIndex], opacity: 0.85, borderColor: '#fff', borderWidth: 1 },
        label: { show: true, formatter: (p: any) => p.data[4].split('-')[0].trim(), position: 'top', color: '#fff', fontSize: 11 }
      }]
    });

    // 3. Radar, Multi-player comparison
    this.createChart('chart-radar', {
      tooltip: {},
      legend: { bottom: 0, textStyle: { color: this.tc }, data: this.reportData.radar.players.map(p => p.name) },
      radar: {
        indicator: (isAr ? this.reportData.radar.indicators : this.reportData.radar.indicatorsEn).map(n => ({ name: n, max: 5 })),
        axisName: { color: '#CBD5E1', fontSize: 11 },
        center: ['50%', '47%'], radius: '62%',
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
        splitArea: { areaStyle: { color: ['rgba(255,255,255,0.01)', 'rgba(255,255,255,0.03)'] } }
      },
      series: [{ type: 'radar', data: this.reportData.radar.players.map(p => ({
        value: p.data, name: p.name,
        lineStyle: { color: p.color, width: 2 },
        itemStyle: { color: p.color },
        areaStyle: { color: p.color, opacity: 0.08 }
      })) }]
    });

    // 4. Grouped bar, Digital Presence (Instagram + TikTok)
    this.createChart('chart-digital', {
      tooltip: { trigger: 'axis', formatter: (params: any) => params.map((p: any) => `${p.marker}${p.seriesName}: ${(p.value/1000).toFixed(0)}K`).join('<br/>') },
      legend: { data: [isAr ? 'إنستغرام' : 'Instagram', isAr ? 'تيك توك' : 'TikTok', isAr ? 'يوتيوب' : 'YouTube'], textStyle: { color: this.tc }, bottom: 0 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: this.reportData.digitalPresence.map(d => d.name), axisLabel: { color: this.tc } },
      yAxis: { type: 'value', name: isAr ? 'ألف متابع' : 'K Followers', axisLabel: { color: this.tc, formatter: (v: number) => (v/1000).toFixed(0)+'K' }, splitLine: this.sl },
      series: [
        { name: isAr ? 'إنستغرام' : 'Instagram', type: 'bar', data: this.reportData.digitalPresence.map(d => d.instagram), itemStyle: { color: '#D8B978', borderRadius: [4,4,0,0] } },
        { name: isAr ? 'تيك توك' : 'TikTok', type: 'bar', data: this.reportData.digitalPresence.map(d => d.tiktok), itemStyle: { color: '#8B5CF6', borderRadius: [4,4,0,0] } },
        { name: isAr ? 'يوتيوب' : 'YouTube', type: 'bar', data: this.reportData.digitalPresence.map(d => d.youtube), itemStyle: { color: '#EF4444', borderRadius: [4,4,0,0] } }
      ]
    });

    // 5. Heatmap, Pricing matrix
    this.createChart('chart-pricing', {
      tooltip: { position: 'top', formatter: (p: any) => `${p.data[3]}: ${p.data[2]} ${isAr ? 'جنيه' : 'EGP'}` },
      grid: { left: '3%', right: '4%', bottom: '12%', top: '8%', containLabel: true },
      xAxis: { type: 'category', data: this.reportData.pricing.players, axisLabel: { color: this.tc } },
      yAxis: { type: 'category', data: isAr ? this.reportData.pricing.categories : this.reportData.pricing.categoriesEn, axisLabel: { color: this.tc } },
      visualMap: { min: 100, max: 1400, calculable: true, orient: 'horizontal', left: 'center', bottom: '0%', textStyle: { color: this.tc }, inRange: { color: ['#0F2942','#1E3A5F','#3B82F6','#D8B978','#F59E0B'] } },
      series: [{
        type: 'heatmap',
        data: this.reportData.pricing.categories.flatMap((cat, ci) =>
          this.reportData.pricing.players.map((pl, pi) => [pi, ci, this.reportData.pricing.data[ci][pi], pl])),
        label: { show: true, formatter: (p: any) => p.data[2], color: '#fff', fontSize: 12, fontWeight: 'bold' }
      }]
    });

    // 6. Horizontal bar, Market Gaps
    this.createChart('chart-gaps', {
      tooltip: { trigger: 'axis', formatter: (p: any) => `${p[0].name}<br/>${isAr ? 'حجم الفرصة' : 'Opportunity Size'}: ${p[0].value}/100` },
      grid: { left: '3%', right: '8%', bottom: '5%', top: '5%', containLabel: true },
      xAxis: { type: 'value', max: 100, axisLabel: { color: this.tc }, splitLine: this.sl },
      yAxis: { type: 'category', data: this.reportData.gaps.map(g => (isAr ? g.gap : g.gapEn).slice(0, 32) + '…').reverse(), axisLabel: { color: this.tc, fontSize: 10 } },
      series: [{
        type: 'bar',
        data: this.reportData.gaps.map(g => ({
          value: g.size,
          itemStyle: { color: g.urgency === 'حرج' ? '#D8B978' : g.urgency === 'مهم' ? '#3B82F6' : '#10B981', borderRadius: [0,6,6,0] }
        })).reverse(),
        label: { show: true, position: 'right', formatter: '{c}', color: '#fff', fontSize: 11 }
      }]
    });

    // 7. Line, Consumer Trends Growth
    this.createChart('chart-trends', {
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '8%', bottom: '5%', top: '5%', containLabel: true },
      xAxis: { type: 'value', max: 100, name: isAr ? 'معدل النمو %' : 'Growth Rate %', axisLabel: { color: this.tc }, splitLine: this.sl },
      yAxis: { type: 'category', data: this.reportData.trends.map(t => isAr ? t.name : t.nameEn).reverse(), axisLabel: { color: this.tc, fontSize: 10 } },
      series: [{
        type: 'bar',
        data: this.reportData.trends.map(t => ({
          value: t.growth,
          itemStyle: { color: this.colors[Math.floor(t.growth / 20) % 5], borderRadius: [0,6,6,0] }
        })).reverse(),
        label: { show: true, position: 'right', formatter: '{c}%', color: '#fff', fontSize: 12 }
      }]
    });

    // 8. Radar, Customer Journey
    this.createChart('chart-journey', {
      tooltip: {},
      legend: { bottom: 0, textStyle: { color: this.tc } },
      radar: {
        indicator: this.reportData.customerJourney.map(s => ({ name: isAr ? s.stage : s.stageEn, max: 100 })),
        axisName: { color: '#CBD5E1' }, center: ['50%','45%']
      },
      series: [{ type: 'radar', data: [
        { value: this.reportData.customerJourney.map(s => s.playerA), name: isAr ? 'لاعب A' : 'Player A', lineStyle: { color: '#D8B978' }, areaStyle: { opacity: 0.1, color: '#D8B978' } },
        { value: this.reportData.customerJourney.map(s => s.playerB), name: isAr ? 'لاعب B' : 'Player B', lineStyle: { color: '#3B82F6' }, areaStyle: { opacity: 0.1, color: '#3B82F6' } },
        { value: this.reportData.customerJourney.map(s => s.playerC), name: isAr ? 'لاعب C' : 'Player C', lineStyle: { color: '#10B981' }, areaStyle: { opacity: 0.1, color: '#10B981' } }
      ] }]
    });

    // 9. Risk heatmap
    this.createChart('chart-risk', {
      tooltip: { position: 'top', formatter: (p: any) => `<b>${p.data[2]}</b><br/>${isAr ? 'تخفيف' : 'Mitigation'}: ${isAr ? (this.reportData.risks[p.data[4]]?.mitigation || '') : (this.reportData.risks[p.data[4]]?.mitigationEn || '')}` },
      grid: { left: '3%', right: '4%', bottom: '12%', top: '5%', containLabel: true },
      xAxis: { type: 'category', data: ['1','2','3','4','5'], name: isAr ? 'الاحتمالية' : 'Probability', axisLabel: { color: this.tc } },
      yAxis: { type: 'category', data: ['1','2','3','4','5'], name: isAr ? 'التأثير' : 'Impact', axisLabel: { color: this.tc } },
      visualMap: { min: 2, max: 10, calculable: true, orient: 'horizontal', left: 'center', bottom: '0%', textStyle: { color: this.tc }, inRange: { color: ['#10B981','#F59E0B','#EF4444'] } },
      series: [{ type: 'heatmap', data: this.reportData.risks.map((r, i) => [r.prob-1, r.impact-1, isAr ? r.name : r.nameEn, r.prob*r.impact, i]), label: { show: true, formatter: (p: any) => p.data[2], color: '#fff', fontSize: 10 } }]
    });
  }

  private createChart(id: string, option: any) {
    const el = document.getElementById(id); if (!el) return;
    const chart = echarts.init(el, 'dark');
    option.backgroundColor = 'transparent';
    chart.setOption(option);
    this.charts.push(chart);
  }

  // ─── AI ───
  openAi() {
    this.aiExplanationActive = true; this.chatMessages = [];
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = 'hidden';
    }
    this.isTyping = true;
    const isAr = this.lang.isArabic;
    setTimeout(() => {
      this.chatMessages.push({
        role: 'ai',
        content: isAr 
          ? `أهلاً بك في تقرير الاستخبارات التنافسية المتعمق.\n\nحللت 5 لاعبين رئيسيين و+1,200 نقطة بيانات، وهذه أبرز الرؤى:\n\n🥇 لاعب A يقود بـ 22% حصة لكنه يتراجع رقمياً، هشاشة مخفية.\n\n🚀 لاعب C ينمو بـ 42% سنوياً بسبب تيك توك وحده، سلاح الجيل القادم.\n\n💰 فجوة سعرية 4.8B جنيه في شريحة 200-300 جنيه، لا يغطيها أحد.\n\n🗺️ 14 محافظة بلا تجزئة منظمة، 6.2B جنيه في انتظار أول متحرك.\n\nماذا تريد أن نستكشف؟`
          : `Welcome to the in-depth Competitive Intelligence Report.\n\nI analyzed 5 key players and +1,200 data points. Here are the top insights:\n\n🥇 Player A leads with a 22% market share but is falling behind digitally, a hidden vulnerability.\n\n🚀 Player C is growing at 42% annually due to TikTok alone, the next-generation weapon.\n\n💰 A 4.8B EGP pricing gap exists in the 200-300 EGP segment, completely ignored by everyone.\n\n🗺️ 14 provinces lack organized retail, a 6.2B EGP opportunity awaiting the first mover.\n\nWhat would you like to explore first?`,
        actions: [
          { label: isAr ? 'كيف أتمركز أمام لاعب A الرائد؟' : 'How do I position against Player A?', type: 'msg', payload: isAr ? 'كيف أتمركز أمام لاعب A الرائد؟' : 'How do I position against Player A?' },
          { label: isAr ? 'ما هي أكبر فرصة غير مستغلة الآن؟' : 'What is the biggest untapped opportunity?', type: 'msg', payload: isAr ? 'ما هي أكبر فرصة غير مستغلة الآن؟' : 'What is the biggest untapped opportunity?' },
          { label: isAr ? 'كيف أبني قناة تيك توك تنافسية؟' : 'How to build a competitive TikTok channel?', type: 'msg', payload: isAr ? 'كيف أبني قناة تيك توك تنافسية؟' : 'How to build a competitive TikTok channel?' },
          { label: isAr ? 'ما أفضل استراتيجية تسعير؟' : 'What is the optimal pricing strategy?', type: 'msg', payload: isAr ? 'ما أفضل استراتيجية تسعير؟' : 'What is the optimal pricing strategy?' }
        ]
      });
      this.isTyping = false; this.cdr.detectChanges(); this.scrollToBottom();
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
    this.chatInput = ''; this.isTyping = true; this.scrollToBottom();
    const isAr = this.lang.isArabic;

    setTimeout(() => {
      const u = userMsg.toLowerCase();
      const kbTamarkozAr = 'للتمركز أمام لاعب A:\n\n✅ لا تنافسه حيث هو قوي، شبكة التوزيع والولاء التقليدي.\n\n🎯 اختر شريحتين لا يخدمهما بكفاءة:\n1. الشباب الرقمي 18-30 عبر تيك توك Live\n2. شريحة 200-300 جنيه بجودة أعلى من توقعاته\n\n⚡ ابنِ علامتك التجارية على سرعة الاستجابة والشخصية الرقمية، ما يفتقده لاعب A تماماً.\n\nالنتيجة: ستأخذ من الـ 44% المجزأين أسرع مما تواجه لاعب A.';
      const kbTamarkozEn = 'To position against Player A:\n\n✅ Do not compete where they are strong, physical distribution networks and traditional loyalty.\n\n🎯 Target two segments they fail to serve efficiently:\n1. Digital youth aged 18-30 via TikTok Live.\n2. The 200-300 EGP price tier with higher-than-expected quality.\n\n⚡ Build your brand on agility and a strong digital personality, things Player A completely lacks.\n\nResult: You will capture share from the 44% fragmented players much faster than directly confronting Player A.';
      
      const kbFursaAr = 'أكبر 3 فرص غير مستغلة بالترتيب:\n\n🥇 شريحة 200-300 جنيه بجودة حقيقية، 4.8B جنيه، لا أحد يغطيها.\n\n🥈 محافظات خارج القاهرة، 6.2B جنيه، 14 محافظة بلا منافس منظم.\n\n🥉 Live Shopping على تيك توك، نمو 94% سنوياً ولا يوجد رائد قطاعي بعد.\n\nالمزيج الأمثل: منتج بجودة 350 جنيه سعراً بـ 260 جنيه + قناة تيك توك Live + أول فرع في محافظة كبيرة = سيطرة في 18 شهراً.';
      const kbFursaEn = 'Top 3 untapped opportunities in order:\n\n🥇 High-quality 200-300 EGP price segment, 4.8B EGP, currently empty.\n\n🥈 Provinces outside Cairo, 6.2B EGP, 14 provinces with no organized retail competitor.\n\n🥉 TikTok Live Shopping, 94% annual growth, and no clear sector leader yet.\n\nOptimal mix: A product with 350 EGP quality priced at 260 EGP + a TikTok Live channel + your first branch in a major province = dominance in 18 months.';
      
      const kbTiktokAr = 'لبناء قناة تيك توك تنافسية:\n\n1️⃣ محتوى أصيل وليس إعلانياً، Behind the scenes، قصص منتجات، تحديات.\n2️⃣ Live Shopping مرتين أسبوعياً على الأقل، عروض حصرية للمشاهدين المباشرين.\n3️⃣ تعاون مع micro-influencers (50K-500K)، ROI أعلى بكثير من الكبار.\n4️⃣ UGC strategy، حفّز عملاءك على نشر محتوى بهاشتاق خاص.\n\nلاعب C بنى 4.1M متابع في 5 سنوات، بداية ذكية اليوم = ميزة لا تُشترى غداً.';
      const kbTiktokEn = 'To build a competitive TikTok channel:\n\n1️⃣ Authentic content, not ads, Behind the scenes, product stories, and challenges.\n2️⃣ Live Shopping at least twice a week, exclusive deals for live viewers.\n3️⃣ Partner with micro-influencers (50K-500K), much higher ROI than celebrities.\n4️⃣ UGC strategy, incentivize your customers to post content with a custom hashtag.\n\nPlayer C built 4.1M followers in 5 years, start smart today for an unmatchable advantage tomorrow.';
      
      const kbTaseerAr = 'استراتيجية التسعير الأمثل:\n\n📊 البيانات تقول أن شريحة 200-300 جنيه فارغة تماماً من الجودة.\n\n🎯 Value Pricing، ضع سعرك عند 260-280 جنيه بجودة تستحق 450 جنيه.\nالعميل يشعر بـ "صفقة ذكية" وأنت تحقق هامشاً معقولاً.\n\n⚠️ تجنب Price War مع لاعب D، ميدانه، قواعده، خسارتك.\n\n✅ الهدف: أن تكون الخيار "الأذكى" وليس الأرخص أو الأغلى.';
      const kbTaseerEn = 'Optimal pricing strategy:\n\n📊 Data shows the 200-300 EGP price tier is completely empty of real quality.\n\n🎯 Value Pricing, price your product at 260-280 EGP with a quality equivalent to 450 EGP.\nCustomers feel they got a "smart deal", and you maintain a reasonable margin.\n\n⚠️ Avoid a price war with Player D, their turf, their rules, your loss.\n\n✅ Goal: Be the "smartest" choice, not necessarily the cheapest or most expensive.';
      
      const kbFallbackAr = 'البيانات واضحة: الفوز في هذا السوق لا يحتاج أن تكون الأكبر، يحتاج أن تكون الأذكى في اختيار ميدان المعركة. ثلاث نقاط ضعف موثقة في المنافسين وفرصة 11B+ جنيه غير مستغلة. هل تريد التعمق في استراتيجية معينة أو تحليل محافظة جغرافية محددة؟';
      const kbFallbackEn = 'The data is clear: winning in this market doesn\'t require being the biggest, it requires being the smartest in picking your battles. Three documented competitor weaknesses and an 11B+ EGP untapped opportunity. Would you like to dive deeper into a specific strategy or analyze a particular province?';

      let response = isAr ? kbFallbackAr : kbFallbackEn;
      if (u.includes('تمرك') || u.includes('رائد') || u.includes('مواجه') || u.includes('position') || u.includes('confront')) response = isAr ? kbTamarkozAr : kbTamarkozEn;
      else if (u.includes('فرص') || u.includes('مستغل') || u.includes('whitespace') || u.includes('opportunity') || u.includes('untapped')) response = isAr ? kbFursaAr : kbFursaEn;
      else if (u.includes('تيك') || u.includes('live') || u.includes('قناة') || u.includes('محتوى') || u.includes('tiktok') || u.includes('content') || u.includes('channel')) response = isAr ? kbTiktokAr : kbTiktokEn;
      else if (u.includes('سعر') || u.includes('تسعير') || u.includes('price') || u.includes('pricing')) response = isAr ? kbTaseerAr : kbTaseerEn;

      this.chatMessages.push({ role: 'ai', content: response, actions: [
        { label: isAr ? '📞 تواصل لمناقشة استراتيجيتك' : '📞 Connect to Discuss Your Strategy', type: 'link', payload: 'https://wa.me/201000969003' }
      ]});
      this.isTyping = false; this.cdr.detectChanges(); this.scrollToBottom();
    }, 1300);
  }

  getSum = (acc: number, val: number) => acc + val;

  closeAi() { 
    this.aiExplanationActive = false; 
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = '';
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

  scrollToBottom() {
    setTimeout(() => {
      try { this.chatContainer?.nativeElement && (this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight); } catch(e){}
    }, 50);
  }

  exportPdf() { 
    if (isPlatformBrowser(this.platformId)) {
      window.print();
    }
  }

  exportHtml() {
    if (!isPlatformBrowser(this.platformId)) return;
    const htmlContent = document.documentElement.outerHTML;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'تقرير_الاستخبارات_التنافسية_محمد_كردي.html';
    a.click();
    URL.revokeObjectURL(url);
  }
}
