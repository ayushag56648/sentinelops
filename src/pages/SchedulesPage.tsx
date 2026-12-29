import React, { useState } from 'react';
import {
  CalendarClock,
  Edit3,
  Pause,
  Play,
  Plus,
  Trash2,
  Zap,
} from 'lucide-react';
import { useSoc } from '../context/SocContext';
import { PageHeader } from '../components/common/PageHeader';
import { StatusBadge } from '../components/common/Badges';
import { Modal } from '../components/common/Drawer';
import type { ScheduledJob, ScheduleFrequency, ScheduleStatus } from '../types/soc';
import { formatShortTime } from '../utils/format';

const FREQUENCY_CRON: Record<ScheduleFrequency, string> = {
  'Every 5 minutes': '*/5 * * * *',
  'Every 15 minutes': '*/15 * * * *',
  Hourly: '0 * * * *',
  Daily: '0 6 * * *',
  Weekly: '0 2 * * 0',
};

const WORKFLOW_OPTIONS = [
  'SOC Threat Detection Pipeline',
  'Windows & Linux Cross-OS Sync',
  'Threat Intel Feed Sync',
  'Hourly Security Digest Export',
  'Daily Compliance Report',
  'Log Archive Retention Cleanup',
];

interface FormState {
  name: string;
  description: string;
  workflow: string;
  frequency: ScheduleFrequency;
  cron: string;
  targetGroup: string;
  status: ScheduleStatus;
  nextRun: string;
}

const DEFAULT_FORM: FormState = {
  name: '',
  description: '',
  workflow: WORKFLOW_OPTIONS[0],
  frequency: 'Hourly',
  cron: '0 * * * *',
  targetGroup: 'lin-prod-*',
  status: 'Active',
  nextRun: '2026-12-29T18:00:00Z',
};

