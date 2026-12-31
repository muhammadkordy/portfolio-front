/**
 * Data for /pulse ("نبض الأسواق العربية"). One block per country.
 *
 * Rules for whoever updates this file (the monthly scheduled task does it):
 * - Numbers, labels, periods and source names are in plain Modern Standard Arabic.
 * - Only `headline`, `lead`, `askLabel` and each metric's `meaning` are written in the
 *   country's own dialect (Saudi, Egyptian, Qatari, Yemeni).
 * - Every number needs its period and a link to where it was published. No source, no number.
 * - Never write the em dash character.
 */

export interface PulseMetric {
  id: string;
  value: string;            // shown as is, e.g. "14.3%"
  unit?: string;            // small text after the value, e.g. "ريال للدولار"
  label: string;            // MSA
  period: string;           // MSA, e.g. "نوفمبر 2026 مقارنة بنوفمبر 2025"
  change?: string;          // MSA, e.g. "من 12.7% في أكتوبر 2026"
  trend?: 'up' | 'down' | 'flat';
  good?: boolean;           // is the direction good for a business owner? colours the arrow
  meaning: string;          // dialect
  source: { name: string; url: string };
}

export interface PulseCountry {
  code: 'sa' | 'eg' | 'qa' | 'ye';
  name: string;             // MSA country name
  hello: string;            // dialect greeting on the tab
  askLabel: string;         // dialect, shown above each meaning line
  headline: string;         // dialect
  lead: string;             // dialect
  note?: string;            // MSA, a data caveat if any
  metrics: PulseMetric[];
}

export interface PulseCompareRow { code: PulseCountry['code']; value: number | null; label: string; }

export const PULSE_UPDATED = { iso: '2026-12-31', ar: '31 ديسمبر 2026', en: '31 December 2026' };

