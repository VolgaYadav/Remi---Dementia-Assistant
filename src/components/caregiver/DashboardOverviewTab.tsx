import React from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Bell,
  Clock,
  Compass,
  Plus,
  AlertTriangle,
  Heart,
  Activity,
  Battery,
  Radio,
  CheckCircle2,
  Calendar,
  ChevronRight,
  ArrowUpRight,
  MapPin,
  Flame,
  Droplet,
  Moon,
  Footprints,
  Eye,
} from 'lucide-react';
import {
  PatientProfile,
  PatientLocationState,
  SafeZoneConfig,
  Reminder,
  CaregiverAlert,
  ActivityEvent,
  CaregiverView,
} from '../../types';

interface DashboardOverviewTabProps {
  patient: PatientProfile;
  locationState: PatientLocationState;
  safeZone: SafeZoneConfig;
  reminders: Reminder[];
  alerts: CaregiverAlert[];
  activities: ActivityEvent[];
  onNavigateTab: (tab: CaregiverView) => void;
  onOpenAddReminderModal: () => void;
  onAcknowledgeAlert: (alertId: string) => void;
  onResolveAlert: (alertId: string) => void;
  onToggleReminderStatus: (reminderId: string) => void;
}

export const DashboardOverviewTab: React.FC<DashboardOverviewTabProps> = ({
  patient,
  locationState,
  safeZone,
  reminders,
  alerts,
  activities,
  onNavigateTab,
  onOpenAddReminderModal,
  onAcknowledgeAlert,
  onResolveAlert,
  onToggleReminderStatus,
}) => {
  const isBreached = locationState.currentStatus === 'Outside Safe Zone';
  const isNearBoundary = locationState.currentStatus === 'Near Boundary';

  const pendingReminders = reminders.filter((r) => r.status === 'Pending' || r.status === 'Sent');
  const acknowledgedReminders = reminders.filter((r) => r.status === 'Acknowledged');
  const missedReminders = reminders.filter((r) => r.status === 'Missed');
  const nextReminder = pendingReminders[0] || reminders[0];

  const activeAlerts = alerts.filter((a) => a.status === 'active' || a.status === 'acknowledged');

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      
      {/* Critical Breach Banner (if outside safe zone) */}
      {isBreached && (
        <div
          id="overview-breach-alert-banner"
          className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-red-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-pulse"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0 shadow-2xs">
              <ShieldAlert className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white text-red-700 text-xs font-black uppercase tracking-wider">
                  Critical Event
                </span>
                <span className="text-xs text-red-100 font-medium">Safe Zone Perimeter Breached</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black mt-0.5">
                🚨 SAFE ZONE BREACH DETECTED
              </h2>
              <p className="text-red-100 text-xs sm:text-sm mt-1">
                {patient.fullName} is currently at <strong className="text-white font-bold">{locationState.lastKnownLocationName}</strong> ({locationState.distanceFromCenterMeters}m from safe center).
              </p>
            </div>
          </div>

          <button
            id="overview-breach-radar-btn"
            onClick={() => onNavigateTab('safezones')}
            className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-white hover:bg-slate-100 active:scale-98 text-red-700 font-black text-sm shadow-md transition-all flex items-center justify-center gap-2 flex-shrink-0"
          >
            <Compass className="w-4 h-4" />
            <span>Open Live Geofence Radar</span>
          </button>
        </div>
      )}

      {/* Patient Executive Summary Card */}
      <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr from-teal-800 via-teal-700 to-emerald-600 text-white font-black text-2xl sm:text-3xl flex items-center justify-center shadow-md shadow-teal-700/20 flex-shrink-0">
            {patient.preferredName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {patient.fullName}
              </h2>
              <span className="px-3 py-1 rounded-full text-xs font-black bg-teal-50 text-teal-800 border border-teal-200">
                Age {patient.age}
              </span>
            </div>
            <p className="text-slate-600 font-medium text-xs sm:text-sm mt-1">
              {patient.condition} • <strong className="text-slate-800 font-semibold">{patient.stage}</strong>
            </p>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-2 text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-1.5 text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-teal-700" />
                <span>{locationState.lastKnownLocationName}</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5 text-slate-700">
                <Clock className="w-3.5 h-3.5 text-teal-700" />
                <span>Synced {locationState.lastUpdatedTimestamp}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Quick Diagnostic Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 flex-shrink-0">
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 text-center shadow-2xs">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Battery</span>
            <div className="flex items-center justify-center gap-1.5 mt-0.5">
              <Battery className="w-4 h-4 text-emerald-600" />
              <span className="text-base font-black text-slate-900">{patient.deviceStatus.batteryPercentage}%</span>
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 text-center shadow-2xs">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Network</span>
            <div className="flex items-center justify-center gap-1.5 mt-0.5">
              <Radio className="w-4 h-4 text-teal-700" />
              <span className="text-xs font-black text-slate-900">{patient.deviceStatus.connectionType}</span>
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 text-center shadow-2xs col-span-2 sm:col-span-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Heart Rate</span>
            <div className="flex items-center justify-center gap-1.5 mt-0.5">
              <Heart className="w-4 h-4 text-rose-500 animate-pulse" />
              <span className="text-base font-black text-slate-900">{patient.vitals.heartRateBpm} <span className="text-[11px] text-slate-500 font-normal">bpm</span></span>
            </div>
          </div>
        </div>
      </div>

      {/* Two Core Pillars Grid: Safe Zone Status & Reminders Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* PILLAR 1: SAFE ZONE MONITORING CARD */}
        <div
          id="overview-safezone-card"
          className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-2xl border shadow-2xs ${
                  isBreached
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : isNearBoundary
                    ? 'bg-amber-50 border-amber-200 text-amber-600'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-600'
                }`}>
                  <Compass className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">Safe Zone Status</h3>
                  <p className="text-xs text-slate-500 font-medium">Real-time GPS geofence boundary</p>
                </div>
              </div>

              <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border shadow-2xs ${
                safeZone.isMonitoringEnabled
                  ? 'bg-teal-50 text-teal-800 border-teal-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}>
                {safeZone.isMonitoringEnabled ? 'Tracking Active' : 'Tracking Paused'}
              </span>
            </div>

            {/* Prominent Safe Zone State Banner */}
            <div className={`mt-5 p-4 sm:p-5 rounded-2xl border flex items-start gap-4 shadow-2xs ${
              isBreached
                ? 'bg-rose-50 border-rose-300 text-rose-900'
                : isNearBoundary
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}>
              <div className={`p-2 rounded-xl flex-shrink-0 ${
                isBreached ? 'bg-rose-600 text-white animate-bounce' : isNearBoundary ? 'bg-amber-500 text-white' : 'bg-emerald-600 text-white'
              }`}>
                {isBreached ? <ShieldAlert className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
              </div>
              <div className="space-y-1">
                <span className="text-xs font-extrabold uppercase tracking-wider block">Current Geofence State</span>
                <h4 className="text-base sm:text-lg font-black leading-snug">
                  {isBreached
                    ? '🚨 SAFE ZONE BREACH DETECTED'
                    : isNearBoundary
                    ? '⚠️ PATIENT NEAR SAFE ZONE BOUNDARY'
                    : '🟢 PATIENT IS INSIDE THE SAFE ZONE'}
                </h4>
                <p className="text-xs opacity-90 font-medium">
                  {isBreached
                    ? `Patient is ${locationState.distanceFromCenterMeters}m away from center (Safe limit: ${safeZone.radiusMeters}m). Immediate attention recommended.`
                    : `Patient is safely within ${safeZone.radiusMeters}m radius of ${safeZone.centerName}.`}
                </p>
              </div>
            </div>

            {/* Location Specs Row */}
            <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
              <div className="p-3 bg-slate-50/80 rounded-2xl border border-slate-200/70">
                <span className="text-slate-500 font-bold block">Last Known Location</span>
                <span className="font-extrabold text-slate-900 block mt-0.5 truncate">{locationState.lastKnownLocationName}</span>
                <span className="text-[11px] text-slate-400 font-medium block mt-0.5">{locationState.lastUpdatedTimestamp}</span>
              </div>
              <div className="p-3 bg-slate-50/80 rounded-2xl border border-slate-200/70">
                <span className="text-slate-500 font-bold block">Safe Radius Limit</span>
                <span className="font-extrabold text-slate-900 block mt-0.5">{safeZone.radiusMeters} Meters (~{Math.round(safeZone.radiusMeters * 3.28)} ft)</span>
                <span className="text-[11px] text-slate-500 font-medium block mt-0.5">Current: {locationState.distanceFromCenterMeters}m from center</span>
              </div>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Anchor: {safeZone.centerName}</span>
            <button
              id="overview-open-safezone-btn"
              onClick={() => onNavigateTab('safezones')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-black text-xs border border-teal-200 transition-all active:scale-95"
            >
              <span>View Full Radar & Map</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* PILLAR 2: REMINDERS & NOTIFICATION CARD */}
        <div
          id="overview-reminders-card"
          className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-teal-50 border border-teal-200 text-teal-700 shadow-2xs">
                  <Bell className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">Patient Reminders & Routines</h3>
                  <p className="text-xs text-slate-500 font-medium">Remote schedules, medications & prompts</p>
                </div>
              </div>

              <button
                id="overview-add-reminder-btn"
                onClick={onOpenAddReminderModal}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-teal-700 hover:bg-teal-800 active:scale-95 text-white text-xs font-black shadow-sm shadow-teal-700/20 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Reminder</span>
              </button>
            </div>

            {/* Status Statistics Summary Bar */}
            <div className="grid grid-cols-4 gap-2 mt-4 text-center">
              <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-200/80 shadow-2xs">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">Pending</span>
                <span className="text-base font-black text-amber-600 block">{pendingReminders.length}</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-200/80 shadow-2xs">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">Sent</span>
                <span className="text-base font-black text-blue-600 block">{reminders.filter(r => r.status === 'Sent').length}</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-200/80 shadow-2xs">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">Done</span>
                <span className="text-base font-black text-emerald-600 block">{acknowledgedReminders.length}</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-200/80 shadow-2xs">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">Urgent</span>
                <span className="text-base font-black text-rose-600 block">{reminders.filter(r => r.priority === 'Urgent').length}</span>
              </div>
            </div>

            {/* Next Scheduled Reminder Highlight */}
            {nextReminder && (
              <div className="mt-4 p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-teal-700 text-white uppercase tracking-wider">
                      Next Due
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-black uppercase border ${
                      nextReminder.priority === 'Urgent'
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : nextReminder.priority === 'Important'
                        ? 'bg-amber-50 text-amber-900 border-amber-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}>
                      {nextReminder.priority}
                    </span>
                  </div>
                  <span className="text-xs font-black text-teal-900 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-teal-700" />
                    {nextReminder.time}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-black text-slate-900">{nextReminder.title}</h4>
                  <p className="text-xs text-slate-600 font-medium line-clamp-1 mt-0.5">
                    {nextReminder.instructions || nextReminder.dosageOrNotes}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-teal-200/60">
                  <span className="text-[11px] text-teal-800 font-bold">Category: {nextReminder.category}</span>
                  <button
                    onClick={() => onToggleReminderStatus(nextReminder.id)}
                    className="text-[11px] font-black text-teal-800 hover:text-teal-950 underline cursor-pointer"
                  >
                    {nextReminder.status === 'Acknowledged' ? 'Mark Pending' : 'Mark Completed'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Total: {reminders.length} Scheduled Items</span>
            <button
              id="overview-open-reminders-btn"
              onClick={() => onNavigateTab('reminders')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-black text-xs border border-teal-200 transition-all active:scale-95"
            >
              <span>Manage Reminders List</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Prominent Alerts & Recent Incident Feed */}
      <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 shadow-2xs">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">Recent Critical Alerts & Events</h3>
              <p className="text-xs text-slate-500 font-medium">
                Safe zone breaches, unacknowledged important reminders & emergency notices
              </p>
            </div>
          </div>

          <button
            id="overview-view-all-alerts-btn"
            onClick={() => onNavigateTab('alerts')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs border border-slate-200/80 transition-all self-start sm:self-auto"
          >
            <span>View All Incident Logs</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Alerts List */}
        <div className="space-y-3">
          {activeAlerts.length === 0 ? (
            <div className="text-center py-6 text-slate-500 text-sm font-medium">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <span>All clear. No active alerts or safety warnings.</span>
            </div>
          ) : (
            activeAlerts.slice(0, 3).map((alert) => (
              <div
                key={alert.id}
                className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs ${
                  alert.severity === 'critical'
                    ? 'bg-rose-50/80 border-rose-200 ring-1 ring-rose-300'
                    : 'bg-amber-50/70 border-amber-200'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className={`p-2 rounded-xl flex-shrink-0 mt-0.5 ${
                    alert.severity === 'critical' ? 'bg-rose-600 text-white' : 'bg-amber-500 text-white'
                  }`}>
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-black text-slate-900">{alert.title}</h4>
                      <span className="text-[11px] font-bold text-slate-500">{alert.timestamp}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/80 border border-slate-200 text-slate-700">
                        {alert.type.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 font-medium mt-1">{alert.message}</p>
                    <p className="text-[11px] text-slate-500 font-semibold mt-0.5">Location: {alert.location}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                  {alert.status === 'active' && (
                    <button
                      onClick={() => onAcknowledgeAlert(alert.id)}
                      className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-black transition-colors"
                    >
                      Acknowledge
                    </button>
                  )}
                  <button
                    onClick={() => onResolveAlert(alert.id)}
                    className="px-3 py-1.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition-colors shadow-2xs"
                  >
                    Resolve
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
