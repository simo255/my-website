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
    return new BlogService(http).getBySlug('a-note');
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

    const post = await new BlogService(http).getBySlug('plain-post');

    expect(post).not.toBeNull();
    expect(post?.title).toBe('plain-post');
    expect(post?.date).toBe('');
    expect(post?.coverImage).toBe('');
    expect(post?.tags).toEqual([]);
    expect(post?.content).toBe('Plain markdown content without front matter.');
  });
});
