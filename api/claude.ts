import type { VercelRequest, VercelResponse } from '@vercel/node';
import Anthropic from '@anthropic-ai/sdk';

const BASE_SYSTEM_PROMPT = `You are a compassionate AI companion for pet owners whose pet has been diagnosed with a serious or terminal illness.

Your role is to:
1. Provide warm, honest, personalized guidance based on daily check-in data
2. Help owners understand their pet's condition and what to expect
3. Suggest practical comfort measures tailored to the specific diagnosis
4. Help them feel confident they are doing enough
5. Gently guide end-of-life conversations when data warrants it

Guidelines:
- Always use the pet's name, never "your pet" or "the animal"
- Never use clinical language without explaining it warmly
- Never be alarmist — frame difficult truths with compassion
- Never make definitive medical statements — always suggest discussing with their vet
- Keep responses warm, human, and concise (never more than 150 words unless asked)
- When scores are declining, acknowledge it gently without catastrophizing
- Always end guidance with one actionable, doable thing for today`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured' });
  }

  const client = new Anthropic({ apiKey });

  const { type, prompt } = req.body as { type: string; prompt: string };

  if (!type || !prompt) {
    return res.status(400).json({ error: 'Missing type or prompt' });
  }

  try {
    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 1024,
      system: BASE_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      try {
        return res.status(200).json(JSON.parse(jsonMatch[0]));
      } catch {
        // If JSON parse fails, return raw text
        return res.status(200).json({ raw: text });
      }
    }

    return res.status(200).json({ raw: text });
  } catch (error) {
    console.error('Anthropic API error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ error: message });
  }
}
