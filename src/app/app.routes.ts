import { RouterModule, Routes } from '@angular/router';
import { ResumeComponent } from './components/resume/resume.component';
import { BlogsComponent } from './components/blogs/blogs.component';
import { NgModule } from '@angular/core';
import { BlogDetailComponent } from './components/blog-detail/blog-detail.component';
import { NotFoundComponent } from './components/not-found/not-found.component';

export const routes: Routes = [
    { path: '', component: ResumeComponent, title: 'home' },
    { path: 'blogs', component: BlogsComponent, title: 'blogs' },
    { path: 'blogs/:slug', component: BlogDetailComponent, title: 'blogDetail' },
    { path: '**', component: NotFoundComponent, title: 'notFound' }
];

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule]
})
export class AppRoutingModule { }