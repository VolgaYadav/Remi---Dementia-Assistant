/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { GlobalToast } from './components/common/GlobalToast';
import { LandingPage } from './pages/LandingPage';
import { PatientDashboard } from './pages/PatientDashboard';
import { CaregiverDashboard } from './components/caregiver/CaregiverDashboard';
import { SplitViewPage } from './pages/SplitViewPage';

const AppContent: React.FC = () => {
  const { currentRole } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 font-sans">
      {/* Global Real-Time Alert Toast */}
      <GlobalToast />

      {/* Main View Router */}
      <div className="flex-1 flex flex-col">
        {currentRole === 'landing' && <LandingPage />}
        {currentRole === 'patient' && <PatientDashboard />}
        {currentRole === 'caregiver' && <CaregiverDashboard />}
        {currentRole === 'split-view' && <SplitViewPage />}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
