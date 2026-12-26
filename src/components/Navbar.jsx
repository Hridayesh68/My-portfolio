import { useState, memo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Sun, Moon, Menu, X } from 'lucide-react';
import { PROFILE, NAV_LINKS } from '../data/portfolioData';

const ACCENT_OPTIONS = [
  { id: 'cyan', label: 'Cyan accent theme', colorClass: 'bg-neon-cyan' },
  { id: 'violet', label: 'Violet accent theme', colorClass: 'bg-neon-violet' },
  { id: 'emerald', label: 'Emerald accent theme', colorClass: 'bg-neon-emerald' },
];

const Navbar = memo(({ isDark, accent, toggleMode, setAccent, activeSection, onSelectSection }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isBlogRoute = location.pathname.startsWith('/blog');
  const currentActive = isBlogRoute ? 'blog' : activeSection;

  const handleNavClick = (e, id) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (onSelectSection) onSelectSection(id);

    if (location.pathname !== '/') {
      if (id === 'blog') {
        navigate('/blog');
        return;
      }
      navigate(`/#${id}`);
      window.setTimeout(() => {
        const target = document.getElementById(id);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }

    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', `#${id}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-background/90 dark:bg-dark-background/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-page-margin h-16 flex items-center justify-between gap-gutter-sm">
        {/* Brand Identity */}
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, 'home')}
          className="flex items-center gap-gutter-sm focus-accent rounded shrink-0 group"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0 transition-transform duration-state-change group-hover:scale-105"
          >
            <rect
              x="2"
              y="2"
              width="24"
              height="24"
              rx="6"
              style={{ stroke: 'var(--accent-hex)' }}
              strokeWidth="1.75"
            />
            <circle cx="9.5" cy="14" r="2.25" className="fill-neon-cyan" />
            <circle cx="18.5" cy="9.5" r="2" className="fill-neon-violet" />
            <circle cx="18.5" cy="18.5" r="2" className="fill-neon-emerald" />
          </svg>
          <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface tracking-tight">
            {PROFILE.name}
          </span>
        </a>

        {/* Primary Navigation & Theme Switcher */}
        <div className="flex items-center gap-gutter-sm lg:gap-gutter-md min-w-0">
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-3.5">
            {NAV_LINKS.map((item) => {
              const isActive = currentActive === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`font-mono text-mono-sm pb-0.5 border-b-2 transition-colors duration-state-change focus-accent rounded-sm whitespace-nowrap ${
                    isActive
                      ? 'accent-text accent-underline'
                      : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Multi-Mode Theme Switcher (Light/Dark + Cyan/Violet/Emerald) */}
          <div
            role="group"
            aria-label="Theme switcher"
            className="inline-flex items-center gap-1 p-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
          >
            <button
              id="theme-mode-toggle"
              type="button"
              onClick={toggleMode}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              aria-pressed={isDark}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface hover-accent-border border border-transparent focus-accent transition-colors duration-state-change"
            >
              {isDark ? (
                <Moon size={14} className="accent-text shrink-0" aria-hidden="true" />
              ) : (
                <Sun size={14} className="accent-text shrink-0" aria-hidden="true" />
              )}
              <span className="hidden sm:inline font-label text-label-sm">
                {isDark ? 'Dark' : 'Light'}
              </span>
            </button>

            <span
              className="w-px h-4 bg-light-outline-variant dark:bg-dark-outline-variant mx-0.5"
              aria-hidden="true"
            />

            {ACCENT_OPTIONS.map((opt) => {
              const isSelected = accent === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-theme-accent={opt.id}
                  onClick={() => setAccent(opt.id)}
                  aria-label={opt.label}
                  aria-pressed={isSelected}
                  title={opt.label}
                  className={`w-4 h-4 sm:w-4.5 sm:h-4.5 rounded-full ${opt.colorClass} focus-accent transition-transform duration-state-change ${
                    isSelected
                      ? 'ring-2 ring-light-on-surface dark:ring-dark-on-surface ring-offset-1 ring-offset-light-surface dark:ring-offset-dark-surface scale-105 opacity-100'
                      : 'opacity-70 hover:opacity-100 hover:scale-105'
                  }`}
                />
              );
            })}
          </div>

          {/* Mobile / Tablet Section Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label="Toggle navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover-accent-border focus-accent transition-colors duration-state-change"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Smooth Grid-Row Mobile Navigation Drawer */}
      <div className="lg:hidden">
        <div
          id="mobile-nav-drawer"
          data-open={mobileMenuOpen ? 'true' : 'false'}
          className={`accordion-grid bg-light-background/95 dark:bg-dark-background/95 ${
            mobileMenuOpen
              ? 'border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40'
              : ''
          }`}
        >
          <div className="accordion-inner">
            <nav
              aria-label="Mobile navigation"
              className="w-full max-w-5xl mx-auto px-4 sm:px-page-margin py-3 grid grid-cols-2 sm:grid-cols-4 gap-2"
            >
              {NAV_LINKS.map((item) => {
                const isActive = currentActive === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => handleNavClick(e, item.id)}
                    className={`px-3 py-2 rounded-lg text-center font-mono text-mono-sm border transition-colors duration-state-change ${
                      isActive
                        ? 'accent-bg accent-border'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
});

export default Navbar;
