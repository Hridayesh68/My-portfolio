---
title: "Building Tomato AI Platform: Inside My Acko AIOps Round 2 Sprint & AI Walkthrough"
subtitle: "How I designed, built, deployed, and defended a multi-tenant LLM gateway, semantic cache, guardrails engine, and refund agent in under 53 hours."
date: "2026-12-28"
category: "technical"
tags: ["aiops", "llm", "architecture", "nodejs"]
coverImage: ""
published: true
---

## Why I Took On the AIOps Challenge

When I entered Round 2 of the Acko AI Engineer (Scale / AIOps) hiring challenge, the brief was refreshingly grounded in real production pain. No toy chatbot, no single-prompt wrapper. The scenario was simple and familiar to anyone who has watched AI adoption grow inside a mid-to-large engineering org:

**Tomato** has 40 product teams calling five LLM providers directly with their own API keys. The bill is unpredictable. One provider outage recently took customer support down for three hours. Nobody knows which prompt version is live in production, and customer phone numbers are leaking into external model logs.

The assignment was solo, strictly time-boxed, and scored on two halves: **50% on a live, publicly deployed system** tested automatically against a strict OpenAI-compatible contract, and **50% on a 20-minute AI code walkthrough** where you have to explain every line you shipped. With just over two days left on the clock, I had to make sharp architectural choices that maximized reliability, latency, and clarity.

---

## Designing the Multi-Service Architecture

I chose a **full-stack JavaScript/TypeScript monorepo** split cleanly into a data plane, a control plane, and a managed vector database:

- **Gateway Data Plane (`apps/gateway`):** Node.js + Fastify deployed on **Railway** (`tomato-gateway-production.up.railway.app`). Fastify gave me sub-10ms event-loop overhead and clean Server-Sent Events (SSE) pass-through without fighting a cold-start free tier.
- **Control Plane & Admin UI (`apps/web`):** Next.js App Router deployed on **Vercel** (`tomato-ai-platform.vercel.app`) with five operational tabs: Observability & Traces, Teams & Budgets, Prompts & Evals, Refund Agent, and a live Chaos & PII Tester.
- **Database & Vector Store:** **Supabase Postgres + `pgvector`** in `ap-south-1` (Mumbai), holding nine tables (`teams`, `api_keys`, `semantic_cache`, `traces`, `prompts`, `prompt_versions`, `eval_datasets`, `eval_runs`, and `mock_orders`).
- **Two Real LLM Providers:** **Groq** (`openai/gpt-oss-20b` for cheapest/fastest, `openai/gpt-oss-120b` for best quality) and **Google Gemini** (`gemini-3.5-flash-lite`), both behind a single OpenAI-compatible `POST /v1/chat/completions` endpoint.

The core security principle was **virtual API keys**. Product teams never see `GROQ_API_KEY` or `GEMINI_API_KEY`. Instead, the control plane issues virtual keys (`tmt_live_...`), stores only their SHA-256 hashes in Postgres, and enforces every team's routing policy, rate limit, and ₹ budget at the gateway edge.

---

## Engineering the Hot Path & Core AIOps Features

Every request hitting `POST /v1/chat/completions` walks through a strict, predictable pipeline:

