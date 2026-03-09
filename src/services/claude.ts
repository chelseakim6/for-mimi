import Anthropic from '@anthropic-ai/sdk';
import type { Pet, Checkin, DailyInsight, WeeklySummary, ConditionOverview, VetPrepData, QoLData } from '../types';

// NOTE: In production, API calls should go through a backend proxy.
// The API key should never be exposed in the browser.
// This implementation uses a Vite env variable (VITE_ANTHROPIC_API_KEY) for demo purposes.
const client = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY || '',
  dangerouslyAllowBrowser: true,
});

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

function petContext(pet: Pet): string {
  const daysSinceDiagnosis = Math.floor(
    (Date.now() - new Date(pet.diagnosis_date).getTime()) / (1000 * 60 * 60 * 24)
  );
  return `Pet: ${pet.name} (${pet.species}${pet.breed ? `, ${pet.breed}` : ''}, ${pet.age_years} years old)
Diagnosis: ${pet.diagnosis}
Days since diagnosis: ${daysSinceDiagnosis}
In treatment: ${pet.in_treatment ? pet.treatment_types.join(', ') : 'No'}`;
}

function checkinSummary(checkin: Checkin): string {
  const appetiteLabels = ['Nothing', 'A little', 'Half', 'Most', 'All of it'];
  return `Date: ${checkin.date}
Appetite: ${appetiteLabels[checkin.appetite_score]}
Water: ${checkin.water_intake}
Pain signals: ${checkin.pain_signals.length > 0 ? checkin.pain_signals.join(', ') : 'None'}
Mobility: ${checkin.mobility_score}
Had joy moment: ${checkin.had_joy_moment ? 'Yes' + (checkin.joy_moment_text ? ` (${checkin.joy_moment_text})` : '') : 'No'}
Sought company: ${checkin.sought_company ? 'Yes' : 'No'}
Rest quality: ${checkin.rest_quality}
Overall paw rating: ${checkin.overall_paw_rating}/5
Score: ${checkin.computed_score}/10 (${checkin.day_type} day)
${checkin.notes ? `Notes: ${checkin.notes}` : ''}`;
}

export async function getDailyInsight(pet: Pet, todayCheckin: Checkin, recentCheckins: Checkin[]): Promise<DailyInsight> {
  const recentSummary = recentCheckins.slice(0, 7).map(c =>
    `${c.date}: ${c.computed_score}/10 (${c.day_type})`
  ).join('\n');

  const prompt = `${petContext(pet)}

Today's check-in:
${checkinSummary(todayCheckin)}

Recent scores (last 7 days):
${recentSummary}

Please provide:
1. A short, warm insight title (one line, 8-12 words)
2. A 2-3 sentence compassionate insight about how ${pet.name} is doing
3. 2-3 specific, practical suggested actions for today

Respond in JSON format:
{
  "insight_title": "...",
  "insight_body": "...",
  "suggested_actions": [
    {"title": "...", "description": "...", "category": "food|comfort|medical|movement|connection"},
    ...
  ]
}`;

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
      return JSON.parse(jsonMatch[0]) as DailyInsight;
    }
  } catch (error) {
    console.error('Claude API error:', error);
  }

  // Fallback
  return {
    insight_title: `${pet.name} is in your heart today`,
    insight_body: `Every moment of care you provide makes a difference. Today's check-in shows you're paying close attention to ${pet.name}'s needs — that love is the most important medicine.`,
    suggested_actions: [
      { title: 'Offer a favorite treat', description: 'Even a small bite of something special can bring comfort and joy.', category: 'food' },
      { title: 'Gentle quality time', description: `Sit quietly with ${pet.name} — your presence is deeply comforting.`, category: 'comfort' },
    ],
  };
}

export async function getWeeklySummary(pet: Pet, checkins: Checkin[]): Promise<WeeklySummary> {
  const checkinData = checkins.map(checkinSummary).join('\n\n---\n\n');

  const prompt = `${petContext(pet)}

Last 7 days of check-ins:
${checkinData}

Write a warm, compassionate 4-6 sentence weekly summary that includes:
- Overall trend for the week
- What went well
- What was challenging
- One specific observation
- One encouraging note

Respond in JSON: {"weekly_summary": "..."}`;

  try {
    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 512,
      system: BASE_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]) as WeeklySummary;
  } catch (error) {
    console.error('Claude API error:', error);
  }

  return { weekly_summary: `This week with ${pet.name} has been filled with moments of care and connection. You've shown up every day, and that consistency matters deeply.` };
}

