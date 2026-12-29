import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Filter,
  MessageSquarePlus,
  Search,
  Send,
} from 'lucide-react';
import { useSoc } from '../context/SocContext';
import { PageHeader } from '../components/common/PageHeader';
import { SeverityBadge, StatusBadge } from '../components/common/Badges';
import { Drawer } from '../components/common/Drawer';
import { EmptyState } from '../components/common/EmptyState';
import type { IncidentStatus, SecurityIncident, Severity } from '../types/soc';
import { formatTimestamp } from '../utils/format';

export const SecurityIncidentsPage: React.FC = () => {
  const {
    incidents,
    updateIncidentStatus,
    markIncidentInvestigated,
    addIncidentNote,
    navigate,
    pendingSelectedId,
    clearPendingSelectedId,
  } = useSoc();

  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | Severity>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | IncidentStatus>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');

  useEffect(() => {
    if (pendingSelectedId && incidents.some((i) => i.id === pendingSelectedId)) {
      setSelectedId(pendingSelectedId);
      clearPendingSelectedId();
    }
  }, [pendingSelectedId, incidents, clearPendingSelectedId]);

  const selectedIncident: SecurityIncident | null = useMemo(
    () => incidents.find((i) => i.id === selectedId) ?? null,
    [incidents, selectedId],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incidents.filter((inc) => {
      if (severityFilter !== 'All' && inc.severity !== severityFilter) return false;
      if (statusFilter !== 'All' && inc.status !== statusFilter) return false;
      if (q) {
        const hay = `${inc.id} ${inc.title} ${inc.category} ${inc.sourceIp} ${inc.targetServer} ${inc.assignee}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [incidents, severityFilter, statusFilter, search]);

  const counts = useMemo(
    () => ({
      open: incidents.filter((i) => i.status === 'Open').length,
      investigating: incidents.filter((i) => i.status === 'Investigating').length,
      contained: incidents.filter((i) => i.status === 'Contained').length,
      resolved: incidents.filter((i) => i.status === 'Resolved').length,
    }),
    [incidents],
  );

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident || !noteInput.trim()) return;
    addIncidentNote(selectedIncident.id, noteInput);
    setNoteInput('');
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        title="Security Incidents"
        description="Track, triage, update statuses, and document timestamped investigation notes across active SOC incidents."
      />

      {/* Status summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Open', value: counts.open, status: 'Open' as IncidentStatus, accent: 'text-rose-300' },
          { label: 'Investigating', value: counts.investigating, status: 'Investigating' as IncidentStatus, accent: 'text-blue-300' },
          { label: 'Contained', value: counts.contained, status: 'Contained' as IncidentStatus, accent: 'text-indigo-300' },
          { label: 'Resolved', value: counts.resolved, status: 'Resolved' as IncidentStatus, accent: 'text-emerald-300' },
        ].map((card) => (
          <button
            key={card.label}
            onClick={() => setStatusFilter(statusFilter === card.status ? 'All' : card.status)}
            className={`rounded-xl border p-3.5 text-left transition-colors ${
              statusFilter === card.status
                ? 'border-blue-500/40 bg-blue-500/10'
                : 'border-slate-800 bg-[#111827] hover:border-slate-700'
            }`}
          >
            <div className="text-xs text-slate-400">{card.label}</div>
            <div className={`mt-1 tabular-nums text-2xl font-semibold ${card.accent}`}>
              {card.value}
            </div>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="panel-card p-3.5 grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search incident ID, IP, server, or assignee..."
            className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-blue-500/50"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as 'All' | Severity)}
            aria-label="Filter incidents by severity"
            className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 text-xs text-slate-200 outline-none focus:border-blue-500/50"
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | IncidentStatus)}
            aria-label="Filter incidents by status"
            className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 text-xs text-slate-200 outline-none focus:border-blue-500/50"
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Investigating">Investigating</option>
            <option value="Contained">Contained</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Incidents Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No incidents found"
          description="Adjust severity or status filters to see more incident records."
        />
      ) : (
        <div className="panel-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800/90 bg-[#0D1424] text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Incident ID</th>
                  <th className="px-3 py-3 font-medium">Category</th>
                  <th className="px-3 py-3 font-medium">Severity</th>
                  <th className="px-3 py-3 font-medium">Source IP</th>
                  <th className="px-3 py-3 font-medium">Target Server</th>
                  <th className="px-3 py-3 font-medium">Detected Time</th>
                  <th className="px-3 py-3 font-medium">Investigated</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map((inc) => (
                  <tr
                    key={inc.id}
                    onClick={() => setSelectedId(inc.id)}
                    className="cursor-pointer transition-colors hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-mono text-[11px] font-medium text-blue-300">
                        {inc.id}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {inc.notes.length} note{inc.notes.length === 1 ? '' : 's'}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-medium text-slate-200">{inc.category}</div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[200px]">
                        {inc.title}
                      </div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <SeverityBadge severity={inc.severity} />
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-cyan-300 whitespace-nowrap">
                      {inc.sourceIp}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                      {inc.targetServer}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-slate-400 whitespace-nowrap tabular-nums">
                      {formatTimestamp(inc.detectedAt)}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {inc.investigated ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Yes
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-500">Pending</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={inc.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Incident Drawer */}
      <Drawer
        open={selectedIncident !== null}
        onClose={() => setSelectedId(null)}
        title={selectedIncident?.title ?? ''}
        subtitle={
          selectedIncident
            ? `${selectedIncident.id} · Assigned to ${selectedIncident.assignee}`
            : ''
        }
        badge={
          selectedIncident ? (
            <div className="flex items-center gap-1.5">
              <SeverityBadge severity={selectedIncident.severity} />
              <StatusBadge status={selectedIncident.status} />
            </div>
          ) : undefined
        }
        footer={
          selectedIncident && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                onClick={() => navigate('logs', { ipFilter: selectedIncident.sourceIp })}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                <Filter className="h-3.5 w-3.5" /> View Logs ({selectedIncident.sourceIp})
              </button>
              <button
                onClick={() =>
                  markIncidentInvestigated(selectedIncident.id, !selectedIncident.investigated)
                }
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedIncident.investigated
                    ? 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {selectedIncident.investigated ? 'Unmark Investigated' : 'Mark as Investigated'}
              </button>
            </div>
          )
        }
      >
        {selectedIncident && (
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">
              <p className="text-sm leading-relaxed text-slate-200">{selectedIncident.summary}</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {[
                ['Category', selectedIncident.category],
                ['Source IP', selectedIncident.sourceIp],
                ['Target Server', selectedIncident.targetServer],
                ['Affected Account(s)', selectedIncident.affectedUser ?? 'N/A'],
                ['Detected', formatTimestamp(selectedIncident.detectedAt)],
                ['Last Updated', formatTimestamp(selectedIncident.updatedAt)],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-slate-800/80 bg-[#111827] px-3 py-2">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">{k}</div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-200">{v}</div>
                </div>
              ))}
            </div>

            {/* Interactive status update */}
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Update Incident Status
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['Open', 'Investigating', 'Contained', 'Resolved'] as IncidentStatus[]).map(
                  (st) => (
                    <button
                      key={st}
                      onClick={() => updateIncidentStatus(selectedIncident.id, st)}
                      className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                        selectedIncident.status === st
                          ? 'border-blue-500/45 bg-blue-500/15 text-blue-200'
                          : 'border-slate-800 bg-[#111827] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ),
                )}
              </div>
            </div>

            {/* Investigation Notes */}
            <div>
              <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <MessageSquarePlus className="h-3.5 w-3.5 text-cyan-400" />
                Investigation Notes ({selectedIncident.notes.length})
              </h3>

              <form onSubmit={handleAddNote} className="mb-3 space-y-2">
                <textarea
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  rows={3}
                  placeholder="Append timestamped triage observation, containment step, or ticket link..."
                  className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-blue-500/50 resize-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!noteInput.trim()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-500/20 px-3 py-1.5 text-xs font-medium text-blue-200 transition-colors hover:bg-blue-500/30 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send className="h-3.5 w-3.5" /> Add Timestamped Note
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                {selectedIncident.notes.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-800 p-4 text-center text-xs text-slate-500">
                    No investigation notes yet.
                  </p>
                ) : (
                  [...selectedIncident.notes].reverse().map((note) => (
                    <div
                      key={note.id}
                      className="rounded-lg border border-slate-800/80 bg-[#111827] p-3"
                    >
                      <div className="flex items-center justify-between text-[10px] mb-1.5">
                        <span className="font-semibold text-slate-300">{note.author}</span>
                        <span className="font-mono text-slate-500 tabular-nums">
                          {formatTimestamp(note.timestamp)}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-300">{note.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
