import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { provideMarkdown } from 'ngx-markdown';
import { BlogDetailComponent } from './blog-detail.component';
import { BlogService } from '../../services/blogs.service';

describe('BlogDetailComponent', () => {
  let fixture: ComponentFixture<BlogDetailComponent>;

  beforeEach(async () => {
    const mockBlogService = {
      getBySlug: () =>
        Promise.resolve({
          slug: 'sample-post',
          title: 'Sample Post',
          date: '2026-01-01',
          excerpt: 'Sample excerpt',
          content: 'Hello world',
          tags: ['Tech'],
        }),
      getAll: () => Promise.resolve([]),
      formatDate: () => '1 Jan 2026',
    };

    await TestBed.configureTestingModule({
      imports: [BlogDetailComponent],
      providers: [
        provideRouter([]),
        provideMarkdown(),
        { provide: BlogService, useValue: mockBlogService },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ slug: 'sample-post' })),
            snapshot: {
              pathFromRoot: [{ url: [{ path: 'blogs' }, { path: 'sample-post' }] }],
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BlogDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should mark the decorative back-icon SVG as aria-hidden="true"', () => {
    const el: HTMLElement = fixture.nativeElement;
    const backIcon = el.querySelector('svg.back-icon');
    expect(backIcon).toBeTruthy();
    expect(backIcon?.getAttribute('aria-hidden')).toBe('true');
  });
});
