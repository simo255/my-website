import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { BlogsComponent } from './blogs.component';
import { BlogService, formatBlogDate } from '../../services/blogs.service';
import { Blog } from '../../interface/blog.model';

describe('BlogsComponent', () => {
  let component: BlogsComponent;
  let fixture: ComponentFixture<BlogsComponent>;

  const mockPosts: Blog[] = [
    {
      title: 'Sample Note',
      slug: 'sample-note',
      date: '2025-07-06',
      tags: ['AI', 'Systems'],
      tagsLabel: 'AI · Systems',
      excerpt: 'Short excerpt.',
      content: 'Body content.',
    },
  ];

  const mockBlogService = {
    getAll: () => Promise.resolve(mockPosts),
    formatDate: (iso: string, locale = 'en-CA') => formatBlogDate(iso, locale),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BlogsComponent],
      providers: [
        provideRouter([]),
        { provide: BlogService, useValue: mockBlogService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BlogsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create and render loaded blogs with precomputed tagsLabel', () => {
    expect(component).toBeTruthy();
    expect(component.blogs().length).toBe(1);
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Sample Note');
    expect(text).toContain('AI · Systems');
  });
});
