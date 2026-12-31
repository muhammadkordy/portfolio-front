import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { LanguageService } from '../../core/language.service';
import { SITE_CONFIG } from '../../core/site-config';

interface Row { ar: string; en: string; firm: [string, string]; platform: [string, string]; indep: [string, string]; }
interface Qa { qAr: string; qEn: string; aAr: string; aEn: string; }

const SLUG = 'choose-feasibility-study-consultant-saudi-arabia';
const PUBLISHED = '2026-12-31';

/**
 * Evergreen guide written to answer the questions people ask Google and AI assistants
 * ("how do I choose a feasibility consultant in Saudi Arabia", "how much does it cost").
 * Direct answer first, then a comparison table and a checklist, so it can be quoted.
 */
@Component({
  selector: 'app-consultant-guide',
  standalone: true,
  imports: [RouterLink],
  template: `
  <article class="cg" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'">
    <div class="container cg-wrap">
      <nav class="cg-crumbs">
        <a routerLink="/">{{ lang.isArabic ? 'الرئيسية' : 'Home' }}</a><span>/</span>
        <span>{{ lang.isArabic ? 'دليل' : 'Guide' }}</span>
      </nav>
      <p class="cg-kicker">{{ lang.isArabic ? 'دليل لصاحب المشروع · 31 ديسمبر 2026' : 'A guide for business owners · 31 December 2026' }}</p>
      <h1>{{ lang.isArabic
        ? 'كيف تختار من يعمل لك دراسة الجدوى في السعودية؟'
        : 'How do you choose who prepares your feasibility study in Saudi Arabia?' }}</h1>

      <div class="cg-answer">
        <b>{{ lang.isArabic ? 'الإجابة المختصرة' : 'The short answer' }}</b>
        @if (lang.isArabic) {
          <p>أمامك ثلاثة خيارات: مكتب استشارات كبير، أو مستقل من منصة عمل حر، أو مستشار مستقل متخصص. المكتب الكبير هو الأغلى، وهو مناسب لو الجهة التي ستقدم لها الدراسة تشترط اسم مكتب معتمد. منصات العمل الحر هي الأرخص، لكن الجودة تختلف كثيرًا، وكثير من الدراسات هناك نماذج جاهزة. المستشار المستقل المتخصص يقع في المنتصف في السعر، ويعطيك غالبًا عمقًا أكبر في بيانات السوق، لأنه هو نفسه من يعمل على دراستك. في كل الحالات، اسأل عن مصدر كل رقم في الدراسة قبل أن تدفع.</p>
        } @else {
          <p>You have three options: a large consulting firm, a freelancer from a gig platform, or a specialised independent consultant. A large firm costs the most and fits when the body you submit to requires an accredited firm's name. Gig platforms cost the least, but quality varies widely and many studies there are templates. A specialised independent consultant sits in the middle on price and usually gives you deeper market data, because the same person does the work. In every case, ask where each number comes from before you pay.</p>
        }
      </div>

      <h2>{{ lang.isArabic ? 'مقارنة السعر والجودة بين الخيارات الثلاثة' : 'Price and quality across the three options' }}</h2>
      <p class="cg-note">{{ lang.isArabic ? 'المقارنة تقديرية، مبنية على طبيعة كل نوع من مقدمي الخدمة، وليست على أسعار جهة بعينها.' : 'An estimate based on how each type of provider works, not on any one company\\'s prices.' }}</p>
      <div class="cg-table" role="table">
        <div class="tr th" role="row">
          <span role="columnheader"></span>
          <span role="columnheader">{{ lang.isArabic ? 'مكتب استشارات كبير' : 'Large consulting firm' }}</span>
          <span role="columnheader">{{ lang.isArabic ? 'منصة عمل حر' : 'Gig platform freelancer' }}</span>
          <span role="columnheader" class="me">{{ lang.isArabic ? 'مستشار مستقل متخصص' : 'Specialised independent consultant' }}</span>
        </div>
        @for (r of rows; track r.en) {
          <div class="tr" role="row">
            <span role="rowheader">{{ lang.isArabic ? r.ar : r.en }}</span>
            <span role="cell">{{ lang.isArabic ? r.firm[0] : r.firm[1] }}</span>
            <span role="cell">{{ lang.isArabic ? r.platform[0] : r.platform[1] }}</span>
            <span role="cell" class="me">{{ lang.isArabic ? r.indep[0] : r.indep[1] }}</span>
          </div>
        }
      </div>

      <h2>{{ lang.isArabic ? '10 أسئلة تسألها لأي شخص قبل أن تدفع له' : '10 questions to ask anyone before you pay' }}</h2>
      <ol class="cg-check">
        @for (c of checklist; track c[1]) { <li>{{ lang.isArabic ? c[0] : c[1] }}</li> }
      </ol>

      <h2>{{ lang.isArabic ? 'علامات تقول لك: ابتعد' : 'Signs that tell you to walk away' }}</h2>
      <ul class="cg-red">
        @for (c of redFlags; track c[1]) { <li>{{ lang.isArabic ? c[0] : c[1] }}</li> }
      </ul>

      <h2>{{ lang.isArabic ? 'أين أقف أنا من هذه الخيارات؟' : 'Where do I stand among these options?' }}</h2>
      @if (lang.isArabic) {
        <p class="cg-p">أنا محمد كردي، مستشار مستقل في أبحاث السوق ودراسات الجدوى، وأعمل رئيسًا لقسم أبحاث السوق وذكاء الأعمال في جامعة مصر للعلوم والتكنولوجيا. أعمل لأصحاب المشاريع في السعودية والخليج عن بُعد من القاهرة. أبني كل دراسة من بيانات السوق الرسمية، مثل الهيئة العامة للإحصاء والبنك المركزي السعودي، وأذكر مصدر كل رقم داخل الدراسة. السعر يتحدد حسب نوع المشروع وحجمه وموعد قرارك، وأرسله لك مكتوبًا قبل أن نبدأ.</p>
      } @else {
        <p class="cg-p">I am Muhammad Kordy, an independent market research and feasibility consultant and Head of Market Research &amp; Business Intelligence at Misr University for Science and Technology. I work remotely from Cairo for business owners in Saudi Arabia and the Gulf. I build every study on official market data, such as GASTAT and SAMA, and cite the source of each number. The price depends on the project type, its size and your decision date, and I send it in writing before we start.</p>
      }
      <div class="cg-btns">
        <a class="b-gold" [href]="'https://wa.me/' + wa" target="_blank" rel="noopener">{{ lang.isArabic ? 'اسألني عن مشروعك على واتساب' : 'Ask me about your project on WhatsApp' }}</a>
        <a class="b-line" routerLink="/tools/payback-calculator">{{ lang.isArabic ? 'جرّب حاسبة استرداد رأس المال' : 'Try the payback calculator' }}</a>
      </div>

      <h2>{{ lang.isArabic ? 'أسئلة شائعة' : 'Common questions' }}</h2>
      <div class="cg-faq">
        @for (f of faq; track f.qEn) {
          <details>
            <summary>{{ lang.isArabic ? f.qAr : f.qEn }}</summary>
            <p>{{ lang.isArabic ? f.aAr : f.aEn }}</p>
          </details>
        }
      </div>
    </div>
  </article>
  `,
  styles: [`
    .cg { padding: 128px 0 90px; color: #D6E2F0; }
    .cg-wrap { max-width: 980px; }
    .cg-crumbs { display: flex; gap: 8px; font-size: .85rem; color: rgba(214,226,240,.5); margin-bottom: 24px; }
    .cg-crumbs a { color: inherit; text-decoration: none; } .cg-crumbs a:hover { color: #E9D08C; }
    .cg-kicker { margin: 0 0 10px; color: #19E3C1; font-weight: 600; font-size: .9rem; }
    h1 { margin: 0 0 26px; color: #fff; font-size: clamp(1.9rem, 4.4vw, 3rem); line-height: 1.35; font-weight: 700; }
    h2 { margin: 54px 0 16px; color: #fff; font-size: clamp(1.3rem, 2.6vw, 1.75rem); line-height: 1.45; font-weight: 700; }
    .cg-answer { padding: 24px 26px; border-radius: 20px; background: linear-gradient(160deg, rgba(233,208,140,.12), rgba(233,208,140,.02) 70%); border: 1px solid rgba(233,208,140,.28); }
    .cg-answer b { color: #E9D08C; }
    .cg-answer p, .cg-p { margin: 8px 0 0; line-height: 2; font-size: 1.05rem; color: rgba(214,226,240,.86); }
    .cg-note { margin: -6px 0 14px; color: rgba(214,226,240,.55); font-size: .88rem; }
    .cg-table { border: 1px solid rgba(255,255,255,.1); border-radius: 18px; overflow: hidden; }
    .tr { display: grid; grid-template-columns: 1fr 1.2fr 1.2fr 1.2fr; }
    .tr > span { padding: 14px 16px; border-top: 1px solid rgba(255,255,255,.07); line-height: 1.75; font-size: .93rem; }
    .tr > span:first-child { color: #E9D08C; font-weight: 700; }
    .th > span { border-top: 0; color: #fff; font-weight: 700; background: rgba(255,255,255,.035); }
    .tr > span.me { background: rgba(25,227,193,.05); }
    .th > span.me { color: #19E3C1; }
    .cg-check { margin: 0; padding-inline-start: 22px; display: grid; gap: 10px; line-height: 1.9; }
    .cg-check li::marker { color: #E9D08C; font-weight: 700; }
    .cg-red { margin: 0; padding: 0; list-style: none; display: grid; gap: 10px; }
    .cg-red li { padding: 12px 16px; border-radius: 12px; border: 1px solid rgba(242,163,140,.25); background: rgba(242,163,140,.05); line-height: 1.85; }
    .cg-btns { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; }
    .b-gold, .b-line { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 22px; border-radius: 999px; font-weight: 700; text-decoration: none; }
    .b-gold { background: linear-gradient(135deg, #E9D08C, #C9A25E); color: #0A0F1A; }
    .b-line { border: 1px solid rgba(255,255,255,.22); color: #F4EEDF; font-weight: 600; }
    .cg-faq details { border-bottom: 1px solid rgba(255,255,255,.08); padding: 14px 0; }
    .cg-faq summary { cursor: pointer; font-weight: 700; color: #F4EEDF; line-height: 1.7; }
    .cg-faq p { margin: 10px 0 0; line-height: 1.95; color: rgba(214,226,240,.78); }
    @media (max-width: 760px) {
      .cg-table { border: 0; border-radius: 0; }
      .th { display: none; }
      .tr { grid-template-columns: 1fr; margin-bottom: 12px; border: 1px solid rgba(255,255,255,.1); border-radius: 14px; overflow: hidden; }
      .tr > span:first-child { background: rgba(255,255,255,.035); }
      .tr > span[role=cell]::before { display: block; font-size: .78rem; color: rgba(214,226,240,.5); margin-bottom: 2px; }
      [dir=rtl] .tr > span[role=cell]:nth-child(2)::before { content: 'مكتب استشارات كبير'; }
      [dir=rtl] .tr > span[role=cell]:nth-child(3)::before { content: 'منصة عمل حر'; }
      [dir=rtl] .tr > span[role=cell]:nth-child(4)::before { content: 'مستشار مستقل متخصص'; }
      [dir=ltr] .tr > span[role=cell]:nth-child(2)::before { content: 'Large firm'; }
      [dir=ltr] .tr > span[role=cell]:nth-child(3)::before { content: 'Gig platform'; }
      [dir=ltr] .tr > span[role=cell]:nth-child(4)::before { content: 'Independent consultant'; }
    }
  `],
})
export class ConsultantGuideComponent implements OnInit, OnDestroy {
  lang = inject(LanguageService);
  private title = inject(Title);
  private meta = inject(Meta);
  private doc = inject(DOCUMENT);
  wa = SITE_CONFIG.whatsapp;

