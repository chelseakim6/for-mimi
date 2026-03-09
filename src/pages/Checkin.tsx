import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import type { Checkin as CheckinType } from '../types';
import type { AppHook } from '../hooks/useApp';
import { ScoreRing } from '../components/ScoreRing';

interface CheckinProps {
  app: AppHook;
}

const TOTAL_QUESTIONS = 8;

const PAIN_OPTIONS = [
  'Whimpering', 'Restlessness', 'Hiding', 'Difficulty moving',
  'Labored breathing', 'Flinching when touched', 'None of these',
];

const WATER_OPTIONS = [
  { value: 'normal', label: 'Yes, normally', emoji: '✅' },
  { value: 'less', label: 'Less than usual', emoji: '⚠️' },
  { value: 'barely', label: 'Barely any', emoji: '😟' },
  { value: 'none', label: 'Not at all', emoji: '🚨' },
];

const MOBILITY_OPTIONS = [
  { value: 'well', label: 'Moving well', emoji: '🚶' },
  { value: 'slower', label: 'Slower than usual', emoji: '🐢' },
  { value: 'struggling', label: 'Struggling to move', emoji: '😔' },
];

const REST_OPTIONS = [
  { value: 'comfortable', label: 'Rested comfortably' },
  { value: 'restless', label: 'Restless or uncomfortable' },
  { value: 'more', label: 'Slept more than usual' },
  { value: 'unsettled', label: "Couldn't seem to settle" },
];

const APPETITE_LABELS = ['Nothing', 'A little', 'Half', 'Most', 'All of it'];

const QUESTION_ILLUSTRATIONS: Record<number, string> = {
  1: '🍽️',
  2: '💧',
  3: '😿',
  4: '🐾',
  5: '✨',
  6: '😴',
  7: '🤝',
  8: '⭐',
};

