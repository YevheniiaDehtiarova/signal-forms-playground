import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'basics' },
  {
    path: 'basics',
    loadComponent: () => import('./signal-basics/login-form').then((m) => m.LoginForm),
  },
  {
    path: 'legacy/reactive',
    loadComponent: () =>
      import('./legacy/reactive-profile/reactive-profile').then((m) => m.ReactiveProfile),
  },
  {
    path: 'legacy/template',
    loadComponent: () =>
      import('./legacy/template-contact/template-contact').then((m) => m.TemplateContact),
  },
  {
    path: 'migrated/contact',
    loadComponent: () => import('./migrated/contact/contact').then((m) => m.Contact),
  },
  {
    path: 'migrated/profile',
    loadComponent: () => import('./migrated/profile/profile').then((m) => m.Profile),
  },
  {
    path: 'migrated/contacts',
    loadComponent: () => import('./migrated/contact/contact-list').then((m) => m.ContactList),
  },
];
