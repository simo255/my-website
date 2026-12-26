import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router, Routes, TitleStrategy } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { MarkdownModule } from 'ngx-markdown';
import { importProvidersFrom } from '@angular/core';
import { routes } from '../app.routes';
import { Blog } from '../interface/blog.model';
import { BlogService } from './blogs.service';
import { LanguageService } from './language.service';
import { LocalizedTitleStrategy } from './localized-title.strategy';

@Component({
  standalone: true,
  template: '<p>Custom route</p>',
})
class CustomRouteComponent {}

const mockBlog: Blog = {
  slug: 'test-post',
  title: 'Testing Localized Titles',
  date: '2025-07-06',
  coverImage: '',
  tags: ['Angular'],
  tagsLabel: 'Angular',
  excerpt: 'Excerpt',
  content: 'Body',
};

describe('LocalizedTitleStrategy', () => {
  let title: Title;
  let languageService: LanguageService;
  let router: Router;
  let blogServiceSpy: jasmine.SpyObj<BlogService>;

  async function setup(testRoutes: Routes = routes) {
    blogServiceSpy = jasmine.createSpyObj<BlogService>('BlogService', [
      'getAll',
      'getBySlug',
      'formatDate',
    ]);
    blogServiceSpy.getAll.and.resolveTo([mockBlog]);
    blogServiceSpy.getBySlug.and.callFake(async (slug: string) =>
      slug === mockBlog.slug ? mockBlog : null
    );
    blogServiceSpy.formatDate.and.returnValue('Jul 2025');

    localStorage.removeItem('mb-site-lang');

    TestBed.configureTestingModule({
      providers: [
        provideRouter(testRoutes),
        { provide: TitleStrategy, useClass: LocalizedTitleStrategy },
        { provide: BlogService, useValue: blogServiceSpy },
        importProvidersFrom(MarkdownModule.forRoot()),
      ],
    });

    title = TestBed.inject(Title);
    languageService = TestBed.inject(LanguageService);
    languageService.setLang('en');
    router = TestBed.inject(Router);
    return RouterTestingHarness.create();
  }

  afterEach(() => {
    localStorage.removeItem('mb-site-lang');
  });

  it('updates document.title across /, /blogs, /nonexistent-404, and back to / in EN and FR', async () => {
    const harness = await setup();

    await harness.navigateByUrl('/');
    TestBed.flushEffects();
    expect(title.getTitle()).toBe(
      'Tech Project Management & Software Engineering — Mohamed Bennouna'
    );

    await harness.navigateByUrl('/blogs');
    TestBed.flushEffects();
    expect(title.getTitle()).toBe('Writing — Mohamed Bennouna');

    languageService.setLang('fr');
    TestBed.flushEffects();
    expect(title.getTitle()).toBe('Notes — Mohamed Bennouna');

    languageService.setLang('en');
    TestBed.flushEffects();
    expect(title.getTitle()).toBe('Writing — Mohamed Bennouna');

    await harness.navigateByUrl('/');
    TestBed.flushEffects();
    expect(title.getTitle()).toBe(
      'Tech Project Management & Software Engineering — Mohamed Bennouna'
    );

    languageService.setLang('fr');
    TestBed.flushEffects();
    expect(title.getTitle()).toBe(
      'Gestion de projets technologiques et génie logiciel — Mohamed Bennouna'
    );

    await harness.navigateByUrl('/nonexistent-404');
    TestBed.flushEffects();
    expect(title.getTitle()).toBe('Page introuvable — Mohamed Bennouna');

    languageService.setLang('en');
    TestBed.flushEffects();
    expect(title.getTitle()).toBe('Page not found — Mohamed Bennouna');
  });

  it('displays dynamic article title for valid /blogs/:slug and clears it on navigation away', async () => {
    const harness = await setup();

    await harness.navigateByUrl('/blogs/test-post');
    await Promise.resolve();
    TestBed.flushEffects();
    expect(title.getTitle()).toBe('Testing Localized Titles — Mohamed Bennouna');

    languageService.setLang('fr');
    TestBed.flushEffects();
    expect(title.getTitle()).toBe('Testing Localized Titles — Mohamed Bennouna');

    await harness.navigateByUrl('/');
    TestBed.flushEffects();
    expect(title.getTitle()).toBe(
      'Gestion de projets technologiques et génie logiciel — Mohamed Bennouna'
    );
  });

  it('displays localized missing-article title for unknown /blogs/:slug and updates on language toggle', async () => {
    const harness = await setup();

    await harness.navigateByUrl('/blogs/missing-slug');
    await Promise.resolve();
    TestBed.flushEffects();
    expect(title.getTitle()).toBe('Article not found — Mohamed Bennouna');

    languageService.toggle();
    TestBed.flushEffects();
    expect(title.getTitle()).toBe('Article introuvable — Mohamed Bennouna');

    languageService.toggle();
    TestBed.flushEffects();
    expect(title.getTitle()).toBe('Article not found — Mohamed Bennouna');
  });

  it('ignores stale async article fetches when navigating away before getBySlug resolves', async () => {
    const harness = await setup();

    let resolveSlowBlog!: (value: Blog | null) => void;
    blogServiceSpy.getBySlug.and.returnValue(
      new Promise<Blog | null>((resolve) => {
        resolveSlowBlog = resolve;
      })
    );

    await harness.navigateByUrl('/blogs/slow-post');
    await harness.navigateByUrl('/nonexistent-404');
    TestBed.flushEffects();
    expect(title.getTitle()).toBe('Page not found — Mohamed Bennouna');

    resolveSlowBlog({ ...mockBlog, slug: 'slow-post', title: 'Stale Article' });
    await Promise.resolve();
    await Promise.resolve();
    TestBed.flushEffects();

    expect(router.url).toBe('/nonexistent-404');
    expect(title.getTitle()).toBe('Page not found — Mohamed Bennouna');
  });

  it('automatically formats literal title properties on newly added routes', async () => {
    const extendedRoutes: Routes = [
      { path: 'custom', component: CustomRouteComponent, title: 'Custom Page' },
      ...routes,
    ];
    const harness = await setup(extendedRoutes);

    await harness.navigateByUrl('/custom');
    TestBed.flushEffects();
    expect(title.getTitle()).toBe('Custom Page — Mohamed Bennouna');
  });
});
