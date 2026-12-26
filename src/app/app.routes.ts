import { RouterModule, Routes } from '@angular/router';
import { ResumeComponent } from './components/resume/resume.component';
import { BlogsComponent } from './components/blogs/blogs.component';
import { NgModule } from '@angular/core';
import { BlogDetailComponent } from './components/blog-detail/blog-detail.component';
import { NotFoundComponent } from './components/not-found/not-found.component';

export const routes: Routes = [
    { path: '', component: ResumeComponent },
    { path: 'blogs', component: BlogsComponent },
    { path: 'blogs/:slug', component: BlogDetailComponent },
    { path: '**', component: NotFoundComponent }
];

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule]
})
export class AppRoutingModule { }