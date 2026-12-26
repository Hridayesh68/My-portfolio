---
title: "Building a Zero-Cost Git-Backed Blog with Automated Dev.to & Medium Routing"
subtitle: "How hridayesh.debstudio.in publishes, edits, and syndicates technical and entertainment posts without a database, paid CMS, or idle server."
date: "2026-12-26"
category: "technical"
tags: ["architecture", "vercel", "githubactions", "webdev"]
coverImage: ""
published: true
---

## The Problem with Modern Personal Blog Stacks

When you build a developer portfolio and decide to add a blog, you usually run into two annoying extremes. On one side, you spin up a database (Postgres or MongoDB), attach object storage for images, wire up an authentication provider, and deploy a backend API—which means paying for hosting or nursing free-tier instances that sleep after fifteen minutes of inactivity. On the other side, you keep raw Markdown files in a repository and force yourself to open VS Code, resize images manually, commit, and push every time you want to fix a typo or publish a quick note.

There is a second problem that hits right after you publish: **distribution**. Writing on your own domain (`hridayesh.debstudio.in`) gives you full ownership and SEO authority, but most readers discover new writing on platforms like **Dev.to**, **Hashnode**, and **Medium**. In 2026, both Hashnode and Medium tightened their free tiers—Hashnode moved its GraphQL publishing API behind its Pro plan, and Medium stopped issuing new integration tokens for programmatic posting. Meanwhile, Dev.to still offers a clean, free REST API that supports `canonical_url`, so search engines always credit your original domain.

I wanted a single system inside my existing Vite + React portfolio on Vercel that solves all of these constraints at **$0/month**:

1. Write, attach images, edit, and publish directly from a password-protected admin page at `/blog/admin`.
2. Store every post and uploaded image durably inside GitHub—zero external database.
3. Render real, crawler-friendly static HTML per post at build time so Medium's URL importer and search engines never see an empty React `<div id="root"></div>`.
4. Route every post automatically by category via GitHub Actions: **technical** posts auto-publish and auto-update on **Dev.to** (plus email a quick Hashnode Free draft link), while **entertainment** posts trigger a 10-second **Medium Import** email with the live canonical URL and tags.

---

## Architecture Overview: Zero Idle Servers

Instead of running a separate Express server or hosting an n8n container 24/7, the entire pipeline runs on two free serverless primitives that already power the portfolio:

- **Vercel Node.js Functions (`/api/auth.js` and `/api/publish.js`)** running inside the same Vite repository on Vercel Hobby.
- **GitHub Actions (`.github/workflows/syndicate-blog.yml`)** triggered only when a Markdown file under `content/posts/*.md` is added or modified on `main`.

Here is the end-to-end lifecycle whenever I click **Publish** or **Update & Sync Post** in `/blog/admin`:

1. **Client-side image optimization:** Any cover or inline image selected in the browser is resized and compressed to WebP using an offscreen HTML5 `<canvas>` before leaving the device. This keeps every request well below Vercel Hobby's **4.5 MB** serverless payload limit and avoids bloating the Git repository with multi-megabyte raw PNGs.
2. **Server-side authentication (`/api/auth.js`):** Secrets never touch Vite's `VITE_*` client bundle. The admin password is checked on the server using Node's `crypto.timingSafeEqual` against `process.env.ADMIN_PASSWORD`, and a signed `HttpOnly; SameSite=Lax; Secure` HMAC-SHA256 session cookie (`hds_admin_session`) is issued with a 24-hour TTL.
3. **Atomic multi-file GitHub commit (`/api/publish.js`):** Rather than making separate commits for each image and the Markdown post—which would trigger multiple noisy Vercel rebuilds—`/api/publish.js` uses the **GitHub Git Data API** (`GET ref` -> `GET commit` -> `POST blob` -> `POST tree` -> `POST commit` -> `PATCH ref`). Every uploaded image (`public/blog-images/<slug>/<file>.webp`) and the post file (`content/posts/<slug>.md`) land on `main` in **one single atomic commit**.
4. **Static HTML & split RSS build (`scripts/build-blog-static.mjs`):** Pushing to `main` triggers Vercel's production build. Before Vite bundles the React app, the script parses all `content/posts/*.md` files into `src/data/generatedPosts.json`. Immediately after `vite build`, the same script runs in `--postbuild` mode to emit:
   - `dist/blog/<slug>/index.html` containing full semantic `<article>` HTML, `<h1>`, `<time>`, absolute image URLs, OpenGraph tags, Twitter cards, and `<link rel="canonical">`.
   - `dist/rss/tech.xml` (technical posts only), `dist/rss/entertainment.xml` (entertainment posts only), and `dist/rss/all.xml`.
5. **Automated syndication & edit sync (GitHub Actions):** The same push to `content/posts/*.md` triggers `syndicate-blog.yml`, which waits for `https://hridayesh.debstudio.in/blog/<slug>` to return HTTP `200` before calling downstream APIs.

---

## Solving the Vite SPA + Medium Importer Trap

One of the easiest traps to fall into with a Vite + React portfolio is assuming that client-side routing (`react-router-dom`) is enough for a blog. It works great for human visitors, because the browser downloads the JavaScript bundle and renders `<BlogPost />`.

However, **Medium's "Import a story" crawler**, LinkedIn link previews, and many RSS/social scrapers do **not** execute client-side JavaScript. If they request `https://hridayesh.debstudio.in/blog/my-post` and receive a bare `<div id="root"></div>`, Medium fails to extract the heading, body paragraphs, and embedded images.

