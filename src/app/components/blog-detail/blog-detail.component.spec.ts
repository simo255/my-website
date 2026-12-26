import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, ParamMap, TitleStrategy, convertToParamMap, provideRouter } from '@angular/router';
import { importProvidersFrom } from '@angular/core';
import { MarkdownModule } from 'ngx-markdown';
import { BehaviorSubject } from 'rxjs';
import { BlogDetailComponent } from './blog-detail.component';
import { BlogService } from '../../services/blogs.service';
import { LocalizedTitleStrategy } from '../../services/localized-title.strategy';
import { Blog } from '../../interface/blog.model';

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function flushMicrotasks(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

describe('BlogDetailComponent', () => {
  let fixture: ComponentFixture<BlogDetailComponent>;
  let component: BlogDetailComponent;
  let paramMap$: BehaviorSubject<ParamMap>;
  let blogServiceSpy: jasmine.SpyObj<BlogService>;
  let titleService: Title;

  const postA: Blog = {
    title: 'Post A',
    slug: 'post-a',
    date: '2025-06-15',
    tags: ['Angular'],
    tagsLabel: 'Angular',
    excerpt: 'Excerpt A',
    content: 'Body of Post A',
  };

  const postB: Blog = {
    title: 'Post B',
    slug: 'post-b',
    date: '2025-05-10',
    tags: ['Web'],
    tagsLabel: 'Web',
    excerpt: 'Excerpt B',
    content: 'Body of Post B',
  };

  const postC: Blog = {
    title: 'Post C',
    slug: 'post-c',
    date: '2025-04-01',
    tags: ['Perf'],
    tagsLabel: 'Perf',
    excerpt: 'Excerpt C',
    content: 'Body of Post C',
  };

  beforeEach(async () => {
    paramMap$ = new BehaviorSubject<ParamMap>(convertToParamMap({ slug: 'post-a' }));
    blogServiceSpy = jasmine.createSpyObj<BlogService>('BlogService', [
      'getBySlug',
      'getAll',
      'formatDate',
    ]);
    blogServiceSpy.formatDate.and.callFake((iso: string) => iso);
    spyOn(window, 'scrollTo');

    await TestBed.configureTestingModule({
      imports: [BlogDetailComponent],
      providers: [
        provideRouter([]),
        { provide: TitleStrategy, useClass: LocalizedTitleStrategy },
        importProvidersFrom(MarkdownModule.forRoot()),
        { provide: ActivatedRoute, useValue: { paramMap: paramMap$.asObservable() } },
        { provide: BlogService, useValue: blogServiceSpy },
      ],
    }).compileComponents();

    titleService = TestBed.inject(Title);
  });

  it('sets loading = false and renders article-container as soon as getBySlug resolves, before getAll finishes', async () => {
    const slugDeferred = createDeferred<Blog | null>();
    const allDeferred = createDeferred<Blog[]>();

    blogServiceSpy.getBySlug.and.returnValue(slugDeferred.promise);
    blogServiceSpy.getAll.and.returnValue(allDeferred.promise);

    fixture = TestBed.createComponent(BlogDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.loading()).toBeTrue();
    expect(fixture.nativeElement.querySelector('main.article-container')).toBeNull();

    // Resolve getBySlug while getAll is still pending
    slugDeferred.resolve(postA);
    await flushMicrotasks();
    fixture.detectChanges();

    expect(component.loading()).toBeFalse();
    expect(component.blog()).toEqual(postA);
    expect(titleService.getTitle()).toBe('Post A — Mohamed Bennouna');
    expect(fixture.nativeElement.querySelector('main.article-container')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('aside.more-articles')).toBeNull();

    // Now resolve getAll in the background
    allDeferred.resolve([postA, postB, postC]);
    await flushMicrotasks();
    fixture.detectChanges();

    expect(component.others()).toEqual([postB, postC]);
    expect(fixture.nativeElement.querySelector('aside.more-articles')).not.toBeNull();
  });

  it('discards stale getBySlug and getAll responses during rapid route changes', async () => {
    const slugADeferred = createDeferred<Blog | null>();
    const slugBDeferred = createDeferred<Blog | null>();
    const allADeferred = createDeferred<Blog[]>();
    const allBDeferred = createDeferred<Blog[]>();

    blogServiceSpy.getBySlug.and.callFake((slug: string) =>
      slug === 'post-a' ? slugADeferred.promise : slugBDeferred.promise
    );

    let allCallCount = 0;
    blogServiceSpy.getAll.and.callFake(() => {
      allCallCount++;
      return allCallCount === 1 ? allBDeferred.promise : allADeferred.promise;
    });

    fixture = TestBed.createComponent(BlogDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Quickly navigate from post-a to post-b before post-a resolves
    paramMap$.next(convertToParamMap({ slug: 'post-b' }));

    // post-b resolves first
    slugBDeferred.resolve(postB);
    await flushMicrotasks();
    allBDeferred.resolve([postA, postB, postC]);
    await flushMicrotasks();
    fixture.detectChanges();

    expect(component.blog()).toEqual(postB);
    expect(component.others()).toEqual([postA, postC]);
    expect(titleService.getTitle()).toBe('Post B — Mohamed Bennouna');

    // Stale post-a response arrives late and must be ignored
    slugADeferred.resolve(postA);
    allADeferred.resolve([postA, postB]);
    await flushMicrotasks();
    fixture.detectChanges();

    expect(component.blog()).toEqual(postB);
    expect(component.others()).toEqual([postA, postC]);
    expect(titleService.getTitle()).toBe('Post B — Mohamed Bennouna');
  });

  it('ignores stale getAll response from an earlier slug after navigating to a new slug', async () => {
    const slugADeferred = createDeferred<Blog | null>();
    const allADeferred = createDeferred<Blog[]>();
    const slugBDeferred = createDeferred<Blog | null>();
    const allBDeferred = createDeferred<Blog[]>();

    blogServiceSpy.getBySlug.and.callFake((slug: string) =>
      slug === 'post-a' ? slugADeferred.promise : slugBDeferred.promise
    );

    let allCallCount = 0;
    blogServiceSpy.getAll.and.callFake(() => {
      allCallCount++;
      return allCallCount === 1 ? allADeferred.promise : allBDeferred.promise;
    });

    fixture = TestBed.createComponent(BlogDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // post-a finishes getBySlug and starts getAll (still pending)
    slugADeferred.resolve(postA);
    await flushMicrotasks();
    expect(component.blog()).toEqual(postA);

    // Navigate to post-b while post-a's getAll is still pending
    paramMap$.next(convertToParamMap({ slug: 'post-b' }));
    slugBDeferred.resolve(postB);
    await flushMicrotasks();

    // Stale getAll from post-a resolves before post-b's getAll
    allADeferred.resolve([postA, postB, postC]);
    await flushMicrotasks();
    expect(component.others()).toEqual([]);

    // Active post-b getAll resolves
    allBDeferred.resolve([postA, postB, postC]);
    await flushMicrotasks();
    expect(component.others()).toEqual([postA, postC]);
  });

  it('renders not-found state when slug is missing or getBySlug returns null', async () => {
    paramMap$.next(convertToParamMap({}));

    fixture = TestBed.createComponent(BlogDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.loading()).toBeFalse();
    expect(component.blog()).toBeNull();
    expect(fixture.nativeElement.querySelector('main.not-found-container')).not.toBeNull();
    expect(titleService.getTitle()).toBe('Article not found — Mohamed Bennouna');

    // Now emit an unknown slug where getBySlug resolves to null
    blogServiceSpy.getBySlug.and.returnValue(Promise.resolve(null));
    paramMap$.next(convertToParamMap({ slug: 'missing-post' }));
    await flushMicrotasks();
    fixture.detectChanges();

    expect(component.loading()).toBeFalse();
    expect(component.blog()).toBeNull();
    expect(fixture.nativeElement.querySelector('main.not-found-container')).not.toBeNull();
  });

  it('should mark the decorative back-icon SVG as aria-hidden="true"', async () => {
    blogServiceSpy.getBySlug.and.returnValue(Promise.resolve(postA));
    blogServiceSpy.getAll.and.returnValue(Promise.resolve([]));

    fixture = TestBed.createComponent(BlogDetailComponent);
    fixture.detectChanges();
    await flushMicrotasks();
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const backIcon = el.querySelector('svg.back-icon');
    expect(backIcon).toBeTruthy();
    expect(backIcon?.getAttribute('aria-hidden')).toBe('true');
  });

  it('should render article details and others via signals', async () => {
    blogServiceSpy.getBySlug.and.returnValue(Promise.resolve(postA));
    blogServiceSpy.getAll.and.returnValue(Promise.resolve([postA, postB]));

    fixture = TestBed.createComponent(BlogDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await flushMicrotasks();
    fixture.detectChanges();

    expect(component.loading()).toBeFalse();
    expect(component.blog()?.slug).toBe('post-a');
    expect(component.others().length).toBe(1);

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Post A');
    expect(text).toContain('Angular');
    expect(text).toContain('Post B');
  });
});