1. **Auth, RPM & Budget Enforcement:** The gateway hashes the Bearer token, checks a 60-second sliding-window RPM counter (Redis with an in-memory fallback), and verifies the team hasn't crossed its ₹ or token budget. Exceeding either returns a clean `429` with `Retry-After`.
2. **Input Guardrails & Hindi PII Bonus:** Before anything leaves the server or hits a log, a fast regex pass masks Indian phone numbers, emails, Aadhaar numbers, and PAN cards. To push further for the bonus rubric, I added Devanagari digit normalization (`०-९` → `0-9`) and Hindi contextual PII patterns (`फोन`, `आधार`, `पैन नंबर`). Blocked topics return `400` immediately.
3. **Per-Team `pgvector` Semantic Cache:** For non-streaming, non-tool, low-temperature (`<= 0.3`) requests, the gateway embeds the prompt and runs cosine similarity search in `pgvector` scoped strictly by `WHERE team_id = $2` and `model_policy`. A hit above the configurable threshold (`0.90` default) returns instantly at ₹0 provider cost.
4. **Routing, Retries, Circuit Breaker & Chaos Hook:** Unknown model names like `"auto"` route by the team's policy (`cheapest`, `fastest`, `best_quality`). Each provider has a dedicated circuit breaker (`CLOSED` → `OPEN` after 3 consecutive failures → `HALF_OPEN` after a 30-second cooldown). Automated tests inject failures via `X-Tomato-Chaos: fail-provider=<name>`, which forces a per-request fallback without poisoning the global circuit breaker for other tenants.
5. **Output Repair & Async Observability:** If a caller supplies a JSON schema and the model returns malformed JSON, `ajv` catches the error and triggers one automatic repair retry. Once the response or final SSE `[DONE]` chunk leaves the socket, the hot path ends—trace persistence (`enqueueTrace`), spend accounting, semantic cache writes, and shadow traffic all run asynchronously off the hot path via Redis Streams and a background worker.
6. **Prompt Registry, Evals, Refund Agent & MCP Bonus:** I added versioned prompts with `{{variable}}` interpolation and zero-deploy live promotion, an eval runner comparing `v1` vs `v2` across both models on accuracy, latency, and ₹ cost, a **Tomato Refund-Resolution Agent** (`lookup_order`, `issue_refund`) that talks exclusively through the gateway, and a JSON-RPC **MCP server (`POST /mcp`)** so an AI client can directly query *"which team spent the most yesterday?"*

---

## Real Debugging Moments Before Going Live

Shipping under a live evaluator catches assumptions fast. Three real bugs showed up during end-to-end verification:

- **Deprecated Model 404s on Both Providers:** Live traffic revealed that `llama-3.1-8b-instant` wasn't enabled on my Groq account and `gemini-2.5-flash` had been replaced for new keys. Querying the live model lists and inspecting the circuit breaker's `lastError` let me switch cleanly to `openai/gpt-oss-20b` and `gemini-3.5-flash-lite`.
- **Browser CORS Hiding Custom Headers:** The gateway returned `X-Tomato-Provider`, `X-Tomato-Cache`, and `X-Tomato-Fallback` in `curl`, yet the Vercel Admin UI showed `null`. The culprit was standard browser CORS—cross-origin `fetch()` hides custom headers unless the server explicitly lists them in `Access-Control-Expose-Headers`. Adding `exposedHeaders` in Fastify fixed it in one line.
- **Automated Test Suite:** I backed every requirement with an 8-test Node test suite (`npm run test:gateway`) plus a 50-concurrent-stream SSE load test (`scripts/loadtest.mjs`).

---

## Preparing for the 20-Minute AI Walkthrough

Half the grade comes from defending the system live, specifically around four scale questions:

1. **Where does the hot path end?** Right when the final byte or SSE `[DONE]` chunk is flushed to the client. Everything durable—traces, spend updates, cache writes, and shadow traffic—is decoupled asynchronously.
2. **How does the circuit breaker open and close?** Three consecutive failures trip it to `OPEN` for 30 seconds so we fail fast to the secondary provider; after cooldown, a `HALF_OPEN` probe decides whether to close or re-open.
3. **How do we prevent wrong semantic cache answers?** Four layers: strict `team_id` isolation, `model_policy` scoping, bypassing cache on tools/streaming/`temperature > 0.3`, and a `0.90` similarity threshold plus TTL expiry.
4. **What breaks first at 10x traffic?** Postgres connection pooling, per-request auth lookups, and sequential `pgvector` scans. The fix path is clear: add an HNSW index on `semantic_cache`, cache `key_hash → team` in Redis with a 60s TTL, batch trace inserts, and horizontally scale stateless Fastify replicas.

Participating in this AIOps sprint forced me to think like a platform engineer, not just an app builder. You can inspect the full codebase at [Hridayesh68/tomato-ai-platform](https://github.com/Hridayesh68/tomato-ai-platform) and test the live control plane at [tomato-ai-platform.vercel.app](https://tomato-ai-platform.vercel.app).