  rows: Row[] = [
    { ar: 'السعر', en: 'Price', firm: ['الأعلى', 'Highest'], platform: ['الأقل', 'Lowest'], indep: ['متوسط', 'Middle'] },
    { ar: 'من يعمل على دراستك', en: 'Who does the work', firm: ['فريق، وغالبًا ليس من قابلته في الاجتماع', 'A team, often not the person you met'], platform: ['شخص واحد، وخبرته غير مضمونة', 'One person of unverified experience'], indep: ['نفس الشخص الذي تتكلم معه', 'The same person you talk to'] },
    { ar: 'بيانات السوق', en: 'Market data', firm: ['قوية، وأحيانًا قوالب عامة', 'Strong, sometimes generic templates'], platform: ['ضعيفة غالبًا، أرقام بلا مصدر', 'Often weak, numbers without sources'], indep: ['حسب الشخص، اطلب المصادر', 'Depends on the person, ask for sources'] },
    { ar: 'الاعتماد لدى الجهات', en: 'Accepted by institutions', firm: ['الأفضل لو الجهة تشترط مكتبًا معتمدًا', 'Best if an accredited firm is required'], platform: ['نادرًا', 'Rarely'], indep: ['مناسب لقرارك ولأغلب المستثمرين، تأكد من شروط جهتك', 'Fits your own decision and most investors; check your body\'s rules'] },
    { ar: 'السرعة والمرونة', en: 'Speed and flexibility', firm: ['أبطأ، إجراءات أكثر', 'Slower, more process'], platform: ['سريع', 'Fast'], indep: ['سريع ومرن في التعديلات', 'Fast and flexible on changes'] },
    { ar: 'مناسب لـ', en: 'Best for', firm: ['المشاريع الكبيرة والتمويل المؤسسي', 'Large projects and institutional funding'], platform: ['فكرة صغيرة تحتاج تصورًا أوليًا', 'A small idea needing a first sketch'], indep: ['مشروع متوسط أو توسع يحتاج قرارًا مبنيًا على أرقام حقيقية', 'A mid-size project or expansion needing a decision on real numbers'] },
  ];

