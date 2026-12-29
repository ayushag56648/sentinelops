import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  FileInput,
  GitBranch,
  Info,
  Loader2,
  Play,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Workflow,
} from 'lucide-react';
import { useSoc } from '../context/SocContext';
import { PageHeader } from '../components/common/PageHeader';
import { StatusBadge } from '../components/common/Badges';
import { Drawer } from '../components/common/Drawer';
import { POC_USE_CASES } from '../data/mockData';
import type { PipelineStage, PipelineStageStatus, PocUseCase } from '../types/soc';
import { formatTimestamp } from '../utils/format';

const STAGE_STYLES: Record<
  PipelineStageStatus,
  { border: string; bg: string; icon: React.ReactNode; connector: string }
> = {
  Completed: {
    border: 'border-emerald-500/35 hover:border-emerald-400/60',
    bg: 'bg-emerald-500/[0.06]',
    icon: <CheckCircle2 className="h-4 w-4 text-emerald-400" />,
    connector: 'bg-emerald-500/50',
  },
  Running: {
    border: 'border-blue-500/50 hover:border-blue-400/70',
    bg: 'bg-blue-500/[0.09]',
    icon: <Loader2 className="h-4 w-4 text-blue-400 animate-spin" />,
    connector: 'bg-blue-500/50',
  },
  Pending: {
    border: 'border-slate-700/80 hover:border-slate-600',
    bg: 'bg-[#0E1525]',
    icon: <Clock className="h-4 w-4 text-slate-400" />,
    connector: 'bg-slate-700/70',
  },
  Failed: {
    border: 'border-rose-500/45 hover:border-rose-400/70',
    bg: 'bg-rose-500/[0.07]',
    icon: <AlertCircle className="h-4 w-4 text-rose-400" />,
    connector: 'bg-rose-500/50',
  },
};

const POC_ICONS: Record<string, React.ElementType> = {
  'poc-1': FileInput,
  'poc-2': Sliders,
  'poc-3': Cpu,
  'poc-4': GitBranch,
  'poc-5': RefreshCw,
  'poc-6': ShieldCheck,
};

