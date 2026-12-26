import { importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { MarkdownModule } from 'ngx-markdown';
import { of } from 'rxjs';

import { BlogDetailComponent } from './blog-detail.component';
import { BlogService, formatBlogDate } from '../../services/blogs.service';
import { Blog } from '../../interface/blog.model';

describe('BlogDetailComponent', () => {
  let component: BlogDetailComponent;
  let fixture: ComponentFixture<BlogDetailComponent>;

  const mainPost: Blog = {
    title: 'Main Article',
    slug: 'main-article',
    date: '2025-07-06',
    tags: ['AI', 'Writing'],
    tagsLabel: 'AI · Writing',
    excerpt: 'Main excerpt.',
    content: 'Hello **world**.',
  };

  const otherPost: Blog = {
    title: 'Other Article',
    slug: 'other-article',
    date: '2025-06-01',
    tags: ['Finance'],
    tagsLabel: 'Finance',
    excerpt: 'Other excerpt.',
    content: 'Other content.',
  };

  const mockBlogService = {
    getBySlug: (slug: string) => Promise.resolve(slug === 'main-article' ? mainPost : null),
    getAll: () => Promise.resolve([mainPost, otherPost]),
    formatDate: (iso: string, locale = 'en-CA') => formatBlogDate(iso, locale),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BlogDetailComponent],
      providers: [
        provideRouter([]),
        importProvidersFrom(MarkdownModule.forRoot()),
        { provide: BlogService, useValue: mockBlogService },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ slug: 'main-article' })),
            snapshot: {
              pathFromRoot: [{ url: [{ path: 'blogs' }, { path: 'main-article' }] }],
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BlogDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create and render article details and others via signals', () => {
    expect(component).toBeTruthy();
    expect(component.loading()).toBeFalse();
    expect(component.blog()?.slug).toBe('main-article');
    expect(component.others().length).toBe(1);

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Main Article');
    expect(text).toContain('AI · Writing');
    expect(text).toContain('Other Article');
  });
});
