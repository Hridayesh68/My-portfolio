import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import nodemailer from 'nodemailer';
import { parseFrontmatter } from './markdown.mjs';

const SITE_URL = 'https://hridayesh.debstudio.in';

function getChangedPostFiles() {
  const manualSlug = process.env.MANUAL_SLUG?.trim();
  if (manualSlug) {
    const target = `content/posts/${manualSlug.replace(/\.md$/, '')}.md`;
    return fs.existsSync(target) ? [target] : [];
  }

  try {
    const out = execSync('git diff --name-status HEAD~1 HEAD -- content/posts', {
      encoding: 'utf8',
    });
    return out
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => line.split(/\s+/))
      .filter(([status, file]) => (status === 'A' || status === 'M') && file?.endsWith('.md'))
      .map(([, file]) => file);
  } catch (err) {
    console.warn('[syndicate] git diff fallback:', err.message);
    return [];
  }
}

async function waitForLiveUrl(url, maxAttempts = 12, delayMs = 15000) {
  for (let i = 1; i <= maxAttempts; i++) {
    try {
      const res = await fetch(url, { method: 'GET' });
      if (res.ok) {
        console.log(`[syndicate] Live URL verified (HTTP ${res.status}): ${url}`);
        return true;
      }
      console.log(`[syndicate] Waiting for Vercel deploy (${i}/${maxAttempts}): HTTP ${res.status}`);
    } catch (err) {
      console.log(`[syndicate] Poll ${i}/${maxAttempts} failed: ${err.message}`);
    }
    if (i < maxAttempts) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  console.warn(`[syndicate] Timed out waiting for ${url}; proceeding anyway.`);
  return false;
}

function sanitizeDevtoTags(tags = []) {
  return tags
    .map((t) => String(t).toLowerCase().replace(/[^a-z0-9]/g, ''))
    .filter(Boolean)
    .slice(0, 4);
}

async function publishToDevTo(post, liveUrl) {
  const apiKey = process.env.DEVTO_API_KEY;
  if (!apiKey) {
    console.log('[syndicate] DEVTO_API_KEY not set; skipping Dev.to API publish.');
    return { skipped: true };
  }

  // Idempotency check by canonical_url
  const existingRes = await fetch('https://dev.to/api/articles/me/all?per_page=100', {
    headers: { 'api-key': apiKey },
  });
  if (existingRes.ok) {
    const existing = await existingRes.json();
    const match = Array.isArray(existing)
      ? existing.find((a) => a.canonical_url === liveUrl)
      : null;
    if (match) {
      console.log(`[syndicate] Already published on Dev.to: ${match.url}`);
      return { alreadyPublished: true, url: match.url };
    }
  }

  const absoluteBody = post.content.replace(
    /\]\(\/blog-images\//g,
    `](${SITE_URL}/blog-images/`
  );

  const payload = {
    article: {
      title: post.title,
      published: true,
      body_markdown: absoluteBody,
      tags: sanitizeDevtoTags(post.tags),
      canonical_url: liveUrl,
      ...(post.subtitle ? { description: post.subtitle } : {}),
      ...(post.coverImage
        ? {
            main_image: post.coverImage.startsWith('http')
              ? post.coverImage
              : `${SITE_URL}${post.coverImage}`,
          }
        : {}),
    },
  };

  const res = await fetch('https://dev.to/api/articles', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Dev.to publish failed (${res.status}): ${errText.slice(0, 300)}`);
  }

  const created = await res.json();
  console.log(`[syndicate] Published to Dev.to: ${created.url}`);
  return { url: created.url };
}

async function sendNotificationEmail({ subject, html, text }) {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to = process.env.NOTIFY_EMAIL || user;

  if (!user || !pass) {
    console.log('[syndicate] SMTP_USER / SMTP_PASS not set; skipping email notification.');
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"Hridayesh Dev Studio Blog" <${user}>`,
    to,
    subject,
    text,
    html,
  });

  console.log(`[syndicate] Email notification sent to ${to}`);
}

