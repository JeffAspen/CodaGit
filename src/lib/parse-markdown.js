import MarkdownIt from 'markdown-it';
import markdownItAnchor from 'markdown-it-anchor';

const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
}).use(markdownItAnchor, {
  level: [2, 3],
  permalink: markdownItAnchor.permalink.headerLink({
    safariReaderFix: true,
    class: 'heading-anchor',
  }),
  slugify,
});

/**
 * @param {string} value
 * @returns {string}
 */
export function slugify(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Parse simple YAML-like front matter (key: value per line).
 * @param {string} raw
 * @returns {{ data: Record<string, string>, content: string }}
 */
export function parseFrontMatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);

  if (!match) {
    return { data: {}, content: raw };
  }

  /** @type {Record<string, string>} */
  const data = {};

  for (const line of match[1].split('\n')) {
    const separator = line.indexOf(':');
    if (separator === -1) {
      continue;
    }

    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();

    if (key) {
      data[key] = value;
    }
  }

  return { data, content: match[2] };
}

/**
 * @param {string} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * @param {string} markdown
 * @returns {string}
 */
export function renderMarkdown(markdown) {
  return md.render(markdown);
}

/**
 * Pull a plain-text description from the first blockquote or paragraph.
 * @param {string} markdown
 * @returns {string}
 */
export function extractDescription(markdown) {
  const quote = markdown.match(/^>\s*(.+)$/m);
  if (quote) {
    return quote[1].replace(/\s+/g, ' ').trim();
  }

  const paragraph = markdown
    .replace(/^#+\s.*$/gm, '')
    .replace(/^[-*|].*$/gm, '')
    .match(/[A-Za-z][^]*?\./);

  return paragraph ? paragraph[0].replace(/\s+/g, ' ').trim() : '';
}

/**
 * @param {string} rawMarkdown
 */
export function loadProposal(rawMarkdown) {
  const { data, content } = parseFrontMatter(rawMarkdown);
  const html = renderMarkdown(content);
  const description = extractDescription(content);
  const title = data.title || 'Website Proposal';
  const client = data.client || '';
  const documentTitle = client ? `${title} — ${client}` : title;

  return {
    data,
    html,
    description,
    documentTitle,
  };
}
