import { useState, useRef, useEffect, memo } from 'react';
import { Bot, ArrowRight, Send, RotateCcw, Loader2 } from 'lucide-react';
import { PROFILE, PROJECTS, SKILL_CATEGORIES, EXPERIENCE_TIMELINE } from '../data/portfolioData';

const SUGGESTIONS = [
  {
    tag: 'WHY HIRE',
    prompt: 'Why should I hire Hridayesh?',
  },
  {
    tag: 'FEATURED PROJECT',
    prompt: 'Tell me more about the Tomato AI Platform project.',
  },
  {
    tag: 'TECH STACK',
    prompt: "What is Hridayesh's full tech stack?",
  },
  {
    tag: 'PERSONALITY',
    prompt: 'What does Hridayesh do outside of coding?',
  },
];

function buildPortfolioContext() {
  const projectList = (PROJECTS || []).map((p) => `- ${p.title}: ${p.description || p.summary || ''}`).join('\n');
  const skills = Array.isArray(SKILL_CATEGORIES)
    ? SKILL_CATEGORIES.flatMap((c) => c.skills || [c.title || '']).filter(Boolean).join(', ')
    : '';
  return `Name: ${PROFILE?.name || 'Hridayesh Debsarma'}
Role: ${PROFILE?.role || 'Full-Stack & AI Engineer'}
Email: ${PROFILE?.email || 'hridayeshdebsarma6@gmail.com'}
Featured AIOps Project: Tomato AI Platform (multi-tenant OpenAI-compatible LLM gateway with Groq & Gemini routing, circuit breaker, pgvector semantic cache, Indian+Hindi PII redaction, prompt registry/evals, async traces, refund agent, and MCP server — live at tomato-ai-platform.vercel.app).
Projects:\n${projectList}
Tech Stack: ${skills}`;
}

function localAnswer(question) {
  const q = question.toLowerCase();
  if (q.includes('hire') || q.includes('why')) {
    return `${PROFILE?.name || 'Hridayesh'} combines full-stack product speed with production AI systems engineering—shipping end-to-end platforms like Tomato AI Platform (multi-provider LLM gateway, circuit breakers, pgvector semantic caching, guardrails, and observability) from architecture to live deployment.`;
  }
  if (q.includes('tomato') || q.includes('featured') || q.includes('project')) {
    return `**Tomato AI Platform** is a multi-tenant OpenAI-compatible LLM gateway built with Node.js + Fastify (Railway), Next.js (Vercel), and Supabase Postgres + pgvector. It features Groq + Gemini policy routing, per-provider circuit breakers, RPM & ₹ budgets, Indian + Hindi PII redaction, zero-deploy prompt promotion, v1 vs v2 evals, async traces, a Refund-Resolution Agent, and an MCP server.`;
  }
  if (q.includes('tech') || q.includes('stack') || q.includes('skill')) {
    const skills = Array.isArray(SKILL_CATEGORIES)
      ? SKILL_CATEGORIES.flatMap((c) => c.skills || [c.title || '']).slice(0, 14).filter(Boolean).join(', ')
      : 'React, Next.js, Node.js, Fastify, Python, Postgres, pgvector, Supabase, Redis, Tailwind CSS, Vercel, Railway';
    return `Hridayesh's core stack spans **JavaScript/TypeScript, React, Next.js, Node.js, Fastify, Supabase Postgres (pgvector), Redis, Tailwind CSS, Docker, Vercel, and Railway**, plus hands-on AI/LLM tooling (${skills}).`;
  }
  if (q.includes('outside') || q.includes('personality') || q.includes('hobby')) {
    return `Outside of core engineering, Hridayesh experiments with 3D web/game prototypes, writes technical architecture breakdowns on hridayesh.debstudio.in, and explores emerging AI agent workflows.`;
  }
  if (q.includes('contact') || q.includes('email') || q.includes('reach')) {
    return `You can reach Hridayesh directly via email at **${PROFILE?.email || 'hridayeshdebsarma6@gmail.com'}** or through the Contact section right below this chat.`;
  }
  if (q.includes('experience') || q.includes('achievement')) {
    const expCount = Array.isArray(EXPERIENCE_TIMELINE) ? EXPERIENCE_TIMELINE.length : 0;
    return `Hridayesh has ${expCount || 'hands-on'} engineering roles/experiences and multiple highlighted achievements—including completing the Acko AIOps / AI Engineer Round 2 systems challenge end-to-end. Scroll to the Experience and Achievements sections for full timelines.`;
  }
  return `Great question! Hridayesh is a Full-Stack & AI Engineer focused on scalable web apps and production LLM infrastructure (like Tomato AI Platform). Ask me about his **projects**, **tech stack**, **why to hire him**, or **contact details**.`;
}

const PortfolioChat = memo(() => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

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

  return (
    <section id="chat" className="scroll-mt-24">
      <div className="mb-6">
        <h2 className="font-title text-3xl sm:text-4xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
          Chat with {PROFILE?.name?.split(' ')[0] || 'Hridayesh'}&apos;s Portfolio
        </h2>
        <p className="mt-2 text-sm sm:text-base text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Ask about {PROFILE?.name?.split(' ')[0] || 'Hridayesh'}&apos;s technical toolkit, professional projects, leadership background, or contact details.
        </p>
      </div>

      <div className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface dark:bg-dark-surface shadow-sm overflow-hidden">
        {/* Chat Body */}
        <div
          ref={scrollRef}
          className="min-h-[340px] max-h-[460px] overflow-y-auto px-5 sm:px-8 py-8 flex flex-col"
        >
          {messages.length === 0 ? (
            <div className="my-auto flex flex-col items-center text-center">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                <Bot className="w-5 h-5" />
              </div>
              <h3 className="font-title text-xl font-bold text-light-on-surface dark:text-dark-on-surface">
                How can I help you today?
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                I can provide detailed information about {PROFILE?.name?.split(' ')[0] || 'Hridayesh'}&apos;s background. Tap a suggestion below or write your own question.
              </p>

              <div className="mt-7 w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                {SUGGESTIONS.map((item) => (
                  <button
                    key={item.tag}
                    type="button"
                    onClick={() => sendQuestion(item.prompt)}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-background/70 dark:bg-dark-background/50 px-4 py-3.5 transition-all hover:border-emerald-500/50 hover:shadow-sm"
                  >
                    <div>
                      <div className="text-[11px] font-semibold tracking-wider uppercase text-emerald-600 dark:text-emerald-400">
                        {item.tag}
                      </div>
                      <div className="mt-1 text-sm font-medium text-light-on-surface dark:text-dark-on-surface">
                        {item.prompt}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-500" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex justify-end mb-1">
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  className="inline-flex items-center gap-1.5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset chat
                </button>
              </div>
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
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
                  <div className="inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm bg-light-background dark:bg-dark-background border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <Loader2 className="w-4 h-4 animate-spin" /> Thinking...
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 px-4 sm:px-6 py-3.5 flex items-center gap-3 bg-light-background/50 dark:bg-dark-background/40"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${PROFILE?.name?.split(' ')[0] || 'Hridayesh'}'s projects, skills, contact...`}
            className="flex-1 rounded-full border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface dark:bg-dark-surface px-4 py-2.5 text-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 dark:placeholder:text-dark-on-surface-variant/70 focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            aria-label="Send message"
            className="w-10 h-10 rounded-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white flex items-center justify-center shrink-0 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </section>
  );
});

PortfolioChat.displayName = 'PortfolioChat';

export default PortfolioChat;
