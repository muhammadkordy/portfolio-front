import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../core/language.service';

interface PolicySection { title: string; body: string[] }

/**
 * Privacy policy (Arabic + English), written to the Saudi Personal Data Protection Law (PDPL):
 * what is collected, why, legal basis, sharing, transfer outside the Kingdom, retention and rights.
 * It must be reachable before any personal data is collected, so both forms link here.
 */
@Component({
  selector: 'app-privacy',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="pv" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'">
      <div class="container pv-wrap">
        <a routerLink="/" class="pv-back">{{ lang.isArabic ? '→ العودة للرئيسية' : '← Back to home' }}</a>
        <span class="pv-eyebrow">{{ lang.isArabic ? 'سياسة الخصوصية' : 'Privacy policy' }}</span>
        <h1 class="pv-title">{{ lang.isArabic ? 'كيف أتعامل مع بياناتك' : 'How I handle your data' }}</h1>
        <p class="pv-updated">{{ lang.isArabic ? 'آخر تحديث: 14 December 2026' : 'Last updated: 14 December 2026' }}</p>

        @for (s of sections(); track s.title; let i = $index) {
          <article class="pv-sec">
            <h2><span class="pv-num">{{ (i + 1).toString().padStart(2, '0') }}</span>{{ s.title }}</h2>
            @for (p of s.body; track p) { <p>{{ p }}</p> }
          </article>
        }

        <div class="pv-contact">
          <p>{{ lang.isArabic ? 'لأي طلب يخص بياناتك، راسلني على:' : 'For any request about your data, email:' }}</p>
          <a href="mailto:muhammadkordy98@gmail.com" dir="ltr">muhammadkordy98&#64;gmail.com</a>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .pv { padding: 140px 0 90px; }
    .pv-wrap { max-width: 820px; }
    .pv-back { display: inline-block; margin-bottom: 28px; color: var(--gold-soft); font-size: .85rem; text-decoration: none; }
    .pv-eyebrow { display: block; font-family: var(--font-mono); font-size: .72rem; letter-spacing: .16em; text-transform: uppercase; color: var(--gold); }
    .pv-title { margin: 10px 0 6px; font-family: var(--font-head); font-weight: 400; font-size: clamp(2rem, 4vw, 2.8rem); color: #fff; }
    .pv-updated { margin: 0 0 36px; color: var(--muted); font-size: .85rem; }
    .pv-sec { padding: 22px 0; border-top: 1px solid rgba(255,255,255,.08); }
    .pv-sec h2 { display: flex; align-items: baseline; gap: 12px; margin: 0 0 10px; font-family: var(--font-head); font-weight: 500; font-size: 1.2rem; color: #fff; }
    .pv-num { font-family: var(--font-mono); font-size: .75rem; color: var(--gold); }
    .pv-sec p { margin: 0 0 8px; color: var(--ink-soft); line-height: 1.8; }
    .pv-contact { margin-top: 30px; padding: 20px 22px; border-radius: 14px; border: 1px solid rgba(216,185,120,.25); background: rgba(216,185,120,.05); }
    .pv-contact p { margin: 0 0 6px; color: var(--ink-soft); }
    .pv-contact a { color: var(--gold); font-weight: 600; text-decoration: none; }
  `],
})
export class PrivacyComponent {
  lang = inject(LanguageService);

  sections(): PolicySection[] {
    return this.lang.isArabic ? AR : EN;
  }
}

const AR: PolicySection[] = [
  { title: 'من المسؤول عن بياناتك', body: [
    'محمد كردي، مستشار أبحاث السوق وذكاء الأعمال، هو الجهة المسؤولة عن البيانات التي تُجمع من خلال هذا الموقع.',
  ] },
  { title: 'البيانات التي نجمعها', body: [
    'نموذج التواصل: الاسم، والشركة أو الجهة، والبريد الإلكتروني، ومجال الاستشارة، وإجاباتك عن أسئلة التشخيص، ورسالتك.',
    'طلب الدليل المجاني: بريدك الإلكتروني فقط.',
    'تفضيلاتك على جهازك: لغة الموقع وبعض الإعدادات الوظيفية تُحفظ في متصفحك فقط.',
    'قياس استخدام الموقع: نستخدم أداة Microsoft Clarity لمعرفة الصفحات التي تُزار وأين يضغط الزوار، بصورة مجمّعة، حتى نحسّن الموقع. تضع الأداة ملفات تعريف ارتباط لهذا الغرض، وتُخفي ما تكتبه في الحقول. لا نستخدم ملفات تعريف ارتباط للإعلانات.',
  ] },
  { title: 'لماذا نستخدمها', body: [
    'للرد على طلبك، وإرسال الدليل الذي طلبته، وإعداد عرض مبدئي يناسب احتياجك.',
    'لا نستخدم بياناتك للتسويق إلا إذا طلبت ذلك صراحةً، ولا نبيعها لأي جهة.',
  ] },
  { title: 'الأساس النظامي', body: [
    'نعالج بياناتك بناءً على موافقتك التي تعطيها عند إرسال أي نموذج، ويمكنك سحب موافقتك في أي وقت.',
  ] },
  { title: 'من يطّلع عليها', body: [
    'لا يطّلع عليها غيري. وتُحفظ لدى مزوّد استضافة الموقع ومزوّد البريد الإلكتروني بوصفهما جهتين تقدّمان الخدمة التقنية فقط.',
  ] },
  { title: 'نقل البيانات خارج المملكة', body: [
    'خوادم الموقع خارج المملكة العربية السعودية، لذلك تُنقل البيانات التي ترسلها إليها. ولا يحدث هذا النقل إلا بالقدر اللازم للرد على طلبك.',
  ] },
  { title: 'مدة الاحتفاظ', body: [
    'نحتفظ بطلبات التواصل مدة أقصاها 24 شهرًا من آخر تواصل بيننا، ثم نحذفها. ويمكنك طلب حذفها قبل ذلك في أي وقت.',
  ] },
  { title: 'حقوقك', body: [
    'يحق لك أن تعرف البيانات المحفوظة عنك، وأن تحصل على نسخة منها، وأن تطلب تصحيحها أو حذفها، وأن تسحب موافقتك. وسنرد على طلبك خلال 30 يومًا.',
  ] },
  { title: 'حماية البيانات', body: [
    'يعمل الموقع عبر اتصال مشفّر، والوصول إلى لوحة الإدارة محمي بكلمة مرور، ونطبّق حدًا لعدد الطلبات للحد من الرسائل المزعجة.',
  ] },
];

const EN: PolicySection[] = [
  { title: 'Who is responsible for your data', body: [
    'Muhammad Kordy, market research and business intelligence consultant, is the controller of the data collected through this website.',
  ] },
  { title: 'What we collect', body: [
    'Contact form: name, company or organization, email, area of consultation, your answers to the diagnostic questions, and your message.',
    'Free guide request: your email address only.',
    'Preferences on your device: the site language and a few functional settings are kept in your browser only.',
    'Site analytics: we use Microsoft Clarity to see, in aggregate, which pages are visited and where visitors click, so we can improve the site. It sets cookies for this purpose and masks what you type into form fields. No advertising cookies are used.',
  ] },
  { title: 'Why we use it', body: [
    'To reply to your request, send the guide you asked for, and prepare an initial proposal that fits your needs.',
    'Your data is not used for marketing unless you explicitly ask for it, and it is never sold.',
  ] },
  { title: 'Legal basis', body: [
    'Your data is processed on the basis of the consent you give when you submit a form. You can withdraw it at any time.',
  ] },
  { title: 'Who can see it', body: [
    'Only me. It is stored with the website hosting provider and the email provider, who act only as technical service providers.',
  ] },
  { title: 'Transfer outside Saudi Arabia', body: [
    'The website servers are located outside the Kingdom of Saudi Arabia, so the data you send is transferred to them, only to the extent needed to answer your request.',
  ] },
  { title: 'How long we keep it', body: [
    'Contact requests are kept for up to 24 months after our last contact, then deleted. You can ask for deletion earlier at any time.',
  ] },
  { title: 'Your rights', body: [
    'You can ask what data is held about you, get a copy, ask for it to be corrected or deleted, and withdraw your consent. Requests are answered within 30 days.',
  ] },
  { title: 'Security', body: [
    'The site runs over an encrypted connection, the admin panel is password-protected, and request limits are applied to reduce spam.',
  ] },
];
