import React, { useState } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  Bell,
  CheckCircle2,
  PhoneCall,
  Clock,
  MapPin,
  Filter,
  User,
  Shield,
  Activity,
  Phone,
  Flame,
  Search,
} from 'lucide-react';
import { CaregiverAlert, PatientProfile, AlertStatus, AlertType } from '../../types';

interface AlertsTabProps {
  alerts: CaregiverAlert[];
  patient: PatientProfile;
  onAcknowledgeAlert: (alertId: string) => void;
  onResolveAlert: (alertId: string) => void;
  onTriggerEmergencyTest: () => void;
  onOpenEmergencyModal: () => void;
}

export const AlertsTab: React.FC<AlertsTabProps> = ({
  alerts,
  patient,
  onAcknowledgeAlert,
  onResolveAlert,
  onTriggerEmergencyTest,
  onOpenEmergencyModal,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'acknowledged' | 'resolved'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeCount = alerts.filter((a) => a.status === 'active').length;
  const criticalCount = alerts.filter((a) => a.severity === 'critical' && a.status !== 'resolved').length;

  const filteredAlerts = alerts.filter((alert) => {
    const matchesStatus = statusFilter === 'all' || alert.status === statusFilter;
    const matchesType = typeFilter === 'all' || alert.type === typeFilter;
    const matchesSearch =
      alert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.location.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesType && matchesSearch;
  });

  const getAlertIcon = (type: AlertType, severity: string) => {
    switch (type) {
      case 'safe_zone_breach':
        return <ShieldAlert className="w-5 h-5 text-rose-600" />;
      case 'unacknowledged_reminder':
        return <Clock className="w-5 h-5 text-amber-600" />;
      case 'emergency_sos':
        return <PhoneCall className="w-5 h-5 text-red-600" />;
      case 'fall_detected':
        return <Activity className="w-5 h-5 text-rose-600" />;
      case 'low_battery':
      default:
        return <Bell className="w-5 h-5 text-blue-600" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Top Banner Toolbar */}
      <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Emergency & Incident Alert Dispatch Center
            </h2>
            {activeCount > 0 && (
              <span className="px-3 py-0.5 rounded-full text-xs font-black bg-rose-50 text-rose-800 border border-rose-200 animate-pulse">
                {activeCount} Active
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
            Real-time feed for geofence breaches, unacknowledged critical medications, and SOS calls
          </p>
        </div>

        {/* Quick SOS Simulation & Emergency Action */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            id="alerts-sim-sos-btn"
            onClick={onTriggerEmergencyTest}
            className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 font-black text-xs transition-all shadow-2xs cursor-pointer active:scale-95"
          >
            <AlertTriangle className="w-4 h-4 text-amber-700" />
            <span>Simulate SOS Alert</span>
          </button>

          <button
            id="alerts-open-dispatch-btn"
            onClick={onOpenEmergencyModal}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-700 active:scale-95 text-white font-black text-xs shadow-md shadow-red-600/20 transition-all cursor-pointer"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Emergency Contacts</span>
          </button>
        </div>
      </div>

      {/* Filter and Stats Bar */}
      <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
            <input
              type="text"
              placeholder="Search alert title, location, or incident details..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/40 text-slate-900 text-xs sm:text-sm font-medium shadow-2xs transition-all"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by Incident Type"
              className="px-3.5 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/40 shadow-2xs"
            >
              <option value="all">All Incident Types</option>
              <option value="safe_zone_breach">🚨 Safe Zone Breaches</option>
              <option value="unacknowledged_reminder">⏰ Unacknowledged Reminders</option>
              <option value="emergency_sos">🆘 Emergency SOS Calls</option>
              <option value="fall_detected">⚠️ Fall Detection</option>
              <option value="low_battery">🔋 Low Battery Notices</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              aria-label="Filter by Incident Status"
              className="px-3.5 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/40 shadow-2xs"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active (Unresolved)</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
          {[
            { key: 'all', label: 'All Incidents', count: alerts.length },
            { key: 'active', label: 'Active', count: activeCount },
            { key: 'acknowledged', label: 'Acknowledged', count: alerts.filter(a => a.status === 'acknowledged').length },
            { key: 'resolved', label: 'Resolved History', count: alerts.filter(a => a.status === 'resolved').length },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key as any)}
              className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold border transition-all whitespace-nowrap shadow-2xs ${
                statusFilter === tab.key
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      {/* Alerts Feed */}
      <div className="space-y-4">
        {filteredAlerts.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h3 className="text-lg font-black text-slate-800">No Incidents Found</h3>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              There are no matching safety alerts or breach events in this category.
            </p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const isResolved = alert.status === 'resolved';

            return (
              <div
                key={alert.id}
                id={`alert-card-${alert.id}`}
                className={`bg-white/95 backdrop-blur-xs rounded-3xl p-5 sm:p-6 border transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-2xs ${
                  isResolved
                    ? 'border-slate-200/80 opacity-75 bg-slate-50/50'
                    : alert.severity === 'critical'
                    ? 'border-rose-500 ring-2 ring-rose-400/50 bg-rose-50/20 shadow-md'
                    : 'border-amber-400 ring-1 ring-amber-300/60 bg-amber-50/20 shadow-sm'
                }`}
              >
                {/* Left content */}
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-2xl flex-shrink-0 shadow-2xs mt-0.5 ${
                    alert.severity === 'critical'
                      ? 'bg-rose-600 text-white'
                      : alert.severity === 'warning'
                      ? 'bg-amber-500 text-white'
                      : 'bg-blue-600 text-white'
                  }`}>
                    {getAlertIcon(alert.type, alert.severity)}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-black text-slate-900">{alert.title}</h3>
                      <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {alert.timestamp}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider ${
                        alert.severity === 'critical'
                          ? 'bg-rose-100 text-rose-800'
                          : alert.severity === 'warning'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-blue-100 text-blue-900'
                      }`}>
                        {alert.severity}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                      {alert.message}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-semibold pt-1">
                      <span className="flex items-center gap-1.5 text-slate-700">
                        <MapPin className="w-3.5 h-3.5 text-teal-700" />
                        <span>{alert.location}</span>
                      </span>
                      <span>•</span>
                      <span className="text-slate-600">
                        Action: <strong className="text-slate-800">{alert.actionRequired}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right actions */}
                <div className="flex items-center gap-2 self-end md:self-center flex-shrink-0">
                  {!isResolved ? (
                    <>
                      {alert.status === 'active' && (
                        <button
                          onClick={() => onAcknowledgeAlert(alert.id)}
                          className="px-4 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-black transition-colors shadow-2xs cursor-pointer"
                        >
                          Acknowledge
                        </button>
                      )}
                      <button
                        onClick={() => onResolveAlert(alert.id)}
                        className="px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-black transition-colors shadow-2xs cursor-pointer"
                      >
                        Resolve Alert ✓
                      </button>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold shadow-2xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Incident Resolved</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
