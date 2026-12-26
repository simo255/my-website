import { ChangeDetectionStrategy, Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogDetailComponent implements OnInit, OnDestroy {
  readonly copy = uiCopy;
  readonly langService = inject(LanguageService);
  private readonly title = inject(Title);
  readonly blog = signal<Blog | null>(null);
  readonly others = signal<Blog[]>([]);
  readonly loading = signal(true);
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
      this.loading.set(true);
      if (slug) {
        const found = await this.blogService.getBySlug(slug);
        this.blog.set(found);
        this.title.setTitle(
          found
            ? `${found.title} — Mohamed Bennouna`
            : 'Article not found — Mohamed Bennouna'
        );
        const all = await this.blogService.getAll();
        this.others.set(all.filter((b) => b.slug !== slug));
      } else {
        this.blog.set(null);
        this.others.set([]);
        this.title.setTitle('Article not found — Mohamed Bennouna');
      }
      this.loading.set(false);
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
