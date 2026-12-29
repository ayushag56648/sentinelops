import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calendar, Download, Filter, Server, ShieldAlert } from 'lucide-react';
import { useSoc } from '../context/SocContext';
import { PageHeader } from '../components/common/PageHeader';
import { EVENTS_SERIES_30D, TOP_SUSPICIOUS_IPS } from '../data/mockData';
import { downloadCsv, formatNumber } from '../utils/format';

const ChartTooltipStyle = {
  backgroundColor: '#0E1525',
  border: '1px solid #293548',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#E2E8F0',
};

export const ReportsAnalyticsPage: React.FC = () => {
  const { threats, incidents, navigate, pushToast } = useSoc();
  const [reportMode, setReportMode] = useState<'daily' | 'weekly'>('daily');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-29');

  const applyPreset = (days: number) => {
    setEndDate('2026-12-29');
    if (days === 7) setStartDate('2026-12-23');
    else if (days === 14) setStartDate('2026-12-15');
    else setStartDate('2026-12-01');
  };

  const filteredSeries = useMemo(() => {
    const base = EVENTS_SERIES_30D.filter((pt) => pt.date >= startDate && pt.date <= endDate);
    if (reportMode === 'daily') return base;

    // Aggregate into weekly buckets
    const buckets: Array<{ label: string; totalEvents: number; authFailures: number; threats: number; incidents: number }> = [];
    for (let i = 0; i < base.length; i += 3) {
      const slice = base.slice(i, i + 3);
      buckets.push({
        label: `${slice[0].label}–${slice[slice.length - 1].label}`,
        totalEvents: slice.reduce((a, p) => a + p.totalEvents, 0),
        authFailures: slice.reduce((a, p) => a + p.authFailures, 0),
        threats: slice.reduce((a, p) => a + p.threats, 0),
        incidents: slice.reduce((a, p) => a + p.incidents, 0),
      });
    }
    return buckets;
  }, [startDate, endDate, reportMode]);

  const totals = useMemo(() => {
    const raw = EVENTS_SERIES_30D.filter((pt) => pt.date >= startDate && pt.date <= endDate);
    return {
      events: raw.reduce((a, p) => a + p.totalEvents, 0),
      authFailures: raw.reduce((a, p) => a + p.authFailures, 0),
      threats: raw.reduce((a, p) => a + p.threats, 0),
      incidents: raw.reduce((a, p) => a + p.incidents, 0),
    };
  }, [startDate, endDate]);

  const mostTargetedServers = useMemo(() => {
    const map = new Map<string, { server: string; events: number; threats: number }>();
    threats.forEach((t) => {
      const existing = map.get(t.affectedServer) ?? { server: t.affectedServer, events: 0, threats: 0 };
      existing.events += t.eventCount;
      existing.threats += 1;
      map.set(t.affectedServer, existing);
    });
    return Array.from(map.values()).sort((a, b) => b.events - a.events);
  }, [threats]);

  const categoryDistribution = useMemo(() => {
    const map = new Map<string, number>();
    threats.forEach((t) => {
      map.set(t.category, (map.get(t.category) ?? 0) + t.eventCount);
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({
        name: name
          .replace('Suspicious Login Attempts', 'Susp. Logins')
          .replace('Privilege Escalation', 'Priv. Esc.')
          .replace('Unusual Login Activity', 'Unusual')
          .replace('Repeated Auth Failures', 'Auth Fail'),
        fullName: name,
        value,
      }))
      .sort((a, b) => b.value - a.value);
  }, [threats]);

  const handleExportCsv = () => {
    const headers = [
      'Period',
      'Total Events Analyzed',
      'Authentication Failures',
      'Threats Detected',
      'Incidents Escalated',
    ];
    const rows = filteredSeries.map((pt) => [
      pt.label,
      pt.totalEvents,
      pt.authFailures,
      pt.threats,
      pt.incidents,
    ]);
    rows.push([]);
    rows.push(['--- Top Suspicious IPs ---', 'Origin', 'Attempts', 'Risk Score', 'Tag']);
    TOP_SUSPICIOUS_IPS.forEach((ip) => {
      rows.push([ip.ip, ip.country, ip.attempts, ip.riskScore, ip.tag]);
    });
    rows.push([]);
    rows.push(['--- Active Incidents Snapshot ---', 'Category', 'Severity', 'Source IP', 'Status']);
    incidents.forEach((inc) => {
      rows.push([inc.id, inc.category, inc.severity, inc.sourceIp, inc.status]);
    });

    const filename = `sentinelops-report-${reportMode}-${startDate}-to-${endDate}.csv`;
    downloadCsv(filename, headers, rows);
    pushToast('CSV report downloaded', 'success', filename);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Reports & Analytics"
        description="Executive security trends, targeted hosts, suspicious IP attribution, and real CSV report export."
        actions={
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-1.5 text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-500/25"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        }
      />

      {/* Date Range & Daily/Weekly Controls */}
      <div className="panel-card p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            <Calendar className="h-3.5 w-3.5 text-cyan-400" /> Date range:
          </span>
          <input
            type="date"
            value={startDate}
            min="2026-12-01"
            max={endDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-8 rounded-lg border border-slate-800 bg-[#0E1525] px-2.5 font-mono text-[11px] text-slate-200 outline-none focus:border-blue-500/50"
          />
          <span className="text-slate-500">to</span>
          <input
            type="date"
            value={endDate}
            min={startDate}
            max="2026-12-29"
            onChange={(e) => setEndDate(e.target.value)}
            className="h-8 rounded-lg border border-slate-800 bg-[#0E1525] px-2.5 font-mono text-[11px] text-slate-200 outline-none focus:border-blue-500/50"
          />
          <div className="hidden sm:flex items-center gap-1 ml-1">
            {[7, 14, 30].map((d) => (
              <button
                key={d}
                onClick={() => applyPreset(d)}
                className="rounded-md border border-slate-800 bg-[#0E1525] px-2 py-1 text-[11px] text-slate-400 hover:border-slate-700 hover:text-slate-200"
              >
                {d}d
              </button>
            ))}
          </div>
        </div>

        <div className="inline-flex rounded-lg border border-slate-800 bg-[#0E1525] p-0.5 text-xs">
          <button
            onClick={() => setReportMode('daily')}
            className={`rounded-md px-3 py-1 font-medium transition-colors ${
              reportMode === 'daily'
                ? 'bg-blue-500/20 text-blue-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Daily Report
          </button>
          <button
            onClick={() => setReportMode('weekly')}
            className={`rounded-md px-3 py-1 font-medium transition-colors ${
              reportMode === 'weekly'
                ? 'bg-blue-500/20 text-blue-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Weekly Rollup
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          { label: 'Total Events Analyzed', value: formatNumber(totals.events), accent: 'text-slate-100' },
          { label: 'Authentication Failures', value: formatNumber(totals.authFailures), accent: 'text-cyan-300' },
          { label: 'Threats Detected', value: formatNumber(totals.threats), accent: 'text-amber-300' },
          { label: 'Incidents Escalated', value: formatNumber(totals.incidents), accent: 'text-rose-300' },
        ].map((card) => (
          <div key={card.label} className="panel-card p-4">
            <div className="text-xs text-slate-400">{card.label}</div>
            <div className={`mt-1.5 tabular-nums text-2xl font-semibold ${card.accent}`}>
              {card.value}
            </div>
            <div className="mt-1 text-[10px] text-slate-500 font-mono">
              {startDate} → {endDate}
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <section className="panel-card p-5 xl:col-span-7">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-100">
              Detection Trends ({reportMode === 'daily' ? 'Daily' : 'Weekly'})
            </h2>
            <p className="text-xs text-slate-400">
              Threats flagged and incidents escalated inside selected date window
            </p>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="repThreat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={ChartTooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="threats"
                  name="Threats Detected"
                  stroke="#22D3EE"
                  strokeWidth={2}
                  fill="url(#repThreat)"
                />
                <Area
                  type="monotone"
                  dataKey="incidents"
                  name="Incidents"
                  stroke="#F43F5E"
                  strokeWidth={2}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel-card p-5 xl:col-span-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-100">Category Distribution</h2>
            <p className="text-xs text-slate-400">Matched events grouped by threat category</p>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryDistribution} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={ChartTooltipStyle} />
                <Bar dataKey="value" name="Matched Events" radius={[4, 4, 0, 0]} barSize={24}>
                  {categoryDistribution.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? '#06B6D4' : '#3B82F6'} fillOpacity={1 - i * 0.1} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Top Suspicious IPs */}
        <section className="panel-card overflow-hidden xl:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-800/90 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-slate-100">Top Suspicious IPs</h2>
            </div>
            <span className="text-[11px] text-slate-500">Click to filter logs</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0D1424] text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">IP Address</th>
                  <th className="px-3 py-2.5 font-medium">Origin / Classification</th>
                  <th className="px-3 py-2.5 font-medium text-right">Attempts</th>
                  <th className="px-4 py-2.5 font-medium">Risk Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {TOP_SUSPICIOUS_IPS.map((row) => (
                  <tr
                    key={row.ip}
                    onClick={() => navigate('logs', { ipFilter: row.ip })}
                    className="cursor-pointer transition-colors hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-2.5 font-mono text-[11px] text-cyan-300 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        {row.ip} <Filter className="h-2.5 w-2.5 opacity-60" />
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="text-slate-200">{row.tag}</div>
                      <div className="text-[10px] text-slate-500">{row.country}</div>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-[11px] text-slate-200 tabular-nums">
                      {row.attempts}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 rounded-full bg-slate-800">
                          <div
                            className={`h-full rounded-full ${
                              row.riskScore >= 90
                                ? 'bg-rose-400'
                                : row.riskScore >= 80
                                  ? 'bg-amber-400'
                                  : 'bg-sky-400'
                            }`}
                            style={{ width: `${row.riskScore}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-slate-300 tabular-nums">
                          {row.riskScore}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Most Targeted Servers */}
        <section className="panel-card p-5 xl:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <Server className="h-4 w-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-slate-100">Most Targeted Servers</h2>
          </div>
          <div className="space-y-3">
            {mostTargetedServers.map((srv) => {
              const maxEvents = mostTargetedServers[0]?.events || 1;
              const pct = Math.round((srv.events / maxEvents) * 100);
              return (
                <div key={srv.server} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-200">{srv.server}</span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      <strong className="text-slate-200">{srv.events}</strong> events · {srv.threats}{' '}
                      finding{srv.threats === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
