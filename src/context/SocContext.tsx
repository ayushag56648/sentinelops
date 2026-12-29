import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import {
  INITIAL_EXECUTIONS,
  INITIAL_INCIDENTS,
  INITIAL_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PIPELINE_STAGES,
  INITIAL_SCHEDULES,
  INITIAL_SERVERS,
  INITIAL_SETTINGS,
  INITIAL_THREATS,
} from '../data/mockData';
import type {
  ExecutionRecord,
  IncidentStatus,
  LogEntry,
  NotificationItem,
  PageId,
  PipelineStage,
  ScheduledJob,
  SecurityIncident,
  ServerNode,
  SocSettings,
  ThreatDetection,
  ThreatStatus,
} from '../types/soc';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

interface SocContextValue {
  activePage: PageId;
  navigate: (page: PageId, options?: { ipFilter?: string; searchQuery?: string; selectedId?: string }) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  logIpFilter: string;
  setLogIpFilter: (ip: string) => void;
  pendingSelectedId: string | null;
  clearPendingSelectedId: () => void;

  logs: LogEntry[];
  threats: ThreatDetection[];
  incidents: SecurityIncident[];
  servers: ServerNode[];
  pipelineStages: PipelineStage[];
  executions: ExecutionRecord[];
  schedules: ScheduledJob[];
  notifications: NotificationItem[];
  settings: SocSettings;

  // Incident actions
  updateIncidentStatus: (id: string, status: IncidentStatus) => void;
  markIncidentInvestigated: (id: string, investigated: boolean) => void;
  addIncidentNote: (id: string, content: string, author?: string) => void;

  // Threat actions
  updateThreatStatus: (id: string, status: ThreatStatus) => void;
  escalateThreatToIncident: (threatId: string) => string;

  // Schedule actions
  createSchedule: (job: Omit<ScheduledJob, 'id' | 'lastRun' | 'lastResult'>) => void;
  updateSchedule: (id: string, patch: Partial<ScheduledJob>) => void;
  toggleScheduleStatus: (id: string) => void;
  deleteSchedule: (id: string) => void;
  runScheduleNow: (id: string) => void;

  // Pipeline simulation
  isSimulatingPipeline: boolean;
  simulatePipelineRun: () => void;

  // Notification actions
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Settings actions
  updateSettings: (next: SocSettings) => void;
  resetSettings: () => void;

  // Toasts
  toasts: ToastMessage[];
  pushToast: (title: string, variant?: ToastMessage['variant'], description?: string) => void;
  dismissToast: (id: string) => void;
}

const SocContext = createContext<SocContextValue | null>(null);

