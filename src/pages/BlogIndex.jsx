import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, PenSquare, Rss, Search, Clock } from 'lucide-react';
import posts from '../data/generatedPosts.json';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export default function BlogIndex() {
  useDocumentMeta({
    title: 'Blog & Engineering Notes — Hridayesh Deb Sarma | hridayesh.debstudio.in',
    description:
      'Technical engineering deep-dives, AIOps case studies, and entertainment stories published canonically on hridayesh.debstudio.in.',
    canonicalPath: '/blog',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  });

  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (category !== 'all' && post.category !== category) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.subtitle.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover-accent-text focus-accent rounded"
        >
          <ArrowLeft size={14} />
          <span>BACK TO PORTFOLIO</span>
        </Link>

        <Link
          to="/blog/admin"
          className="accent-bg accent-border inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border interactive-lift font-label text-label-sm focus-accent"
        >
          <PenSquare size={14} />
          <span>Admin Publisher</span>
        </Link>
      </div>

      <section className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-mono-sm accent-text uppercase">
            HRIDAYESH DEV STUDIO · BLOG ARCHIVE
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Articles, Engineering Logs &amp; Stories
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
            Canonical home for all technical articles (synced to Dev.to) and entertainment writing (formatted for Medium).
          </p>
        </div>

        {/* Search + Category Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant self-start">
            {[
              { id: 'all', label: `All (${posts.length})` },
              {
                id: 'technical',
                label: `Technical (${posts.filter((p) => p.category === 'technical').length})`,
              },
              {
                id: 'entertainment',
                label: `Entertainment (${posts.filter((p) => p.category === 'entertainment').length})`,
              },
            ].map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`px-3 py-1.5 rounded font-label text-label-sm transition-colors duration-state-change focus-accent ${
                    active
                      ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high accent-text border accent-border'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative flex-1 sm:max-w-xs">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title or tag..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm input-accent"
            />
          </div>
        </div>

        {/* Posts List */}
        {filtered.length === 0 ? (
          <div className="p-gutter-xl rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center">
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No matching posts found.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {filtered.map((post) => (
              <Link
                key={post.slug}
                to={`/blog/${post.slug}`}
                className="group p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border interactive-lift flex flex-col justify-between gap-gutter-md focus-accent"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high accent-text uppercase">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      <Clock size={12} />
                      <span>{post.readingTime} min</span>
                      <span>·</span>
                      <span>{post.date}</span>
                    </span>
                  </div>

                  {post.coverImage && (
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      loading="lazy"
                      className="w-full aspect-video object-cover rounded-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60"
                    />
                  )}

                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface group-hover:underline">
                    {post.title}
                  </h2>

                  {post.subtitle && (
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {post.subtitle}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50">
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 font-label text-label-sm accent-text">
                    <span>Read</span>
                    <ArrowUpRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* RSS Strip */}
        <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span>RSS FEEDS:</span>
          <a href="/rss/tech.xml" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover-accent-text">
            <Rss size={13} className="accent-text" />
            <span>/rss/tech.xml</span>
          </a>
          <a href="/rss/entertainment.xml" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover-accent-text">
            <Rss size={13} className="accent-text" />
            <span>/rss/entertainment.xml</span>
          </a>
        </div>
      </section>
    </div>
  );
}
