'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Map, BarChart3, Layers, User } from 'lucide-react';
import { COLORS } from '../constants/theme';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/roadmap', label: 'Roadmap', icon: Map },
  { href: '/insights', label: 'Insights', icon: BarChart3 },
  { href: '/flashcards', label: 'Flashcards', icon: Layers },
  { href: '/profile', label: 'Profile', icon: User },
];

export default function Nav() {
  const pathname = usePathname();

  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + '/');

  return (
    <>
      {/* ---------- Desktop sidebar (md+) ---------- */}
      <aside
        className="hidden md:flex fixed top-0 left-0 h-screen w-56 flex-col border-r z-40"
        style={{
          backgroundColor: COLORS.surface,
          borderColor: COLORS.border,
        }}
      >
        {/* Brand */}
        <div className="px-5 py-6">
          <span
            className="text-lg font-bold tracking-tight"
            style={{ color: COLORS.primary }}
          >
            Speaking Samba
          </span>
        </div>

        <nav className="flex-1 flex flex-col gap-1 px-3">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                  active ? 'font-semibold' : 'hover:bg-black/5'
                }`}
                style={{
                  color: active ? COLORS.primary : COLORS.textSecondary,
                  backgroundColor: active ? COLORS.primary + '12' : undefined,
                }}
              >
                <Icon size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-5 py-4">
          <span className="text-[11px]" style={{ color: COLORS.textTertiary }}>
            Brazilian Portuguese
          </span>
        </div>
      </aside>

      {/* ---------- Mobile bottom tab bar ---------- */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-50 flex items-center justify-around border-t"
        style={{
          backgroundColor: COLORS.surface,
          borderColor: COLORS.border,
        }}
      >
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-0.5 py-2 px-3 transition-colors duration-150"
              style={{ color: active ? COLORS.primary : COLORS.textTertiary }}
            >
              <Icon size={22} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
