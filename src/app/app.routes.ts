import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
    title: 'Tareas'
  },
  {
    path: 'categories',
    loadComponent: () => import('./categories/categories.page').then((m) => m.CategoriesPage),
    title: 'Categorías'
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'home'
  }
];
