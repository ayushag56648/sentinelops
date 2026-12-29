import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ScrollText,
  Server,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useSoc } from '../context/SocContext';
import { KpiCard } from '../components/common/KpiCard';
import { PageHeader } from '../components/common/PageHeader';
import { SeverityBadge, StatusBadge } from '../components/common/Badges';
import { EVENTS_SERIES_24H, EVENTS_SERIES_30D } from '../data/mockData';
import { formatDuration, formatNumber, formatRelativeTime } from '../utils/format';

const SEVERITY_COLORS: Record<string, string> = {
  Critical: '#F43F5E',
  High: '#F59E0B',
  Medium: '#38BDF8',
  Low: '#64748B',
};

const ChartTooltipStyle = {
  backgroundColor: '#0E1525',
  border: '1px solid #293548',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#E2E8F0',
  boxShadow: '0 10px 30px -10px rgba(0,0,0,0.6)',
};

export const OverviewPage: React.FC = () => {
  const { threats, incidents, servers, executions, navigate } = useSoc();
  const [range, setRange] = useState<'24h' | '30d'>('24h');

  const chartData = range === '24h' ? EVENTS_SERIES_24H : EVENTS_SERIES_30D;

  const kpis = useMemo(() => {
    const activeServers = servers.filter((s) => s.status !== 'Offline').length;
    const criticalIncidents = incidents.filter(
      (i) => i.severity === 'Critical' && i.status !== 'Resolved',
    ).length;
    const successfulWorkflows = executions.filter((e) => e.status === 'Completed').length + 135;
    const failedExecutions = executions.filter((e) => e.status === 'Failed').length;

    return {
      totalLogs: 284910,
      threatsDetected: threats.length + 14,
      criticalIncidents,
      activeServers,
      totalServers: servers.length,
      successfulWorkflows,
      failedExecutions,
    };
  }, [servers, incidents, executions, threats]);

  const severityData = useMemo(() => {
    const counts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    threats.forEach((t) => {
      counts[t.severity] += 1;
    });
    return [
      { name: 'Critical', value: counts.Critical },
      { name: 'High', value: counts.High },
      { name: 'Medium', value: counts.Medium },
      { name: 'Low', value: counts.Low },
    ];
  }, [threats]);

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {
      'SSH Brute-Force': 0,
      'Suspicious Login Attempts': 0,
      'Privilege Escalation': 0,
      'Unusual Login Activity': 0,
      'Repeated Auth Failures': 0,
      'Suspicious IPs': 0,
    };
    threats.forEach((t) => {
      map[t.category] = (map[t.category] ?? 0) + t.eventCount;
    });
    return Object.entries(map)
      .map(([name, events]) => ({
        name: name
          .replace('Suspicious Login Attempts', 'Susp. Logins')
          .replace('Privilege Escalation', 'Priv. Escalation')
          .replace('Unusual Login Activity', 'Unusual Logins')
          .replace('Repeated Auth Failures', 'Auth Failures'),
        fullName: name,
        events,
      }))
      .sort((a, b) => b.events - a.events);
  }, [threats]);

  const recentAlerts = useMemo(() => incidents.slice(0, 5), [incidents]);
  const recentRuns = useMemo(() => executions.slice(0, 5), [executions]);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Security Operations Overview"
        description="Unified telemetry from simulated Linux/Windows logs, Python threat detection, and Beta Systems ANOW! Automate workflows."
        actions={
          <div className="inline-flex rounded-lg border border-slate-800 bg-[#111827] p-0.5 text-xs">
            <button
              onClick={() => setRange('24h')}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                range === '24h'
                  ? 'bg-blue-500/15 text-blue-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Last 24h
            </button>
            <button
              onClick={() => setRange('30d')}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                range === '30d'
                  ? 'bg-blue-500/15 text-blue-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Last 30d
            </button>
          </div>
        }
      />

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          label="Total Logs Processed"
          value={formatNumber(kpis.totalLogs)}
          delta="+14.2%"
          deltaPositive
          helper="24h simulated ingestion"
          icon={ScrollText}
          tone="cyan"
          onClick={() => navigate('logs')}
        />
        <KpiCard
          label="Threats Detected"
          value={kpis.threatsDetected}
          delta="+3 vs prev"
          deltaPositive={false}
          helper="Across 6 rule categories"
          icon={ShieldAlert}
          tone="amber"
          onClick={() => navigate('threats')}
        />
        <KpiCard
          label="Critical Incidents"
          value={kpis.criticalIncidents}
          delta="Needs action"
          deltaPositive={false}
          helper="Active un-resolved"
          icon={Activity}
          tone="rose"
          onClick={() => navigate('incidents')}
        />
        <KpiCard
          label="Active Servers"
          value={`${kpis.activeServers}/${kpis.totalServers}`}
          delta="1 offline"
          helper="Managed agent nodes"
          icon={Server}
          tone="blue"
          onClick={() => navigate('infrastructure')}
        />
        <KpiCard
          label="Successful Workflows"
          value={kpis.successfulWorkflows}
          delta="96.5%"
          deltaPositive
          helper="ANOW! simulated runs"
          icon={CheckCircle2}
          tone="emerald"
          onClick={() => navigate('executions')}
        />
        <KpiCard
          label="Failed Executions"
          value={kpis.failedExecutions}
          delta="Archive timeout"
          deltaPositive={false}
          helper="Requires attention"
          icon={XCircle}
          tone="rose"
          onClick={() => navigate('executions')}
        />
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Area/Line Chart */}
        <section className="panel-card p-5 xl:col-span-8">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Security Events Over Time</h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Normalized events ingested vs. authentication failures ({range === '24h' ? 'hourly' : 'daily'} trend)
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-blue-500" /> Total Events
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-cyan-400" /> Auth Failures
              </span>
            </div>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="eventsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="authGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
                />
                <Tooltip contentStyle={ChartTooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="totalEvents"
                  name="Total Events"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fill="url(#eventsGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="authFailures"
                  name="Auth Failures"
                  stroke="#22D3EE"
                  strokeWidth={2}
                  fill="url(#authGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Donut Chart */}
        <section className="panel-card p-5 xl:col-span-4 flex flex-col">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Threat Severity Distribution</h2>
            <p className="mt-0.5 text-xs text-slate-400">Active & recent findings by risk tier</p>
          </div>
          <div className="relative mt-2 h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={78}
                  paddingAngle={3}
                  stroke="#111827"
                  strokeWidth={2}
                >
                  {severityData.map((entry) => (
                    <Cell key={entry.name} fill={SEVERITY_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={ChartTooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="tabular-nums text-2xl font-semibold text-slate-100">
                {threats.length}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-slate-500">Findings</span>
            </div>
          </div>
          <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
            {severityData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#0E1525] px-2.5 py-1.5"
              >
                <span className="flex items-center gap-1.5 text-xs text-slate-300">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: SEVERITY_COLORS[item.name] }}
                  />
                  {item.name}
                </span>
                <span className="font-mono text-xs font-medium text-slate-100">{item.value}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Threat Categories Bar + Infrastructure Health */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <section className="panel-card p-5 xl:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Threat Categories</h2>
              <p className="mt-0.5 text-xs text-slate-400">Correlated event volume by detection rule class</p>
            </div>
            <button
              onClick={() => navigate('threats')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
            >
              Inspect <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryData}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 8, bottom: 0 }}
              >
                <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={106}
                  stroke="#94A3B8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={ChartTooltipStyle}
                  cursor={{ fill: 'rgba(59,130,246,0.06)' }}
                />
                <Bar dataKey="events" name="Matched Events" radius={[0, 4, 4, 0]} barSize={16}>
                  {categoryData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={i === 0 ? '#06B6D4' : i === 1 ? '#3B82F6' : '#2563EB'}
                      fillOpacity={1 - i * 0.1}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Infrastructure Health */}
        <section className="panel-card p-5 xl:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Infrastructure Health</h2>
              <p className="mt-0.5 text-xs text-slate-400">Live status & resource load across managed nodes</p>
            </div>
            <button
              onClick={() => navigate('infrastructure')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
            >
              Inventory <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="space-y-2.5">
            {servers.slice(0, 6).map((srv) => (
              <button
                key={srv.id}
                onClick={() => navigate('infrastructure', { selectedId: srv.id })}
                className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#0E1525] px-3 py-2.5 text-left transition-colors hover:border-slate-700 hover:bg-[#131D31]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-mono text-xs font-medium text-slate-100">
                      {srv.hostname}
                    </span>
                    <StatusBadge status={srv.status} />
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">
                    {srv.ip} · {srv.os}
                  </p>
                </div>
                <div className="hidden sm:flex items-center gap-4 shrink-0">
                  <div className="w-20">
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                      <span>CPU</span>
                      <span className="tabular-nums">{srv.cpuPercent}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-800">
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
                  </div>
                  <div className="w-20">
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                      <span>MEM</span>
                      <span className="tabular-nums">{srv.memoryPercent}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          srv.memoryPercent > 80 ? 'bg-cyan-400' : 'bg-cyan-500/80'
                        }`}
                        style={{ width: `${srv.memoryPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Row: Recent Alerts + Recent ANOW! Executions */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <section className="panel-card overflow-hidden xl:col-span-6">
          <div className="flex items-center justify-between border-b border-slate-800/90 px-5 py-3.5">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Recent Alerts & Incidents</h2>
              <p className="text-[11px] text-slate-500">Latest correlated incidents awaiting triage</p>
            </div>
            <button
              onClick={() => navigate('incidents')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
            >
              All incidents <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0D1424] text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">ID</th>
                  <th className="px-4 py-2.5 font-medium">Category / Source</th>
                  <th className="px-4 py-2.5 font-medium">Severity</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {recentAlerts.map((inc) => (
                  <tr
                    key={inc.id}
                    onClick={() => navigate('incidents', { selectedId: inc.id })}
                    className="cursor-pointer transition-colors hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                      {inc.id}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-200">{inc.category}</div>
                      <div className="font-mono text-[10px] text-slate-500">
                        {inc.sourceIp} → {inc.targetServer}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <SeverityBadge severity={inc.severity} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={inc.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel-card overflow-hidden xl:col-span-6">
          <div className="flex items-center justify-between border-b border-slate-800/90 px-5 py-3.5">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Recent ANOW! Executions</h2>
              <p className="text-[11px] text-slate-500">Simulated workload automation runs</p>
            </div>
            <button
              onClick={() => navigate('executions')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
            >
              History <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0D1424] text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Run ID</th>
                  <th className="px-4 py-2.5 font-medium">Workflow</th>
                  <th className="px-4 py-2.5 font-medium">Duration</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {recentRuns.map((run) => (
                  <tr
                    key={run.id}
                    onClick={() => navigate('executions', { selectedId: run.id })}
                    className="cursor-pointer transition-colors hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                      {run.id}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-200">{run.workflow}</div>
                      <div className="text-[10px] text-slate-500">
                        {run.trigger} · {formatRelativeTime(run.startTime)}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
                      {formatDuration(run.durationSec)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={run.status} pulse />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