  checklist: [string, string][] = [
    ['من سيعمل على دراستي بنفسه؟', 'Who will personally work on my study?'],
    ['من أين ستأتي أرقام حجم السوق والطلب؟ اطلب أسماء المصادر.', 'Where will market size and demand numbers come from? Ask for source names.'],
    ['هل ستزور أو تتواصل مع منافسين أو موردين، أم ستعتمد على الإنترنت فقط؟', 'Will you contact competitors or suppliers, or rely on the internet only?'],
    ['هل أرى نموذجًا من دراسة سابقة، بدون بيانات العميل؟', 'Can I see a sample of a past study, without client data?'],
    ['هل الدراسة فيها سيناريو متشائم، أم سيناريو واحد فقط؟', 'Does the study include a pessimistic scenario, or only one?'],
    ['هل أحصل على ملف الحسابات (Excel) لأغير الأرقام بنفسي؟', 'Do I get the calculation file (Excel) to change numbers myself?'],
    ['كم مرة يمكنني طلب تعديلات، وهل لها تكلفة إضافية؟', 'How many revisions can I ask for, and do they cost extra?'],
    ['هل توقّع اتفاقية سرية قبل أن أشرح فكرتي؟', 'Will you sign an NDA before I explain my idea?'],
    ['كيف يكون الدفع: دفعة مقدمة ثم الباقي عند التسليم؟', 'How is payment split: a deposit, then the rest on delivery?'],
    ['هل أستطيع التحدث مع عميل سابق لك؟', 'Can I speak with a past client of yours?'],
  ];

