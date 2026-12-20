import { useRef, useMemo } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Projects from './components/Projects';
import GamesAndModels from './components/GamesAndModels';
import Certificates from './components/Certificates';
import TechStack from './components/TechStack';
import Experience from './components/Experience';
import Achievements from './components/Achievements';
import Contact from './components/Contact';
import { NAV_LINKS, PROFILE } from './data/portfolioData';
import { useThemeEngine } from './hooks/useThemeEngine';
import { useScrollReveal, useActiveSection } from './hooks/useScrollReveal';

function App() {
  const mainRef = useRef(null);
  const { isDark, accent, toggleMode, setAccent } = useThemeEngine();

  const sectionIds = useMemo(() => NAV_LINKS.map((link) => link.id), []);
  const [activeSection, setActiveSection] = useActiveSection(sectionIds);

  useScrollReveal(mainRef);

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
      <Navbar
        isDark={isDark}
        accent={accent}
        toggleMode={toggleMode}
        setAccent={setAccent}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />

      {/* Stacked Floating Section Cards Centered in max-w-5xl */}
      <main
        ref={mainRef}
        className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-page-margin py-gutter-xl flex flex-col gap-gutter-xl"
      >
        <Hero />
        <Projects />
        <GamesAndModels />
        <Certificates />
        <TechStack />
        <Experience />
        <Achievements accent={accent} />
        <Contact />
      </main>

      {/* Minimalist Tokenized Footer */}
      <footer className="border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 py-gutter-lg mt-gutter-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-page-margin flex flex-col sm:flex-row items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-2">
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              {PROFILE.name}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              · B.Tech CSE @ LPU
            </span>
          </div>

          <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center sm:text-right">
            © {new Date().getFullYear()} {PROFILE.name} · Built with React, Vite &amp; Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
