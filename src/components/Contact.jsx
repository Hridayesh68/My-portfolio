import { useState, useRef, memo } from 'react';
import emailjs from '@emailjs/browser';
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  Globe,
  Send,
  Check,
  Copy,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

const Contact = memo(() => {
  const formRef = useRef(null);
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'fallback' | 'error'
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    // Graceful mailto fallback if EmailJS env keys are not present locally
    if (!serviceId || !templateId || !publicKey) {
      const formData = new FormData(formRef.current);
      const senderName = formData.get('name') || '';
      const senderEmail = formData.get('email') || '';
      const message = formData.get('message') || '';
      const subject = encodeURIComponent(`Portfolio Inquiry from ${senderName}`);
      const body = encodeURIComponent(
        `Name: ${senderName}\nEmail: ${senderEmail}\n\n${message}`
      );
      window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
      setStatus('fallback');
      formRef.current.reset();
      window.setTimeout(() => setStatus('idle'), 5000);
      return;
    }

    setStatus('submitting');
    emailjs
      .sendForm(serviceId, templateId, formRef.current, publicKey)
      .then(() => {
        setStatus('success');
        formRef.current.reset();
        window.setTimeout(() => setStatus('idle'), 5000);
      })
      .catch(() => {
        setStatus('error');
        window.setTimeout(() => setStatus('idle'), 5000);
      });
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="reveal-on-scroll rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg"
    >
      <div className="flex flex-col gap-1">
        <span className="font-mono text-mono-sm accent-text uppercase">
          CONTACT INFO &amp; COLLABORATION
        </span>
        <h2
          id="contact-heading"
          className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface"
        >
          Let&apos;s Connect &amp; Build Together
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
          Open to software engineering internships, full-stack &amp; machine learning roles, data analytics collaborations, and freelance projects.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-start">
        {/* Left Info Column (5 cols) */}
        <div className="md:col-span-5 flex flex-col gap-gutter-sm">
          {/* Email Card */}
          <div className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-md min-w-0">
              <Mail size={19} className="accent-text shrink-0" aria-hidden="true" />
              <div className="flex flex-col min-w-0">
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  EMAIL ME
                </span>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface hover:underline truncate"
                >
                  {PROFILE.email}
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              title="Copy email"
              className="p-2 rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover-accent-border focus-accent shrink-0"
            >
              {copied ? (
                <Check size={14} className="accent-text" />
              ) : (
                <Copy size={14} className="text-light-on-surface-variant dark:text-dark-on-surface-variant" />
              )}
            </button>
          </div>

          {/* Phone Card */}
          <div className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border flex items-center gap-gutter-md">
            <Phone size={19} className="accent-text shrink-0" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                PHONE
              </span>
              <a
                href={PROFILE.phoneHref}
                className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface hover:underline"
              >
                {PROFILE.phone}
              </a>
            </div>
          </div>

          {/* LinkedIn Card */}
          <div className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border flex items-center gap-gutter-md">
            <Linkedin size={19} className="accent-text shrink-0" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                LINKEDIN
              </span>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="me noopener noreferrer"
                className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface hover:underline"
              >
                /in/hridayesh-debsarma
              </a>
            </div>
          </div>

          {/* GitHub Card */}
          <div className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border flex items-center gap-gutter-md">
            <Github size={19} className="accent-text shrink-0" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                GITHUB
              </span>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="me noopener noreferrer"
                className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface hover:underline"
              >
                github.com/Hridayesh68
              </a>
            </div>
          </div>

          {/* Dev.to Card */}
          <div className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border flex items-center gap-gutter-md">
            <Globe size={19} className="accent-text shrink-0" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                DEV.TO
              </span>
              <a
                href={PROFILE.devto}
                target="_blank"
                rel="me noopener noreferrer"
                className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface hover:underline"
              >
                dev.to/hridayesh_debsarma
              </a>
            </div>
          </div>

          {/* Base Location Card */}
          <div className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-md">
            <MapPin size={19} className="accent-text shrink-0" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                BASE
              </span>
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {PROFILE.location}
              </span>
            </div>
          </div>
        </div>

        {/* Right Contact Form (7 cols) */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="md:col-span-7 p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md"
        >
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              YOUR NAME
            </span>
            <input
              name="name"
              type="text"
              required
              placeholder="Alex Rivera"
              className="w-full rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline input-accent transition-colors duration-state-change"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              EMAIL ADDRESS
            </span>
            <input
              name="email"
              type="email"
              required
              placeholder="alex@company.com"
              className="w-full rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline input-accent transition-colors duration-state-change"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              YOUR MESSAGE
            </span>
            <textarea
              name="message"
              rows={4}
              required
              placeholder="Tell me about your role, team, or project..."
              className="w-full rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline input-accent resize-y transition-colors duration-state-change"
            />
          </label>

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="accent-bg accent-border w-full inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded-lg border interactive-lift focus-accent disabled:opacity-60"
          >
            {status === 'submitting' ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span className="font-label text-label-lg">Sending message...</span>
              </>
            ) : status === 'success' ? (
              <>
                <CheckCircle2 size={16} />
                <span className="font-label text-label-lg">Message sent!</span>
              </>
            ) : status === 'fallback' ? (
              <>
                <CheckCircle2 size={16} />
                <span className="font-label text-label-lg">Opened mail client draft</span>
              </>
            ) : (
              <>
                <span className="font-label text-label-lg">Send message</span>
                <Send size={15} aria-hidden="true" />
              </>
            )}
          </button>

          {status === 'error' && (
            <p className="font-body text-body-sm text-light-error dark:text-dark-error">
              Could not send automatically. Please email{' '}
              <a href={`mailto:${PROFILE.email}`} className="underline">
                {PROFILE.email}
              </a>{' '}
              directly.
            </p>
          )}
        </form>
      </div>
    </section>
  );
});

export default Contact;