  redFlags: [string, string][] = [
    ['يعطيك سعرًا نهائيًا قبل أن يفهم مشروعك.', 'Gives a final price before understanding your project.'],
    ['يعدك بأن الدراسة ستثبت أن المشروع مربح.', 'Promises the study will prove the project is profitable.'],
    ['يسلّمك الدراسة خلال يوم أو يومين لمشروع جديد تمامًا.', 'Delivers a study for a brand-new project in a day or two.'],
    ['لا يذكر مصدرًا واحدًا لأي رقم.', 'Cites no source for any number.'],
  ];

  faq: Qa[] = [
    { qAr: 'كم تكلفة دراسة الجدوى في السعودية؟', qEn: 'How much does a feasibility study cost in Saudi Arabia?',
      aAr: 'لا يوجد سعر ثابت. التكلفة تتحدد حسب نوع المشروع (خدمي أو تجاري أو صناعي)، وحجم رأس المال، وعمق بحث السوق المطلوب، والجهة التي ستقدم لها الدراسة، وموعد القرار. الدراسة لمشروع صناعي يحتاج تمويلًا أغلى من دراسة لمقهى أو متجر. اطلب من أي مستشار عرض سعر مكتوبًا بعد أن يفهم مشروعك.',
      aEn: 'There is no fixed price. Cost depends on the project type (service, retail or industrial), the capital size, the depth of market research, who the study is for and your decision date. A study for an industrial project seeking funding costs more than one for a café or a shop. Ask any consultant for a written quote after they understand your project.' },
    { qAr: 'كم تستغرق دراسة الجدوى؟', qEn: 'How long does a feasibility study take?',
      aAr: 'تعتمد على حجم المشروع وتوفر البيانات. الأهم أن تخبر المستشار بموعد قرارك من البداية، ليخطط الشغل على هذا الموعد. أي دراسة لمشروع جديد تُسلّم في يوم أو يومين غالبًا نموذج جاهز.',
      aEn: 'It depends on project size and data availability. Tell the consultant your decision date at the start so the work is planned around it. A study for a new project delivered in a day or two is usually a template.' },
    { qAr: 'هل يمكن أن يعمل مستشار من خارج السعودية على دراسة لمشروع داخلها؟', qEn: 'Can a consultant outside Saudi Arabia prepare a study for a project inside it?',
      aAr: 'نعم، لأن أغلب بيانات السوق السعودي الرسمية منشورة إلكترونيًا، والتواصل مع المنافسين والموردين يتم بالهاتف والإنترنت. المهم أن يستخدم المستشار مصادر سعودية رسمية حديثة، وليس أرقامًا عامة عن المنطقة.',
      aEn: 'Yes. Most official Saudi market data is published online, and competitors and suppliers can be reached by phone and online. What matters is that the consultant uses recent official Saudi sources, not general regional numbers.' },
    { qAr: 'ما الفرق بين دراسة الجدوى وخطة العمل؟', qEn: 'What is the difference between a feasibility study and a business plan?',
      aAr: 'دراسة الجدوى تجيب على سؤال: هل أبدأ هذا المشروع أصلًا؟ خطة العمل تجيب على سؤال: كيف سأديره وأنمّيه بعد أن قررت أن أبدأ؟ كثير من المستثمرين يطلبون الاثنين.',
      aEn: 'A feasibility study answers "should I start this project at all?". A business plan answers "how will I run and grow it once I decide to start?". Many investors ask for both.' },
  ];

