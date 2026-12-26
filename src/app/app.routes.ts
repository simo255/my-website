import { Routes } from '@angular/router';
import { ResumeComponent } from './components/resume/resume.component';

export const routes: Routes = [
  { path: '', component: ResumeComponent, title: 'home' },
  {
    path: 'blogs',
    title: 'blogs',
    loadComponent: () =>
      import('./components/blogs/blogs.component').then(
        (m) => m.BlogsComponent
      ),
  },
  {
    path: 'blogs/:slug',
    title: 'blogDetail',
    loadComponent: () =>
      import('./components/blog-detail/blog-detail.component').then(
        (m) => m.BlogDetailComponent
      ),
  },
  {
    path: '**',
    title: 'notFound',
    loadComponent: () =>
      import('./components/not-found/not-found.component').then(
        (m) => m.NotFoundComponent
      ),
  },
];
