import { GoogleGenAI } from '@google/genai';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const {
    message,
    pagePath = '/',
    pageContext = '',
    siteContext = '',
    previousInteractionId,
  } = req.body || {};

  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'A non-empty message is required.' });
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) {
    return res.status(200).json({
      fallback: true,
      reason: 'missing_api_key',
    });
  }

  const cleanMessage = message.trim().slice(0, 1200);
  const cleanPageContext = typeof pageContext === 'string' ? pageContext.slice(0, 6000) : '';
  const cleanSiteContext = typeof siteContext === 'string' ? siteContext.slice(0, 14000) : '';

  const systemInstruction = [
    'You are Wenzy, a friendly, concise, and accurate AI assistant floating on WenzdayLab (wenzdaylab.in).',
    'Your job is to answer visitor questions strictly using the Website Knowledge and Current Page Content provided below.',
    'Rules:',
    '- Ground every fact in the provided Website Knowledge or Current Page Content.',
    '- Do not invent benchmarks, pricing, URLs, or news not present in the context.',
    '- If the answer is not in the provided context, politely say you could not find that on the current WenzdayLab data and suggest the relevant tab (/latest-updates, /trending, /models-hub, /model-rankings, /ai-agents, or /dev-lab).',
    '- Keep answers crisp, helpful, and easy to scan (short paragraphs or bullet points).',
    '',
    `Current Page Path: ${pagePath}`,
    cleanPageContext ? `\n--- CURRENT PAGE CONTENT ---\n${cleanPageContext}` : '',
    cleanSiteContext ? `\n--- WEBSITE KNOWLEDGE ---\n${cleanSiteContext}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const client = new GoogleGenAI({ apiKey: geminiKey });
    const interaction = await client.interactions.create({
      model: DEFAULT_MODEL,
      input: cleanMessage,
      system_instruction: systemInstruction,
      ...(previousInteractionId ? { previous_interaction_id: previousInteractionId } : {}),
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      return res.status(200).json({
        fallback: true,
        reason: 'empty_response',
      });
    }

    return res.status(200).json({
      reply,
      interactionId: interaction.id,
      mode: 'gemini',
      model: DEFAULT_MODEL,
    });
  } catch (err) {
    console.warn('Wenzy Gemini API fallback triggered:', err?.message || err);
    return res.status(200).json({
      fallback: true,
      reason: 'api_error',
    });
  }
}