  ngOnInit(): void { this.applySeo(); }
  ngOnDestroy(): void { this.doc.getElementById('guide-ld')?.remove(); }

  private applySeo(): void {
    const ar = this.lang.isArabic;
    const url = `${SITE_CONFIG.siteUrl}/guides/${SLUG}`;
    const t = ar ? 'كيف تختار مستشار دراسة الجدوى في السعودية؟ مقارنة السعر والجودة | محمد كردي' : 'How to Choose a Feasibility Study Consultant in Saudi Arabia: Price vs Quality | Muhammad Kordy';
    const d = ar
      ? 'مقارنة بين مكاتب الاستشارات الكبيرة ومنصات العمل الحر والمستشار المستقل في السعر والجودة، مع 10 أسئلة تسألها قبل أن تدفع لأي أحد يعمل لك دراسة جدوى في السعودية.'
      : 'Large firms, gig platforms and independent consultants compared on price and quality, plus 10 questions to ask before paying for a feasibility study in Saudi Arabia.';
    this.title.setTitle(t);
    this.meta.updateTag({ name: 'description', content: d });
    this.meta.updateTag({ property: 'og:title', content: t });
    this.meta.updateTag({ property: 'og:description', content: d });
    this.meta.updateTag({ property: 'og:url', content: url });
    let link = this.doc.querySelector('link[rel="canonical"]');
    if (!link) { link = this.doc.createElement('link'); link.setAttribute('rel', 'canonical'); this.doc.head.appendChild(link); }
    link.setAttribute('href', url);
    let ld = this.doc.getElementById('guide-ld');
    if (!ld) { ld = this.doc.createElement('script'); ld.id = 'guide-ld'; ld.setAttribute('type', 'application/ld+json'); this.doc.head.appendChild(ld); }
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'Article', headline: t, description: d, url, inLanguage: ar ? 'ar' : 'en', datePublished: PUBLISHED, dateModified: PUBLISHED,
          author: { '@id': `${SITE_CONFIG.siteUrl}/#person` }, publisher: { '@id': `${SITE_CONFIG.siteUrl}/#person` } },
        { '@type': 'FAQPage', mainEntity: this.faq.map((f) => ({ '@type': 'Question', name: ar ? f.qAr : f.qEn, acceptedAnswer: { '@type': 'Answer', text: ar ? f.aAr : f.aEn } })) },
      ],
    });
  }
}