async function main() {
  const files = getChangedPostFiles();
  if (!files.length) {
    console.log('[syndicate] No added/modified blog posts in this commit.');
    return;
  }

  for (const relFile of files) {
    const fullPath = path.resolve(relFile);
    if (!fs.existsSync(fullPath)) continue;

    const slug = path.basename(relFile, '.md');
    const raw = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = parseFrontmatter(raw);

    if (data.published === false) {
      console.log(`[syndicate] Skipping unpublished draft: ${slug}`);
      continue;
    }

    const post = {
      slug,
      title: data.title || slug,
      subtitle: data.subtitle || '',
      category: data.category === 'entertainment' ? 'entertainment' : 'technical',
      tags: Array.isArray(data.tags) ? data.tags : [],
      coverImage: data.coverImage || '',
      content,
    };

    const liveUrl = `${SITE_URL}/blog/${slug}`;
    await waitForLiveUrl(liveUrl);

    if (post.category === 'technical') {
      const devtoResult = await publishToDevTo(post, liveUrl);
      const devtoLine = devtoResult?.url
        ? `Dev.to Live URL: ${devtoResult.url}`
        : 'Dev.to: Skipped (set DEVTO_API_KEY secret to enable auto-publish)';

      await sendNotificationEmail({
        subject: `[Tech Blog Live] ${post.title}`,
        text: [
          `Your technical post "${post.title}" is live!`,
          ``,
          `Canonical URL: ${liveUrl}`,
          devtoLine,
          ``,
          `Hashnode Free 1-Click Import:`,
          `1. Open https://hashnode.com/draft`,
          `2. Paste your canonical URL (${liveUrl}) or Markdown`,
          `3. Tags: ${post.tags.join(', ')}`,
        ].join('\n'),
        html: `
          <h2>Your Technical Post Is Live</h2>
          <p><strong>${post.title}</strong></p>
          ${post.subtitle ? `<p>${post.subtitle}</p>` : ''}
          <p><strong>Canonical URL:</strong> <a href="${liveUrl}">${liveUrl}</a></p>
          <p><strong>Dev.to:</strong> ${
            devtoResult?.url
              ? `<a href="${devtoResult.url}">${devtoResult.url}</a>`
              : 'Skipped (add <code>DEVTO_API_KEY</code> in GitHub Secrets)'
          }</p>
          <hr />
          <h3>Hashnode Free Quick Import</h3>
          <p>Open <a href="https://hashnode.com/draft">Hashnode Drafts</a> and set canonical URL to <code>${liveUrl}</code>.</p>
          <p><strong>Tags:</strong> ${post.tags.join(', ') || 'none'}</p>
        `,
      });
    } else {
      await sendNotificationEmail({
        subject: `[Entertainment Blog Ready for Medium] ${post.title}`,
        text: [
          `Your entertainment post "${post.title}" is live on hridayesh.debstudio.in!`,
          ``,
          `Canonical URL to import into Medium: ${liveUrl}`,
          `Direct Medium Importer: https://medium.com/p/import`,
          ``,
          `Subtitle: ${post.subtitle}`,
          `Suggested Tags: ${post.tags.join(', ')}`,
        ].join('\n'),
        html: `
          <h2>Your Entertainment Post Is Live</h2>
          <p><strong>${post.title}</strong></p>
          ${post.subtitle ? `<p>${post.subtitle}</p>` : ''}
          <p><strong>Live Canonical URL:</strong> <a href="${liveUrl}">${liveUrl}</a></p>
          <hr />
          <h3>Import to Medium in 10 Seconds</h3>
          <ol>
            <li>Open <a href="https://medium.com/p/import"><strong>Medium Story Importer</strong></a></li>
            <li>Paste: <code>${liveUrl}</code></li>
            <li>Medium will automatically pull the title, body, images, and canonical link.</li>
          </ol>
          <p><strong>Suggested Tags:</strong> ${post.tags.join(', ') || 'none'}</p>
        `,
      });
    }
  }
}

main().catch((err) => {
  console.error('[syndicate] Fatal error:', err);
  process.exit(1);
});
