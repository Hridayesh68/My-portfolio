import { useState, useRef, useEffect, memo } from 'react';
import { Bot, ArrowRight, Send, RotateCcw, Loader2, MessageSquare, X } from 'lucide-react';
import { PROFILE, PROJECTS, SKILL_CATEGORIES, EXPERIENCE_TIMELINE, EDUCATION, INTERESTS } from '../data/portfolioData';
import generatedPosts from '../data/generatedPosts.json';

const SUGGESTIONS = [
  { tag: 'WHY HIRE', prompt: 'Why should I hire Hridayesh?' },
  { tag: 'FEATURED PROJECT', prompt: 'Tell me more about the Tomato AI Platform project.' },
  { tag: 'TECH STACK', prompt: "What is Hridayesh's full tech stack?" },
  { tag: 'PERSONALITY', prompt: 'What does Hridayesh do outside of coding?' },
];

function buildPortfolioContext() {
  const projectList = (PROJECTS || []).map((p) => `- ${p.title}: ${p.description || p.summary || ''}`).join('\n');
  const skills = Array.isArray(SKILL_CATEGORIES)
    ? SKILL_CATEGORIES.flatMap((c) => c.skills || [c.title || '']).filter(Boolean).join(', ')
    : '';
  const edu = Array.isArray(EDUCATION) ? JSON.stringify(EDUCATION) : '';
  const exp = Array.isArray(EXPERIENCE_TIMELINE) ? JSON.stringify(EXPERIENCE_TIMELINE) : '';
  const interests = Array.isArray(INTERESTS) ? JSON.stringify(INTERESTS) : '';
  const blogs = Array.isArray(generatedPosts)
    ? generatedPosts.map((p) => `- ${p.title} (${p.date}, ${p.category}): ${p.subtitle || ''} — URL: https://hridayesh.debstudio.in/blog/${p.slug}`).join('\n')
    : '';
  return `Profile: ${JSON.stringify(PROFILE)}
Blog Section (live at https://hridayesh.debstudio.in/blog):\n${blogs}
Featured AIOps Project: Tomato AI Platform (multi-tenant OpenAI-compatible LLM gateway with Groq & Gemini routing, circuit breaker, pgvector semantic cache, Indian+Hindi PII redaction, prompt registry/evals, async traces, refund agent, and MCP server — live at tomato-ai-platform.vercel.app).
Education: ${edu}
Experience: ${exp}
Projects:\n${projectList}
Tech Stack: ${skills}
Interests: ${interests}`;
}

function localAnswer(question) {
  const q = question.toLowerCase();
  if (q.includes('hire') || q.includes('why')) {
    return `${PROFILE?.name || 'Hridayesh'} combines full-stack product speed with production AI systems engineering—shipping end-to-end platforms like Tomato AI Platform (multi-provider LLM gateway, circuit breakers, pgvector semantic caching, guardrails, and observability) from architecture to live deployment.`;
  }
  if (q.includes('tomato') || q.includes('featured') || q.includes('project')) {
    return `Tomato AI Platform is a multi-tenant OpenAI-compatible LLM gateway built with Node.js + Fastify (Railway), Next.js (Vercel), and Supabase Postgres + pgvector. It features Groq + Gemini policy routing, per-provider circuit breakers, RPM & ₹ budgets, Indian + Hindi PII redaction, zero-deploy prompt promotion, v1 vs v2 evals, async traces, a Refund-Resolution Agent, and an MCP server.`;
  }
  if (q.includes('tech') || q.includes('stack') || q.includes('skill')) {
    const skills = Array.isArray(SKILL_CATEGORIES)
      ? SKILL_CATEGORIES.flatMap((c) => c.skills || [c.title || '']).slice(0, 14).filter(Boolean).join(', ')
      : 'React, Next.js, Node.js, Fastify, Python, Postgres, pgvector, Supabase, Redis, Tailwind CSS, Vercel, Railway';
    return `Hridayesh's core stack spans JavaScript/TypeScript, React, Next.js, Node.js, Fastify, Supabase Postgres (pgvector), Redis, Tailwind CSS, Docker, Vercel, and Railway, plus hands-on AI/LLM tooling (${skills}).`;
  }
  if (q.includes('outside') || q.includes('personality') || q.includes('hobby')) {
    return `Outside of core engineering, Hridayesh experiments with 3D web/game prototypes, writes technical architecture breakdowns on hridayesh.debstudio.in, and explores emerging AI agent workflows.`;
  }
  if (q.includes('contact') || q.includes('email') || q.includes('reach')) {
    return `You can reach Hridayesh directly via email at ${PROFILE?.email || 'hridayeshdebsarma6@gmail.com'} or through the Contact section on this portfolio.`;
  }
  if (q.includes('experience') || q.includes('achievement')) {
    const expCount = Array.isArray(EXPERIENCE_TIMELINE) ? EXPERIENCE_TIMELINE.length : 0;
    return `Hridayesh has ${expCount || 'hands-on'} engineering roles/experiences and multiple highlighted achievements—including completing the Acko AIOps / AI Engineer Round 2 systems challenge end-to-end.`;
  }
  return `Great question! Hridayesh is a Full-Stack & AI Engineer focused on scalable web apps and production LLM infrastructure (like Tomato AI Platform). Ask me about his projects, tech stack, why to hire him, or contact details.`;
}

