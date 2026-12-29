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
const DEFAULT_OG_IMAGE = `${SITE_URL}/hd-logo.jpg`;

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

function replaceSeoBlock(html, seoInner) {
  const markerRegex = /<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/;
  const wrapped = `<!-- SEO:START -->\n${seoInner.trim()}\n    <!-- SEO:END -->`;
  if (markerRegex.test(html)) {
    return html.replace(markerRegex, wrapped);
  }
  return html.replace(/<title>[\s\S]*?<\/title>/i, wrapped);
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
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

function writeSitemapXml(posts) {
  const latestDate = posts[0]?.date || new Date().toISOString().slice(0, 10);
  const urls = [
    {
      loc: `${SITE_URL}/`,
      lastmod: latestDate,
      changefreq: 'weekly',
      priority: '1.0',
    },
    {
      loc: `${SITE_URL}/blog`,
      lastmod: latestDate,
      changefreq: 'weekly',
      priority: '0.9',
    },
    ...posts.map((post) => ({
      loc: `${SITE_URL}/blog/${post.slug}`,
      lastmod: post.date,
      changefreq: 'monthly',
      priority: '0.8',
    })),
  ];

  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${escapeHtml(u.loc)}</loc>
    <lastmod>${escapeHtml(u.lastmod)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;

  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), xml, 'utf8');
}

function writeStaticHomepageSnapshot(baseHtml, posts) {
  const blogLinks = posts
    .map(
      (p) =>
        `<li><a href="/blog/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a> — ${escapeHtml(p.subtitle || p.date)}</li>`
    )
    .join('\n          ');

  const snapshot = `
    <main data-static-seo="true" style="max-width:960px;margin:2rem auto;padding:1.5rem;">
      <header>
        <h1>Hridayesh Deb Sarma</h1>
        <p>CS Engineer · Full Stack Developer · ML Enthusiast · Data Analyst</p>
        <p>Official portfolio and engineering blog of Hridayesh Deb Sarma (Hridayesh Debsarma) at hridayesh.debstudio.in — B.Tech CSE undergrad at Lovely Professional University building AI-powered web apps, machine learning pipelines, Power BI dashboards, and Unity 3D experiences.</p>
      </header>
      <nav aria-label="Profile links">
        <a rel="me noopener noreferrer" href="https://github.com/Hridayesh68">GitHub</a> ·
        <a rel="me noopener noreferrer" href="https://www.linkedin.com/in/hridayesh-debsarma/">LinkedIn</a> ·
        <a rel="me noopener noreferrer" href="https://dev.to/hridayesh_debsarma">Dev.to</a> ·
        <a rel="noopener noreferrer" href="https://leetcode.com/u/hridayeshdebsarma6/">LeetCode</a> ·
        <a rel="noopener noreferrer" href="https://hackerrank.com/hridayeshdebsar1">HackerRank</a>
      </nav>
      <section>
        <h2>Selected Projects</h2>
        <ul>
          <li>EV Analysis Dashboard (Power BI, DAX, Power Query)</li>
          <li>Placement Prediction (Python, Scikit-Learn, Streamlit)</li>
          <li>Resume Analyzer (NLP, React, Python)</li>
          <li>Flight Route Optimizer (React, Dijkstra&apos;s Algorithm, Leaflet)</li>
          <li>Organizo Task Manager (React, Tailwind CSS, DSA)</li>
          <li>Steel Reclaimer &amp; Flappy Fish (Unity, C#)</li>
        </ul>
      </section>
      <section>
        <h2><a href="/blog">Engineering Blog</a></h2>
        <ul>
          ${blogLinks}
        </ul>
      </section>
    </main>`;

  const homepageHtml = baseHtml.replace('<div id="root"></div>', `<div id="root">${snapshot}</div>`);
  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), homepageHtml, 'utf8');
}

function writeStaticBlogIndex(baseHtml, posts) {
  const canonical = `${SITE_URL}/blog`;
  const title = 'Blog & Engineering Notes — Hridayesh Deb Sarma | hridayesh.debstudio.in';
  const description =
    'Technical engineering deep-dives, AIOps case studies, and entertainment stories published canonically on hridayesh.debstudio.in.';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${canonical}#blog`,
        name: 'Hridayesh Deb Sarma — Deb Studio Blog',
        description,
        url: canonical,
        author: { '@id': `${SITE_URL}/#person` },
        blogPost: posts.map((p) => ({
          '@type': 'BlogPosting',
          headline: p.title,
          datePublished: p.date,
          url: `${SITE_URL}/blog/${p.slug}`,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: canonical },
        ],
      },
    ],
  };

  const seoHead = `
    <title>${escapeHtml(title)}</title>
    <link rel="canonical" href="${canonical}" />
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Hridayesh Deb Sarma — Deb Studio" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${DEFAULT_OG_IMAGE}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${DEFAULT_OG_IMAGE}" />
    <script type="application/ld+json">${safeJsonLd(jsonLd)}</script>`;

  const listMarkup = posts
    .map(
      (post) => `
      <article>
        <h2><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a></h2>
        <time datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time>
        ${post.subtitle ? `<p>${escapeHtml(post.subtitle)}</p>` : ''}
      </article>`
    )
    .join('\n');

  const bodySnapshot = `
    <main data-static-seo="true" style="max-width:760px;margin:2rem auto;padding:1.5rem;">
      <h1>Articles, Engineering Logs &amp; Stories</h1>
      <p>${escapeHtml(description)}</p>
      ${listMarkup}
    </main>`;

  const outDir = path.join(DIST_DIR, 'blog');
  fs.mkdirSync(outDir, { recursive: true });
  const pageHtml = replaceSeoBlock(baseHtml, seoHead).replace(
    '<div id="root"></div>',
    `<div id="root">${bodySnapshot}</div>`
  );
  fs.writeFileSync(path.join(outDir, 'index.html'), pageHtml, 'utf8');
}

