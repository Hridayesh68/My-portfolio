import { verifySessionRequest } from './_session.js';
import { serializeFrontmatter, slugify } from '../scripts/markdown.mjs';

const SITE_URL = 'https://hridayesh.debstudio.in';

async function githubFetch(path, token, options = {}) {
  const res = await fetch(`https://api.github.com${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GitHub API ${res.status} on ${path}: ${text.slice(0, 300)}`);
  }

  return res.json();
}

function sanitizeFilename(name = '') {
  return String(name)
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || `image-${Date.now()}.webp`;
}

export async function POST(request) {
  try {
    if (!verifySessionRequest(request)) {
      return Response.json({ error: 'Unauthorized. Please sign in first.' }, { status: 401 });
    }

    const token = process.env.GITHUB_TOKEN;
    const repo = process.env.GITHUB_REPO || 'Hridayesh68/My-portfolio';
    const branch = process.env.GITHUB_BRANCH || 'main';

    if (!token) {
      console.error('[api/publish] GITHUB_TOKEN is missing.');
      return Response.json(
        { error: 'Server is missing GITHUB_TOKEN environment variable.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const title = String(body?.title || '').trim();
    const subtitle = String(body?.subtitle || '').trim();
    const content = String(body?.content || '').trim();
    const category = body?.category === 'entertainment' ? 'entertainment' : 'technical';
    const tags = Array.isArray(body?.tags)
      ? body.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 6)
      : [];
    const slug = slugify(body?.slug || title);
    const date = String(body?.date || new Date().toISOString().slice(0, 10));
    const images = Array.isArray(body?.images) ? body.images : [];
    let coverImage = String(body?.coverImage || '').trim();

    if (!title || !content) {
      return Response.json(
        { error: 'Title and blog content are required.' },
        { status: 400 }
      );
    }

    // Prepare files to commit atomically
    const filesToCommit = [];

    for (const img of images) {
      if (!img?.filename || !img?.base64) continue;
      const safeName = sanitizeFilename(img.filename);
      const repoPath = `public/blog-images/${slug}/${safeName}`;
      const base64Clean = String(img.base64).replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
      filesToCommit.push({
        path: repoPath,
        content: base64Clean,
        encoding: 'base64',
      });
      if (img.isCover) {
        coverImage = `/blog-images/${slug}/${safeName}`;
      }
    }

    const markdown = serializeFrontmatter(
      {
        title,
        subtitle,
        date,
        category,
        tags,
        coverImage,
        published: true,
      },
      content
    );

    filesToCommit.push({
      path: `content/posts/${slug}.md`,
      content: markdown,
      encoding: 'utf-8',
    });

    // Atomic GitHub Git Data API commit
    const refData = await githubFetch(`/repos/${repo}/git/ref/heads/${branch}`, token);
    const latestCommitSha = refData.object.sha;

    const commitData = await githubFetch(
      `/repos/${repo}/git/commits/${latestCommitSha}`,
      token
    );
    const baseTreeSha = commitData.tree.sha;

    const treeEntries = [];
    for (const file of filesToCommit) {
      const blob = await githubFetch(`/repos/${repo}/git/blobs`, token, {
        method: 'POST',
        body: JSON.stringify({
          content: file.content,
          encoding: file.encoding,
        }),
      });
      treeEntries.push({
        path: file.path,
        mode: '100644',
        type: 'blob',
        sha: blob.sha,
      });
    }

    const newTree = await githubFetch(`/repos/${repo}/git/trees`, token, {
      method: 'POST',
      body: JSON.stringify({
        base_tree: baseTreeSha,
        tree: treeEntries,
      }),
    });

    const newCommit = await githubFetch(`/repos/${repo}/git/commits`, token, {
      method: 'POST',
      body: JSON.stringify({
        message: `blog(${category}): publish "${title}"`,
        tree: newTree.sha,
        parents: [latestCommitSha],
      }),
    });

    await githubFetch(`/repos/${repo}/git/refs/heads/${branch}`, token, {
      method: 'PATCH',
      body: JSON.stringify({ sha: newCommit.sha }),
    });

    const liveUrl = `${SITE_URL}/blog/${slug}`;

    return Response.json(
      {
        ok: true,
        slug,
        category,
        commitSha: newCommit.sha,
        liveUrl,
        mediumImportUrl: 'https://medium.com/p/import',
        hashnodeImportUrl: 'https://hashnode.com/draft',
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('[api/publish POST] Error:', err);
    return Response.json(
      { error: err?.message || 'Failed to publish post to GitHub.' },
      { status: 500 }
    );
  }
}
