import { useState, useEffect, useCallback } from 'react';
import type { Pet, Checkin } from '../types';

// Local storage keys
const STORAGE_KEYS = {
  PET: 'gooddays_pet',
  CHECKINS: 'gooddays_checkins',
  ONBOARDED: 'gooddays_onboarded',
};

export function useApp() {
  const [pet, setPet] = useState<Pet | null>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.PET);
    return stored ? JSON.parse(stored) : null;
  });

  const [checkins, setCheckins] = useState<Checkin[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.CHECKINS);
    return stored ? JSON.parse(stored) : [];
  });

  const [isOnboarded, setIsOnboarded] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEYS.ONBOARDED) === 'true';
  });

  const savePet = useCallback((newPet: Pet) => {
    setPet(newPet);
    localStorage.setItem(STORAGE_KEYS.PET, JSON.stringify(newPet));
  }, []);

  const saveCheckin = useCallback((checkin: Checkin) => {
    setCheckins(prev => {
      // Replace if same date exists
      const filtered = prev.filter(c => c.date !== checkin.date);
      const updated = [checkin, ...filtered].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      localStorage.setItem(STORAGE_KEYS.CHECKINS, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const completeOnboarding = useCallback(() => {
    setIsOnboarded(true);
    localStorage.setItem(STORAGE_KEYS.ONBOARDED, 'true');
  }, []);

  const getTodayCheckin = useCallback((): Checkin | null => {
    const today = new Date().toISOString().split('T')[0];
    return checkins.find(c => c.date === today) || null;
  }, [checkins]);

  const getRecentCheckins = useCallback((days = 7): Checkin[] => {
    return checkins.slice(0, days);
  }, [checkins]);

  // Compute score from check-in data
  const computeScore = useCallback((data: Partial<Checkin>): number => {
    let score = 0;
    let factors = 0;

    // Appetite (0-4 -> 0-2.5)
    if (data.appetite_score !== undefined) {
      score += (data.appetite_score / 4) * 2.5;
      factors++;
    }

    // Water (normal=2, less=1.5, barely=0.5, none=0)
    if (data.water_intake) {
      const waterScores: Record<string, number> = { normal: 2, less: 1.5, barely: 0.5, none: 0 };
      score += waterScores[data.water_intake] || 0;
      factors++;
    }

    // Pain signals (none=2, some=1, many=0)
    if (data.pain_signals !== undefined) {
      const painCount = data.pain_signals.filter(p => p !== 'None of these').length;
      score += painCount === 0 ? 2 : painCount <= 2 ? 1 : 0;
      factors++;
    }

    // Mobility
    if (data.mobility_score) {
      const mobilityScores: Record<string, number> = { well: 1.5, slower: 0.75, struggling: 0 };
      score += mobilityScores[data.mobility_score] || 0;
      factors++;
    }

    // Joy moment
    if (data.had_joy_moment !== undefined) {
      score += data.had_joy_moment ? 1 : 0;
      factors++;
    }

    // Paw rating
    if (data.overall_paw_rating !== undefined) {
      score += (data.overall_paw_rating / 5) * 1;
      factors++;
    }

    const rawScore = factors > 0 ? (score / factors) * 10 : 5;
    return Math.min(10, Math.max(0, Math.round(rawScore * 10) / 10));
  }, []);

  const getDayType = (score: number): 'good' | 'mixed' | 'difficult' => {
    if (score >= 7) return 'good';
    if (score >= 4.5) return 'mixed';
    return 'difficult';
  };

  return {
    pet,
    checkins,
    isOnboarded,
    savePet,
    saveCheckin,
    completeOnboarding,
    getTodayCheckin,
    getRecentCheckins,
    computeScore,
    getDayType,
  };
}

export type AppHook = ReturnType<typeof useApp>;
