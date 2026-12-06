import React from 'react';
import {
  User,
  Heart,
  Phone,
  Radio,
  Battery,
  Shield,
  Activity,
  Calendar,
  FileText,
  Clock,
  Sparkles,
  Smartphone,
  Cpu,
} from 'lucide-react';
import { PatientProfile, PatientLocationState } from '../../types';

interface PatientProfileTabProps {
  patient: PatientProfile;
  locationState: PatientLocationState;
}

export const PatientProfileTab: React.FC<PatientProfileTabProps> = ({
  patient,
  locationState,
}) => {
  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      
      {/* Patient Profile Card Header */}
      <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-teal-800 via-teal-700 to-emerald-600 text-white font-black text-3xl sm:text-4xl flex items-center justify-center shadow-md shadow-teal-700/25 flex-shrink-0">
            {patient.preferredName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {patient.fullName}
              </h2>
              <span className="px-3 py-0.5 rounded-full text-xs font-black bg-teal-50 text-teal-800 border border-teal-200">
                Patient ID: {patient.id}
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-600 mt-1">
              Age {patient.age} • Preferred Name: <strong className="text-slate-900 font-bold">"{patient.preferredName}"</strong>
            </p>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Clinical Assessment: {patient.condition}
            </p>
          </div>
        </div>

        <div className="bg-teal-50/80 p-4 sm:p-5 rounded-2xl border border-teal-200/80 text-left md:text-right shadow-2xs">
          <span className="text-[11px] font-black uppercase tracking-wider text-teal-800 block">Staging Diagnosis</span>
          <span className="text-lg font-black text-teal-950 block mt-0.5">{patient.stage}</span>
          <span className="text-xs text-teal-800/80 font-medium block mt-1">Care Level: Independent with Remote Monitoring</span>
        </div>
      </div>

      {/* Clinical Notes & Contacts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Contact Hierarchy */}
        <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Phone className="w-5 h-5 text-teal-700" />
            <h3 className="font-black text-slate-900 text-base">Caregiver & Emergency Contacts</h3>
          </div>

          {/* Primary Caregiver */}
          <div className="p-4 bg-teal-50/70 rounded-2xl border border-teal-200/80 shadow-2xs space-y-1">
            <div className="flex justify-between items-start">
              <span className="text-[11px] font-black uppercase tracking-wider text-teal-800">
                Primary Guardian
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                Available On-Call
              </span>
            </div>
            <strong className="text-slate-900 font-black text-base block">{patient.primaryCaregiver.name}</strong>
            <p className="text-xs text-slate-600 font-medium">{patient.primaryCaregiver.relationship}</p>
            <div className="flex items-center justify-between pt-2 mt-2 border-t border-teal-200/60 text-xs font-bold text-slate-700">
              <span>{patient.primaryCaregiver.phone}</span>
              <span className="text-teal-800 font-semibold">{patient.primaryCaregiver.email}</span>
            </div>
          </div>

          {/* Secondary Contact */}
          <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Secondary Family Contact
            </span>
            <strong className="text-slate-900 font-black text-base block">{patient.secondaryContact.name}</strong>
            <p className="text-xs text-slate-600 font-medium">{patient.secondaryContact.relationship}</p>
            <div className="pt-1 text-xs font-bold text-slate-700">
              <span>Phone: {patient.secondaryContact.phone}</span>
            </div>
          </div>

          {/* Primary Doctor */}
          {patient.primaryDoctor && (
            <div className="p-4 bg-emerald-50/80 rounded-2xl border border-emerald-200/80 shadow-2xs space-y-1">
              <div className="flex justify-between items-start">
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800">
                  Primary Physician / Doctor
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-200 text-emerald-900">
                  Medical Lead
                </span>
              </div>
              <strong className="text-slate-900 font-black text-base block">{patient.primaryDoctor.name}</strong>
              <p className="text-xs text-slate-600 font-medium">{patient.primaryDoctor.specialty} • {patient.primaryDoctor.hospital}</p>
              <div className="pt-1 text-xs font-black text-emerald-800">
                <span>Phone: {patient.primaryDoctor.phone}</span>
              </div>
            </div>
          )}
        </div>

        {/* Clinical Care Protocols */}
        <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Heart className="w-5 h-5 text-rose-600" />
            <h3 className="font-black text-slate-900 text-base">Care Protocols & Daily Guidelines</h3>
          </div>

          <div className="space-y-2.5 text-xs sm:text-sm">
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 shadow-2xs space-y-0.5">
              <strong className="text-slate-900 font-black block">Dietary & Hydration Target:</strong>
              <p className="text-slate-600 font-medium">Minimum 64 oz daily hydration. Low-sodium diet with antioxidant fruits.</p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 shadow-2xs space-y-0.5">
              <strong className="text-slate-900 font-black block">Sundowning Mitigation:</strong>
              <p className="text-slate-600 font-medium">Automated dim warm lighting at 08:30 PM with classical acoustic music.</p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 shadow-2xs space-y-0.5">
              <strong className="text-slate-900 font-black block">Wandering Prevention Protocol:</strong>
              <p className="text-slate-600 font-medium">Gentle voice guidance triggers when approaching the outer garden fence.</p>
            </div>
          </div>
        </div>

      </div>

      {/* Patient Device & Sensor Hardware Telemetry */}
      <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm space-y-5">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Smartphone className="w-5 h-5 text-teal-700" />
          <h3 className="font-black text-slate-900 text-base">Assisted Device & Sensor Hardware Health</h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-4 bg-slate-50/90 rounded-2xl border border-slate-200/80 shadow-2xs">
            <Battery className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Battery Level</span>
            <span className="text-xl font-black text-slate-900 block mt-1">{patient.deviceStatus.batteryPercentage}%</span>
            <span className="text-[11px] text-slate-400 font-medium">Discharging (Normal)</span>
          </div>

          <div className="p-4 bg-slate-50/90 rounded-2xl border border-slate-200/80 shadow-2xs">
            <Radio className="w-6 h-6 text-teal-700 mx-auto mb-1" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Network Sync</span>
            <span className="text-sm font-black text-slate-900 block mt-1">{patient.deviceStatus.connectionType}</span>
            <span className="text-[11px] text-emerald-600 font-black">Signal: {patient.deviceStatus.signalStrength}</span>
          </div>

          <div className="p-4 bg-slate-50/90 rounded-2xl border border-slate-200/80 shadow-2xs">
            <Cpu className="w-6 h-6 text-blue-600 mx-auto mb-1" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">OS Firmware</span>
            <span className="text-sm font-black text-slate-900 block mt-1">{patient.deviceStatus.firmwareVersion}</span>
            <span className="text-[11px] text-slate-400 font-medium">Up to Date</span>
          </div>

          <div className="p-4 bg-slate-50/90 rounded-2xl border border-slate-200/80 shadow-2xs">
            <Clock className="w-6 h-6 text-purple-600 mx-auto mb-1" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Last Telemetry</span>
            <span className="text-sm font-black text-slate-900 block mt-1">1 min ago</span>
            <span className="text-[11px] text-emerald-600 font-black">Online 24/7</span>
          </div>
        </div>
      </div>

    </div>
  );
};
