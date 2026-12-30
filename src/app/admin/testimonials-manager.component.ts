import { Component, OnInit, inject, signal } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { Testimonial } from '../core/models';

type Row = Testimonial & { photoFile?: File | null };

/**
 * Real client testimonials. A testimonial shows on the site only when it is Active
 * AND "Client agreed to publish" is ticked, never publish a quote without written permission.
 */
@Component({
  selector: 'app-testimonials-manager',
  imports: [NgIf, NgFor, FormsModule],
  styleUrl: './admin.css',
  template: `
    <div class="admin-topbar">
      <div>
        <div class="crumb">Content</div>
        <h1>Client Testimonials</h1>
      </div>
      <div class="admin-actions">
        <button class="btn-add" (click)="addNew()">＋ Add Testimonial</button>
      </div>
    </div>

    <p style="color:var(--muted); margin:-6px 0 18px; max-width:760px; line-height:1.7;">
      Add only real quotes, with the person's name, job title and written permission.
      A testimonial appears on the site only when <b>Active</b> and <b>Client agreed to publish</b> are both ticked.
      Until the first one is published, the site shows a "talk to a past client" card instead.
    </p>

    <div class="admin-form-card" *ngFor="let t of drafts(); let i = index">
      <h3>{{ t.id ? t.name : 'New testimonial' }}</h3>
      <div class="admin-form-grid">
        <div class="field"><label>Name</label><input [(ngModel)]="t.name" placeholder="e.g. Ahmed Ali"></div>
        <div class="field"><label>Job title</label><input [(ngModel)]="t.role" placeholder="e.g. Marketing Director"></div>
        <div class="field"><label>Company</label><input [(ngModel)]="t.company" placeholder="e.g. Egyptian Cotton Hub"></div>
        <div class="field"><label>Order</label><input type="number" [(ngModel)]="t.order"></div>
        <div class="field field-wide"><label>Quote (Arabic)</label><textarea rows="3" dir="rtl" [(ngModel)]="t.quote_ar"></textarea></div>
        <div class="field field-wide"><label>Quote (English, optional)</label><textarea rows="3" [(ngModel)]="t.quote_en"></textarea></div>
        <div class="field field-wide">
          <label>Photo (optional, max 2MB)</label>
          <img *ngIf="t.photo_url" [src]="t.photo_url" alt="" style="height:48px;width:48px;border-radius:50%;object-fit:cover;margin-bottom:6px;">
          <input type="file" accept="image/*" (change)="onFile($event, t)">
        </div>
        <div class="field"><label><input type="checkbox" [(ngModel)]="t.consent"> Client agreed to publish</label></div>
        <div class="field"><label><input type="checkbox" [(ngModel)]="t.active"> Active</label></div>
        <div class="field-wide" style="display:flex; gap:12px; justify-content:flex-end;">
          <button *ngIf="t.id" class="btn-add" style="background:transparent;color:#e5484d;border:1px solid var(--line);" (click)="remove(t)">Delete</button>
          <button *ngIf="!t.id" class="btn-add" style="background:transparent;color:var(--ink);border:1px solid var(--line);" (click)="cancel(i)">Cancel</button>
          <button class="btn-add" (click)="save(t)">Save</button>
        </div>
      </div>
    </div>

    <div class="empty-state" *ngIf="drafts().length === 0"><h3>No testimonials yet</h3><p>Ask 2–3 past clients for a short quote in Arabic, then add them here.</p></div>
    <div class="toast" *ngIf="toast()" [class.err]="toastErr()">{{ toast() }}</div>
  `,
})
export class TestimonialsManagerComponent implements OnInit {
  private api = inject(ApiService);
  drafts = signal<Row[]>([]);
  toast = signal<string | null>(null);
  toastErr = signal(false);

  ngOnInit(): void { this.reload(); }
  reload(): void { this.api.adminListTestimonials().subscribe((d) => this.drafts.set(d.map((x) => ({ ...x })))); }

  addNew(): void {
    const max = Math.max(0, ...this.drafts().map((t) => t.order || 0));
    this.drafts.update((l) => [{ id: 0, name: '', role: '', company: '', quote_ar: '', quote_en: '', photo_url: null, consent: false, active: true, order: max + 1 }, ...l]);
  }
  cancel(i: number): void { this.drafts.update((l) => l.filter((_, k) => k !== i)); }
  onFile(ev: Event, t: Row): void { t.photoFile = (ev.target as HTMLInputElement).files?.[0] ?? null; }

  save(t: Row): void {
    if (!t.name?.trim() || !(t.quote_ar?.trim() || t.quote_en?.trim())) { this.flash('Name and a quote are required.', true); return; }
    const f = new FormData();
    f.append('name', t.name);
    f.append('role', t.role ?? '');
    f.append('company', t.company ?? '');
    f.append('quote_ar', t.quote_ar ?? '');
    f.append('quote_en', t.quote_en ?? '');
    f.append('order', String(t.order ?? 0));
    f.append('consent', t.consent ? '1' : '0');
    f.append('active', t.active ? '1' : '0');
    if (t.photoFile) f.append('photo', t.photoFile);
    const req = t.id ? this.api.adminUpdateTestimonial(t.id, f) : this.api.adminCreateTestimonial(f);
    req.subscribe({ next: () => { this.reload(); this.flash('Saved.'); }, error: () => this.flash('Save failed.', true) });
  }

  remove(t: Row): void {
    if (!confirm(`Delete the testimonial from "${t.name}"?`)) return;
    this.api.adminDeleteTestimonial(t.id).subscribe({ next: () => { this.reload(); this.flash('Deleted.'); }, error: () => this.flash('Delete failed.', true) });
  }

  private flash(msg: string, err = false): void {
    this.toast.set(msg); this.toastErr.set(err);
    setTimeout(() => this.toast.set(null), 2500);
  }
}
