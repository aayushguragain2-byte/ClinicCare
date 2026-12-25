import {
  LayoutDashboard,
  Calendar,
  History,
  User,
  PlusCircle,
  FileText,
  Bell,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { DashboardLayout, type SidebarNavGroup } from '../layouts/DashboardLayout';
import { useUnreadNotifications } from '../hooks/useUnreadNotifications';
import { APP_PATHS } from '../routes/rolePaths';

const TITLES: Record<string, string> = {
  [APP_PATHS.patientDashboard]: 'Dashboard',
  [APP_PATHS.patientBook]: 'Book Appointment',
  [APP_PATHS.patientAppointments]: 'My Appointments',
  [APP_PATHS.patientHistory]: 'Appointment History',
  [APP_PATHS.patientRecords]: 'Medical Records',
  [APP_PATHS.patientNotifications]: 'Notifications',
  [APP_PATHS.patientProfile]: 'Profile & Settings',
};

export function PatientLayout() {
  const { pathname } = useLocation();
  const { unreadCount } = useUnreadNotifications(pathname);
  const showBookBtn = pathname !== APP_PATHS.patientBook;

  const navGroups: SidebarNavGroup[] = [
    {
      label: 'Care & Visits',
      items: [
        { to: APP_PATHS.patientDashboard, label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: APP_PATHS.patientBook, label: 'Book Appointment', icon: PlusCircle },
        { to: APP_PATHS.patientAppointments, label: 'My Appointments', icon: Calendar },
        { to: APP_PATHS.patientHistory, label: 'Appointment History', icon: History },
      ],
    },
    {
      label: 'Records & Account',
      items: [
        { to: APP_PATHS.patientRecords, label: 'Medical Records', icon: FileText },
        {
          to: APP_PATHS.patientNotifications,
          label: 'Notifications',
          icon: Bell,
          badgeCount: unreadCount,
        },
        { to: APP_PATHS.patientProfile, label: 'Profile & Settings', icon: User },
      ],
    },
  ];

  return (
    <DashboardLayout
      roleLabel="Patient portal"
      navGroups={navGroups}
      pageTitle={TITLES[pathname] || 'Patient Portal'}
      primaryAction={
        showBookBtn ? (
          <Link
            to={APP_PATHS.patientBook}
            className="px-4 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            Book Appointment
          </Link>
        ) : undefined
      }
    />
  );
}
