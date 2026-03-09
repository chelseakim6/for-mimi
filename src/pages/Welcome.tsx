import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PawIcon } from '../components/PawIcon';

export function Welcome() {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(ellipse at 30% 20%, #E8C4A8 0%, #FAF7F2 50%, #F2EDE6 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          maxWidth: '320px',
          width: '100%',
        }}
      >
        {/* Logo */}
        <div
          className={`initially-hidden ${visible ? 'animate-fade-in-up delay-0' : ''}`}
          style={{ marginBottom: '16px' }}
        >
          <PawIcon size={32} color="var(--color-accent)" />
        </div>

        {/* App name */}
        <h1
          className={`initially-hidden ${visible ? 'animate-fade-in-up delay-100' : ''}`}
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2.25rem',
            fontWeight: '500',
            color: 'var(--color-text-primary)',
            letterSpacing: '-0.5px',
            marginBottom: '12px',
          }}
        >
          Good Days
        </h1>

        {/* Tagline */}
        <p
          className={`initially-hidden ${visible ? 'animate-fade-in-up delay-200' : ''}`}
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '1.125rem',
            color: 'var(--color-text-secondary)',
            fontStyle: 'italic',
            lineHeight: '1.6',
            marginBottom: '32px',
          }}
        >
          Every day counts. We help you make the most of them.
        </p>

        {/* Separator */}
        <div
          className={`initially-hidden ${visible ? 'animate-fade-in-up delay-300' : ''}`}
          style={{
            width: '48px',
            height: '1px',
            background: 'var(--color-border)',
            marginBottom: '32px',
          }}
        />

        {/* CTA Button */}
        <button
          className={`initially-hidden ${visible ? 'animate-fade-in-up delay-400' : ''}`}
          onClick={() => navigate('/onboarding')}
          style={{
            width: '100%',
            height: '52px',
            background: 'var(--color-accent)',
            color: 'white',
            border: 'none',
            borderRadius: 'var(--radius-full)',
            fontFamily: 'var(--font-body)',
            fontSize: '1rem',
            fontWeight: '500',
            cursor: 'pointer',
            transition: 'all 200ms ease',
            marginBottom: '16px',
          }}
          onMouseEnter={e => {
            (e.target as HTMLButtonElement).style.background = 'var(--color-primary-dark)';
          }}
          onMouseLeave={e => {
            (e.target as HTMLButtonElement).style.background = 'var(--color-accent)';
          }}
        >
          Begin
        </button>

        {/* Sign in link */}
        <p
          className={`initially-hidden ${visible ? 'animate-fade-in-up delay-400' : ''}`}
          style={{
            fontSize: '0.875rem',
            color: 'var(--color-text-muted)',
            fontFamily: 'var(--font-body)',
          }}
        >
          Already have an account?{' '}
          <button
            onClick={() => navigate('/onboarding')}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-accent)',
              cursor: 'pointer',
              fontSize: 'inherit',
              fontFamily: 'inherit',
              textDecoration: 'underline',
            }}
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}