export const AutomationWorkflowsPage: React.FC = () => {
  const { pipelineStages, isSimulatingPipeline, simulatePipelineRun, navigate } = useSoc();
  const [selectedStageId, setSelectedStageId] = useState<string>(pipelineStages[0]?.id ?? 'stg-1');
  const [activePoc, setActivePoc] = useState<PocUseCase | null>(null);

  const selectedStage: PipelineStage =
    pipelineStages.find((s) => s.id === selectedStageId) ?? pipelineStages[0];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Automation Workflows"
        description="Simulated Beta Systems ANOW! Automate orchestration linking Python threat detection scripts to SOC response pipelines."
        badge={
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-medium text-amber-300">
            <Workflow className="h-3 w-3" /> ANOW! Integration: Pending
          </span>
        }
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('executions')}
              className="rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              Execution History
            </button>
            <button
              onClick={simulatePipelineRun}
              disabled={isSimulatingPipeline}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-500/20 px-3.5 py-1.5 text-xs font-medium text-blue-100 transition-colors hover:bg-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSimulatingPipeline ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Simulating Run...
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Simulate Pipeline Run
                </>
              )}
            </button>
          </div>
        }
      />

      {/* Framing notice */}
      <div className="flex items-start gap-3 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.05] px-4 py-3 text-xs text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
        <div>
          <strong className="font-semibold text-slate-100">Simulated Frontend Prototype:</strong>{' '}
          This view models the planned architecture connecting local Python log parsing and threat
          detection workers with <strong>Beta Systems ANOW! Automate</strong> job orchestration.
          Live controller API binding is pending; clicking{' '}
          <span className="font-mono text-cyan-300">Simulate Pipeline Run</span> steps through all
          6 stages locally and logs a synthetic execution entry.
        </div>
      </div>

      {/* 6-Stage Interactive Pipeline */}
      <section className="panel-card p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              End-to-End SOC Threat Pipeline (6 Stages)
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Select any stage to inspect execution bindings, variables, and artifact handoffs
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Completed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-400" /> Running
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-slate-500" /> Pending
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-400" /> Failed
            </span>
          </div>
        </div>

        {/* Pipeline Graph */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {pipelineStages.map((stage, idx) => {
            const st = STAGE_STYLES[stage.status];
            const isSelected = selectedStage.id === stage.id;
            return (
              <div key={stage.id} className="relative flex items-stretch">
                <button
                  onClick={() => setSelectedStageId(stage.id)}
                  className={`flex w-full flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${st.border} ${st.bg} ${
                    isSelected ? 'ring-1 ring-cyan-400/60' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Stage {stage.order}
                      </span>
                      {st.icon}
                    </div>
                    <h3 className="mt-2 text-xs font-semibold text-slate-100 leading-snug">
                      {stage.name}
                    </h3>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-800/70 space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-500">Status</span>
                      <StatusBadge status={stage.status} pulse />
                    </div>
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-500">Duration</span>
                      <span className="font-mono text-slate-300 tabular-nums">
                        {stage.durationMs > 0 ? `${(stage.durationMs / 1000).toFixed(2)}s` : '—'}
                      </span>
                    </div>
                  </div>
                </button>
                {idx < pipelineStages.length - 1 && (
                  <div className="hidden xl:flex items-center -mx-1.5 z-10 pointer-events-none">
                    <ArrowRight className="h-3.5 w-3.5 text-slate-600" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Selected Stage Inspector */}
        {selectedStage && (
          <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                  STAGE 0{selectedStage.order}
                </span>
                <h3 className="text-sm font-semibold text-slate-100">{selectedStage.name}</h3>
                <StatusBadge status={selectedStage.status} pulse />
              </div>
              <p className="text-xs leading-relaxed text-slate-300">{selectedStage.description}</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                <div className="rounded-lg border border-slate-800/80 bg-[#111827] px-3 py-2">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Engine</div>
                  <div className="mt-0.5 text-[11px] text-slate-200">{selectedStage.engine}</div>
                </div>
                <div className="rounded-lg border border-slate-800/80 bg-[#111827] px-3 py-2">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">
                    Script / Job Binding
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-cyan-300 break-all">
                    {selectedStage.scriptOrJob}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800/80 bg-[#111827] px-3 py-2">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">
                    Input Artifact
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-300 break-all">
                    {selectedStage.inputArtifact}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800/80 bg-[#111827] px-3 py-2">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">
                    Output Artifact
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-300 break-all">
                    {selectedStage.outputArtifact}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-3">
              <div>
                <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  ANOW! Runtime Variables
                </h4>
                <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3 font-mono text-[11px] space-y-1">
                  {Object.entries(selectedStage.parameters).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-2">
                      <span className="text-blue-300">{k}</span>
                      <span className="text-slate-300 text-right truncate">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#111827] px-3 py-2.5 text-[11px]">
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                  <span>Latest Execution Output</span>
                  <span className="font-mono">{formatTimestamp(selectedStage.lastRun)}</span>
                </div>
                <p className="text-slate-300">{selectedStage.lastMessage}</p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 6 PoC Use Cases */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            ANOW! Automate PoC Use Cases
          </h2>
          <p className="text-xs text-slate-400">
            All 6 enterprise orchestration capabilities demonstrated in this simulated SOC workflow prototype
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {POC_USE_CASES.map((poc) => {
            const Icon = POC_ICONS[poc.id] ?? Workflow;
            return (
              <button
                key={poc.id}
                onClick={() => setActivePoc(poc)}
                className="panel-card-interactive flex flex-col justify-between p-5 text-left"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-blue-500/25 bg-blue-500/10 text-cyan-400">
                      <Icon className="h-4 w-4" />
                    </div>
                    <StatusBadge status={poc.status} />
                  </div>
                  <h3 className="mt-3.5 text-sm font-semibold text-slate-100">{poc.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{poc.subtitle}</p>
                  <p className="mt-3 text-xs leading-relaxed text-slate-300 line-clamp-3">
                    {poc.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-[11px]">
                  <div>
                    <span className="text-slate-500">{poc.metricsLabel}: </span>
                    <span className="font-mono font-medium text-cyan-300">{poc.metricsValue}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-blue-300 font-medium">
                    Details <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* PoC Detail Drawer */}
      <Drawer
        open={activePoc !== null}
        onClose={() => setActivePoc(null)}
        title={activePoc?.title ?? ''}
        subtitle={activePoc ? `${activePoc.anowFeature} · ${activePoc.pythonComponent}` : ''}
        badge={activePoc ? <StatusBadge status={activePoc.status} /> : undefined}
      >
        {activePoc && (
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">
              <p className="text-sm leading-relaxed text-slate-200">{activePoc.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#111827] px-3 py-2">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">
                  Trigger Mechanism
                </div>
                <div className="mt-0.5 text-slate-200">{activePoc.triggerType}</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#111827] px-3 py-2">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">
                  {activePoc.metricsLabel}
                </div>
                <div className="mt-0.5 font-mono text-cyan-300">{activePoc.metricsValue}</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#111827] px-3 py-2">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">
                  ANOW! Capability
                </div>
                <div className="mt-0.5 text-slate-200">{activePoc.anowFeature}</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#111827] px-3 py-2">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">
                  Python Worker
                </div>
                <div className="mt-0.5 font-mono text-blue-300">{activePoc.pythonComponent}</div>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Simulated Orchestration Flow
              </h3>
              <ol className="space-y-2">
                {activePoc.sampleWorkflowSteps.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 rounded-lg border border-slate-800/80 bg-[#111827] px-3 py-2.5 text-xs text-slate-200"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/15 font-mono text-[10px] font-semibold text-blue-300">
                      {i + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-lg border border-amber-500/20 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-amber-200">
              {activePoc.integrationNote}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
