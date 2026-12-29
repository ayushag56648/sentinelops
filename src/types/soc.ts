export type PageId =
  | 'overview'
  | 'logs'
  | 'threats'
  | 'incidents'
  | 'infrastructure'
  | 'workflows'
  | 'executions'
  | 'schedules'
  | 'reports'
  | 'settings';

export type Severity = 'Critical' | 'High' | 'Medium' | 'Low';

export type LogSource = 'auth' | 'system' | 'application';

export interface LogEntry {
  id: string;
  timestamp: string; // ISO string
  source: LogSource;
  severity: Severity;
  server: string;
  ip: string;
  user: string;
  process: string;
  pid: number;
  eventType: string;
  message: string;
  raw: string;
  facility: string;
  tags: string[];
}

export type ThreatCategory =
  | 'SSH Brute-Force'
  | 'Suspicious Login Attempts'
  | 'Privilege Escalation'
  | 'Unusual Login Activity'
  | 'Repeated Auth Failures'
  | 'Suspicious IPs';

export type ThreatStatus = 'Active' | 'Investigating' | 'Contained' | 'Dismissed';

export interface ThreatDetection {
  id: string;
  title: string;
  category: ThreatCategory;
  severity: Severity;
  sourceIp: string;
  affectedServer: string;
  eventCount: number;
  firstSeen: string;
  lastSeen: string;
  status: ThreatStatus;
  ruleName: string;
  mitreTechnique: string;
  confidence: number;
  summary: string;
  recommendation: string;
  relatedLogIds: string[];
  linkedIncidentId?: string;
}

export type IncidentStatus = 'Open' | 'Investigating' | 'Contained' | 'Resolved';

export interface IncidentNote {
  id: string;
  author: string;
  timestamp: string;
  content: string;
}

export interface SecurityIncident {
  id: string;
  title: string;
  category: ThreatCategory;
  severity: Severity;
  sourceIp: string;
  targetServer: string;
  detectedAt: string;
  updatedAt: string;
  status: IncidentStatus;
  assignee: string;
  investigated: boolean;
  summary: string;
  affectedUser?: string;
  relatedThreatId?: string;
  notes: IncidentNote[];
}

export type ServerStatus = 'Online' | 'Degraded' | 'Offline';
export type AgentStatus = 'Connected' | 'Delayed' | 'Disconnected';

export interface ServerMetricPoint {
  time: string;
  cpu: number;
  memory: number;
  networkIn: number;
  networkOut: number;
}

export interface ServerNode {
  id: string;
  hostname: string;
  role: string;
  environment: 'Production' | 'Staging' | 'DMZ';
  os: string;
  kernel: string;
  ip: string;
  status: ServerStatus;
  cpuPercent: number;
  memoryPercent: number;
  memoryUsedGb: number;
  memoryTotalGb: number;
  diskPercent: number;
  uptime: string;
  lastLogReceived: string;
  agentStatus: AgentStatus;
  agentVersion: string;
  activeAlerts: number;
  services: string[];
  region: string;
  metricsHistory: ServerMetricPoint[];
}

export type PipelineStageStatus = 'Completed' | 'Running' | 'Pending' | 'Failed';

export interface PipelineStage {
  id: string;
  order: number;
  name: string;
  shortName: string;
  status: PipelineStageStatus;
  durationMs: number;
  lastRun: string;
  engine: string;
  scriptOrJob: string;
  recordsProcessed: number;
  description: string;
  inputArtifact: string;
  outputArtifact: string;
  parameters: Record<string, string>;
  lastMessage: string;
}

export interface PocUseCase {
  id: string;
  title: string;
  subtitle: string;
  status: 'Simulated' | 'Ready for PoC' | 'Configured';
  triggerType: string;
  anowFeature: string;
  pythonComponent: string;
  description: string;
  sampleWorkflowSteps: string[];
  metricsLabel: string;
  metricsValue: string;
  integrationNote: string;
}

export type ExecutionStatus = 'Completed' | 'Running' | 'Failed' | 'Warning';

export interface ExecutionStageLog {
  stage: string;
  status: ExecutionStatus;
  durationSec: number;
  detail: string;
}

export interface ExecutionRecord {
  id: string;
  workflow: string;
  trigger: 'File Event' | 'Schedule' | 'Manual' | 'Alert Rule';
  initiatedBy: string;
  startTime: string;
  endTime: string | null;
  durationSec: number;
  status: ExecutionStatus;
  eventsAnalyzed: number;
  threatsFound: number;
  errorDetails?: string;
  variables: Record<string, string>;
  stageLogs: ExecutionStageLog[];
  outputPreview: string;
}

export type ScheduleFrequency =
  | 'Every 5 minutes'
  | 'Every 15 minutes'
  | 'Hourly'
  | 'Daily'
  | 'Weekly';

export type ScheduleStatus = 'Active' | 'Paused';

export interface ScheduledJob {
  id: string;
  name: string;
  description: string;
  workflow: string;
  frequency: ScheduleFrequency;
  cron: string;
  nextRun: string;
  lastRun: string;
  status: ScheduleStatus;
  targetGroup: string;
  lastResult: 'Success' | 'Failed' | 'Pending';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  severity: Severity;
  timestamp: string;
  read: boolean;
  targetPage: PageId;
  meta?: string;
}

export interface SocSettings {
  detection: {
    bruteForceThreshold: number;
    bruteForceWindowMinutes: number;
    sudoFailureThreshold: number;
    suspiciousIpScoreThreshold: number;
    autoCreateIncidentOnCritical: boolean;
    flagOffHoursLogin: boolean;
    offHoursStart: string;
    offHoursEnd: string;
  };
  monitoring: {
    logRetentionDays: number;
    collectAuthLogs: boolean;
    collectSystemLogs: boolean;
    collectAppLogs: boolean;
    refreshIntervalSec: number;
    maxBatchSize: number;
  };
  notifications: {
    emailEnabled: boolean;
    emailRecipients: string;
    slackEnabled: boolean;
    slackChannel: string;
    pagerDutyEnabled: boolean;
    minSeverity: Severity;
  };
  anow: {
    controllerEndpoint: string;
    agentGroup: string;
    pythonRuntime: string;
    workingDirectory: string;
    executionTimeoutSec: number;
    retryAttempts: number;
    fileTriggerPath: string;
    integrationMode: 'Pending / Simulated';
  };
}

export interface TimeSeriesEventPoint {
  label: string;
  date: string; // YYYY-MM-DD
  totalEvents: number;
  authFailures: number;
  threats: number;
  incidents: number;
}
