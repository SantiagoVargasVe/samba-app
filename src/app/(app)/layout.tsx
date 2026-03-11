'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '../../store/useAppStore';
import { useAuth } from '../../hooks/useAuth';
import Nav from '../../components/Nav';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  useAuth();
  const router = useRouter();
  const { isAuthenticated, isLoading, hasCompletedOnboarding } = useAppStore();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace('/auth');
    } else if (!hasCompletedOnboarding) {
      router.replace('/onboarding');
    }
  }, [isAuthenticated, isLoading, hasCompletedOnboarding, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
        <div className="w-8 h-8 border-4 border-[#E85D26] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated || !hasCompletedOnboarding) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-[#FAFAFA]">
      <Nav />
      {/* Main content area: offset for sidebar on desktop, bottom bar on mobile */}
      <main className="flex-1 md:ml-56 pb-20 md:pb-0">
        {children}
      </main>
    </div>
  );
}
