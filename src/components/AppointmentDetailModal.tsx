import { useEffect, useState } from 'react';
import { X, Clock } from 'lucide-react';
import { apiFetch } from '../services/api';
import type { Appointment, StatusHistoryEntry } from '../types/clinic';
import {
  STATUS_META,
  formatCurrency,
  formatDisplayDate,
  formatStatusLabel,
  formatTime12h,
} from '../utils/format';
import { DoctorAvatar } from './DoctorAvatar';

interface AppointmentDetailModalProps {
  appointmentId: number | null;
  onClose: () => void;
}

export function AppointmentDetailModal({ appointmentId, onClose }: AppointmentDetailModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [history, setHistory] = useState<StatusHistoryEntry[]>([]);

  useEffect(() => {
    if (!appointmentId) return;
    setLoading(true);
    setError('');
    apiFetch<{ appointment: Appointment; history: StatusHistoryEntry[] }>(
      `/api/appointments/${appointmentId}`
    )
      .then((data) => {
        setAppointment(data.appointment);
        setHistory(data.history);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load appointment details.');
      })
      .finally(() => setLoading(false));
  }, [appointmentId]);

  if (!appointmentId) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="appt-detail-title"
    >
      <div className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <p className="font-mono text-xs text-slate-500 tabular-nums">
              {appointment?.appointment_code || 'Appointment record'}
            </p>
            <h3 id="appt-detail-title" className="text-lg font-semibold text-slate-900 mt-0.5">
              Visit details & status history
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading && (
          <div className="py-10 space-y-3 animate-pulse">
            <div className="h-5 bg-slate-100 rounded w-1/2" />
            <div className="h-4 bg-slate-100 rounded w-3/4" />
            <div className="h-16 bg-slate-100 rounded w-full" />
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && appointment && (
          <div className="mt-5 space-y-6">
            <div className="flex items-center gap-4">
              <DoctorAvatar
                name={appointment.doctor_name}
                avatarUrl={appointment.doctor_avatar}
                size="lg"
              />
              <div className="min-w-0 flex-1">
                <div className="text-base font-semibold text-slate-900">
                  {appointment.doctor_name}
                </div>
                <div className="text-sm text-slate-500">
                  {appointment.specialization_name}
                  <span aria-hidden="true"> · </span>
                  {appointment.doctor_room || 'Clinic room TBD'}
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(appointment.consultation_fee)}
                  </span>
                </div>
                <div className="mt-1 text-sm">
                  <span className="text-slate-500">Status: </span>
                  <span className={STATUS_META[appointment.status]?.textClass || 'text-slate-700'}>
                    {formatStatusLabel(appointment.status)}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-slate-200 text-sm">
              <div>
                <div className="text-xs text-slate-500">Date & time</div>
                <div className="mt-0.5 font-medium text-slate-900 tabular-nums">
                  {formatDisplayDate(appointment.appointment_date)}
                </div>
                <div className="font-mono text-xs text-slate-600 mt-0.5 tabular-nums">
                  {formatTime12h(appointment.start_time)} – {formatTime12h(appointment.end_time)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Patient</div>
                <div className="mt-0.5 font-medium text-slate-900">{appointment.patient_name}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {[appointment.patient_phone, appointment.patient_gender, appointment.patient_blood_group]
                    .filter(Boolean)
                    .join(' · ') || 'No extra contact info listed'}
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs text-slate-500">Reason for visit</div>
                <div className="mt-0.5 text-slate-900">{appointment.reason}</div>
              </div>
              {appointment.notes && (
                <div className="sm:col-span-2">
                  <div className="text-xs text-slate-500">Clinical / scheduling notes</div>
                  <div className="mt-0.5 text-slate-700">{appointment.notes}</div>
                </div>
              )}
              {appointment.cancellation_reason && (
                <div className="sm:col-span-2">
                  <div className="text-xs text-slate-500">
                    Cancellation reason ({appointment.cancelled_by || 'clinic'})
                  </div>
                  <div className="mt-0.5 text-slate-700">{appointment.cancellation_reason}</div>
                </div>
              )}
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-slate-400" aria-hidden="true" />
                Status history
              </h4>
              {history.length === 0 ? (
                <p className="text-sm text-slate-500">No status changes recorded yet.</p>
              ) : (
                <ol className="space-y-3">
                  {history.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0 text-sm"
                    >
                      <div>
                        <div className="text-slate-900 font-medium">
                          {entry.previous_status
                            ? `${formatStatusLabel(entry.previous_status)} → ${formatStatusLabel(entry.new_status)}`
                            : formatStatusLabel(entry.new_status)}
                        </div>
                        {entry.note && <div className="text-slate-600 text-xs mt-0.5">{entry.note}</div>}
                        {entry.changed_by_name && (
                          <div className="text-slate-400 text-xs mt-0.5">
                            By {entry.changed_by_name} ({entry.changed_by_role})
                          </div>
                        )}
                      </div>
                      <time className="font-mono text-[11px] text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                        {entry.changed_at.slice(0, 16)}
                      </time>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
