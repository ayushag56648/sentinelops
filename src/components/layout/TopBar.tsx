import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  Activity,
  Bell,
  History,
  Menu,
  ScrollText,
  Search,
  Server,
  ShieldAlert,
  Workflow,
  X,
} from 'lucide-react';
import { useSoc } from '../../context/SocContext';
import { PAGE_TITLES } from './Sidebar';
import type { PageId } from '../../types/soc';

interface TopBarProps {
  onOpenMobileNav: () => void;
  onOpenNotifications: () => void;
}

interface SearchHit {
  id: string;
  title: string;
  subtitle: string;
  page: PageId;
  category: string;
  icon: React.ElementType;
  ipFilter?: string;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileNav, onOpenNotifications }) => {
  const {
    activePage,
    globalSearch,
    setGlobalSearch,
    unreadCount,
    logs,
    threats,
    incidents,
    servers,
    executions,
    navigate,
  } = useSoc();

  const [focused, setFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const searchResults = useMemo<SearchHit[]>(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    const hits: SearchHit[] = [];

    incidents.forEach((inc) => {
      if (
        inc.id.toLowerCase().includes(q) ||
        inc.title.toLowerCase().includes(q) ||
        inc.sourceIp.toLowerCase().includes(q) ||
        inc.targetServer.toLowerCase().includes(q)
      ) {
        hits.push({
          id: inc.id,
          title: `${inc.id} · ${inc.title}`,
          subtitle: `${inc.severity} · ${inc.sourceIp} → ${inc.targetServer}`,
          page: 'incidents',
          category: 'Incident',
          icon: Activity,
        });
      }
    });

    threats.forEach((thr) => {
      if (
        thr.id.toLowerCase().includes(q) ||
        thr.title.toLowerCase().includes(q) ||
        thr.sourceIp.toLowerCase().includes(q) ||
        thr.category.toLowerCase().includes(q)
      ) {
        hits.push({
          id: thr.id,
          title: `${thr.id} · ${thr.title}`,
          subtitle: `${thr.category} · ${thr.sourceIp}`,
          page: 'threats',
          category: 'Threat',
          icon: ShieldAlert,
        });
      }
    });

    servers.forEach((srv) => {
      if (
        srv.hostname.toLowerCase().includes(q) ||
        srv.ip.toLowerCase().includes(q) ||
        srv.os.toLowerCase().includes(q)
      ) {
        hits.push({
          id: srv.id,
          title: srv.hostname,
          subtitle: `${srv.ip} · ${srv.os}`,
          page: 'infrastructure',
          category: 'Server',
          icon: Server,
        });
      }
    });

    executions.forEach((ex) => {
      if (ex.id.toLowerCase().includes(q) || ex.workflow.toLowerCase().includes(q)) {
        hits.push({
          id: ex.id,
          title: `${ex.id} · ${ex.workflow}`,
          subtitle: `${ex.status} · ${ex.trigger}`,
          page: 'executions',
          category: 'Execution',
          icon: History,
        });
      }
    });

    logs.slice(0, 20).forEach((log) => {
      if (
        log.message.toLowerCase().includes(q) ||
        log.ip.toLowerCase().includes(q) ||
        log.user.toLowerCase().includes(q) ||
        log.process.toLowerCase().includes(q)
      ) {
        hits.push({
          id: log.id,
          title: `${log.process}: ${log.user} (${log.ip})`,
          subtitle: log.message,
          page: 'logs',
          category: 'Log',
          icon: ScrollText,
          ipFilter: log.ip.toLowerCase().includes(q) ? log.ip : undefined,
        });
      }
    });

    return hits.slice(0, 8);
  }, [globalSearch, incidents, threats, servers, executions, logs]);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-800/90 bg-[#0B1120]/90 px-4 backdrop-blur-md lg:px-6">
      {/* Left: mobile nav trigger + page title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="rounded-lg border border-slate-800 bg-[#111827] p-1.5 text-slate-300 hover:bg-slate-800 lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-2 min-w-0">
          <span className="truncate text-sm font-semibold text-slate-100 sm:text-[15px]">
            {PAGE_TITLES[activePage]}
          </span>
        </div>
      </div>

      {/* Center / Right: global search + status badges + bell */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Global search */}
        <div ref={searchBoxRef} className="relative hidden md:block w-64 xl:w-80">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={globalSearch}
            onFocus={() => setFocused(true)}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search IPs, logs, threats, nodes..."
            aria-label="Global search"
            className="h-8 w-full rounded-lg border border-slate-800 bg-[#111827] pl-8 pr-7 text-xs text-slate-200 placeholder-slate-500 outline-none transition-colors focus:border-blue-500/50 focus:bg-[#131C2D]"
          />
          {globalSearch && (
            <button
              onClick={() => setGlobalSearch('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {focused && globalSearch.trim().length > 0 && (
            <div className="absolute right-0 mt-2 w-96 overflow-hidden rounded-xl border border-slate-700/80 bg-[#0E1525] shadow-2xl">
              <div className="border-b border-slate-800 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Quick Results ({searchResults.length})
              </div>
              {searchResults.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-slate-500">
                  No matching entities for “{globalSearch}”
                </div>
              ) : (
                <ul className="max-h-72 overflow-y-auto divide-y divide-slate-800/70">
                  {searchResults.map((hit) => {
                    const Icon = hit.icon;
                    return (
                      <li key={`${hit.category}-${hit.id}`}>
                        <button
                          onClick={() => {
                            navigate(hit.page, {
                              selectedId: hit.category !== 'Log' ? hit.id : undefined,
                              ipFilter: hit.ipFilter,
                            });
                            setFocused(false);
                          }}
                          className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition-colors hover:bg-slate-800/60"
                        >
                          <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate text-xs font-medium text-slate-100">
                                {hit.title}
                              </span>
                              <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[9px] uppercase text-slate-400">
                                {hit.category}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-[11px] text-slate-400">
                              {hit.subtitle}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Status pills */}
        <span
          className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-cyan-300"
          title="All telemetry shown in SentinelOps is synthetic sample data for demonstration."
        >
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
          DEMO / SIMULATED DATA
        </span>

        <button
          onClick={() => navigate('workflows')}
          className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300 transition-colors hover:bg-amber-500/15"
          title="Open Automation Workflows to view simulated Beta Systems ANOW! Automate integration"
        >
          <Workflow className="h-3 w-3" />
          ANOW! Integration: Pending
        </button>

        {/* Notifications */}
        <button
          onClick={onOpenNotifications}
          aria-label="Open notifications"
          className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-[#111827] text-slate-300 transition-colors hover:border-slate-700 hover:bg-slate-800 hover:text-white"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-500 px-1 font-mono text-[9px] font-semibold text-white">
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
