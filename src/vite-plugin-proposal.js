import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { escapeHtml, loadProposal } from './lib/parse-markdown.js';

/**
 * Reads content/proposal.md and injects HTML + meta tags into index.html.
 * Reloads the page when the Markdown file changes.
 *
 * @param {string} rootDir
 */
export function proposalMarkdownPlugin(rootDir) {
  const markdownPath = resolve(rootDir, 'content/proposal.md');

  function readProposal() {
    const raw = readFileSync(markdownPath, 'utf8');
    return loadProposal(raw);
  }

  return {
    name: 'proposal-markdown',
    transformIndexHtml(html) {
      const proposal = readProposal();
      const robots =
        (proposal.data.status || '').toLowerCase() === 'draft'
          ? 'noindex, nofollow'
          : 'index, follow';

      const metaJson = JSON.stringify({
        title: proposal.data.title || 'Website Proposal',
        client: proposal.data.client || '',
        date: proposal.data.date || '',
        author: proposal.data.author || '',
        status: proposal.data.status || '',
      }).replace(/</g, '\\u003c');

      return html
        .replaceAll('{{documentTitle}}', escapeHtml(proposal.documentTitle))
        .replaceAll('{{title}}', escapeHtml(proposal.data.title || 'Website Proposal'))
        .replaceAll('{{description}}', escapeHtml(proposal.description))
        .replaceAll('{{client}}', escapeHtml(proposal.data.client || ''))
        .replaceAll('{{author}}', escapeHtml(proposal.data.author || ''))
        .replaceAll('{{robots}}', robots)
        .replace('{{metaJson}}', metaJson)
        .replace('<!-- PROPOSAL_HTML -->', proposal.html);
    },
    handleHotUpdate({ file, server }) {
      if (file === markdownPath) {
        server.ws.send({ type: 'full-reload' });
        return [];
      }

      return undefined;
    },
  };
}
