import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Camera } from 'lucide-react';
import type { Pet } from '../types';
import type { AppHook } from '../hooks/useApp';

interface OnboardingProps {
  app: AppHook;
}

const CONDITIONS = [
  'Cancer (Lymphoma)', 'Cancer (Osteosarcoma)', 'Cancer (Hemangiosarcoma)',
  'Cancer (Prostate)', 'Cancer (Oral / Nasal)', 'Chronic Kidney Disease',
  'Congestive Heart Failure', 'Liver Failure', 'Diabetes (advanced)',
  'Neurological condition', 'Other',
];

const EMOTIONAL_STATES = [
  "I'm overwhelmed and don't know where to start",
  "I'm managing but have a lot of questions",
  "I'm at peace but want to make the most of our time",
  "I'm preparing for the end and need guidance",
];

const TREATMENT_TYPES = [
  'Chemotherapy', 'Radiation', 'Surgery', 'Palliative medication',
  'Alternative/holistic', 'Other',
];

const SPECIES_OPTIONS = [
  { value: 'dog', emoji: '🐕', label: 'Dog' },
  { value: 'cat', emoji: '🐈', label: 'Cat' },
  { value: 'rabbit', emoji: '🐇', label: 'Rabbit' },
  { value: 'bird', emoji: '🐦', label: 'Bird' },
  { value: 'other', emoji: '🐾', label: 'Other' },
];