export const SchedulesPage: React.FC = () => {
  const {
    schedules,
    createSchedule,
    updateSchedule,
    toggleScheduleStatus,
    deleteSchedule,
    runScheduleNow,
  } = useSoc();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<ScheduledJob | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ScheduledJob | null>(null);
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);

  const openCreate = () => {
    setEditingJob(null);
    setForm(DEFAULT_FORM);
    setModalOpen(true);
  };

  const openEdit = (job: ScheduledJob) => {
    setEditingJob(job);
    setForm({
      name: job.name,
      description: job.description,
      workflow: job.workflow,
      frequency: job.frequency,
      cron: job.cron,
      targetGroup: job.targetGroup,
      status: job.status,
      nextRun: job.nextRun,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingJob) {
      updateSchedule(editingJob.id, {
        name: form.name.trim(),
        description: form.description.trim(),
        workflow: form.workflow,
        frequency: form.frequency,
        cron: form.cron.trim(),
        targetGroup: form.targetGroup.trim(),
        status: form.status,
        nextRun: form.nextRun,
      });
    } else {
      createSchedule({
        name: form.name.trim(),
        description: form.description.trim() || 'Scheduled SOC automation job.',
        workflow: form.workflow,
        frequency: form.frequency,
        cron: form.cron.trim(),
        targetGroup: form.targetGroup.trim() || 'all-managed-nodes',
        status: form.status,
        nextRun: form.nextRun,
      });
    }
    setModalOpen(false);
  };

  const activeCount = schedules.filter((s) => s.status === 'Active').length;
  const pausedCount = schedules.filter((s) => s.status === 'Paused').length;

  return (
    <div className="space-y-4 animate-fade-in">
      <PageHeader
        title="Recurring Schedules"
        description="Manage simulated ANOW! Automate calendar jobs for log analysis, feed updates, digests, and retention hygiene."
        actions={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-500/20 px-3.5 py-1.5 text-xs font-medium text-blue-100 hover:bg-blue-500/30"
          >
            <Plus className="h-3.5 w-3.5" /> New Schedule
          </button>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="panel-card p-3.5">
          <div className="text-xs text-slate-400">Total Scheduled Jobs</div>
          <div className="mt-1 tabular-nums text-2xl font-semibold text-slate-100">
            {schedules.length}
          </div>
        </div>
        <div className="panel-card p-3.5">
          <div className="text-xs text-slate-400">Active Jobs</div>
          <div className="mt-1 tabular-nums text-2xl font-semibold text-cyan-300">
            {activeCount}
          </div>
        </div>
        <div className="panel-card p-3.5">
          <div className="text-xs text-slate-400">Paused Jobs</div>
          <div className="mt-1 tabular-nums text-2xl font-semibold text-slate-300">
            {pausedCount}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="panel-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800/90 bg-[#0D1424] text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Job Name / Workflow</th>
                <th className="px-3 py-3 font-medium">Frequency</th>
                <th className="px-3 py-3 font-medium">Target Pool</th>
                <th className="px-3 py-3 font-medium">Next Run</th>
                <th className="px-3 py-3 font-medium">Last Run</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {schedules.map((job) => (
                <tr key={job.id} className="transition-colors hover:bg-slate-800/35">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <CalendarClock className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <div>
                        <div className="font-medium text-slate-100">{job.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {job.id} · {job.workflow}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <div className="text-slate-200">{job.frequency}</div>
                    <div className="font-mono text-[10px] text-slate-500">{job.cron}</div>
                  </td>
                  <td className="px-3 py-3 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                    {job.targetGroup}
                  </td>
                  <td className="px-3 py-3 font-mono text-[11px] text-slate-300 whitespace-nowrap tabular-nums">
                    {job.status === 'Paused' ? 'Paused' : formatShortTime(job.nextRun)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <div className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {job.lastRun === 'Never' ? 'Never' : formatShortTime(job.lastRun)}
                    </div>
                    <div className="mt-0.5">
                      <StatusBadge status={job.lastResult} />
                    </div>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <StatusBadge status={job.status} />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => runScheduleNow(job.id)}
                        title="Run now (simulated)"
                        className="rounded-md border border-slate-800 bg-[#0E1525] p-1.5 text-cyan-300 hover:border-cyan-500/40 hover:bg-cyan-500/10"
                      >
                        <Zap className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => toggleScheduleStatus(job.id)}
                        title={job.status === 'Active' ? 'Pause schedule' : 'Resume schedule'}
                        className="rounded-md border border-slate-800 bg-[#0E1525] p-1.5 text-slate-300 hover:border-slate-700 hover:text-white"
                      >
                        {job.status === 'Active' ? (
                          <Pause className="h-3.5 w-3.5" />
                        ) : (
                          <Play className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() => openEdit(job)}
                        title="Edit schedule"
                        className="rounded-md border border-slate-800 bg-[#0E1525] p-1.5 text-slate-300 hover:border-slate-700 hover:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(job)}
                        title="Delete schedule"
                        className="rounded-md border border-slate-800 bg-[#0E1525] p-1.5 text-rose-400 hover:border-rose-500/40 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingJob ? `Edit Schedule · ${editingJob.id}` : 'Create Recurring Schedule'}
        subtitle="Changes are persisted locally in the browser session."
        maxWidthClass="max-w-lg"
        footer={
          <>
            <button
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="schedule-form"
              className="rounded-lg border border-blue-500/40 bg-blue-500/20 px-4 py-1.5 text-xs font-medium text-blue-100 hover:bg-blue-500/30"
            >
              {editingJob ? 'Save Changes' : 'Create Schedule'}
            </button>
          </>
        }
      >
        <form id="schedule-form" onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-300">Job Name</label>
            <input
              required
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Nightly Auth Log Audit"
              className="h-9 w-full rounded-lg border border-slate-800 bg-[#070B14] px-3 text-slate-200 outline-none focus:border-blue-500/50"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-300">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Brief purpose of the recurring ANOW! job"
              className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3 py-2 text-slate-200 outline-none focus:border-blue-500/50 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-slate-300">Target Workflow</label>
              <select
                value={form.workflow}
                onChange={(e) => setForm((f) => ({ ...f, workflow: e.target.value }))}
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#070B14] px-3 text-slate-200 outline-none focus:border-blue-500/50"
              >
                {WORKFLOW_OPTIONS.map((wf) => (
                  <option key={wf} value={wf}>
                    {wf}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-300">Target Agent Pool</label>
              <input
                type="text"
                value={form.targetGroup}
                onChange={(e) => setForm((f) => ({ ...f, targetGroup: e.target.value }))}
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#070B14] px-3 font-mono text-slate-200 outline-none focus:border-blue-500/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-slate-300">Frequency</label>
              <select
                value={form.frequency}
                onChange={(e) => {
                  const freq = e.target.value as ScheduleFrequency;
                  setForm((f) => ({ ...f, frequency: freq, cron: FREQUENCY_CRON[freq] }));
                }}
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#070B14] px-3 text-slate-200 outline-none focus:border-blue-500/50"
              >
                {(Object.keys(FREQUENCY_CRON) as ScheduleFrequency[]).map((freq) => (
                  <option key={freq} value={freq}>
                    {freq}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-300">Cron Expression</label>
              <input
                type="text"
                value={form.cron}
                onChange={(e) => setForm((f) => ({ ...f, cron: e.target.value }))}
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#070B14] px-3 font-mono text-cyan-300 outline-none focus:border-blue-500/50"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-300">Initial Status</label>
            <div className="flex gap-2">
              {(['Active', 'Paused'] as ScheduleStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, status: st }))}
                  className={`flex-1 rounded-lg border px-3 py-2 font-medium transition-colors ${
                    form.status === st
                      ? 'border-cyan-500/40 bg-cyan-500/12 text-cyan-200'
                      : 'border-slate-800 bg-[#070B14] text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Delete Schedule"
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              onClick={() => setDeleteTarget(null)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                if (deleteTarget) deleteSchedule(deleteTarget.id);
                setDeleteTarget(null);
              }}
              className="rounded-lg border border-rose-500/40 bg-rose-500/20 px-4 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/30"
            >
              Delete
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-300">
          Remove recurring job{' '}
          <strong className="text-slate-100">{deleteTarget?.name}</strong> from the local
          schedule list?
        </p>
      </Modal>
    </div>
  );
};
