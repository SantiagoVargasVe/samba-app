'use client';

import { useEffect, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import { supabase } from '../lib/supabase/client';
import { fetchUserProfile, fetchActiveRoadmap } from '../api/roadmap';

// Module-level flag to prevent multiple concurrent initializations
// across StrictMode double-renders and multiple component mounts.
let _initPromise: Promise<void> | null = null;

export function useAuth() {
  const store = useAppStore();
  const subscriptionRef = useRef<{ unsubscribe: () => void } | null>(null);

  useEffect(() => {
    // Only initialise once across all component instances
    if (!_initPromise) {
      _initPromise = initAuth();
    }

    // Subscribe to auth changes (only once)
    if (!subscriptionRef.current) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (_event, session) => {
          const s = useAppStore.getState();
          if (session?.user) {
            if (s.userId !== session.user.id) {
              s.setAuth(session.user.id);
              await loadUserData(session.user.id);
            }
          } else {
            s.setAuth(null);
            s.setHasCompletedOnboarding(false);
            s.setIsLoading(false);
          }
        }
      );
      subscriptionRef.current = subscription;
    }

    return () => {
      // Only unsubscribe if this component instance owns the subscription
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
        subscriptionRef.current = null;
      }
    };
  }, []);

  return {
    signOut,
    signInWithPassword,
    signUp,
    signInWithMagicLink,
  };
}

async function initAuth() {
  const { data: { session } } = await supabase.auth.getSession();
  const s = useAppStore.getState();
  if (session?.user) {
    s.setAuth(session.user.id);
    await loadUserData(session.user.id);
  } else {
    s.setAuth(null);
    s.setIsLoading(false);
  }
}

async function loadUserData(userId: string) {
  const s = useAppStore.getState();
  try {
    const profile = await fetchUserProfile(userId);
    if (profile) {
      s.setUserProfile(profile);
      const roadmap = await fetchActiveRoadmap(userId);
      if (roadmap) {
        s.setHasCompletedOnboarding(true);
      }
    }
  } catch (err) {
    console.warn('Failed to load user profile:', err);
  } finally {
    s.setIsLoading(false);
  }
}

async function signOut() {
  await supabase.auth.signOut();
  useAppStore.getState().reset();
  _initPromise = null; // Allow re-init after sign out
}

async function signInWithPassword(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

async function signUp(email: string, password: string) {
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
}

async function signInWithMagicLink(email: string) {
  const { error } = await supabase.auth.signInWithOtp({ email });
  if (error) throw error;
}
