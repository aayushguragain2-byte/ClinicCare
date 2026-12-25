import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Trash2, ArrowRight } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useToast } from '../context/ToastContext';
import { EmptyState } from './EmptyState';
import { ConfirmDialog } from './ConfirmDialog';
import type { NotificationCategory, NotificationItem } from '../types/clinic';

const CATEGORY_LABELS: Record<NotificationCategory, string> = {
  appointment: 'Appointments',
  medical_record: 'Medical records',
  system: 'System',
  contact: 'Inquiries',
  account: 'Account',
};

const CATEGORY_STYLES: Record<NotificationCategory, string> = {
  appointment: 'text-[#1D4ED8]',
  medical_record: 'text-[#0F766E]',
  system: 'text-slate-600',
  contact: 'text-amber-700',
  account: 'text-indigo-700',
};

interface NotificationsPanelProps {
  title?: string;
  subtitle?: string;
  onCountChange?: () => void;
}

export function NotificationsPanel({
  title = 'Notifications',
  subtitle = 'Updates related to your appointments, records, and clinic activity.',
  onCountChange,
}: NotificationsPanelProps) {
  const { notify } = useToast();
  const navigate = useNavigate();

  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [category, setCategory] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<NotificationItem | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (filter === 'unread') qs.set('unread_only', 'true');
      if (category) qs.set('category', category);
      const res = await apiFetch<{ notifications: NotificationItem[]; unread_count: number }>(
        `/api/notifications${qs.toString() ? `?${qs.toString()}` : ''}`
      );
      setItems(res.notifications);
      setUnreadCount(res.unread_count);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to load notifications.', 'error');
    } finally {
      setLoading(false);
    }
  }, [filter, category, notify]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (item: NotificationItem) => {
    if (item.is_read) return;
    setBusyId(item.id);
    try {
      await apiFetch(`/api/notifications/${item.id}/read`, { method: 'POST' });
      await loadNotifications();
      onCountChange?.();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not mark notification as read.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiFetch('/api/notifications/read-all', { method: 'POST' });
      notify('All notifications marked as read.', 'success');
      await loadNotifications();
      onCountChange?.();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not update notifications.', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/api/notifications/${deleteTarget.id}`, { method: 'DELETE' });
      notify('Notification deleted.', 'success');
      setDeleteTarget(null);
      await loadNotifications();
      onCountChange?.();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not delete notification.', 'error');
    }
  };

  const handleOpenLink = async (item: NotificationItem) => {
    if (!item.is_read) {
      await apiFetch(`/api/notifications/${item.id}/read`, { method: 'POST' }).catch(() => {});
      onCountChange?.();
    }
    if (item.link_path && item.link_path.startsWith('/')) {
      navigate(item.link_path);
    }
  };

  const formatTimestamp = (iso: string) => {
    const dt = new Date(iso.includes('T') ? iso : `${iso.replace(' ', 'T')}Z`);
    if (Number.isNaN(dt.getTime())) return iso;
    return dt.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            {title}
            {unreadCount > 0 && (
              <span className="ml-2 font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                {unreadCount} unread
              </span>
            )}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => void handleMarkAllRead()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 self-start sm:self-auto"
          >
            <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Mark all read
          </button>
        )}
      </div>

      <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              filter === 'all' ? 'bg-[#1D4ED8] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              filter === 'unread' ? 'bg-[#1D4ED8] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Unread
          </button>
        </div>

        <select
          aria-label="Filter notifications by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-[#1D4ED8]"
        >
          <option value="">All categories</option>
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="p-6 space-y-3 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 bg-slate-100 rounded-xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={filter === 'unread' ? 'You are all caught up' : 'No notifications yet'}
          description={
            filter === 'unread'
              ? 'There are no unread notifications matching your filter.'
              : 'Important appointment updates and clinic messages will appear here.'
          }
        />
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((item) => (
            <li
              key={item.id}
              className={`px-5 py-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 transition-colors ${
                item.is_read ? 'bg-white' : 'bg-[#F8FAFF]'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
                  {!item.is_read && (
                    <span
                      className="w-2 h-2 rounded-full bg-[#1D4ED8] shrink-0"
                      aria-label="Unread"
                    />
                  )}
                  <span className={`font-medium ${CATEGORY_STYLES[item.category]}`}>
                    {CATEGORY_LABELS[item.category] || item.category}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {formatTimestamp(item.created_at)}
                  </span>
                </div>
                <h3
                  className={`text-sm ${
                    item.is_read ? 'font-medium text-slate-800' : 'font-semibold text-slate-900'
                  }`}
                >
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{item.message}</p>
                {item.link_path && (
                  <button
                    type="button"
                    onClick={() => void handleOpenLink(item)}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline underline-offset-4"
                  >
                    View related page
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!item.is_read && (
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void handleMarkRead(item)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Mark read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label={`Delete notification ${item.title}`}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete notification?"
        description="This notification will be removed from your inbox permanently."
        confirmLabel="Delete"
        destructive
        onConfirm={() => void handleDeleteConfirm()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
