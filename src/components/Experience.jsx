import { memo } from 'react';
import { Briefcase, GraduationCap, Layers } from 'lucide-react';
import {
  EXPERIENCE_TIMELINE,
  SPECIALIZATIONS,
  EDUCATION,
} from '../data/portfolioData';

const Experience = memo(() => {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="reveal-on-scroll rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg"
    >
      <div className="flex flex-col gap-1">
        <span className="font-mono text-mono-sm accent-text uppercase">
          JOURNEY · TRAINING · ACADEMICS
        </span>
        <h2
          id="experience-heading"
          className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface"
        >
          Experience, Specializations &amp; Education
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
          Engineering progression from core Data Structures &amp; Algorithms to full-stack web architecture, ML dashboards, and academic milestones.
        </p>
      </div>

      {/* Main Two-Column Grid: Engineering Timeline (7 cols) + Education & Specializations (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left: Experience & Milestones */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="flex items-center gap-2">
            <Briefcase size={16} className="accent-text" aria-hidden="true" />
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
              ENGINEERING &amp; TRAINING TIMELINE
            </span>
          </div>

          {EXPERIENCE_TIMELINE.map((item, idx) => (
            <article
              key={item.id}
              style={{ '--reveal-delay': `${idx * 45}ms` }}
              className="reveal-on-scroll p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border flex flex-col gap-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-mono-sm accent-text">
                  {item.period}
                </span>
                <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface">
                  {item.metric}
                </span>
              </div>

              <div>
                <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {item.role}
                </h3>
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {item.organization}
                </p>
              </div>

              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {item.description}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-mono text-mono-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>

        {/* Right: Education + Domain Specializations */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          {/* Education Block */}
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center gap-2">
              <GraduationCap size={16} className="accent-text" aria-hidden="true" />
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                EDUCATION
              </span>
            </div>

            {EDUCATION.map((edu) => (
              <article
                key={edu.id}
                className="p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border flex flex-col gap-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {edu.period}
                  </span>
                  <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full accent-surface accent-text border accent-border-subtle">
                    {edu.score}
                  </span>
                </div>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mt-1">
                  {edu.degree}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {edu.institution} · {edu.location}
                </p>
              </article>
            ))}
          </div>

          {/* Specializations Block */}
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center gap-2">
              <Layers size={16} className="accent-text" aria-hidden="true" />
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                APPLIED SPECIALIZATIONS
              </span>
            </div>

            {SPECIALIZATIONS.map((spec) => (
              <article
                key={spec.title}
                className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {spec.title}
                  </h3>
                  <span className="font-mono text-mono-sm accent-text">
                    {spec.tag}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {spec.description}
                </p>
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pt-0.5">
                  Focus: {spec.highlight}
                </span>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});

export default Experience;
