import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { LanguageService } from '../../core/language.service';
import { SITE_CONFIG } from '../../core/site-config';

type Scenario = 'low' | 'base' | 'high';
interface Field { key: 'inv' | 'rev' | 'fixed' | 'varp' | 'ramp'; ar: string; en: string; hintAr: string; hintEn: string; min: number; max: number; step: number; unitAr: string; unitEn: string; }

const HORIZON = 60; // months shown on the timeline (5 years)

/**
 * Free payback and break-even calculator for a business owner (/tools/payback-calculator).
 * Everything runs in the visitor's browser; nothing is sent anywhere.
 */
@Component({
  selector: 'app-payback-calculator',
  standalone: true,
  imports: [RouterLink],
  template: `
  <article class="pc" [attr.dir]="lang.isArabic ? 'rtl' : 'ltr'">
    <header class="pc-head container">
      <nav class="pc-crumbs">
        <a routerLink="/">{{ lang.isArabic ? 'الرئيسية' : 'Home' }}</a><span>/</span>
        <span>{{ lang.isArabic ? 'حاسبة الاسترداد' : 'Payback calculator' }}</span>
      </nav>
      <p class="pc-kicker">{{ lang.isArabic ? 'أداة مجانية · لا تحتاج تسجيلًا' : 'Free tool · no sign-up' }}</p>
      @if (lang.isArabic) {
        <h1>متى تسترد <span class="u">رأس مالك</span>؟</h1>
        <p class="pc-lead">اكتب خمسة أرقام عن مشروعك، وسترى شهرًا بشهر متى تعود إليك فلوسك، وكم سيولة تحتاج فعلًا حتى تصل لهذا اليوم.</p>
      } @else {
        <h1>When do you get <span class="u">your capital</span> back?</h1>
        <p class="pc-lead">Enter five numbers about your project and see, month by month, when your money comes back and how much cash you really need to get there.</p>
      }
    </header>

    <div class="container pc-body">
      <!-- Inputs -->
      <section class="pc-in" aria-label="inputs">
        @for (f of fields; track f.key; let i = $index) {
          <div class="fld">
            <div class="fld-top">
              <label [for]="'f-' + f.key"><i>{{ i + 1 }}</i>{{ lang.isArabic ? f.ar : f.en }}</label>
              <div class="fld-val">
                <input [id]="'f-' + f.key" type="text" inputmode="numeric" [value]="fmt(val(f.key))" (change)="typed(f, $event)" (focus)="sel($event)">
                <span>{{ lang.isArabic ? f.unitAr : f.unitEn }}</span>
              </div>
            </div>
            <input class="ruler" type="range" [min]="f.min" [max]="f.max" [step]="f.step" [value]="val(f.key)" (input)="slid(f, $event)"
                   [style.--p]="pct(f) + '%'" [attr.aria-label]="lang.isArabic ? f.ar : f.en">
            <small>{{ lang.isArabic ? f.hintAr : f.hintEn }}</small>
          </div>
        }
        <p class="pc-private">{{ lang.isArabic ? 'الحساب يتم على جهازك فقط، ولا نحفظ أي رقم تكتبه.' : 'The math runs on your device only. Nothing you type is saved.' }}</p>
      </section>

      <!-- Results -->
      <section class="pc-out" aria-live="polite">
        <div class="sc">
          @for (s of scenarios; track s.k) {
            <button type="button" [class.on]="scenario() === s.k" (click)="scenario.set(s.k)">
              <b>{{ lang.isArabic ? s.ar : s.en }}</b>
              <span>{{ payLabel(results()[s.k].payback) }}</span>
            </button>
          }
        </div>

        <div class="verdict">
          @if (cur().payback; as m) {
            <p class="v-small">{{ lang.isArabic ? 'تسترد رأس مالك في' : 'You get your capital back in' }}</p>
            <p class="v-big"><span class="num">{{ m }}</span> {{ lang.isArabic ? (m <= 10 ? 'شهور' : 'شهرًا') : 'months' }}</p>
            <p class="v-sub">{{ lang.isArabic ? 'يعني تقريبًا ' + yearsAr(m) : 'That is about ' + yearsEn(m) }}</p>
          } @else if (cur().monthlyFull <= 0) {
            <p class="v-small warn">{{ lang.isArabic ? 'بهذه الأرقام' : 'With these numbers' }}</p>
            <p class="v-big warn">{{ lang.isArabic ? 'المشروع يخسر كل شهر' : 'the project loses money every month' }}</p>
            <p class="v-sub">{{ lang.isArabic ? 'الإيراد لا يغطي التكاليف. لكي يتعادل تحتاج إيرادًا شهريًا قدره ' + fmt(cur().breakEven) + ' ريال.' : 'Revenue does not cover costs. To break even you need ' + fmt(cur().breakEven) + ' SAR a month.' }}</p>
          } @else {
            <p class="v-small warn">{{ lang.isArabic ? 'لن تسترد رأس مالك' : 'You will not get your capital back' }}</p>
            <p class="v-big warn">{{ lang.isArabic ? 'خلال 5 سنوات' : 'within 5 years' }}</p>
            <p class="v-sub">{{ lang.isArabic ? 'المشروع يربح، لكن ببطء شديد مقارنة برأس المال.' : 'The project makes a profit, but slowly compared with the capital.' }}</p>
          }
        </div>

        <!-- 60-month strip -->
        <div class="strip" role="img" [attr.aria-label]="lang.isArabic ? 'الأشهر الستون الأولى' : 'The first 60 months'">
          @for (y of years; track y) {
            <div class="yr">
              <span class="yl">{{ lang.isArabic ? 'سنة ' + y : 'Year ' + y }}</span>
              <div class="cells">
                @for (c of cur().cells.slice((y - 1) * 12, y * 12); track c.m) {
                  <span class="cell" [class.neg]="c.cum < 0" [class.pos]="c.cum >= 0" [class.pay]="c.m === cur().payback"
                        [style.--d]="c.depth" [title]="cellTitle(c)">
                    @if (c.m === cur().payback) { <em>{{ c.m }}</em> }
                  </span>
                }
              </div>
            </div>
          }
          <div class="legend">
            <span><i class="neg"></i>{{ lang.isArabic ? 'ما زلت تسترد' : 'Still recovering' }}</span>
            <span><i class="pay"></i>{{ lang.isArabic ? 'شهر الاسترداد' : 'Payback month' }}</span>
            <span><i class="pos"></i>{{ lang.isArabic ? 'ربح صافٍ بعد استرداد رأس المال' : 'Net profit after payback' }}</span>
          </div>
        </div>

        <!-- Receipt -->
        <div class="rcpt">
          <div class="r-head">
            <b>{{ lang.isArabic ? 'خلاصة أرقامك' : 'Your numbers' }}</b>
            <span>{{ lang.isArabic ? scenarioName() : scenarioNameEn() }}</span>
          </div>
          <dl>
            <div><dt>{{ lang.isArabic ? 'صافي الربح الشهري عند التشغيل الكامل' : 'Monthly net profit at full run' }}</dt><dd [class.red]="cur().monthlyFull < 0">{{ fmt(cur().monthlyFull) }}</dd></div>
            <div><dt>{{ lang.isArabic ? 'الإيراد الشهري اللازم لتغطية التكاليف (نقطة التعادل)' : 'Monthly revenue needed to cover costs (break-even)' }}</dt><dd>{{ fmt(cur().breakEven) }}</dd></div>
            <div class="hl"><dt>{{ lang.isArabic ? 'أقصى سيولة تحتاجها فعلًا' : 'Most cash you actually need' }}</dt><dd>{{ fmt(cur().peakCash) }}</dd></div>
            <div><dt>{{ lang.isArabic ? 'صافي الربح بعد 5 سنوات' : 'Net profit after 5 years' }}</dt><dd [class.red]="cur().net5 < 0">{{ fmt(cur().net5) }}</dd></div>
            <div><dt>{{ lang.isArabic ? 'العائد على رأس المال خلال 5 سنوات' : 'Return on capital over 5 years' }}</dt><dd [class.red]="cur().roi5 < 0">{{ cur().roi5 }}%</dd></div>
          </dl>
          @if (cur().peakCash > val('inv') + 1) {
            <p class="r-note">{{ lang.isArabic
              ? 'انتبه: ستحتاج ' + fmt(cur().peakCash - val('inv')) + ' ريال فوق رأس المال لتغطية خسائر الشهور الأولى قبل أن يكتمل التشغيل.'
              : 'Note: you need ' + fmt(cur().peakCash - val('inv')) + ' SAR on top of the capital to cover the early months before full operation.' }}</p>
          }
          <p class="r-foot">{{ lang.isArabic ? 'المبالغ بالريال السعودي' : 'Amounts in Saudi riyals' }}</p>
        </div>

        <!-- Next step -->
        <div class="next">
          @if (lang.isArabic) {
            <h2>هذه أرقام أنت كتبتها. <span>هل هي صحيحة؟</span></h2>
            <p>الحاسبة تفترض أن الإيراد الذي كتبته سيحدث. دراسة الجدوى هي التي تختبر هذا الرقم: حجم السوق، والمنافسين، والسعر الذي سيدفعه العميل فعلًا.</p>
          } @else {
            <h2>You typed these numbers. <span>Are they right?</span></h2>
            <p>The calculator assumes the revenue you typed will happen. A feasibility study tests that number: market size, competitors and the price customers will really pay.</p>
          }
          <div class="next-btns">
            <a class="b-gold" [href]="waLink()" target="_blank" rel="noopener">{{ lang.isArabic ? 'أرسل نتيجتك على واتساب' : 'Send your result on WhatsApp' }}</a>
            <a class="b-line" routerLink="/services/feasibility-study-saudi-arabia">{{ lang.isArabic ? 'كيف تعمل دراسة الجدوى؟' : 'How a feasibility study works' }}</a>
          </div>
        </div>
      </section>
    </div>

    <!-- What the calculator leaves out -->
    <section class="container pc-limits">
      <h2>{{ lang.isArabic ? 'ما الذي لا تحسبه هذه الأداة' : 'What this tool does not count' }}</h2>
      <ul>
        @if (lang.isArabic) {
          <li><b>الضريبة والزكاة.</b> ضريبة القيمة المضافة والزكاة تقللان صافي الربح.</li>
          <li><b>تكلفة التمويل.</b> لو رأس المال قرض، فالفوائد أو الأرباح البنكية تؤخر الاسترداد.</li>
          <li><b>المواسم.</b> رمضان والصيف ومواسم الإجازات تغيّر الإيراد من شهر لشهر.</li>
          <li><b>المنافسة.</b> دخول منافس جديد قد يخفض سعرك أو حصتك.</li>
        } @else {
          <li><b>Tax and zakat.</b> VAT and zakat reduce net profit.</li>
          <li><b>Financing cost.</b> If the capital is a loan, interest delays payback.</li>
          <li><b>Seasons.</b> Ramadan, summer and holidays change revenue month to month.</li>
          <li><b>Competition.</b> A new competitor may lower your price or share.</li>
        }
      </ul>
    </section>
  </article>
  `,
  styles: [`
    :host { display: block; }
    .pc { color: #D6E2F0; padding-bottom: 90px;
          background: radial-gradient(70% 50% at 90% 0%, rgba(216,185,120,.10), transparent 60%), #070A12; }
    .pc-head { padding-top: 128px; padding-bottom: 30px; }
    .pc-crumbs { display: flex; gap: 8px; font-size: .85rem; color: rgba(214,226,240,.5); margin-bottom: 26px; }
    .pc-crumbs a { color: inherit; text-decoration: none; } .pc-crumbs a:hover { color: #E9D08C; }
    .pc-kicker { margin: 0 0 12px; color: #19E3C1; font-weight: 600; font-size: .9rem; }
    h1 { margin: 0; font-size: clamp(2.3rem, 5.6vw, 4.4rem); line-height: 1.15; color: #fff; font-weight: 700; letter-spacing: -.01em; }
    h1 .u { color: #E9D08C; background: linear-gradient(transparent 72%, rgba(233,208,140,.22) 72%); }
    .pc-lead { max-width: 52ch; margin: 18px 0 0; font-size: 1.12rem; line-height: 1.9; color: rgba(214,226,240,.78); }

    .pc-body { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 36px; align-items: start; }

    /* Inputs */
    .pc-in { display: grid; gap: 14px; }
    .fld { padding: 20px 22px 16px; border-radius: 18px; background: rgba(255,255,255,.028); border: 1px solid rgba(255,255,255,.08); transition: border-color .2s; }
    .fld:focus-within { border-color: rgba(233,208,140,.45); }
    .fld-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
    .fld label { display: flex; align-items: center; gap: 10px; font-weight: 700; color: #F4EEDF; font-size: .98rem; }
    .fld label i { font-style: normal; font-family: var(--font-head); width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-size: .8rem;
                   border: 1px solid rgba(233,208,140,.4); color: #E9D08C; }
    .fld-val { display: flex; align-items: baseline; gap: 6px; }
    .fld-val input { width: 9ch; background: none; border: 0; border-bottom: 1px dashed rgba(233,208,140,.35); color: #fff; text-align: end;
                     font-family: var(--font-head); font-size: 1.45rem; font-weight: 700; padding: 0 2px; direction: ltr; }
    .fld-val input:focus { outline: none; border-bottom-color: #E9D08C; }
    .fld-val span { color: rgba(214,226,240,.55); font-size: .85rem; }
    .fld small { display: block; margin-top: 4px; color: rgba(214,226,240,.5); font-size: .82rem; line-height: 1.7; }

    /* Slider drawn as a ruler */
    .ruler { -webkit-appearance: none; appearance: none; width: 100%; height: 30px; margin: 12px 0 2px; background: transparent; cursor: pointer; direction: ltr; }
    [dir=rtl] .ruler { direction: rtl; }
    .ruler::-webkit-slider-runnable-track { height: 30px; border-radius: 6px;
      background:
        repeating-linear-gradient(90deg, rgba(255,255,255,.22) 0 1px, transparent 1px 10%) bottom / 100% 12px no-repeat,
        repeating-linear-gradient(90deg, rgba(255,255,255,.10) 0 1px, transparent 1px 2%) bottom / 100% 6px no-repeat,
        linear-gradient(90deg, rgba(233,208,140,.16), rgba(233,208,140,.16)) bottom / var(--p) 100% no-repeat; }
    [dir=rtl] .ruler::-webkit-slider-runnable-track { background:
        repeating-linear-gradient(90deg, rgba(255,255,255,.22) 0 1px, transparent 1px 10%) bottom / 100% 12px no-repeat,
        repeating-linear-gradient(90deg, rgba(255,255,255,.10) 0 1px, transparent 1px 2%) bottom / 100% 6px no-repeat,
        linear-gradient(90deg, rgba(233,208,140,.16), rgba(233,208,140,.16)) bottom right / var(--p) 100% no-repeat; }
    .ruler::-webkit-slider-thumb { -webkit-appearance: none; width: 4px; height: 30px; border-radius: 2px; background: #E9D08C; box-shadow: 0 0 0 4px rgba(233,208,140,.18); }
    .ruler::-moz-range-track { height: 30px; background: repeating-linear-gradient(90deg, rgba(255,255,255,.2) 0 1px, transparent 1px 10%) bottom / 100% 12px no-repeat; }
    .ruler::-moz-range-progress { height: 30px; background: rgba(233,208,140,.16); }
    .ruler::-moz-range-thumb { width: 4px; height: 30px; border: 0; border-radius: 2px; background: #E9D08C; }
    .ruler:focus-visible { outline: 2px solid #E9D08C; outline-offset: 4px; border-radius: 6px; }
    .pc-private { margin: 4px 2px 0; font-size: .82rem; color: rgba(25,227,193,.75); }

    /* Results */
    .pc-out { position: sticky; top: 96px; display: grid; gap: 16px; }
    .sc { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .sc button { font: inherit; cursor: pointer; text-align: start; padding: 12px 14px; border-radius: 14px; background: transparent; color: #D6E2F0;
                 border: 1px solid rgba(255,255,255,.12); transition: .2s; }
    .sc button b { display: block; font-size: .88rem; }
    .sc button span { display: block; margin-top: 2px; font-family: var(--font-head); color: rgba(214,226,240,.6); font-size: .85rem; }
    .sc button.on { border-color: #E9D08C; background: rgba(233,208,140,.08); }
    .sc button.on b { color: #E9D08C; }

    .verdict { padding: 26px 26px 22px; border-radius: 22px; background: linear-gradient(160deg, rgba(233,208,140,.12), rgba(233,208,140,.02) 60%); border: 1px solid rgba(233,208,140,.25); }
    .v-small { margin: 0; color: rgba(214,226,240,.7); }
    .v-big { margin: 4px 0 2px; color: #fff; font-size: clamp(2rem, 4.4vw, 3.2rem); font-weight: 700; line-height: 1.2; }
    .v-big .num { font-family: var(--font-head); color: #E9D08C; font-size: 1.35em; }
    .v-sub { margin: 0; color: rgba(214,226,240,.65); line-height: 1.8; }
    .warn { color: #F2A38C !important; }

    .strip { padding: 18px 20px; border-radius: 18px; background: rgba(255,255,255,.025); border: 1px solid rgba(255,255,255,.07); }
    .yr { display: grid; grid-template-columns: 52px 1fr; align-items: center; gap: 10px; margin-bottom: 7px; }
    .yl { font-size: .78rem; color: rgba(214,226,240,.5); }
    .cells { display: grid; grid-template-columns: repeat(12, 1fr); gap: 4px; }
    .cell { position: relative; height: 22px; border-radius: 5px; transition: background .35s, transform .35s; }
    .cell.neg { background: rgba(242,163,140, calc(.10 + var(--d) * .35)); }
    .cell.pos { background: rgba(25,227,193,.55); }
    .cell.pay { background: #E9D08C; transform: scale(1.18); box-shadow: 0 0 0 3px rgba(233,208,140,.25), 0 6px 18px rgba(233,208,140,.35); z-index: 1; }
    .cell em { position: absolute; inset: 0; display: grid; place-items: center; font-style: normal; font-family: var(--font-head); font-size: .78rem; font-weight: 700; color: #0A0F1A; }
    .legend { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 12px; font-size: .8rem; color: rgba(214,226,240,.6); }
    .legend i { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-inline-end: 6px; vertical-align: -2px; }
    .legend i.neg { background: rgba(242,163,140,.4); } .legend i.pos { background: rgba(25,227,193,.55); } .legend i.pay { background: #E9D08C; }

    /* Receipt: printed slip with a torn edge */
    .rcpt { position: relative; padding: 22px 24px 30px; background: #F3EEE2; color: #1D2230; border-radius: 6px 6px 0 0;
            -webkit-mask: radial-gradient(9px at 50% 100%, #0000 98%, #000) 50% / 18px 100% repeat-x;
                    mask: radial-gradient(9px at 50% 100%, #0000 98%, #000) 50% / 18px 100% repeat-x;
            transform: rotate(-.6deg); box-shadow: 0 20px 40px rgba(0,0,0,.35); }
    .r-head { display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 12px; border-bottom: 2px dashed rgba(29,34,48,.25); }
    .r-head b { font-size: 1.05rem; }
    .r-head span { font-size: .8rem; color: #6A6455; }
    .rcpt dl { margin: 10px 0 0; }
    .rcpt dl div { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; padding: 9px 0; border-bottom: 1px dotted rgba(29,34,48,.22); }
    .rcpt dt { font-size: .9rem; color: #3C4152; line-height: 1.6; }
    .rcpt dd { margin: 0; font-family: var(--font-head); font-size: 1.12rem; font-weight: 700; direction: ltr; white-space: nowrap; }
    .rcpt dl div.hl dd { color: #9A6A12; }
    .rcpt dd.red { color: #B23A2A; }
    .r-note { margin: 12px 0 0; padding: 10px 12px; background: rgba(154,106,18,.1); border-radius: 8px; font-size: .86rem; line-height: 1.8; color: #5A430E; }
    .r-foot { margin: 12px 0 0; font-size: .75rem; color: #8A8474; text-align: center; letter-spacing: .04em; }

    .next { padding: 24px; border-radius: 20px; border: 1px solid rgba(255,255,255,.1); background: rgba(8,11,19,.6); margin-top: 10px; }
    .next h2 { margin: 0; font-size: 1.35rem; color: #fff; line-height: 1.5; font-weight: 700; }
    .next h2 span { color: #E9D08C; }
    .next p { margin: 10px 0 18px; color: rgba(214,226,240,.72); line-height: 1.9; }
    .next-btns { display: flex; flex-wrap: wrap; gap: 10px; }
    .b-gold, .b-line { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 22px; border-radius: 999px; font-weight: 700; text-decoration: none; transition: transform .2s; }
    .b-gold { background: linear-gradient(135deg, #E9D08C, #C9A25E); color: #0A0F1A; }
    .b-line { border: 1px solid rgba(255,255,255,.22); color: #F4EEDF; font-weight: 600; }
    .b-gold:hover, .b-line:hover { transform: translateY(-2px); }

    .pc-limits { margin-top: 60px; }
    .pc-limits h2 { margin: 0 0 16px; color: #fff; font-size: 1.4rem; font-weight: 700; }
    .pc-limits ul { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
    .pc-limits li { padding: 18px; border-radius: 16px; border: 1px solid rgba(255,255,255,.08); line-height: 1.85; color: rgba(214,226,240,.72); font-size: .92rem; }
    .pc-limits li b { display: block; color: #E9D08C; margin-bottom: 4px; }

    @media (max-width: 980px) {
      .pc-body { grid-template-columns: 1fr; }
      .pc-out { position: static; }
      .pc-limits ul { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 560px) {
      .pc-head { padding-top: 112px; }
      .fld { padding: 16px; }
      .sc button { padding: 10px; } .sc button b { font-size: .8rem; }
      .yr { grid-template-columns: 1fr; gap: 4px; }
      .cells { gap: 3px; } .cell { height: 18px; }
      .pc-limits ul { grid-template-columns: 1fr; }
      .next-btns a { width: 100%; }
      .rcpt { transform: none; }
    }
    @media (prefers-reduced-motion: reduce) { .cell, .fld, .b-gold, .b-line { transition: none; } }
  `],
})
export class PaybackCalculatorComponent implements OnInit, OnDestroy {
  lang = inject(LanguageService);
  private title = inject(Title);
  private meta = inject(Meta);
  private doc = inject(DOCUMENT);

