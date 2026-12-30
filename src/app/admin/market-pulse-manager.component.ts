import { Component, OnInit, inject, signal } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { MarketPulse, PulseCity, PulseMover, PulseSector } from '../core/models';

type Draft = Omit<MarketPulse, 'id'> & { id?: number };

/**
 * Weekly "Saudi Market Pulse" episodes. Each Tuesday SAMA publishes the weekly POS report:
 * add a new episode, type the headline numbers from the PDF, then press "Write script with AI".
 */
@Component({
  selector: 'app-market-pulse-manager',
  imports: [NgIf, NgFor, FormsModule],
  styleUrl: './admin.css',
  template: `
    <div class="admin-topbar">
      <div>
        <div class="crumb">Content</div>
        <h1>Saudi Market Pulse</h1>
      </div>
      <div class="admin-actions">
        <a class="btn-add" style="background:transparent;color:var(--ink);border:1px solid var(--line);text-decoration:none;"
           href="https://www.sama.gov.sa/ar-sa/EconomicReports/Pages/database.aspx" target="_blank" rel="noopener">SAMA statistics ↗</a>
        <button class="btn-add" (click)="newEpisode()">＋ New episode</button>
      </div>
    </div>

    <p style="color:var(--muted);margin:0 0 18px;max-width:780px;line-height:1.7;">
      SAMA publishes the report every Tuesday. Copy the totals, the top sectors and the cities from the PDF
      (values are in SAR thousand in the PDF; type them here in SAR billion, e.g. 15,924,134 → 15.92).
      Then save and press <b>Write script with AI</b>. Always read the script before publishing.
    </p>

    <table class="admin-table" *ngIf="list().length">
      <thead><tr><th style="width:80px;">#</th><th>Week</th><th style="width:150px;">Total (SAR bn)</th><th style="width:90px;">Published</th><th style="width:160px;">Actions</th></tr></thead>
      <tbody>
        <tr *ngFor="let p of list()">
          <td>{{ p.episode_no }}</td>
          <td>{{ p.week_start }} → {{ p.week_end }}</td>
          <td>{{ p.total_value_bn }}</td>
          <td>{{ p.published ? 'Yes' : 'No' }}</td>
          <td><div class="row-actions">
            <button class="icon-btn success" (click)="edit(p)" title="Edit">✎</button>
            <button class="icon-btn danger" (click)="remove(p)" title="Delete">×</button>
          </div></td>
        </tr>
      </tbody>
    </table>

    <div class="admin-form-card" *ngIf="d() as e" style="margin-top:20px;">
      <h3>{{ e.id ? 'Edit episode ' + e.episode_no : 'New episode' }}</h3>
      <div class="admin-form-grid">
        <div class="field"><label>Episode #</label><input type="number" [(ngModel)]="e.episode_no"></div>
        <div class="field"><label>Week start</label><input type="date" [(ngModel)]="e.week_start"></div>
        <div class="field"><label>Week end</label><input type="date" [(ngModel)]="e.week_end"></div>
        <div class="field"><label>Total value (SAR bn)</label><input type="number" step="0.01" [(ngModel)]="e.total_value_bn"></div>
        <div class="field"><label>Previous week value (SAR bn)</label><input type="number" step="0.01" [(ngModel)]="e.prev_value_bn"></div>
        <div class="field"><label>Transactions (million)</label><input type="number" step="0.1" [(ngModel)]="e.transactions_m"></div>
        <div class="field"><label>Previous week transactions (million)</label><input type="number" step="0.1" [(ngModel)]="e.prev_transactions_m"></div>
        <div class="field-wide"><label>Source URL (the SAMA PDF)</label><input [(ngModel)]="e.source_url"></div>

        <div class="field-wide">
          <label>Top sectors, Arabic name · English name · value (SAR bn) · weekly change %</label>
          <div *ngFor="let s of e.sectors; let i = index" style="display:grid;grid-template-columns:1fr 1fr 110px 110px 40px;gap:8px;margin-bottom:6px;">
            <input dir="rtl" [(ngModel)]="s.name_ar" placeholder="الأغذية والمشروبات"><input [(ngModel)]="s.name_en" placeholder="Food & beverages">
            <input type="number" step="0.01" [(ngModel)]="s.value_bn"><input type="number" step="0.1" [(ngModel)]="s.change_pct">
            <button class="icon-btn danger" (click)="e.sectors!.splice(i, 1)">×</button>
          </div>
          <button class="btn-add" style="background:transparent;color:var(--ink);border:1px solid var(--line);" (click)="e.sectors!.push(blankSector())">＋ Sector</button>
        </div>

        <div class="field-wide">
          <label>Biggest moves, Arabic name · English name · weekly change %</label>
          <div *ngFor="let m of e.movers; let i = index" style="display:grid;grid-template-columns:1fr 1fr 110px 40px;gap:8px;margin-bottom:6px;">
            <input dir="rtl" [(ngModel)]="m.name_ar"><input [(ngModel)]="m.name_en">
            <input type="number" step="0.1" [(ngModel)]="m.change_pct">
            <button class="icon-btn danger" (click)="e.movers!.splice(i, 1)">×</button>
          </div>
          <button class="btn-add" style="background:transparent;color:var(--ink);border:1px solid var(--line);" (click)="e.movers!.push(blankMover())">＋ Move</button>
        </div>

        <div class="field-wide">
          <label>Cities, Arabic name · English name · value (SAR bn) · share of total %</label>
          <div *ngFor="let c of e.cities; let i = index" style="display:grid;grid-template-columns:1fr 1fr 110px 110px 40px;gap:8px;margin-bottom:6px;">
            <input dir="rtl" [(ngModel)]="c.name_ar"><input [(ngModel)]="c.name_en">
            <input type="number" step="0.01" [(ngModel)]="c.value_bn"><input type="number" step="0.1" [(ngModel)]="c.share_pct">
            <button class="icon-btn danger" (click)="e.cities!.splice(i, 1)">×</button>
          </div>
          <button class="btn-add" style="background:transparent;color:var(--ink);border:1px solid var(--line);" (click)="e.cities!.push(blankCity())">＋ City</button>
        </div>

        <div class="field-wide"><label>Script, Arabic (Saudi dialect)</label><textarea dir="rtl" rows="10" [(ngModel)]="e.script_ar"></textarea></div>
        <div class="field-wide"><label>Script, English</label><textarea rows="7" [(ngModel)]="e.script_en"></textarea></div>
        <div class="field-wide" *ngIf="e.audio_url">
          <label>Voice recording (ElevenLabs)</label>
          <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
            <audio controls [src]="e.audio_url" style="max-width:100%;"></audio>
            <button class="icon-btn danger" title="Remove the recording" (click)="removeAudio(e)">×</button>
          </div>
          <small style="color:var(--muted);">If you change the script, press "Make voice" again so the recording matches it.</small>
        </div>
        <div class="field"><label><input type="checkbox" [(ngModel)]="e.published"> Published on the website</label></div>

        <div class="field-wide" style="display:flex;gap:12px;justify-content:flex-end;flex-wrap:wrap;">
          <button class="btn-add" style="background:transparent;color:var(--ink);border:1px solid var(--line);" (click)="d.set(null)">Close</button>
          <button class="btn-add" style="background:transparent;color:var(--ink);border:1px solid var(--line);" [disabled]="!e.id || writing()" (click)="writeScript(e)"
                  [title]="e.id ? '' : 'Save the episode first'">{{ writing() ? 'Writing…' : '✦ Write script with AI' }}</button>
          <button class="btn-add" style="background:transparent;color:var(--ink);border:1px solid var(--line);" [disabled]="!e.id || voicing()" (click)="makeAudio(e)"
                  [title]="e.id ? '' : 'Save the episode first'">{{ voicing() ? 'Recording…' : '🎙 Make voice (ElevenLabs)' }}</button>
          <button class="btn-add" (click)="save(e)">Save</button>
        </div>
      </div>
    </div>

    <div class="toast" *ngIf="toast()" [class.err]="toastErr()">{{ toast() }}</div>
  `,
})
export class MarketPulseManagerComponent implements OnInit {
  private api = inject(ApiService);

