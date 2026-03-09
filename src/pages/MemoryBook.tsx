import { useState } from 'react';
import { ChevronLeft, Plus, Camera, PenLine, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BottomNav } from '../components/BottomNav';
import type { AppHook } from '../hooks/useApp';
import type { Memory } from '../types';

interface MemoryBookProps {
  app: AppHook;
}

export function MemoryBook({ app }: MemoryBookProps) {
  const navigate = useNavigate();
  const { pet, checkins, getTodayCheckin } = app;
  const todayCheckin = getTodayCheckin();
  const hasCheckinDue = !todayCheckin;

  const [showAddSheet, setShowAddSheet] = useState(false);
  const [newMemory, setNewMemory] = useState({ title: '', body: '', type: 'manual' as Memory['entry_type'] });
  const [localMemories, setLocalMemories] = useState<Memory[]>([]);

  // Auto-generate memories from check-ins with joy moments
  const autoMemories: Memory[] = checkins
    .filter(c => c.had_joy_moment && c.joy_moment_text)
    .map(c => ({
      id: `auto_${c.id}`,
      pet_id: c.pet_id,
      entry_date: c.date,
      title: c.joy_moment_text!.length > 50 ? c.joy_moment_text!.substring(0, 50) + '...' : c.joy_moment_text!,
      body: c.joy_moment_text,
      entry_type: 'auto_joy' as const,
      checkin_id: c.id,
      created_at: c.created_at,
    }));

  const allMemories = [...localMemories, ...autoMemories].sort(
    (a, b) => new Date(b.entry_date).getTime() - new Date(a.entry_date).getTime()
  );

  const handleAddMemory = () => {
    if (!pet || !newMemory.title.trim()) return;
    const memory: Memory = {
      id: `memory_${Date.now()}`,
      pet_id: pet.id,
      entry_date: new Date().toISOString().split('T')[0],
      title: newMemory.title,
      body: newMemory.body,
      entry_type: newMemory.type,
      created_at: new Date().toISOString(),
    };
    setLocalMemories(prev => [memory, ...prev]);
    setNewMemory({ title: '', body: '', type: 'manual' });
    setShowAddSheet(false);
  };

  if (!pet) return null;

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh', paddingBottom: '80px' }}>
      {/* Header */}
      <div style={{ padding: '24px 16px 16px' }}>
        <button
          onClick={() => navigate('/home')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'var(--font-body)', fontSize: '0.875rem', marginBottom: '12px' }}
        >
          <ChevronLeft size={16} /> Home
        </button>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.875rem', fontStyle: 'italic', color: 'var(--color-text-primary)', marginBottom: '4px' }}>
          {pet.name}'s Story
        </h1>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-text-muted)' }}>
          Your memories, all in one place.
        </p>
      </div>

      {/* Empty state */}
      {allMemories.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px 24px' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>📖</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
            This is where {pet.name}'s story lives.
          </h2>
          <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-text-secondary)', lineHeight: '1.6', marginBottom: '24px' }}>
            Joy moments from your check-ins will appear here automatically.
          </p>
          <button
            onClick={() => setShowAddSheet(true)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: 'var(--color-accent)', color: 'white',
              padding: '12px 24px', borderRadius: 'var(--radius-full)',
              border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font-body)', fontWeight: '500',
            }}
          >
            <Plus size={16} /> Add your first memory
          </button>
        </div>
      )}

      {/* Timeline */}
      {allMemories.length > 0 && (
        <div style={{ padding: '0 16px', position: 'relative' }}>
          {/* Timeline line */}
          <div style={{
            position: 'absolute', left: '28px', top: 0, bottom: 0,
            width: '1px', background: 'var(--color-border)', zIndex: 0,
          }} />

          {allMemories.map(memory => {
            const isGoodEntry = memory.entry_type === 'auto_joy';
            const dotColor = isGoodEntry ? 'var(--color-accent)' : 'var(--color-hard-light)';

            return (
              <div
                key={memory.id}
                style={{
                  position: 'relative', marginBottom: '16px',
                  display: 'flex', alignItems: 'flex-start', gap: '12px',
                  zIndex: 1,
                }}
              >
                {/* Timeline dot */}
                <div style={{
                  width: '10px', height: '10px', borderRadius: '50%',
                  background: dotColor, border: '2px solid white',
                  flexShrink: 0, marginTop: '20px',
                  boxShadow: '0 0 0 2px var(--color-border)',
                }} />

                {/* Card */}
                <div style={{
                  flex: 1,
                  background: 'white', border: '1.5px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)', padding: '16px 20px',
                  boxShadow: 'var(--shadow-sm)',
                }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
                    {new Date(memory.entry_date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--color-text-primary)', marginBottom: '6px', lineHeight: '1.4' }}>
                        {memory.title}
                      </p>
                      {memory.body && memory.body !== memory.title && (
                        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
                          {memory.body}
                        </p>
                      )}
                    </div>
                    {isGoodEntry && (
                      <span style={{
                        background: 'var(--color-good-light)', color: 'var(--color-good)',
                        borderRadius: 'var(--radius-full)', padding: '2px 8px',
                        fontSize: '0.7rem', fontWeight: '600', fontFamily: 'var(--font-body)',
                        flexShrink: 0, marginTop: '2px',
                      }}>
                        Joy ✨
                      </span>
                    )}
                    {memory.entry_type === 'milestone' && (
                      <span style={{
                        background: 'var(--color-accent-light)', color: 'var(--color-accent)',
                        borderRadius: 'var(--radius-full)', padding: '2px 8px',
                        fontSize: '0.7rem', fontWeight: '600', fontFamily: 'var(--font-body)',
                        flexShrink: 0, marginTop: '2px',
                      }}>
                        Milestone ⭐
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Export bar (shows when 5+ entries) */}
      {allMemories.length >= 5 && (
        <div style={{
          position: 'fixed', bottom: '64px', left: 0, right: 0,
          background: 'white', borderTop: '1px solid var(--color-border)',
          padding: '12px 24px', maxWidth: '480px', margin: '0 auto',
        }}>
          <button
            style={{
              width: '100%', height: '44px',
              background: 'var(--color-accent)', color: 'white',
              border: 'none', borderRadius: 'var(--radius-full)',
              fontFamily: 'var(--font-body)', fontSize: '0.9375rem', fontWeight: '500',
              cursor: 'pointer',
            }}
          >
            Export Memory Book
          </button>
          <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)', marginTop: '6px' }}>
            A beautiful PDF of {pet.name}'s journey.
          </p>
        </div>
      )}

      {/* FAB */}
      <button
        onClick={() => setShowAddSheet(true)}
        style={{
          position: 'fixed', bottom: '80px', right: '16px',
          width: '56px', height: '56px', borderRadius: '50%',
          background: 'var(--color-accent)', color: 'white',
          border: 'none', cursor: 'pointer', boxShadow: 'var(--shadow-lg)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 40, transition: 'transform 200ms, box-shadow 200ms',
        }}
        onMouseEnter={e => (e.target as HTMLElement).style.transform = 'translateY(-2px)'}
        onMouseLeave={e => (e.target as HTMLElement).style.transform = 'translateY(0)'}
        aria-label="Add memory"
      >
        <Plus size={24} />
      </button>

      {/* Add Memory Sheet */}
      {showAddSheet && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 50,
            background: 'rgba(0,0,0,0.4)',
            display: 'flex', alignItems: 'flex-end',
          }}
          onClick={e => e.target === e.currentTarget && setShowAddSheet(false)}
        >
          <div
            className="animate-slide-up"
            style={{
              width: '100%', maxWidth: '480px', margin: '0 auto',
              background: 'white', borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0',
              padding: '24px',
            }}
          >
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--color-text-primary)', marginBottom: '16px' }}>
              Add a memory
            </h2>

            {/* Type selection */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              {[
                { type: 'manual' as const, icon: <PenLine size={16} />, label: 'Write a memory' },
                { type: 'milestone' as const, icon: <Star size={16} />, label: 'Milestone' },
                { type: 'auto_joy' as const, icon: <Camera size={16} />, label: 'Add photo' },
              ].map(opt => (
                <button
                  key={opt.type}
                  onClick={() => setNewMemory(prev => ({ ...prev, type: opt.type }))}
                  style={{
                    flex: 1, padding: '10px 8px',
                    border: `1.5px solid ${newMemory.type === opt.type ? 'var(--color-accent)' : 'var(--color-border)'}`,
                    borderRadius: 'var(--radius-md)',
                    background: newMemory.type === opt.type ? 'var(--color-accent-light)' : 'white',
                    cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                    color: newMemory.type === opt.type ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                    fontSize: '0.75rem', fontFamily: 'var(--font-body)', transition: 'all 200ms',
                  }}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
            </div>

            <input
              value={newMemory.title}
              onChange={e => setNewMemory(prev => ({ ...prev, title: e.target.value }))}
              placeholder={newMemory.type === 'milestone' ? 'e.g. Last walk at the park' : 'What do you want to remember?'}
              style={{
                width: '100%', height: '52px',
                border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)',
                padding: '0 16px', fontFamily: 'var(--font-body)', fontSize: '1rem',
                color: 'var(--color-text-primary)', outline: 'none', marginBottom: '12px',
                background: 'white',
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--color-accent)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--color-border)'; }}
            />

            <textarea
              value={newMemory.body}
              onChange={e => setNewMemory(prev => ({ ...prev, body: e.target.value }))}
              placeholder="Tell the story... (optional)"
              rows={3}
              style={{
                width: '100%', border: '1.5px solid var(--color-border)',
                borderRadius: 'var(--radius-md)', padding: '12px 16px',
                fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-text-primary)',
                resize: 'none', outline: 'none', marginBottom: '16px', background: 'white',
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--color-accent)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--color-border)'; }}
            />

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setShowAddSheet(false)}
                style={{
                  flex: 1, height: '48px',
                  border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-full)',
                  background: 'transparent', cursor: 'pointer',
                  fontFamily: 'var(--font-body)', color: 'var(--color-text-secondary)', fontSize: '1rem',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleAddMemory}
                disabled={!newMemory.title.trim()}
                style={{
                  flex: 2, height: '48px',
                  background: newMemory.title.trim() ? 'var(--color-accent)' : 'var(--color-border)',
                  color: 'white', border: 'none', borderRadius: 'var(--radius-full)',
                  cursor: newMemory.title.trim() ? 'pointer' : 'not-allowed',
                  fontFamily: 'var(--font-body)', fontWeight: '500', fontSize: '1rem',
                  transition: 'background 200ms',
                }}
              >
                Save memory
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav hasCheckinDue={hasCheckinDue} />
    </div>
  );
}
