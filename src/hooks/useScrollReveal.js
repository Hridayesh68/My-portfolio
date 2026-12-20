import { useEffect, useState } from 'react';

/**
 * Single shared IntersectionObserver that triggers GPU fade-up reveals once per element.
 */
export function useScrollReveal(containerRef) {
  useEffect(() => {
    const root = containerRef?.current || document;
    const elements = root.querySelectorAll('.reveal-on-scroll');
    if (!elements.length) return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      elements.forEach((el) => el.setAttribute('data-revealed', 'true'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-revealed', 'true');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -36px 0px',
      }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [containerRef]);
}

/**
 * Tracks which section ID is currently active in the viewport without scroll event listeners.
 */
export function useActiveSection(sectionIds) {
  const [activeSection, setActiveSection] = useState(sectionIds[0] || 'home');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const visibleMap = new Map();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id;
          if (entry.isIntersecting) {
            visibleMap.set(id, entry.intersectionRatio);
          } else {
            visibleMap.delete(id);
          }
        });

        if (visibleMap.size > 0) {
          // Pick the first visible section in document order or highest visibility
          for (const id of sectionIds) {
            if (visibleMap.has(id)) {
              setActiveSection(id);
              break;
            }
          }
        }
      },
      {
        rootMargin: '-18% 0px -58% 0px',
        threshold: [0, 0.2, 0.5],
      }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sectionIds]);

  return [activeSection, setActiveSection];
}
