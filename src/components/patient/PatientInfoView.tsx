import React from 'react';
import { User, MapPin, Heart, Shield, Music, Sparkles } from 'lucide-react';
import { PatientProfile } from '../../types';

interface PatientInfoViewProps {
  patient: PatientProfile;
}

export const PatientInfoView: React.FC<PatientInfoViewProps> = ({ patient }) => {
  return (
    <div className="space-y-4 sm:space-y-6 lg:space-y-8 animate-in fade-in duration-200">
      {/* Title */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border-2 border-slate-200 shadow-md">
        <div className="flex items-center gap-3 pb-1">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-teal-100 flex items-center justify-center text-teal-800 flex-shrink-0">
            <User className="w-5 h-5 sm:w-7 sm:h-7" />
          </div>
          <div>
            <h2 className="text-xl sm:text-3xl lg:text-4xl font-black text-slate-900 leading-tight">
              My Information & Preferences
            </h2>
            <p className="text-xs sm:text-base font-bold text-slate-600">
              Your personal details, home address, and comforting favorites.
            </p>
          </div>
        </div>
      </div>

      {/* Main Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        
        {/* Name & Identity */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border-2 border-slate-200 shadow-md space-y-3 sm:space-y-4">
          <div className="flex items-center gap-2.5 sm:gap-3 border-b pb-2.5 sm:pb-3 border-slate-100">
            <User className="w-5 h-5 sm:w-6 sm:h-6 text-teal-700 flex-shrink-0" />
            <h3 className="text-lg sm:text-2xl font-black text-slate-900 leading-tight">
              Who I Am
            </h3>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-500">Full Name</p>
            <p className="text-xl sm:text-2xl font-black text-slate-900">{patient.fullName}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-500">Preferred Name</p>
            <p className="text-xl sm:text-2xl font-black text-teal-800">{patient.preferredName}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-500">Age & Stage</p>
            <p className="text-sm sm:text-base font-bold text-slate-800">Age {patient.age} · {patient.diagnosisStage} Stage Support</p>
          </div>
        </div>

        {/* Home Address */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border-2 border-slate-200 shadow-md space-y-3 sm:space-y-4">
          <div className="flex items-center gap-2.5 sm:gap-3 border-b pb-2.5 sm:pb-3 border-slate-100">
            <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-rose-600 flex-shrink-0" />
            <h3 className="text-lg sm:text-2xl font-black text-slate-900 leading-tight">
              My Home Address
            </h3>
          </div>
          <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
            <p className="text-base sm:text-2xl font-black text-slate-900">
              {patient.address}
            </p>
            <p className="text-xs sm:text-sm font-bold text-slate-600">
              Safe residential neighborhood with caring neighbors.
            </p>
          </div>
        </div>

        {/* Primary Caregiver Info */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border-2 border-slate-200 shadow-md space-y-3 sm:space-y-4">
          <div className="flex items-center gap-2.5 sm:gap-3 border-b pb-2.5 sm:pb-3 border-slate-100">
            <Heart className="w-5 h-5 sm:w-6 sm:h-6 text-rose-500 flex-shrink-0" />
            <h3 className="text-lg sm:text-2xl font-black text-slate-900 leading-tight">
              My Primary Caregiver
            </h3>
          </div>
          <div className="space-y-1">
            <p className="text-xl sm:text-2xl font-black text-slate-900">
              {patient.primaryCaregiver.name}
            </p>
            <p className="text-sm sm:text-base font-bold text-teal-800">
              {patient.primaryCaregiver.relationship} · {patient.primaryCaregiver.phone}
            </p>
            <p className="text-xs sm:text-sm font-medium text-slate-600 pt-0.5">
              Email: {patient.primaryCaregiver.email}
            </p>
          </div>
        </div>

        {/* Comforting Favorites & Music */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border-2 border-slate-200 shadow-md space-y-3 sm:space-y-4">
          <div className="flex items-center gap-2.5 sm:gap-3 border-b pb-2.5 sm:pb-3 border-slate-100">
            <Music className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-600 flex-shrink-0" />
            <h3 className="text-lg sm:text-2xl font-black text-slate-900 leading-tight">
              Favorite Things & Comforts
            </h3>
          </div>
          <div className="space-y-2 text-xs sm:text-base font-bold text-slate-700">
            <p>☕ <b>Morning Drink:</b> Earl Grey Tea with a drop of honey</p>
            <p>🎵 <b>Music:</b> Frank Sinatra, Ella Fitzgerald, Classic Jazz</p>
            <p>🌷 <b>Favorite Activity:</b> Sitting in the garden with Charlie</p>
          </div>
        </div>

      </div>
    </div>
  );
};
