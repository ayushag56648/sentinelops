import React, { useState } from 'react';
import { SocProvider, useSoc } from './context/SocContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { NotificationDrawer } from './components/layout/NotificationDrawer';
import { ToastContainer } from './components/common/Toast';
import { OverviewPage } from './pages/OverviewPage';
import { LogMonitoringPage } from './pages/LogMonitoringPage';
import { ThreatDetectionPage } from './pages/ThreatDetectionPage';
import { SecurityIncidentsPage } from './pages/SecurityIncidentsPage';
import { InfrastructurePage } from './pages/InfrastructurePage';
import { AutomationWorkflowsPage } from './pages/AutomationWorkflowsPage';
import { ExecutionHistoryPage } from './pages/ExecutionHistoryPage';
import { SchedulesPage } from './pages/SchedulesPage';
import { ReportsAnalyticsPage } from './pages/ReportsAnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';

const DashboardShell: React.FC = () => {
  const { activePage } = useSoc();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case 'overview':
        return <OverviewPage />;
      case 'logs':
        return <LogMonitoringPage />;
      case 'threats':
        return <ThreatDetectionPage />;
      case 'incidents':
        return <SecurityIncidentsPage />;
      case 'infrastructure':
        return <InfrastructurePage />;
      case 'workflows':
        return <AutomationWorkflowsPage />;
      case 'executions':
        return <ExecutionHistoryPage />;
      case 'schedules':
        return <SchedulesPage />;
      case 'reports':
        return <ReportsAnalyticsPage />;
      case 'settings':
        return <SettingsPage />;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0B1120] text-slate-200">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenNotifications={() => setNotificationsOpen(true)}
        />

        <main className="flex-1 overflow-y-auto px-4 py-5 lg:px-6 lg:py-6">
          <div className="mx-auto w-full max-w-[1600px]">{renderPage()}</div>
        </main>
      </div>

      <NotificationDrawer
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <SocProvider>
      <DashboardShell />
    </SocProvider>
  );
}

export default App;
