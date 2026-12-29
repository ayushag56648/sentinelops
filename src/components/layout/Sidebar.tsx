import React from 'react';
import {
  Activity,
  BarChart3,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  History,
  LayoutDashboard,
  ScrollText,
  Server,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Workflow,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { PageId } from '../../types/soc';
import { useSoc } from '../../context/SocContext';

interface NavItem {
  id: PageId;
  label: string;
  icon: LucideIcon;
  section: 'Operations' | 'Automation' | 'Governance';
  badge?: (ctx: { openIncidents: number; activeThreats: number; failedRuns: number }) => string | undefined;
  badgeTone?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, section: 'Operations' },
  { id: 'logs', label: 'Log Monitoring', icon: ScrollText, section: 'Operations' },
  {
    id: 'threats',
    label: 'Threat Detection',
    icon: ShieldAlert,
    section: 'Operations',
    badge: ({ activeThreats }) => (activeThreats > 0 ? String(activeThreats) : undefined),
    badgeTone: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
  },
  {
    id: 'incidents',
    label: 'Security Incidents',
    icon: Activity,
    section: 'Operations',
    badge: ({ openIncidents }) => (openIncidents > 0 ? String(openIncidents) : undefined),
    badgeTone: 'bg-rose-500/15 text-rose-300 border-rose-500/25',
  },
  { id: 'infrastructure', label: 'Infrastructure', icon: Server, section: 'Operations' },
  { id: 'workflows', label: 'Automation Workflows', icon: Workflow, section: 'Automation' },
  {
    id: 'executions',
    label: 'Execution History',
    icon: History,
    section: 'Automation',
    badge: ({ failedRuns }) => (failedRuns > 0 ? `${failedRuns}!` : undefined),
    badgeTone: 'bg-rose-500/15 text-rose-300 border-rose-500/25',
  },
  { id: 'schedules', label: 'Schedules', icon: CalendarClock, section: 'Automation' },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3, section: 'Governance' },
  { id: 'settings', label: 'Settings', icon: Settings, section: 'Governance' },
];

export const PAGE_TITLES: Record<PageId, string> = {
  overview: 'Overview',
  logs: 'Log Monitoring',
  threats: 'Threat Detection',
  incidents: 'Security Incidents',
  infrastructure: 'Infrastructure',
  workflows: 'Automation Workflows',
  executions: 'Execution History',
  schedules: 'Schedules',
  reports: 'Reports & Analytics',
  settings: 'Settings',
};

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const SECTIONS: Array<NavItem['section']> = ['Operations', 'Automation', 'Governance'];

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { activePage, navigate, incidents, threats, executions } = useSoc();

  const counts = {
    openIncidents: incidents.filter((i) => i.status === 'Open').length,
    activeThreats: threats.filter((t) => t.status === 'Active').length,
    failedRuns: executions.filter((e) => e.status === 'Failed').length,
  };

  const renderContent = (isMobile: boolean) => {
    const isNarrow = collapsed && !isMobile;
    return (
      <div className="flex h-full flex-col bg-[#0D1424] border-r border-slate-800/90">
        {/* Brand */}
        <div className={`flex h-14 items-center border-b border-slate-800/90 ${isNarrow ? 'justify-center px-2' : 'justify-between px-4'}`}>
          <button
            onClick={() => {
              navigate('overview');
              if (isMobile) onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left focus:outline-none"
            title="SentinelOps Home"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/12 text-blue-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
            {!isNarrow && (
              <div className="min-w-0 leading-tight">
                <div className="text-sm font-semibold tracking-tight text-slate-100">
                  Sentinel<span className="text-cyan-400">Ops</span>
                </div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  ANOW! SOC Suite
                </div>
              </div>
            )}
          </button>

          {isMobile ? (
            <button
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5" aria-label="Primary navigation">
          {SECTIONS.map((section) => {
            const items = NAV_ITEMS.filter((item) => item.section === section);
            return (
              <div key={section}>
                {!isNarrow && (
                  <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {section === 'Automation' ? 'ANOW! Automate' : section}
                  </div>
                )}
                <div className="space-y-0.5">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const active = activePage === item.id;
                    const badgeValue = item.badge?.(counts);
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          navigate(item.id);
                          if (isMobile) onCloseMobile();
                        }}
                        title={isNarrow ? item.label : undefined}
                        className={`group relative flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                          isNarrow ? 'justify-center' : ''
                        } ${
                          active
                            ? 'bg-blue-500/12 text-blue-300 border border-blue-500/25'
                            : 'text-slate-400 border border-transparent hover:bg-slate-800/60 hover:text-slate-100'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'
                          }`}
                        />
                        {!isNarrow && (
                          <>
                            <span className="truncate flex-1 text-left">{item.label}</span>
                            {badgeValue && (
                              <span
                                className={`ml-auto rounded border px-1.5 py-0.2 font-mono text-[10px] font-medium ${item.badgeTone}`}
                              >
                                {badgeValue}
                              </span>
                            )}
                          </>
                        )}
                        {isNarrow && badgeValue && (
                          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-rose-400" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-slate-800/90 p-2.5">
          {!isNarrow && (
            <div className="mb-2 rounded-lg border border-slate-800 bg-[#111827] px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                <span className="text-[11px] font-medium text-slate-300">Beta Systems ANOW!</span>
              </div>
              <p className="mt-0.5 text-[10px] text-slate-500">
                Simulated orchestration layer · v1.0 PoC
              </p>
            </div>
          )}
          {!isMobile && (
            <button
              onClick={onToggleCollapse}
              className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-400 transition-colors hover:bg-slate-800/70 hover:text-slate-200 ${
                isNarrow ? 'justify-center' : 'justify-between'
              }`}
              title={isNarrow ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {!isNarrow && <span>Collapse sidebar</span>}
              {isNarrow ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[68px]' : 'w-[244px]'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#050811]/75 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-[264px] max-w-[82vw] h-full shadow-2xl">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