  years = [1, 2, 3, 4, 5];

  fields: Field[] = [
    { key: 'inv', ar: 'رأس المال الذي ستدفعه في البداية', en: 'Capital you pay at the start', hintAr: 'تجهيز المكان، المعدات، الديكور، التراخيص، أول مخزون.', hintEn: 'Fit-out, equipment, licences, first stock.', min: 50000, max: 5000000, step: 10000, unitAr: 'ريال', unitEn: 'SAR' },
    { key: 'rev', ar: 'الإيراد الشهري المتوقع', en: 'Expected monthly revenue', hintAr: 'إجمالي المبيعات في الشهر بعد أن يعمل المشروع بكامل طاقته.', hintEn: 'Total monthly sales once the project runs at full capacity.', min: 10000, max: 2000000, step: 5000, unitAr: 'ريال', unitEn: 'SAR' },
    { key: 'fixed', ar: 'التكاليف الثابتة الشهرية', en: 'Fixed monthly costs', hintAr: 'إيجار، رواتب، كهرباء، اشتراكات. تدفعها مهما كانت المبيعات.', hintEn: 'Rent, salaries, utilities. You pay them whatever you sell.', min: 0, max: 1000000, step: 1000, unitAr: 'ريال', unitEn: 'SAR' },
    { key: 'varp', ar: 'التكلفة المتغيرة من كل مبيعة', en: 'Variable cost per sale', hintAr: 'تكلفة البضاعة أو الخامات والعمولات، كنسبة من سعر البيع.', hintEn: 'Cost of goods and commissions, as a share of the price.', min: 0, max: 95, step: 1, unitAr: '%', unitEn: '%' },
    { key: 'ramp', ar: 'شهور الوصول للتشغيل الكامل', en: 'Months to reach full operation', hintAr: 'المشاريع الجديدة لا تبيع بكامل طاقتها من أول يوم. ضع 0 لو المشروع قائم.', hintEn: 'New projects rarely sell at full capacity on day one. Use 0 for a running business.', min: 0, max: 24, step: 1, unitAr: 'شهر', unitEn: 'mo' },
  ];

