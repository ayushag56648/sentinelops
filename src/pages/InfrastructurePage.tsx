import React, { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Cpu, HardDrive, MemoryStick, ScrollText, Search, Server } from 'lucide-react';
import { useSoc } from '../context/SocContext';
import { PageHeader } from '../components/common/PageHeader';
import { StatusBadge } from '../components/common/Badges';
import { Drawer } from '../components/common/Drawer';
import type { ServerNode, ServerStatus } from '../types/soc';
import { formatRelativeTime } from '../utils/format';

const ChartTooltipStyle = {
  backgroundColor: '#0E1525',
  border: '1px solid #293548',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#E2E8F0',
};

export const InfrastructurePage: React.FC = () => {
  const { servers, logs, navigate, pendingSelectedId, clearPendingSelectedId } = useSoc();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ServerStatus>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (pendingSelectedId && servers.some((s) => s.id === pendingSelectedId)) {
      setSelectedId(pendingSelectedId);
      clearPendingSelectedId();
    }
  }, [pendingSelectedId, servers, clearPendingSelectedId]);

  const selectedServer: ServerNode | null = useMemo(
    () => servers.find((s) => s.id === selectedId) ?? null,
    [servers, selectedId],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return servers.filter((srv) => {
      if (statusFilter !== 'All' && srv.status !== statusFilter) return false;
      if (q) {
        const hay = `${srv.hostname} ${srv.ip} ${srv.os} ${srv.role} ${srv.environment}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [servers, statusFilter, search]);

  const serverLogs = useMemo(() => {
    if (!selectedServer) return [];
    return logs.filter((l) => l.server === selectedServer.hostname).slice(0, 5);
  }, [logs, selectedServer]);

  const summary = useMemo(
    () => ({
      online: servers.filter((s) => s.status === 'Online').length,
      degraded: servers.filter((s) => s.status === 'Degraded').length,
      offline: servers.filter((s) => s.status === 'Offline').length,
      avgCpu: Math.round(
        servers.filter((s) => s.status !== 'Offline').reduce((a, s) => a + s.cpuPercent, 0) /
          Math.max(1, servers.filter((s) => s.status !== 'Offline').length),
      ),
    }),
    [servers],
  );

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        title="Infrastructure Inventory"
        description="Managed Linux and Windows nodes forwarding telemetry into the SentinelOps log pipeline."
      />

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Online Nodes', value: summary.online, tone: 'text-emerald-300' },
          { label: 'Degraded', value: summary.degraded, tone: 'text-amber-300' },
          { label: 'Offline', value: summary.offline, tone: 'text-rose-300' },
          { label: 'Avg Active CPU', value: `${summary.avgCpu}%`, tone: 'text-cyan-300' },
        ].map((item) => (
          <div key={item.label} className="panel-card p-3.5">
            <div className="text-xs text-slate-400">{item.label}</div>
            <div className={`mt-1 tabular-nums text-2xl font-semibold ${item.tone}`}>
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="panel-card p-3.5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search hostname, IP, OS, or role..."
            className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-blue-500/50"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | ServerStatus)}
          aria-label="Filter servers by status"
          className="h-9 rounded-lg border border-slate-800 bg-[#0E1525] px-3 text-xs text-slate-200 outline-none focus:border-blue-500/50 sm:w-44"
        >
          <option value="All">All Statuses</option>
          <option value="Online">Online</option>
          <option value="Degraded">Degraded</option>
          <option value="Offline">Offline</option>
        </select>
      </div>

      {/* Inventory Table */}
      <div className="panel-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800/90 bg-[#0D1424] text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Hostname / Role</th>
                <th className="px-3 py-3 font-medium">OS</th>
                <th className="px-3 py-3 font-medium">IP Address</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-3 py-3 font-medium w-36">CPU</th>
                <th className="px-3 py-3 font-medium w-36">Memory</th>
                <th className="px-3 py-3 font-medium">Last Log</th>
                <th className="px-4 py-3 font-medium">Agent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map((srv) => (
                <tr
                  key={srv.id}
                  onClick={() => setSelectedId(srv.id)}
                  className="cursor-pointer transition-colors hover:bg-slate-800/40"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Server className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                      <div>
                        <div className="font-mono text-[12px] font-medium text-slate-100">
                          {srv.hostname}
                        </div>
                        <div className="text-[11px] text-slate-500">{srv.role}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-slate-300 whitespace-nowrap">{srv.os}</td>
                  <td className="px-3 py-3 font-mono text-[11px] text-cyan-300 whitespace-nowrap">
                    {srv.ip}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <StatusBadge status={srv.status} />
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full ${
                            srv.cpuPercent > 80
                              ? 'bg-amber-400'
                              : srv.cpuPercent === 0
                                ? 'bg-slate-600'
                                : 'bg-blue-500'
                          }`}
                          style={{ width: `${srv.cpuPercent}%` }}
                        />
                      </div>
                      <span className="w-8 text-right font-mono text-[11px] tabular-nums text-slate-300">
                        {srv.cpuPercent}%
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full ${
                            srv.memoryPercent > 80 ? 'bg-cyan-400' : 'bg-cyan-500/80'
                          }`}
                          style={{ width: `${srv.memoryPercent}%` }}
                        />
                      </div>
                      <span className="w-8 text-right font-mono text-[11px] tabular-nums text-slate-300">
                        {srv.memoryPercent}%
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    {formatRelativeTime(srv.lastLogReceived)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <StatusBadge status={srv.agentStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Server Detail Slide-Over */}
      <Drawer
        open={selectedServer !== null}
        onClose={() => setSelectedId(null)}
        title={selectedServer?.hostname ?? ''}
        subtitle={
          selectedServer
            ? `${selectedServer.ip} · ${selectedServer.os} · ${selectedServer.environment}`
            : ''
        }
        badge={selectedServer ? <StatusBadge status={selectedServer.status} /> : undefined}
        widthClass="max-w-2xl"
        footer={
          selectedServer && (
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-slate-500">
                {selectedServer.agentVersion} · {selectedServer.region}
              </span>
              <button
                onClick={() => {
                  navigate('logs', { ipFilter: '' });
                  setSelectedId(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/35 bg-blue-500/15 px-3 py-1.5 text-xs font-medium text-blue-200 hover:bg-blue-500/25"
              >
                <ScrollText className="h-3.5 w-3.5" /> Open Log Monitoring
              </button>
            </div>
          )
        }
      >
        {selectedServer && (
          <div className="space-y-5">
            {/* Resource summary */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-800 bg-[#111827] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Cpu className="h-3.5 w-3.5 text-blue-400" /> CPU
                </div>
                <div className="mt-1 tabular-nums text-xl font-semibold text-slate-100">
                  {selectedServer.cpuPercent}%
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#111827] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <MemoryStick className="h-3.5 w-3.5 text-cyan-400" /> Memory
                </div>
                <div className="mt-1 tabular-nums text-xl font-semibold text-slate-100">
                  {selectedServer.memoryPercent}%
                </div>
                <div className="text-[10px] text-slate-500">
                  {selectedServer.memoryUsedGb} / {selectedServer.memoryTotalGb} GB
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#111827] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <HardDrive className="h-3.5 w-3.5 text-slate-400" /> Disk
                </div>
                <div className="mt-1 tabular-nums text-xl font-semibold text-slate-100">
                  {selectedServer.diskPercent}%
                </div>
                <div className="text-[10px] text-slate-500">Uptime {selectedServer.uptime}</div>
              </div>
            </div>

            {/* Simulated Metrics Chart */}
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-200">
                  Simulated Resource Telemetry (12h)
                </h3>
                <div className="flex items-center gap-3 text-[10px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-blue-500" /> CPU %
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-cyan-400" /> Memory %
                  </span>
                </div>
              </div>
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={selectedServer.metricsHistory}
                    margin={{ top: 4, right: 6, left: -18, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="srvCpu" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="time" stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis domain={[0, 100]} stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={ChartTooltipStyle} />
                    <Area
                      type="monotone"
                      dataKey="cpu"
                      name="CPU %"
                      stroke="#3B82F6"
                      strokeWidth={2}
                      fill="url(#srvCpu)"
                    />
                    <Area
                      type="monotone"
                      dataKey="memory"
                      name="Memory %"
                      stroke="#22D3EE"
                      strokeWidth={2}
                      fillOpacity={0}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Metadata + services */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {[
                ['Kernel / Build', selectedServer.kernel],
                ['Agent Status', selectedServer.agentStatus],
                ['Active Alerts', String(selectedServer.activeAlerts)],
                ['Last Log', formatRelativeTime(selectedServer.lastLogReceived)],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-slate-800/80 bg-[#111827] px-3 py-2">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">{k}</div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-200">{v}</div>
                </div>
              ))}
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Monitored Services
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {selectedServer.services.map((svc) => (
                  <span
                    key={svc}
                    className="rounded-md border border-slate-700 bg-slate-800/70 px-2 py-1 font-mono text-[11px] text-slate-200"
                  >
                    {svc}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Recent Logs on {selectedServer.hostname}
              </h3>
              {serverLogs.length === 0 ? (
                <p className="text-xs text-slate-500">No recent sample logs stored for this node.</p>
              ) : (
                <div className="space-y-1.5">
                  {serverLogs.map((l) => (
                    <div
                      key={l.id}
                      className="rounded-lg border border-slate-800 bg-[#070B14] px-3 py-2 font-mono text-[11px] text-slate-300"
                    >
                      <span className="text-slate-500 mr-2">[{l.process}]</span>
                      {l.message}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
