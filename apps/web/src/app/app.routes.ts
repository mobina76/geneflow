import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingComponent) },
  {
    path: 'app',
    loadComponent: () => import('./layout/app-shell.component').then(m => m.AppShellComponent),
    children: [
      { path: 'dashboard', title: 'Dashboard · GeneFlow', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'projects', title: 'Projects · GeneFlow', loadComponent: () => import('./features/projects/projects.component').then(m => m.ProjectsComponent) },
      { path: 'samples', title: 'Samples · GeneFlow', loadComponent: () => import('./features/samples/samples.component').then(m => m.SamplesComponent) },
      { path: 'analyzer', title: 'DNA Analyzer · GeneFlow', loadComponent: () => import('./features/analyzer/analyzer.component').then(m => m.AnalyzerComponent) },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' }
    ]
  },
  { path: '**', redirectTo: '' }
];
