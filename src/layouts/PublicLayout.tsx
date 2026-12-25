import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleHomePath } from '../routes/rolePaths';
import type { ClinicSettings } from '../types/clinic';

interface PublicLayoutProps {
  settings?: ClinicSettings | null;
  children: ReactNode;
}

export function PublicLayout({ settings, children }: PublicLayoutProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 underline-offset-4 ${
      isActive ? 'text-[#1D4ED8] underline' : 'text-slate-600 hover:text-slate-900 hover:underline'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F172A]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="font-[var(--font-display)] text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            ClinicCare
          </Link>

          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            <NavLink to="/" end className={navClass}>
              Home
            </NavLink>
            <NavLink to="/doctors" className={navClass}>
              Doctors
            </NavLink>
            <NavLink to="/about" className={navClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navClass}>
              Contact
            </NavLink>
            {user ? (
              <NavLink to={getRoleHomePath(user.role)} className={navClass}>
                Dashboard
              </NavLink>
            ) : (
              <NavLink to="/register" className={navClass}>
                Register
              </NavLink>
            )}
          </nav>

          <div className="hidden md:flex items-center shrink-0">
            <button
              type="button"
              onClick={() => navigate(user ? getRoleHomePath(user.role) : '/login')}
              className="px-4 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              {user ? 'Open Dashboard' : 'Sign In'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2 -mr-2 text-slate-600 hover:text-slate-900"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-3"
            aria-label="Mobile navigation"
          >
            <NavLink to="/" end onClick={() => setMobileMenuOpen(false)} className={navClass}>
              Home
            </NavLink>
            <NavLink to="/doctors" onClick={() => setMobileMenuOpen(false)} className={navClass}>
              Doctors
            </NavLink>
            <NavLink to="/about" onClick={() => setMobileMenuOpen(false)} className={navClass}>
              About
            </NavLink>
            <NavLink to="/contact" onClick={() => setMobileMenuOpen(false)} className={navClass}>
              Contact
            </NavLink>
            {user ? (
              <NavLink
                to={getRoleHomePath(user.role)}
                onClick={() => setMobileMenuOpen(false)}
                className={navClass}
              >
                Dashboard
              </NavLink>
            ) : (
              <>
                <NavLink to="/register" onClick={() => setMobileMenuOpen(false)} className={navClass}>
                  Register
                </NavLink>
                <NavLink to="/login" onClick={() => setMobileMenuOpen(false)} className={navClass}>
                  Sign In
                </NavLink>
              </>
            )}
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-white border-t border-slate-200 py-10 mt-auto">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div>
            <p className="font-[var(--font-display)] text-lg font-bold text-slate-900">
              {settings?.clinic_name || 'ClinicCare Outpatient Center'}
            </p>
            <p className="mt-2 text-slate-600 leading-relaxed">
              Modern outpatient appointment scheduling and healthcare coordination for patients,
              doctors, and clinic teams.
            </p>
          </div>
          <div>
            <p className="font-semibold text-slate-900">Quick Links</p>
            <ul className="mt-2.5 space-y-1.5 text-slate-600">
              <li>
                <Link to="/" className="hover:text-[#1D4ED8] hover:underline underline-offset-4">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/doctors"
                  className="hover:text-[#1D4ED8] hover:underline underline-offset-4"
                >
                  Doctors
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="hover:text-[#1D4ED8] hover:underline underline-offset-4"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-[#1D4ED8] hover:underline underline-offset-4"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="hover:text-[#1D4ED8] hover:underline underline-offset-4"
                >
                  Register
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-1.5 text-slate-600">
            <p className="font-semibold text-slate-900">Clinic Information</p>
            <p>{settings?.address || 'Kathmandu, Bagmati Province, Nepal'}</p>
            <p className="tabular-nums">Phone: {settings?.phone || '99999999'}</p>
            <p>Email: {settings?.email || 'frontdesk@cliniccare.demo'}</p>
            <p className="tabular-nums">
              Sunday – Friday: {settings?.weekday_open || '09:00'} –{' '}
              {settings?.weekday_close || '17:00'}
            </p>
            <p>Saturday: {settings?.saturday_closed === false ? 'Open' : 'Closed'}</p>
          </div>
        </div>
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>© 2026 ClinicCare. All rights reserved.</span>
          <span>Kathmandu, Nepal · Asia/Kathmandu (UTC+05:45)</span>
        </div>
      </footer>
    </div>
  );
}
