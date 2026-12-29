import React, { useState } from 'react';
import {
  Bell,
  Info,
  RotateCcw,
  Save,
  Shield,
  Sliders,
  Workflow,
} from 'lucide-react';
import { useSoc } from '../context/SocContext';
import { PageHeader } from '../components/common/PageHeader';
import { INITIAL_SETTINGS } from '../data/mockData';
import type { Severity, SocSettings } from '../types/soc';

const Toggle: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}> = ({ checked, onChange, label, description }) => (
  <div className="flex items-center justify-between gap-4 py-2.5">
    <div>
      <div className="text-xs font-medium text-slate-200">{label}</div>
      {description && <div className="text-[11px] text-slate-500">{description}</div>}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
        checked ? 'border-cyan-500/50 bg-cyan-500/30' : 'border-slate-700 bg-slate-800'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-4' : 'translate-x-0.5'
        }`}
      />
    </button>
  </div>
);

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, resetSettings } = useSoc();
  const [draft, setDraft] = useState<SocSettings>(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(draft);
  };

  const handleReset = () => {
    resetSettings();
    setDraft(INITIAL_SETTINGS);
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 animate-fade-in">
      <PageHeader
        title="Settings & Thresholds"
        description="Configure simulated detection thresholds, monitoring options, alert channels, and ANOW! Automate workflow parameters."
        actions={
          <>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Restore Defaults
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-500/20 px-4 py-1.5 text-xs font-medium text-blue-100 hover:bg-blue-500/30"
            >
              <Save className="h-3.5 w-3.5" /> Save Settings
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Detection / Brute-Force Thresholds */}
        <section className="panel-card p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <Shield className="h-4 w-4 text-rose-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Detection & Brute-Force Thresholds
              </h2>
              <p className="text-[11px] text-slate-500">
                Parameters passed as runtime variables into Python detection scripts
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            <div>
              <label className="mb-1 block text-slate-300">SSH Brute-Force Max Attempts</label>
              <input
                type="number"
                min={3}
                max={100}
                value={draft.detection.bruteForceThreshold}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    detection: { ...d.detection, bruteForceThreshold: Number(e.target.value) },
                  }))
                }
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 font-mono text-slate-100 outline-none focus:border-blue-500/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-300">Sliding Window (minutes)</label>
              <input
                type="number"
                min={1}
                max={60}
                value={draft.detection.bruteForceWindowMinutes}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    detection: { ...d.detection, bruteForceWindowMinutes: Number(e.target.value) },
                  }))
                }
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 font-mono text-slate-100 outline-none focus:border-blue-500/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-300">Sudo Failure Threshold</label>
              <input
                type="number"
                min={1}
                max={20}
                value={draft.detection.sudoFailureThreshold}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    detection: { ...d.detection, sudoFailureThreshold: Number(e.target.value) },
                  }))
                }
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 font-mono text-slate-100 outline-none focus:border-blue-500/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-300">Suspicious IP Score Cutoff</label>
              <input
                type="number"
                min={10}
                max={100}
                value={draft.detection.suspiciousIpScoreThreshold}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    detection: { ...d.detection, suspiciousIpScoreThreshold: Number(e.target.value) },
                  }))
                }
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 font-mono text-slate-100 outline-none focus:border-blue-500/50"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-800/70 pt-1">
            <Toggle
              checked={draft.detection.autoCreateIncidentOnCritical}
              onChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  detection: { ...d.detection, autoCreateIncidentOnCritical: v },
                }))
              }
              label="Auto-create incident on Critical threat"
              description="Automatically draft an Open incident when Critical rule matches"
            />
            <Toggle
              checked={draft.detection.flagOffHoursLogin}
              onChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  detection: { ...d.detection, flagOffHoursLogin: v },
                }))
              }
              label="Flag off-hours root/privileged logins"
              description={`Window: ${draft.detection.offHoursStart}–${draft.detection.offHoursEnd} UTC`}
            />
          </div>
        </section>

        {/* Monitoring Options */}
        <section className="panel-card p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <Sliders className="h-4 w-4 text-cyan-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Monitoring & Ingestion</h2>
              <p className="text-[11px] text-slate-500">
                Log sources, retention policies, and collector batch size
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
            <div>
              <label className="mb-1 block text-slate-300">Retention (days)</label>
              <input
                type="number"
                min={7}
                max={365}
                value={draft.monitoring.logRetentionDays}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    monitoring: { ...d.monitoring, logRetentionDays: Number(e.target.value) },
                  }))
                }
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 font-mono text-slate-100 outline-none focus:border-blue-500/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-300">Refresh (sec)</label>
              <input
                type="number"
                min={5}
                max={300}
                value={draft.monitoring.refreshIntervalSec}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    monitoring: { ...d.monitoring, refreshIntervalSec: Number(e.target.value) },
                  }))
                }
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 font-mono text-slate-100 outline-none focus:border-blue-500/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-300">Max Batch Size</label>
              <input
                type="number"
                min={100}
                max={50000}
                value={draft.monitoring.maxBatchSize}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    monitoring: { ...d.monitoring, maxBatchSize: Number(e.target.value) },
                  }))
                }
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 font-mono text-slate-100 outline-none focus:border-blue-500/50"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-800/70 pt-1">
            <Toggle
              checked={draft.monitoring.collectAuthLogs}
              onChange={(v) =>
                setDraft((d) => ({ ...d, monitoring: { ...d.monitoring, collectAuthLogs: v } }))
              }
              label="Collect Linux auth logs (/var/log/auth.log)"
            />
            <Toggle
              checked={draft.monitoring.collectSystemLogs}
              onChange={(v) =>
                setDraft((d) => ({ ...d, monitoring: { ...d.monitoring, collectSystemLogs: v } }))
              }
              label="Collect system logs (/var/log/syslog, journald)"
            />
            <Toggle
              checked={draft.monitoring.collectAppLogs}
              onChange={(v) =>
                setDraft((d) => ({ ...d, monitoring: { ...d.monitoring, collectAppLogs: v } }))
              }
              label="Collect application & reverse proxy logs (nginx, python)"
            />
          </div>
        </section>

        {/* Notifications */}
        <section className="panel-card p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <Bell className="h-4 w-4 text-amber-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Notifications & Dispatch</h2>
              <p className="text-[11px] text-slate-500">
                Simulated alert channels triggered from the Alert Generation stage
              </p>
            </div>
          </div>

          <div className="text-xs">
            <label className="mb-1 block text-slate-300">Minimum Severity for Alerts</label>
            <select
              value={draft.notifications.minSeverity}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  notifications: { ...d.notifications, minSeverity: e.target.value as Severity },
                }))
              }
              className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 text-slate-100 outline-none focus:border-blue-500/50"
            >
              <option value="Critical">Critical only</option>
              <option value="High">High & Critical</option>
              <option value="Medium">Medium and above</option>
              <option value="Low">All severities</option>
            </select>
          </div>

          <div className="divide-y divide-slate-800/70">
            <Toggle
              checked={draft.notifications.emailEnabled}
              onChange={(v) =>
                setDraft((d) => ({ ...d, notifications: { ...d.notifications, emailEnabled: v } }))
              }
              label="Email Digest & Alerts"
              description={draft.notifications.emailRecipients}
            />
            <Toggle
              checked={draft.notifications.slackEnabled}
              onChange={(v) =>
                setDraft((d) => ({ ...d, notifications: { ...d.notifications, slackEnabled: v } }))
              }
              label="Slack Webhook Integration"
              description={`Channel: ${draft.notifications.slackChannel}`}
            />
            <Toggle
              checked={draft.notifications.pagerDutyEnabled}
              onChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  notifications: { ...d.notifications, pagerDutyEnabled: v },
                }))
              }
              label="PagerDuty On-Call Escalation"
              description="Reserved for live Critical production outages"
            />
          </div>
        </section>

        {/* ANOW! Parameters */}
        <section className="panel-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Workflow className="h-4 w-4 text-blue-400" />
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  ANOW! Automate Parameters
                </h2>
                <p className="text-[11px] text-slate-500">
                  Placeholder endpoint & agent bindings (integration pending)
                </p>
              </div>
            </div>
            <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
              Pending
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="mb-1 block text-slate-300">Controller Endpoint (Placeholder)</label>
              <input
                type="text"
                value={draft.anow.controllerEndpoint}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, anow: { ...d.anow, controllerEndpoint: e.target.value } }))
                }
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 font-mono text-[11px] text-slate-200 outline-none focus:border-blue-500/50"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-slate-300">Default Agent Group</label>
                <input
                  type="text"
                  value={draft.anow.agentGroup}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, anow: { ...d.anow, agentGroup: e.target.value } }))
                  }
                  className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 font-mono text-[11px] text-slate-200 outline-none focus:border-blue-500/50"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-300">File Trigger Watch Path</label>
                <input
                  type="text"
                  value={draft.anow.fileTriggerPath}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, anow: { ...d.anow, fileTriggerPath: e.target.value } }))
                  }
                  className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 font-mono text-[11px] text-slate-200 outline-none focus:border-blue-500/50"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-300">Execution Timeout (sec)</label>
                <input
                  type="number"
                  min={30}
                  max={3600}
                  value={draft.anow.executionTimeoutSec}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      anow: { ...d.anow, executionTimeoutSec: Number(e.target.value) },
                    }))
                  }
                  className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 font-mono text-[11px] text-slate-200 outline-none focus:border-blue-500/50"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-300">Max Retry Attempts</label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={draft.anow.retryAttempts}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      anow: { ...d.anow, retryAttempts: Number(e.target.value) },
                    }))
                  }
                  className="h-9 w-full rounded-lg border border-slate-800 bg-[#0E1525] px-3 font-mono text-[11px] text-slate-200 outline-none focus:border-blue-500/50"
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* App Info */}
      <section className="panel-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <Info className="h-4 w-4 text-cyan-400" />
          <h2 className="text-sm font-semibold text-slate-100">Application Information</h2>
        </div>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          {[
            ['Platform', 'SentinelOps Enterprise SOC'],
            ['Version', '1.0.0-poc (Frontend Prototype)'],
            ['Stack', 'React 19 · TypeScript · Tailwind · Recharts'],
            ['Data Mode', 'DEMO / Simulated Local State (No Backend)'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-slate-800/80 bg-[#0E1525] px-3.5 py-2.5">
              <dt className="text-[10px] uppercase tracking-wider text-slate-500">{k}</dt>
              <dd className="mt-0.5 text-slate-200">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
    </form>
  );
};