export const PULSE_COUNTRIES: PulseCountry[] = [
  {
    code: 'sa', name: 'السعودية', hello: 'وش الوضع؟', askLabel: 'وش يعني لك؟',
    headline: 'الطلب ماشي، بس تكلفة البضاعة قاعدة ترتفع أسرع من سعر البيع',
    lead: 'الناس تصرف بهدوء، والقطاع الخاص لسه ينمو. اللي يبي يربح هالفترة لازم يراقب هامشه قبل لا يراقب مبيعاته.',
    metrics: [
      { id: 'sa-cpi', value: '1.7%', label: 'التضخم السنوي لأسعار المستهلك', period: 'نوفمبر 2026 مقارنة بنوفمبر 2025', trend: 'flat', good: true,
        meaning: 'الأسعار على الزبون شبه ثابتة، يعني ما فيه مجال كبير ترفع سعرك.',
        source: { name: 'الهيئة العامة للإحصاء', url: 'https://www.stats.gov.sa/documents/20117/2435267/CPI-Nov+2026-EN.pdf/8feb20a8-8b73-53c7-06a1-68327179a589?t=1797140243990' } },
      { id: 'sa-wpi', value: '5.9%', label: 'التغير السنوي في أسعار الجملة', period: 'نوفمبر 2026 مقارنة بنوفمبر 2025', trend: 'up', good: false,
        meaning: 'البضاعة صارت أغلى عليك بكثير من زيادة سعر البيع، فانتبه لهامش ربحك.',
        source: { name: 'الهيئة العامة للإحصاء', url: 'https://stats.gov.sa/en/News' } },
      { id: 'sa-pmi', value: '52.3', label: 'مؤشر مديري المشتريات للقطاع غير النفطي (فوق 50 يعني نموًا)', period: 'نوفمبر 2026', change: 'من 54.0 في أكتوبر 2026', trend: 'down', good: false,
        meaning: 'الشركات لسه تنمو، بس النمو هدّى عن الشهر اللي قبله.',
        source: { name: 'بنك الرياض و S&P Global', url: 'https://thenationalnews.com/business/2026/12/03/saudi-non-oil-growth-slows-to-weakest-since-april-as-export-demand-weakens' } },
      { id: 'sa-pos', value: '59.0', unit: 'مليار ريال', label: 'الإنفاق عبر نقاط البيع', period: '4 أسابيع من 15 نوفمبر إلى 12 ديسمبر 2026', trend: 'flat', good: true,
        meaning: 'الناس تشتري كثير بمبالغ صغيرة، فالمشاريع اللي تعيش على الزيارات المتكررة مثل الكوفيهات والبقالات مستفيدة.',
        source: { name: 'البنك المركزي السعودي (ساما)', url: 'https://www.sama.gov.sa/ar-sa/Statistics/Indices/POS/Weekly_Points_of_Sale_Transactions_Report_12th-Dec-2026.pdf' } },
    ],
  },
  {
    code: 'eg', name: 'مصر', hello: 'إيه الأخبار؟', askLabel: 'يعني إيه؟',
    headline: 'الأسعار رجعت تجري تاني، والشركات بتشتغل أقل',
    lead: 'التضخم طلع بعد 3 شهور كان بيهدى فيهم، والأكل هو اللي شده. والبنك المركزي ساب الفايدة زي ما هي عند 20%.',
    metrics: [
      { id: 'eg-cpi', value: '14.3%', label: 'التضخم السنوي في المدن', period: 'نوفمبر 2026 مقارنة بنوفمبر 2025', change: 'من 12.7% في أكتوبر 2026', trend: 'up', good: false,
        meaning: 'الأسعار رجعت تزيد بعد ما كانت بتهدى، فاحسب تكلفتك كل شهر مش كل سنة.',
        source: { name: 'الجهاز المركزي للتعبئة العامة والإحصاء، عبر بنكي جيت', url: 'https://www.bankygate.com/en/203894' } },
      { id: 'eg-food', value: '12.6%', label: 'التضخم السنوي للطعام والمشروبات في المدن', period: 'نوفمبر 2026 مقارنة بنوفمبر 2025', change: 'من 7.1% في أكتوبر 2026', trend: 'up', good: false,
        meaning: 'لو مشروعك أكل أو مطاعم، الخامات هي أول حاجة تراقبها الشهور الجاية.',
        source: { name: 'الجهاز المركزي للتعبئة العامة والإحصاء، عبر EnterpriseAM', url: 'https://enterpriseam.com/egypt/2026/12/13/inflation-roars-back-to-14-3-in-november-before-fuel-hikes-even-hit/' } },
      { id: 'eg-pmi', value: '46.4', label: 'مؤشر مديري المشتريات للقطاع الخاص غير النفطي (تحت 50 يعني انكماشًا)', period: 'نوفمبر 2026', change: 'من 47.2 في أكتوبر 2026', trend: 'down', good: false,
        meaning: 'الشركات بتبيع أقل من الشهر اللي فات، والطلبات الجديدة بتقل.',
        source: { name: 'S&P Global، عبر زاوية', url: 'https://www.zawya.com/en/economy/egypts-non-oil-downturn-deepens-as-costs-hit-eight-year-high-pmi-shows-2732494' } },
      { id: 'eg-rate', value: '20%', label: 'سعر عائد الإيداع لليلة واحدة في البنك المركزي', period: 'قرار 17 ديسمبر 2026', change: 'ثابت بعد رفعه 1% في 29 أكتوبر 2026', trend: 'flat', good: false,
        meaning: 'القرض لسه غالي. لو هتبدأ، الأحسن تبدأ صغير وبفلوسك.',
        source: { name: 'البنك المركزي المصري، عبر الأهرام أونلاين', url: 'https://english.ahram.org.eg/News/586140.aspx' } },
    ],
  },
  {
    code: 'qa', name: 'قطر', hello: 'شلون السوق؟', askLabel: 'شنو يعني لك؟',
    headline: 'الغلا خف شوي، بس الشركات لين الحين تحس بالضغط',
    lead: 'الأسعار نزلت هالشهر، والقطاع الخاص غير الطاقة لين الحين ينكمش. والمصرف المركزي رفع الفايدة ربع نقطة.',
    note: 'بدأ المجلس الوطني للتخطيط منهجية جديدة لمؤشر الأسعار من يوليو 2026، لذلك لا تُقارن أرقامه بما قبل هذا التاريخ مباشرة.',
    metrics: [
      { id: 'qa-cpi', value: '2.67%', label: 'التضخم السنوي لأسعار المستهلك', period: 'نوفمبر 2026 مقارنة بنوفمبر 2025', change: 'من 3.33% في أكتوبر 2026', trend: 'down', good: true,
        meaning: 'الغلا خف عن الشهر اللي طاف، وهالشي زين للي يصرف.',
        source: { name: 'المجلس الوطني للتخطيط، عبر مباشر', url: 'https://www.mubasher.info/news/21593991/' } },
      { id: 'qa-mom', value: '-0.40%', label: 'التغير الشهري في أسعار المستهلك', period: 'نوفمبر 2026 مقارنة بأكتوبر 2026', trend: 'down', good: true,
        meaning: 'الأسعار نزلت أو ثبتت في 9 فئات من 13، يعني الزبون صار أحرص على الفلوس.',
        source: { name: 'المجلس الوطني للتخطيط، عبر وكالة الأنباء القطرية', url: 'https://qna.org.qa/en/News-Area/News/2026-12/21/consumer-price-index-falls-040-in-november' } },
      { id: 'qa-pmi', value: '46.8', label: 'مؤشر مديري المشتريات للقطاع الخاص غير الطاقة (تحت 50 يعني انكماشًا)', period: 'نوفمبر 2026', change: 'من 46.3 في أكتوبر 2026، والشهر التاسع تحت 50', trend: 'up', good: false,
        meaning: 'السوق لين الحين ينكمش، بس الشركات أكثر تفاؤل بسنة 2027 من أي وقت من يونيو.',
        source: { name: 'S&P Global', url: 'https://www.pmi.spglobal.com/Public/Home/PressRelease/d99ede1c34294a079c227f30c9b424f9' } },
      { id: 'qa-rate', value: '4.35%', label: 'سعر فائدة الإيداع لدى مصرف قطر المركزي', period: 'من 10 ديسمبر 2026', change: 'ارتفع 0.25%', trend: 'up', good: false,
        meaning: 'التمويل صار أغلى شوي، فاحسب قسط القرض قبل لا توقّع.',
        source: { name: 'مصرف قطر المركزي، عبر قطر تريبيون', url: 'https://www.qatar-tribune.com/article/269011/business/qatar-raises-key-interest-rates-by-25-basis-points-following-fed-hike' } },
    ],
  },
  {
    code: 'ye', name: 'اليمن', hello: 'كيف السوق؟', askLabel: 'إيش يعني؟',
    headline: 'ريال واحد وسعرين، والتاجر لازم يحسب كل سوق لحاله',
    lead: 'الدولار في عدن ثابت تقريبًا من أشهر، وفي صنعاء ثابت بقرار. والفرق بين السوقين قرابة 3 أضعاف.',
    note: 'لا يوجد في اليمن رقم رسمي شهري موحد للتضخم أو لنشاط الشركات. أسعار الصرف اليومية غير رسمية، ويجمعها مشروع ACAPS من مصادر السوق.',
    metrics: [
      { id: 'ye-aden', value: '1,597', unit: 'ريال للدولار', label: 'سعر الصرف في عدن (الطبعة الجديدة)', period: '9 نوفمبر 2026', trend: 'flat', good: true,
        meaning: 'السعر ثابت تقريبًا، وهذا يخلي التاجر يحسب تكلفة بضاعته وهو مرتاح شوية.',
        source: { name: 'ACAPS، متتبع سعر الصرف اليومي', url: 'https://yemen.yeti.acaps.org/xr-commodities/' } },
      { id: 'ye-sanaa', value: '533', unit: 'ريال للدولار', label: 'سعر الصرف في صنعاء (الطبعة القديمة)', period: '9 نوفمبر 2026', trend: 'flat', good: true,
        meaning: 'السعر هنا ثابت بقرار، فلا تخلط بين حساب صنعاء وحساب عدن في نفس الخطة.',
        source: { name: 'ACAPS، متتبع سعر الصرف اليومي', url: 'https://yemen.yeti.acaps.org/xr-commodities/' } },
      { id: 'ye-cby', value: '1,560.95', unit: 'ريال للدولار', label: 'متوسط سعر الصرف الشهري في عدن حسب البنك المركزي', period: 'يونيو 2026', change: 'من 1,562.49 في مايو 2026', trend: 'flat', good: true,
        meaning: 'الرقم الرسمي قريب من سعر السوق، يعني ما فيه فجوة كبيرة في عدن ذلحين.',
        source: { name: 'البنك المركزي اليمني، عدن', url: 'https://english.cby-ye.com/files/6ab393186466e.pdf' } },
      { id: 'ye-food', value: '178,482', unit: 'طن', label: 'واردات الغذاء في الشهر', period: 'من 1 أكتوبر إلى 1 نوفمبر 2026', trend: 'flat', good: true,
        meaning: 'الأكل لسه يدخل البلاد بكميات كبيرة، يعني البضاعة موجودة، والمنافسة على السعر.',
        source: { name: 'ACAPS', url: 'https://yemen.yeti.acaps.org/xr-commodities/' } },
    ],
  },
];

/** Quick comparison rows (MSA). null = no recent official number. */
export const PULSE_COMPARE: { title: string; note: string; threshold?: number; rows: PulseCompareRow[] }[] = [
  { title: 'التضخم السنوي لأسعار المستهلك', note: 'نوفمبر 2026 مقارنة بنوفمبر 2025. لمصر: المدن.', rows: [
    { code: 'sa', value: 1.7, label: '1.7%' }, { code: 'eg', value: 14.3, label: '14.3%' },
    { code: 'qa', value: 2.67, label: '2.67%' }, { code: 'ye', value: null, label: 'لا يوجد رقم رسمي شهري' } ] },
  { title: 'مؤشر مديري المشتريات', note: 'نوفمبر 2026. الخط عند 50: فوقه نمو، وتحته انكماش.', threshold: 50, rows: [
    { code: 'sa', value: 52.3, label: '52.3' }, { code: 'eg', value: 46.4, label: '46.4' },
    { code: 'qa', value: 46.8, label: '46.8' }, { code: 'ye', value: null, label: 'لا يُنشر' } ] },
];
