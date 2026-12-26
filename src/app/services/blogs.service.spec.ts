import { HttpClient, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { BlogService, formatBlogDate } from './blogs.service';

describe('BlogService date handling', () => {
  async function readPost(date: string) {
    const http = {
      get: () =>
        of(
          `---\ntitle: A note\ndate: ${date}\ntags: [AI]\n---\n\nA short note.`,
        ),
    } as unknown as HttpClient;
    return new BlogService(http).getBySlug('cc');
  }

  it('preserves the calendar day of an unquoted YAML date', async () => {
    const post = await readPost('2025-07-06');
    expect(post?.date).toBe('2025-07-06');
    expect(formatBlogDate(post!.date)).toBe('6 Jul 2025');
  });

  it('also accepts a quoted date string', async () => {
    const post = await readPost('"2025-07-06"');
    expect(post?.date).toBe('2025-07-06');
  });

  it('keeps undated posts readable', async () => {
    const post = await readPost('');
    expect(post?.date).toBe('');
    expect(formatBlogDate('')).toBe('');
  });

  it('leaves an unrecognized date unchanged instead of rendering Invalid Date', () => {
    expect(formatBlogDate('unknown')).toBe('unknown');
  });

  it('matches toLocaleDateString output for en-CA, fr-CA, and default en-GB locales', () => {
    const iso = '2025-07-06';
    const d = new Date(`${iso}T12:00:00Z`);
    expect(formatBlogDate(iso, 'en-CA')).toBe(
      d.toLocaleDateString('en-CA', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    );
    expect(formatBlogDate(iso, 'fr-CA')).toBe(
      d.toLocaleDateString('fr-CA', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    );
    expect(formatBlogDate(iso)).toBe(
      d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    );
  });

  it('memoizes formatted dates and caches Intl.DateTimeFormat instances per locale', () => {
    const toLocaleSpy = spyOn(Date.prototype, 'toLocaleDateString').and.callThrough();
    const origFormatDesc = Object.getOwnPropertyDescriptor(Intl.DateTimeFormat.prototype, 'format')!;
    let formatCalls = 0;
    spyOnProperty(Intl.DateTimeFormat.prototype, 'format', 'get').and.callFake(function (
      this: Intl.DateTimeFormat
    ) {
      const boundFormat = origFormatDesc.get!.call(this);
      return (date?: Date | number) => {
        formatCalls++;
        return boundFormat(date);
      };
    });

    const OriginalDateTimeFormat = Intl.DateTimeFormat;
    let ctorCalls = 0;
    const ctorSpy = spyOn(Intl, 'DateTimeFormat').and.callFake(
      function (locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions) {
        ctorCalls++;
        return new OriginalDateTimeFormat(locales, options);
      } as unknown as typeof Intl.DateTimeFormat
    );

    const first = formatBlogDate('2024-03-15', 'en-AU');
    for (let i = 0; i < 10; i++) {
      expect(formatBlogDate('2024-03-15', 'en-AU')).toBe(first);
    }
    expect(formatCalls).toBe(1);
    expect(ctorCalls).toBe(1);

    // A different date in the same locale should reuse the cached Intl.DateTimeFormat instance
    formatBlogDate('2024-04-20', 'en-AU');
    expect(formatCalls).toBe(2);
    expect(ctorCalls).toBe(1);

    expect(ctorSpy).toHaveBeenCalledTimes(1);
    expect(toLocaleSpy).not.toHaveBeenCalled();
  });

  it('precomputes tagsLabel when loading a blog post', async () => {
    const http = {
      get: () =>
        of(`---\ntitle: Tagged\ndate: 2025-07-06\ntags: [AI, Finance, Systems]\n---\n\nBody text.`),
    } as unknown as HttpClient;
    const post = await new BlogService(http).getBySlug('cc');
    expect(post?.tagsLabel).toBe('AI · Finance · Systems');
  });

  it('parses empty fields, inline tag arrays, and strips duplicate leading title heading', async () => {
    const http = {
      get: () =>
        of(
          [
            '---',
            'title: Is AI Making Us Lazy?',
            'date: 2025-07-06',
            'coverImage: ',
            'tags: [AI, Society, Critical Thinking]',
            '---',
            '',
            '# Is AI Making Us Lazy?',
            '',
            'First paragraph of the post.',
          ].join('\n'),
        ),
    } as unknown as HttpClient;

    const post = await new BlogService(http).getBySlug('ai-is-making-us-lazy');

    expect(post).not.toBeNull();
    expect(post?.title).toBe('Is AI Making Us Lazy?');
    expect(post?.date).toBe('2025-07-06');
    expect(post?.coverImage).toBe('');
    expect(post?.tags).toEqual(['AI', 'Society', 'Critical Thinking']);
    expect(post?.content).toBe('First paragraph of the post.');
    expect(post?.excerpt).toBe('First paragraph of the post.');
  });

  it('handles missing front-matter blocks gracefully', async () => {
    const http = {
      get: () => of('Plain markdown content without front matter.'),
    } as unknown as HttpClient;

    const post = await new BlogService(http).getBySlug('cc');

    expect(post).not.toBeNull();
    expect(post?.title).toBe('cc');
    expect(post?.date).toBe('');
    expect(post?.coverImage).toBe('');
    expect(post?.tags).toEqual([]);
    expect(post?.content).toBe('Plain markdown content without front matter.');
  });
});

describe('BlogService slug validation', () => {
  it('rejects traversal, query, fragment, backslash, and unknown slugs without calling HttpClient.get', async () => {
    const getSpy = jasmine.createSpy('get');
    const http = { get: getSpy } as unknown as HttpClient;
    const service = new BlogService(http);

    const invalidSlugs = [
      '../resume.json?marker=cspt-check',
      '../other#frag',
      '..\\resume.json',
      'unknown-slug',
      'CC',
      '',
    ];

    for (const slug of invalidSlugs) {
      const result = await service.getBySlug(slug);
      expect(result).toBeNull();
    }

    expect(getSpy).not.toHaveBeenCalled();
  });

  it('fetches markdown for an allowlisted slug', async () => {
    const getSpy = jasmine
      .createSpy('get')
      .and.returnValue(
        of('---\ntitle: Valid Post\ndate: 2025-07-06\ntags: [AI]\n---\n\nBody.'),
      );
    const http = { get: getSpy } as unknown as HttpClient;
    const service = new BlogService(http);

    const result = await service.getBySlug('cc');

    expect(getSpy).toHaveBeenCalledOnceWith('assets/blogs/cc.md', {
      responseType: 'text',
    });
    expect(result?.slug).toBe('cc');
    expect(result?.title).toBe('Valid Post');
  });
});

describe('BlogService parallel fetching and caching', () => {
  let service: BlogService;
  let httpMock: HttpTestingController;

  const makeMarkdown = (title: string, date: string, body = 'Post body.') =>
    `---\ntitle: ${title}\ndate: ${date}\ntags: [Tech]\n---\n\n${body}`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), BlogService],
    });
    service = TestBed.inject(BlogService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('issues all blogSlugs GET requests concurrently in a single tick and sorts descending by date', async () => {
    const allPromise = service.getAll();

    // All three requests must be in-flight simultaneously (fails if reverted to sequential awaits)
    const reqAi = httpMock.expectOne('assets/blogs/ai-is-making-us-lazy.md');
    const reqCc = httpMock.expectOne('assets/blogs/cc.md');
    const reqInv = httpMock.expectOne('assets/blogs/investing-beginner.md');

    expect(reqAi.request.method).toBe('GET');
    expect(reqCc.request.method).toBe('GET');
    expect(reqInv.request.method).toBe('GET');

    reqAi.flush(makeMarkdown('AI Lazy', '2024-03-01'));
    reqCc.flush(makeMarkdown('CC Notes', '2025-06-15'));
    reqInv.flush(makeMarkdown('Investing', '2024-11-20'));

    const blogs = await allPromise;
    expect(blogs.map((b) => b.slug)).toEqual([
      'cc',
      'investing-beginner',
      'ai-is-making-us-lazy',
    ]);
  });

  it('deduplicates concurrent getBySlug calls and caches resolved results for sequential calls', async () => {
    const first = service.getBySlug('cc');
    const second = service.getBySlug('cc');

    const req = httpMock.expectOne('assets/blogs/cc.md');
    req.flush(makeMarkdown('CC Notes', '2025-06-15'));

    const [blog1, blog2] = await Promise.all([first, second]);
    expect(blog1?.title).toBe('CC Notes');
    expect(blog2).toEqual(blog1);

    const third = await service.getBySlug('cc');
    httpMock.expectNone('assets/blogs/cc.md');
    expect(third).toEqual(blog1);
  });

  it('triggers N total GET requests with 0 duplicates when getBySlug is followed by getAll', async () => {
    const singlePromise = service.getBySlug('cc');
    const reqCc = httpMock.expectOne('assets/blogs/cc.md');
    reqCc.flush(makeMarkdown('CC Notes', '2025-06-15'));
    await singlePromise;

    const allPromise = service.getAll();
    httpMock.expectNone('assets/blogs/cc.md');
    const reqAi = httpMock.expectOne('assets/blogs/ai-is-making-us-lazy.md');
    const reqInv = httpMock.expectOne('assets/blogs/investing-beginner.md');

    reqAi.flush(makeMarkdown('AI Lazy', '2024-03-01'));
    reqInv.flush(makeMarkdown('Investing', '2024-11-20'));

    const blogs = await allPromise;
    expect(blogs.length).toBe(3);
    expect(blogs.map((b) => b.slug)).toEqual([
      'cc',
      'investing-beginner',
      'ai-is-making-us-lazy',
    ]);
  });

  it('caches and deduplicates getAll across concurrent and repeat callers', async () => {
    const p1 = service.getAll();
    const p2 = service.getAll();

    const reqAi = httpMock.expectOne('assets/blogs/ai-is-making-us-lazy.md');
    const reqCc = httpMock.expectOne('assets/blogs/cc.md');
    const reqInv = httpMock.expectOne('assets/blogs/investing-beginner.md');

    reqAi.flush(makeMarkdown('AI Lazy', '2024-03-01'));
    reqCc.flush(makeMarkdown('CC Notes', '2025-06-15'));
    reqInv.flush(makeMarkdown('Investing', '2024-11-20'));

    const [res1, res2] = await Promise.all([p1, p2]);
    expect(res1.length).toBe(3);
    expect(res2).toEqual(res1);

    // Repeat call should issue 0 HTTP requests
    const res3 = await service.getAll();
    expect(res3).toEqual(res1);
  });

  it('evicts failed getBySlug fetches from in-flight map, logs error, and retries on next call', async () => {
    const errorSpy = spyOn(console, 'error');

    const failedPromise = service.getBySlug('cc');
    const req1 = httpMock.expectOne('assets/blogs/cc.md');
    req1.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

    const failedResult = await failedPromise;
    expect(failedResult).toBeNull();
    expect(errorSpy).toHaveBeenCalled();

    const retryPromise = service.getBySlug('cc');
    const req2 = httpMock.expectOne('assets/blogs/cc.md');
    req2.flush(makeMarkdown('Recovered CC', '2025-06-15'));

    const recovered = await retryPromise;
    expect(recovered?.title).toBe('Recovered CC');
  });

  it('recovers transient partial failures in getAll without refetching already-cached posts', async () => {
    spyOn(console, 'error');

    const firstAll = service.getAll();
    httpMock.expectOne('assets/blogs/ai-is-making-us-lazy.md').flush(makeMarkdown('AI Lazy', '2024-03-01'));
    httpMock.expectOne('assets/blogs/cc.md').flush('Not Found', { status: 500, statusText: 'Error' });
    httpMock.expectOne('assets/blogs/investing-beginner.md').flush(makeMarkdown('Investing', '2024-11-20'));

    const partial = await firstAll;
    expect(partial.length).toBe(2);

    // Retry getAll: only the failed slug should be requested
    const secondAll = service.getAll();
    httpMock.expectNone('assets/blogs/ai-is-making-us-lazy.md');
    httpMock.expectNone('assets/blogs/investing-beginner.md');
    httpMock.expectOne('assets/blogs/cc.md').flush(makeMarkdown('CC Notes', '2025-06-15'));

    const full = await secondAll;
    expect(full.length).toBe(3);

    // Subsequent call is fully cached
    const cached = await service.getAll();
    expect(cached.length).toBe(3);
  });

  it('completes the three-route journey (/ -> /blogs -> /blogs/:slug) in 3 parallel requests and 1 round-trip', async () => {
    // Route 1: / (ResumeComponent calls getAll)
    const homePromise = service.getAll();
    const pendingRoundTrip1 = [
      httpMock.expectOne('assets/blogs/ai-is-making-us-lazy.md'),
      httpMock.expectOne('assets/blogs/cc.md'),
      httpMock.expectOne('assets/blogs/investing-beginner.md'),
    ];
    expect(pendingRoundTrip1.length).toBe(3);

    pendingRoundTrip1[0].flush(makeMarkdown('AI Lazy', '2024-03-01'));
    pendingRoundTrip1[1].flush(makeMarkdown('CC Notes', '2025-06-15'));
    pendingRoundTrip1[2].flush(makeMarkdown('Investing', '2024-11-20'));
    const homePosts = await homePromise;
    expect(homePosts.length).toBe(3);

    // Route 2: /blogs (BlogsComponent calls getAll) -> 0 requests
    const listPosts = await service.getAll();
    expect(listPosts.length).toBe(3);

    // Route 3: /blogs/cc (BlogDetailComponent calls getBySlug + getAll) -> 0 requests
    const detailPost = await service.getBySlug('cc');
    const otherPosts = (await service.getAll()).filter((b) => b.slug !== 'cc');
    expect(detailPost?.slug).toBe('cc');
    expect(otherPosts.length).toBe(2);
  });
});
