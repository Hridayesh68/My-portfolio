import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Copy, Check, ExternalLink } from 'lucide-react';
import posts from '../data/generatedPosts.json';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export default function BlogPost() {
  const { slug } = useParams();
  const [copied, setCopied] = useState(false);
  const post = posts.find((p) => p.slug === slug);

  useDocumentMeta({
    title: post
      ? `${post.title} — Hridayesh Deb Sarma`
      : 'Article Not Found — Hridayesh Deb Sarma',
    description: post
      ? post.subtitle || post.title
      : 'Requested blog article could not be found on hridayesh.debstudio.in.',
    canonicalPath: post ? `/blog/${post.slug}` : `/blog/${slug || ''}`,
    robots: post
      ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      : 'noindex, nofollow',
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [slug]);

  if (!post) {
    return (
      <section className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col items-start gap-gutter-md">
        <span className="font-mono text-mono-sm accent-text">404 · POST NOT FOUND</span>
        <h1 className="font-headline text-headline-lg">Article not found</h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          This post may still be deploying on Vercel or the URL slug may have changed.
        </p>
        <Link
          to="/blog"
          className="accent-bg accent-border inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-lg border font-label text-label-lg"
        >
          <ArrowLeft size={15} />
          <span>Back to Blog</span>
        </Link>
      </section>
    );
  }

  const canonicalUrl = `https://hridayesh.debstudio.in/blog/${post.slug}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover-accent-text focus-accent rounded"
        >
          <ArrowLeft size={14} />
          <span>ALL POSTS</span>
        </Link>

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border font-mono text-mono-sm focus-accent"
        >
          {copied ? <Check size={13} className="accent-text" /> : <Copy size={13} />}
          <span>{copied ? 'COPIED URL' : 'COPY LINK'}</span>
        </button>
      </div>

      <article className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
        <header className="flex flex-col gap-3 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-gutter-lg">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high accent-text uppercase">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              <Clock size={13} />
              <span>{post.readingTime} min read</span>
              <span>·</span>
              <time dateTime={post.date}>{post.date}</time>
            </span>
          </div>

          <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            {post.title}
          </h1>

          {post.subtitle && (
            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-3xl">
              {post.subtitle}
            </p>
          )}

          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-mono text-mono-sm"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </header>

        {post.coverImage && (
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full max-h-[460px] object-cover rounded-lg border border-light-outline-variant dark:border-dark-outline-variant"
          />
        )}

        <div
          className="blog-prose max-w-3xl"
          dangerouslySetInnerHTML={{ __html: post.html }}
        />

        <footer className="pt-gutter-md border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span>CANONICAL: {canonicalUrl}</span>
          <a
            href={post.category === 'technical' ? '/rss/tech.xml' : '/rss/entertainment.xml'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 accent-text hover:underline"
          >
            <span>Subscribe via RSS</span>
            <ExternalLink size={12} />
          </a>
        </footer>
      </article>
    </div>
  );
}
