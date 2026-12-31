import { Routes } from '@angular/router';
import { adminGuard, guestGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./public/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./public/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'feasibility',
        data: { tool: 'feasibility' },
        loadComponent: () => import('./public/pages/tool-page.component').then((m) => m.ToolPageComponent),
      },
      {
        path: 'market-pulse',
        data: { tool: 'market-pulse' },
        loadComponent: () => import('./public/pages/tool-page.component').then((m) => m.ToolPageComponent),
      },
      {
        path: 'pulse',
        loadComponent: () => import('./public/pages/markets-pulse.component').then((m) => m.MarketsPulseComponent),
      },
      {
        path: 'guides/choose-feasibility-study-consultant-saudi-arabia',
        loadComponent: () => import('./public/pages/consultant-guide.component').then((m) => m.ConsultantGuideComponent),
      },
      {
        path: 'tools/payback-calculator',
        loadComponent: () => import('./public/pages/payback-calculator.component').then((m) => m.PaybackCalculatorComponent),
      },
      {
        path: 'services/:slug',
        loadComponent: () => import('./public/pages/service-page.component').then((m) => m.ServicePageComponent),
      },
      {
        path: 'insights',
        loadComponent: () => import('./public/pages/insights.component').then((m) => m.InsightsListComponent),
      },
      {
        path: 'insights/:slug',
        loadComponent: () => import('./public/pages/insights.component').then((m) => m.InsightPageComponent),
      },
      {
        path: 'privacy',
        loadComponent: () =>
          import('./public/privacy.component').then((m) => m.PrivacyComponent),
      },
    ],
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./core/report-shell/report-shell.component').then((m) => m.ReportShellComponent),
    children: [
      {
        path: 'commercial',
        loadComponent: () =>
          import('./dashboards/commercial-dashboard.component').then((m) => m.CommercialDashboardComponent),
      },
      {
        path: 'marketing',
        loadComponent: () =>
          import('./dashboards/marketing-dashboard.component').then((m) => m.MarketingDashboardComponent),
      },
      {
        path: 'exhibition-roi',
        loadComponent: () =>
          import('./dashboards/exhibition-roi.component').then((m) => m.ExhibitionRoiComponent),
      },
    ],
  },
  {
    path: 'report',
    loadComponent: () =>
      import('./core/report-shell/report-shell.component').then((m) => m.ReportShellComponent),
    children: [
      {
        path: 'ksa-food-delivery-2025',
        loadComponent: () =>
          import('./public/report-viewer.component').then((m) => m.ReportViewerComponent),
      },
      {
        path: 'egypt-ecommerce-2025',
        loadComponent: () =>
          import('./public/egypt-report.component').then((m) => m.EgyptReportComponent),
      },
      {
        path: 'market-research',
        loadComponent: () =>
          import('./public/market-research-report.component').then((m) => m.MarketResearchReportComponent),
      },
      {
        path: 'feasibility-study',
        loadComponent: () =>
          import('./public/feasibility-study-report.component').then((m) => m.FeasibilityStudyReportComponent),
      },
      {
        path: 'competitive-intelligence',
        loadComponent: () =>
          import('./public/competitive-intel-report.component').then((m) => m.CompetitiveIntelReportComponent),
      },
      {
        path: 'go-to-market',
        loadComponent: () =>
          import('./public/go-to-market-report/go-to-market-report').then((m) => m.GoToMarketReportComponent),
      },
      {
        path: 'retail-expansion',
        loadComponent: () =>
          import('./public/retail-expansion-report/retail-expansion-report').then((m) => m.RetailExpansionReportComponent),
      },
    ],
  },
  {
    path: 'presentation/:id',
    loadComponent: () =>
      import('./public/presentation-viewer/presentation-viewer').then((m) => m.PresentationViewerComponent),
  },
  {
    path: 'budget/:id',
    loadComponent: () =>
      import('./public/budget-viewer/budget-viewer').then((m) => m.BudgetViewerComponent),
  },
  {
    path: 'admin/login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./admin/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./admin/admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./admin/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'stats',
        loadComponent: () =>
          import('./admin/stats-manager.component').then((m) => m.StatsManagerComponent),
      },
      {
        path: 'services',
        loadComponent: () =>
          import('./admin/services-manager.component').then((m) => m.ServicesManagerComponent),
      },
      {
        path: 'projects',
        loadComponent: () =>
          import('./admin/projects-manager.component').then((m) => m.ProjectsManagerComponent),
      },
      {
        path: 'clients',
        loadComponent: () =>
          import('./admin/clients-manager.component').then((m) => m.ClientsManagerComponent),
      },
      {
        path: 'testimonials',
        loadComponent: () =>
          import('./admin/testimonials-manager.component').then((m) => m.TestimonialsManagerComponent),
      },
      {
        path: 'market-pulse',
        loadComponent: () =>
          import('./admin/market-pulse-manager.component').then((m) => m.MarketPulseManagerComponent),
      },
      {
        path: 'messages',
        loadComponent: () =>
          import('./admin/messages-inbox.component').then((m) => m.MessagesInboxComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
