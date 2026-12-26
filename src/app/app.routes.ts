import { Routes } from '@angular/router';
import { ResumeComponent } from './components/resume/resume.component';

export const routes: Routes = [
  { path: '', component: ResumeComponent },
  {
    path: 'blogs',
    loadComponent: () =>
      import('./components/blogs/blogs.component').then(
        (m) => m.BlogsComponent
      ),
  },
  {
    path: 'blogs/:slug',
    loadComponent: () =>
      import('./components/blog-detail/blog-detail.component').then(
        (m) => m.BlogDetailComponent
      ),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./components/not-found/not-found.component').then(
        (m) => m.NotFoundComponent
      ),
  },
];