const PortfolioChat = memo(() => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  async function sendQuestion(text) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages,
          context: buildPortfolioContext(),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.reply) {
          setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
          setLoading(false);
          return;
        }
      }
    } catch {
      // Fall through cleanly to local portfolio responder
    }

    setMessages((prev) => [...prev, { role: 'assistant', content: localAnswer(trimmed) }]);
    setLoading(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendQuestion(input);
  }

  const firstName = PROFILE?.name?.split(' ')[0] || 'Hridayesh';

  return (
    <>
      {/* Compact Floating Chat Icon Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close AI chat' : `Chat with ${firstName}'s Portfolio`}
        className="fixed bottom-5 right-5 z-50 w-11 h-11 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-950/30 transition-all hover:scale-105 active:scale-95"
      >
        {open ? <X className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
      </button>

      {/* Expandable Chat Panel */}
      {open && (
        <div className="fixed bottom-20 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[460px] max-h-[80vh] flex flex-col rounded-2xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface dark:bg-dark-surface shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-background/70 dark:bg-dark-background/70">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="font-title text-sm font-bold text-light-on-surface dark:text-dark-on-surface leading-tight">
                  Chat with {firstName}&apos;s Portfolio
                </div>
                <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Projects, tech stack, experience &amp; contact
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  title="Reset chat"
                  className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-outline-variant/30 dark:hover:bg-dark-outline-variant/30"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close"
                className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-outline-variant/30 dark:hover:bg-dark-outline-variant/30"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chat Body */}
          <div
            ref={scrollRef}
            className="flex-1 min-h-[300px] max-h-[420px] overflow-y-auto px-4 py-5 flex flex-col"
          >
            {messages.length === 0 ? (
              <div className="my-auto flex flex-col items-center text-center">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                  <Bot className="w-5 h-5" />
                </div>
                <h3 className="font-title text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
                  How can I help you today?
                </h3>
                <p className="mt-1 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs">
                  Tap a suggestion below or write your own question about {firstName}&apos;s background.
                </p>

                <div className="mt-5 w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                  {SUGGESTIONS.map((item) => (
                    <button
                      key={item.tag}
                      type="button"
                      onClick={() => sendQuestion(item.prompt)}
                      className="group flex items-center justify-between gap-2 rounded-xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-background/70 dark:bg-dark-background/50 px-3 py-2.5 transition-all hover:border-emerald-500/50"
                    >
                      <div>
                        <div className="text-[10px] font-semibold tracking-wider uppercase text-emerald-600 dark:text-emerald-400">
                          {item.tag}
                        </div>
                        <div className="mt-0.5 text-xs font-medium text-light-on-surface dark:text-dark-on-surface">
                          {item.prompt}
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant group-hover:translate-x-0.5 group-hover:text-emerald-500 transition-transform" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {messages.map((m, idx) => (
                  <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                        m.role === 'user'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-light-background dark:bg-dark-background border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div className="inline-flex items-center gap-2 rounded-2xl px-3.5 py-2 text-xs bg-light-background dark:bg-dark-background border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Thinking...
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 px-3.5 py-3 flex items-center gap-2 bg-light-background/50 dark:bg-dark-background/40"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask about ${firstName}'s projects, skills, contact...`}
              className="flex-1 rounded-full border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface dark:bg-dark-surface px-3.5 py-2 text-xs sm:text-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 dark:placeholder:text-dark-on-surface-variant/70 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="w-9 h-9 rounded-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
});

PortfolioChat.displayName = 'PortfolioChat';

export default PortfolioChat;
