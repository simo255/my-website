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
