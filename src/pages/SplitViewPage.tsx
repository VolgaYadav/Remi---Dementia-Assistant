import React from 'react';
import { User, ShieldCheck, ArrowLeftRight, Sparkles } from 'lucide-react';
import { PatientDashboard } from './PatientDashboard';
import { CaregiverDashboard } from '../components/caregiver/CaregiverDashboard';

export const SplitViewPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      {/* Informative Sub-header */}
      <div className="bg-indigo-950 border-b border-indigo-800/80 px-4 py-2 text-center text-xs sm:text-sm text-indigo-200 font-bold flex items-center justify-center gap-2">
        <Sparkles className="w-4 h-4 text-indigo-300" />
        <span>
          <b>Live Bidirectional Sync Mode:</b> Tapping <b>DONE</b> or <b>🚨 I NEED HELP</b> on the left updates the Caregiver Console on the right in real-time!
        </span>
      </div>

      {/* Side-by-Side Dual Container */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
        
        {/* Left Side: Patient Tablet (5 cols) */}
        <div className="lg:col-span-5 bg-amber-50/40 flex flex-col h-full overflow-y-auto">
          <div className="bg-teal-900 text-white px-4 py-2 text-xs font-black uppercase tracking-wider flex items-center justify-between sticky top-0 z-20 shadow-xs">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-teal-300" />
              <span>Patient Device (Eleanor Vance's Tablet)</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-teal-800 text-[10px] text-teal-200 font-bold">
              Cognitive Simple UI
            </span>
          </div>

          <div className="flex-1 p-2 sm:p-4">
            <PatientDashboard />
          </div>
        </div>

        {/* Right Side: Caregiver Console (7 cols) */}
        <div className="lg:col-span-7 bg-slate-100 flex flex-col h-full overflow-y-auto">
          <div className="bg-slate-900 text-white px-4 py-2 text-xs font-black uppercase tracking-wider flex items-center justify-between sticky top-0 z-20 shadow-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-400" />
              <span>Caregiver Portal (Dr. Sarah Vance)</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-300 font-bold">
              Clinical Monitoring Center
            </span>
          </div>

          <div className="flex-1">
            <CaregiverDashboard />
          </div>
        </div>

      </div>
    </div>
  );
};
