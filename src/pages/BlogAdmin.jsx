import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Lock,
  LogOut,
  ImagePlus,
  Send,
  Loader2,
  CheckCircle2,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import { renderMarkdownToHtml, slugify } from '../../scripts/markdown.mjs';
import existingPosts from '../data/generatedPosts.json';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

/**
 * Compresses an uploaded image in-browser so total request stays well below Vercel's 4.5 MB limit.
 */
async function compressImageToBase64(file, maxWidth = 1400, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const width = Math.round(img.width * scale);
      const height = Math.round(img.height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/webp', quality);
      const baseName = file.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9-_]/g, '-');
      resolve({
        filename: `${baseName || 'img'}-${Date.now().toString(36)}.webp`,
        base64: dataUrl,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode image file.'));
    };
    img.src = objectUrl;
  });
}

export default function BlogAdmin() {
  useDocumentMeta({
    title: 'Admin Publisher — Hridayesh Deb Sarma',
    description: 'Private admin editor for hridayesh.debstudio.in blog.',
    canonicalPath: '/blog/admin',
    robots: 'noindex, nofollow',
  });

  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Editor state
  const [editingSlug, setEditingSlug] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [category, setCategory] = useState('technical');
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');
  const [existingCoverImage, setExistingCoverImage] = useState('');
  const [images, setImages] = useState([]); // [{ filename, base64, isCover }]
  const [editorTab, setEditorTab] = useState('write'); // 'write' | 'preview'

  const loadPostForEditing = (slugToLoad) => {
    setPublishError('');
    setPublishResult(null);
    setImages([]);
    if (!slugToLoad) {
      setEditingSlug('');
      setTitle('');
      setSubtitle('');
      setCustomSlug('');
      setCategory('technical');
      setTagsInput('');
      setContent('');
      setExistingCoverImage('');
      return;
    }
    const found = existingPosts.find((p) => p.slug === slugToLoad);
    if (!found) return;
    setEditingSlug(found.slug);
    setTitle(found.title || '');
    setSubtitle(found.subtitle || '');
    setCustomSlug(found.slug);
    setCategory(found.category === 'entertainment' ? 'entertainment' : 'technical');
    setTagsInput(Array.isArray(found.tags) ? found.tags.join(', ') : '');
    setContent(found.content || '');
    setExistingCoverImage(found.coverImage || '');
  };

  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState('');
  const [publishResult, setPublishResult] = useState(null);

  const effectiveSlug = useMemo(() => slugify(customSlug || title), [customSlug, title]);

  useEffect(() => {
    fetch('/api/auth')
      .then((r) => (r.ok ? r.json() : { authenticated: false }))
      .then((d) => setAuthenticated(Boolean(d?.authenticated)))
      .catch(() => setAuthenticated(false))
      .finally(() => setAuthChecked(true));
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data?.error || 'Invalid password.');
      } else {
        setAuthenticated(true);
        setPassword('');
      }
    } catch {
      setAuthError('Could not reach /api/auth. Ensure Vercel Functions are running.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' }).catch(() => {});
    setAuthenticated(false);
  };

  const handleImageUpload = async (e, isCover = false) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImageToBase64(file);
      setImages((prev) => {
        const cleaned = isCover ? prev.filter((i) => !i.isCover) : prev;
        return [...cleaned, { ...compressed, isCover }];
      });
      if (!isCover) {
        const mdSnippet = `\n![${file.name.replace(/\.[^.]+$/, '')}](/blog-images/${effectiveSlug}/${compressed.filename})\n`;
        setContent((prev) => `${prev}${mdSnippet}`);
      }
    } catch (err) {
      setPublishError(err.message);
    }
  };

  const removeImage = (filename) => {
    setImages((prev) => prev.filter((i) => i.filename !== filename));
  };

  const previewHtml = useMemo(() => {
    let previewMd = content;
    for (const img of images) {
      previewMd = previewMd.replaceAll(`/blog-images/${effectiveSlug}/${img.filename}`, img.base64);
    }
    return renderMarkdownToHtml(previewMd);
  }, [content, images, effectiveSlug]);

  const handlePublish = async (e) => {
    e.preventDefault();
    setPublishError('');
    setPublishResult(null);
    setPublishing(true);

    try {
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          subtitle,
          slug: effectiveSlug,
          category,
          tags,
          content,
          coverImage: existingCoverImage,
          images,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setPublishError(data?.error || 'Publish failed.');
      } else {
        setPublishResult(data);
        if (!editingSlug) {
          setTitle('');
          setSubtitle('');
          setCustomSlug('');
          setTagsInput('');
          setContent('');
          setExistingCoverImage('');
        }
        setImages([]);
      }
    } catch {
      setPublishError('Network error calling /api/publish.');
    } finally {
      setPublishing(false);
    }
  };

  const coverImg = images.find((i) => i.isCover);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between gap-gutter-sm">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover-accent-text focus-accent rounded"
        >
          <ArrowLeft size={14} />
          <span>BACK TO BLOG</span>
        </Link>

        {authenticated && (
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border font-mono text-mono-sm focus-accent"
          >
            <LogOut size={13} />
            <span>SIGN OUT</span>
          </button>
        )}
      </div>

      {!authChecked ? (
        <div className="p-gutter-xl rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-2 font-mono text-mono-sm">
          <Loader2 size={16} className="animate-spin accent-text" />
          <span>Checking admin session...</span>
        </div>
      ) : !authenticated ? (
        <section className="max-w-md mx-auto w-full rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant accent-border p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm accent-text">
              <Lock size={13} />
              <span>ADMIN STUDIO · HRIDAYESH.DEBSTUDIO.IN</span>
            </span>
            <h1 className="font-headline text-headline-md">Sign In to Publish</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Enter your admin password to publish posts directly to GitHub, Dev.to, and Medium.
            </p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ADMIN PASSWORD
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-body-md input-accent"
              />
            </label>

            {authError && (
              <p className="font-body text-body-sm text-light-error dark:text-dark-error">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="accent-bg accent-border inline-flex items-center justify-center gap-2 py-2.5 rounded-lg border font-label text-label-lg interactive-lift focus-accent disabled:opacity-60"
            >
              {authLoading ? <Loader2 size={16} className="animate-spin" /> : <Lock size={15} />}
              <span>{authLoading ? 'Verifying...' : 'Sign In'}</span>
            </button>
          </form>
        </section>
      ) : (
        <section className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-mono-sm accent-text uppercase">
                ADMIN PUBLISHER · GIT-BACKED CMS
              </span>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg">
                {editingSlug ? 'Edit Existing Post' : 'Publish New Blog Post'}
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Commits Markdown + compressed images to GitHub. Technical edits auto-sync to Dev.to via PUT API after Vercel deploys.
              </p>
            </div>

            <label className="flex flex-col gap-1 shrink-0 min-w-[220px]">
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                LOAD POST TO EDIT
              </span>
              <select
                value={editingSlug}
                onChange={(e) => loadPostForEditing(e.target.value)}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-body text-body-sm input-accent"
              >
                <option value="">+ Create New Post</option>
                {existingPosts.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    Edit: {p.title}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {publishResult && (
            <div className="p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border accent-border flex flex-col gap-3">
              <div className="flex items-center gap-2 accent-text font-title text-title-md">
                <CheckCircle2 size={18} />
                <span>Committed to GitHub! Vercel &amp; GitHub Actions are running.</span>
              </div>
              <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant break-all">
                Live URL (~40s): {publishResult.liveUrl} · Commit: {publishResult.commitSha?.slice(0, 7)}
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={publishResult.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="accent-bg accent-border inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-label text-label-sm"
                >
                  <span>Open Live Post</span>
                  <ExternalLink size={13} />
                </a>
                {publishResult.category === 'entertainment' ? (
                  <a
                    href={publishResult.mediumImportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border font-label text-label-sm"
                  >
                    <span>Import to Medium</span>
                    <ExternalLink size={13} />
                  </a>
                ) : (
                  <a
                    href={publishResult.hashnodeImportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border font-label text-label-sm"
                  >
                    <span>Open Hashnode Draft</span>
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handlePublish} className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  BLOG TITLE *
                </span>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Designing a Zero-Latency WebGL Shader"
                  className="w-full rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-body-md input-accent"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  CATEGORY &amp; ROUTING *
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-body-md input-accent"
                >
                  <option value="technical">Technical → Auto-Publish Dev.to + Hashnode Email</option>
                  <option value="entertainment">Entertainment → Medium Import Email</option>
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                HEADING / SUBTITLE
              </span>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Concise hook shown on cards, RSS feeds, and Medium/Dev.to"
                className="w-full rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-body-md input-accent"
              />
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  URL SLUG (AUTO: {effectiveSlug})
                </span>
                <input
                  type="text"
                  value={customSlug}
                  onChange={(e) => setCustomSlug(e.target.value)}
                  placeholder={effectiveSlug}
                  className="w-full rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2 font-mono text-mono-sm input-accent"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  TAGS (COMMA SEPARATED, MAX 4 FOR DEV.TO)
                </span>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="react, ai, webdev, gaming"
                  className="w-full rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2 font-mono text-mono-sm input-accent"
                />
              </label>
            </div>

            {/* Image Upload Bar */}
            <div className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  IMAGES (AUTO-COMPRESSED TO WEBP FOR GITHUB)
                </span>
                <div className="flex flex-wrap gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border font-label text-label-sm">
                    <ImagePlus size={14} className="accent-text" />
                    <span>{coverImg ? 'Replace Cover' : 'Upload Cover Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e, true)}
                    />
                  </label>

                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border font-label text-label-sm">
                    <ImagePlus size={14} className="accent-text" />
                    <span>Insert Inline Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e, false)}
                    />
                  </label>
                </div>
              </div>

              {images.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {images.map((img) => (
                    <div
                      key={img.filename}
                      className="relative w-28 rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low"
                    >
                      <img src={img.base64} alt={img.filename} className="w-full h-16 object-cover" />
                      <div className="px-1.5 py-1 flex items-center justify-between gap-1">
                        <span className="font-mono text-[10px] truncate">
                          {img.isCover ? 'COVER' : 'INLINE'}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeImage(img.filename)}
                          aria-label={`Remove ${img.filename}`}
                          className="text-light-error dark:text-dark-error"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Markdown Editor + Live Preview */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  CONTENT (MARKDOWN) *
                </span>
                <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
                  {['write', 'preview'].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setEditorTab(tab)}
                      className={`px-3 py-1 rounded font-mono text-mono-sm uppercase ${
                        editorTab === tab
                          ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high accent-text'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {editorTab === 'write' ? (
                <textarea
                  rows={12}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="## Start writing in Markdown..."
                  className="w-full rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 font-mono text-mono-md input-accent resize-y"
                />
              ) : (
                <div className="min-h-[280px] rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg">
                  {coverImg && (
                    <img
                      src={coverImg.base64}
                      alt="Cover preview"
                      className="w-full max-h-64 object-cover rounded-lg mb-4"
                    />
                  )}
                  <div
                    className="blog-prose"
                    dangerouslySetInnerHTML={{
                      __html: previewHtml || '<p>Nothing to preview yet.</p>',
                    }}
                  />
                </div>
              )}
            </div>

            {publishError && (
              <p className="font-body text-body-sm text-light-error dark:text-dark-error">
                {publishError}
              </p>
            )}

            <button
              type="submit"
              disabled={publishing}
              className="accent-bg accent-border inline-flex items-center justify-center gap-2 py-3 px-gutter-lg rounded-lg border font-label text-label-lg interactive-lift focus-accent disabled:opacity-60"
            >
              {publishing ? <Loader2 size={17} className="animate-spin" /> : <Send size={16} />}
              <span>
                {publishing
                  ? 'Committing to GitHub...'
                  : editingSlug
                  ? 'Update & Sync Post'
                  : 'Publish Blog Post'}
              </span>
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
