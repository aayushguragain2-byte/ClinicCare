import { useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, ChevronLeft } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export interface SidebarNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  badgeCount?: number;
  end?: boolean;
}

export interface SidebarNavGroup {
  label?: string;
  items: SidebarNavItem[];
}

interface DashboardLayoutProps {
  roleLabel: string;
  navItems?: SidebarNavItem[];
  navGroups?: SidebarNavGroup[];
  pageTitle?: string;
  primaryAction?: ReactNode;
  children?: ReactNode;
}

export function DashboardLayout({
  roleLabel,
  navItems,
  navGroups,
  pageTitle,
  primaryAction,
  children,
}: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const groups: SidebarNavGroup[] = navGroups?.length
    ? navGroups
    : [{ items: navItems || [] }];

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 h-16 flex items-center justify-between border-b border-slate-200 shrink-0">
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="font-[var(--font-display)] text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-[#1D4ED8] transition-colors"
        >
          ClinicCare
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden text-slate-500 hover:text-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 pt-5 pb-2">
        <p className="text-xs text-slate-500">{roleLabel}</p>
        <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">{user?.full_name}</p>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-5 overflow-y-auto" aria-label="Dashboard navigation">
        {groups.map((group, gIdx) => (
          <div key={group.label || `group-${gIdx}`} className="space-y-1">
            {group.label && (
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {group.label}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                    <span className="font-mono text-xs tabular-nums text-amber-700 font-semibold shrink-0">
                      {item.badgeCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-200 space-y-1 shrink-0">
        <Link
          to="/doctors"
          onClick={() => setMobileMenuOpen(false)}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          Browse doctors
        </Link>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-red-50 hover:text-red-700 transition-colors whitespace-nowrap"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F8FA] flex">
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        {renderSidebarContent()}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl z-50">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline whitespace-nowrap shrink-0">
                {roleLabel}
              </span>
              {pageTitle && (
                <>
                  <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                    /
                  </span>
                  <h1 className="font-semibold text-slate-900 truncate">{pageTitle}</h1>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">{primaryAction}</div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-[1280px] w-full mx-auto">
          {children ?? <Outlet />}
        </main>

        <footer className="px-4 sm:px-6 lg:px-8 py-4 border-t border-slate-200 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span>ClinicCare Outpatient Scheduling</span>
          <span>Sample clinic data · Not HIPAA-certified</span>
        </footer>
      </div>
    </div>
  );
}
