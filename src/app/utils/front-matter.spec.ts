import { parseFrontMatter } from './front-matter';

describe('parseFrontMatter', () => {
  it('parses unquoted strings, ISO dates, empty fields, and inline tag arrays', () => {
    const input = [
      '---',
      'title: Is AI Making Us Lazy?',
      'date: 2025-07-06',
      'coverImage: ',
      'tags: [AI, Society, Technology, Critical Thinking]',
      '---',
      '',
      '# Is AI Making Us Lazy?',
      '',
      'Body text.',
    ].join('\n');

    const result = parseFrontMatter(input);

    expect(result.attributes['title']).toBe('Is AI Making Us Lazy?');
    expect(result.attributes['date']).toBe('2025-07-06');
    expect(result.attributes['coverImage']).toBe('');
    expect(result.attributes['tags']).toEqual([
      'AI',
      'Society',
      'Technology',
      'Critical Thinking',
    ]);
    expect(result.body).toBe('\n# Is AI Making Us Lazy?\n\nBody text.');
  });

  it('parses double-quoted and single-quoted values including dates and colons', () => {
    const input = [
      '---',
      'title: "Credit Cards: A Dream?"',
      "subtitle: 'It''s simple'",
      'date: "2025-07-06"',
      '---',
      'Content here.',
    ].join('\n');

    const result = parseFrontMatter(input);

    expect(result.attributes['title']).toBe('Credit Cards: A Dream?');
    expect(result.attributes['subtitle']).toBe("It's simple");
    expect(result.attributes['date']).toBe('2025-07-06');
    expect(result.body).toBe('Content here.');
  });

  it('parses YAML block list items', () => {
    const input = [
      '---',
      'title: Block List Test',
      'tags:',
      '  - Finance',
      '  - "Credit Cards"',
      "  - 'Canada'",
      '---',
      'Article body.',
    ].join('\n');

    const result = parseFrontMatter(input);

    expect(result.attributes['tags']).toEqual([
      'Finance',
      'Credit Cards',
      'Canada',
    ]);
    expect(result.body).toBe('Article body.');
  });

  it('handles empty inline arrays and quoted array items with commas', () => {
    const input = [
      '---',
      'empty: []',
      'tags: [AI, "Finance, Canada", \'Tech\']',
      '---',
      'Body',
    ].join('\n');

    const result = parseFrontMatter(input);

    expect(result.attributes['empty']).toEqual([]);
    expect(result.attributes['tags']).toEqual(['AI', 'Finance, Canada', 'Tech']);
  });

  it('returns empty attributes and original markdown when front-matter is missing or unclosed', () => {
    const plain = '# Just Markdown\n\nNo front matter here.';
    expect(parseFrontMatter(plain)).toEqual({
      attributes: {},
      body: plain,
    });

    const unclosed = '---\ntitle: Unclosed\nNo closing delimiter';
    expect(parseFrontMatter(unclosed)).toEqual({
      attributes: {},
      body: unclosed,
    });
  });

  it('supports CRLF line endings and empty front-matter blocks', () => {
    const crlf = '---\r\ntitle: Windows\r\ndate: 2025-07-06\r\n---\r\nHello world.';
    const parsed = parseFrontMatter(crlf);
    expect(parsed.attributes['title']).toBe('Windows');
    expect(parsed.attributes['date']).toBe('2025-07-06');
    expect(parsed.body).toBe('Hello world.');

    const emptyBlock = '---\n---\nBody only.';
    expect(parseFrontMatter(emptyBlock)).toEqual({
      attributes: {},
      body: 'Body only.',
    });
  });
});
