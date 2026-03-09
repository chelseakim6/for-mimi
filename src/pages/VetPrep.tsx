import { useState, useEffect } from 'react';
import { ChevronLeft, Copy, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BottomNav } from '../components/BottomNav';
import type { AppHook } from '../hooks/useApp';
import type { VetPrepData } from '../types';
import { getVetPrepData } from '../services/claude';

interface VetPrepProps {
  app: AppHook;
}

export function VetPrep({ app }: VetPrepProps) {
  const navigate = useNavigate();
  const { pet, checkins, getTodayCheckin } = app;
  const todayCheckin = getTodayCheckin();
  const hasCheckinDue = !todayCheckin;

  const [appointmentDate, setAppointmentDate] = useState('');
  const [vetPrepData, setVetPrepData] = useState<VetPrepData | null>(null);
  const [loading, setLoading] = useState(false);
  const [customQuestions, setCustomQuestions] = useState<string[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (pet && checkins.length > 0) {
      setLoading(true);
      getVetPrepData(pet, checkins, appointmentDate || undefined)
        .then(setVetPrepData)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [pet]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCopy = () => {
    if (!vetPrepData || !pet) return;
    const text = `VET VISIT PREP FOR ${pet.name.toUpperCase()}\n\n` +
      `What to share:\n${vetPrepData.summary_bullets.map(b => `• ${b}`).join('\n')}\n\n` +
      `Questions to ask:\n${[...vetPrepData.suggested_questions, ...customQuestions].map((q, i) => `${i + 1}. ${q}`).join('\n')}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const addCustomQuestion = () => {
    if (newQuestion.trim()) {
      setCustomQuestions(prev => [...prev, newQuestion.trim()]);
      setNewQuestion('');
    }
  };

  if (!pet) return null;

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
            Vet Visit Prep
          </h1>
          {appointmentDate && (
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)' }}>
              {new Date(appointmentDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              {pet.vet_name ? ` with ${pet.vet_name}` : ''}
            </p>
          )}
        </div>
      </div>

      <div style={{ padding: '16px' }}>
        {/* Appointment date */}
        {!appointmentDate && (
          <div style={{
            background: 'white', border: '1.5px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: '16px', textAlign: 'center',
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>📅</div>
            <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-text-muted)', fontSize: '0.875rem', marginBottom: '12px' }}>
              When's the next visit?
            </p>
            <input
              type="date"
              value={appointmentDate}
              onChange={e => setAppointmentDate(e.target.value)}
              style={{
                border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)',
                padding: '10px 16px', fontFamily: 'var(--font-body)', fontSize: '0.9375rem',
                color: 'var(--color-text-primary)', outline: 'none', background: 'white',
              }}
              aria-label="Appointment date"
            />
          </div>
        )}

        {checkins.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 24px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
              Complete some check-ins first
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
              We'll build your vet prep summary from {pet.name}'s check-in history.
            </p>
          </div>
        ) : (
          <>
            {/* Summary */}
            <div style={{
              background: 'white', border: '1.5px solid var(--color-border)',
              borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: '16px',
            }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--color-text-primary)', marginBottom: '16px' }}>
                What to share with your vet
              </h2>

              {loading ? (
                <p style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)', fontSize: '0.875rem' }}>
                  Preparing your summary...
                </p>
              ) : vetPrepData ? (
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {vetPrepData.summary_bullets.map((bullet, i) => (
                    <li
                      key={i}
                      style={{
                        display: 'flex', alignItems: 'flex-start', gap: '10px',
                        padding: '6px 0', borderBottom: i < vetPrepData.summary_bullets.length - 1 ? '1px solid var(--color-border)' : 'none',
                        fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-text-secondary)', lineHeight: '1.6',
                      }}
                    >
                      <div style={{
                        width: '6px', height: '6px', borderRadius: '50%',
                        background: 'var(--color-accent)', marginTop: '8px', flexShrink: 0,
                      }} />
                      {bullet}
                    </li>
                  ))}
                </ul>
              ) : null}

              <button
                onClick={handleCopy}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  width: '100%', height: '44px', marginTop: '16px',
                  border: '1.5px solid var(--color-accent)', borderRadius: 'var(--radius-full)',
                  background: 'transparent', color: 'var(--color-accent)',
                  fontFamily: 'var(--font-body)', fontSize: '0.875rem', fontWeight: '500', cursor: 'pointer',
                  transition: 'all 200ms',
                }}
              >
                <Copy size={16} />
                {copied ? 'Copied!' : 'Copy to clipboard'}
              </button>
            </div>

            {/* Questions */}
            <div style={{
              background: 'white', border: '1.5px solid var(--color-border)',
              borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: '16px',
            }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
                Questions to ask
              </h2>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                Based on what you've observed, these are worth raising.
              </p>

              {loading ? (
                <p style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)', fontSize: '0.875rem' }}>
                  Generating questions...
                </p>
              ) : vetPrepData ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  {[...vetPrepData.suggested_questions, ...customQuestions].map((q, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex', alignItems: 'flex-start', gap: '12px',
                        padding: '12px 16px',
                        border: '1.5px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)',
                      }}
                    >
                      <div style={{
                        width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
                        background: 'var(--color-accent-light)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: 'var(--font-display)', fontSize: '0.875rem', color: 'var(--color-accent)',
                        fontWeight: '600',
                      }}>
                        {i + 1}
                      </div>
                      <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-text-primary)', lineHeight: '1.5', flex: 1 }}>
                        {q}
                      </p>
                    </div>
                  ))}

                  {/* Add custom question */}
                  <div style={{
                    display: 'flex', gap: '8px',
                    border: '1.5px dashed var(--color-border)',
                    borderRadius: 'var(--radius-md)', padding: '12px',
                    alignItems: 'center',
                  }}>
                    <input
                      value={newQuestion}
                      onChange={e => setNewQuestion(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && addCustomQuestion()}
                      placeholder="Add your own question..."
                      style={{
                        flex: 1, border: 'none', outline: 'none',
                        fontFamily: 'var(--font-body)', fontSize: '0.9375rem',
                        color: 'var(--color-text-primary)', background: 'transparent',
                      }}
                      aria-label="Add custom question"
                    />
                    <button
                      onClick={addCustomQuestion}
                      style={{
                        width: '32px', height: '32px', borderRadius: '50%',
                        background: 'var(--color-accent)', color: 'white',
                        border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                      aria-label="Add question"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </>
        )}
      </div>

      <BottomNav hasCheckinDue={hasCheckinDue} />
    </div>
  );
}
