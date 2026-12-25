import { LayoutDashboard, Calendar, Users, Clock, Bell, User } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { DashboardLayout, type SidebarNavGroup } from '../layouts/DashboardLayout';
import { useUnreadNotifications } from '../hooks/useUnreadNotifications';
import { APP_PATHS } from '../routes/rolePaths';

const TITLES: Record<string, string> = {
  [APP_PATHS.doctorDashboard]: 'Dashboard',
  [APP_PATHS.doctorAppointments]: 'Manage Appointments',
  [APP_PATHS.doctorPatients]: 'My Patients',
  [APP_PATHS.doctorSchedule]: 'My Schedule & Availability',
  [APP_PATHS.doctorNotifications]: 'Notifications',
  [APP_PATHS.doctorProfile]: 'Doctor Profile',
};

export function DoctorLayout() {
  const { pathname } = useLocation();
  const { unreadCount } = useUnreadNotifications(pathname);

  const navGroups: SidebarNavGroup[] = [
    {
      label: 'Clinical Practice',
      items: [
        { to: APP_PATHS.doctorDashboard, label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: APP_PATHS.doctorAppointments, label: 'Appointments', icon: Calendar },
        { to: APP_PATHS.doctorPatients, label: 'My Patients', icon: Users },
      ],
    },
    {
      label: 'Schedule & Account',
      items: [
        { to: APP_PATHS.doctorSchedule, label: 'My Schedule', icon: Clock },
        {
          to: APP_PATHS.doctorNotifications,
          label: 'Notifications',
          icon: Bell,
          badgeCount: unreadCount,
        },
        { to: APP_PATHS.doctorProfile, label: 'Doctor Profile', icon: User },
      ],
    },
  ];

  return (
    <DashboardLayout
      roleLabel="Doctor portal"
      navGroups={navGroups}
      pageTitle={TITLES[pathname] || 'Doctor Portal'}
    />
  );
}
