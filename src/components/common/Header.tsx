import React from 'react';
import {
  Shield,
  Bell,
  Radio,
  Clock,
  Heart,
  AlertTriangle,
  RefreshCw,
  PhoneCall,
  UserCheck,
  LogOut,
  Cloud,
  CloudCheck,
  User as UserIcon,
  LogIn,
} from 'lucide-react';
import { PatientProfile, PatientLocationState, CaregiverAlert } from '../../types';
import { useApp } from '../../context/AppContext';

interface HeaderProps {
  patient: PatientProfile;
  locationState: PatientLocationState;
  activeAlerts: CaregiverAlert[];
  onOpenEmergencyModal: () => void;
  onRefreshData: () => void;
  isRefreshing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  patient,
  locationState,
  activeAlerts,
  onOpenEmergencyModal,
  onRefreshData,
  isRefreshing,
}) => {
  const { setRole, user, isFirebaseConnected, isCloudSynced, loginWithGoogle, logoutUser, syncCloudData } = useApp();
  const isBreached = locationState.currentStatus === 'Outside Safe Zone';
  const isNearBoundary = locationState.currentStatus === 'Near Boundary';
  const unreadAlertCount = activeAlerts.filter((a) => a.status === 'active').length;

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4">
          
          {/* Brand & Patient Context */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-teal-700 flex items-center justify-center text-white shadow-md shadow-teal-700/20">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-900">
                    Caregiver Command Hub
                  </h1>
                  <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black bg-teal-50 text-teal-800 border border-teal-200">
                    Live Monitor
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                  <span>Patient: <strong className="text-slate-800 font-bold">{patient.fullName}</strong></span>
                  <span>•</span>
                  <span>{patient.stage}</span>
                </div>
              </div>
            </div>

            {/* Mobile Refresh & SOS */}
            <div className="flex md:hidden items-center gap-2">
              <button
                id="header-refresh-btn-mobile"
                onClick={syncCloudData}
                disabled={isRefreshing}
                aria-label="Refresh telemetry"
                className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 active:scale-95 transition-all"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-teal-700' : ''}`} />
              </button>
              <button
                id="header-sos-btn-mobile"
                onClick={onOpenEmergencyModal}
                className="px-3 py-1.5 rounded-xl bg-red-600 text-white font-black text-xs shadow-sm flex items-center gap-1.5"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>SOS</span>
              </button>
            </div>
          </div>

          {/* Quick Real-Time Status Widgets & Actions */}
          <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto max-w-full pb-1 sm:pb-0 scrollbar-none flex-nowrap md:flex-wrap">
            
            {/* Live Cloud Sync Status Badge */}
            <div
              id="header-cloud-sync-status"
              className="flex-shrink-0 flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl sm:rounded-2xl bg-teal-50 border border-teal-200 text-teal-900 text-xs font-bold shadow-2xs whitespace-nowrap"
              title="Real-time synchronization active with Firebase Cloud Firestore"
            >
              <Cloud className="w-3.5 h-3.5 text-teal-700 animate-pulse flex-shrink-0" />
              <span>Firebase Synced</span>
            </div>

            {/* Live Safe Zone Indicator Pill */}
            <div
              id="header-safe-zone-status"
              className={`flex-shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-xl sm:rounded-2xl border text-xs font-black shadow-2xs transition-all ${
                isBreached
                  ? 'bg-rose-50 border-rose-300 text-rose-800 animate-pulse'
                  : isNearBoundary
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                  isBreached
                    ? 'bg-rose-600 animate-ping'
                    : isNearBoundary
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
              />
              <span className="tracking-tight whitespace-nowrap">
                {isBreached
                  ? '🚨 GEOFENCE BREACH'
                  : isNearBoundary
                  ? '⚠️ Near Safe Boundary'
                  : '🟢 Inside Safe Zone'}
              </span>
            </div>

            {/* Active Unresolved Alerts Counter */}
            {unreadAlertCount > 0 && (
              <div className="flex-shrink-0 flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl sm:rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black shadow-2xs whitespace-nowrap">
                <Bell className="w-3.5 h-3.5 text-amber-700 animate-bounce flex-shrink-0" />
                <span>{unreadAlertCount} Alert{unreadAlertCount > 1 ? 's' : ''}</span>
              </div>
            )}

            {/* Device Battery & Connectivity */}
            <div className="flex-shrink-0 hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-700 shadow-2xs whitespace-nowrap">
              <Radio className="w-3.5 h-3.5 text-teal-700 flex-shrink-0" />
              <span>{patient.deviceStatus.connectionType}</span>
              <span className="text-slate-300">|</span>
              <span className="font-bold text-slate-900">{patient.deviceStatus.batteryPercentage}% Batt</span>
            </div>

            {/* Desktop Refresh Button */}
            <button
              id="header-refresh-btn-desktop"
              onClick={syncCloudData}
              disabled={isRefreshing}
              className="flex-shrink-0 hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200/80 transition-all active:scale-95 whitespace-nowrap min-h-[36px]"
              title="Force sync data from Firestore"
            >
              <RefreshCw className={`w-3.5 h-3.5 flex-shrink-0 ${isRefreshing ? 'animate-spin text-teal-700' : ''}`} />
              <span>Cloud Sync</span>
            </button>

            {/* Google Auth Button / User Profile */}
            {user ? (
              <button
                id="header-user-profile-btn"
                onClick={logoutUser}
                className="flex-shrink-0 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl sm:rounded-2xl bg-teal-100 hover:bg-teal-200 text-teal-900 text-xs font-bold border border-teal-300 transition-all active:scale-95 cursor-pointer whitespace-nowrap min-h-[36px]"
                title={`Signed in as ${user.displayName || user.email}. Click to sign out.`}
              >
                {user.photoURL ? (
                  <img src={user.photoURL} alt="User" className="w-4 h-4 rounded-full" />
                ) : (
                  <UserCheck className="w-3.5 h-3.5 text-teal-700 flex-shrink-0" />
                )}
                <span className="max-w-[100px] truncate">{user.displayName?.split(' ')[0] || 'Caregiver'}</span>
              </button>
            ) : (
              <button
                id="header-google-signin-btn"
                onClick={loginWithGoogle}
                className="flex-shrink-0 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl sm:rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300 transition-all active:scale-95 cursor-pointer whitespace-nowrap min-h-[36px]"
                title="Sign in with Google"
              >
                <LogIn className="w-3.5 h-3.5 text-slate-700 flex-shrink-0" />
                <span>Google Sign In</span>
              </button>
            )}

            {/* Emergency SOS Dispatch */}
            <button
              id="header-sos-btn-desktop"
              onClick={onOpenEmergencyModal}
              className="flex-shrink-0 hidden md:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-2xl bg-red-600 hover:bg-red-700 active:scale-95 text-white font-black text-xs shadow-sm shadow-red-600/20 transition-all cursor-pointer whitespace-nowrap min-h-[36px]"
            >
              <PhoneCall className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Emergency Dispatch</span>
            </button>

            {/* Log Out / Return to Main Page */}
            <button
              id="header-logout-btn"
              onClick={() => setRole('landing')}
              className="flex-shrink-0 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl sm:rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200/80 transition-all active:scale-95 cursor-pointer whitespace-nowrap min-h-[36px]"
              title="Return to main page"
            >
              <LogOut className="w-3.5 h-3.5 text-slate-600 flex-shrink-0" />
              <span>Exit</span>
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};
