import { useState, useEffect, memo } from 'react';
import {
  BarChart3,
  BrainCircuit,
  FileSearch,
  Route,
  CheckSquare,
  ChevronUp,
  ArrowRight,
  ArrowUpRight,
  Github,
  ExternalLink,
  X,
} from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';

const ICON_MAP = {
  'bar-chart': BarChart3,
  brain: BrainCircuit,
  'file-search': FileSearch,
  route: Route,
  'check-square': CheckSquare,
};

const CaseStudyModal = memo(({ project, onClose }) => {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-surface-container-lowest/80 backdrop-blur-sm"
    >
      <div className="modal-animate w-full max-w-2xl rounded-xl bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border accent-border shadow-2xl overflow-hidden flex flex-col max-h-[88dvh]">
        {/* Modal Header */}
        <header className="flex items-start justify-between gap-gutter-md p-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant shrink-0">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm accent-text uppercase">
              {project.discipline}
            </span>
            <h3 id="case-modal-title" className="font-headline text-headline-md">
              {project.name}
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {project.subtitle} · {project.year}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study dialog"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border focus-accent transition-colors duration-state-change shrink-0"
          >
            <X size={18} />
          </button>
        </header>

        {/* Modal Body */}
        <div className="p-gutter-lg flex flex-col gap-gutter-md overflow-y-auto">
          <img
            src={project.image}
            alt={`${project.name} preview`}
            className="w-full aspect-video object-cover rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest"
          />

          {/* KPI Metrics Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            {project.metrics.map((m) => (
              <div
                key={m.label}
                className="p-gutter-sm rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
              >
                <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {m.label}
                </div>
                <div className="font-title text-title-md accent-text tabular-nums mt-0.5">
                  {m.value}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <div className="p-gutter-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
              <span className="font-mono text-mono-sm accent-text block mb-1">
                ARCHITECTURE &amp; IMPLEMENTATION
              </span>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {project.architecture}
              </p>
            </div>

            <div className="p-gutter-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
              <span className="font-mono text-mono-sm accent-text block mb-1">
                OUTCOME &amp; IMPACT
              </span>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {project.outcome}
              </p>
            </div>
          </div>

          {/* Stack Tags */}
          <div className="flex flex-wrap items-center gap-gutter-sm">
            {project.tags.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-highest border border-light-outline-variant dark:border-dark-outline-variant"
              >
                <span className="font-mono text-mono-sm">{tech}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Modal Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-gutter-sm p-gutter-lg border-t border-light-outline-variant dark:border-dark-outline-variant shrink-0">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <a
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="accent-bg accent-border inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-lg border interactive-lift focus-accent"
            >
              <span className="font-label text-label-lg">Open Live Demo</span>
              <ExternalLink size={15} />
            </a>
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border interactive-lift focus-accent"
            >
              <Github size={15} />
              <span className="font-label text-label-lg">View Source</span>
            </a>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-2 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border focus-accent transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">Close</span>
          </button>
        </footer>
      </div>
    </div>
  );
});

