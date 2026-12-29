import { memo } from 'react';
import { ArrowDownRight, Download, Mail, Github, Linkedin } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

const Hero = memo(() => {
  const handleScrollToProjects = (e) => {
    e.preventDefault();
    const el = document.getElementById('projects');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="reveal-on-scroll rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant accent-border accent-glow p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg"
    >
      {/* Hero Header: Name & Tagline on Left, Portrait on Right */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-sm min-w-0">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm accent-text tracking-wide uppercase">
              {PROFILE.tagline}
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--accent-hex)' }}
                aria-hidden="true"
              />
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                OPEN TO ROLES
              </span>
            </span>
          </div>

          <h1
            id="hero-heading"
            className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance mt-1"
          >
            Hi, I am Hridayesh
          </h1>
        </div>

        <figure className="w-32 h-32 sm:w-36 sm:h-36 md:w-40 md:h-40 rounded-xl overflow-hidden border accent-border bg-light-surface-container-high dark:bg-dark-surface-container-high shrink-0">
          <img
            src="/assets/hridayesh-avatar.jpg"
            alt={PROFILE.name}
            className="w-full h-full object-cover object-bottom scale-110 origin-bottom-right"
          />
        </figure>
      </div>

      {/* Bio */}
      <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-3xl text-pretty">
        {PROFILE.bio}
      </p>

      {/* Core Highlights Strip */}
      <ul className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
        {PROFILE.highlights.map((point, idx) => (
          <li
            key={idx}
            className="p-3.5 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant/70 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            {point}
          </li>
        ))}
      </ul>

      {/* Compact Tech Stack Pills */}
      <div className="flex flex-wrap items-center gap-gutter-sm" aria-label="Core technology stack">
        {PROFILE.heroStack.map((tech) => (
          <span
            key={tech}
            className="px-3 py-1 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant interactive-lift"
          >
            <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
              {tech}
            </span>
          </span>
        ))}
      </div>

      {/* Action Buttons Row */}
      <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
        <a
          href="#projects"
          onClick={handleScrollToProjects}
          className="accent-bg accent-border inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full border interactive-lift focus-accent"
        >
          <span className="font-label text-label-lg">Explore Selected Work</span>
          <ArrowDownRight size={16} aria-hidden="true" />
        </a>

        <a
          href={PROFILE.resumeUrl}
          download="GeneralCV-Hridayesh.pdf"
          className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border interactive-lift focus-accent"
        >
          <Download size={15} className="accent-text" aria-hidden="true" />
          <span className="font-label text-label-lg">Download Resume</span>
        </a>

        <a
          href={`mailto:${PROFILE.email}`}
          className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border interactive-lift focus-accent"
        >
          <Mail size={15} className="accent-text" aria-hidden="true" />
          <span className="font-label text-label-lg">Email</span>
        </a>

        <a
          href={PROFILE.github}
          target="_blank"
          rel="me noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border interactive-lift focus-accent"
        >
          <Github size={15} className="accent-text" aria-hidden="true" />
          <span className="font-label text-label-lg">GitHub</span>
        </a>

        <a
          href={PROFILE.linkedin}
          target="_blank"
          rel="me noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border interactive-lift focus-accent"
        >
          <Linkedin size={15} className="accent-text" aria-hidden="true" />
          <span className="font-label text-label-lg">LinkedIn</span>
        </a>

        <a
          href={PROFILE.devto}
          target="_blank"
          rel="me noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border interactive-lift focus-accent"
        >
          <span className="font-label text-label-lg">Dev.to</span>
        </a>
      </div>
    </section>
  );
});

export default Hero;
