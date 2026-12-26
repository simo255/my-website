import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { BlogService } from '../../services/blogs.service';
import { LanguageService } from '../../services/language.service';
import { Blog } from '../../interface/blog.model';
import { uiCopy, t } from '../../data/site-data';

@Component({
  selector: 'app-blogs',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './blogs.component.html',
  styleUrl: './blogs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogsComponent implements OnInit {
  readonly copy = uiCopy;
  readonly langService = inject(LanguageService);
  private readonly title = inject(Title);
  readonly blogs = signal<Blog[]>([]);

  constructor(private blogService: BlogService) {}

  get lang() {
    return this.langService.lang();
  }

  tr(value: { en: string; fr: string }): string {
    return t(value, this.lang);
  }

  async ngOnInit(): Promise<void> {
    this.title.setTitle(this.lang === 'fr' ? 'Notes — Mohamed Bennouna' : 'Writing — Mohamed Bennouna');
    this.blogs.set(await this.blogService.getAll());
  }

  formatDate(iso: string): string {
    return this.blogService.formatDate(iso, this.lang === 'fr' ? 'fr-CA' : 'en-CA');
  }
}
