import React, { useState } from 'react';
import {
  LayoutDashboard,
  Bell,
  Compass,
  AlertTriangle,
  User,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Plus,
} from 'lucide-react';
import {
  CaregiverView,
  Reminder,
  SafeZoneConfig,
  SafeZoneState,
  ReminderStatus,
} from '../../types';
import { Header } from '../common/Header';
import { DashboardOverviewTab } from './DashboardOverviewTab';
import { RemindersTab } from './RemindersTab';
import { SafeZoneTab } from './SafeZoneTab';
import { AlertsTab } from './AlertsTab';
import { PatientProfileTab } from './PatientProfileTab';
import { ReminderModal } from './ReminderModal';
import { EditSafeZoneModal } from './EditSafeZoneModal';
import { EmergencyModal } from '../common/EmergencyModal';
import { useApp } from '../../context/AppContext';

export const CaregiverDashboard: React.FC = () => {
  const {
    patient,
    safeZone,
    locationState,
    reminders,
    alerts,
    activities,
    addReminder,
    editReminder,
    deleteReminder,
    updateReminderStatus,
    updateSafeZoneRadius,
    toggleSafeZoneMonitoring,
    saveSafeZoneConfig,
    simulateLocation,
    acknowledgeAlert,
    resolveAlert,
    triggerEmergencyTest,
  } = useApp();

  const [currentTab, setCurrentTab] = useState<CaregiverView>('overview');

  // Modals
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [isEditSafeZoneModalOpen, setIsEditSafeZoneModalOpen] = useState(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const activeAlertCount = alerts.filter((a) => a.status === 'active').length;

  // Manual sync refresh
  const handleRefreshData = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  // Reminder CRUD
  const handleSaveReminder = (reminderData: Omit<Reminder, 'id'>, existingId?: string) => {
    if (existingId) {
      editReminder(existingId, reminderData);
    } else {
      addReminder(reminderData);
    }
  };

  const handleToggleReminderStatus = (reminderId: string) => {
    const rem = reminders.find((r) => r.id === reminderId);
    if (!rem) return;
    const nextStatus: ReminderStatus = rem.status === 'Acknowledged' ? 'Pending' : 'Acknowledged';
    updateReminderStatus(reminderId, nextStatus);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-slate-100 text-slate-900 flex flex-col font-sans">
      
      {/* Top Header */}
      <Header
        patient={patient}
        locationState={locationState}
        activeAlerts={alerts}
        onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
        onRefreshData={handleRefreshData}
        isRefreshing={isRefreshing}
      />

      {/* Main Content Area with Navigation Tabs */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        
        {/* Navigation Tabs Bar Scroller */}
        <div
          id="caregiver-tab-scroller"
          className="bg-white/90 backdrop-blur-md rounded-2xl p-1.5 border border-slate-200 shadow-xs flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-1.5 scrollbar-thin scrollbar-thumb-teal-500/30 scrollbar-track-transparent"
        >
          
          <button
            id="tab-overview"
            onClick={() => setCurrentTab('overview')}
            className={`flex-shrink-0 flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all whitespace-nowrap cursor-pointer min-h-[40px] sm:min-h-[44px] active:scale-95 ${
              currentTab === 'overview'
                ? 'bg-teal-700 text-white shadow-sm shadow-teal-700/20'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
            <span>Dashboard Overview</span>
          </button>

          <button
            id="tab-reminders"
            onClick={() => setCurrentTab('reminders')}
            className={`flex-shrink-0 flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all whitespace-nowrap cursor-pointer min-h-[40px] sm:min-h-[44px] active:scale-95 ${
              currentTab === 'reminders'
                ? 'bg-teal-700 text-white shadow-sm shadow-teal-700/20'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Clock className="w-4 h-4 flex-shrink-0" />
            <span>Remote Reminders</span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
              currentTab === 'reminders' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
            }`}>
              {reminders.length}
            </span>
          </button>

          <button
            id="tab-safezones"
            onClick={() => setCurrentTab('safezones')}
            className={`flex-shrink-0 flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all whitespace-nowrap cursor-pointer min-h-[40px] sm:min-h-[44px] active:scale-95 ${
              currentTab === 'safezones'
                ? 'bg-teal-700 text-white shadow-sm shadow-teal-700/20'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Compass className="w-4 h-4 flex-shrink-0" />
            <span>Safe Zone Radar</span>
            {locationState.currentStatus === 'Outside Safe Zone' && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            )}
          </button>

          <button
            id="tab-alerts"
            onClick={() => setCurrentTab('alerts')}
            className={`flex-shrink-0 flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all whitespace-nowrap cursor-pointer min-h-[40px] sm:min-h-[44px] active:scale-95 ${
              currentTab === 'alerts'
                ? 'bg-teal-700 text-white shadow-sm shadow-teal-700/20'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>Incident Alerts</span>
            {activeAlertCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-rose-500 text-white">
                {activeAlertCount}
              </span>
            )}
          </button>

          <button
            id="tab-profile"
            onClick={() => setCurrentTab('patient-profile')}
            className={`flex-shrink-0 flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all whitespace-nowrap cursor-pointer min-h-[40px] sm:min-h-[44px] active:scale-95 ${
              currentTab === 'patient-profile'
                ? 'bg-teal-700 text-white shadow-sm shadow-teal-700/20'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <User className="w-4 h-4 flex-shrink-0" />
            <span>Patient & Device Profile</span>
          </button>

        </div>

        {/* Tab View Body */}
        {currentTab === 'overview' && (
          <DashboardOverviewTab
            patient={patient}
            locationState={locationState}
            safeZone={safeZone}
            reminders={reminders}
            alerts={alerts}
            activities={activities}
            onNavigateTab={(tab) => setCurrentTab(tab)}
            onOpenAddReminderModal={() => {
              setEditingReminder(null);
              setIsReminderModalOpen(true);
            }}
            onAcknowledgeAlert={acknowledgeAlert}
            onResolveAlert={resolveAlert}
            onToggleReminderStatus={handleToggleReminderStatus}
          />
        )}

        {currentTab === 'reminders' && (
          <RemindersTab
            reminders={reminders}
            onAddReminderClick={() => {
              setEditingReminder(null);
              setIsReminderModalOpen(true);
            }}
            onEditReminderClick={(rem) => {
              setEditingReminder(rem);
              setIsReminderModalOpen(true);
            }}
            onDeleteReminder={deleteReminder}
            onUpdateReminderStatus={updateReminderStatus}
          />
        )}

        {currentTab === 'safezones' && (
          <SafeZoneTab
            safeZone={safeZone}
            locationState={locationState}
            patient={patient}
            onUpdateRadius={updateSafeZoneRadius}
            onToggleMonitoring={toggleSafeZoneMonitoring}
            onOpenEditSafeZoneModal={() => setIsEditSafeZoneModalOpen(true)}
            onSimulateLocationState={simulateLocation}
          />
        )}

        {currentTab === 'alerts' && (
          <AlertsTab
            alerts={alerts}
            patient={patient}
            onAcknowledgeAlert={acknowledgeAlert}
            onResolveAlert={resolveAlert}
            onTriggerEmergencyTest={triggerEmergencyTest}
            onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
          />
        )}

        {currentTab === 'patient-profile' && (
          <PatientProfileTab
            patient={patient}
            locationState={locationState}
          />
        )}

      </main>

      {/* Modals & Dialogs */}
      <ReminderModal
        isOpen={isReminderModalOpen}
        onClose={() => {
          setIsReminderModalOpen(false);
          setEditingReminder(null);
        }}
        onSave={handleSaveReminder}
        initialData={editingReminder}
      />

      <EditSafeZoneModal
        isOpen={isEditSafeZoneModalOpen}
        onClose={() => setIsEditSafeZoneModalOpen(false)}
        safeZone={safeZone}
        onSave={saveSafeZoneConfig}
      />

      <EmergencyModal
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
        patient={patient}
        currentLocationName={locationState.lastKnownLocationName}
      />

    </div>
  );
};
