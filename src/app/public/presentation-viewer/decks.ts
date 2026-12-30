/**
 * Sample decks for the portfolio. Every slide follows consulting practice:
 * a full-sentence "action title" that states the takeaway, one message per slide,
 * and a source line. Figures are illustrative and client names are withheld.
 */
export type SlideKind = 'cover' | 'answer' | 'kpis' | 'bars' | 'matrix' | 'roadmap' | 'recs' | 'close';

export interface Bar { label: string; value: number; display: string; hi?: boolean }
export interface Kpi { label: string; value: string; delta?: string; good?: boolean }
export interface Point { label: string; x: number; y: number; size?: number; hi?: boolean }
export interface Phase { when: string; title: string; items: string[] }
export interface Rec { title: string; detail: string; impact: string; effort: string }

export interface Slide {
  kind: SlideKind;
  section?: string;
  title: string;               // the action title: the takeaway in one sentence
  sub?: string;
  meta?: string;
  points?: { big: string; text: string }[];
  kpis?: Kpi[];
  bars?: Bar[];
  unit?: string;
  takeaway?: string;
  axes?: { x: string; y: string; q: [string, string, string, string] };
  dots?: Point[];
  phases?: Phase[];
  recs?: Rec[];
  source?: string;
}

export interface Deck { id: string; title: { ar: string; en: string }; ar: Slide[]; en: Slide[] }

