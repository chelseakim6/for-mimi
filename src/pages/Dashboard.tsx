import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Settings, Stethoscope, Sun, Flame } from 'lucide-react';
import { PawIcon } from '../components/PawIcon';
import { ScoreRing } from '../components/ScoreRing';
import { BottomNav } from '../components/BottomNav';
import type { AppHook } from '../hooks/useApp';
import type { DailyInsight, ConditionOverview } from '../types';
import { getDailyInsight, getConditionOverview } from '../services/claude';

interface DashboardProps {
  app: AppHook;
}

const CATEGORY_ICONS: Record<string, string> = {
  food: '🍲',
  comfort: '🛋️',
  medical: '💊',
  movement: '🚶',
  connection: '💛',
};

export function Dashboard({ app }: DashboardProps) {
  const navigate = useNavigate();
  const { pet, checkins, getTodayCheckin } = app;
  const todayCheckin = getTodayCheckin();
  const hasCheckinDue = !todayCheckin;

  const [insight, setInsight] = useState<DailyInsight | null>(null);
  const [overview, setOverview] = useState<ConditionOverview | null>(null);
  const [checkedActions, setCheckedActions] = useState<Set<number>>(new Set());
  const [loadingInsight, setLoadingInsight] = useState(false);

  const loadAI = useCallback(async () => {
    if (!pet || !todayCheckin || loadingInsight) return;
    setLoadingInsight(true);
    try {
      const [insightData, overviewData] = await Promise.all([
        getDailyInsight(pet, todayCheckin, checkins),
        getConditionOverview(pet),
      ]);
      setInsight(insightData);
      setOverview(overviewData);
    } finally {
      setLoadingInsight(false);
    }
  }, [pet, todayCheckin, checkins, loadingInsight]);

  useEffect(() => {
    if (pet && !overview) {
      getConditionOverview(pet).then(setOverview).catch(console.error);
    }
  }, [pet, overview]);

  useEffect(() => {
    if (pet && todayCheckin && !insight) {
      loadAI();
    }
  }, [pet, todayCheckin]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!pet) return null;

  const goodDaysThisMonth = checkins.filter(c => {
    const date = new Date(c.date);
    const now = new Date();
    return date.getMonth() === now.getMonth() && c.day_type === 'good';
  }).length;

  const checkInStreak = (() => {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < checkins.length; i++) {
      const expected = new Date(today);
      expected.setDate(expected.getDate() - i);
      const dateStr = expected.toISOString().split('T')[0];
      if (checkins.find(c => c.date === dateStr)) streak++;
      else break;
    }
    return streak;
  })();

  const daysTogether = Math.floor(
    (Date.now() - new Date(pet.diagnosis_date).getTime()) / (1000 * 60 * 60 * 24)
  );

  const petInitial = pet.name.charAt(0).toUpperCase();

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh', paddingBottom: '80px' }}>
      {/* Sticky Header */}
      <header
        style={{
          position: 'sticky', top: 0, zIndex: 40,
          height: '64px', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', padding: '0 16px',
          background: 'rgba(250,247,242,0.9)', backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {pet.photo_url ? (
            <img
              src={pet.photo_url}
              alt={pet.name}
              style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{
              width: '36px', height: '36px', borderRadius: '50%',
              background: 'var(--color-accent-light)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-display)', fontWeight: '500', color: 'var(--color-accent)',
              fontSize: '1rem',
            }}>
              {petInitial}
            </div>
          )}
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', color: 'var(--color-text-primary)' }}>
            Good Days
          </span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            style={{ width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)' }}
            aria-label="Notifications"
          >
            <Bell size={22} />
          </button>
          <button
            style={{ width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)' }}
            aria-label="Settings"
          >
            <Settings size={22} />
          </button>
        </div>
      </header>

      <div style={{ padding: '16px' }}>
        {/* Hero: Daily Status Card */}
        <div
          style={{
            background: 'white', border: '1.5px solid var(--color-border)',
            borderRadius: 'var(--radius-xl)', padding: '24px', marginBottom: '16px',
            boxShadow: 'var(--shadow-sm)',
          }}
          className="animate-fade-in-up delay-0"
        >
          {/* Top row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            {pet.photo_url ? (
              <img
                src={pet.photo_url}
                alt={pet.name}
                style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-accent-light)' }}
              />
            ) : (
              <div style={{
                width: '56px', height: '56px', borderRadius: '50%',
                background: 'var(--color-accent-light)', border: '2px solid var(--color-accent-light)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <PawIcon size={24} color="var(--color-accent)" />
              </div>
            )}
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--color-text-primary)' }}>
                {pet.name}'s Day
              </div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </div>
            </div>
          </div>

          {/* Score ring */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            {todayCheckin ? (
              <ScoreRing score={todayCheckin.computed_score} size={120} strokeWidth={3} />
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)', fontSize: '0.875rem' }}>
                <PawIcon size={48} color="var(--color-border)" />
                <p style={{ marginTop: '8px' }}>Complete today's check-in to see {pet.name}'s score</p>
              </div>
            )}
          </div>

          {/* CTA */}
          {todayCheckin ? (
            <div style={{ textAlign: 'center' }}>
              <p style={{ color: 'var(--color-good)', fontSize: '0.875rem', fontFamily: 'var(--font-body)', marginBottom: '8px' }}>
                ✓ Check-in complete
              </p>
              <button
                onClick={() => navigate('/insights')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-accent)', fontSize: '0.875rem', fontFamily: 'var(--font-body)', fontWeight: '500' }}
              >
                See today's insights →
              </button>
            </div>
          ) : (
            <button
              onClick={() => navigate('/checkin')}
              className="animate-pulse-soft"
              style={{
                width: '100%', height: '48px',
                background: 'var(--color-accent)', color: 'white',
                border: 'none', borderRadius: 'var(--radius-full)',
                fontFamily: 'var(--font-body)', fontSize: '1rem', fontWeight: '500',
                cursor: 'pointer',
              }}
            >
              Do today's check-in
            </button>
          )}
        </div>

        {/* AI Insight Card */}
        {todayCheckin && (
          <div
            style={{
              background: 'linear-gradient(135deg, #FAF0E8 0%, #F5EDE0 100%)',
              border: '1.5px solid var(--color-accent-light)',
              borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: '16px',
            }}
            className="animate-fade-in-up delay-100"
          >
            <div style={{ fontSize: '0.7rem', color: 'var(--color-accent)', fontWeight: '600', fontFamily: 'var(--font-body)', letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '8px' }}>
              Today's Guidance
            </div>

            {loadingInsight ? (
              <div style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)', fontSize: '0.875rem' }}>
                Reflecting on {pet.name}'s day...
              </div>
            ) : insight ? (
              <>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
                  {insight.insight_title}
                </h3>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-text-secondary)', lineHeight: '1.6', marginBottom: '12px' }}>
                  {insight.insight_body}
                </p>
                <button
                  onClick={() => navigate('/insights')}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-accent)', fontSize: '0.875rem', fontFamily: 'var(--font-body)', fontWeight: '500' }}
                >
                  What you can do today →
                </button>
              </>
            ) : (
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                Your daily guidance will appear here after check-in.
              </p>
            )}
          </div>
        )}

        {/* Quick Stats */}
        <div
          className="animate-fade-in-up delay-200"
          style={{ display: 'flex', gap: '8px', overflowX: 'auto', marginBottom: '24px', paddingBottom: '4px' }}
        >
          {[
            { label: 'Good Days', value: goodDaysThisMonth, icon: <Sun size={16} color="var(--color-accent)" /> },
            { label: 'Check-ins', value: checkInStreak, icon: <Flame size={16} color="var(--color-accent)" /> },
            { label: 'Days Together', value: daysTogether, icon: <PawIcon size={16} color="var(--color-accent)" /> },
          ].map(stat => (
            <div
              key={stat.label}
              style={{
                flexShrink: 0, width: '100px', height: '88px',
                background: 'white', border: '1.5px solid var(--color-border)',
                borderRadius: 'var(--radius-md)', padding: '14px 12px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                gap: '4px',
              }}
            >
              {stat.icon}
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--color-text-primary)' }}>
                {stat.value}
              </span>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        {/* What to Expect */}
        <div className="animate-fade-in-up delay-300" style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '12px' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--color-text-primary)' }}>
              What's ahead for {pet.name}
            </h2>
          </div>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '12px' }}>
            Based on {pet.diagnosis}
          </p>
          <div style={{
            background: 'white', border: '1.5px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)', padding: '20px',
          }}>
            {overview ? (
              <>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-text-secondary)', lineHeight: '1.6', marginBottom: '12px' }}>
                  {overview.condition_overview}
                </p>
                <button
                  onClick={() => navigate('/quality-of-life')}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-accent)', fontSize: '0.875rem', fontFamily: 'var(--font-body)', fontWeight: '500' }}
                >
                  Learn more about {pet.diagnosis} →
                </button>
              </>
            ) : (
              <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                Loading guidance for {pet.name}...
              </p>
            )}
          </div>
        </div>

        {/* Today's Suggested Actions */}
        {insight && insight.suggested_actions.length > 0 && (
          <div className="animate-fade-in-up delay-400" style={{ marginBottom: '24px' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--color-text-primary)', marginBottom: '12px' }}>
              Things to try today
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {insight.suggested_actions.map((action, i) => (
                <div
                  key={i}
                  style={{
                    background: 'white', border: '1.5px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)', padding: '16px',
                    display: 'flex', alignItems: 'center', gap: '14px',
                    opacity: checkedActions.has(i) ? 0.6 : 1,
                    transition: 'opacity 200ms',
                  }}
                >
                  <div style={{
                    width: '40px', height: '40px', borderRadius: '50%',
                    background: 'var(--color-accent-light)', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '18px',
                  }}>
                    {CATEGORY_ICONS[action.category] || '💛'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontFamily: 'var(--font-body)', fontSize: '1rem', fontWeight: '500',
                      color: 'var(--color-text-primary)', marginBottom: '2px',
                      textDecoration: checkedActions.has(i) ? 'line-through' : 'none',
                    }}>
                      {action.title}
                    </div>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
                      {action.description}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const next = new Set(checkedActions);
                      if (next.has(i)) next.delete(i); else next.add(i);
                      setCheckedActions(next);
                    }}
                    style={{
                      width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0,
                      border: checkedActions.has(i) ? 'none' : '1.5px solid var(--color-border)',
                      background: checkedActions.has(i) ? 'var(--color-good)' : 'transparent',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'all 200ms',
                    }}
                    aria-label={checkedActions.has(i) ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {checkedActions.has(i) && <span style={{ color: 'white', fontSize: '12px' }}>✓</span>}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Vet Appointment Helper */}
        <div className="animate-fade-in-up delay-500" style={{ marginBottom: '24px' }}>
          <div style={{
            background: 'white', border: '1.5px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)', padding: '20px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Stethoscope size={24} color="var(--color-primary)" />
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', color: 'var(--color-text-primary)' }}>
                Next Vet Visit
              </span>
            </div>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '12px' }}>
              Add your next vet appointment
            </p>
            <button
              onClick={() => navigate('/vet-prep')}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--color-accent)', fontSize: '0.875rem',
                fontFamily: 'var(--font-body)', fontWeight: '500',
              }}
            >
              Add date + →
            </button>
          </div>
        </div>
      </div>

      <BottomNav hasCheckinDue={hasCheckinDue} />
    </div>
  );
}
