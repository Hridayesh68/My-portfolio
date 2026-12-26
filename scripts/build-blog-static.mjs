import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseFrontmatter,
  renderMarkdownToHtml,
  estimateReadingTime,
  escapeHtml,
} from './markdown.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const POSTS_DIR = path.join(ROOT, 'content', 'posts');
const GENERATED_JSON = path.join(ROOT, 'src', 'data', 'generatedPosts.json');
const DIST_DIR = path.join(ROOT, 'dist');
const SITE_URL = 'https://hridayesh.debstudio.in';

function loadPosts() {
  if (!fs.existsSync(POSTS_DIR)) return [];
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md'));

  const posts = files
    .map((file) => {
      const slug = file.replace(/\.md$/, '');
      const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
      const { data, content } = parseFrontmatter(raw);
      return {
        slug,
        title: data.title || slug,
        subtitle: data.subtitle || '',
        date: data.date || '2026-01-01',
        category: data.category === 'entertainment' ? 'entertainment' : 'technical',
        tags: Array.isArray(data.tags) ? data.tags : [],
        coverImage: data.coverImage || '',
        published: data.published !== false,
        readingTime: estimateReadingTime(content),
        content,
        html: renderMarkdownToHtml(content),
      };
    })
    .filter((p) => p.published)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return posts;
}

function buildRssXml({ title, description, feedPath, posts }) {
  const items = posts
    .map((post) => {
      const link = `${SITE_URL}/blog/${post.slug}`;
      const pubDate = new Date(post.date).toUTCString();
      const cats = [post.category, ...post.tags]
        .map((c) => `<category>${escapeHtml(c)}</category>`)
        .join('');
      return `    <item>
      <title>${escapeHtml(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeHtml(post.subtitle || post.title)}</description>
      ${cats}
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeHtml(title)}</title>
    <link>${SITE_URL}/blog</link>
    <atom:link href="${SITE_URL}${feedPath}" rel="self" type="application/rss+xml" />
    <description>${escapeHtml(description)}</description>
    <language>en-us</language>
${items}
  </channel>
</rss>
`;
}

function writeStaticPostHtml(posts) {
  const baseIndexPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(baseIndexPath)) return;
  const baseHtml = fs.readFileSync(baseIndexPath, 'utf8');

  for (const post of posts) {
    const canonical = `${SITE_URL}/blog/${post.slug}`;
    const absoluteCover = post.coverImage
      ? post.coverImage.startsWith('http')
        ? post.coverImage
        : `${SITE_URL}${post.coverImage}`
      : '';

    const absoluteBodyHtml = post.html.replace(
      /src="\/blog-images\//g,
      `src="${SITE_URL}/blog-images/`
    );

    const seoHead = `
    <title>${escapeHtml(post.title)} — Hridayesh Deb Sarma</title>
    <link rel="canonical" href="${canonical}" />
    <meta name="description" content="${escapeHtml(post.subtitle || post.title)}" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escapeHtml(post.title)}" />
    <meta property="og:description" content="${escapeHtml(post.subtitle || post.title)}" />
    <meta property="og:url" content="${canonical}" />
    ${absoluteCover ? `<meta property="og:image" content="${escapeHtml(absoluteCover)}" />` : ''}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(post.title)}" />
    <meta name="twitter:description" content="${escapeHtml(post.subtitle || post.title)}" />
    ${absoluteCover ? `<meta name="twitter:image" content="${escapeHtml(absoluteCover)}" />` : ''}`;

    const semanticArticle = `
    <article data-static-seo="true" style="max-width:760px;margin:2rem auto;padding:1.5rem;">
      <header>
        <h1>${escapeHtml(post.title)}</h1>
        ${post.subtitle ? `<p>${escapeHtml(post.subtitle)}</p>` : ''}
        <time datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time>
      </header>
      ${absoluteCover ? `<figure><img src="${escapeHtml(absoluteCover)}" alt="${escapeHtml(post.title)}" /></figure>` : ''}
      <div>${absoluteBodyHtml}</div>
    </article>`;

    let pageHtml = baseHtml
      .replace(/<title>[\s\S]*?<\/title>/i, seoHead)
      .replace('<div id="root"></div>', `<div id="root">${semanticArticle}</div>`);

    const outDir = path.join(DIST_DIR, 'blog', post.slug);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), pageHtml, 'utf8');
  }
}

function writeRssFeeds(posts) {
  const rssDir = path.join(DIST_DIR, 'rss');
  fs.mkdirSync(rssDir, { recursive: true });

  const techPosts = posts.filter((p) => p.category === 'technical');
  const entertainmentPosts = posts.filter((p) => p.category === 'entertainment');

  fs.writeFileSync(
    path.join(rssDir, 'tech.xml'),
    buildRssXml({
      title: 'Hridayesh Dev Studio — Technical Blog',
      description: 'Software engineering, AI/ML, and architecture posts from hridayesh.debstudio.in',
      feedPath: '/rss/tech.xml',
      posts: techPosts,
    }),
    'utf8'
  );

  fs.writeFileSync(
    path.join(rssDir, 'entertainment.xml'),
    buildRssXml({
      title: 'Hridayesh Dev Studio — Entertainment Blog',
      description: 'Gaming, media, and creative stories from hridayesh.debstudio.in',
      feedPath: '/rss/entertainment.xml',
      posts: entertainmentPosts,
    }),
    'utf8'
  );

  fs.writeFileSync(
    path.join(rssDir, 'all.xml'),
    buildRssXml({
      title: 'Hridayesh Dev Studio — All Posts',
      description: 'All articles published on hridayesh.debstudio.in',
      feedPath: '/rss/all.xml',
      posts,
    }),
    'utf8'
  );
}

const isPostbuild = process.argv.includes('--postbuild');
const posts = loadPosts();

if (!isPostbuild) {
  fs.mkdirSync(path.dirname(GENERATED_JSON), { recursive: true });
  fs.writeFileSync(GENERATED_JSON, JSON.stringify(posts, null, 2), 'utf8');
  console.log(`[blog] Indexed ${posts.length} post(s) -> src/data/generatedPosts.json`);
} else {
  writeStaticPostHtml(posts);
  writeRssFeeds(posts);
  console.log(`[blog] Generated ${posts.length} static SEO HTML page(s) + 3 RSS feeds in dist/`);
}
