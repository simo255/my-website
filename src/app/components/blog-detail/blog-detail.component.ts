import { ChangeDetectionStrategy, Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterModule, TitleStrategy } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MarkdownModule, provideMarkdown } from 'ngx-markdown';
import { Subscription } from 'rxjs';
import { BlogService } from '../../services/blogs.service';
import { LanguageService } from '../../services/language.service';
import { LocalizedTitleStrategy } from '../../services/localized-title.strategy';
import { Blog } from '../../interface/blog.model';
import { uiCopy, t } from '../../data/site-data';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, MarkdownModule],
  providers: [provideMarkdown()],
  templateUrl: './blog-detail.component.html',
  styleUrl: './blog-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogDetailComponent implements OnInit, OnDestroy {
  readonly copy = uiCopy;
  readonly langService = inject(LanguageService);
  private readonly titleStrategy = inject(TitleStrategy);
  readonly blog = signal<Blog | null>(null);
  readonly others = signal<Blog[]>([]);
  readonly loading = signal(true);
  private routeSub?: Subscription;
  private requestId = 0;
  private destroyed = false;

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
      const currentPath = this.getCurrentRoutePath();
      this.loading.set(true);
      this.others.set([]);

      if (!slug) {
        this.blog.set(null);
        this.updateArticleTitle(uiCopy.writing.notFoundTitle, currentPath);
        this.loading.set(false);
        window.scrollTo(0, 0);
        return;
      }

      void this.loadArticle(slug, currentRequestId, currentPath);
    });
  }

  private async loadArticle(
    slug: string,
    currentRequestId: number,
    currentPath: string
  ): Promise<void> {
    const blog = await this.blogService.getBySlug(slug);
    if (this.destroyed || currentRequestId !== this.requestId) {
      return;
    }

    this.blog.set(blog);
    this.updateArticleTitle(
      blog ? blog.title : uiCopy.writing.notFoundTitle,
      currentPath
    );
    this.loading.set(false);
    window.scrollTo(0, 0);

    if (!blog) {
      return;
    }

    const all = await this.blogService.getAll();
    if (this.destroyed || currentRequestId !== this.requestId) {
      return;
    }

    this.others.set(all.filter((b) => b.slug !== slug));
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.requestId++;
    this.routeSub?.unsubscribe();
  }

  private getCurrentRoutePath(): string {
    const segments = (this.route.snapshot?.pathFromRoot ?? [])
      .flatMap((r) => r.url)
      .map((s) => s.path);
    return `/${segments.join('/')}`;
  }

  private updateArticleTitle(
    title: string | { en: string; fr: string },
    routePath: string
  ): void {
    if (this.titleStrategy instanceof LocalizedTitleStrategy) {
      this.titleStrategy.setDynamicTitle(title, routePath);
    }
  }

  formatDate(iso: string): string {
    return this.blogService.formatDate(iso, this.lang === 'fr' ? 'fr-CA' : 'en-CA');
  }
}