  list = signal<MarketPulse[]>([]);
  d = signal<Draft | null>(null);
  writing = signal(false);
  voicing = signal(false);
  toast = signal<string | null>(null);
  toastErr = signal(false);

  ngOnInit(): void { this.reload(); }

  reload(): void { this.api.adminListPulses().subscribe(l => this.list.set(l)); }

  blankSector(): PulseSector { return { name_ar: '', name_en: '', value_bn: 0, change_pct: null }; }
  blankMover(): PulseMover { return { name_ar: '', name_en: '', change_pct: 0 }; }
  blankCity(): PulseCity { return { name_ar: '', name_en: '', value_bn: 0, share_pct: null }; }

  newEpisode(): void {
    const last = this.list()[0];
    const addDays = (s: string, n: number) => { const t = new Date(s.slice(0, 10) + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
    this.d.set({
      episode_no: last ? last.episode_no + 1 : 1,
      week_start: last ? addDays(last.week_end, 1) : '',
      week_end: last ? addDays(last.week_end, 7) : '',
      total_value_bn: 0,
      prev_value_bn: last ? last.total_value_bn : null,
      transactions_m: 0,
      prev_transactions_m: last ? last.transactions_m : null,
      sectors: [this.blankSector()],
      movers: [],
      cities: [this.blankCity()],
      script_ar: '',
      script_en: '',
      source_url: '',
      published: false,
    });
  }

  edit(p: MarketPulse): void {
    this.d.set(JSON.parse(JSON.stringify({
      ...p, week_start: p.week_start.slice(0, 10), week_end: p.week_end.slice(0, 10),
      sectors: p.sectors ?? [], movers: p.movers ?? [], cities: p.cities ?? [],
    })));
  }

  save(e: Draft): void {
    const body = { ...e, source_url: e.source_url || null };
    const req = e.id ? this.api.adminUpdatePulse(e.id, body) : this.api.adminCreatePulse(body);
    req.subscribe({
      next: saved => { this.edit(saved); this.reload(); this.flash('Saved.'); },
      error: err => this.flash(this.firstError(err) || 'Save failed.', true),
    });
  }

  writeScript(e: Draft): void {
    if (!e.id) return;
    this.writing.set(true);
    this.api.adminPulseScript(e.id).subscribe({
      next: saved => { this.writing.set(false); this.edit(saved); this.flash('Script written. Read it before publishing.'); },
      error: err => { this.writing.set(false); this.flash(err?.error?.message || 'The AI could not write the script.', true); },
    });
  }

  makeAudio(e: Draft): void {
    if (!e.id) return;
    this.voicing.set(true);
    this.api.adminPulseAudio(e.id).subscribe({
      next: saved => { this.voicing.set(false); this.edit(saved); this.flash('Voice recorded. Listen to it before publishing.'); },
      error: err => { this.voicing.set(false); this.flash(err?.error?.message || 'Could not make the voice.', true); },
    });
  }

  removeAudio(e: Draft): void {
    if (!e.id || !confirm('Remove this recording? The site will use the browser voice instead.')) return;
    this.api.adminPulseRemoveAudio(e.id).subscribe({
      next: saved => { this.edit(saved); this.flash('Recording removed.'); },
      error: () => this.flash('Could not remove the recording.', true),
    });
  }

  remove(p: MarketPulse): void {
    if (!confirm(`Delete episode ${p.episode_no}?`)) return;
    this.api.adminDeletePulse(p.id).subscribe({
      next: () => { if (this.d()?.id === p.id) this.d.set(null); this.reload(); this.flash('Deleted.'); },
      error: () => this.flash('Delete failed.', true),
    });
  }

  private firstError(err: any): string | null {
    const errors = err?.error?.errors;
    if (errors) { const k = Object.keys(errors)[0]; return `${k}: ${errors[k][0]}`; }
    return err?.error?.message ?? null;
  }

  private flash(msg: string, err = false): void {
    this.toastErr.set(err);
    this.toast.set(msg);
    setTimeout(() => this.toast.set(null), 3200);
  }
}