  scenarios: { k: Scenario; ar: string; en: string; f: number }[] = [
    { k: 'low', ar: 'متحفظ', en: 'Cautious', f: 0.8 },
    { k: 'base', ar: 'متوقع', en: 'Expected', f: 1 },
    { k: 'high', ar: 'متفائل', en: 'Optimistic', f: 1.2 },
  ];

  v = signal<Record<Field['key'], number>>({ inv: 500000, rev: 120000, fixed: 45000, varp: 40, ramp: 6 });
  scenario = signal<Scenario>('base');

  results = computed(() => {
    const out = {} as Record<Scenario, ReturnType<PaybackCalculatorComponent['run']>>;
    for (const s of this.scenarios) out[s.k] = this.run(s.f);
    return out;
  });
  cur = computed(() => this.results()[this.scenario()]);

  ngOnInit(): void { this.applySeo(); }
  ngOnDestroy(): void { this.doc.getElementById('calc-ld')?.remove(); }

  val(k: Field['key']): number { return this.v()[k]; }

  private run(factor: number) {
    const { inv, rev, fixed, varp, ramp } = this.v();
    const margin = 1 - varp / 100;
    const R = rev * factor;
    let cum = -inv, min = -inv, payback: number | null = null;
    const cells: { m: number; cum: number; depth: number }[] = [];
    for (let m = 1; m <= HORIZON; m++) {
      const share = ramp > 0 ? Math.min(1, m / ramp) : 1;
      cum += R * share * margin - fixed;
      if (cum < min) min = cum;
      if (payback === null && cum >= 0) payback = m;
      cells.push({ m, cum, depth: 0 });
    }
    const floor = Math.min(-1, min);
    for (const c of cells) c.depth = c.cum < 0 ? Math.min(1, c.cum / floor) : 0;
    const monthlyFull = Math.round(R * margin - fixed);
    return {
      payback, cells, monthlyFull,
      breakEven: margin > 0 ? Math.round(fixed / margin) : 0,
      peakCash: Math.round(-min),
      net5: Math.round(cum),
      roi5: inv > 0 ? Math.round((cum / inv) * 100) : 0,
    };
  }

