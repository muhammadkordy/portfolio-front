import { Component, ElementRef, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { LanguageService } from '../../../core/language.service';

interface Branch { q: string; leaves: string[] }

/**
 * "How I think": the problem-solving method the big strategy firms use
 * (issue tree, hypothesis-driven work, MECE, answer first), shown on a live issue tree,
 * plus the four delivery stages (no fixed durations: timing follows the client's decision date). Replaces the old 01–04 process strip.
 */
@Component({
  selector: 'app-method',
  standalone: true,
  template: `
  <section class="mt section mt--light" id="process" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'" [class.in]="inView()">
    <div class="container">
      <div class="mt-head">
        <span class="mt-eyebrow">{{ t('طريقة التفكير', 'How I think') }}</span>
        <h2>{{ t('منهجية الشركات الاستشارية الكبرى… بسعر مستشار مستقل.', 'Big-firm consulting method. Independent-consultant price.') }}</h2>
        <p>{{ t('لا أبدأ بجمع بيانات عشوائية. أبدأ بسؤالك، أقسّمه إلى أسئلة أصغر لا تتداخل ولا تنقص، ثم أختبر كل فرضية بالأرقام حتى أصل إلى إجابة واحدة تستطيع أن تبني عليها قرارك.',
              'I do not start by collecting random data. I start with your question, split it into smaller questions that neither overlap nor leave gaps, then test each hypothesis with numbers until there is one answer you can act on.') }}</p>
      </div>

      <div class="mt-grid">
        <!-- Live issue tree -->
        <div class="mt-tree" (mouseleave)="hover.set(-1)">
          <div class="mt-root">
            <small>{{ t('سؤال العميل', 'Client question') }}</small>
            <b>{{ t('هل أفتح فرعًا جديدًا في الرياض؟', 'Should I open a new branch in Riyadh?') }}</b>
          </div>
          <div class="mt-branches">
            @for (b of branches(); track b.q; let i = $index) {
              <div class="mt-branch" [class.hot]="hover() === i" [class.dim]="hover() !== -1 && hover() !== i" (mouseenter)="hover.set(i)" [style.--d]="i">
                <span class="mt-wire"></span>
                <div class="mt-q"><em dir="ltr">{{ i + 1 }}</em>{{ b.q }}</div>
                <ul>
                  @for (l of b.leaves; track l) { <li>{{ l }}</li> }
                </ul>
              </div>
            }
          </div>
          <div class="mt-answer">
            <span class="mt-check">✓</span>
            <div>
              <small>{{ t('الإجابة أولًا', 'Answer first') }}</small>
              <b>{{ t('نعم، في حي الملقا، باستثمار 2.4 مليون ريال واسترداد خلال 26 شهرًا، بشرط تأمين موقع بإيجار أقل من 1,400 ريال للمتر المربع.',
                     'Yes: in Al Malqa, with SAR 2.4M invested and payback in 26 months, provided rent stays under SAR 1,400/m².') }}</b>
              <i>{{ t('مثال توضيحي لشكل التوصية', 'Illustrative example of a recommendation') }}</i>
            </div>
          </div>
        </div>

        <!-- Principles -->
        <ol class="mt-principles">
          @for (p of principles(); track p.title; let i = $index) {
            <li [style.--d]="i">
              <span class="mt-num" dir="ltr">0{{ i + 1 }}</span>
              <div>
                <h3>{{ p.title }} <small dir="ltr">{{ p.tag }}</small></h3>
                <p>{{ p.desc }}</p>
              </div>
            </li>
          }
        </ol>
      </div>

      <!-- Delivery rhythm -->
      <div class="mt-weeks">
        @for (w of weeks(); track w.title; let i = $index) {
          <div class="mt-week" [style.--d]="i">
            <span class="mt-wk">{{ w.when }}</span>
            <b>{{ w.title }}</b>
            <span class="mt-out">{{ w.out }}</span>
          </div>
        }
      </div>
    </div>
  </section>
  `,
  styles: [`
    :host { display: block; }
    .mt-head { max-width: 860px; margin-bottom: 48px; }
    .mt-eyebrow { color: #D8B978; font-weight: 600; font-size: .85rem; letter-spacing: .14em; text-transform: uppercase; }
    [dir=rtl] .mt-eyebrow { letter-spacing: 0; font-size: .95rem; }
    .mt-head h2 { color: #fff; font-size: clamp(1.7rem, 3.4vw, 2.7rem); line-height: 1.3; margin: 12px 0 16px; font-weight: 600; }
    .mt-head p { color: rgba(214,226,240,.75); line-height: 1.9; font-size: 1.05rem; margin: 0; }
    .mt-grid { display: grid; grid-template-columns: 1.25fr 1fr; gap: clamp(24px, 4vw, 56px); align-items: start; }

    .mt-tree { position: relative; padding: 28px; border-radius: 24px; background: linear-gradient(160deg, rgba(255,255,255,.045), rgba(255,255,255,.012)); border: 1px solid rgba(216,185,120,.18); }
    .mt-root { padding: 16px 20px; border-radius: 16px; background: linear-gradient(135deg, rgba(233,208,140,.18), rgba(233,208,140,.05)); border: 1px solid rgba(233,208,140,.45); display: flex; flex-direction: column; gap: 4px; }
    .mt-root small, .mt-answer small { color: #E9D08C; font-size: .76rem; font-weight: 600; }
    .mt-root b { color: #fff; font-size: 1.12rem; }
    .mt-branches { position: relative; display: grid; gap: 12px; margin: 18px 0 18px; padding-inline-start: 28px; }
    .mt-branches::before { content: ''; position: absolute; inset-inline-start: 10px; top: -18px; bottom: 26px; width: 2px; background: linear-gradient(#E9D08C, rgba(25,227,193,.6));
      transform-origin: top; transform: scaleY(0); transition: transform 1s cubic-bezier(.6,0,.2,1); }
    .in .mt-branches::before { transform: scaleY(1); }
    .mt-branch { position: relative; padding: 14px 16px; border-radius: 14px; background: rgba(5,8,14,.55); border: 1px solid rgba(255,255,255,.07);
      opacity: 0; transform: translateX(var(--from, -14px)); transition: opacity .6s ease calc(.35s + var(--d) * .18s), transform .6s ease calc(.35s + var(--d) * .18s), border-color .3s, background .3s; cursor: default; }
    [dir=rtl] .mt-branch { --from: 14px; }
    .in .mt-branch { opacity: 1; transform: none; }
    .mt-branch.hot { border-color: rgba(25,227,193,.55); background: rgba(25,227,193,.06); }
    .mt-branch.dim { opacity: .45; }
    .mt-wire { position: absolute; inset-inline-start: -18px; top: 26px; width: 18px; height: 2px; background: rgba(233,208,140,.7); }
    .mt-q { color: #fff; font-weight: 600; display: flex; gap: 10px; align-items: center; }
    .mt-q em { font-style: normal; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; font-size: .75rem; background: rgba(233,208,140,.15); color: #E9D08C; flex: none; }
    .mt-branch ul { list-style: none; margin: 10px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
    .mt-branch li { font-size: .78rem; color: rgba(214,226,240,.78); padding: 5px 10px; border-radius: 999px; border: 1px solid rgba(255,255,255,.1); background: rgba(255,255,255,.03); }
    .mt-branch.hot li { border-color: rgba(25,227,193,.35); color: #CFF7EE; }
    .mt-answer { display: flex; gap: 14px; align-items: flex-start; padding: 16px 18px; border-radius: 16px; border: 1px solid rgba(46,209,139,.45);
      background: rgba(46,209,139,.07); opacity: 0; transform: translateY(12px); transition: all .7s ease 1.2s; }
    .in .mt-answer { opacity: 1; transform: none; }
    .mt-check { width: 30px; height: 30px; flex: none; border-radius: 50%; background: #2ED18B; color: #062214; display: grid; place-items: center; font-weight: 800; }
    .mt-answer b { display: block; color: #fff; line-height: 1.7; margin-top: 4px; font-weight: 600; }
    .mt-answer i { display: block; margin-top: 6px; font-style: normal; color: rgba(214,226,240,.45); font-size: .75rem; }

    .mt-principles { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; }
    .mt-principles li { display: flex; gap: 16px; padding: 18px 20px; border-radius: 18px; border: 1px solid rgba(255,255,255,.07); background: rgba(255,255,255,.02);
      opacity: 0; transform: translateY(14px); transition: opacity .6s ease calc(.2s + var(--d) * .12s), transform .6s ease calc(.2s + var(--d) * .12s), border-color .3s; }
    .in .mt-principles li { opacity: 1; transform: none; }
    .mt-principles li:hover { border-color: rgba(216,185,120,.4); }
    .mt-num { font-family: var(--font-mono, monospace); color: #D8B978; font-size: .9rem; padding-top: 3px; }
    .mt-principles h3 { margin: 0 0 6px; color: #fff; font-size: 1.08rem; font-weight: 600; display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; }
    .mt-principles h3 small { font-size: .7rem; color: rgba(233,208,140,.8); font-weight: 500; letter-spacing: .04em; }
    .mt-principles p { margin: 0; color: rgba(214,226,240,.72); line-height: 1.8; font-size: .93rem; }

    .mt-weeks { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; margin-top: 40px; border-radius: 18px; overflow: hidden; border: 1px solid rgba(216,185,120,.18); }
    .mt-week { position: relative; padding: 18px 20px; display: flex; flex-direction: column; gap: 6px; background: rgba(255,255,255,.02); }
    .mt-week + .mt-week { border-inline-start: 1px solid rgba(216,185,120,.14); }
    .mt-week::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: linear-gradient(90deg, #E9D08C, #19E3C1); transform: scaleX(0);
      transform-origin: var(--o, left); transition: transform .5s ease calc(1.1s + var(--d) * .25s); }
    [dir=rtl] .mt-week::after { --o: right; }
    .in .mt-week::after { transform: scaleX(1); }
    .mt-wk { color: #D8B978; font-size: .78rem; font-weight: 600; }
    .mt-week b { color: #fff; font-weight: 600; }
    .mt-out { color: rgba(214,226,240,.6); font-size: .85rem; line-height: 1.6; }
    @media (max-width: 960px) { .mt-grid { grid-template-columns: 1fr; } .mt-weeks { grid-template-columns: 1fr 1fr; } .mt-week:nth-child(3) { border-inline-start: 0; } .mt-week:nth-child(n+3) { border-top: 1px solid rgba(216,185,120,.14); } }
    @media (max-width: 520px) { .mt-tree { padding: 18px; } .mt-weeks { grid-template-columns: 1fr; } .mt-week + .mt-week { border-inline-start: 0; border-top: 1px solid rgba(216,185,120,.14); } }
    /* Light "paper" theme */
    .mt--light { background: #E4DAC7; background-image: radial-gradient(rgba(20,25,37,.05) 1px, transparent 1px); background-size: 18px 18px; }
    .mt--light .mt-eyebrow, .mt--light .mt-num, .mt--light .mt-wk, .mt--light .mt-root small, .mt--light .mt-principles h3 small { color: #8A6A2F; }
    .mt--light .mt-head h2, .mt--light .mt-root b, .mt--light .mt-q, .mt--light .mt-principles h3, .mt--light .mt-week b, .mt--light .mt-answer b { color: #141925; }
    .mt--light .mt-head p, .mt--light .mt-principles p { color: #4A5262; }
    .mt--light .mt-out, .mt--light .mt-answer i { color: #6B7280; }
    .mt--light .mt-tree { background: #fff; border-color: rgba(20,25,37,.08); box-shadow: 0 18px 40px rgba(20,25,37,.08); }
    .mt--light .mt-root { background: #141925; border-color: #141925; } .mt--light .mt-root b { color: #fff; } .mt--light .mt-root small { color: #E9D08C; }
    .mt--light .mt-branch { background: #FBF8F2; border-color: rgba(20,25,37,.08); }
    .mt--light .mt-branch.hot { background: #EFF8F5; border-color: rgba(18,140,115,.5); }
    .mt--light .mt-q em { background: rgba(138,106,47,.12); color: #8A6A2F; }
    .mt--light .mt-branch li { color: #4A5262; border-color: rgba(20,25,37,.12); background: #fff; }
    .mt--light .mt-branch.hot li { color: #0F6B58; border-color: rgba(18,140,115,.35); }
    .mt--light .mt-answer { background: #EAF6EF; border-color: rgba(36,150,92,.45); }
    .mt--light .mt-principles li { background: #fff; border-color: rgba(20,25,37,.08); }
    .mt--light .mt-principles li:hover { border-color: rgba(138,106,47,.45); }
    .mt--light .mt-weeks { border-color: rgba(20,25,37,.12); }
    .mt--light .mt-week { background: #fff; } .mt--light .mt-week + .mt-week { border-color: rgba(20,25,37,.1); }
    @media (prefers-reduced-motion: reduce) { .mt-branch, .mt-answer, .mt-principles li, .mt-branches::before, .mt-week::after { transition: none; } }
  `],
})
export class MethodComponent implements OnInit, OnDestroy {
  lang = inject(LanguageService);
  private el = inject(ElementRef<HTMLElement>);
  inView = signal(false);
  hover = signal(-1);
  private io?: IntersectionObserver;

  t(ar: string, en: string): string { return this.lang.isArabic ? ar : en; }

  branches(): Branch[] {
    return this.lang.isArabic ? [
      { q: 'هل السوق كبير بما يكفي؟', leaves: ['حجم الطلب في الحي', 'متوسط إنفاق الأسرة', 'نمو السكان'] },
      { q: 'هل نستطيع أن ننافس؟', leaves: ['المنافسون في 3 كم', 'فجوة السعر', 'ما ينقص العملاء'] },
      { q: 'هل الأرقام مربحة؟', leaves: ['تكلفة التأسيس', 'نقطة التعادل', 'فترة الاسترداد'] },
    ] : [
      { q: 'Is the market big enough?', leaves: ['Demand in the district', 'Household spend', 'Population growth'] },
      { q: 'Can we compete?', leaves: ['Competitors within 3 km', 'Price gap', 'What customers miss'] },
      { q: 'Do the numbers work?', leaves: ['Set-up cost', 'Break-even', 'Payback period'] },
    ];
  }

  principles() {
    return this.lang.isArabic ? [
      { title: 'الإجابة أولًا', tag: 'Pyramid Principle', desc: 'أول صفحة في التقرير هي التوصية نفسها، ثم الأدلة تحتها. لا تقرأ 60 صفحة لتعرف النتيجة.' },
      { title: 'تقسيم بلا تداخل ولا نقص', tag: 'MECE', desc: 'كل سؤال يُقسَّم إلى أجزاء لا تتكرر ولا يسقط منها شيء، فلا تفوتك زاوية تغيّر القرار.' },
      { title: 'فرضية تُختبر بالأرقام', tag: 'Hypothesis-driven', desc: 'أبدأ بإجابة محتملة وأختبرها بالبيانات بدل البحث بلا اتجاه، فيقل الوقت والتكلفة.' },
      { title: 'التركيز على ما يغيّر القرار', tag: '80/20', desc: 'أقضي الوقت على الأرقام القليلة التي تحسم القرار، وأذكر بوضوح مستوى الثقة في كل رقم.' },
    ] : [
      { title: 'Answer first', tag: 'Pyramid Principle', desc: 'Page one is the recommendation itself, with the evidence beneath it. You never read 60 pages to find the result.' },
      { title: 'No overlaps, no gaps', tag: 'MECE', desc: 'Every question is split into parts that never repeat and miss nothing, so no angle that could change the decision is lost.' },
      { title: 'Hypotheses tested with numbers', tag: 'Hypothesis-driven', desc: 'I start from a likely answer and test it with data instead of researching without direction, which cuts time and cost.' },
      { title: 'Focus on what moves the decision', tag: '80/20', desc: 'Time goes to the few numbers that decide the outcome, and the confidence level of every figure is stated plainly.' },
    ];
  }

  weeks() {
    return this.lang.isArabic ? [
      { when: 'المرحلة 1', title: 'تحديد السؤال', out: 'شجرة الأسئلة والفرضيات معتمدة منك' },
      { when: 'المرحلة 2', title: 'جمع البيانات', out: 'مصادر رسمية + بحث ميداني عند الحاجة' },
      { when: 'المرحلة 3', title: 'التحليل والنمذجة', out: 'نموذج مالي وسيناريوهات قابلة للتعديل' },
      { when: 'المرحلة 4', title: 'التوصية والعرض', out: 'تقرير + عرض تنفيذي + جلسة نقاش' },
    ] : [
      { when: 'Stage 1', title: 'Frame the question', out: 'Issue tree and hypotheses you sign off' },
      { when: 'Stage 2', title: 'Gather the data', out: 'Official sources + field research if needed' },
      { when: 'Stage 3', title: 'Analyse and model', out: 'Financial model and editable scenarios' },
      { when: 'Stage 4', title: 'Recommend and present', out: 'Report + executive deck + review session' },
    ];
  }

  ngOnInit(): void {
    if (typeof IntersectionObserver === 'undefined') { this.inView.set(true); return; }
    this.io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { this.inView.set(true); this.io?.disconnect(); } }, { threshold: 0.15 });
    this.io.observe(this.el.nativeElement);
  }
  ngOnDestroy(): void { this.io?.disconnect(); }
}