export function Onboarding({ app }: OnboardingProps) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [conditionSearch, setConditionSearch] = useState('');
  const [showConditionDropdown, setShowConditionDropdown] = useState(false);

  const [form, setForm] = useState({
    name: '',
    species: 'dog' as Pet['species'],
    breed: '',
    age_years: '',
    age_months: '',
    photo_url: '',
    diagnosis: '',
    diagnosis_date: '',
    vet_name: '',
    in_treatment: false,
    treatment_types: [] as string[],
    emotional_state: '',
    notification_time: '19:00',
  });

  const updateForm = (key: string, value: unknown) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (step < 3) setStep(s => s + 1);
    else handleComplete();
  };

  const handleComplete = () => {
    const pet: Pet = {
      id: `pet_${Date.now()}`,
      user_id: 'local_user',
      name: form.name || 'My Pet',
      species: form.species,
      breed: form.breed,
      age_years: parseInt(form.age_years) || 0,
      age_months: parseInt(form.age_months) || 0,
      photo_url: form.photo_url,
      diagnosis: form.diagnosis || 'Unknown condition',
      diagnosis_date: form.diagnosis_date || new Date().toISOString().split('T')[0],
      vet_name: form.vet_name,
      in_treatment: form.in_treatment,
      treatment_types: form.treatment_types,
      emotional_state: form.emotional_state,
      notification_time: form.notification_time,
      created_at: new Date().toISOString(),
    };
    app.savePet(pet);
    app.completeOnboarding();
    navigate('/home');
  };

  const filteredConditions = CONDITIONS.filter(c =>
    c.toLowerCase().includes(conditionSearch.toLowerCase())
  );

  const inputStyle = {
    width: '100%',
    height: '52px',
    border: '1.5px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    padding: '0 16px',
    fontFamily: 'var(--font-body)',
    fontSize: '1rem',
    color: 'var(--color-text-primary)',
    background: 'white',
    outline: 'none',
    transition: 'border-color 200ms, box-shadow 200ms',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '0.875rem',
    fontWeight: '500',
    color: 'var(--color-text-secondary)',
    fontFamily: 'var(--font-body)',
    marginBottom: '8px',
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {step > 1 ? (
          <button
            onClick={() => setStep(s => s - 1)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'var(--font-body)', fontSize: '0.875rem' }}
          >
            <ChevronLeft size={16} /> Back
          </button>
        ) : <div />}

        {/* Progress dots */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {[1, 2, 3].map(i => (
            <div
              key={i}
              style={{
                width: '8px', height: '8px',
                borderRadius: '50%',
                background: i <= step ? 'var(--color-accent)' : 'var(--color-border)',
                transition: 'background 200ms',
              }}
            />
          ))}
        </div>

        {step < 3 ? (
          <button
            onClick={handleNext}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)', fontSize: '0.875rem' }}
          >
            Skip
          </button>
        ) : <div />}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 24px 100px' }}>
        {step === 1 && (
          <div className="animate-fade-in">
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.875rem', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
              Let's start with your companion.
            </h1>
            <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-text-secondary)', marginBottom: '32px', lineHeight: '1.6' }}>
              This helps us give you guidance that's specific to them.
            </p>

            {/* Pet name */}
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle} htmlFor="pet-name">Their name</label>
              <input
                id="pet-name"
                style={inputStyle}
                placeholder="Buddy"
                value={form.name}
                onChange={e => updateForm('name', e.target.value)}
                onFocus={e => { e.target.style.borderColor = 'var(--color-accent)'; e.target.style.boxShadow = '0 0 0 3px rgba(193,127,90,0.12)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--color-border)'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Species */}
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle}>Type</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
                {SPECIES_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => updateForm('species', opt.value)}
                    style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      height: '72px', border: `1.5px solid ${form.species === opt.value ? 'var(--color-accent)' : 'var(--color-border)'}`,
                      borderRadius: 'var(--radius-md)',
                      background: form.species === opt.value ? 'var(--color-accent-light)' : 'white',
                      cursor: 'pointer', gap: '4px', transition: 'all 200ms',
                      padding: '8px 4px',
                    }}
                    aria-pressed={form.species === opt.value}
                  >
                    <span style={{ fontSize: '22px' }}>{opt.emoji}</span>
                    <span style={{ fontSize: '0.65rem', fontFamily: 'var(--font-body)', color: 'var(--color-text-secondary)' }}>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Breed */}
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle} htmlFor="breed">Breed (optional)</label>
              <input
                id="breed"
                style={inputStyle}
                placeholder="e.g. Golden Retriever"
                value={form.breed}
                onChange={e => updateForm('breed', e.target.value)}
                onFocus={e => { e.target.style.borderColor = 'var(--color-accent)'; e.target.style.boxShadow = '0 0 0 3px rgba(193,127,90,0.12)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--color-border)'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Age */}
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle}>How old are they?</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <input
                    style={{ ...inputStyle }}
                    placeholder="Years"
                    type="number"
                    min="0"
                    value={form.age_years}
                    onChange={e => updateForm('age_years', e.target.value)}
                    onFocus={e => { e.target.style.borderColor = 'var(--color-accent)'; e.target.style.boxShadow = '0 0 0 3px rgba(193,127,90,0.12)'; }}
                    onBlur={e => { e.target.style.borderColor = 'var(--color-border)'; e.target.style.boxShadow = 'none'; }}
                    aria-label="Age in years"
                  />
                </div>
                <div>
                  <input
                    style={{ ...inputStyle }}
                    placeholder="Months"
                    type="number"
                    min="0"
                    max="11"
                    value={form.age_months}
                    onChange={e => updateForm('age_months', e.target.value)}
                    onFocus={e => { e.target.style.borderColor = 'var(--color-accent)'; e.target.style.boxShadow = '0 0 0 3px rgba(193,127,90,0.12)'; }}
                    onBlur={e => { e.target.style.borderColor = 'var(--color-border)'; e.target.style.boxShadow = 'none'; }}
                    aria-label="Age in months"
                  />
                </div>
              </div>
            </div>

            {/* Photo upload */}
            <div style={{ marginBottom: '24px' }}>
              <label style={labelStyle}>Add a photo of {form.name || 'them'}</label>
              <div
                style={{
                  border: '1.5px dashed var(--color-border)',
                  borderRadius: 'var(--radius-lg)',
                  height: '140px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  gap: '8px',
                  background: 'white',
                }}
                role="button"
                tabIndex={0}
                aria-label="Upload pet photo"
              >
                {form.photo_url ? (
                  <img
                    src={form.photo_url}
                    alt="Pet"
                    style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                ) : (
                  <>
                    <Camera size={24} color="var(--color-text-muted)" />
                    <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)' }}>
                      Tap to add a photo
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-in">
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.875rem', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
              What has {form.name || 'your companion'} been diagnosed with?
            </h1>
            <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-text-secondary)', marginBottom: '32px', lineHeight: '1.6' }}>
              We'll use this to give you guidance that's specific to their condition.
            </p>

            {/* Condition selector */}
            <div style={{ marginBottom: '20px', position: 'relative' }}>
              <label style={labelStyle} htmlFor="condition">Diagnosis</label>
              <input
                id="condition"
                style={inputStyle}
                placeholder="Search conditions..."
                value={conditionSearch || form.diagnosis}
                onChange={e => {
                  setConditionSearch(e.target.value);
                  setShowConditionDropdown(true);
                  if (!e.target.value) updateForm('diagnosis', '');
                }}
                onFocus={() => setShowConditionDropdown(true)}
                onBlur={() => setTimeout(() => setShowConditionDropdown(false), 200)}
              />
              {showConditionDropdown && filteredConditions.length > 0 && (
                <div style={{
                  position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100,
                  background: 'white', border: '1.5px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)',
                  maxHeight: '220px', overflowY: 'auto',
                }}>
                  {filteredConditions.map(c => (
                    <button
                      key={c}
                      onMouseDown={() => {
                        updateForm('diagnosis', c);
                        setConditionSearch(c);
                        setShowConditionDropdown(false);
                      }}
                      style={{
                        display: 'block', width: '100%', textAlign: 'left',
                        padding: '12px 16px', background: 'none', border: 'none',
                        cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '1rem',
                        color: 'var(--color-text-primary)', transition: 'background 150ms',
                        borderBottom: '1px solid var(--color-border)',
                      }}
                      onMouseEnter={e => (e.target as HTMLElement).style.background = 'var(--color-bg-secondary)'}
                      onMouseLeave={e => (e.target as HTMLElement).style.background = 'none'}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Diagnosis date */}
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle} htmlFor="diag-date">When did you receive the diagnosis?</label>
              <input
                id="diag-date"
                style={inputStyle}
                type="date"
                value={form.diagnosis_date}
                onChange={e => updateForm('diagnosis_date', e.target.value)}
                onFocus={e => { e.target.style.borderColor = 'var(--color-accent)'; e.target.style.boxShadow = '0 0 0 3px rgba(193,127,90,0.12)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--color-border)'; e.target.style.boxShadow = 'none'; }}
              />
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '6px', fontFamily: 'var(--font-body)' }}>
                This helps us understand where you are in the journey.
              </p>
            </div>

            {/* Vet name */}
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle} htmlFor="vet">Your vet's name (optional)</label>
              <input
                id="vet"
                style={inputStyle}
                placeholder="Dr. Martinez"
                value={form.vet_name}
                onChange={e => updateForm('vet_name', e.target.value)}
                onFocus={e => { e.target.style.borderColor = 'var(--color-accent)'; e.target.style.boxShadow = '0 0 0 3px rgba(193,127,90,0.12)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--color-border)'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Treatment toggle */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>
                  Are you currently pursuing treatment?
                </label>
                <button
                  role="switch"
                  aria-checked={form.in_treatment}
                  onClick={() => updateForm('in_treatment', !form.in_treatment)}
                  className={`toggle-track ${form.in_treatment ? 'active' : ''}`}
                >
                  <div className="toggle-thumb" />
                </button>
              </div>

              {form.in_treatment && (
                <div className="animate-fade-in" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {TREATMENT_TYPES.map(t => (
                    <label
                      key={t}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        padding: '8px 12px', border: '1.5px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)', cursor: 'pointer',
                        background: form.treatment_types.includes(t) ? 'var(--color-accent-light)' : 'white',
                        borderColor: form.treatment_types.includes(t) ? 'var(--color-accent)' : 'var(--color-border)',
                        fontSize: '0.875rem', fontFamily: 'var(--font-body)', transition: 'all 200ms',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={form.treatment_types.includes(t)}
                        onChange={() => {
                          const updated = form.treatment_types.includes(t)
                            ? form.treatment_types.filter(x => x !== t)
                            : [...form.treatment_types, t];
                          updateForm('treatment_types', updated);
                        }}
                        style={{ accentColor: 'var(--color-accent)' }}
                      />
                      {t}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-in">
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.875rem', fontStyle: 'italic', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
              How are you holding up?
            </h1>
            <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-text-secondary)', marginBottom: '32px', lineHeight: '1.6' }}>
              There's no right answer. We just want to understand where you are.
            </p>

            {/* Emotional state */}
            <div style={{ marginBottom: '28px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {EMOTIONAL_STATES.map(state => (
                  <button
                    key={state}
                    onClick={() => updateForm('emotional_state', state)}
                    aria-pressed={form.emotional_state === state}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '16px 20px', minHeight: '64px',
                      border: `1.5px solid ${form.emotional_state === state ? 'var(--color-accent)' : 'var(--color-border)'}`,
                      borderRadius: 'var(--radius-md)',
                      background: form.emotional_state === state ? 'var(--color-accent-light)' : 'white',
                      cursor: 'pointer', textAlign: 'left',
                      fontFamily: 'var(--font-body)', fontSize: '1rem',
                      color: 'var(--color-text-primary)',
                      transition: 'all 200ms',
                    }}
                  >
                    {state}
                    {form.emotional_state === state && (
                      <span style={{ color: 'var(--color-accent)', marginLeft: '12px', flexShrink: 0 }}>✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Notification time */}
            <div style={{ marginBottom: '24px' }}>
              <label style={labelStyle} htmlFor="notif-time">When should we check in with you each day?</label>
              <input
                id="notif-time"
                style={inputStyle}
                type="time"
                value={form.notification_time}
                onChange={e => updateForm('notification_time', e.target.value)}
                onFocus={e => { e.target.style.borderColor = 'var(--color-accent)'; e.target.style.boxShadow = '0 0 0 3px rgba(193,127,90,0.12)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--color-border)'; e.target.style.boxShadow = 'none'; }}
              />
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '6px', fontFamily: 'var(--font-body)' }}>
                We'll send a gentle reminder to do {form.name || 'your pet'}'s daily check-in.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* CTA */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, padding: '16px 24px', background: 'var(--color-bg)', borderTop: '1px solid var(--color-border)', maxWidth: '480px', margin: '0 auto' }}>
        <button
          onClick={handleNext}
          style={{
            width: '100%', height: '52px',
            background: 'var(--color-accent)', color: 'white',
            border: 'none', borderRadius: 'var(--radius-full)',
            fontFamily: 'var(--font-body)', fontSize: '1rem', fontWeight: '500',
            cursor: 'pointer', transition: 'all 200ms',
          }}
          onMouseEnter={e => (e.target as HTMLButtonElement).style.background = 'var(--color-primary-dark)'}
          onMouseLeave={e => (e.target as HTMLButtonElement).style.background = 'var(--color-accent)'}
        >
          {step < 3 ? 'Continue' : `Meet ${form.name ? `${form.name}'s` : 'Your'} Dashboard`}
        </button>
      </div>
    </div>
  );
}
