import { useState, useEffect } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BottomNav } from '../components/BottomNav';
import { ScoreRing } from '../components/ScoreRing';
import type { AppHook } from '../hooks/useApp';
import type { QoLData } from '../types';
import { getQoLInterpretation } from '../services/claude';

interface QoLProps {
  app: AppHook;
}

const CATEGORIES = [
  { key: 'Hurt', label: 'Hurt', desc: 'Pain management and comfort' },
  { key: 'Hunger', label: 'Hunger', desc: 'Appetite and nutrition' },
  { key: 'Hydration', label: 'Hydration', desc: 'Water intake' },
  { key: 'Hygiene', label: 'Hygiene', desc: 'Grooming and cleanliness' },
  { key: 'Happiness', label: 'Happiness', desc: 'Joy moments and engagement' },
  { key: 'Mobility', label: 'Mobility', desc: 'Movement and independence' },
  { key: 'More good days', label: 'More Good Days', desc: 'Overall ratio of good to difficult days' },
];

function computeQoLScores(checkins: ReturnType<AppHook['getRecentCheckins']>) {
  if (checkins.length === 0) {
    return { Hurt: 5, Hunger: 5, Hydration: 5, Hygiene: 7, Happiness: 5, Mobility: 5, 'More good days': 5 };
  }

  const recent = checkins.slice(0, 7);
  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;

  const painScores = recent.map(c => {
    const painCount = c.pain_signals.filter(p => p !== 'None of these').length;
    return 10 - Math.min(10, painCount * 2.5);
  });

  const hungerScores = recent.map(c => (c.appetite_score / 4) * 10);

  const hydrationScores = recent.map(c => {
    const s: Record<string, number> = { normal: 10, less: 7, barely: 3, none: 0 };
    return s[c.water_intake] || 5;
  });

  const mobilityScores = recent.map(c => {
    const s: Record<string, number> = { well: 10, slower: 5, struggling: 1 };
    return s[c.mobility_score] || 5;
  });

  const happinessScores = recent.map(c => c.had_joy_moment ? 8 + c.overall_paw_rating : 2 + c.overall_paw_rating);

  const goodDayRatio = checkins.filter(c => c.day_type === 'good').length / checkins.length;

  return {
    Hurt: Math.round(avg(painScores)),
    Hunger: Math.round(avg(hungerScores)),
    Hydration: Math.round(avg(hydrationScores)),
    Hygiene: 7, // Not directly tracked, default to moderate
    Happiness: Math.min(10, Math.round(avg(happinessScores))),
    Mobility: Math.round(avg(mobilityScores)),
    'More good days': Math.round(goodDayRatio * 10),
  };
}

