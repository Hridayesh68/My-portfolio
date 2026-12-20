import { useState, useEffect, memo } from 'react';
import { Award, ExternalLink, Eye, X } from 'lucide-react';
import { CERTIFICATES } from '../data/portfolioData';

const CertificateModal = memo(({ cert, onClose }) => {
  useEffect(() => {
    if (!cert) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [cert, onClose]);

  if (!cert) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-surface-container-lowest/85 backdrop-blur-sm"
    >
      <div className="modal-animate w-full max-w-2xl rounded-xl bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border accent-border shadow-2xl overflow-hidden flex flex-col max-h-[88dvh]">
        <header className="flex items-start justify-between gap-gutter-md p-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-mono-sm accent-text uppercase">
              {cert.issuer} · {cert.date}
            </span>
            <h3 id="cert-modal-title" className="font-headline text-headline-md">
              {cert.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate preview"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border focus-accent shrink-0"
          >
            <X size={18} />
          </button>
        </header>

        <div className="p-gutter-lg overflow-y-auto">
          <img
            src={cert.image}
            alt={`${cert.title} certificate`}
            className="w-full h-auto max-h-[60dvh] object-contain rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest"
          />
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-gutter-sm p-gutter-lg border-t border-light-outline-variant dark:border-dark-outline-variant">
          <a
            href={cert.link}
            target="_blank"
            rel="noopener noreferrer"
            className="accent-bg accent-border inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-lg border interactive-lift focus-accent"
          >
            <span className="font-label text-label-lg">Open Official Credential</span>
            <ExternalLink size={15} />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-2 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border focus-accent font-label text-label-lg"
          >
            Close
          </button>
        </footer>
      </div>
    </div>
  );
});

const Certificates = memo(() => {
  const [previewCert, setPreviewCert] = useState(null);

  return (
    <>
      <section
        id="certificates"
        aria-labelledby="certificates-heading"
        className="reveal-on-scroll rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg"
      >
        <div className="flex flex-col gap-1">
          <span className="font-mono text-mono-sm accent-text uppercase">
            VERIFIED CREDENTIALS · {CERTIFICATES.length} CERTIFICATIONS
          </span>
          <h2
            id="certificates-heading"
            className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Certifications &amp; Academic Credentials
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
            Verified coursework and technical certifications across Data Structures &amp; Algorithms, Cloud Computing, Computer Networking, and Full-Stack Web Engineering.
          </p>
        </div>

        {/* 3x2 Card-in-Card Grid matching code.html Skills styling */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 items-stretch gap-gutter-md">
          {CERTIFICATES.map((cert, index) => (
            <article
              key={cert.id}
              style={{ '--reveal-delay': `${index * 40}ms` }}
              className="reveal-on-scroll h-full p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border interactive-lift flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-3">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high accent-text">
                    <Award size={12} aria-hidden="true" />
                    <span>{cert.category}</span>
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {cert.date}
                  </span>
                </header>

                {/* Certificate Thumbnail */}
                <button
                  type="button"
                  onClick={() => setPreviewCert(cert)}
                  aria-label={`Preview ${cert.title} certificate`}
                  className="w-full rounded-md overflow-hidden border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest focus-accent group"
                >
                  <img
                    src={cert.image}
                    alt={cert.title}
                    loading="lazy"
                    className="w-full aspect-[16/10] object-cover transition-transform duration-surface-enter group-hover:scale-[1.02]"
                  />
                </button>

                <div>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface leading-snug">
                    {cert.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    Issued by {cert.issuer}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50">
                <button
                  type="button"
                  onClick={() => setPreviewCert(cert)}
                  className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover-accent-text focus-accent rounded"
                >
                  <Eye size={14} aria-hidden="true" />
                  <span>Preview</span>
                </button>

                <a
                  href={cert.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-label text-label-sm accent-text hover:underline focus-accent rounded"
                >
                  <span>Credential</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <CertificateModal cert={previewCert} onClose={() => setPreviewCert(null)} />
    </>
  );
});

export default Certificates;
