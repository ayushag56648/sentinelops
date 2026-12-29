import React, { useMemo, useState } from 'react';
import {
  Copy,
  Filter,
  Info,
  RotateCcw,
  ScrollText,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import { useSoc } from '../context/SocContext';
import { PageHeader } from '../components/common/PageHeader';
import { SeverityBadge, SourceBadge } from '../components/common/Badges';
import { Drawer } from '../components/common/Drawer';
import { EmptyState } from '../components/common/EmptyState';
import type { LogEntry, LogSource, Severity } from '../types/soc';
import { formatTimestamp } from '../utils/format';

export const LogMonitoringPage: React.FC = () => {
  const { logs, logIpFilter, setLogIpFilter, pushToast } = useSoc();
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | Severity>('All');
  const [sourceFilter, setSourceFilter] = useState<'All' | LogSource>('All');
  const [timeWindow, setTimeWindow] = useState<'all' | '15m' | '1h' | '2h'>('all');
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);

  const uniqueIps = useMemo(() => {
    const counts = new Map<string, number>();
    logs.forEach((l) => counts.set(l.ip, (counts.get(l.ip) ?? 0) + 1));
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const refNow = new Date('2026-12-29T17:20:00Z').getTime();
    const q = search.trim().toLowerCase();

    return logs.filter((log) => {
      if (severityFilter !== 'All' && log.severity !== severityFilter) return false;
      if (sourceFilter !== 'All' && log.source !== sourceFilter) return false;
      if (logIpFilter && log.ip !== logIpFilter) return false;
      if (timeWindow !== 'all') {
        const diffMin = (refNow - new Date(log.timestamp).getTime()) / 60000;
        if (timeWindow === '15m' && diffMin > 15) return false;
        if (timeWindow === '1h' && diffMin > 60) return false;
        if (timeWindow === '2h' && diffMin > 120) return false;
      }
      if (q) {
        const hay = `${log.id} ${log.message} ${log.user} ${log.ip} ${log.server} ${log.process} ${log.eventType} ${log.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [logs, severityFilter, sourceFilter, logIpFilter, timeWindow, search]);

  const resetFilters = () => {
    setSearch('');
    setSeverityFilter('All');
    setSourceFilter('All');
    setLogIpFilter('');
    setTimeWindow('all');
  };

  const hasFilters =
    search !== '' ||
    severityFilter !== 'All' ||
    sourceFilter !== 'All' ||
    logIpFilter !== '' ||
    timeWindow !== 'all';

  const copyRawLog = (raw: string) => {
    navigator.clipboard?.writeText(raw).catch(() => undefined);
    pushToast('Raw log copied to clipboard', 'success');
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        title="Unified Log Monitoring"
        description="Structured viewer for Linux auth, system, and application logs normalized by the simulated Python parser."
        badge={
          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-medium text-cyan-300">
            <Info className="h-3 w-3" /> Sample Events
          </span>
        }
        actions={
          hasFilters ? (
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
            </button>
          ) : undefined
        }
      />

      {/* Quick IP Filter Chips */}
      <div className="panel-card p-3.5 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400 mr-1">
          <Filter className="h-3.5 w-3.5 text-cyan-400" /> Quick IP filter:
        </span>
        {uniqueIps.slice(0, 6).map(([ip, count]) => {
          const active = logIpFilter === ip;
          return (
            <button
              key={ip}
              onClick={() => setLogIpFilter(active ? '' : ip)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] transition-colors ${
                active
                  ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                  : 'border-slate-800 bg-[#0E1525] text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              <span>{ip}</span>
              <span className="text-[10px] text-slate-500">{count}</span>
            </button>
          );
        })}
        {logIpFilter && (
          <button
            onClick={() => setLogIpFilter('')}
            className="ml-auto inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200"
          >
            <X className="h-3 w-3" /> Clear IP ({logIpFilter})
          </button>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="panel-card p-3.5 grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search message, user (admin, root, test), process, host..."
            className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-blue-500/50"
          />
        </div>
        <div className="md:col-span-2">
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as 'All' | Severity)}
            aria-label="Filter by severity"
            className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 text-xs text-slate-200 outline-none focus:border-blue-500/50"
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as 'All' | LogSource)}
            aria-label="Filter by source"
            className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 text-xs text-slate-200 outline-none focus:border-blue-500/50"
          >
            <option value="All">All Sources</option>
            <option value="auth">Auth Logs</option>
            <option value="system">System Logs</option>
            <option value="application">Application Logs</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={timeWindow}
            onChange={(e) => setTimeWindow(e.target.value as 'all' | '15m' | '1h' | '2h')}
            aria-label="Filter by time window"
            className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 text-xs text-slate-200 outline-none focus:border-blue-500/50"
          >
            <option value="all">Timestamp: All Sample Events</option>
            <option value="15m">Last 15 minutes</option>
            <option value="1h">Last 1 hour</option>
            <option value="2h">Last 2 hours</option>
          </select>
        </div>
      </div>

      {/* Results summary */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-0.5">
        <span>
          Showing <strong className="font-mono text-slate-200">{filteredLogs.length}</strong> of{' '}
          <span className="font-mono">{logs.length}</span> sample log events
        </span>
        <span className="text-[11px] text-slate-500">Click any row to view raw log metadata</span>
      </div>

      {/* Table */}
      {filteredLogs.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title="No matching log events"
          description="Try broadening your search query, severity, source, or IP filter."
          action={
            <button
              onClick={resetFilters}
              className="rounded-lg border border-blue-500/30 bg-blue-500/12 px-3 py-1.5 text-xs font-medium text-blue-300 hover:bg-blue-500/20"
            >
              Reset all filters
            </button>
          }
        />
      ) : (
        <div className="panel-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800/90 bg-[#0D1424] text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Timestamp</th>
                  <th className="px-3 py-3 font-medium">Severity</th>
                  <th className="px-3 py-3 font-medium">Source</th>
                  <th className="px-3 py-3 font-medium">Server</th>
                  <th className="px-3 py-3 font-medium">Source IP</th>
                  <th className="px-3 py-3 font-medium">User / Proc</th>
                  <th className="px-4 py-3 font-medium">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    onClick={() => setSelectedLog(log)}
                    className="cursor-pointer transition-colors hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-2.5 font-mono text-[11px] text-slate-400 whitespace-nowrap tabular-nums">
                      {formatTimestamp(log.timestamp)}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <SeverityBadge severity={log.severity} />
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <SourceBadge source={log.source} />
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                      {log.server}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setLogIpFilter(log.ip);
                          pushToast(`Filtered logs by ${log.ip}`, 'info');
                        }}
                        title="One-click filter by this IP"
                        className="rounded border border-slate-800 bg-[#0E1525] px-1.5 py-0.5 font-mono text-[11px] text-cyan-300 hover:border-cyan-500/40 hover:bg-cyan-500/10"
                      >
                        {log.ip}
                      </button>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] whitespace-nowrap">
                      <span className="text-slate-200">{log.user}</span>
                      <span className="text-slate-500"> · {log.process}</span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-slate-300 max-w-md truncate">
                      {log.message}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Slide-Over */}
      <Drawer
        open={selectedLog !== null}
        onClose={() => setSelectedLog(null)}
        title={selectedLog ? selectedLog.eventType : ''}
        subtitle={selectedLog ? `${selectedLog.id} · ${formatTimestamp(selectedLog.timestamp)}` : ''}
        badge={selectedLog ? <SeverityBadge severity={selectedLog.severity} /> : undefined}
        footer={
          selectedLog && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                onClick={() => {
                  setLogIpFilter(selectedLog.ip);
                  setSelectedLog(null);
                  pushToast(`Filtered logs by ${selectedLog.ip}`, 'info');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/12 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20"
              >
                <Filter className="h-3.5 w-3.5" /> Filter IP: {selectedLog.ip}
              </button>
              <button
                onClick={() => copyRawLog(selectedLog.raw)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                <Copy className="h-3.5 w-3.5" /> Copy Raw Log
              </button>
            </div>
          )
        }
      >
        {selectedLog && (
          <div className="space-y-5">
            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Terminal className="h-3.5 w-3.5 text-cyan-400" /> Raw Log Entry
              </h3>
              <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-lg border border-slate-800 bg-[#070B14] p-3.5 font-mono text-[11px] leading-relaxed text-slate-200">
                {selectedLog.raw}
              </pre>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Parsed Metadata
              </h3>
              <dl className="grid grid-cols-2 gap-2.5 text-xs">
                {[
                  ['Event ID', selectedLog.id],
                  ['Timestamp (UTC)', selectedLog.timestamp],
                  ['Source', selectedLog.source],
                  ['Facility', selectedLog.facility],
                  ['Hostname', selectedLog.server],
                  ['Source IP', selectedLog.ip],
                  ['User', selectedLog.user],
                  ['Process / PID', `${selectedLog.process} [${selectedLog.pid}]`],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg border border-slate-800/80 bg-[#111827] px-3 py-2"
                  >
                    <dt className="text-[10px] uppercase tracking-wider text-slate-500">{label}</dt>
                    <dd className="mt-0.5 font-mono text-[11px] text-slate-200 break-all">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Parser Tags
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {selectedLog.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-slate-700 bg-slate-800/70 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
