import { useEffect } from 'react';

const SITE_URL = 'https://hridayesh.debstudio.in';

function upsertMeta(selector, attrName, attrValue, content) {
  if (!content) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  if (!href) return;
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Updates document title, description, canonical link, and robots directives on client-side navigation.
 */
export function useDocumentMeta({
  title,
  description,
  canonicalPath = '/',
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
}) {
  useEffect(() => {
    if (title) {
      document.title = title;
    }
    if (description) {
      upsertMeta('meta[name="description"]', 'name', 'description', description);
    }
    const canonicalUrl = canonicalPath.startsWith('http')
      ? canonicalPath
      : `${SITE_URL}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`;
    upsertCanonical(canonicalUrl);
    upsertMeta('meta[name="robots"]', 'name', 'robots', robots);
  }, [title, description, canonicalPath, robots]);
}
