import React from 'react';
import { ShellLayout } from './components/ShellLayout';
import { FocusFlowProvider, useFocusFlow } from './context/FocusFlowContext';
import { ActivitiesView } from './views/ActivitiesView';
import { AnalyticsView } from './views/AnalyticsView';
import { GoalsView } from './views/GoalsView';
import { HistoryView } from './views/HistoryView';
import { OverviewView } from './views/OverviewView';
import { SettingsView } from './views/SettingsView';
import { TimerView } from './views/TimerView';

const ScreenRouter: React.FC = () => {
  const { screen } = useFocusFlow();

  switch (screen) {
    case 'timer':
      return <TimerView />;
    case 'activities':
      return <ActivitiesView />;
    case 'goals':
      return <GoalsView />;
    case 'analytics':
      return <AnalyticsView />;
    case 'history':
      return <HistoryView />;
    case 'settings':
      return <SettingsView />;
    case 'overview':
    default:
      return <OverviewView />;
  }
};

export default function App() {
  return (
    <FocusFlowProvider>
      <ShellLayout>
        <ScreenRouter />
      </ShellLayout>
    </FocusFlowProvider>
  );
}
