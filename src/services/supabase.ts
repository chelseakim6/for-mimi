import { createClient } from '@supabase/supabase-js';
import type { Pet, Checkin, Appointment, Memory } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Auth
export const signUp = async (email: string, password: string) => {
  return supabase.auth.signUp({ email, password });
};

export const signIn = async (email: string, password: string) => {
  return supabase.auth.signInWithPassword({ email, password });
};

export const signOut = async () => {
  return supabase.auth.signOut();
};

export const getUser = async () => {
  return supabase.auth.getUser();
};

// Pets
export const createPet = async (pet: Omit<Pet, 'id' | 'created_at'>) => {
  const { data, error } = await supabase.from('pets').insert(pet).select().single();
  return { data, error };
};

export const getPet = async (userId: string) => {
  const { data, error } = await supabase
    .from('pets')
    .select('*')
    .eq('user_id', userId)
    .single();
  return { data, error };
};

export const updatePet = async (id: string, updates: Partial<Pet>) => {
  const { data, error } = await supabase
    .from('pets')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
};

// Check-ins
export const createCheckin = async (checkin: Omit<Checkin, 'id' | 'created_at'>) => {
  const { data, error } = await supabase.from('checkins').insert(checkin).select().single();
  return { data, error };
};

export const getCheckins = async (petId: string, limit = 30) => {
  const { data, error } = await supabase
    .from('checkins')
    .select('*')
    .eq('pet_id', petId)
    .order('date', { ascending: false })
    .limit(limit);
  return { data, error };
};

export const getTodayCheckin = async (petId: string) => {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase
    .from('checkins')
    .select('*')
    .eq('pet_id', petId)
    .eq('date', today)
    .single();
  return { data, error };
};

// Appointments
export const createAppointment = async (apt: Omit<Appointment, 'id' | 'created_at'>) => {
  const { data, error } = await supabase.from('appointments').insert(apt).select().single();
  return { data, error };
};

export const getAppointments = async (petId: string) => {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .eq('pet_id', petId)
    .order('appointment_date', { ascending: true });
  return { data, error };
};

// Memories
export const createMemory = async (memory: Omit<Memory, 'id' | 'created_at'>) => {
  const { data, error } = await supabase.from('memories').insert(memory).select().single();
  return { data, error };
};

export const getMemories = async (petId: string) => {
  const { data, error } = await supabase
    .from('memories')
    .select('*')
    .eq('pet_id', petId)
    .order('entry_date', { ascending: false });
  return { data, error };
};