  // ---- input handling ----
  private set(f: Field, n: number): void {
    if (!isFinite(n)) return;
    n = Math.max(f.min, Math.min(f.key === 'varp' ? 95 : 1e9, n));
    this.v.update((o) => ({ ...o, [f.key]: Math.round(n) }));
  }
  slid(f: Field, e: Event): void { this.set(f, +(e.target as HTMLInputElement).value); }
  typed(f: Field, e: Event): void {
    const el = e.target as HTMLInputElement;
    const raw = el.value.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^\d.]/g, '');
    this.set(f, raw ? +raw : f.min);
    el.value = this.fmt(this.val(f.key));
  }
  sel(e: Event): void { (e.target as HTMLInputElement).select(); }
  pct(f: Field): number { return Math.max(0, Math.min(100, ((this.val(f.key) - f.min) / (f.max - f.min)) * 100)); }

  // ---- text helpers ----
  fmt(n: number): string { return Math.round(n).toLocaleString('en-US'); }
  payLabel(m: number | null): string {
    if (!m) return this.lang.isArabic ? 'أكثر من 5 سنوات' : 'Over 5 years';
    return this.lang.isArabic ? `الشهر ${m}` : `Month ${m}`;
  }
  yearsAr(m: number): string {
    const y = Math.floor(m / 12), r = m % 12;
    if (y === 0) return 'أقل من سنة';
    const ys = y === 1 ? 'سنة' : y === 2 ? 'سنتين' : `${y} سنوات`;
    return r === 0 ? ys : `${ys} و${r === 1 ? 'شهر' : r === 2 ? 'شهرين' : r + (r <= 10 ? ' شهور' : ' شهرًا')}`;
  }
  yearsEn(m: number): string {
    const y = Math.floor(m / 12), r = m % 12;
    if (y === 0) return 'less than a year';
    return `${y} year${y > 1 ? 's' : ''}${r ? ` and ${r} month${r > 1 ? 's' : ''}` : ''}`;
  }
  scenarioName(): string { return { low: 'السيناريو المتحفظ (إيراد أقل 20%)', base: 'السيناريو المتوقع', high: 'السيناريو المتفائل (إيراد أعلى 20%)' }[this.scenario()]; }
  scenarioNameEn(): string { return { low: 'Cautious (revenue 20% lower)', base: 'Expected', high: 'Optimistic (revenue 20% higher)' }[this.scenario()]; }
  cellTitle(c: { m: number; cum: number }): string {
    return this.lang.isArabic ? `الشهر ${c.m}: ${this.fmt(c.cum)} ريال` : `Month ${c.m}: ${this.fmt(c.cum)} SAR`;
  }

  waLink(): string {
    const r = this.cur(), x = this.v();
    const pay = r.payback ? `الشهر ${r.payback}` : 'أكثر من 5 سنوات';
    const msg = this.lang.isArabic
      ? `مرحبًا محمد، استخدمت حاسبة الاسترداد في موقعك.\nرأس المال: ${this.fmt(x.inv)} ريال\nالإيراد الشهري المتوقع: ${this.fmt(x.rev)} ريال\nالاسترداد المتوقع: ${pay}\nأرغب في دراسة جدوى تختبر هذه الأرقام.`
      : `Hi Muhammad, I used the payback calculator on your site.\nCapital: ${this.fmt(x.inv)} SAR\nExpected monthly revenue: ${this.fmt(x.rev)} SAR\nPayback: ${r.payback ? 'month ' + r.payback : 'over 5 years'}\nI would like a feasibility study to test these numbers.`;
    return `https://wa.me/${SITE_CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
  }

  private applySeo(): void {
    const ar = this.lang.isArabic;
    const url = `${SITE_CONFIG.siteUrl}/tools/payback-calculator`;
    const t = ar ? 'حاسبة استرداد رأس المال ونقطة التعادل لمشروعك | محمد كردي' : 'Payback & Break-even Calculator for Your Project | Muhammad Kordy';
    const d = ar
      ? 'حاسبة مجانية: اكتب رأس المال والإيراد والتكاليف، واعرف متى تسترد رأس مالك ونقطة التعادل وكم سيولة تحتاج فعلًا لمشروعك في السعودية.'
      : 'Free calculator: enter capital, revenue and costs to see when you get your money back, your break-even point and the cash you really need.';
    this.title.setTitle(t);
    this.meta.updateTag({ name: 'description', content: d });
    this.meta.updateTag({ property: 'og:title', content: t });
    this.meta.updateTag({ property: 'og:description', content: d });
    this.meta.updateTag({ property: 'og:url', content: url });
    let link = this.doc.querySelector('link[rel="canonical"]');
    if (!link) { link = this.doc.createElement('link'); link.setAttribute('rel', 'canonical'); this.doc.head.appendChild(link); }
    link.setAttribute('href', url);
    let ld = this.doc.getElementById('calc-ld');
    if (!ld) { ld = this.doc.createElement('script'); ld.id = 'calc-ld'; ld.setAttribute('type', 'application/ld+json'); this.doc.head.appendChild(ld); }
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'WebApplication', name: t, url, description: d,
      applicationCategory: 'BusinessApplication', operatingSystem: 'Any', inLanguage: ar ? 'ar' : 'en',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'SAR' },
      author: { '@type': 'Person', name: 'Muhammad Kordy', url: SITE_CONFIG.siteUrl },
    });
  }
}