Generating `dist/blog/<slug>/index.html` during `--postbuild` fixes this cleanly without migrating the entire portfolio to Next.js or paying for an SSR server:

- We take Vite's compiled `dist/index.html` (which already references the hashed CSS and JS bundles).
- We inject post-specific `<title>`, `<meta property="og:*">`, and `<link rel="canonical">` tags into `<head>`.
- We inject the compiled semantic `<article>` HTML directly inside `<div id="root">...</div>` with all relative `/blog-images/...` paths rewritten to full `https://hridayesh.debstudio.in/blog-images/...` URLs.
- In `vercel.json`, the catch-all SPA rewrite excludes `/blog/<slug>`, so Vercel serves the pre-rendered static `index.html` file directly from the CDN edge.

Crawlers and Medium's importer get instant, complete semantic HTML with zero latency, while human browsers hydrate smoothly into the full interactive React card-stack UI with theme switching intact.

---

## How Automated Dev.to Publishing & Two-Way Edit Sync Work

A naive syndication script calls `POST https://dev.to/api/articles` on every push. That works the first time, but the moment you fix a typo, add a new diagram, or expand an article, a naive script either creates a duplicate post on Dev.to or fails with a canonical URL conflict.

In `scripts/syndicate-post.mjs`, the syndication pipeline handles both **initial publishing** and **subsequent edits** cleanly:

```javascript
const existingRes = await fetch('https://dev.to/api/articles/me/all?per_page=100', {
  headers: { 'api-key': apiKey },
});
const existing = existingRes.ok ? await existingRes.json() : [];
const existingMatch = existing.find((a) => a.canonical_url === liveUrl);
```

Before sending anything to Dev.to, the workflow waits for Vercel to finish deploying `https://hridayesh.debstudio.in/blog/<slug>` so any newly uploaded images under `/blog-images/<slug>/` are already reachable over HTTPS. Then:

- **If `existingMatch` is null (new post):** It calls `POST https://dev.to/api/articles` with `published: true`, `canonical_url` locked to `https://hridayesh.debstudio.in/blog/<slug>`, sanitized tags (Dev.to enforces lowercase alphanumeric tags, max 4), and absolute image URLs.
- **If `existingMatch` is found (edited post):** It calls `PUT https://dev.to/api/articles/${existingMatch.id}` with the updated title, description, Markdown body, tags, and cover image.

That gives you a clean, predictable **~45-second eventual-consistency loop**: edit in `/blog/admin` -> atomic commit to GitHub -> Vercel deploys the live site + images -> GitHub Actions updates the exact Dev.to article in place and emails a confirmation summary via Gmail SMTP.

---

## Category Routing for Entertainment Posts (Medium Free)

Because Medium does not offer free write tokens for new integrations, forcing fragile headless-browser scraping into CI would break constantly and risk account bans. Instead, the workflow respects platform limits while eliminating manual friction:

- When a post has `category: "entertainment"`, GitHub Actions skips Dev.to entirely, waits until the canonical static HTML page is live on `hridayesh.debstudio.in`, and sends a structured email to my inbox containing:
  - The live canonical URL (`https://hridayesh.debstudio.in/blog/<slug>`)
  - A direct click-through link to `https://medium.com/p/import`
  - Ready-to-copy subtitle and tags
- Clicking the link and pasting the URL takes roughly ten seconds. Because `dist/blog/<slug>/index.html` serves semantic `<article>` HTML with absolute image paths and OpenGraph metadata, Medium imports the entire article, preserves formatting and images, and automatically sets the canonical link back to `hridayesh.debstudio.in`.

---

## Security Model & Principle of Least Privilege

Even for a personal portfolio, separating credentials strictly by trust boundary matters:

- **Vercel Environment Variables** hold only what `/api/auth` and `/api/publish` need: `ADMIN_PASSWORD`, `SESSION_SECRET`, `GITHUB_REPO`, `GITHUB_BRANCH`, and a **Fine-Grained GitHub PAT** (`GITHUB_TOKEN`) restricted strictly to `Hridayesh68/My-portfolio` with `Contents: Read and write` and `No access` to Actions, Secrets, or Workflows.
- **GitHub Actions Secrets** hold only what the syndication runner needs: `DEVTO_API_KEY`, `SMTP_USER`, `SMTP_PASS` (a dedicated Gmail App Password), and `NOTIFY_EMAIL`.
- **Frontend bundle** holds zero secrets and zero API keys.

---

## Trade-Offs and What Was Intentionally Skipped

Every architecture has trade-offs, and being honest about them keeps the codebase maintainable:

- **Build latency (~35–45 seconds):** Unlike a database-backed CMS where hitting Save reflects in 100ms, a Git-backed static build waits for Vercel's Vite build before the new post or edit goes live. For a personal blog publishing a few articles per week, waiting 40 seconds is an easy trade for $0 hosting, zero database backups, and full Git version history.
- **No heavy third-party Markdown libraries:** Instead of pulling large unified/remark/rehype bundles into the client, a focused 180-line zero-dependency Markdown compiler (`scripts/markdown.mjs`) powers both the build-time static HTML generator and the live preview tab in `/blog/admin`, keeping the entire portfolio JavaScript bundle lean and fast.

The result is a minimalist, ultra-fast Dev Studio blog where my own domain stays the single source of truth, GitHub acts as an indestructible versioned CMS, Vercel serves static SEO-ready HTML and split RSS feeds from the edge, and GitHub Actions keeps Dev.to synchronized on every publish and edit.