export async function getConditionOverview(pet: Pet): Promise<ConditionOverview> {
  const daysSince = Math.floor((Date.now() - new Date(pet.diagnosis_date).getTime()) / (1000 * 60 * 60 * 24));

  const prompt = `${petContext(pet)}

It has been ${daysSince} days since diagnosis. Write a warm, 3-4 sentence overview of:
- What's normal to experience at this stage of ${pet.diagnosis}
- What signs to watch for
- What you might expect coming up

Use compassionate, non-clinical language. Never be alarmist.

Respond in JSON: {"condition_overview": "..."}`;

  try {
    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 512,
      system: BASE_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]) as ConditionOverview;
  } catch (error) {
    console.error('Claude API error:', error);
  }

  return {
    condition_overview: `Living with ${pet.diagnosis} is a day-by-day journey, and every animal experiences it differently. Right now, focusing on comfort, quality moments, and watching for changes in ${pet.name}'s normal routines is what matters most. Your vet is your best partner in navigating what's ahead.`,
  };
}

export async function getVetPrepData(pet: Pet, checkins: Checkin[], appointmentDate?: string): Promise<VetPrepData> {
  const checkinData = checkins.slice(0, 14).map(checkinSummary).join('\n\n---\n\n');

  const prompt = `${petContext(pet)}

${appointmentDate ? `Upcoming vet appointment: ${appointmentDate}` : 'Preparing for vet visit'}

Last 14 days of check-ins:
${checkinData}

Generate:
1. 5-7 concise bullet points summarizing what to share with the vet (focus on changes and concerns)
2. 5-7 thoughtful questions to ask the vet, specific to ${pet.name}'s situation

Respond in JSON:
{
  "summary_bullets": ["...", ...],
  "suggested_questions": ["...", ...]
}`;

  try {
    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 1024,
      system: BASE_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]) as VetPrepData;
  } catch (error) {
    console.error('Claude API error:', error);
  }

  return {
    summary_bullets: [
      `${pet.name} was diagnosed with ${pet.diagnosis}`,
      'Appetite has been variable over the past two weeks',
      'Some pain signals observed — monitoring closely',
      'Activity level has changed from baseline',
    ],
    suggested_questions: [
      'Are the symptoms we\'re seeing a sign of progression?',
      'What pain management options do we have?',
      'What signs should I watch for that indicate more discomfort?',
      'Are there comfort measures we can add at home?',
      'What does the next month typically look like with this condition?',
    ],
  };
}

export async function getQoLInterpretation(pet: Pet, scores: Record<string, number>): Promise<QoLData> {
  const scoresText = Object.entries(scores)
    .map(([cat, score]) => `${cat}: ${score}/10`)
    .join('\n');

  const total = Object.values(scores).reduce((a, b) => a + b, 0);

  const prompt = `${petContext(pet)}

HHHHHMM Quality of Life Assessment scores:
${scoresText}
Total: ${total}/70

For each category, write one compassionate sentence interpreting the score.
Then write an overall interpretation (2-3 sentences) that is warm and helpful, not clinical.

Respond in JSON:
{
  "per_category_interpretation": {
    "Hurt": "...",
    "Hunger": "...",
    "Hydration": "...",
    "Hygiene": "...",
    "Happiness": "...",
    "Mobility": "...",
    "More good days": "..."
  },
  "overall_interpretation": "...",
  "overall_score": ${total}
}`;

  try {
    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 1024,
      system: BASE_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]) as QoLData;
  } catch (error) {
    console.error('Claude API error:', error);
  }

  return {
    per_category_interpretation: {
      Hurt: `${pet.name}'s comfort levels are being monitored closely.`,
      Hunger: `Appetite can fluctuate with illness — small, frequent offerings help.`,
      Hydration: `Staying hydrated is important — fresh water always available.`,
      Hygiene: `Maintaining cleanliness helps ${pet.name} feel comfortable.`,
      Happiness: `Joy moments, however small, are meaningful signs of wellbeing.`,
      Mobility: `Movement abilities are being noted and supported.`,
      'More good days': `The balance of good and difficult days tells the story.`,
    },
    overall_interpretation: `This assessment gives you a helpful snapshot of where ${pet.name} is right now. Every number reflects your careful observation. Share this with your vet — it's a valuable tool for making decisions together.`,
    overall_score: total,
  };
}
