import React from 'react';
import type {
  AgentStatus,
  ExecutionStatus,
  IncidentStatus,
  LogSource,
  PipelineStageStatus,
  ScheduleStatus,
  ServerStatus,
  Severity,
  ThreatStatus,
} from '../../types/soc';

const SEVERITY_STYLES: Record<Severity, string> = {
  Critical: 'bg-rose-500/12 text-rose-300 border-rose-500/30',
  High: 'bg-amber-500/12 text-amber-300 border-amber-500/30',
  Medium: 'bg-sky-500/12 text-sky-300 border-sky-500/30',
  Low: 'bg-slate-500/15 text-slate-300 border-slate-600/40',
};

const SEVERITY_DOT: Record<Severity, string> = {
  Critical: 'bg-rose-400',
  High: 'bg-amber-400',
  Medium: 'bg-sky-400',
  Low: 'bg-slate-400',
};

export const SeverityBadge: React.FC<{ severity: Severity; dot?: boolean }> = ({ severity, dot = true }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium tracking-wide ${SEVERITY_STYLES[severity]}`}
  >
    {dot && <span className={`h-1.5 w-1.5 rounded-full ${SEVERITY_DOT[severity]}`} />}
    {severity}
  </span>
);

type GenericStatus =
  | ThreatStatus
  | IncidentStatus
  | ServerStatus
  | AgentStatus
  | PipelineStageStatus
  | ExecutionStatus
  | ScheduleStatus
  | 'Simulated'
  | 'Ready for PoC'
  | 'Configured'
  | 'Success';

const STATUS_STYLES: Record<GenericStatus, string> = {
  Completed: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
  Success: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
  Resolved: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
  Online: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
  Connected: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
  Active: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/25',
  Configured: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/25',
  Running: 'bg-blue-500/12 text-blue-300 border-blue-500/30',
  Investigating: 'bg-blue-500/12 text-blue-300 border-blue-500/30',
  Simulated: 'bg-blue-500/10 text-blue-300 border-blue-500/25',
  Contained: 'bg-indigo-500/12 text-indigo-300 border-indigo-500/25',
  Open: 'bg-rose-500/12 text-rose-300 border-rose-500/30',
  Failed: 'bg-rose-500/12 text-rose-300 border-rose-500/30',
  Offline: 'bg-rose-500/12 text-rose-300 border-rose-500/30',
  Disconnected: 'bg-rose-500/12 text-rose-300 border-rose-500/30',
  Degraded: 'bg-amber-500/12 text-amber-300 border-amber-500/30',
  Delayed: 'bg-amber-500/12 text-amber-300 border-amber-500/30',
  Warning: 'bg-amber-500/12 text-amber-300 border-amber-500/30',
  Pending: 'bg-slate-500/15 text-slate-300 border-slate-600/35',
  Paused: 'bg-slate-500/15 text-slate-300 border-slate-600/35',
  Dismissed: 'bg-slate-500/15 text-slate-400 border-slate-700/50',
  'Ready for PoC': 'bg-slate-500/15 text-slate-200 border-slate-600/40',
};

export const StatusBadge: React.FC<{ status: GenericStatus; pulse?: boolean }> = ({ status, pulse }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${STATUS_STYLES[status]}`}
  >
    {pulse && status === 'Running' && (
      <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse" />
    )}
    {status}
  </span>
);

const SOURCE_STYLES: Record<LogSource, string> = {
  auth: 'bg-blue-500/10 text-blue-300 border-blue-500/25',
  system: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/25',
  application: 'bg-slate-500/15 text-slate-300 border-slate-600/40',
};

export const SourceBadge: React.FC<{ source: LogSource }> = ({ source }) => (
  <span
    className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${SOURCE_STYLES[source]}`}
  >
    {source}
  </span>
);
