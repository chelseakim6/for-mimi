import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { BottomNav } from '../components/BottomNav';
import type { AppHook } from '../hooks/useApp';
import type { WeeklySummary } from '../types';
import { getWeeklySummary } from '../services/claude';

interface InsightsProps {
  app: AppHook;
}

type TimeRange = '7' | '30' | 'all';

export function Insights({ app }: InsightsProps) {
  const { pet, checkins, getTodayCheckin } = app;
  const todayCheckin = getTodayCheckin();
  const hasCheckinDue = !todayCheckin;
  const [timeRange, setTimeRange] = useState<TimeRange>('7');
  const [weeklySummary, setWeeklySummary] = useState<WeeklySummary | null>(null);

  useEffect(() => {
    if (pet && checkins.length >= 7) {
      getWeeklySummary(pet, checkins.slice(0, 7))
        .then(setWeeklySummary)
        .catch(console.error);
    }
  }, [pet, checkins]);

  if (!pet) return null;

  const filteredCheckins = (() => {
    const days = timeRange === '7' ? 7 : timeRange === '30' ? 30 : Infinity;
    return checkins.slice(0, days);
  })();

  const chartData = [...filteredCheckins]
    .reverse()
    .map(c => ({
      date: new Date(c.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: c.computed_score,
      type: c.day_type,
    }));

  const goodDaysCount = checkins.filter(c => c.day_type === 'good').length;
  const checkInStreak = (() => {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < checkins.length; i++) {
      const expected = new Date(today);
      expected.setDate(expected.getDate() - i);
      const dateStr = expected.toISOString().split('T')[0];
      if (checkins.find(ch => ch.date === dateStr)) streak++;
      else break;
    }
    return streak;
  })();

  // Best time of day from joy moments (simplified)
  const hasMorningJoy = checkins.some(c => c.had_joy_moment && c.notes?.toLowerCase().includes('morning'));
  const bestTime = hasMorningJoy ? 'Mornings' : 'Evenings';

  // Most frequent challenge
  const painCounts: Record<string, number> = {};
  checkins.forEach(c => c.pain_signals.forEach(p => {
    if (p !== 'None of these') painCounts[p] = (painCounts[p] || 0) + 1;
  }));
  const biggestChallenge = checkins.filter(c => c.appetite_score <= 1).length > 3 ? 'Appetite' :
    Object.entries(painCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Varies';

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) => {
    if (active && payload && payload.length) {
      const score = payload[0].value;
      return (
        <div style={{
          background: 'white', boxShadow: 'var(--shadow-md)',
          borderRadius: 'var(--radius-md)', padding: '10px 14px',
          fontFamily: 'var(--font-body)', border: '1px solid var(--color-border)',
        }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{label}</p>
          <p style={{ fontSize: '0.9375rem', fontWeight: '600', color: score >= 7 ? 'var(--color-good)' : score >= 4.5 ? 'var(--color-accent)' : 'var(--color-hard)' }}>
            {score}/10 {score >= 7 ? '✓' : ''}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh', paddingBottom: '80px' }}>
      <div style={{ padding: '24px 16px 16px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.875rem', color: 'var(--color-text-primary)', marginBottom: '4px' }}>
          {pet.name}'s Journey
        </h1>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
          Tracking since {new Date(pet.diagnosis_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </div>

      {/* Empty state */}
      {checkins.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 24px' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>🌅</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
            Your first check-in starts the journey.
          </h2>
          <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-text-secondary)', marginBottom: '24px', lineHeight: '1.6' }}>
            Complete today's check-in and we'll start building {pet.name}'s picture.
          </p>
          <a
            href="/checkin"
            style={{
              display: 'inline-block', background: 'var(--color-accent)', color: 'white',
              padding: '12px 24px', borderRadius: 'var(--radius-full)',
              fontFamily: 'var(--font-body)', fontWeight: '500', textDecoration: 'none',
            }}
          >
            Do today's check-in →
          </a>
        </div>
      )}

      {checkins.length > 0 && (
        <div style={{ padding: '0 16px' }}>
          {/* Chart */}
          <div style={{ background: 'white', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: '16px' }}>
            {/* Time filters */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
              {(['7', '30', 'all'] as TimeRange[]).map(r => (
                <button
                  key={r}
                  onClick={() => setTimeRange(r)}
                  style={{
                    padding: '6px 14px', borderRadius: 'var(--radius-full)',
                    border: 'none', cursor: 'pointer',
                    background: timeRange === r ? 'var(--color-accent)' : 'white',
                    color: timeRange === r ? 'white' : 'var(--color-text-secondary)',
                    fontFamily: 'var(--font-body)', fontSize: '0.875rem',
                    boxShadow: timeRange === r ? 'none' : 'inset 0 0 0 1.5px var(--color-border)',
                    transition: 'all 200ms',
                  }}
                >
                  {r === 'all' ? 'All time' : `${r} days`}
                </button>
              ))}
            </div>

            <div style={{ height: '180px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                  <defs>
                    <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C17F5A" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#C17F5A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceLine y={7} stroke="var(--color-good)" strokeDasharray="4 4" strokeWidth={1} />
                  <Area
                    type="monotone" dataKey="score"
                    stroke="var(--color-accent)" strokeWidth={2}
                    fill="url(#scoreGradient)"
                    dot={{ fill: 'var(--color-accent)', r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Trend Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
            {[
              { label: 'Good Days', value: goodDaysCount, sub: `out of ${checkins.length} days tracked`, color: 'var(--color-good)' },
              { label: 'Best Time of Day', value: bestTime, sub: 'for joy moments', color: 'var(--color-accent)' },
              { label: 'Biggest Challenge', value: biggestChallenge, sub: 'recurring pattern', color: 'var(--color-hard)' },
              { label: 'Check-in Streak', value: `${checkInStreak}`, sub: 'days in a row 🔥', color: 'var(--color-accent)' },
            ].map(card => (
              <div
                key={card.label}
                style={{
                  background: 'white', boxShadow: 'var(--shadow-sm)',
                  borderRadius: 'var(--radius-lg)', padding: '16px',
                }}
              >
                <p style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
                  {card.label}
                </p>
                <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: card.color, marginBottom: '2px' }}>
                  {card.value}
                </p>
                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)' }}>
                  {card.sub}
                </p>
              </div>
            ))}
          </div>

          {/* Individual metrics */}
          <div style={{ marginBottom: '16px' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--color-text-primary)', marginBottom: '12px' }}>
              Metric Trends
            </h2>
            {[
              { label: 'Appetite', data: checkins.slice(0, 7).map(c => c.appetite_score / 4 * 10) },
              { label: 'Joy Moments', data: checkins.slice(0, 7).map(c => c.had_joy_moment ? 10 : 0) },
              { label: 'Mobility', data: checkins.slice(0, 7).map(c => ({ well: 10, slower: 5, struggling: 0 })[c.mobility_score]) },
            ].map(metric => {
              const avg = metric.data.reduce((a, b) => a + b, 0) / (metric.data.length || 1);
              const trend = avg >= 7 ? 'var(--color-good)' : avg >= 4 ? 'var(--color-accent)' : 'var(--color-hard)';
              return (
                <div
                  key={metric.label}
                  style={{
                    background: 'white', border: '1.5px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)', padding: '14px 16px',
                    marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.9375rem', color: 'var(--color-text-primary)' }}>{metric.label}</span>
                  <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end' }}>
                    {metric.data.map((val, i) => (
                      <div
                        key={i}
                        style={{
                          width: '6px', borderRadius: '2px 2px 0 0',
                          height: `${Math.max(4, (val / 10) * 40)}px`,
                          background: trend, opacity: 0.6 + (i / metric.data.length) * 0.4,
                        }}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Weekly Summary */}
          <div style={{
            background: 'linear-gradient(135deg, #F5EDE0, #FAF0E8)',
            border: '1.5px solid var(--color-accent-light)',
            borderRadius: 'var(--radius-xl)', padding: '24px', marginBottom: '16px',
          }}>
            <p style={{ fontSize: '0.7rem', color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: '600', fontFamily: 'var(--font-body)', marginBottom: '4px' }}>
              Weekly Summary
            </p>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)', marginBottom: '16px' }}>
              Last 7 days
            </p>
            {weeklySummary ? (
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-text-secondary)', lineHeight: '1.7' }}>
                {weeklySummary.weekly_summary}
              </p>
            ) : (
              <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                {checkins.length >= 7 ? `Generating ${pet.name}'s weekly summary...` : `Complete at least 7 check-ins to see ${pet.name}'s weekly summary.`}
              </p>
            )}
          </div>
        </div>
      )}

      <BottomNav hasCheckinDue={hasCheckinDue} />
    </div>
  );
}
