import React, { useState } from 'react';
import { PhoneCall, Heart, User, ShieldCheck, Stethoscope, Car, Sparkles, Check } from 'lucide-react';
import { PatientProfile } from '../../types';

interface PatientContactsViewProps {
  patient: PatientProfile;
  onEmergencyTrigger: () => void;
}

export const PatientContactsView: React.FC<PatientContactsViewProps> = ({
  patient,
  onEmergencyTrigger,
}) => {
  const [activeCallSim, setActiveCallSim] = useState<string | null>(null);

  const contacts = [
    {
      id: 'sarah',
      name: 'Dr. Sarah Vance',
      relationship: 'Daughter & Primary Caregiver',
      phone: '(415) 555-0192',
      avatarBg: 'bg-teal-600',
      tag: 'Family',
      icon: <Heart className="w-6 h-6 text-rose-300" />,
      note: 'Lives 10 minutes away. Call anytime for any reason.',
    },
    {
      id: 'lucas',
      name: 'Lucas Vance',
      relationship: 'Grandson',
      phone: '(415) 555-0844',
      avatarBg: 'bg-indigo-600',
      tag: 'Family',
      icon: <User className="w-6 h-6 text-indigo-200" />,
      note: 'Loves calling to hear your stories on weekends.',
    },
    {
      id: 'dr_diwedi',
      name: 'Dr. Priyanka Diwedi',
      relationship: 'Primary Doctor & Neurologist',
      phone: '+91 5528918823',
      avatarBg: 'bg-emerald-600',
      tag: 'Doctor',
      icon: <Stethoscope className="w-6 h-6 text-emerald-200" />,
      note: 'Primary Physician & Memory Care Clinic (Appointments & Prescriptions)',
    },
    {
      id: 'transport',
      name: 'SilverRide Senior Transport',
      relationship: 'Scheduled Driver Service',
      phone: '(415) 555-0720',
      avatarBg: 'bg-amber-600',
      tag: 'Transport',
      icon: <Car className="w-6 h-6 text-amber-200" />,
      note: 'Pre-booked rides for appointments and community center.',
    },
  ];

  const handleCall = (name: string, phone: string) => {
    setActiveCallSim(`Calling ${name} at ${phone}...`);
    setTimeout(() => {
      setActiveCallSim(null);
    }, 4500);
  };

  return (
    <div className="space-y-4 sm:space-y-6 lg:space-y-8 animate-in fade-in duration-200">
      {/* Title */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border-2 border-slate-200 shadow-md">
        <div className="flex items-center gap-3 pb-1">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-teal-100 flex items-center justify-center text-teal-800 flex-shrink-0">
            <PhoneCall className="w-5 h-5 sm:w-7 sm:h-7" />
          </div>
          <div>
            <h2 className="text-xl sm:text-3xl lg:text-4xl font-black text-slate-900 leading-tight">
              Call My Family & Doctors
            </h2>
            <p className="text-xs sm:text-base font-bold text-slate-600">
              Tap any button below to connect directly via voice phone.
            </p>
          </div>
        </div>
      </div>

      {/* Call Simulator Banner */}
      {activeCallSim && (
        <div className="bg-teal-700 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 text-center text-base sm:text-2xl font-black shadow-xl animate-in zoom-in-95 flex items-center justify-center gap-2.5">
          <PhoneCall className="w-5 h-5 sm:w-8 sm:h-8 text-teal-300 animate-bounce flex-shrink-0" />
          <span>{activeCallSim}</span>
        </div>
      )}

      {/* Main Emergency Call Box */}
      <div className="bg-rose-50 border-3 sm:border-4 border-rose-500 rounded-2xl sm:rounded-3xl p-4 sm:p-7 space-y-3.5 sm:space-y-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-rose-600 text-white flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5 sm:w-7 sm:h-7" />
            </div>
            <div>
              <h3 className="text-lg sm:text-2xl lg:text-3xl font-black text-rose-950 leading-tight">
                Emergency Assistance
              </h3>
              <p className="text-xs sm:text-base font-bold text-rose-800">
                Direct audio line to caregiver & emergency response
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={onEmergencyTrigger}
          className="w-full py-4 sm:py-6 px-4 sm:px-8 rounded-xl sm:rounded-2xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-black text-lg sm:text-2xl lg:text-3xl tracking-wide flex items-center justify-center gap-2.5 sm:gap-4 shadow-lg shadow-rose-600/30 transition-transform active:scale-95 cursor-pointer min-h-[52px]"
        >
          <PhoneCall className="w-6 h-6 sm:w-8 sm:h-8 animate-pulse flex-shrink-0" />
          <span>DISPATCH EMERGENCY ALERT</span>
        </button>
      </div>

      {/* Contact Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {contacts.map((contact) => (
          <div
            key={contact.id}
            className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border-2 border-slate-200 shadow-md flex flex-col justify-between space-y-4 sm:space-y-6 hover:border-teal-500 transition-all"
          >
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl ${contact.avatarBg} text-white flex items-center justify-center text-lg sm:text-2xl font-black shadow-sm flex-shrink-0`}>
                    {contact.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg sm:text-2xl font-black text-slate-900 truncate">
                      {contact.name}
                    </h3>
                    <p className="text-xs sm:text-base font-bold text-teal-800 truncate">
                      {contact.relationship}
                    </p>
                  </div>
                </div>

                <span className="flex-shrink-0 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] sm:text-xs font-black uppercase tracking-wider">
                  {contact.tag}
                </span>
              </div>

              <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-base font-bold text-slate-700">
                {contact.note}
              </div>
            </div>

            <button
              onClick={() => handleCall(contact.name, contact.phone)}
              className="w-full py-3 sm:py-4 px-4 sm:px-6 rounded-xl sm:rounded-2xl bg-teal-700 hover:bg-teal-800 active:bg-teal-900 text-white font-black text-base sm:text-xl flex items-center justify-center gap-2 sm:gap-3 shadow-md shadow-teal-700/20 transition-transform active:scale-95 cursor-pointer min-h-[48px]"
            >
              <PhoneCall className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
              <span>Call {contact.name.split(' ')[0]}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
