/**
 * One source for every service: the home page tabs, the 30-second check and the
 * service pages (/services/:slug) all read from here, so wording stays in sync.
 */
export interface ServiceFaq { qAr: string; aAr: string; qEn: string; aEn: string; }

export interface ServiceInfo {
  key: string;
  slug: string;
  ar: string; en: string;
  qAr: string; qEn: string;
  h1Ar: string; h1En: string;
  metaAr: string; metaEn: string;
  introAr: string; introEn: string;
  forAr: string[]; forEn: string[];
  getAr: string[]; getEn: string[];
  stepsAr: string[]; stepsEn: string[];
  weeksAr: string; weeksEn: string;
  faq: ServiceFaq[];
  sample?: string; sampleAr?: string; sampleEn?: string;
}

const COMMON_FAQ: ServiceFaq[] = [
  {
    qAr: 'كيف أدفع، وهل يمكن الدفع داخل السعودية؟',
    aAr: 'نعم. يمكنك الدفع بتحويل محلي داخل المملكة إلى حساب سعودي نرسل لك بياناته، أو بتحويل بنكي دولي، أو عبر إنستاباي من داخل مصر. تستلم فاتورة بكل دفعة.',
    qEn: 'How do I pay, and can I pay inside Saudi Arabia?',
    aEn: 'Yes. You can pay by local transfer inside the Kingdom to a Saudi account we send you, by international bank transfer, or by InstaPay from Egypt. You receive an invoice for every payment.',
  },
  {
    qAr: 'هل بياناتي في أمان؟',
    aAr: 'نعم. يمكن توقيع اتفاقية عدم إفشاء (NDA) قبل أن تشارك أي بيانات، ولا تُشارك بياناتك مع أي طرف ثالث.',
    qEn: 'Is my data safe?',
    aEn: 'Yes. We can sign an NDA before you share any data, and your data is never shared with a third party.',
  },
];