export const SocProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<PageId>('overview');
  const [globalSearch, setGlobalSearch] = useState('');
  const [logIpFilter, setLogIpFilter] = useState('');
  const [pendingSelectedId, setPendingSelectedId] = useState<string | null>(null);

  const [logs] = useState<LogEntry[]>(INITIAL_LOGS);
  const [threats, setThreats] = useState<ThreatDetection[]>(INITIAL_THREATS);
  const [incidents, setIncidents] = useState<SecurityIncident[]>(INITIAL_INCIDENTS);
  const [servers] = useState<ServerNode[]>(INITIAL_SERVERS);
  const [pipelineStages, setPipelineStages] = useState<PipelineStage[]>(INITIAL_PIPELINE_STAGES);
  const [executions, setExecutions] = useState<ExecutionRecord[]>(INITIAL_EXECUTIONS);
  const [schedules, setSchedules] = useState<ScheduledJob[]>(INITIAL_SCHEDULES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [settings, setSettings] = useState<SocSettings>(INITIAL_SETTINGS);
  const [isSimulatingPipeline, setIsSimulatingPipeline] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const simTimersRef = useRef<number[]>([]);

  const pushToast = useCallback(
    (title: string, variant: ToastMessage['variant'] = 'info', description?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, variant, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback(
    (page: PageId, options?: { ipFilter?: string; searchQuery?: string; selectedId?: string }) => {
      setActivePage(page);
      if (options?.ipFilter !== undefined) {
        setLogIpFilter(options.ipFilter);
      }
      if (options?.searchQuery !== undefined) {
        setGlobalSearch(options.searchQuery);
      }
      if (options?.selectedId) {
        setPendingSelectedId(options.selectedId);
      } else {
        setPendingSelectedId(null);
      }
    },
    [],
  );

  const clearPendingSelectedId = useCallback(() => setPendingSelectedId(null), []);

  const updateIncidentStatus = useCallback(
    (id: string, status: IncidentStatus) => {
      const now = new Date().toISOString();
      setIncidents((prev) =>
        prev.map((inc) =>
          inc.id === id
            ? {
                ...inc,
                status,
                updatedAt: now,
                investigated: status === 'Investigating' || status === 'Contained' || status === 'Resolved' ? true : inc.investigated,
              }
            : inc,
        ),
      );
      pushToast(`Incident ${id} updated`, 'success', `Status changed to ${status}`);
    },
    [pushToast],
  );

  const markIncidentInvestigated = useCallback(
    (id: string, investigated: boolean) => {
      const now = new Date().toISOString();
      setIncidents((prev) =>
        prev.map((inc) =>
          inc.id === id
            ? {
                ...inc,
                investigated,
                updatedAt: now,
                notes: [
                  ...inc.notes,
                  {
                    id: `NOTE-${Date.now()}`,
                    author: 'SOC Analyst',
                    timestamp: now,
                    content: investigated
                      ? 'Marked incident as investigated.'
                      : 'Reopened investigation flag for further review.',
                  },
                ],
              }
            : inc,
        ),
      );
      pushToast(
        investigated ? `${id} marked investigated` : `${id} investigation reopened`,
        'info',
      );
    },
    [pushToast],
  );

  const addIncidentNote = useCallback(
    (id: string, content: string, author = 'SOC Analyst') => {
      const trimmed = content.trim();
      if (!trimmed) return;
      const now = new Date().toISOString();
      setIncidents((prev) =>
        prev.map((inc) =>
          inc.id === id
            ? {
                ...inc,
                updatedAt: now,
                notes: [
                  ...inc.notes,
                  {
                    id: `NOTE-${Date.now()}`,
                    author,
                    timestamp: now,
                    content: trimmed,
                  },
                ],
              }
            : inc,
        ),
      );
      pushToast('Investigation note added', 'success', `Appended to ${id}`);
    },
    [pushToast],
  );

  const updateThreatStatus = useCallback(
    (id: string, status: ThreatStatus) => {
      setThreats((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
      pushToast(`Threat ${id} updated`, 'success', `Marked as ${status}`);
    },
    [pushToast],
  );

  const escalateThreatToIncident = useCallback(
    (threatId: string) => {
      const threat = threats.find((t) => t.id === threatId);
      if (!threat) return '';
      if (threat.linkedIncidentId) {
        navigate('incidents', { selectedId: threat.linkedIncidentId });
        return threat.linkedIncidentId;
      }
      const nextNum = 85 + incidents.length;
      const newId = `INC-2026-0${nextNum}`;
      const now = new Date().toISOString();
      const newIncident: SecurityIncident = {
        id: newId,
        title: threat.title,
        category: threat.category,
        severity: threat.severity,
        sourceIp: threat.sourceIp,
        targetServer: threat.affectedServer,
        detectedAt: threat.lastSeen,
        updatedAt: now,
        status: 'Open',
        assignee: 'Elena Richter',
        investigated: false,
        relatedThreatId: threat.id,
        summary: threat.summary,
        notes: [
          {
            id: `NOTE-${Date.now()}`,
            author: 'SOC Analyst',
            timestamp: now,
            content: `Escalated directly from Threat Detection finding ${threat.id} (${threat.ruleName}).`,
          },
        ],
      };
      setIncidents((prev) => [newIncident, ...prev]);
      setThreats((prev) =>
        prev.map((t) => (t.id === threatId ? { ...t, linkedIncidentId: newId, status: 'Investigating' } : t)),
      );
      pushToast(`Created incident ${newId}`, 'success', `Escalated from ${threat.id}`);
      return newId;
    },
    [incidents.length, navigate, pushToast, threats],
  );

  const createSchedule = useCallback(
    (job: Omit<ScheduledJob, 'id' | 'lastRun' | 'lastResult'>) => {
      const id = `SCH-${String(schedules.length + 1).padStart(2, '0')}`;
      const created: ScheduledJob = {
        ...job,
        id,
        lastRun: 'Never',
        lastResult: 'Pending',
      };
      setSchedules((prev) => [created, ...prev]);
      pushToast('Schedule created', 'success', `${job.name} (${job.frequency})`);
    },
    [pushToast, schedules.length],
  );

  const updateSchedule = useCallback(
    (id: string, patch: Partial<ScheduledJob>) => {
      setSchedules((prev) => prev.map((j) => (j.id === id ? { ...j, ...patch } : j)));
      pushToast('Schedule updated', 'success', id);
    },
    [pushToast],
  );

  const toggleScheduleStatus = useCallback(
    (id: string) => {
      setSchedules((prev) =>
        prev.map((j) => {
          if (j.id !== id) return j;
          const next = j.status === 'Active' ? 'Paused' : 'Active';
          pushToast(`Schedule ${next.toLowerCase()}`, 'info', j.name);
          return { ...j, status: next };
        }),
      );
    },
    [pushToast],
  );

  const deleteSchedule = useCallback(
    (id: string) => {
      const target = schedules.find((j) => j.id === id);
      setSchedules((prev) => prev.filter((j) => j.id !== id));
      pushToast('Schedule removed', 'warning', target?.name ?? id);
    },
    [pushToast, schedules],
  );

  const runScheduleNow = useCallback(
    (id: string) => {
      const job = schedules.find((j) => j.id === id);
      if (!job) return;
      const now = new Date().toISOString();
      const exId = `EX-2026-${4822 + executions.length}`;
      const newExec: ExecutionRecord = {
        id: exId,
        workflow: job.workflow,
        trigger: 'Manual',
        initiatedBy: 'SOC Analyst (Schedule Override)',
        startTime: now,
        endTime: new Date(Date.now() + 9000).toISOString(),
        durationSec: 9,
        status: 'Completed',
        eventsAnalyzed: 984,
        threatsFound: 1,
        variables: {
          SCHEDULE_ID: job.id,
          TARGET_GROUP: job.targetGroup,
          MODE: 'SIMULATED_RUN',
        },
        stageLogs: [
          { stage: 'Trigger Dispatch', status: 'Completed', durationSec: 2, detail: `Dispatched to ${job.targetGroup}.` },
          { stage: 'Python Execution', status: 'Completed', durationSec: 5, detail: 'Processed 984 log events (1 alert).' },
          { stage: 'Report Storage', status: 'Completed', durationSec: 2, detail: 'Buffered output in simulated queue.' },
        ],
        outputPreview: `[INFO] Simulated manual run of schedule ${job.id}\n[OK] Execution ${exId} completed in 9s.`,
      };
      setExecutions((prev) => [newExec, ...prev]);
      setSchedules((prev) =>
        prev.map((j) => (j.id === id ? { ...j, lastRun: now, lastResult: 'Success' } : j)),
      );
      pushToast(`Executed ${job.name}`, 'success', `Logged as ${exId} in Execution History`);
    },
    [executions.length, pushToast, schedules],
  );

  const simulatePipelineRun = useCallback(() => {
    if (isSimulatingPipeline) return;
    simTimersRef.current.forEach((t) => window.clearTimeout(t));
    simTimersRef.current = [];
    setIsSimulatingPipeline(true);

    const runId = `EX-2026-${4822 + executions.length}`;
    const startIso = new Date().toISOString();

    setPipelineStages((prev) =>
      prev.map((s, idx) => ({
        ...s,
        status: idx === 0 ? 'Running' : 'Pending',
        durationMs: idx === 0 ? 0 : 0,
        lastMessage:
          idx === 0
            ? 'Simulated ANOW! file trigger activated; gathering staged Linux logs...'
            : 'Queued in ANOW! dependency graph.',
      })),
    );

    const stepDelays = [900, 1800, 2700, 3600, 4500, 5400];
    const stageCounts = [1512, 1512, 1512, 3, 2, 1];
    const stageDurations = [1420, 890, 1650, 740, 620, 980];
    const stageMessages = [
      'Collected 1,512 simulated events from 7 active servers.',
      'Normalized 1,512 events into JSON schema v2.1 (0 malformed).',
      'Matched 3 detection hits (1 Critical SSH brute-force, 1 High sudo failure, 1 Medium).',
      'Mapped MITRE ATT&CK metadata and deduplicated alerts cleanly.',
      'Dispatched 2 new dashboard alerts via simulated ANOW! variable webhook.',
      'Archived compliance digest to local simulation buffer (SHA-256 verified).',
    ];

    stepDelays.forEach((delay, idx) => {
      const timer = window.setTimeout(() => {
        setPipelineStages((prev) =>
          prev.map((stage, sIdx) => {
            if (sIdx === idx) {
              return {
                ...stage,
                status: 'Completed',
                durationMs: stageDurations[idx],
                recordsProcessed: stageCounts[idx],
                lastRun: new Date().toISOString(),
                lastMessage: stageMessages[idx],
              };
            }
            if (sIdx === idx + 1) {
              return {
                ...stage,
                status: 'Running',
                lastMessage: `Executing ${stage.scriptOrJob}...`,
              };
            }
            return stage;
          }),
        );

        if (idx === stepDelays.length - 1) {
          const endIso = new Date().toISOString();
          const newExec: ExecutionRecord = {
            id: runId,
            workflow: 'SOC Threat Detection Pipeline',
            trigger: 'Manual',
            initiatedBy: 'SOC Analyst (Live Simulation)',
            startTime: startIso,
            endTime: endIso,
            durationSec: 6,
            status: 'Completed',
            eventsAnalyzed: 1512,
            threatsFound: 3,
            variables: {
              SIMULATED: 'true',
              BF_THRESHOLD: String(settings.detection.bruteForceThreshold),
              AGENT_GROUP: settings.anow.agentGroup,
            },
            stageLogs: INITIAL_PIPELINE_STAGES.map((st, stIdx) => ({
              stage: st.name,
              status: 'Completed',
              durationSec: Math.max(1, Math.round(stageDurations[stIdx] / 1000)),
              detail: stageMessages[stIdx],
            })),
            outputPreview: `[SIM] Run ${runId} finished all 6 pipeline stages.\n[OK] 1,512 events analyzed -> 3 threats classified -> digest stored.`,
          };
          setExecutions((prev) => [newExec, ...prev]);
          setIsSimulatingPipeline(false);
          pushToast('Pipeline simulation completed', 'success', `Recorded as ${runId}`);
        }
      }, delay);
      simTimersRef.current.push(timer);
    });
  }, [executions.length, isSimulatingPipeline, pushToast, settings.anow.agentGroup, settings.detection.bruteForceThreshold]);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    pushToast('All notifications marked read', 'info');
  }, [pushToast]);

  const updateSettings = useCallback(
    (next: SocSettings) => {
      setSettings(next);
      pushToast('Settings saved locally', 'success', 'Simulated configuration updated in session state');
    },
    [pushToast],
  );

  const resetSettings = useCallback(() => {
    setSettings(INITIAL_SETTINGS);
    pushToast('Settings restored to defaults', 'info');
  }, [pushToast]);

  const value = useMemo<SocContextValue>(
    () => ({
      activePage,
      navigate,
      globalSearch,
      setGlobalSearch,
      logIpFilter,
      setLogIpFilter,
      pendingSelectedId,
      clearPendingSelectedId,
      logs,
      threats,
      incidents,
      servers,
      pipelineStages,
      executions,
      schedules,
      notifications,
      settings,
      updateIncidentStatus,
      markIncidentInvestigated,
      addIncidentNote,
      updateThreatStatus,
      escalateThreatToIncident,
      createSchedule,
      updateSchedule,
      toggleScheduleStatus,
      deleteSchedule,
      runScheduleNow,
      isSimulatingPipeline,
      simulatePipelineRun,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      updateSettings,
      resetSettings,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      activePage,
      navigate,
      globalSearch,
      logIpFilter,
      pendingSelectedId,
      clearPendingSelectedId,
      logs,
      threats,
      incidents,
      servers,
      pipelineStages,
      executions,
      schedules,
      notifications,
      settings,
      updateIncidentStatus,
      markIncidentInvestigated,
      addIncidentNote,
      updateThreatStatus,
      escalateThreatToIncident,
      createSchedule,
      updateSchedule,
      toggleScheduleStatus,
      deleteSchedule,
      runScheduleNow,
      isSimulatingPipeline,
      simulatePipelineRun,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      updateSettings,
      resetSettings,
      toasts,
      pushToast,
      dismissToast,
    ],
  );

  return <SocContext.Provider value={value}>{children}</SocContext.Provider>;
};

export function useSoc(): SocContextValue {
  const ctx = useContext(SocContext);
  if (!ctx) throw new Error('useSoc must be used within SocProvider');
  return ctx;
}
