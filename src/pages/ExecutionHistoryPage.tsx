import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, History, Search, Terminal } from 'lucide-react';
import { useSoc } from '../context/SocContext';
import { PageHeader } from '../components/common/PageHeader';
import { StatusBadge } from '../components/common/Badges';
import { Modal } from '../components/common/Drawer';
import { EmptyState } from '../components/common/EmptyState';
import type { ExecutionRecord, ExecutionStatus } from '../types/soc';
import { formatDuration, formatTimestamp } from '../utils/format';

export const ExecutionHistoryPage: React.FC = () => {
  const { executions, pendingSelectedId, clearPendingSelectedId } = useSoc();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ExecutionStatus>('All');
  const [workflowFilter, setWorkflowFilter] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (pendingSelectedId && executions.some((e) => e.id === pendingSelectedId)) {
      setSelectedId(pendingSelectedId);
      clearPendingSelectedId();
    }
  }, [pendingSelectedId, executions, clearPendingSelectedId]);

  const workflows = useMemo(
    () => Array.from(new Set(executions.map((e) => e.workflow))),
    [executions],
  );

  const selectedRun: ExecutionRecord | null = useMemo(
    () => executions.find((e) => e.id === selectedId) ?? null,
    [executions, selectedId],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return executions.filter((ex) => {
      if (statusFilter !== 'All' && ex.status !== statusFilter) return false;
      if (workflowFilter !== 'All' && ex.workflow !== workflowFilter) return false;
      if (q) {
        const hay = `${ex.id} ${ex.workflow} ${ex.trigger} ${ex.initiatedBy} ${ex.errorDetails ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [executions, statusFilter, workflowFilter, search]);

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        title="Execution History"
        description="Searchable audit log of simulated ANOW! Automate workflow executions, stage timings, and captured errors."
      />

      {/* Filter Toolbar */}
      <div className="panel-card p-3.5 grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search execution ID, workflow, trigger, or error..."
            className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-blue-500/50"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={workflowFilter}
            onChange={(e) => setWorkflowFilter(e.target.value)}
            aria-label="Filter by workflow"
            className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 text-xs text-slate-200 outline-none focus:border-blue-500/50"
          >
            <option value="All">All Workflows</option>
            {workflows.map((wf) => (
              <option key={wf} value={wf}>
                {wf}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | ExecutionStatus)}
            aria-label="Filter by status"
            className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 text-xs text-slate-200 outline-none focus:border-blue-500/50"
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="Running">Running</option>
            <option value="Warning">Warning</option>
            <option value="Failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={History}
          title="No executions found"
          description="Try clearing filters to view all recorded workflow runs."
        />
      ) : (
        <div className="panel-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800/90 bg-[#0D1424] text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Execution ID</th>
                  <th className="px-3 py-3 font-medium">Workflow</th>
                  <th className="px-3 py-3 font-medium">Start Time</th>
                  <th className="px-3 py-3 font-medium">End Time</th>
                  <th className="px-3 py-3 font-medium">Duration</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Error Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map((ex) => (
                  <tr
                    key={ex.id}
                    onClick={() => setSelectedId(ex.id)}
                    className="cursor-pointer transition-colors hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3 font-mono text-[11px] font-medium text-blue-300 whitespace-nowrap">
                      {ex.id}
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-medium text-slate-200">{ex.workflow}</div>
                      <div className="text-[10px] text-slate-500">
                        {ex.trigger} · {ex.initiatedBy}
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-slate-400 whitespace-nowrap tabular-nums">
                      {formatTimestamp(ex.startTime)}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-slate-400 whitespace-nowrap tabular-nums">
                      {ex.endTime ? formatTimestamp(ex.endTime) : 'In progress'}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-slate-300 whitespace-nowrap tabular-nums">
                      {formatDuration(ex.durationSec)}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <StatusBadge status={ex.status} pulse />
                    </td>
                    <td className="px-4 py-3 text-[11px] max-w-xs truncate">
                      {ex.errorDetails ? (
                        <span className="text-rose-300">{ex.errorDetails}</span>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Execution Detail Modal */}
      <Modal
        open={selectedRun !== null}
        onClose={() => setSelectedId(null)}
        title={selectedRun ? `${selectedRun.id} · ${selectedRun.workflow}` : ''}
        subtitle={
          selectedRun
            ? `Triggered via ${selectedRun.trigger} by ${selectedRun.initiatedBy}`
            : ''
        }
        maxWidthClass="max-w-3xl"
        footer={
          <button
            onClick={() => setSelectedId(null)}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            Close
          </button>
        }
      >
        {selectedRun && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#111827] px-4 py-3">
              <div className="flex items-center gap-3">
                <StatusBadge status={selectedRun.status} pulse />
                <span className="text-xs text-slate-400">
                  Duration:{' '}
                  <strong className="font-mono text-slate-200">
                    {formatDuration(selectedRun.durationSec)}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span>
                  Events:{' '}
                  <strong className="font-mono text-slate-200">
                    {selectedRun.eventsAnalyzed.toLocaleString()}
                  </strong>
                </span>
                <span>
                  Threats:{' '}
                  <strong className="font-mono text-amber-300">{selectedRun.threatsFound}</strong>
                </span>
              </div>
            </div>

            {selectedRun.errorDetails && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/[0.08] p-3.5 text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <div>
                  <div className="font-semibold text-rose-300">Error Details</div>
                  <p className="mt-0.5 leading-relaxed">{selectedRun.errorDetails}</p>
                </div>
              </div>
            )}

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Stage Breakdown
              </h3>
              <div className="space-y-2">
                {selectedRun.stageLogs.map((st, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#111827] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-100">{st.stage}</span>
                        <StatusBadge status={st.status} pulse />
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400">{st.detail}</p>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500 shrink-0 tabular-nums">
                      {st.durationSec}s
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Runtime Variables
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {Object.entries(selectedRun.variables).map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#070B14] px-3 py-2 font-mono text-[11px]"
                  >
                    <span className="text-blue-300">{k}</span>
                    <span className="text-slate-300 truncate">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Terminal className="h-3.5 w-3.5 text-cyan-400" /> Console Output (Simulated)
              </h3>
              <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-slate-800 bg-[#070B14] p-3.5 font-mono text-[11px] leading-relaxed text-slate-300">
                {selectedRun.outputPreview}
              </pre>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