export function QualityOfLife({ app }: QoLProps) {
  const navigate = useNavigate();
  const { pet, checkins, getTodayCheckin, getRecentCheckins } = app;
  const todayCheckin = getTodayCheckin();
  const hasCheckinDue = !todayCheckin;

  const recentCheckins = getRecentCheckins(30);
  const scores = computeQoLScores(recentCheckins);
  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);

  const [qolData, setQolData] = useState<QoLData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (pet && recentCheckins.length > 0) {
      setLoading(true);
      getQoLInterpretation(pet, scores)
        .then(setQolData)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [pet]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!pet) return null;

  const getScoreStyle = (score: number) => {
    if (score >= 7) return { bg: 'var(--color-good)', text: 'white' };
    if (score >= 5) return { bg: 'var(--color-accent)', text: 'white' };
    return { bg: 'var(--color-hard)', text: 'white' };
  };

  const overallInterpretation = totalScore >= 50
    ? `Overall, ${pet.name} appears to be having more good days. Keep doing what you're doing.`
    : totalScore >= 30
    ? `It's a mixed picture. Some areas are challenging. This is worth discussing with your vet.`
    : `This score suggests ${pet.name} may be struggling. A gentle conversation with your vet could help.`;

  const overallColor = totalScore >= 50 ? 'var(--color-good)' : totalScore >= 30 ? 'var(--color-accent)' : 'var(--color-hard)';

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh', paddingBottom: '80px' }}>
      {/* Header */}
      <div style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--color-border)', background: 'white' }}>
        <button
          onClick={() => navigate('/home')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)', width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          aria-label="Go back"
        >
          <ChevronLeft size={22} />
        </button>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--color-text-primary)' }}>
            {pet.name}'s Quality of Life
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)', fontStyle: 'italic' }}>
            Updated from your check-ins
          </p>
        </div>
      </div>

      <div style={{ padding: '16px' }}>
        {/* Gentle intro */}
        <div style={{
          background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-lg)',
          padding: '24px', marginBottom: '24px',
        }}>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-text-secondary)', lineHeight: '1.7', fontStyle: 'italic' }}>
            This assessment is based on the HHHHHMM scale — a framework developed by veterinarians to help pet owners understand quality of life. It's a tool for reflection, not a verdict. Only you and your vet can make this decision.
          </p>
        </div>

        {recentCheckins.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-text-muted)' }}>
              Complete some check-ins to see {pet.name}'s quality of life assessment.
            </p>
          </div>
        ) : (
          <>
            {/* Category cards */}
            {CATEGORIES.map(cat => {
              const score = scores[cat.key as keyof typeof scores];
              const style = getScoreStyle(score);
              const interpretation = qolData?.per_category_interpretation[cat.key];

              return (
                <div
                  key={cat.key}
                  style={{
                    background: 'white', border: '1.5px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', color: 'var(--color-text-primary)' }}>
                      {cat.label}
                    </span>
                    <span style={{
                      background: style.bg, color: style.text,
                      borderRadius: 'var(--radius-full)', padding: '3px 10px',
                      fontSize: '0.875rem', fontWeight: '600', fontFamily: 'var(--font-body)',
                    }}>
                      {score}/10
                    </span>
                  </div>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>
                    {cat.desc}
                  </p>
                  {interpretation && (
                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-text-secondary)', fontStyle: 'italic', lineHeight: '1.6' }}>
                      {interpretation}
                    </p>
                  )}
                  {loading && !interpretation && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)', fontStyle: 'italic' }}>
                      Generating interpretation...
                    </p>
                  )}
                </div>
              );
            })}

            {/* Overall score */}
            <div style={{
              background: 'white', border: `2px solid var(--color-accent-light)`,
              borderRadius: 'var(--radius-xl)', padding: '28px', marginTop: '16px', textAlign: 'center',
            }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
                <ScoreRing score={totalScore} maxScore={70} size={150} strokeWidth={4} showLabel={false} />
              </div>

              <p style={{
                fontFamily: 'var(--font-body)', fontSize: '1rem', color: overallColor,
                fontWeight: '500', lineHeight: '1.6', marginBottom: '16px',
              }}>
                {qolData?.overall_interpretation || overallInterpretation}
              </p>

              <button
                onClick={() => navigate('/vet-prep')}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--color-accent)', fontFamily: 'var(--font-body)',
                  fontSize: '0.875rem', fontWeight: '500', display: 'block', margin: '0 auto 8px',
                }}
              >
                Talk to your vet about this →
              </button>
              <button
                onClick={() => navigate('/vet-prep')}
                style={{
                  display: 'block', width: '100%', height: '44px',
                  border: '1.5px solid var(--color-accent)', borderRadius: 'var(--radius-full)',
                  background: 'transparent', color: 'var(--color-accent)',
                  fontFamily: 'var(--font-body)', fontSize: '0.875rem', fontWeight: '500',
                  cursor: 'pointer', marginTop: '8px',
                }}
              >
                Generate vet summary from this assessment →
              </button>
            </div>
          </>
        )}
      </div>

      <BottomNav hasCheckinDue={hasCheckinDue} />
    </div>
  );
}