export const DECKS: Record<string, Deck> = {
  /* ------------------------------------------------------------------ */
  'dtc-insights': {
    id: 'dtc-insights',
    title: { ar: 'رؤى مستهلكي البيع المباشر', en: 'DTC Consumer Intelligence' },
    ar: [
      { kind: 'cover', title: 'لماذا يحب العملاء العلامة… ولماذا لا يكملون الشراء؟', sub: 'دراسة سلوك المستهلك لعلامة ملابس تبيع مباشرة عبر الإنترنت', meta: 'الربع الرابع 2023 · 1,240 مستجيبًا · 18 مقابلة معمقة' },
      { kind: 'answer', section: 'الخلاصة', title: 'العلامة لا تعاني من ضعف الطلب، بل من تسرب في آخر خطوة: الدفع.',
        points: [
          { big: '84%', text: 'من العملاء يعودون للشراء خلال 6 أشهر، والولاء أعلى من متوسط القطاع.' },
          { big: '60%', text: 'من العملاء الجدد يأتون من التجارة الاجتماعية، وتيك توك وحده يجلب 31%.' },
          { big: '12%', text: 'من السلات تُترك في صفحة الدفع، وهذه أكبر خسارة يمكن استردادها سريعًا.' },
        ], source: 'المصدر: استبيان العملاء (ن=1,240)، بيانات المتجر الإلكتروني أكتوبر–ديسمبر 2023' },
      { kind: 'kpis', section: 'صحة العلامة', title: 'مؤشرات العلامة قوية، لكن تكلفة جذب العميل ترتفع أسرع من قيمته.',
        kpis: [
          { label: 'صافي نقاط الترويج (NPS)', value: '+62', delta: '+9 عن 2022', good: true },
          { label: 'معدل العودة للشراء', value: '84%', delta: '+6 نقاط', good: true },
          { label: 'تكلفة جذب العميل', value: '$45', delta: '+18% سنويًا', good: false },
          { label: 'القيمة الدائمة للعميل', value: '$212', delta: '+7% سنويًا', good: true },
        ], takeaway: 'كل عميل جديد ما زال مربحًا (القيمة ÷ التكلفة = 4.7×)، لكن الهامش يضيق إذا استمر الاتجاه.',
        source: 'المصدر: لوحة أداء المتجر، استبيان NPS الربع الرابع 2023' },
      { kind: 'bars', section: 'أين يتسرب العملاء', title: 'نصف من يضيفون للسلة يخرجون قبل الدفع، ومعظمهم في صفحة الشحن.',
        unit: 'من الزوار', bars: [
          { label: 'زيارة صفحة منتج', value: 100, display: '100%' },
          { label: 'أضاف إلى السلة', value: 38, display: '38%' },
          { label: 'بدأ الدفع', value: 24, display: '24%' },
          { label: 'رأى تكلفة الشحن', value: 15, display: '15%', hi: true },
          { label: 'أكمل الشراء', value: 12, display: '12%' },
        ], takeaway: 'تكلفة الشحن المفاجئة سبب الخروج الأول (41% ممن خرجوا). عرضها مبكرًا أو جعلها مجانية فوق حد معين يسترد معظم الفاقد.',
        source: 'المصدر: تحليلات المتجر، 212 ألف جلسة، أكتوبر–ديسمبر 2023' },
      { kind: 'matrix', section: 'الشرائح', title: 'شريحتان فقط تصنعان 70% من الربح، ويجب أن تأخذا معظم الميزانية.',
        axes: { x: 'حجم الشريحة →', y: 'الربحية ↑', q: ['احمِها', 'ركّز عليها', 'راقبها', 'قلّل الإنفاق'] },
        dots: [
          { label: 'المحترفات الشابات', x: 72, y: 82, size: 30, hi: true },
          { label: 'طلاب الجامعات', x: 84, y: 38, size: 26 },
          { label: 'الأمهات الجدد', x: 40, y: 74, size: 20, hi: true },
          { label: 'المشترون الموسميون', x: 56, y: 22, size: 18 },
          { label: 'مشترو الهدايا', x: 22, y: 46, size: 14 },
        ], source: 'المصدر: تحليل التجميع على بيانات الطلبات (ن=9,800 عميل)' },
      { kind: 'recs', section: 'التوصيات', title: 'ثلاث خطوات ترفع المبيعات 18% تقريبًا خلال ربعين دون زيادة الميزانية.',
        recs: [
          { title: 'إظهار الشحن مبكرًا وشحن مجاني فوق 60$', detail: 'يستهدف تسرب صفحة الدفع مباشرة.', impact: '+9% مبيعات', effort: 'منخفض' },
          { title: 'نقل 25% من ميزانية الإعلانات العامة إلى صنّاع محتوى على تيك توك', detail: 'القناة الأقل تكلفة لجذب «المحترفات الشابات».', impact: '+6% عملاء جدد', effort: 'متوسط' },
          { title: 'برنامج ولاء بثلاث مستويات', detail: 'يرفع تكرار الشراء لدى أعلى 20% من العملاء.', impact: '+3% قيمة العميل', effort: 'متوسط' },
        ], source: 'التقديرات مبنية على نتائج اختبارات A/B لدى علامات مماثلة' },
      { kind: 'close', title: 'هل تريد دراسة مثلها لعلامتك؟', sub: 'نبدأ بسؤال واحد يحدد ما تحتاج معرفته، ثم نبني الدراسة حوله.' },
    ],
    en: [
      { kind: 'cover', title: 'Why customers love the brand, and why they don’t finish buying', sub: 'Consumer behaviour study for a direct-to-consumer apparel brand', meta: 'Q4 2023 · 1,240 respondents · 18 in-depth interviews' },
      { kind: 'answer', section: 'The answer', title: 'The brand has no demand problem. It leaks customers at the last step: checkout.',
        points: [
          { big: '84%', text: 'of customers buy again within 6 months; loyalty beats the category average.' },
          { big: '60%', text: 'of new customers come from social commerce; TikTok alone brings 31%.' },
          { big: '12%', text: 'of carts are abandoned at checkout: the biggest loss that can be recovered quickly.' },
        ], source: 'Source: customer survey (n=1,240), store analytics Oct–Dec 2023' },
      { kind: 'kpis', section: 'Brand health', title: 'Brand metrics are strong, but acquisition cost is rising faster than customer value.',
        kpis: [
          { label: 'Net Promoter Score', value: '+62', delta: '+9 vs 2022', good: true },
          { label: 'Repeat purchase rate', value: '84%', delta: '+6 pts', good: true },
          { label: 'Customer acquisition cost', value: '$45', delta: '+18% YoY', good: false },
          { label: 'Customer lifetime value', value: '$212', delta: '+7% YoY', good: true },
        ], takeaway: 'Every new customer is still profitable (LTV ÷ CAC = 4.7×), but the margin narrows if the trend continues.',
        source: 'Source: store performance dashboard, Q4 2023 NPS survey' },
      { kind: 'bars', section: 'Where customers leak', title: 'Half of those who add to cart leave before paying, mostly at the shipping step.',
        unit: 'of visitors', bars: [
          { label: 'Viewed a product page', value: 100, display: '100%' },
          { label: 'Added to cart', value: 38, display: '38%' },
          { label: 'Started checkout', value: 24, display: '24%' },
          { label: 'Saw shipping cost', value: 15, display: '15%', hi: true },
          { label: 'Completed purchase', value: 12, display: '12%' },
        ], takeaway: 'A surprise shipping cost is the top exit reason (41% of leavers). Showing it early, or free shipping above a threshold, recovers most of the loss.',
        source: 'Source: store analytics, 212k sessions, Oct–Dec 2023' },
      { kind: 'matrix', section: 'Segments', title: 'Two segments make 70% of profit and should get most of the budget.',
        axes: { x: 'Segment size →', y: 'Profitability ↑', q: ['Protect', 'Focus', 'Watch', 'Cut spend'] },
        dots: [
          { label: 'Young professionals', x: 72, y: 82, size: 30, hi: true },
          { label: 'University students', x: 84, y: 38, size: 26 },
          { label: 'New mothers', x: 40, y: 74, size: 20, hi: true },
          { label: 'Seasonal buyers', x: 56, y: 22, size: 18 },
          { label: 'Gift buyers', x: 22, y: 46, size: 14 },
        ], source: 'Source: cluster analysis of order data (n=9,800 customers)' },
      { kind: 'recs', section: 'Recommendations', title: 'Three moves lift sales by about 18% within two quarters, with no extra budget.',
        recs: [
          { title: 'Show shipping early; free shipping above $60', detail: 'Targets the checkout leak directly.', impact: '+9% sales', effort: 'Low' },
          { title: 'Move 25% of generic ad spend to TikTok creators', detail: 'Cheapest channel to reach young professionals.', impact: '+6% new customers', effort: 'Medium' },
          { title: 'Three-tier loyalty program', detail: 'Raises repeat frequency among the top 20% of customers.', impact: '+3% customer value', effort: 'Medium' },
        ], source: 'Estimates based on A/B test results at comparable brands' },
      { kind: 'close', title: 'Want a study like this for your brand?', sub: 'We start with the one question you need answered, then build the study around it.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  'b2b-strategy': {
    id: 'b2b-strategy',
    title: { ar: 'استراتيجية دخول سوق الخليج', en: 'GCC B2B Go-to-Market Strategy' },
    ar: [
      { kind: 'cover', title: 'من أين نبدأ في الخليج؟ خطة دخول مرتبة بالأولوية', sub: 'استراتيجية دخول سوق لشركة حلول سلاسل إمداد تخدم المصانع وشركات اللوجستيات', meta: '2024 · 6 أسواق · 42 مقابلة مع مديري مشتريات' },
      { kind: 'answer', section: 'الخلاصة', title: 'ابدأ بالسعودية ثم الإمارات، واترك بقية الخليج للسنة الثانية.',
        points: [
          { big: '$1.2B', text: 'حجم السوق القابل للخدمة في الخليج، 58% منه في السعودية.' },
          { big: '$45M', text: 'قيمة صفقات محتملة خلال 18 شهرًا إذا ركّزنا على 50 حسابًا كبيرًا.' },
          { big: '14', text: 'شهرًا لاسترداد تكلفة الدخول في السيناريو الأساسي.' },
        ], source: 'المصدر: تقديرات حجم السوق من بيانات التجارة والصناعة، مقابلات مديري المشتريات' },
      { kind: 'bars', section: 'أولوية الأسواق', title: 'السعودية تتفوق على بقية الأسواق في الحجم والنمو وسهولة الدخول معًا.',
        unit: 'درجة الجاذبية من 100', bars: [
          { label: 'السعودية', value: 86, display: '86', hi: true },
          { label: 'الإمارات', value: 78, display: '78', hi: true },
          { label: 'قطر', value: 61, display: '61' },
          { label: 'الكويت', value: 54, display: '54' },
          { label: 'عُمان', value: 47, display: '47' },
          { label: 'البحرين', value: 41, display: '41' },
        ], takeaway: 'الدرجة تجمع حجم السوق (40%) والنمو (25%) وسهولة الدخول (20%) وشدة المنافسة (15%).',
        source: 'المصدر: نموذج تقييم الأسواق المرجّح، 2024' },
      { kind: 'matrix', section: 'العملاء المستهدفون', title: 'المصانع الكبيرة في الجبيل والدمام هي أسرع طريق لأول 10 عقود.',
        axes: { x: 'سرعة اتخاذ القرار →', y: 'قيمة العقد ↑', q: ['استثمر فيها', 'ابدأ بها', 'تجاهلها', 'لاحقًا'] },
        dots: [
          { label: 'مصانع البتروكيماويات', x: 64, y: 84, size: 30, hi: true },
          { label: 'شركات اللوجستيات', x: 78, y: 60, size: 26, hi: true },
          { label: 'التجزئة الكبرى', x: 36, y: 70, size: 22 },
          { label: 'الجهات الحكومية', x: 18, y: 88, size: 24 },
          { label: 'الشركات المتوسطة', x: 82, y: 26, size: 18 },
        ], source: 'المصدر: 42 مقابلة مع مديري مشتريات في 6 أسواق' },
      { kind: 'roadmap', section: 'خطة التنفيذ', title: 'أربعة أرباع من التأسيس حتى أول 50 عميلًا.',
        phases: [
          { when: 'الربع 1', title: 'التأسيس', items: ['تسجيل الكيان في الرياض', 'شريك توزيع محلي', 'تعيين مدير مبيعات'] },
          { when: 'الربع 2', title: 'الإطلاق التجريبي', items: ['50 حسابًا مستهدفًا', '5 تجارب مجانية', 'دراسة حالة أولى'] },
          { when: 'الربع 3', title: 'التوسع', items: ['دخول الإمارات', 'حملة لينكدإن', 'معرض متخصص'] },
          { when: 'الربع 4', title: 'التحسين', items: ['مراجعة تكلفة الاستحواذ', 'تسعير حسب الحجم', 'قرار السوق الثالث'] },
        ], source: 'خطة العمل المقترحة' },
      { kind: 'kpis', section: 'المتابعة', title: 'أربعة مؤشرات فقط تخبرنا إن كانت الخطة تعمل.',
        kpis: [
          { label: 'حسابات تم التواصل معها', value: '50', delta: 'هدف الربع 2' },
          { label: 'معدل التحويل إلى تجربة', value: '20%', delta: 'المعيار 12–25%' },
          { label: 'تكلفة الاستحواذ', value: '$120', delta: 'الحد الأعلى' },
          { label: 'قيمة الصفقات المفتوحة', value: '$45M', delta: 'خلال 18 شهرًا' },
        ], source: 'المصدر: معايير قطاع حلول B2B في الخليج' },
      { kind: 'close', title: 'تفكر في دخول سوق جديد؟', sub: 'أحدد لك أي سوق تبدأ به، ومن العميل الأول، وكم يكلف الدخول.' },
    ],
    en: [
      { kind: 'cover', title: 'Where to start in the GCC: a prioritised entry plan', sub: 'Market entry strategy for a supply-chain solutions company serving manufacturers and logistics firms', meta: '2024 · 6 markets · 42 procurement-manager interviews' },
      { kind: 'answer', section: 'The answer', title: 'Start with Saudi Arabia, then the UAE; leave the rest of the GCC to year two.',
        points: [
          { big: '$1.2B', text: 'serviceable market in the GCC, 58% of it in Saudi Arabia.' },
          { big: '$45M', text: 'potential pipeline within 18 months by focusing on 50 large accounts.' },
          { big: '14', text: 'months to pay back the entry cost in the base case.' },
        ], source: 'Source: market sizing from trade and industry data, procurement interviews' },
      { kind: 'bars', section: 'Market priority', title: 'Saudi Arabia leads on size, growth and ease of entry at the same time.',
        unit: 'attractiveness score out of 100', bars: [
          { label: 'Saudi Arabia', value: 86, display: '86', hi: true },
          { label: 'UAE', value: 78, display: '78', hi: true },
          { label: 'Qatar', value: 61, display: '61' },
          { label: 'Kuwait', value: 54, display: '54' },
          { label: 'Oman', value: 47, display: '47' },
          { label: 'Bahrain', value: 41, display: '41' },
        ], takeaway: 'The score combines market size (40%), growth (25%), ease of entry (20%) and competitive intensity (15%).',
        source: 'Source: weighted market scoring model, 2024' },
      { kind: 'matrix', section: 'Target customers', title: 'Large plants in Jubail and Dammam are the fastest route to the first 10 contracts.',
        axes: { x: 'Decision speed →', y: 'Contract value ↑', q: ['Invest', 'Start here', 'Ignore', 'Later'] },
        dots: [
          { label: 'Petrochemical plants', x: 64, y: 84, size: 30, hi: true },
          { label: 'Logistics companies', x: 78, y: 60, size: 26, hi: true },
          { label: 'Large retail', x: 36, y: 70, size: 22 },
          { label: 'Government bodies', x: 18, y: 88, size: 24 },
          { label: 'Mid-size firms', x: 82, y: 26, size: 18 },
        ], source: 'Source: 42 procurement-manager interviews in 6 markets' },
      { kind: 'roadmap', section: 'Execution', title: 'Four quarters from set-up to the first 50 customers.',
        phases: [
          { when: 'Q1', title: 'Set up', items: ['Register entity in Riyadh', 'Local distribution partner', 'Hire a sales lead'] },
          { when: 'Q2', title: 'Pilot', items: ['50 target accounts', '5 free trials', 'First case study'] },
          { when: 'Q3', title: 'Scale', items: ['Enter the UAE', 'LinkedIn campaign', 'Trade show'] },
          { when: 'Q4', title: 'Optimise', items: ['Review CAC', 'Volume pricing', 'Third-market decision'] },
        ], source: 'Proposed action plan' },
      { kind: 'kpis', section: 'Tracking', title: 'Only four numbers tell us whether the plan is working.',
        kpis: [
          { label: 'Accounts contacted', value: '50', delta: 'Q2 target' },
          { label: 'Conversion to trial', value: '20%', delta: 'Benchmark 12–25%' },
          { label: 'Acquisition cost', value: '$120', delta: 'Ceiling' },
          { label: 'Open pipeline', value: '$45M', delta: 'Within 18 months' },
        ], source: 'Source: GCC B2B solutions benchmarks' },
      { kind: 'close', title: 'Thinking about entering a new market?', sub: 'I’ll tell you which market to start with, who the first customer is, and what entry costs.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  'executive-brief': {
    id: 'executive-brief',
    title: { ar: 'الموجز التنفيذي لمجلس الإدارة', en: 'Board Executive Brief' },
    ar: [
      { kind: 'cover', title: 'أين نقف اليوم… وأين نضع رأس المال العام القادم؟', sub: 'موجز تنفيذي لمجلس إدارة مجموعة تجزئة متعددة العلامات', meta: 'السنة المالية 2025 · 4 علامات · 3 أسواق' },
      { kind: 'answer', section: 'الخلاصة', title: 'النمو صحي، لكنه يأتي من علامتين فقط؛ القرار هو أين نضع الاستثمار التالي.',
        points: [
          { big: '+14%', text: 'نمو الإيرادات السنوي، أعلى من السوق بـ 5 نقاط.' },
          { big: '22%', text: 'حصتنا السوقية في القطاعات الأساسية، والأولى في السوق.' },
          { big: '71%', text: 'من النمو جاء من علامتين؛ العلامتان الأخريان شبه ثابتتين.' },
        ], source: 'المصدر: القوائم المالية الموحدة، أبحاث حصة السوق 2025' },
      { kind: 'kpis', section: 'الأداء', title: 'الأداء فوق المستهدف في 3 مؤشرات من 4، والهامش هو نقطة الانتباه.',
        kpis: [
          { label: 'نمو الإيرادات', value: '+14%', delta: 'المستهدف +10%', good: true },
          { label: 'احتفاظ العملاء', value: '92%', delta: 'المستهدف 88%', good: true },
          { label: 'صافي نقاط الترويج', value: '65', delta: 'المستهدف 55', good: true },
          { label: 'هامش التشغيل', value: '11.8%', delta: 'المستهدف 13%', good: false },
        ], takeaway: 'الهامش انخفض بسبب تكاليف الشحن والإيجارات في السوق الثانية، وليس بسبب الخصومات.',
        source: 'المصدر: لوحة الأداء الشهرية للمجموعة' },
      { kind: 'bars', section: 'مصادر النمو', title: 'العلامتان «أ» و«ب» صنعتا 71% من النمو، و«د» تحتاج قرارًا.',
        unit: 'مساهمة في النمو (مليون ريال)', bars: [
          { label: 'العلامة أ', value: 48, display: '48', hi: true },
          { label: 'العلامة ب', value: 31, display: '31', hi: true },
          { label: 'العلامة ج', value: 22, display: '22' },
          { label: 'العلامة د', value: 10, display: '10' },
        ], takeaway: 'العلامة «د» تستهلك 18% من رأس المال العامل وتساهم بـ 9% فقط من النمو.',
        source: 'المصدر: تحليل مساهمة النمو حسب العلامة، 2025' },
      { kind: 'recs', section: 'القرارات المطلوبة', title: 'ثلاثة قرارات مطلوبة من المجلس هذا الربع.',
        recs: [
          { title: 'ضخ 60% من رأس المال الجديد في العلامتين «أ» و«ب»', detail: 'توسع 12 فرعًا في المدن الأسرع نموًا.', impact: '+8% إيرادات', effort: 'متوسط' },
          { title: 'مراجعة استراتيجية للعلامة «د»', detail: 'إعادة تموضع أو بيع خلال 6 أشهر.', impact: '+1.2 نقطة هامش', effort: 'مرتفع' },
          { title: 'مركز توزيع مشترك في السوق الثانية', detail: 'يخفض تكلفة الشحن لكل طلب.', impact: '+0.8 نقطة هامش', effort: 'متوسط' },
        ], source: 'التقديرات من النموذج المالي للمجموعة' },
      { kind: 'close', title: 'تحتاج موجزًا مثل هذا لإدارتك؟', sub: 'أحوّل أرقام شركتك إلى صفحة واحدة يقرر منها المجلس.' },
    ],
    en: [
      { kind: 'cover', title: 'Where we stand today, and where next year’s capital should go', sub: 'Executive brief for the board of a multi-brand retail group', meta: 'FY 2025 · 4 brands · 3 markets' },
      { kind: 'answer', section: 'The answer', title: 'Growth is healthy but comes from two brands only; the decision is where to invest next.',
        points: [
          { big: '+14%', text: 'annual revenue growth, 5 points ahead of the market.' },
          { big: '22%', text: 'market share in core segments, number one in the market.' },
          { big: '71%', text: 'of growth came from two brands; the other two are almost flat.' },
        ], source: 'Source: consolidated financials, 2025 market-share research' },
      { kind: 'kpis', section: 'Performance', title: 'Above target on 3 of 4 KPIs; margin is the one to watch.',
        kpis: [
          { label: 'Revenue growth', value: '+14%', delta: 'Target +10%', good: true },
          { label: 'Customer retention', value: '92%', delta: 'Target 88%', good: true },
          { label: 'Net Promoter Score', value: '65', delta: 'Target 55', good: true },
          { label: 'Operating margin', value: '11.8%', delta: 'Target 13%', good: false },
        ], takeaway: 'Margin fell because of shipping and rent costs in the second market, not because of discounting.',
        source: 'Source: group monthly performance dashboard' },
      { kind: 'bars', section: 'Sources of growth', title: 'Brands A and B delivered 71% of growth; brand D needs a decision.',
        unit: 'contribution to growth (SAR M)', bars: [
          { label: 'Brand A', value: 48, display: '48', hi: true },
          { label: 'Brand B', value: 31, display: '31', hi: true },
          { label: 'Brand C', value: 22, display: '22' },
          { label: 'Brand D', value: 10, display: '10' },
        ], takeaway: 'Brand D uses 18% of working capital and contributes only 9% of growth.',
        source: 'Source: growth contribution by brand, 2025' },
      { kind: 'recs', section: 'Decisions needed', title: 'Three decisions are needed from the board this quarter.',
        recs: [
          { title: 'Put 60% of new capital into brands A and B', detail: '12 new stores in the fastest-growing cities.', impact: '+8% revenue', effort: 'Medium' },
          { title: 'Strategic review of brand D', detail: 'Reposition or sell within 6 months.', impact: '+1.2 pts margin', effort: 'High' },
          { title: 'Shared distribution centre in the second market', detail: 'Cuts shipping cost per order.', impact: '+0.8 pts margin', effort: 'Medium' },
        ], source: 'Estimates from the group financial model' },
      { kind: 'close', title: 'Need a brief like this for your leadership?', sub: 'I turn your company’s numbers into one page the board can decide from.' },
    ],
  },
};
