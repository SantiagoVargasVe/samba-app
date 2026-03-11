'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '../store/useAppStore';
import { useAuth } from '../hooks/useAuth';

export default function RootPage() {
  const router = useRouter();
  const { isLoading, isAuthenticated, hasCompletedOnboarding } = useAppStore();

  // Initialize auth listener
  useAuth();

  useEffect(() => {
    if (isLoading) return;

    if (isAuthenticated && hasCompletedOnboarding) {
      router.replace('/home');
    } else if (isAuthenticated && !hasCompletedOnboarding) {
      router.replace('/onboarding');
    } else {
      router.replace('/auth');
    }
  }, [isLoading, isAuthenticated, hasCompletedOnboarding, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA]">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E85D26] border-t-transparent" />
        <p className="text-sm text-gray-500">Loading...</p>
      </div>
    </div>
  );
}