const Projects = memo(() => {
  // First project expanded by default, matching code.html
  const [openIds, setOpenIds] = useState(() => new Set([PROJECTS[0].id]));
  const [activeModalProject, setActiveModalProject] = useState(null);

  const toggleAccordion = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <>
      <section
        id="projects"
        aria-labelledby="projects-heading"
        className="reveal-on-scroll rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm accent-text uppercase">
              SELECTED WORK · {PROJECTS.length} SYSTEMS
            </span>
            <h2
              id="projects-heading"
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Selected Projects &amp; Architecture
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
              Expand any project below to inspect its interface, system architecture, live deployment, and source repository, or open the full case study modal.
            </p>
          </div>
        </div>

        {/* Expandable Accordion List */}
        <div className="flex flex-col gap-gutter-md">
          {PROJECTS.map((project, index) => {
            const isOpen = openIds.has(project.id);
            const Icon = ICON_MAP[project.icon] || BarChart3;

            return (
              <article
                key={project.id}
                style={{ '--reveal-delay': `${index * 45}ms` }}
                className={`reveal-on-scroll rounded-lg bg-light-surface-container dark:bg-dark-surface-container border transition-colors duration-state-change overflow-hidden ${
                  isOpen
                    ? 'accent-border'
                    : 'border-light-outline-variant dark:border-dark-outline-variant hover-accent-border'
                }`}
              >
                {/* Accordion Header */}
                <div
                  onClick={() => toggleAccordion(project.id)}
                  className="p-gutter-lg flex items-center justify-between gap-gutter-md cursor-pointer select-none"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <div
                      className={`w-11 h-11 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high border flex items-center justify-center shrink-0 ${
                        isOpen
                          ? 'accent-border'
                          : 'border-light-outline-variant dark:border-dark-outline-variant'
                      }`}
                    >
                      <Icon size={20} className="accent-text" aria-hidden="true" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="flex flex-wrap items-center gap-gutter-sm">
                        <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                          {project.name}
                        </h3>
                        <span className="font-mono text-mono-sm px-2 py-0.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high accent-text">
                          {project.year}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-1 sm:line-clamp-none">
                        {project.summary}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleAccordion(project.id);
                    }}
                    aria-expanded={isOpen}
                    aria-controls={`project-panel-${project.id}`}
                    className="inline-flex items-center gap-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant hover-accent-text focus-accent rounded px-2 py-1 shrink-0"
                  >
                    <span className="hidden sm:inline font-mono text-mono-sm">
                      {isOpen ? 'CLOSE' : 'OPEN PROJECT'}
                    </span>
                    {isOpen ? (
                      <ChevronUp size={17} aria-hidden="true" />
                    ) : (
                      <ArrowRight size={17} aria-hidden="true" />
                    )}
                  </button>
                </div>

                {/* Smooth CSS Grid-Row Accordion Body (0fr -> 1fr) */}
                <div
                  id={`project-panel-${project.id}`}
                  data-open={isOpen ? 'true' : 'false'}
                  className="accordion-grid"
                >
                  <div className="accordion-inner">
                    <div className="px-gutter-lg pb-gutter-lg pt-gutter-md border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-center">
                      {/* Project Preview Image */}
                      <div className="md:col-span-7">
                        <button
                          type="button"
                          onClick={() => setActiveModalProject(project)}
                          aria-label={`Inspect ${project.name} case study`}
                          className="block w-full rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border focus-accent group"
                        >
                          <img
                            src={project.image}
                            alt={`${project.name} interface preview`}
                            loading="lazy"
                            className="w-full aspect-video object-cover transition-transform duration-surface-enter group-hover:scale-[1.015]"
                          />
                        </button>
                      </div>

                      {/* Project Summary & Actions */}
                      <div className="md:col-span-5 flex flex-col gap-gutter-md">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {project.tags.map((tag, idx) => (
                            <span
                              key={tag}
                              className={`px-2.5 py-1 rounded-full ${
                                idx === 0
                                  ? 'accent-bg'
                                  : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant/60 dark:border-dark-outline-variant/60'
                              }`}
                            >
                              <span className="font-label text-label-sm">{tag}</span>
                            </span>
                          ))}
                        </div>

                        <div className="p-gutter-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
                          <span className="font-mono text-mono-sm accent-text">
                            WHAT IT DOES
                          </span>
                          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {project.whatItDoes}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => setActiveModalProject(project)}
                            className="inline-flex items-center gap-1 accent-text hover:underline focus-accent rounded"
                          >
                            <span className="font-label text-label-lg">Open full case study</span>
                            <ArrowUpRight size={16} aria-hidden="true" />
                          </button>

                          <span
                            className="text-light-outline-variant dark:text-dark-outline-variant"
                            aria-hidden="true"
                          >
                            ·
                          </span>

                          <a
                            href={project.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-light-on-surface dark:text-dark-on-surface hover-accent-text focus-accent rounded font-label text-label-lg"
                          >
                            <span>Live Demo</span>
                            <ExternalLink size={14} aria-hidden="true" />
                          </a>

                          <a
                            href={project.repo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-light-on-surface-variant dark:text-dark-on-surface-variant hover-accent-text focus-accent rounded font-label text-label-lg"
                          >
                            <Github size={14} aria-hidden="true" />
                            <span>Code</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <CaseStudyModal
        project={activeModalProject}
        onClose={() => setActiveModalProject(null)}
      />
    </>
  );
});

export default Projects;
