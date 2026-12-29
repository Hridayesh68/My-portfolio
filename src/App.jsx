import { useRef, useMemo, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Projects from './components/Projects';
import GamesAndModels from './components/GamesAndModels';
import BlogSection from './components/BlogSection';
import Certificates from './components/Certificates';
import TechStack from './components/TechStack';
import Experience from './components/Experience';
import Achievements from './components/Achievements';
import PortfolioChat from './components/PortfolioChat';
import Contact from './components/Contact';
import BlogIndex from './pages/BlogIndex';
import BlogPost from './pages/BlogPost';
import BlogAdmin from './pages/BlogAdmin';
import { NAV_LINKS, PROFILE } from './data/portfolioData';
import { useThemeEngine } from './hooks/useThemeEngine';
import { useScrollReveal, useActiveSection } from './hooks/useScrollReveal';
import { useDocumentMeta } from './hooks/useDocumentMeta';

function PortfolioHome({ accent, setActiveSection }) {
  const mainRef = useRef(null);
  const sectionIds = useMemo(() => NAV_LINKS.map((link) => link.id), []);
  const [active] = useActiveSection(sectionIds);

  useDocumentMeta({
    title: 'Hridayesh Deb Sarma — Software, AI/ML & Full-Stack Engineer | hridayesh.debstudio.in',
    description:
      'Official portfolio and engineering blog of Hridayesh Deb Sarma (Hridayesh Debsarma) at hridayesh.debstudio.in — B.Tech CSE at LPU, Full-Stack Developer, AI/ML Engineer, Data Analyst, and Unity Game Developer.',
    canonicalPath: '/',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  });

  useScrollReveal(mainRef);

  useEffect(() => {
    if (active && setActiveSection) {
      setActiveSection(active);
    }
  }, [active, setActiveSection]);

  return (
    <div ref={mainRef} className="flex flex-col gap-gutter-xl">
      <Hero />
      <Projects />
      <GamesAndModels />
      <BlogSection />
      <Certificates />
      <TechStack />
      <Experience />
      <Achievements accent={accent} />
      <Contact />
    </div>
  );
}

function AppShell() {
  const { isDark, accent, toggleMode, setAccent } = useThemeEngine();
  const sectionIds = useMemo(() => NAV_LINKS.map((link) => link.id), []);
  const [activeSection, setActiveSection] = useActiveSection(sectionIds);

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

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-page-margin py-gutter-xl">
        <Routes>
          <Route
            path="/"
            element={<PortfolioHome accent={accent} setActiveSection={setActiveSection} />}
          />
          <Route path="/blog" element={<BlogIndex />} />
          <Route path="/blog/admin" element={<BlogAdmin />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 py-gutter-lg mt-gutter-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-page-margin flex flex-col sm:flex-row items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-2">
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              {PROFILE.name}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              · hridayesh.debstudio.in
            </span>
          </div>

          <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center sm:text-right">
            © {new Date().getFullYear()} {PROFILE.name} · Built with React, Vite &amp; Tailwind CSS
          </p>
        </div>
      </footer>

      <PortfolioChat />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