export function Checkin({ app }: CheckinProps) {
  const navigate = useNavigate();
  const { pet, saveCheckin, computeScore, getDayType } = app;

  const [question, setQuestion] = useState(1);
  const [completed, setCompleted] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [computedDayType, setComputedDayType] = useState<'good' | 'mixed' | 'difficult'>('mixed');
  const [aiInsight] = useState<string>('');

  const [answers, setAnswers] = useState({
    appetite_score: 2,
    water_intake: '' as CheckinType['water_intake'],
    pain_signals: [] as string[],
    mobility_score: '' as CheckinType['mobility_score'],
    had_joy_moment: null as boolean | null,
    joy_moment_text: '',
    sought_company: null as boolean | null,
    rest_quality: '' as CheckinType['rest_quality'],
    overall_paw_rating: 0,
    notes: '',
  });

  const update = (key: string, value: unknown) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (question < TOTAL_QUESTIONS) {
      setQuestion(q => q + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = () => {
    if (!pet) return;

    const today = new Date().toISOString().split('T')[0];
    const checkinData: Partial<CheckinType> = {
      ...answers,
      water_intake: answers.water_intake || 'normal',
      mobility_score: answers.mobility_score || 'well',
      rest_quality: answers.rest_quality || 'comfortable',
      had_joy_moment: answers.had_joy_moment ?? false,
      sought_company: answers.sought_company ?? false,
    };

    const score = computeScore(checkinData as Partial<CheckinType>);
    const dayType = getDayType(score);

    const checkin: CheckinType = {
      id: `checkin_${Date.now()}`,
      pet_id: pet.id,
      date: today,
      appetite_score: answers.appetite_score,
      water_intake: answers.water_intake || 'normal',
      pain_signals: answers.pain_signals,
      mobility_score: answers.mobility_score || 'well',
      had_joy_moment: answers.had_joy_moment ?? false,
      joy_moment_text: answers.joy_moment_text,
      sought_company: answers.sought_company ?? false,
      rest_quality: answers.rest_quality || 'comfortable',
      overall_paw_rating: answers.overall_paw_rating || 3,
      notes: answers.notes,
      computed_score: score,
      day_type: dayType,
      created_at: new Date().toISOString(),
    };

    saveCheckin(checkin);
    setFinalScore(score);
    setComputedDayType(dayType);
    setCompleted(true);
  };

  const progress = (question / TOTAL_QUESTIONS) * 100;

  const cardStyle = {
    background: 'white',
    borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0',
    padding: '28px 24px',
    flex: 1,
    overflowY: 'auto' as const,
  };

  const optionCardStyle = (selected: boolean) => ({
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    width: '100%', padding: '0 16px',
    height: '64px', border: `1.5px solid ${selected ? 'var(--color-accent)' : 'var(--color-border)'}`,
    borderRadius: 'var(--radius-md)',
    background: selected ? 'var(--color-accent-light)' : 'white',
    cursor: 'pointer', fontFamily: 'var(--font-body)',
    fontSize: '1rem', color: 'var(--color-text-primary)',
    textAlign: 'left' as const, marginBottom: '8px', transition: 'all 200ms',
  });

  if (completed) {
    const scoreLabel = finalScore >= 8 ? 'Good Day 🌟' : finalScore >= 5 ? 'Mixed Day ☁️' : 'Difficult Day 💛';
    const scoreBg = finalScore >= 8 ? 'var(--color-good)' : finalScore >= 5 ? 'var(--color-neutral)' : 'var(--color-accent)';

    return (
      <div
        style={{
          minHeight: '100vh',
          background: 'radial-gradient(ellipse at center, #F5EDE0 0%, #FAF7F2 100%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', padding: '24px', textAlign: 'center',
        }}
      >
        <div className="animate-fade-in-up" style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>🐾</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.875rem', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
            Check-in complete.
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)' }}>
            Today's score:
          </p>
        </div>

        <div className="animate-count-up" style={{ marginBottom: '16px' }}>
          <ScoreRing score={finalScore} size={140} strokeWidth={4} />
        </div>

        <div
          className="animate-fade-in delay-400"
          style={{
            background: scoreBg, color: 'white',
            borderRadius: 'var(--radius-full)', padding: '6px 16px',
            fontSize: '0.875rem', fontWeight: '600', fontFamily: 'var(--font-body)',
            marginBottom: '24px',
          }}
        >
          {scoreLabel}
        </div>

        {/* AI Insight Preview */}
        {aiInsight && (
          <div
            className="animate-fade-in delay-800"
            style={{
              background: 'white', boxShadow: 'var(--shadow-md)',
              borderRadius: 'var(--radius-lg)', padding: '20px',
              margin: '0 0 24px', maxWidth: '360px', textAlign: 'left',
            }}
          >
            <p style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--color-accent)', fontFamily: 'var(--font-body)', marginBottom: '8px' }}>
              Here's what we noticed...
            </p>
            <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-text-secondary)', lineHeight: '1.6', fontSize: '0.9375rem' }}>
              {aiInsight}
            </p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%', maxWidth: '320px' }}>
          <button
            onClick={() => navigate('/home')}
            style={{
              height: '52px', background: 'var(--color-accent)', color: 'white',
              border: 'none', borderRadius: 'var(--radius-full)',
              fontFamily: 'var(--font-body)', fontSize: '1rem', fontWeight: '500', cursor: 'pointer',
            }}
          >
            See today's guidance →
          </button>
          <button
            onClick={() => navigate('/home')}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)', fontSize: '0.875rem',
            }}
          >
            Back to home
          </button>
        </div>
      </div>
    );
  }

  if (!pet) return null;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-secondary)', display: 'flex', flexDirection: 'column' }}>
      {/* Progress bar */}
      <div style={{ position: 'sticky', top: 0, zIndex: 40, background: 'var(--color-bg-secondary)' }}>
        <div style={{ height: '3px', background: 'var(--color-border)', position: 'relative' }}>
          <div
            style={{
              height: '100%', background: 'var(--color-accent)',
              width: `${progress}%`, transition: 'width 300ms ease',
            }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px' }}>
          <button
            onClick={() => question > 1 ? setQuestion(q => q - 1) : navigate('/home')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)', width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            aria-label="Go back"
          >
            <ChevronLeft size={22} />
          </button>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)' }}>
            Question {question} of {TOTAL_QUESTIONS}
          </span>
          <div style={{ width: '44px' }} />
        </div>
      </div>

      {/* Illustration area */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '72px', padding: '32px 0 16px',
        minHeight: '120px',
      }}>
        {QUESTION_ILLUSTRATIONS[question]}
      </div>

      {/* Question card */}
      <div style={cardStyle}>
        {/* Q1: Appetite */}
        {question === 1 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--color-text-primary)', marginBottom: '8px', lineHeight: '1.3' }}>
              How much did {pet.name} eat today?
            </h2>
            <div style={{ marginTop: '32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                {APPETITE_LABELS.map((label, i) => (
                  <span
                    key={label}
                    style={{
                      fontSize: '0.7rem', color: answers.appetite_score === i ? 'var(--color-accent)' : 'var(--color-text-muted)',
                      fontFamily: 'var(--font-body)', textAlign: 'center', flex: 1, fontWeight: answers.appetite_score === i ? '600' : '400',
                    }}
                  >
                    {label}
                  </span>
                ))}
              </div>
              <input
                type="range" min="0" max="4" step="1"
                value={answers.appetite_score}
                onChange={e => update('appetite_score', parseInt(e.target.value))}
                style={{ width: '100%' }}
                aria-label="Appetite score"
              />
              <div style={{ textAlign: 'center', marginTop: '16px' }}>
                <span style={{
                  background: 'var(--color-accent)', color: 'white',
                  borderRadius: 'var(--radius-full)', padding: '4px 16px',
                  fontSize: '0.875rem', fontFamily: 'var(--font-body)',
                }}>
                  {APPETITE_LABELS[answers.appetite_score]}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Q2: Water */}
        {question === 2 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--color-text-primary)', marginBottom: '24px', lineHeight: '1.3' }}>
              Did {pet.name} drink water today?
            </h2>
            {WATER_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => update('water_intake', opt.value)}
                style={optionCardStyle(answers.water_intake === opt.value)}
                aria-pressed={answers.water_intake === opt.value}
              >
                <span>{opt.emoji} {opt.label}</span>
                {answers.water_intake === opt.value && <span style={{ color: 'var(--color-accent)' }}>✓</span>}
              </button>
            ))}
          </div>
        )}

        {/* Q3: Pain */}
        {question === 3 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--color-text-primary)', marginBottom: '24px', lineHeight: '1.3' }}>
              Did {pet.name} show any signs of discomfort?
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {PAIN_OPTIONS.map(opt => {
                const isNone = opt === 'None of these';
                const selected = isNone
                  ? answers.pain_signals.length === 0 || answers.pain_signals.includes('None of these')
                  : answers.pain_signals.includes(opt);
                return (
                  <button
                    key={opt}
                    onClick={() => {
                      if (isNone) {
                        update('pain_signals', []);
                      } else {
                        const filtered = answers.pain_signals.filter(p => p !== 'None of these');
                        const next = filtered.includes(opt) ? filtered.filter(p => p !== opt) : [...filtered, opt];
                        update('pain_signals', next);
                      }
                    }}
                    aria-pressed={selected}
                    style={{
                      height: '36px', padding: '0 16px',
                      border: `1.5px solid ${selected ? 'var(--color-accent)' : 'var(--color-border)'}`,
                      borderRadius: 'var(--radius-full)',
                      background: selected ? 'var(--color-accent-light)' : 'white',
                      cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '0.875rem',
                      color: selected ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                      transition: 'all 200ms', whiteSpace: 'nowrap',
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Q4: Mobility */}
        {question === 4 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--color-text-primary)', marginBottom: '24px', lineHeight: '1.3' }}>
              How was {pet.name}'s movement today?
            </h2>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              {MOBILITY_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => update('mobility_score', opt.value)}
                  aria-pressed={answers.mobility_score === opt.value}
                  style={{
                    flex: 1, height: '88px', display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', gap: '6px',
                    border: `1.5px solid ${answers.mobility_score === opt.value ? 'var(--color-accent)' : 'var(--color-border)'}`,
                    borderRadius: 'var(--radius-md)',
                    background: answers.mobility_score === opt.value ? 'var(--color-accent-light)' : 'white',
                    cursor: 'pointer', transition: 'all 200ms',
                  }}
                >
                  <span style={{ fontSize: '24px' }}>{opt.emoji}</span>
                  <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-body)', color: 'var(--color-text-secondary)', textAlign: 'center', lineHeight: '1.3' }}>
                    {opt.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Q5: Joy */}
        {question === 5 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--color-text-primary)', marginBottom: '8px', lineHeight: '1.3' }}>
              Did {pet.name} have any moments of happiness today?
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '24px', lineHeight: '1.5' }}>
              A tail wag, interest in a toy, wanting affection — anything that felt like them.
            </p>

            {/* YES/NO toggle */}
            <div style={{
              width: '100%', height: '64px',
              background: 'var(--color-bg-secondary)',
              borderRadius: 'var(--radius-full)',
              display: 'flex', padding: '4px',
              marginBottom: '20px', position: 'relative',
            }}>
              <button
                onClick={() => update('had_joy_moment', true)}
                style={{
                  flex: 1, height: '100%', borderRadius: 'var(--radius-full)',
                  background: answers.had_joy_moment === true ? 'var(--color-good)' : 'transparent',
                  color: answers.had_joy_moment === true ? 'white' : 'var(--color-text-secondary)',
                  border: 'none', cursor: 'pointer',
                  fontFamily: 'var(--font-body)', fontSize: '1rem', fontWeight: '500',
                  transition: 'all 200ms',
                }}
                aria-pressed={answers.had_joy_moment === true}
              >
                YES
              </button>
              <button
                onClick={() => update('had_joy_moment', false)}
                style={{
                  flex: 1, height: '100%', borderRadius: 'var(--radius-full)',
                  background: answers.had_joy_moment === false ? 'var(--color-hard-light)' : 'transparent',
                  color: answers.had_joy_moment === false ? 'var(--color-hard)' : 'var(--color-text-secondary)',
                  border: 'none', cursor: 'pointer',
                  fontFamily: 'var(--font-body)', fontSize: '1rem', fontWeight: '500',
                  transition: 'all 200ms',
                }}
                aria-pressed={answers.had_joy_moment === false}
              >
                NO
              </button>
            </div>

            {answers.had_joy_moment === true && (
              <div className="animate-fade-in">
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--color-text-secondary)', marginBottom: '8px', fontFamily: 'var(--font-body)' }}>
                  What happened? (optional)
                </label>
                <textarea
                  value={answers.joy_moment_text}
                  onChange={e => update('joy_moment_text', e.target.value)}
                  placeholder="He wagged his tail when I came home..."
                  rows={3}
                  style={{
                    width: '100%', border: '1.5px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)', padding: '12px 16px',
                    fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-text-primary)',
                    resize: 'none', outline: 'none', background: 'white',
                  }}
                  onFocus={e => { e.target.style.borderColor = 'var(--color-accent)'; }}
                  onBlur={e => { e.target.style.borderColor = 'var(--color-border)'; }}
                />
              </div>
            )}
          </div>
        )}

        {/* Q6: Sleep */}
        {question === 6 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--color-text-primary)', marginBottom: '24px', lineHeight: '1.3' }}>
              How did {pet.name} rest today?
            </h2>
            {REST_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => update('rest_quality', opt.value)}
                aria-pressed={answers.rest_quality === opt.value}
                style={{
                  ...optionCardStyle(answers.rest_quality === opt.value),
                  justifyContent: 'space-between',
                }}
              >
                {opt.label}
                <div style={{
                  width: '20px', height: '20px', borderRadius: '50%',
                  border: `1.5px solid ${answers.rest_quality === opt.value ? 'var(--color-accent)' : 'var(--color-border)'}`,
                  background: answers.rest_quality === opt.value ? 'var(--color-accent)' : 'transparent',
                  flexShrink: 0, marginLeft: '12px',
                  transition: 'all 200ms',
                }} />
              </button>
            ))}
          </div>
        )}

        {/* Q7: Connection */}
        {question === 7 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--color-text-primary)', marginBottom: '8px', lineHeight: '1.3' }}>
              Did {pet.name} seek out your company today?
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '24px', lineHeight: '1.5' }}>
              Coming to find you, wanting to be near, eye contact.
            </p>
            <div style={{
              width: '100%', height: '64px',
              background: 'var(--color-bg-secondary)',
              borderRadius: 'var(--radius-full)',
              display: 'flex', padding: '4px',
            }}>
              <button
                onClick={() => update('sought_company', true)}
                style={{
                  flex: 1, height: '100%', borderRadius: 'var(--radius-full)',
                  background: answers.sought_company === true ? 'var(--color-good)' : 'transparent',
                  color: answers.sought_company === true ? 'white' : 'var(--color-text-secondary)',
                  border: 'none', cursor: 'pointer',
                  fontFamily: 'var(--font-body)', fontSize: '1rem', fontWeight: '500',
                  transition: 'all 200ms',
                }}
                aria-pressed={answers.sought_company === true}
              >
                YES
              </button>
              <button
                onClick={() => update('sought_company', false)}
                style={{
                  flex: 1, height: '100%', borderRadius: 'var(--radius-full)',
                  background: answers.sought_company === false ? 'var(--color-hard-light)' : 'transparent',
                  color: answers.sought_company === false ? 'var(--color-hard)' : 'var(--color-text-secondary)',
                  border: 'none', cursor: 'pointer',
                  fontFamily: 'var(--font-body)', fontSize: '1rem', fontWeight: '500',
                  transition: 'all 200ms',
                }}
                aria-pressed={answers.sought_company === false}
              >
                NO
              </button>
            </div>
          </div>
        )}

        {/* Q8: Overall */}
        {question === 8 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--color-text-primary)', marginBottom: '8px', lineHeight: '1.3' }}>
              Overall, how do you think {pet.name} felt today?
            </h2>

            {/* Paw rating */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', margin: '24px 0 8px' }}>
              {[1, 2, 3, 4, 5].map(i => (
                <button
                  key={i}
                  onClick={() => update('overall_paw_rating', i)}
                  style={{
                    width: '40px', height: '40px', background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                    color: i <= answers.overall_paw_rating ? 'var(--color-accent)' : 'var(--color-border)',
                    transition: 'color 200ms', fontSize: '24px',
                  }}
                  aria-label={`Rate ${i} out of 5`}
                >
                  🐾
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)' }}>Very hard</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)' }}>Really good</span>
            </div>

            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--color-text-secondary)', marginBottom: '8px', fontFamily: 'var(--font-body)' }}>
              Anything else you noticed today? (optional)
            </label>
            <textarea
              value={answers.notes}
              onChange={e => update('notes', e.target.value)}
              placeholder={`He seemed more tired than usual, but still wagged when I said his name...`}
              rows={4}
              style={{
                width: '100%', border: '1.5px solid var(--color-border)',
                borderRadius: 'var(--radius-md)', padding: '12px 16px',
                fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-text-primary)',
                resize: 'none', outline: 'none', background: 'white',
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--color-accent)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--color-border)'; }}
            />
          </div>
        )}

        {/* Next button */}
        <div style={{ marginTop: '24px', paddingBottom: '24px' }}>
          <button
            onClick={handleNext}
            style={{
              width: '100%', height: '52px',
              background: 'var(--color-accent)', color: 'white',
              border: 'none', borderRadius: 'var(--radius-full)',
              fontFamily: 'var(--font-body)', fontSize: '1rem', fontWeight: '500', cursor: 'pointer',
              transition: 'all 200ms',
            }}
            onMouseEnter={e => (e.target as HTMLButtonElement).style.background = 'var(--color-primary-dark)'}
            onMouseLeave={e => (e.target as HTMLButtonElement).style.background = 'var(--color-accent)'}
          >
            {question < TOTAL_QUESTIONS ? 'Next →' : 'Complete check-in'}
          </button>
        </div>
      </div>
    </div>
  );
}
