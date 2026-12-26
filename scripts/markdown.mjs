/**
 * Zero-dependency YAML frontmatter parser + safe Markdown-to-HTML renderer.
 * Shared between build-time static HTML generation and client-side BlogPost / BlogAdmin preview.
 */

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'untitled-post';
}

export function parseFrontmatter(raw = '') {
  const normalized = String(raw).replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, content: normalized.trim() };
  }

  const yamlBlock = match[1];
  const content = match[2].trim();
  const data = {};

  for (const line of yamlBlock.split('\n')) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();

    if (val.startsWith('[') && val.endsWith(']')) {
      data[key] = val
        .slice(1, -1)
        .split(',')
        .map((item) => item.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    } else if (val === 'true') {
      data[key] = true;
    } else if (val === 'false') {
      data[key] = false;
    } else {
      data[key] = val.replace(/^["']|["']$/g, '');
    }
  }

  return { data, content };
}

export function serializeFrontmatter(meta, content = '') {
  const tags = Array.isArray(meta.tags) ? meta.tags : [];
  const tagsLine = `[${tags.map((t) => JSON.stringify(String(t).trim())).join(', ')}]`;
  const lines = [
    '---',
    `title: ${JSON.stringify(meta.title || '')}`,
    `subtitle: ${JSON.stringify(meta.subtitle || '')}`,
    `date: ${JSON.stringify(meta.date || new Date().toISOString().slice(0, 10))}`,
    `category: ${JSON.stringify(meta.category === 'entertainment' ? 'entertainment' : 'technical')}`,
    `tags: ${tagsLine}`,
    `coverImage: ${JSON.stringify(meta.coverImage || '')}`,
    `published: ${meta.published === false ? 'false' : 'true'}`,
    '---',
    '',
    String(content || '').trim(),
    '',
  ];
  return lines.join('\n');
}

function renderInline(text) {
  let out = escapeHtml(text);

  // Images: ![alt](url)
  out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => {
    const safeSrc = src.startsWith('http') || src.startsWith('/') || src.startsWith('data:image/') ? src : '';
    return `<img src="${safeSrc}" alt="${alt}" loading="lazy" class="blog-inline-img" />`;
  });

  // Links: [label](url)
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const safeHref = href.startsWith('http') || href.startsWith('/') || href.startsWith('#') || href.startsWith('mailto:') ? href : '#';
    const external = safeHref.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${safeHref}"${external}>${label}</a>`;
  });

  // Inline code
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Bold + Italic
  out = out.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  // Bold
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  // Strikethrough
  out = out.replace(/~~([^~]+)~~/g, '<del>$1</del>');

  return out;
}

export function renderMarkdownToHtml(markdown = '') {
  const lines = String(markdown).replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let inCodeBlock = false;
  let codeLang = '';
  let codeLines = [];
  let listType = null; // 'ul' | 'ol'

  const closeList = () => {
    if (listType) {
      html.push(`</${listType}>`);
      listType = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Fenced code blocks
    if (line.trim().startsWith('```')) {
      closeList();
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLang = line.trim().slice(3).trim();
        codeLines = [];
      } else {
        const langAttr = codeLang ? ` class="language-${escapeHtml(codeLang)}"` : '';
        html.push(`<pre><code${langAttr}>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
        inCodeBlock = false;
        codeLang = '';
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      closeList();
      html.push('<hr />');
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      closeList();
      const level = headingMatch[1].length;
      html.push(`<h${level}>${renderInline(headingMatch[2])}</h${level}>`);
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      closeList();
      html.push(`<blockquote><p>${renderInline(trimmed.slice(2))}</p></blockquote>`);
      continue;
    }

    // Unordered list
    const ulMatch = trimmed.match(/^[-*+]\s+(.+)$/);
    if (ulMatch) {
      if (listType !== 'ul') {
        closeList();
        listType = 'ul';
        html.push('<ul>');
      }
      html.push(`<li>${renderInline(ulMatch[1])}</li>`);
      continue;
    }

    // Ordered list
    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (listType !== 'ol') {
        closeList();
        listType = 'ol';
        html.push('<ol>');
      }
      html.push(`<li>${renderInline(olMatch[1])}</li>`);
      continue;
    }

    // Standalone image line
    if (/^!\[[^\]]*\]\([^)\s]+\)$/.test(trimmed)) {
      closeList();
      html.push(`<figure>${renderInline(trimmed)}</figure>`);
      continue;
    }

    closeList();
    html.push(`<p>${renderInline(trimmed)}</p>`);
  }

  closeList();
  if (inCodeBlock) {
    html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
  }

  return html.join('\n');
}

export function estimateReadingTime(markdown = '') {
  const words = String(markdown).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
