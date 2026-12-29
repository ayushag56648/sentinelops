import React from 'react';
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react';

interface KpiCardProps {
  label: string;
  value: string | number;
  delta?: string;
  deltaPositive?: boolean;
  helper?: string;
  icon: LucideIcon;
  tone?: 'blue' | 'cyan' | 'rose' | 'emerald' | 'amber' | 'slate';
  onClick?: () => void;
}

const TONE_ICON: Record<NonNullable<KpiCardProps['tone']>, string> = {
  blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  rose: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  slate: 'bg-slate-500/10 text-slate-300 border-slate-600/30',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  delta,
  deltaPositive,
  helper,
  icon: Icon,
  tone = 'blue',
  onClick,
}) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group flex flex-col justify-between rounded-xl border border-slate-800 bg-[#111827] p-4 text-left transition-colors ${
        onClick ? 'cursor-pointer hover:border-slate-700 hover:bg-[#131C2D]' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${TONE_ICON[tone]}`}>
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="tabular-nums text-2xl font-semibold tracking-tight text-slate-100">
          {value}
        </span>
        {delta && (
          <span
            className={`inline-flex items-center gap-0.5 text-[11px] font-medium tabular-nums ${
              deltaPositive === undefined
                ? 'text-slate-400'
                : deltaPositive
                  ? 'text-emerald-400'
                  : 'text-rose-400'
            }`}
          >
            {deltaPositive === true && <ArrowUpRight className="h-3 w-3" />}
            {deltaPositive === false && <ArrowDownRight className="h-3 w-3" />}
            {delta}
          </span>
        )}
      </div>

      {helper && (
        <p className="mt-1.5 text-[11px] text-slate-500">{helper}</p>
      )}
    </Tag>
  );
};
