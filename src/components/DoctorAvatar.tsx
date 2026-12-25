import { useState } from 'react';
import { getInitials } from '../utils/format';

interface DoctorAvatarProps {
  name: string;
  avatarUrl?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-16 h-16 text-base',
  xl: 'w-24 h-24 text-xl',
};

export function DoctorAvatar({ name, avatarUrl, size = 'md', className = '' }: DoctorAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (!avatarUrl || failed) {
    return (
      <div
        role="img"
        aria-label={name}
        className={`${SIZE_MAP[size]} rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#E0F2FE] border border-slate-200 flex items-center justify-center font-semibold text-[#1E3A8A] shrink-0 select-none ${className}`}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={avatarUrl}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${SIZE_MAP[size]} rounded-xl object-cover object-top border border-slate-200 bg-slate-100 shrink-0 ${className}`}
    />
  );
}
