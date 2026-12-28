export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { messages = [], context = '' } = req.body || {};
  const groqKey = process.env.GROQ_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!groqKey && !geminiKey) {
    return res.status(503).json({ fallback: true, error: 'No LLM API key configured' });
  }

  const systemPrompt = `You are the AI assistant embedded on Hridayesh Debsarma's developer portfolio (hridayesh.debstudio.in).
Answer concisely, accurately, and warmly in 2-4 sentences using only the portfolio facts below.
If asked something outside the portfolio, politely steer back to Hridayesh's projects, skills, experience, or contact info.

PORTFOLIO CONTEXT:
${context}`;

  try {
    if (groqKey) {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-20b',
          messages: [{ role: 'system', content: systemPrompt }, ...messages.slice(-6)],
          temperature: 0.4,
          max_tokens: 350,
        }),
      });
      if (r.ok) {
        const data = await r.json();
        const reply = data?.choices?.[0]?.message?.content;
        if (reply) return res.status(200).json({ reply, provider: 'groq' });
      }
    }

    if (geminiKey) {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${geminiKey}`,
        },
        body: JSON.stringify({
          model: 'gemini-3.5-flash-lite',
          messages: [{ role: 'system', content: systemPrompt }, ...messages.slice(-6)],
          temperature: 0.4,
          max_tokens: 350,
        }),
      });
      if (r.ok) {
        const data = await r.json();
        const reply = data?.choices?.[0]?.message?.content;
        if (reply) return res.status(200).json({ reply, provider: 'gemini' });
      }
    }

    return res.status(502).json({ fallback: true, error: 'Provider request failed' });
  } catch (err) {
    return res.status(500).json({ fallback: true, error: err.message });
  }
}
