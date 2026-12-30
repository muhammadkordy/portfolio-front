import { Insight } from './insight.model';

export const pulse202612: Insight = {
  slug: 'saudi-market-pulse-december-2026',
  date: '2026-12-30',
  dateAr: '30 ديسمبر 2026', dateEn: '30 December 2026',
  titleAr: 'نبض السوق السعودي، ديسمبر 2026: المستهلك ينفق بهدوء، والتكلفة ترتفع أسرع من السعر',
  titleEn: 'Saudi Market Pulse, December 2026: consumers spend steadily, and costs rise faster than prices',
  summaryAr: 'التضخم عند 1.7% فقط، لكن أسعار الجملة ارتفعت 5.9%. الفرق بين الرقمين هو ما يدفعه التاجر من هامش ربحه. وفي المقابل، الإنفاق بالبطاقات ثابت قرب 59 مليار ريال في أربعة أسابيع، ونمو القطاع الخاص غير النفطي تباطأ لكنه ما زال في منطقة التوسع.',
  summaryEn: 'Inflation is only 1.7%, but wholesale prices rose 5.9%. The gap between the two is what merchants pay out of their margin. Meanwhile, card spending holds near SAR 59 billion over four weeks, and non-oil private-sector growth slowed but is still expanding.',
  readMin: 4,
  numbers: [
    { value: '1.7%', labelAr: 'التضخم السنوي لأسعار المستهلك', labelEn: 'Annual consumer inflation', periodAr: 'نوفمبر 2026 مقارنة بنوفمبر 2025', periodEn: 'November 2026 vs November 2025', source: 'GASTAT' },
    { value: '5.9%', labelAr: 'التغير السنوي في أسعار الجملة', labelEn: 'Annual change in wholesale prices', periodAr: 'نوفمبر 2026 مقارنة بنوفمبر 2025', periodEn: 'November 2026 vs November 2025', source: 'GASTAT' },
    { value: '52.3', labelAr: 'مؤشر مديري المشتريات للقطاع غير النفطي (فوق 50 يعني نموًا)', labelEn: 'Non-oil PMI (above 50 means growth)', periodAr: 'نوفمبر 2026، نزولًا من 54.0 في أكتوبر 2026', periodEn: 'November 2026, down from 54.0 in October 2026', source: 'Riyad Bank / S&P Global' },
    { value: '59.0', labelAr: 'مليار ريال إنفاق عبر نقاط البيع', labelEn: 'SAR billion spent at points of sale', periodAr: '4 أسابيع من 15 نوفمبر إلى 12 ديسمبر 2026', periodEn: '4 weeks, 15 November to 12 December 2026', source: 'SAMA' },
  ],
  sections: [
    {
      hAr: 'الأسعار: هادئة للمستهلك، ثقيلة على التاجر',
      hEn: 'Prices: calm for consumers, heavy for merchants',
      pAr: [
        'سجل التضخم في المملكة 1.7% في نوفمبر 2026 مقارنة بنوفمبر 2025، وهو نفس مستوى أكتوبر، وارتفع على أساس شهري 0.1% فقط. السكن والمرافق كانا أكبر مساهم، بارتفاع 3.4%، والإيجارات الفعلية للمساكن ارتفعت 3.3%.',
        'الرقم الأهم لصاحب المشروع ليس التضخم، بل أسعار الجملة: ارتفعت 5.9% سنويًا و0.7% في شهر واحد. يعني أن ما يشتريه التاجر يرتفع بسرعة أكبر بكثير مما يستطيع أن يرفع به سعره للمستهلك. الفرق، قرابة 4 نقاط مئوية، يخرج من هامش الربح.',
      ],
      pEn: [
        'Consumer inflation in the Kingdom was 1.7% in November 2026 versus November 2025, the same as October, and only 0.1% month on month. Housing and utilities were the biggest contributor, up 3.4%, with actual rents up 3.3%.',
        'The number that matters most to a business owner is not inflation but wholesale prices: up 5.9% a year and 0.7% in a single month. What merchants buy is rising much faster than what they can charge consumers. The gap, close to 4 percentage points, comes out of the margin.',
      ],
    },
    {
      hAr: 'الإنفاق: ثابت، والعميل يدفع مبالغ صغيرة ومتكررة',
      hEn: 'Spending: steady, in small and frequent payments',
      pAr: [
        'بحسب البيانات الأسبوعية للبنك المركزي السعودي، بلغ الإنفاق عبر نقاط البيع نحو 59.0 مليار ريال في الأسابيع الأربعة من 15 نوفمبر إلى 12 ديسمبر 2026، عبر نحو 1.02 مليار عملية. أي بمتوسط يقارب 14.7 مليار ريال في الأسبوع.',
        'بقسمة القيمة على عدد العمليات، يكون متوسط العملية الواحدة قرابة 58 ريالًا. السوق يتحرك بمشتريات يومية صغيرة ومتكررة أكثر من المشتريات الكبيرة، وهذا يرجّح المشاريع التي تعتمد على تكرار الزيارة: المطاعم والمقاهي والتجزئة اليومية.',
      ],
      pEn: [
        'According to SAMA’s weekly data, point-of-sale spending reached about SAR 59.0 billion in the four weeks from 15 November to 12 December 2026, across about 1.02 billion transactions, an average of roughly SAR 14.7 billion a week.',
        'Dividing value by transactions gives an average ticket of roughly SAR 58. The market runs on small, frequent everyday purchases more than big ones, which favours businesses built on repeat visits: restaurants, cafés and everyday retail.',
      ],
    },
    {
      hAr: 'القطاع الخاص: النمو تباطأ لكن الثقة ارتفعت',
      hEn: 'The private sector: growth slowed, confidence rose',
      pAr: [
        'نزل مؤشر مديري المشتريات للقطاع غير النفطي إلى 52.3 في نوفمبر 2026 من 54.0 في أكتوبر، وهو أضعف مستوى منذ أبريل، لكنه الشهر الثامن على التوالي فوق 50. طلبات التصدير تراجعت للشهر التاسع على التوالي بسبب اضطراب سلاسل الإمداد وارتفاع تكاليف الشحن.',
        'في المقابل، الطلب المحلي وإطلاق المنتجات الجديدة والتحول إلى الموردين المحليين عوّضت جزءًا من ضعف التصدير. ونسبة الشركات التي تتوقع نمو إنتاجها خلال السنة القادمة ارتفعت إلى 23% من 10% في أكتوبر.',
      ],
      pEn: [
        'The non-oil PMI fell to 52.3 in November 2026 from 54.0 in October, its weakest since April, but the eighth month in a row above 50. Export orders fell for a ninth straight month on supply-chain disruption and higher freight costs.',
        'On the other side, domestic demand, new product launches and a shift to local suppliers made up part of the export weakness. The share of firms expecting higher output over the coming year rose to 23% from 10% in October.',
      ],
    },
  ],
  actionsAr: [
    'راجع هامش ربحك الآن: إذا كانت تكلفة بضاعتك ترتفع أسرع من سعر بيعك، فالمشكلة ستظهر في الأرباح قبل المبيعات.',
    'إذا كنت تدرس مشروعًا جديدًا، احسب تكلفة الإيجار والتجهيز بأسعار اليوم، لا بأسعار السنة الماضية.',
    'المورد المحلي أصبح ميزة: التوريد من داخل المملكة يقلل أثر تكاليف الشحن والتأخير.',
    'المشاريع القائمة على تكرار الشراء اليومي ما زالت تجد طلبًا ثابتًا، بشرط أن يكون السعر مدروسًا.',
  ],
  actionsEn: [
    'Check your margin now: if your cost of goods is rising faster than your selling price, it will show in profit before it shows in sales.',
    'If you are studying a new project, price rent and fit-out at today’s rates, not last year’s.',
    'Local suppliers are now an advantage: sourcing inside the Kingdom cuts the impact of freight costs and delays.',
    'Businesses built on frequent everyday purchases still see steady demand, as long as the price is right.',
  ],
  sources: [
    { name: 'GASTAT, Consumer Price Index, November 2026', url: 'https://www.stats.gov.sa/documents/20117/2435267/CPI-Nov+2026-EN.pdf/8feb20a8-8b73-53c7-06a1-68327179a589?t=1797140243990' },
    { name: 'GASTAT news: inflation 1.7% and wholesale prices 5.9%, November 2026', url: 'https://stats.gov.sa/en/News' },
    { name: 'SAMA, Weekly Points of Sale Transactions, week ending 12 December 2026', url: 'https://www.sama.gov.sa/ar-sa/Statistics/Indices/POS/Weekly_Points_of_Sale_Transactions_Report_12th-Dec-2026.pdf' },
    { name: 'The National: Riyad Bank Saudi PMI, November 2026', url: 'https://thenationalnews.com/business/2026/12/03/saudi-non-oil-growth-slows-to-weakest-since-april-as-export-demand-weakens' },
    { name: 'Arab News: inflation by category, November 2026', url: 'https://www.arabnews.pk/business/saudi-inflation-holds-at-17-in-november-as-housing-costs-rise-gastat-3010018' },
  ],
};
