import { useState, memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, PenSquare, Rss, Clock } from 'lucide-react';
import posts from '../data/generatedPosts.json';

const BlogSection = memo(() => {
  const [category, setCategory] = useState('all');

  const filtered =
    category === 'all'
      ? posts.slice(0, 4)
      : posts.filter((p) => p.category === category).slice(0, 4);

  return (
    <section
      id="blog"
      aria-labelledby="blog-heading"
      className="reveal-on-scroll rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-mono-sm accent-text uppercase">
            DEV STUDIO WRITING · {posts.length} {posts.length === 1 ? 'POST' : 'POSTS'}
          </span>
          <h2
            id="blog-heading"
            className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Blog &amp; Engineering Notes
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
            Technical deep-dives auto-syndicated to Dev.to and entertainment stories formatted for Medium—all hosted canonically on hridayesh.debstudio.in.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border interactive-lift font-label text-label-sm focus-accent"
          >
            <span>All Posts</span>
            <ArrowUpRight size={14} className="accent-text" />
          </Link>
          <Link
            to="/blog/admin"
            className="accent-bg accent-border inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border interactive-lift font-label text-label-sm focus-accent"
          >
            <PenSquare size={14} />
            <span>Write Post</span>
          </Link>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div
          role="tablist"
          aria-label="Filter blog posts by category"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
        >
          {[
            { id: 'all', label: 'All' },
            { id: 'technical', label: 'Technical (Dev.to)' },
            { id: 'entertainment', label: 'Entertainment (Medium)' },
          ].map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(tab.id)}
                className={`px-3 py-1.5 rounded font-label text-label-sm transition-colors duration-state-change focus-accent ${
                  active
                    ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high accent-text border accent-border'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <a
            href="/rss/tech.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover-accent-text"
          >
            <Rss size={13} className="accent-text" />
            <span>Tech RSS</span>
          </a>
          <a
            href="/rss/entertainment.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover-accent-text"
          >
            <Rss size={13} className="accent-text" />
            <span>Entertainment RSS</span>
          </a>
        </div>
      </div>

      {/* Posts Grid */}
      {filtered.length === 0 ? (
        <div className="p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center">
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No posts in this category yet. Publish your first one from the Admin Studio.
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

                <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface group-hover:underline">
                  {post.title}
                </h3>

                {post.subtitle && (
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                    {post.subtitle}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50">
                <div className="flex flex-wrap gap-1.5">
                  {post.tags.slice(0, 3).map((tag) => (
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
    </section>
  );
});

export default BlogSection;
