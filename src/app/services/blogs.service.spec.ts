import { HttpClient } from '@angular/common/http';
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