function writeStaticAdminHtml(baseHtml) {
  const seoHead = `
    <title>Admin Publisher — Hridayesh Deb Sarma</title>
    <meta name="robots" content="noindex, nofollow" />`;

  const outDir = path.join(DIST_DIR, 'blog', 'admin');
  fs.mkdirSync(outDir, { recursive: true });
  const pageHtml = replaceSeoBlock(baseHtml, seoHead);
  fs.writeFileSync(path.join(outDir, 'index.html'), pageHtml, 'utf8');
}

function writeStaticPostHtml(baseHtml, posts) {
  for (const post of posts) {
    const canonical = `${SITE_URL}/blog/${post.slug}`;
    const absoluteCover = post.coverImage
      ? post.coverImage.startsWith('http')
        ? post.coverImage
        : `${SITE_URL}${post.coverImage}`
      : DEFAULT_OG_IMAGE;

    const absoluteBodyHtml = post.html.replace(
      /src="\/blog-images\//g,
      `src="${SITE_URL}/blog-images/`
    );

    const description = post.subtitle || post.title;
    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BlogPosting',
          '@id': `${canonical}#article`,
          headline: post.title,
          description,
          datePublished: post.date,
          dateModified: post.date,
          articleSection: post.category,
          keywords: post.tags.join(', '),
          url: canonical,
          mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
          image: absoluteCover,
          author: {
            '@type': 'Person',
            '@id': `${SITE_URL}/#person`,
            name: 'Hridayesh Deb Sarma',
            url: `${SITE_URL}/`,
          },
          publisher: {
            '@type': 'Person',
            '@id': `${SITE_URL}/#person`,
            name: 'Hridayesh Deb Sarma',
            url: `${SITE_URL}/`,
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
            { '@type': 'ListItem', position: 3, name: post.title, item: canonical },
          ],
        },
      ],
    };

    const seoHead = `
    <title>${escapeHtml(post.title)} — Hridayesh Deb Sarma</title>
    <link rel="canonical" href="${canonical}" />
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="author" content="Hridayesh Deb Sarma" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="Hridayesh Deb Sarma — Deb Studio" />
    <meta property="og:title" content="${escapeHtml(post.title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${escapeHtml(absoluteCover)}" />
    <meta property="article:published_time" content="${escapeHtml(post.date)}" />
    <meta property="article:section" content="${escapeHtml(post.category)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(post.title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(absoluteCover)}" />
    <script type="application/ld+json">${safeJsonLd(jsonLd)}</script>`;

    const semanticArticle = `
    <article data-static-seo="true" style="max-width:760px;margin:2rem auto;padding:1.5rem;">
      <header>
        <h1>${escapeHtml(post.title)}</h1>
        ${post.subtitle ? `<p>${escapeHtml(post.subtitle)}</p>` : ''}
        <time datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time>
      </header>
      ${post.coverImage ? `<figure><img src="${escapeHtml(absoluteCover)}" alt="${escapeHtml(post.title)}" /></figure>` : ''}
      <div>${absoluteBodyHtml}</div>
    </article>`;

    const pageHtml = replaceSeoBlock(baseHtml, seoHead).replace(
      '<div id="root"></div>',
      `<div id="root">${semanticArticle}</div>`
    );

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
      title: 'Hridayesh Deb Studio — Technical Blog',
      description: 'Software engineering, AI/ML, and architecture posts from hridayesh.debstudio.in',
      feedPath: '/rss/tech.xml',
      posts: techPosts,
    }),
    'utf8'
  );

  fs.writeFileSync(
    path.join(rssDir, 'entertainment.xml'),
    buildRssXml({
      title: 'Hridayesh Deb Studio — Entertainment Blog',
      description: 'Gaming, media, and creative stories from hridayesh.debstudio.in',
      feedPath: '/rss/entertainment.xml',
      posts: entertainmentPosts,
    }),
    'utf8'
  );

  fs.writeFileSync(
    path.join(rssDir, 'all.xml'),
    buildRssXml({
      title: 'Hridayesh Deb Studio — All Posts',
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
  const baseIndexPath = path.join(DIST_DIR, 'index.html');
  if (fs.existsSync(baseIndexPath)) {
    const baseHtml = fs.readFileSync(baseIndexPath, 'utf8');
    writeStaticPostHtml(baseHtml, posts);
    writeStaticBlogIndex(baseHtml, posts);
    writeStaticAdminHtml(baseHtml);
    writeStaticHomepageSnapshot(baseHtml, posts);
  }
  writeRssFeeds(posts);
  writeSitemapXml(posts);
  console.log(
    `[blog] Generated static SEO HTML (home, blog, admin, ${posts.length} post(s)), sitemap.xml, and 3 RSS feeds in dist/`
  );
}
