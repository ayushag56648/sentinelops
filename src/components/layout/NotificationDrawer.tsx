import React from 'react';
import { ArrowRight, CheckCheck } from 'lucide-react';
import { Drawer } from '../common/Drawer';
import { SeverityBadge } from '../common/Badges';
import { useSoc } from '../../context/SocContext';
import { formatRelativeTime } from '../../utils/format';

interface NotificationDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ open, onClose }) => {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead, navigate } =
    useSoc();

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Notifications"
      subtitle={`${unreadCount} unread alert${unreadCount === 1 ? '' : 's'} · simulated stream`}
      widthClass="max-w-md"
      footer={
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-slate-500">Click any alert to inspect</span>
          <button
            onClick={markAllNotificationsRead}
            disabled={unreadCount === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </button>
        </div>
      }
    >
      <div className="space-y-2.5">
        {notifications.map((n) => (
          <button
            key={n.id}
            onClick={() => {
              markNotificationRead(n.id);
              navigate(n.targetPage, {
                ipFilter: n.targetPage === 'logs' ? n.meta : undefined,
                selectedId: n.targetPage !== 'logs' ? n.meta : undefined,
              });
              onClose();
            }}
            className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
              n.read
                ? 'border-slate-800/80 bg-[#111827]/70 hover:bg-[#141E30]'
                : 'border-blue-500/30 bg-blue-500/[0.06] hover:bg-blue-500/[0.1]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                {!n.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />}
                <SeverityBadge severity={n.severity} dot={false} />
              </div>
              <span className="font-mono text-[10px] text-slate-500">
                {formatRelativeTime(n.timestamp)}
              </span>
            </div>
            <h3 className="mt-2 text-xs font-semibold text-slate-100">{n.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">{n.message}</p>
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-cyan-400">
              <span className="font-mono text-slate-500">{n.meta ?? n.targetPage}</span>
              <span className="inline-flex items-center gap-1 font-medium">
                View <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </Drawer>
  );
};
