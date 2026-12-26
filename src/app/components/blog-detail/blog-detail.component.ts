import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MarkdownModule, provideMarkdown } from 'ngx-markdown';
import { Subscription } from 'rxjs';
import { BlogService } from '../../services/blogs.service';
import { LanguageService } from '../../services/language.service';
import { Blog } from '../../interface/blog.model';
import { uiCopy, t } from '../../data/site-data';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, MarkdownModule],
  providers: [provideMarkdown()],
  templateUrl: './blog-detail.component.html',
  styleUrl: './blog-detail.component.scss',
})
export class BlogDetailComponent implements OnInit, OnDestroy {
  readonly copy = uiCopy;
  readonly langService = inject(LanguageService);
  private readonly title = inject(Title);
  blog: Blog | null = null;
  others: Blog[] = [];
  loading = true;
  private routeSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private blogService: BlogService
  ) {}

  get lang() {
    return this.langService.lang();
  }

  tr(value: { en: string; fr: string }): string {
    return t(value, this.lang);
  }

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe(async (params) => {
      const slug = params.get('slug');
      this.loading = true;
      if (slug) {
        this.blog = await this.blogService.getBySlug(slug);
        this.title.setTitle(
          this.blog
            ? `${this.blog.title} — Mohamed Bennouna`
            : 'Article not found — Mohamed Bennouna'
        );
        const all = await this.blogService.getAll();
        this.others = all.filter((b) => b.slug !== slug);
      } else {
        this.blog = null;
        this.others = [];
        this.title.setTitle('Article not found — Mohamed Bennouna');
      }
      this.loading = false;
      window.scrollTo(0, 0);
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  formatDate(iso: string): string {
    return this.blogService.formatDate(iso, this.lang === 'fr' ? 'fr-CA' : 'en-CA');
  }
}
