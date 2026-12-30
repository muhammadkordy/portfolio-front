import { Component, OnInit, inject, signal } from '@angular/core';
import { NgIf, NgFor, NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { Project } from '../core/models';

type Draft = Omit<Project, 'id'> & { id?: number };

const VISUALS = [
  { value: 'case-bi', label: 'BI dashboard' },
  { value: 'case-consumer', label: 'Market research' },
  { value: 'case-feasibility', label: 'Feasibility' },
  { value: 'case-budget', label: 'Budget / finance' },
  { value: 'case-gtm', label: 'Go-to-market' },
  { value: 'case-roi', label: 'ROI / exhibitions' },
];

const REPORTS = [
  { value: '', label: '-No report link-' },
  { value: '/dashboard/commercial', label: 'Commercial dashboard' },
  { value: '/dashboard/marketing', label: 'Marketing dashboard' },
  { value: '/dashboard/exhibition-roi', label: 'Exhibition ROI dashboard' },
  { value: '/report/market-research', label: 'Market research report' },
  { value: '/report/feasibility-study', label: 'Feasibility study' },
  { value: '/report/competitive-intelligence', label: 'Competitive intelligence' },
  { value: '/report/go-to-market', label: 'Go-to-market report' },
  { value: '/report/retail-expansion', label: 'Retail expansion report' },
  { value: '/report/egypt-ecommerce-2025', label: 'Egypt e-commerce 2025' },
  { value: '/report/ksa-food-delivery-2025', label: 'KSA food delivery 2025' },
];

@Component({
  selector: 'app-projects-manager',
  imports: [NgIf, NgFor, NgTemplateOutlet, FormsModule],
  styleUrl: './admin.css',
  template: `
    <div class="admin-topbar">
      <div>
        <div class="crumb">Content</div>
        <h1>Command Center · Case Studies</h1>
      </div>
      <div class="admin-actions">
        <button class="btn-add" (click)="addNew()">＋ Add Case Study</button>
      </div>
    </div>

    <p style="opacity:.7;margin:0 0 18px;">
      These appear in the "Command Center" section of the home page, in this order.
      While this list is empty, the site shows its built-in case studies.
      Arabic fields are optional; when empty, the English text is shown in Arabic mode too.
    </p>

    <ng-template #formTpl let-d>
      <div class="admin-form-grid">
        <div class="field"><label>Order</label><input type="number" [(ngModel)]="d.order"></div>
        <div class="field"><label>Active</label><input type="checkbox" [checked]="d.active" (change)="d.active = $any($event.target).checked"></div>
        <div class="field"><label>Category (EN)</label><input [(ngModel)]="d.category" placeholder="Business Intelligence"></div>
        <div class="field"><label>Category (AR)</label><input dir="rtl" [(ngModel)]="d.category_ar"></div>
        <div class="field"><label>Title (EN) *</label><input [(ngModel)]="d.title"></div>
        <div class="field"><label>Title (AR)</label><input dir="rtl" [(ngModel)]="d.title_ar"></div>
        <div class="field field-wide"><label>Description (EN) *</label><textarea rows="3" [(ngModel)]="d.scope"></textarea></div>
        <div class="field field-wide"><label>Description (AR)</label><textarea dir="rtl" rows="3" [(ngModel)]="d.scope_ar"></textarea></div>
        <div class="field"><label>My role (EN)</label><input [(ngModel)]="d.role"></div>
        <div class="field"><label>My role (AR)</label><input dir="rtl" [(ngModel)]="d.role_ar"></div>
        <div class="field"><label>Methods / tools (EN), separate with " · "</label><input [(ngModel)]="d.methods" placeholder="Power BI · DAX · Data Modelling"></div>
        <div class="field"><label>Methods / tools (AR)</label><input dir="rtl" [(ngModel)]="d.methods_ar"></div>
        <div class="field"><label>Measured impact (EN)</label><input [(ngModel)]="d.key_result"></div>
        <div class="field"><label>Measured impact (AR)</label><input dir="rtl" [(ngModel)]="d.key_result_ar"></div>
        <div class="field"><label>Output (EN)</label><input [(ngModel)]="d.output"></div>
        <div class="field"><label>Output (AR)</label><input dir="rtl" [(ngModel)]="d.output_ar"></div>
        <div class="field"><label>Illustration</label>
          <select [(ngModel)]="d.visual"><option *ngFor="let v of visuals" [value]="v.value">{{ v.label }}</option></select>
        </div>
        <div class="field"><label>Icon name</label><input [(ngModel)]="d.icon" placeholder="chart"></div>
        <div class="field field-wide"><label>"View full report" button</label>
          <select [(ngModel)]="d.report_url"><option *ngFor="let r of reports" [value]="r.value">{{ r.label }}</option></select>
        </div>
      </div>
    </ng-template>

    <div class="admin-form-card" *ngIf="newDraft() as d">
      <h3>New Case Study</h3>
      <ng-container *ngTemplateOutlet="formTpl; context: { $implicit: d }"></ng-container>
      <div style="display:flex; gap:12px; justify-content:flex-end; margin-top:12px;">
        <button class="btn-add" style="background:transparent;color:var(--ink);border:1px solid var(--line);" (click)="cancelNew()">Cancel</button>
        <button class="btn-add" (click)="saveNew()">Save</button>
      </div>
    </div>

    <ng-container *ngIf="items().length > 0; else emptyTpl">
      <div class="admin-form-card" *ngFor="let p of items()">
        <h3>#{{ p.order }} · {{ p.title }} <span *ngIf="!p.active" style="opacity:.6">(hidden)</span></h3>
        <ng-container *ngTemplateOutlet="formTpl; context: { $implicit: p }"></ng-container>
        <div class="row-actions" style="justify-content:flex-end; margin-top:12px;">
          <button class="icon-btn success" (click)="save(p)" title="Save">✓</button>
          <button class="icon-btn danger" (click)="remove(p)" title="Delete">×</button>
        </div>
      </div>
    </ng-container>
    <ng-template #emptyTpl><div class="empty-state"><h3>No case studies yet</h3><p>The site is showing its built-in case studies.</p></div></ng-template>
    <div class="toast" *ngIf="toast()" [class.err]="toastErr()">{{ toast() }}</div>
  `,
})
export class ProjectsManagerComponent implements OnInit {
  private api = inject(ApiService);
  visuals = VISUALS;
  reports = REPORTS;
  items = signal<Project[]>([]);
  newDraft = signal<Draft | null>(null);
  toast = signal<string | null>(null);
  toastErr = signal(false);

  ngOnInit(): void { this.reload(); }
  reload(): void { this.api.adminListProjects().subscribe((d) => this.items.set(d)); }
  addNew(): void {
    const maxOrder = Math.max(0, ...this.items().map((p) => p.order));
    this.newDraft.set({
      title: '', scope: '', key_result: '', category: '', role: '', methods: '', output: '',
      title_ar: '', category_ar: '', scope_ar: '', key_result_ar: '', role_ar: '', methods_ar: '', output_ar: '',
      icon: 'document', visual: 'case-bi', report_url: '', order: maxOrder + 1, active: true,
    });
  }
  cancelNew(): void { this.newDraft.set(null); }
  saveNew(): void {
    const d = this.newDraft();
    if (!d || !d.title.trim() || !d.scope.trim()) { this.flash('Title and description (English) are required.', true); return; }
    this.api.adminCreateProject(d).subscribe({
      next: () => { this.cancelNew(); this.reload(); this.flash('Case study created.'); },
      error: () => this.flash('Failed to create.', true),
    });
  }
  save(p: Project): void {
    this.api.adminUpdateProject(p.id, p).subscribe({
      next: () => this.flash('Saved.'),
      error: () => this.flash('Save failed.', true),
    });
  }
  remove(p: Project): void {
    if (!confirm(`Delete "${p.title}"?`)) return;
    this.api.adminDeleteProject(p.id).subscribe({
      next: () => { this.reload(); this.flash('Deleted.'); },
      error: () => this.flash('Delete failed.', true),
    });
  }
  private flash(msg: string, err = false): void {
    this.toastErr.set(err); this.toast.set(msg);
    setTimeout(() => this.toast.set(null), 2400);
  }
}
