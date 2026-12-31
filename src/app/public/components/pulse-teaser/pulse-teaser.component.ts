import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../core/language.service';
import { PULSE_COUNTRIES, PULSE_UPDATED } from '../../../core/pulse/markets';

/** Home band that points to /pulse: one card per country with its headline and lead number. */
@Component({
  selector: 'app-pulse-teaser',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="pt" id="pulse" dir="rtl">
      <svg class="pt-line" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 50 H420 L450 50 L470 14 L492 70 L512 30 L530 50 H780 L800 50 L815 32 L832 60 L848 50 H1200" />
      </svg>
      <div class="pt-wrap">
        <div class="pt-head">
          <div>
            <h2>نبض الأسواق العربية</h2>
            <p>أحدث الأرقام الرسمية لأربع أسواق، وتحت كل رقم شرح بلهجة أهل البلد: ماذا يعني لصاحب المشروع.</p>
          </div>
          <a class="pt-all" routerLink="/pulse">افتح نبض الأسواق ←</a>
        </div>
        <div class="pt-grid">
          @for (c of cards; track c.code) {
            <a class="pt-card" routerLink="/pulse" [queryParams]="{ c: c.code }">
              <span class="pt-c"><b>{{ c.name }}</b><small>{{ c.hello }}</small></span>
              <strong class="pt-v" dir="ltr">{{ c.m.value }}@if (c.m.unit) {<em> {{ c.m.unit }}</em>}</strong>
              <span class="pt-l">{{ c.m.label }}</span>
              <span class="pt-h">{{ c.headline }}</span>
              <small class="pt-p">{{ c.m.period }}</small>
            </a>
          }
        </div>
        <p class="pt-up">آخر تحديث: {{ updated }} · يتحدّث كل شهر</p>
      </div>
    </section>
  `,
  styles: [`
    .pt { position: relative; overflow: hidden; padding: 72px 0 56px; background: linear-gradient(180deg, #070A12, #0B1220 60%, #070A12); border-block: 1px solid rgba(25,227,193,.14); }
    .pt-line { position: absolute; inset: 18px 0 auto; width: 100%; height: 80px; opacity: .55; }
    .pt-line path { fill: none; stroke: #19E3C1; stroke-width: 2; stroke-dasharray: 1600; stroke-dashoffset: 1600; animation: pt-draw 3.2s ease-out .3s forwards; }
    @keyframes pt-draw { to { stroke-dashoffset: 0; } }
    .pt-wrap { position: relative; max-width: 1240px; margin: 0 auto; padding: 0 20px; }
    .pt-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; margin: 40px 0 26px; }
    .pt-head h2 { margin: 0 0 8px; font-size: clamp(2rem, 4.4vw, 3.2rem); line-height: 1.1; color: #E9D08C; }
    .pt-head p { margin: 0; max-width: 620px; color: #C9D4E2; font-size: 1.05rem; line-height: 1.8; }
    .pt-all { flex: none; padding: 12px 22px; border-radius: 999px; background: #E9D08C; color: #0A0F1A; font-weight: 800; text-decoration: none; }
    .pt-all:hover { background: #F0DCA4; }
    .pt-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
    .pt-card { display: flex; flex-direction: column; gap: 6px; padding: 18px; border-radius: 18px; text-decoration: none; color: #ECE8DF;
               background: rgba(255,255,255,.03); border: 1px solid rgba(233,208,140,.16); transition: border-color .2s, transform .2s, background .2s; }
    .pt-card:hover { border-color: rgba(233,208,140,.6); background: rgba(233,208,140,.06); transform: translateY(-3px); }
    .pt-c { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
    .pt-c b { font-size: 1.15rem; color: #fff; } .pt-c small { color: #19E3C1; font-size: .82rem; }
    .pt-v { margin-top: 6px; font-family: 'mkNum', var(--font-mono); font-size: 2.4rem; line-height: 1; color: #E9D08C; text-align: end; }
    .pt-v em { font-style: normal; font-size: .85rem; color: #C9D4E2; }
    .pt-l { font-size: .84rem; color: #C9D4E2; line-height: 1.6; }
    .pt-h { margin-top: 6px; padding-top: 10px; border-top: 1px dashed rgba(233,208,140,.2); font-size: .95rem; line-height: 1.7; color: #fff; }
    .pt-p { margin-top: auto; color: rgba(214,226,240,.55); font-size: .72rem; }
    .pt-up { margin: 18px 0 0; color: rgba(214,226,240,.55); font-size: .8rem; }
    @media (max-width: 1000px) { .pt-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 560px) { .pt-grid { grid-template-columns: minmax(0, 1fr); } .pt { padding: 56px 0 44px; } }
    @media (prefers-reduced-motion: reduce) { .pt-line path { animation: none; stroke-dashoffset: 0; } .pt-card { transition: none; } }
  `],
})
export class PulseTeaserComponent {
  lang = inject(LanguageService);
  updated = PULSE_UPDATED.ar;
  cards = PULSE_COUNTRIES.map((c) => ({ code: c.code, name: c.name, hello: c.hello, headline: c.headline, m: c.metrics[0] }));
}
