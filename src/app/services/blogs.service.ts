import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Blog } from '../interface/blog.model';
import fm from 'front-matter';

export function normalizeBlogDate(value: unknown): string {
  if (!value) return '';
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const year = value.getUTCFullYear();
    const month = String(value.getUTCMonth() + 1).padStart(2, '0');
    const day = String(value.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  const str = String(value).trim();
  const isoMatch = str.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return isoMatch[1];
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    const year = parsed.getUTCFullYear();
    const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
    const day = String(parsed.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return '';
}

const dateFormatterCache = new Map<string, Intl.DateTimeFormat>();
const formattedDateCache = new Map<string, string>();

function getDateFormatter(locale?: string): Intl.DateTimeFormat {
  const key = locale ?? '';
  let formatter = dateFormatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale ?? 'en-GB', {
      day: locale ? undefined : 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
    dateFormatterCache.set(key, formatter);
  }
  return formatter;
}

export function formatBlogDate(value: string, locale?: string): string {
  const iso = normalizeBlogDate(value);
  if (!iso) return value;
  const cacheKey = `${iso}|${locale ?? ''}`;
  const cached = formattedDateCache.get(cacheKey);
  if (cached !== undefined) return cached;
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  const formatted = getDateFormatter(locale).format(d);
  formattedDateCache.set(cacheKey, formatted);
  return formatted;
}

function buildExcerpt(markdownBody: string, maxChars = 140): string {
  const clean = markdownBody
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#') && !line.startsWith('---'))
    .join(' ')
    .replace(/[*_`]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  if (clean.length <= maxChars) return clean;
  const sliced = clean.slice(0, maxChars);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = (lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).replace(/[,:;—–\-\s]+$/, '');
  return `${trimmed}…`;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const VALID_BLOG_SLUG = /^[a-z0-9-]+$/;

@Injectable({ providedIn: 'root' })
export class BlogService {
  private blogSlugs = ['ai-is-making-us-lazy', 'cc', 'investing-beginner'];

  constructor(private http: HttpClient) {}

  async getAll(): Promise<Blog[]> {
    const blogs: Blog[] = [];

    for (const slug of this.blogSlugs) {
      const blog = await this.getBySlug(slug);
      if (blog) blogs.push(blog);
    }

    return blogs.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }

  async getBySlug(slug: string): Promise<Blog | null> {
    if (!VALID_BLOG_SLUG.test(slug) || !this.blogSlugs.includes(slug)) {
      return null;
    }

    try {
      const markdown = await this.http
        .get(`assets/blogs/${encodeURIComponent(slug)}.md`, { responseType: 'text' })
        .toPromise();
      const parsed = fm<any>(markdown || '');
      const attributes = parsed.attributes || {};
      const title = attributes.title || slug;
      let body = (parsed.body || '').trim();

      body = body.replace(
        new RegExp(`^#\\s+${escapeRegExp(title)}\\s*\\n+`, 'i'),
        ''
      );

      const tags = Array.isArray(attributes.tags)
        ? attributes.tags
        : attributes.tags
        ? String(attributes.tags)
            .split(',')
            .map((t: string) => t.trim())
        : [];

      return {
        title,
        slug,
        date: normalizeBlogDate(attributes.date),
        coverImage: attributes.coverImage || '',
        tags,
        tagsLabel: tags.join(' · '),
        excerpt: buildExcerpt(body, 140),
        content: body,
      };
    } catch (e) {
      console.error('Blog not found:', slug, e);
      return null;
    }
  }

  formatDate(iso: string, locale: string = 'en-CA'): string {
    return formatBlogDate(iso, locale);
  }
}
