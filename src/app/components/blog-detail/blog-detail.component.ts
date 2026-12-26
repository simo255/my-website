import { ChangeDetectionStrategy, Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterModule, TitleStrategy } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MarkdownModule } from 'ngx-markdown';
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
  private loadRequestId = 0;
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
    this.routeSub = this.route.paramMap.subscribe(async (params) => {
      const requestId = ++this.loadRequestId;
      const slug = params.get('slug');
      const currentPath = this.getCurrentRoutePath();
      this.loading.set(true);
      if (slug) {
        const found = await this.blogService.getBySlug(slug);
        if (this.destroyed || requestId !== this.loadRequestId) return;
        this.blog.set(found);
        this.updateArticleTitle(
          found ? found.title : uiCopy.writing.notFoundTitle,
          currentPath
        );
        const all = await this.blogService.getAll();
        if (this.destroyed || requestId !== this.loadRequestId) return;
        this.others.set(all.filter((b) => b.slug !== slug));
      } else {
        this.blog.set(null);
        this.others.set([]);
        this.updateArticleTitle(uiCopy.writing.notFoundTitle, currentPath);
      }
      this.loading.set(false);
      window.scrollTo(0, 0);
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.routeSub?.unsubscribe();
  }

  private getCurrentRoutePath(): string {
    const segments = this.route.snapshot.pathFromRoot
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
