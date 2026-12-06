import React, { useState, useEffect } from 'react';
import { Phone, X, ShieldAlert, HeartPulse, User, AlertTriangle } from 'lucide-react';
import { PatientProfile } from '../../types';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: PatientProfile;
  currentLocationName?: string;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({
  isOpen,
  onClose,
  patient,
  currentLocationName = 'Sweetwater Residence',
}) => {
  const [isCalling, setIsCalling] = useState<boolean>(false);
  const [calledContact, setCalledContact] = useState<string | null>(null);

  // Reset when opened
  useEffect(() => {
    if (isOpen) {
      setIsCalling(false);
      setCalledContact(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCallContact = (name: string, phone: string) => {
    setIsCalling(true);
    setCalledContact(`${name} (${phone})`);
  };

  return (
    <div
      id="emergency-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-modal-title"
    >
      <div
        id="emergency-modal-card"
        className="w-full max-w-lg bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-red-500/80 overflow-hidden relative"
      >
        {/* Top Emergency Banner */}
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/20 rounded-2xl animate-pulse shadow-2xs">
              <ShieldAlert className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 id="emergency-modal-title" className="text-xl sm:text-2xl font-black tracking-tight">
                Emergency Caregiver Dispatch
              </h2>
              <p className="text-red-100 text-xs sm:text-sm font-medium">
                Active safety and contact protocol for {patient.fullName}
              </p>
            </div>
          </div>
          <button
            id="emergency-modal-close"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-colors"
            aria-label="Close emergency modal"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Patient Orientation & Status */}
          <div className="bg-amber-50/80 rounded-2xl p-4 border border-amber-200/80 flex items-start gap-3.5 shadow-2xs">
            <HeartPulse className="w-6 h-6 text-amber-700 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-black text-amber-950 text-base">
                Current Location: {currentLocationName}
              </h4>
              <p className="text-amber-800 text-xs mt-0.5 font-medium">
                Safe zone perimeter monitored. Cellular voice and GPS channel active.
              </p>
            </div>
          </div>

          {/* Calling State */}
          {isCalling && (
            <div className="bg-emerald-50/90 border border-emerald-500 rounded-2xl p-5 text-center space-y-2 animate-in zoom-in-95 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md shadow-emerald-600/20 animate-pulse">
                <Phone className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-black text-emerald-950">Calling {calledContact}</h4>
              <p className="text-emerald-800 text-sm font-medium">
                Connection established. Direct emergency audio active.
              </p>
            </div>
          )}

          {/* Big Action Buttons */}
          <div className="space-y-3 pt-2">
            {/* Primary Caregiver Call Button */}
            <button
              id="call-primary-caregiver-btn"
              onClick={() => handleCallContact(patient.primaryCaregiver.name, patient.primaryCaregiver.phone)}
              className="w-full bg-teal-700 hover:bg-teal-800 text-white p-4 sm:p-5 rounded-2xl flex items-center justify-between shadow-md shadow-teal-700/20 hover:shadow-lg transition-all active:scale-98 text-left"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-teal-800/80 flex items-center justify-center flex-shrink-0 shadow-2xs">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <span className="block text-[11px] uppercase tracking-wider font-black text-teal-200">
                    Primary Guardian / Family
                  </span>
                  <span className="block text-lg sm:text-xl font-black text-white">
                    Call {patient.primaryCaregiver.name}
                  </span>
                  <span className="block text-xs text-teal-100 font-medium">{patient.primaryCaregiver.phone}</span>
                </div>
              </div>
              <Phone className="w-7 h-7 text-teal-200" />
            </button>

            {/* Emergency Services 102 */}
            <button
              id="call-emergency-102-btn"
              onClick={() => handleCallContact('Emergency Ambulance & Medical Dispatch (102)', '102')}
              className="w-full bg-red-600 hover:bg-red-700 text-white p-4 sm:p-5 rounded-2xl flex items-center justify-between shadow-md shadow-red-600/20 hover:shadow-lg transition-all active:scale-98 text-left"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-red-800 flex items-center justify-center flex-shrink-0 shadow-2xs">
                  <AlertTriangle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <span className="block text-[11px] uppercase tracking-wider font-black text-red-200">
                    Immediate Medical / Ambulance Dispatch
                  </span>
                  <span className="block text-lg sm:text-xl font-black text-white">Call 102 Emergency Ambulance</span>
                  <span className="block text-xs text-red-100 font-medium">National Medical & Ambulance Emergency Services</span>
                </div>
              </div>
              <Phone className="w-7 h-7 text-red-200" />
            </button>
          </div>

          {/* Cancel / Safe Button */}
          <div className="pt-2 text-center">
            <button
              id="cancel-emergency-btn"
              onClick={onClose}
              className="w-full py-3.5 px-6 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-base border border-slate-200/80 transition-colors shadow-2xs"
            >
              Close Window
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