export const SERVICES: ServiceInfo[] = [
  {
    key: 'feasibility',
    qAr: 'هل سيربح المشروع؟ ومتى يسترد رأس ماله؟', qEn: 'Will it make money, and when will it pay back?',
    slug: 'feasibility-study-saudi-arabia',
    ar: 'دراسة جدوى', en: 'Feasibility study',
    h1Ar: 'دراسة جدوى في السعودية تعرف منها هل سيربح مشروعك قبل أن تدفع',
    h1En: 'A feasibility study in Saudi Arabia that tells you if your project will make money before you pay',
    metaAr: 'دراسة جدوى لمشروعك في السعودية والخليج: الطلب والإيرادات، رأس المال، نقطة التعادل، مدة الاسترداد، وثلاثة سيناريوهات، مع توصية صريحة. مكالمة أولى مجانية.',
    metaEn: 'A feasibility study for your project in Saudi Arabia and the Gulf: demand, revenue, capital, break-even, payback and three scenarios, with a plain recommendation. Free first call.',
    introAr: 'قبل أن تستأجر محلًا أو توقّع عقدًا، تحتاج إجابة واحدة: هل الأرقام تقول ادخل؟ أبني لك الدراسة من أرقام السوق الفعلية، لا من قوالب جاهزة، وأقول لك النتيجة كما هي حتى لو كانت «لا تدخل».',
    introEn: 'Before you rent a shop or sign a contract, you need one answer: do the numbers say go? I build the study from real market figures, not templates, and I tell you the result as it is, even when it is "don’t go".',
    forAr: ['صاحب فكرة مشروع جديد في السعودية أو الخليج', 'شركة قائمة تفكر في فرع أو منتج جديد', 'من يحتاج دراسة لتقديمها لممول أو شريك'],
    forEn: ['Founders with a new project idea in Saudi Arabia or the Gulf', 'Existing businesses planning a new branch or product', 'Anyone who needs a study for a funder or partner'],
    getAr: ['تقدير الطلب والإيرادات من أرقام السوق الفعلية', 'رأس المال والتكاليف الشهرية بالتفصيل', 'نقطة التعادل ومدة استرداد رأس المال', 'ثلاثة سيناريوهات: متحفظ ومتوقع ومتفائل', 'توصية صريحة: ادخل، أو عدّل الخطة، أو توقّف'],
    getEn: ['Demand and revenue estimates from real market figures', 'Detailed start-up capital and monthly costs', 'Break-even point and payback period', 'Three scenarios: conservative, expected and optimistic', 'A plain recommendation: go, adjust the plan, or stop'],
    stepsAr: ['مكالمة مجانية نفهم فيها الفكرة والمدينة والميزانية', 'جمع أرقام السوق والأسعار والتكاليف من مصادرها', 'بناء النموذج المالي والسيناريوهات الثلاثة', 'جلسة نراجع فيها النتيجة والتوصية معًا'],
    stepsEn: ['A free call to understand the idea, the city and the budget', 'Collecting market, price and cost figures from their sources', 'Building the financial model and the three scenarios', 'A session to go through the result and recommendation together'],
    weeksAr: 'من 3 إلى 4 أسابيع عادةً، وتتحدد بدقة في العرض المكتوب',
    weeksEn: 'Usually 3 to 4 weeks, confirmed in the written proposal',
    faq: [
      { qAr: 'هل تصلح الدراسة للتقديم لجهة تمويل؟', aAr: 'نعم. تستلم الدراسة بصيغة واضحة مع النموذج المالي، ويمكن تجهيز عرض مختصر للممول أو الشريك.', qEn: 'Can I submit the study to a funder?', aEn: 'Yes. You receive the study with the financial model, and a short deck for the funder or partner can be prepared.' },
      { qAr: 'ماذا لو قالت الدراسة إن المشروع لن يربح؟', aAr: 'هذا أفضل ما يمكن أن تعرفه قبل الدفع. أقول لك السبب، وما الذي يجب تعديله ليصبح المشروع مربحًا إن كان ذلك ممكنًا.', qEn: 'What if the study says the project won’t make money?', aEn: 'That is the best thing to learn before you pay. I tell you why, and what would need to change for it to work, if that is possible.' },
      ...COMMON_FAQ,
    ],
    sample: '/report/feasibility-study', sampleAr: 'شاهد نموذج دراسة جدوى', sampleEn: 'See a sample feasibility study',
  },
  {
    key: 'market',
    qAr: 'كم حجم السوق فعلًا؟ ومن سيشتري منك؟', qEn: 'How big is the market really, and who will buy from you?',
    slug: 'market-research-saudi-arabia',
    ar: 'بحث سوق وحجم السوق', en: 'Market research & sizing',
    h1Ar: 'بحث سوق في السعودية يجيبك: كم حجم السوق فعلًا، ومن سيشتري منك؟',
    h1En: 'Market research in Saudi Arabia that answers: how big is the market, and who will buy from you?',
    metaAr: 'بحث سوق وحجم سوق في السعودية والخليج: حجم السوق الكلي والقابل للاستهداف، شرائح العملاء، الأسعار، المدن والقنوات، من مصادر رسمية موثقة.',
    metaEn: 'Market research and sizing in Saudi Arabia and the Gulf: total and addressable market, customer segments, prices, cities and channels, from documented official sources.',
    introAr: 'الأرقام المتداولة عن «حجم السوق» غالبًا عامة ولا تخص مشروعك. أحسب لك الجزء من السوق الذي تستطيع الوصول إليه فعلًا، ومن هو العميل، وكم يدفع، وأين يوجد.',
    introEn: 'Most "market size" figures you find are general and say little about your project. I size the part of the market you can actually reach, who the customer is, what they pay and where they are.',
    forAr: ['قبل إطلاق منتج أو خدمة جديدة', 'قبل دخول السوق السعودي أو سوق خليجي جديد', 'عندما تحتاج رقمًا موثقًا لحجم السوق لمستثمر'],
    forEn: ['Before launching a new product or service', 'Before entering the Saudi market or a new Gulf market', 'When you need a documented market-size figure for an investor'],
    getAr: ['حجم السوق الكلي والقابل للاستهداف', 'شرائح العملاء وما يدفعهم للشراء', 'الأسعار السائدة وما يقبله العميل', 'المدن والقنوات الأكثر وعدًا', 'الفرص والمخاطر مرتبة حسب الأولوية'],
    getEn: ['Total and addressable market size', 'Customer segments and what makes them buy', 'Going prices and what customers will accept', 'The most promising cities and channels', 'Opportunities and risks, ranked by priority'],
    stepsAr: ['مكالمة مجانية نحدد فيها السؤال والسوق المستهدف', 'جمع البيانات من ساما والهيئة العامة للإحصاء والمصادر الرسمية', 'حساب حجم السوق وتقسيم الشرائح والتحقق من الأرقام', 'تقرير مختصر بالنتائج وجلسة لمناقشتها'],
    stepsEn: ['A free call to set the question and the target market', 'Collecting data from SAMA, GASTAT and official sources', 'Sizing the market, segmenting it and checking the figures', 'A concise report and a session to discuss it'],
    weeksAr: 'من أسبوع إلى أسبوعين عادةً، وتتحدد بدقة في العرض المكتوب',
    weeksEn: 'Usually 1 to 2 weeks, confirmed in the written proposal',
    faq: [
      { qAr: 'من أين تأتي الأرقام؟', aAr: 'من مصادر رسمية مثل البنك المركزي السعودي (ساما) والهيئة العامة للإحصاء، ومن تقارير القطاع والسوق مباشرة. كل رقم مذكور معه مصدره.', qEn: 'Where do the numbers come from?', aEn: 'From official sources such as SAMA and GASTAT, sector reports and the market itself. Every figure comes with its source.' },
      { qAr: 'هل يشمل البحث استبيانًا للعملاء؟', aAr: 'يمكن إضافته حسب الحاجة. نقرر ذلك في المكالمة الأولى بناءً على السؤال الذي تريد إجابته.', qEn: 'Does it include a customer survey?', aEn: 'It can be added if needed. We decide in the first call, based on the question you need answered.' },
      ...COMMON_FAQ,
    ],
    sample: '/report/ksa-food-delivery-2025', sampleAr: 'شاهد تقرير السوق السعودي', sampleEn: 'See the Saudi market report',
  },
  {
    key: 'competitors',
    qAr: 'من ينافسك فعلًا؟ وأين تستطيع التفوق عليه؟', qEn: 'Who really competes with you, and where can you win?',
    slug: 'competitor-analysis',
    ar: 'تحليل المنافسين', en: 'Competitor analysis',
    h1Ar: 'تحليل منافسين يوضح لك من يأخذ عملاءك اليوم، وأين تستطيع التفوق عليه',
    h1En: 'Competitor analysis that shows who is taking your customers, and where you can win',
    metaAr: 'تحليل المنافسين في السعودية والخليج: خريطة المنافسين، مقارنة الأسعار والعروض والخدمة، نقاط القوة والضعف، والفجوات التي تستطيع أن تملأها.',
    metaEn: 'Competitor analysis in Saudi Arabia and the Gulf: a competitor map, price, offer and service comparison, strengths and weaknesses, and gaps you can fill.',
    introAr: 'عندما تتراجع مبيعاتك أو تفكر في تغيير أسعارك، السؤال ليس «من المنافسون؟» فقط، بل «لماذا يختارهم العميل؟». أجيبك عن الاثنين بمقارنة واضحة قابلة للتنفيذ.',
    introEn: 'When sales drop or you are reviewing prices, the question is not only "who are the competitors?" but "why do customers choose them?". I answer both with a clear comparison you can act on.',
    forAr: ['شركة تخسر عملاء ولا تعرف السبب بدقة', 'قبل تغيير الأسعار أو إطلاق عرض جديد', 'قبل دخول سوق فيه لاعبون كبار'],
    forEn: ['Businesses losing customers without knowing exactly why', 'Before changing prices or launching a new offer', 'Before entering a market with big players'],
    getAr: ['خريطة المنافسين المباشرين وغير المباشرين', 'مقارنة الأسعار والعروض والخدمة', 'نقاط القوة والضعف لكل منافس', 'فجوات في السوق تستطيع أن تملأها'],
    getEn: ['A map of direct and indirect competitors', 'Price, offer and service comparison', 'Strengths and weaknesses of each competitor', 'Gaps in the market you can fill'],
    stepsAr: ['مكالمة مجانية نحدد فيها المنافسين والسؤال', 'جمع الأسعار والعروض والحضور الرقمي لكل منافس', 'مقارنة منظمة وتحديد الفجوات', 'توصيات عملية وجلسة لمناقشتها'],
    stepsEn: ['A free call to set the competitors and the question', 'Collecting prices, offers and digital presence for each competitor', 'A structured comparison and the gaps', 'Practical recommendations and a session to discuss them'],
    weeksAr: 'من أسبوع إلى 10 أيام عادةً، وتتحدد بدقة في العرض المكتوب',
    weeksEn: 'Usually 7 to 10 days, confirmed in the written proposal',
    faq: [
      { qAr: 'كم منافسًا يشمل التحليل؟', aAr: 'عادةً من 5 إلى 10 منافسين مباشرين وغير مباشرين، ويتحدد العدد حسب السوق وحجم المشروع.', qEn: 'How many competitors are covered?', aEn: 'Usually 5 to 10 direct and indirect competitors, depending on the market and the project.' },
      ...COMMON_FAQ,
    ],
    sample: '/report/competitive-intelligence', sampleAr: 'شاهد نموذج تحليل منافسين', sampleEn: 'See a sample competitor analysis',
  },
  {
    key: 'gtm',
    qAr: 'من أين أبدأ؟ وبأي قناة؟ وبكم؟', qEn: 'Where do I start, through which channel, and with what budget?',
    slug: 'go-to-market-plan',
    ar: 'خطة دخول السوق والتسويق', en: 'Go-to-market & marketing plan',
    h1Ar: 'خطة دخول السوق: من أين تبدأ، وبأي قناة، وبكم',
    h1En: 'A go-to-market plan: where to start, through which channel, and with what budget',
    metaAr: 'خطة دخول السوق والتسويق في السعودية والخليج: اختيار المدن والشرائح، القنوات وتوزيع الميزانية، الرسائل التسويقية، وخطة تنفيذ بأهداف قابلة للقياس.',
    metaEn: 'A go-to-market and marketing plan for Saudi Arabia and the Gulf: cities and segments, channels and budget split, messages, and a phased plan with measurable targets.',
    introAr: 'أغلب ميزانيات الإطلاق تضيع لأنها تُوزَّع على كل شيء في وقت واحد. أحدد لك أين تبدأ، ومن هو عميلك الأول، وكيف توزع الميزانية حتى تعرف ما الذي يعمل.',
    introEn: 'Most launch budgets are wasted because they are spread across everything at once. I set where you start, who your first customer is and how to split the budget so you know what works.',
    forAr: ['عند إطلاق منتج أو علامة تجارية جديدة', 'عند التوسع إلى مدينة أو دولة جديدة', 'عندما تصرف على التسويق ولا ترى نتيجة واضحة'],
    forEn: ['When launching a new product or brand', 'When expanding to a new city or country', 'When marketing spend shows no clear result'],
    getAr: ['اختيار المدن والشرائح التي تبدأ بها', 'القنوات المناسبة وتوزيع الميزانية عليها', 'الرسائل التسويقية لكل شريحة', 'خطة تنفيذ مرحلية بأهداف قابلة للقياس'],
    getEn: ['Which cities and segments to start with', 'The right channels and how to split the budget', 'Marketing messages for each segment', 'A phased plan with measurable targets'],
    stepsAr: ['مكالمة مجانية نفهم فيها المنتج والهدف والميزانية', 'تحليل السوق والعملاء والقنوات', 'بناء الخطة المرحلية والأهداف', 'جلسة تسليم مع فريقك'],
    stepsEn: ['A free call to understand the product, the goal and the budget', 'Analysing the market, customers and channels', 'Building the phased plan and targets', 'A handover session with your team'],
    weeksAr: 'من أسبوعين إلى 3 أسابيع عادةً، وتتحدد بدقة في العرض المكتوب',
    weeksEn: 'Usually 2 to 3 weeks, confirmed in the written proposal',
    faq: [
      { qAr: 'هل تنفذ الحملات بنفسك؟', aAr: 'لا. أبني الخطة والأهداف ومؤشرات المتابعة، وفريقك أو وكالتك ينفذان، وأستطيع متابعة النتائج معكم.', qEn: 'Do you run the campaigns yourself?', aEn: 'No. I build the plan, targets and tracking; your team or agency runs it, and I can follow the results with you.' },
      ...COMMON_FAQ,
    ],
    sample: '/report/go-to-market', sampleAr: 'شاهد نموذج خطة دخول سوق', sampleEn: 'See a sample go-to-market plan',
  },
  {
    key: 'bi',
    qAr: 'كيف أعرف أداء شركتي بنظرة واحدة؟', qEn: 'How do I see how my business is doing at a glance?',
    slug: 'power-bi-dashboards',
    ar: 'لوحات Power BI', en: 'Power BI dashboards',
    h1Ar: 'لوحة Power BI ترى منها أداء شركتك بنظرة واحدة',
    h1En: 'A Power BI dashboard that shows how your business is doing at a glance',
    metaAr: 'تصميم لوحات Power BI للشركات في السعودية والخليج: المبيعات والهوامش والخصومات في مكان واحد، مقارنة بالأهداف والفترات السابقة، وتدريب فريقك.',
    metaEn: 'Power BI dashboards for businesses in Saudi Arabia and the Gulf: sales, margins and discounts in one place, compared with targets and past periods, plus team training.',
    introAr: 'عندما تتوزع أرقامك بين ملفات Excel وأنظمة مختلفة، تتأخر القرارات. أربط بياناتك في لوحة واحدة تعرض لك ما يهم: أين تكسب، وأين تخسر، ومقارنة بالأهداف.',
    introEn: 'When your numbers sit across Excel files and different systems, decisions slow down. I connect your data into one dashboard that shows what matters: where you win, where you lose, against targets.',
    forAr: ['شركة أرقامها متفرقة بين ملفات Excel', 'إدارة تريد متابعة الفروع أو المنتجات أسبوعيًا', 'فريق يقضي وقتًا طويلًا في إعداد التقارير يدويًا'],
    forEn: ['Businesses with numbers spread across Excel files', 'Management that wants to track branches or products weekly', 'Teams spending too long on manual reports'],
    getAr: ['لوحة مؤشرات مربوطة ببياناتك', 'المبيعات والهوامش والخصومات في مكان واحد', 'مقارنة بالشهر والسنة السابقة وبالأهداف', 'تدريب فريقك على استخدامها'],
    getEn: ['A KPI dashboard connected to your data', 'Sales, margins and discounts in one place', 'Comparisons with last month, last year and targets', 'Training for your team'],
    stepsAr: ['مكالمة مجانية نحدد فيها الأسئلة التي يجب أن تجيبها اللوحة', 'مراجعة بياناتك وتنظيفها وكشف أخطائها', 'بناء اللوحة والمؤشرات', 'تسليم وتدريب فريقك'],
    stepsEn: ['A free call to set the questions the dashboard must answer', 'Reviewing and cleaning your data, and flagging its errors', 'Building the dashboard and KPIs', 'Handover and team training'],
    weeksAr: 'من أسبوعين إلى 4 أسابيع عادةً حسب حالة البيانات، وتتحدد بدقة في العرض المكتوب',
    weeksEn: 'Usually 2 to 4 weeks depending on the data, confirmed in the written proposal',
    faq: [
      { qAr: 'هل تحتاج بياناتي أن تكون منظمة؟', aAr: 'لا. جزء من العمل هو مراجعة البيانات وتنظيفها، وأرسل لك قائمة بكل مشكلة أجدها فيها.', qEn: 'Does my data need to be clean?', aEn: 'No. Reviewing and cleaning the data is part of the work, and you get a list of every problem I find.' },
      ...COMMON_FAQ,
    ],
    sample: '/dashboard/commercial', sampleAr: 'جرّب لوحة تجريبية', sampleEn: 'Try a sample dashboard',
  },
  {
    key: 'plan',
    qAr: 'كم أحتاج؟ وما الأرقام التي سأُحاسَب عليها؟', qEn: 'How much do I need, and which numbers will I be held to?',
    slug: 'business-plan-and-budget',
    ar: 'خطة عمل وميزانية تجارية', en: 'Business plan & commercial budget',
    h1Ar: 'خطة عمل وميزانية تجارية: كم تحتاج، وما الأرقام التي ستُحاسَب عليها',
    h1En: 'A business plan and commercial budget: how much you need, and which numbers you will be held to',
    metaAr: 'خطة عمل وميزانية تجارية للشركات في السعودية والخليج: نموذج مالي قابل للتعديل، أهداف مبيعات شهرية، مؤشرات أداء، وعرض جاهز للمستثمر أو الإدارة.',
    metaEn: 'A business plan and commercial budget for companies in Saudi Arabia and the Gulf: an editable financial model, monthly sales targets, KPIs and an investor-ready deck.',
    introAr: 'المستثمر والإدارة يسألان نفس السؤال: كيف وصلت لهذا الرقم؟ أبني لك خطة وميزانية كل رقم فيها له منطق واضح تستطيع الدفاع عنه.',
    introEn: 'Investors and management ask the same question: how did you get this number? I build a plan and budget where every figure has clear logic you can defend.',
    forAr: ['من يجهز للتمويل أو لمقابلة مستثمر', 'شركة تخطط لميزانية السنة القادمة', 'إدارة تريد أهداف مبيعات واقعية لكل شهر'],
    forEn: ['Anyone preparing for funding or an investor meeting', 'Businesses planning next year’s budget', 'Management that wants realistic monthly sales targets'],
    getAr: ['نموذج مالي تفتحه وتعدّل عليه', 'ميزانية تجارية وأهداف مبيعات شهرية', 'مؤشرات الأداء التي تتابعها', 'عرض تقديمي جاهز للمستثمر أو الإدارة'],
    getEn: ['A financial model you can open and edit', 'Commercial budget and monthly sales targets', 'The KPIs to track', 'A deck ready for investors or management'],
    stepsAr: ['مكالمة مجانية نفهم فيها الهدف ومن سيقرأ الخطة', 'مراجعة أرقامك الحالية وافتراضات السوق', 'بناء النموذج المالي والميزانية والعرض', 'جلسة نراجع فيها كل رقم معًا'],
    stepsEn: ['A free call to understand the goal and who will read the plan', 'Reviewing your current numbers and market assumptions', 'Building the model, budget and deck', 'A session to go through every number together'],
    weeksAr: 'من أسبوعين إلى 3 أسابيع عادةً، وتتحدد بدقة في العرض المكتوب',
    weeksEn: 'Usually 2 to 3 weeks, confirmed in the written proposal',
    faq: [...COMMON_FAQ],
  },
];

export function serviceBySlug(slug: string | null | undefined): ServiceInfo | undefined {
  return SERVICES.find((s) => s.slug === slug);
}
export function serviceByKey(key: string): ServiceInfo | undefined {
  return SERVICES.find((s) => s.key === key);
}
