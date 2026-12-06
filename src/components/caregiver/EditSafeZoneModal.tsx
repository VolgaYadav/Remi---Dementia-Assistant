import React, { useState, useEffect } from 'react';
import { X, MapPin, Radio, Shield, Check, Compass } from 'lucide-react';
import { SafeZoneConfig } from '../../types';

interface EditSafeZoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  safeZone: SafeZoneConfig;
  onSave: (updated: Partial<SafeZoneConfig>) => void;
}

export const EditSafeZoneModal: React.FC<EditSafeZoneModalProps> = ({
  isOpen,
  onClose,
  safeZone,
  onSave,
}) => {
  const [centerName, setCenterName] = useState(safeZone.centerName);
  const [address, setAddress] = useState(safeZone.address);
  const [radiusMeters, setRadiusMeters] = useState(safeZone.radiusMeters);
  const [latitude, setLatitude] = useState(safeZone.latitude);
  const [longitude, setLongitude] = useState(safeZone.longitude);
  const [isMonitoringEnabled, setIsMonitoringEnabled] = useState(safeZone.isMonitoringEnabled);

  useEffect(() => {
    setCenterName(safeZone.centerName);
    setAddress(safeZone.address);
    setRadiusMeters(safeZone.radiusMeters);
    setLatitude(safeZone.latitude);
    setLongitude(safeZone.longitude);
    setIsMonitoringEnabled(safeZone.isMonitoringEnabled);
  }, [safeZone, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      centerName: centerName.trim() || 'Primary Safe Zone',
      address: address.trim(),
      radiusMeters: Number(radiusMeters) || 50,
      latitude: Number(latitude) || 45.5152,
      longitude: Number(longitude) || -122.6784,
      isMonitoringEnabled,
      lastUpdated: 'Just now',
    });
    onClose();
  };

  return (
    <div
      id="edit-safezone-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div
        id="edit-safezone-modal-card"
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-700 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/15 rounded-2xl shadow-2xs">
              <Compass className="w-6 h-6 text-teal-100" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-white">
                Configure Safe Zone Geofence
              </h2>
              <p className="text-teal-100 text-xs font-medium">
                Define the safety perimeter and central anchor location
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/15 text-teal-100 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Center Name */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5">
              Safe Zone Center Label *
            </label>
            <input
              type="text"
              required
              value={centerName}
              onChange={(e) => setCenterName(e.target.value)}
              placeholder="e.g. Sweetwater Primary Residence"
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600 text-slate-900 text-sm font-semibold shadow-2xs"
            />
          </div>

          {/* Center Street Address */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-teal-700" />
              <span>Full Physical Address</span>
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. 742 Evergreen Terrace, Maplewood Heights"
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600 text-slate-900 text-sm font-semibold shadow-2xs"
            />
          </div>

          {/* Radius Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700">
                Geofence Radius (Meters)
              </label>
              <span className="text-sm font-black text-teal-800 bg-teal-50 px-3 py-0.5 rounded-full border border-teal-200">
                {radiusMeters} meters (~{Math.round(radiusMeters * 3.28)} ft)
              </span>
            </div>
            <input
              type="range"
              min="15"
              max="300"
              step="5"
              value={radiusMeters}
              onChange={(e) => setRadiusMeters(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-700"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-bold mt-1">
              <span>15m (Room)</span>
              <span>60m (Property)</span>
              <span>150m (Block)</span>
              <span>300m (Neighborhood)</span>
            </div>
          </div>

          {/* Coordinates */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                Latitude
              </label>
              <input
                type="number"
                step="0.0001"
                value={latitude}
                onChange={(e) => setLatitude(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/60 text-xs font-mono text-slate-800 shadow-2xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                Longitude
              </label>
              <input
                type="number"
                step="0.0001"
                value={longitude}
                onChange={(e) => setLongitude(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/60 text-xs font-mono text-slate-800 shadow-2xs"
              />
            </div>
          </div>

          {/* Monitoring Active Toggle */}
          <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
            <div>
              <span className="text-xs font-black text-slate-900 block">Active Geofence Tracking</span>
              <span className="text-[11px] text-slate-500 block">Trigger alerts if patient exits this boundary</span>
            </div>
            <button
              type="button"
              onClick={() => setIsMonitoringEnabled(!isMonitoringEnabled)}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out ${
                isMonitoringEnabled ? 'bg-teal-700' : 'bg-slate-300'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                  isMonitoringEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-black text-sm shadow-md shadow-teal-700/20 transition-all"
            >
              Save Safe Zone
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
