import { memo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SKILL_CATEGORIES, INTERESTS, PLATFORMS } from '../data/portfolioData';

const TechStack = memo(() => {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="reveal-on-scroll rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg"
    >
      <div className="flex flex-col gap-1">
        <span className="font-mono text-mono-sm accent-text uppercase">
          TECHNICAL ARSENAL &amp; ECOSYSTEM
        </span>
        <h2
          id="skills-heading"
          className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface"
        >
          Technical Toolkit &amp; Platforms
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
          Core languages, frameworks, machine learning libraries, analytics suites, and 3D engines used across production projects.
        </p>
      </div>

      {/* 3x2 Card-in-Card Grid (Exact code.html Section Card 4 Pattern) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 items-stretch gap-gutter-md">
        {SKILL_CATEGORIES.map((cat, idx) => (
          <article
            key={cat.id}
            style={{ '--reveal-delay': `${idx * 40}ms` }}
            className="reveal-on-scroll h-full p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border flex flex-col gap-gutter-md"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {cat.title}
              </h3>
              <span className="font-mono text-mono-sm px-2 py-0.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high accent-text shrink-0 tabular-nums">
                {cat.items.length} skills
              </span>
            </header>

            <div className="flex flex-wrap gap-2">
              {cat.items.map((item) => (
                <span
                  key={item}
                  className="px-2.5 py-1 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant/60 interactive-lift"
                >
                  <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                    {item}
                  </span>
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>

      {/* Interests & Coding/Cloud Platforms Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
        <div className="lg:col-span-5 p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <span className="font-mono text-mono-sm accent-text uppercase">
            FOCUS AREAS &amp; INTERESTS
          </span>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((interest) => (
              <span
                key={interest}
                className="px-2.5 py-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <span className="font-mono text-mono-sm accent-text uppercase">
            DEVELOPER &amp; CLOUD PLATFORMS
          </span>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((platform) => (
              <a
                key={platform.name}
                href={platform.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border interactive-lift focus-accent"
              >
                <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                  {platform.name}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hidden sm:inline">
                  {platform.handle}
                </span>
                <ArrowUpRight size={13} className="accent-text" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});

export default TechStack;
