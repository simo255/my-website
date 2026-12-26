export type FrontMatterValue = string | string[];

export interface FrontMatterResult {
  attributes: Record<string, FrontMatterValue>;
  body: string;
}

function unquote(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length >= 2) {
    if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
      return trimmed
        .slice(1, -1)
        .replace(/\\(["\\])/g, '$1');
    }
    if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
      return trimmed.slice(1, -1).replace(/''/g, "'");
    }
  }
  return trimmed;
}

function parseInlineArray(raw: string): string[] {
  const inner = raw.slice(1, -1).trim();
  if (!inner) {
    return [];
  }

  const items: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];

    if (quote) {
      if (quote === '"' && ch === '\\' && i + 1 < inner.length) {
        current += ch + inner[++i];
        continue;
      }
      if (quote === "'" && ch === "'" && inner[i + 1] === "'") {
        current += "''";
        i++;
        continue;
      }
      if (ch === quote) {
        quote = null;
      }
      current += ch;
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === ',') {
      const item = unquote(current);
      if (item !== '') {
        items.push(item);
      }
      current = '';
    } else {
      current += ch;
    }
  }

  const last = unquote(current);
  if (last !== '') {
    items.push(last);
  }

  return items;
}

export function parseFrontMatter(markdown: string): FrontMatterResult {
  if (!markdown) {
    return { attributes: {}, body: '' };
  }

  const normalized = markdown.startsWith('\uFEFF') ? markdown.slice(1) : markdown;
  const match = normalized.match(/^---[ \t]*\r?\n([\s\S]*?)(?:\r?\n|^)(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/);

  // Handle empty front-matter block like "---\n---\nbody"
  if (!match) {
    const emptyMatch = normalized.match(/^---[ \t]*\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/);
    if (emptyMatch) {
      return {
        attributes: {},
        body: normalized.slice(emptyMatch[0].length),
      };
    }
    return { attributes: {}, body: markdown };
  }

  const frontMatterBlock = match[1];
  const body = normalized.slice(match[0].length);
  const attributes: Record<string, FrontMatterValue> = {};
  const lines = frontMatterBlock.split(/\r?\n/);

  let currentArrayKey: string | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch && currentArrayKey) {
      const existing = attributes[currentArrayKey];
      const list = Array.isArray(existing) ? existing : [];
      list.push(unquote(listMatch[1]));
      attributes[currentArrayKey] = list;
      continue;
    }

    currentArrayKey = null;

    const kvMatch = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!kvMatch) {
      continue;
    }

    const key = kvMatch[1];
    const rawValue = kvMatch[2].trim();

    if (rawValue === '') {
      attributes[key] = '';
      currentArrayKey = key;
    } else if (rawValue.startsWith('[') && rawValue.endsWith(']')) {
      attributes[key] = parseInlineArray(rawValue);
    } else {
      attributes[key] = unquote(rawValue);
    }
  }

  return { attributes, body };
}
