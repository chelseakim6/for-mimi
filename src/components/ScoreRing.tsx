interface ScoreRingProps {
  score: number;
  maxScore?: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
}

export function ScoreRing({ score, maxScore = 10, size = 120, strokeWidth = 2, showLabel = true }: ScoreRingProps) {
  const radius = (size - strokeWidth * 2) / 2 - 4;
  const circumference = radius * 2 * Math.PI;
  const percentage = score / maxScore;
  const strokeDashoffset = circumference - percentage * circumference;

  const getColor = () => {
    if (percentage >= 0.7) return 'var(--color-good)';
    if (percentage >= 0.45) return 'var(--color-accent)';
    return 'var(--color-hard)';
  };

  const getDayLabel = () => {
    if (percentage >= 0.7) return 'Good Day';
    if (percentage >= 0.45) return 'Mixed Day';
    return 'Difficult Day';
  };

  const getBadgeStyle = () => {
    if (percentage >= 0.7) return { bg: 'var(--color-good-light)', text: 'var(--color-good)' };
    if (percentage >= 0.45) return { bg: 'var(--color-accent-light)', text: 'var(--color-accent)' };
    return { bg: 'var(--color-hard-light)', text: 'var(--color-hard)' };
  };

  const badge = getBadgeStyle();

  return (
    <div className="flex flex-col items-center gap-2">
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth={strokeWidth}
          />
          {/* Progress */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={getColor()}
            strokeWidth={strokeWidth + 2}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 800ms ease' }}
          />
        </svg>

        {/* Center content */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: size > 100 ? '2.25rem' : '1.5rem',
              fontWeight: '500',
              color: 'var(--color-text-primary)',
              lineHeight: 1,
            }}
          >
            {score.toFixed(score % 1 === 0 ? 0 : 1)}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)' }}>
            /{maxScore}
          </span>
        </div>
      </div>

      {showLabel && (
        <span
          style={{
            background: badge.bg,
            color: badge.text,
            borderRadius: 'var(--radius-full)',
            padding: '3px 12px',
            fontSize: '0.7rem',
            fontWeight: '600',
            fontFamily: 'var(--font-body)',
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
          }}
        >
          {getDayLabel()}
        </span>
      )}
    </div>
  );
}
