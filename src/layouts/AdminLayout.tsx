import {
  LayoutDashboard,
  Stethoscope,
  Users,
  Calendar,
  Tags,
  BarChart3,
  Bell,
  ShieldCheck,
  Settings,
} from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { DashboardLayout, type SidebarNavGroup } from '../layouts/DashboardLayout';
import { useUnreadNotifications } from '../hooks/useUnreadNotifications';
import { APP_PATHS } from '../routes/rolePaths';

const TITLES: Record<string, string> = {
  [APP_PATHS.adminDashboard]: 'Dashboard',
  [APP_PATHS.adminAppointments]: 'Manage Appointments',
  [APP_PATHS.adminDoctors]: 'Manage Doctors',
  [APP_PATHS.adminPatients]: 'Manage Patients',
  [APP_PATHS.adminSpecializations]: 'Manage Specializations',
  [APP_PATHS.adminReports]: 'Reports & Analytics',
  [APP_PATHS.adminNotifications]: 'Notifications & Inquiries',
  [APP_PATHS.adminAuditLogs]: 'Audit Logs',
  [APP_PATHS.adminSettings]: 'Clinic Settings',
};

export function AdminLayout() {
  const { pathname } = useLocation();
  const { unreadCount } = useUnreadNotifications(pathname);

  const navGroups: SidebarNavGroup[] = [
    {
      label: 'Overview',
      items: [
        { to: APP_PATHS.adminDashboard, label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: APP_PATHS.adminAppointments, label: 'Appointments', icon: Calendar },
        { to: APP_PATHS.adminReports, label: 'Reports', icon: BarChart3 },
      ],
    },
    {
      label: 'Clinic Directory',
      items: [
        { to: APP_PATHS.adminDoctors, label: 'Doctors', icon: Stethoscope },
        { to: APP_PATHS.adminPatients, label: 'Patients', icon: Users },
        { to: APP_PATHS.adminSpecializations, label: 'Specializations', icon: Tags },
      ],
    },
    {
      label: 'Operations',
      items: [
        {
          to: APP_PATHS.adminNotifications,
          label: 'Notifications',
          icon: Bell,
          badgeCount: unreadCount,
        },
        { to: APP_PATHS.adminAuditLogs, label: 'Audit Logs', icon: ShieldCheck },
        { to: APP_PATHS.adminSettings, label: 'Clinic Settings', icon: Settings },
      ],
    },
  ];

  return (
    <DashboardLayout
      roleLabel="Admin console"
      navGroups={navGroups}
      pageTitle={TITLES[pathname] || 'Admin Console'}
    />
  );
}
