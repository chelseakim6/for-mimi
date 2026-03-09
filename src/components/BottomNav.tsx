import { useNavigate, useLocation } from 'react-router-dom';
import { Home, CheckSquare, TrendingUp, Stethoscope, BookOpen } from 'lucide-react';

interface BottomNavProps {
  hasCheckinDue?: boolean;
}

const tabs = [
  { path: '/home', icon: Home, label: 'Home' },
  { path: '/checkin', icon: CheckSquare, label: 'Check-in' },
  { path: '/insights', icon: TrendingUp, label: 'Insights' },
  { path: '/vet-prep', icon: Stethoscope, label: 'Vet Prep' },
  { path: '/memory-book', icon: BookOpen, label: 'Memories' },
];

export function BottomNav({ hasCheckinDue = false }: BottomNavProps) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50"
      style={{
        background: 'white',
        borderTop: '1px solid var(--color-border)',
        maxWidth: '480px',
        margin: '0 auto',
      }}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="flex items-center" style={{ height: '64px', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location.pathname === tab.path;
          const isCheckin = tab.path === '/checkin';

          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className="flex-1 flex flex-col items-center justify-center relative"
              style={{
                height: '100%',
                minWidth: '44px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: isActive ? 'var(--color-accent)' : 'var(--color-text-muted)',
                gap: '3px',
                padding: '8px 0',
              }}
              aria-label={tab.label}
              aria-current={isActive ? 'page' : undefined}
            >
              {/* Active indicator */}
              {isActive && (
                <div
                  style={{
                    position: 'absolute',
                    top: '8px',
                    width: '3px',
                    height: '3px',
                    borderRadius: '9999px',
                    background: 'var(--color-accent)',
                  }}
                />
              )}

              {/* Icon with badge */}
              <div style={{ position: 'relative', marginTop: isActive ? '6px' : '0' }}>
                <Icon size={22} />
                {isCheckin && hasCheckinDue && !isActive && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '-2px',
                      right: '-4px',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: 'var(--color-hard)',
                      border: '1.5px solid white',
                    }}
                    aria-label="Check-in due"
                  />
                )}
              </div>

              {/* Label */}
              <span style={{ fontSize: '0.65rem', fontFamily: 'var(--font-body)', fontWeight: isActive ? '600' : '400' }}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
