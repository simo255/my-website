import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MarkdownModule } from 'ngx-markdown';
import { Subscription } from 'rxjs';
import { BlogService } from '../../services/blogs.service';
import { LanguageService } from '../../services/language.service';
import { Blog } from '../../interface/blog.model';
import { uiCopy, t } from '../../data/site-data';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, MarkdownModule],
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
  private requestId = 0;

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
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const currentRequestId = ++this.requestId;
      const slug = params.get('slug');
      this.loading = true;
      this.others = [];

      if (!slug) {
        this.blog = null;
        this.title.setTitle('Article not found — Mohamed Bennouna');
        this.loading = false;
        window.scrollTo(0, 0);
        return;
      }

      void this.loadArticle(slug, currentRequestId);
    });
  }

  private async loadArticle(slug: string, currentRequestId: number): Promise<void> {
    const blog = await this.blogService.getBySlug(slug);
    if (currentRequestId !== this.requestId) {
      return;
    }

    this.blog = blog;
    this.title.setTitle(
      this.blog
        ? `${this.blog.title} — Mohamed Bennouna`
        : 'Article not found — Mohamed Bennouna'
    );
    this.loading = false;
    window.scrollTo(0, 0);

    if (!this.blog) {
      return;
    }

    const all = await this.blogService.getAll();
    if (currentRequestId !== this.requestId) {
      return;
    }

    this.others = all.filter((b) => b.slug !== slug);
  }

  ngOnDestroy(): void {
    this.requestId++;
    this.routeSub?.unsubscribe();
  }

  formatDate(iso: string): string {
    return this.blogService.formatDate(iso, this.lang === 'fr' ? 'fr-CA' : 'en-CA');
  }
}
