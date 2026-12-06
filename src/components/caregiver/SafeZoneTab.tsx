import React, { useState } from 'react';
import {
  Compass,
  MapPin,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Radio,
  Clock,
  Settings,
  Sliders,
  AlertTriangle,
  RefreshCw,
  Navigation,
  Crosshair,
  Layers,
  Map as MapIcon,
  Maximize2,
  CheckCircle,
  Play,
} from 'lucide-react';
import {
  SafeZoneConfig,
  PatientLocationState,
  PatientProfile,
  SafeZoneState,
} from '../../types';

interface SafeZoneTabProps {
  safeZone: SafeZoneConfig;
  locationState: PatientLocationState;
  patient: PatientProfile;
  onUpdateRadius: (newRadius: number) => void;
  onToggleMonitoring: () => void;
  onOpenEditSafeZoneModal: () => void;
  onSimulateLocationState: (
    status: SafeZoneState,
    locationName: string,
    distanceMeters: number
  ) => void;
}

export const SafeZoneTab: React.FC<SafeZoneTabProps> = ({
  safeZone,
  locationState,
  patient,
  onUpdateRadius,
  onToggleMonitoring,
  onOpenEditSafeZoneModal,
  onSimulateLocationState,
}) => {
  const [mapLayer, setMapLayer] = useState<'satellite' | 'street' | 'topographic'>('street');
  const [isSimulatingPing, setIsSimulatingPing] = useState(false);

  const isBreached = locationState.currentStatus === 'Outside Safe Zone';
  const isNearBoundary = locationState.currentStatus === 'Near Boundary';

  const handlePingLocation = () => {
    setIsSimulatingPing(true);
    setTimeout(() => {
      setIsSimulatingPing(false);
    }, 900);
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      
      {/* Top Header / Control Toolbar */}
      <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Safe Zone & Geofence Perimeter Monitoring
            </h2>
            <span className="px-3 py-0.5 rounded-full text-xs font-black bg-teal-50 text-teal-800 border border-teal-200">
              Live GPS Radar
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
            Real-time perimeter tracking, breach detection, and customized safe boundary radius
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="safezone-edit-btn"
            onClick={onOpenEditSafeZoneModal}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-black text-xs shadow-2xs transition-all active:scale-95 cursor-pointer"
          >
            <Settings className="w-4 h-4 text-teal-700" />
            <span>Edit Safe Zone Center</span>
          </button>

          <button
            id="safezone-toggle-monitoring-btn"
            onClick={onToggleMonitoring}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black transition-all shadow-2xs active:scale-95 cursor-pointer ${
              safeZone.isMonitoringEnabled
                ? 'bg-teal-700 hover:bg-teal-800 text-white'
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>{safeZone.isMonitoringEnabled ? 'Monitoring Enabled ✓' : 'Monitoring Paused'}</span>
          </button>
        </div>
      </div>

      {/* PROMINENT STATUS BANNER (As specified by User Request) */}
      <div
        id="safezone-main-status-banner"
        className={`rounded-3xl p-6 sm:p-8 border shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-all ${
          isBreached
            ? 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white border-red-400 animate-pulse'
            : isNearBoundary
            ? 'bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white border-amber-300'
            : 'bg-gradient-to-r from-emerald-600 via-teal-700 to-teal-800 text-white border-emerald-400'
        }`}
      >
        <div className="flex items-start sm:items-center gap-5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-white/20 flex items-center justify-center flex-shrink-0 shadow-md">
            {isBreached ? (
              <ShieldAlert className="w-10 h-10 text-white animate-bounce" />
            ) : isNearBoundary ? (
              <AlertTriangle className="w-10 h-10 text-white" />
            ) : (
              <ShieldCheck className="w-10 h-10 text-white" />
            )}
          </div>
          <div>
            <span className="text-xs uppercase tracking-widest font-black text-white/90 block mb-1">
              Geofence Verification System
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight">
              {isBreached
                ? '🚨 SAFE ZONE BREACH DETECTED'
                : isNearBoundary
                ? '⚠️ PATIENT NEAR SAFE ZONE BOUNDARY'
                : '🟢 PATIENT IS INSIDE THE SAFE ZONE'}
            </h1>
            <p className="text-white/90 text-xs sm:text-sm font-medium mt-1">
              {isBreached
                ? `Patient has exited the designated perimeter. Distance: ${locationState.distanceFromCenterMeters}m (Limit: ${safeZone.radiusMeters}m).`
                : isNearBoundary
                ? `Patient is within 5 meters of the outer property fence. Distance: ${locationState.distanceFromCenterMeters}m.`
                : `Patient Eleanor Vance is safely within the designated ${safeZone.radiusMeters}m perimeter around ${safeZone.centerName}.`}
            </p>
          </div>
        </div>

        {/* Live Coordinate Pill */}
        <div className="bg-black/20 backdrop-blur-xs p-4 rounded-2xl border border-white/20 flex-shrink-0 text-left md:text-right space-y-1 w-full md:w-auto">
          <span className="text-[11px] font-bold text-white/80 uppercase tracking-wider block">Telemetry Status</span>
          <span className="text-sm font-black text-white block">GPS Accuracy: ±{locationState.accuracyMeters}m</span>
          <span className="text-xs text-white/80 font-medium block">Last Updated: {locationState.lastUpdatedTimestamp}</span>
        </div>
      </div>

      {/* Main Grid: Interactive Map Placeholder & Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: High-Tech Visual Map Placeholder */}
        <div className="lg:col-span-2 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-white rounded-3xl p-6 sm:p-7 border border-slate-800 shadow-xl relative overflow-hidden flex flex-col justify-between">
          
          {/* Map Controls Header Overlay */}
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-500/20 border border-teal-400/30 text-teal-300 flex items-center justify-center shadow-2xs">
                <Radio className={`w-5 h-5 ${isSimulatingPing ? 'animate-ping' : ''}`} />
              </div>
              <div>
                <h3 className="text-base font-black text-white">Geofence Radar Matrix</h3>
                <p className="text-xs text-slate-400 font-mono">
                  Anchor: {safeZone.latitude.toFixed(4)}° N, {safeZone.longitude.toFixed(4)}° W
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex bg-slate-800 p-1 rounded-xl text-xs font-bold">
                <button
                  onClick={() => setMapLayer('street')}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${mapLayer === 'street' ? 'bg-teal-700 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  Street
                </button>
                <button
                  onClick={() => setMapLayer('satellite')}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${mapLayer === 'satellite' ? 'bg-teal-700 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  Satellite
                </button>
              </div>

              <button
                onClick={handlePingLocation}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 transition-colors shadow-2xs cursor-pointer"
                title="Ping GPS Beacon"
              >
                <RefreshCw className={`w-4 h-4 ${isSimulatingPing ? 'animate-spin text-teal-400' : ''}`} />
              </button>
            </div>
          </div>

          {/* Interactive Visual Radar / Map Canvas Graphic */}
          <div className="my-6 h-80 sm:h-96 w-full rounded-2xl bg-slate-950 border border-slate-800 relative flex items-center justify-center overflow-hidden shadow-inner">
            
            {/* Background Map Grid & Streets Simulation */}
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#2dd4bf_1px,transparent_1px)] [background-size:24px_24px]" />
            <div className="absolute inset-0 border-t border-b border-teal-500/10" />
            <div className="absolute inset-0 border-l border-r border-teal-500/10" />

            {/* Radar Crosshairs */}
            <div className="absolute w-full h-[1px] bg-teal-500/20" />
            <div className="absolute h-full w-[1px] bg-teal-500/20" />

            {/* Concentric Geofence Radar Rings */}
            <div className="absolute w-[280px] sm:w-[340px] h-[280px] sm:h-[340px] rounded-full border border-teal-500/20 animate-pulse" />
            <div className="absolute w-[200px] sm:w-[240px] h-[200px] sm:h-[240px] rounded-full border border-teal-500/30" />
            <div className="absolute w-[120px] sm:w-[140px] h-[120px] sm:h-[140px] rounded-full border border-teal-500/40" />

            {/* Designated Safe Zone Perimeter Circle (Scaled with safeZone.radiusMeters) */}
            <div
              className={`absolute rounded-full border-2 transition-all duration-500 flex items-center justify-center ${
                isBreached
                  ? 'border-rose-500 bg-rose-500/10 ring-4 ring-rose-500/20'
                  : isNearBoundary
                  ? 'border-amber-400 bg-amber-400/10 ring-2 ring-amber-400/20'
                  : 'border-teal-400 bg-teal-500/10'
              }`}
              style={{
                width: `${Math.min(320, Math.max(140, safeZone.radiusMeters * 3.5))}px`,
                height: `${Math.min(320, Math.max(140, safeZone.radiusMeters * 3.5))}px`,
              }}
            >
              <span className="absolute top-2 px-2 py-0.5 rounded-full bg-slate-900/90 text-teal-300 text-[10px] font-mono border border-teal-400/40">
                Safe Boundary: {safeZone.radiusMeters}m
              </span>
            </div>

            {/* Safe Center (Home) Marker */}
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-teal-500 text-slate-950 flex items-center justify-center shadow-lg shadow-teal-500/40 ring-4 ring-teal-500/20">
                <MapPin className="w-4 h-4" />
              </div>
              <span className="mt-1 px-2 py-0.5 rounded-md bg-slate-900/90 text-slate-300 text-[10px] font-bold border border-slate-700">
                Safe Center
              </span>
            </div>

            {/* Patient Live Position Marker (Moves dynamically depending on state) */}
            <div
              className={`absolute transition-all duration-700 flex flex-col items-center ${
                isBreached
                  ? 'translate-x-32 -translate-y-24'
                  : isNearBoundary
                  ? 'translate-x-20 -translate-y-12'
                  : 'translate-x-4 translate-y-6'
              }`}
            >
              {/* Pulsing beacon waves */}
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center shadow-lg relative ${
                  isBreached
                    ? 'bg-rose-600 text-white animate-bounce ring-4 ring-rose-500/40'
                    : isNearBoundary
                    ? 'bg-amber-500 text-white ring-4 ring-amber-400/40'
                    : 'bg-emerald-500 text-white ring-4 ring-emerald-400/40'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" />
                <div
                  className={`absolute -inset-2 rounded-full border-2 animate-ping ${
                    isBreached ? 'border-rose-500' : 'border-emerald-400'
                  }`}
                />
              </div>

              <div className="mt-1 px-2 py-0.5 rounded-md bg-slate-900/95 text-white text-[10px] font-black border border-slate-700 whitespace-nowrap shadow-md">
                👤 Eleanor ({locationState.distanceFromCenterMeters}m)
              </div>
            </div>

            {/* Distance Vector Label */}
            <div className="absolute bottom-3 left-3 bg-slate-900/90 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono text-slate-300">
              Distance: <strong className="text-teal-300">{locationState.distanceFromCenterMeters}m</strong> / Limit: <strong className="text-teal-300">{safeZone.radiusMeters}m</strong>
            </div>

            {/* Status Watermark */}
            <div className="absolute bottom-3 right-3 bg-slate-900/90 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono">
              Status: <span className={isBreached ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>{locationState.currentStatus}</span>
            </div>
          </div>

          {/* Location Details Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-800 text-xs">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-teal-400 flex-shrink-0" />
              <div>
                <span className="text-slate-400 block">Current Detected Area:</span>
                <span className="font-bold text-white">{locationState.lastKnownLocationName}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-teal-400 flex-shrink-0" />
              <div>
                <span className="text-slate-400 block">GPS Telemetry Pulse:</span>
                <span className="font-bold text-white">{locationState.lastUpdatedTimestamp}</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Col: Safe Zone Configuration & Simulation Testing Controls */}
        <div className="space-y-6">
          
          {/* Safe Zone Details & Radius Slider */}
          <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-teal-700" />
                <h3 className="font-black text-slate-900 text-base">Geofence Controls</h3>
              </div>
              <button
                onClick={onOpenEditSafeZoneModal}
                className="text-xs font-black text-teal-700 hover:text-teal-900 underline cursor-pointer"
              >
                Edit Center
              </button>
            </div>

            {/* Current Center Address */}
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Center Anchor</span>
              <strong className="text-slate-900 text-sm font-black block">{safeZone.centerName}</strong>
              <p className="text-xs text-slate-600 font-medium">{safeZone.address}</p>
            </div>

            {/* Interactive Radius Adjustment */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-black uppercase tracking-wider text-slate-700">
                  Radius In Meters
                </label>
                <span className="text-xs font-black text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
                  {safeZone.radiusMeters}m
                </span>
              </div>

              <input
                type="range"
                min="20"
                max="250"
                step="5"
                value={safeZone.radiusMeters}
                onChange={(e) => onUpdateRadius(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-700"
              />

              {/* Radius Quick Presets */}
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {[30, 60, 100, 200].map((r) => (
                  <button
                    key={r}
                    onClick={() => onUpdateRadius(r)}
                    className={`py-1.5 px-2 rounded-xl text-xs font-black border transition-all ${
                      safeZone.radiusMeters === r
                        ? 'bg-teal-700 text-white border-teal-700 shadow-2xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {r}m
                  </button>
                ))}
              </div>
            </div>

            {/* Safety Guidelines */}
            <div className="p-3 bg-teal-50/70 rounded-2xl border border-teal-200/80 text-xs text-teal-900 font-medium space-y-1">
              <span className="font-black block">💡 Caregiver Best Practice</span>
              <p className="text-slate-700 text-[11px] leading-relaxed">
                For early-to-moderate Alzheimer's, a 45m to 60m radius encompasses the entire residence and garden while preventing wandering onto neighborhood streets.
              </p>
            </div>
          </div>

          {/* SIMULATION CONTROLS PANEL (For Caretaker Testing) */}
          <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Play className="w-4 h-4 text-teal-700" />
              <h3 className="font-black text-slate-900 text-sm">Interactive GPS Simulation</h3>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Simulate patient movements to test breach alerts and response workflows:
            </p>

            <div className="space-y-2">
              <button
                id="sim-inside-btn"
                onClick={() =>
                  onSimulateLocationState('Inside Safe Zone', 'Living Room & Sunroom', 18)
                }
                className={`w-full py-2.5 px-3.5 rounded-2xl text-xs font-black border transition-all flex items-center justify-between shadow-2xs cursor-pointer ${
                  locationState.currentStatus === 'Inside Safe Zone'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>🟢 Inside Safe Zone (18m)</span>
                {locationState.currentStatus === 'Inside Safe Zone' && <CheckCircle className="w-4 h-4" />}
              </button>

              <button
                id="sim-boundary-btn"
                onClick={() =>
                  onSimulateLocationState('Near Boundary', 'North Garden Perimeter Gate', 54)
                }
                className={`w-full py-2.5 px-3.5 rounded-2xl text-xs font-black border transition-all flex items-center justify-between shadow-2xs cursor-pointer ${
                  locationState.currentStatus === 'Near Boundary'
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>⚠️ Near Boundary Gate (54m)</span>
                {locationState.currentStatus === 'Near Boundary' && <CheckCircle className="w-4 h-4" />}
              </button>

              <button
                id="sim-breach-btn"
                onClick={() =>
                  onSimulateLocationState('Outside Safe Zone', 'Oak Street Sidewalk (Northbound)', 120)
                }
                className={`w-full py-2.5 px-3.5 rounded-2xl text-xs font-black border transition-all flex items-center justify-between shadow-2xs cursor-pointer ${
                  locationState.currentStatus === 'Outside Safe Zone'
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
                }`}
              >
                <span>🚨 Trigger Safe Zone Breach (120m)</span>
                {locationState.currentStatus === 'Outside Safe Zone' && <CheckCircle className="w-4 h-4" />}
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
