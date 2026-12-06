import React, { useState } from 'react';
import {
  HeartPulse,
  User,
  ShieldCheck,
  Radio,
  ArrowRight,
  Camera,
  Scan,
  Sparkles,
  Lock,
  Mic,
  BookOpen,
  LogIn,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FaceRecognitionModal } from '../components/auth/FaceRecognitionModal';

export const LandingPage: React.FC = () => {
  const { setRole, authenticateViaFace, user, loginWithGoogle, logoutUser, isFirebaseConnected } = useApp();
  const [isFaceModalOpen, setIsFaceModalOpen] = useState(false);
  const [faceModalRole, setFaceModalRole] = useState<'patient' | 'caregiver'>('patient');

  const handleOpenFaceScan = (role: 'patient' | 'caregiver') => {
    setFaceModalRole(role);
    setIsFaceModalOpen(true);
  };

  const handleFaceSuccess = (role: 'patient' | 'caregiver') => {
    setIsFaceModalOpen(false);
    authenticateViaFace(role);
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-slate-50 via-teal-50/20 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-slate-100 font-sans flex flex-col">
      {/* Top Navbar */}
      <header className="w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-teal-700 flex items-center justify-center text-white shadow-md shadow-teal-700/20 shrink-0">
              <HeartPulse className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                  Remi
                </span>
                <span className="px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900 text-teal-800 dark:text-teal-200 text-[10px] sm:text-xs font-black uppercase tracking-wider whitespace-nowrap">
                  Care System
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold hidden sm:block truncate">
                24/7 Dementia Assistance, Biometrics & Ambient Voice Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 hidden md:inline">
                  {user.displayName || user.email}
                </span>
                <button
                  onClick={logoutUser}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                id="btn-nav-google-login"
                onClick={loginWithGoogle}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                Google Auth
              </button>
            )}

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Cloud & Biometrics Live</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 flex flex-col justify-center">
        
        {/* Value Proposition Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-100/90 dark:bg-teal-950/80 border border-teal-200 dark:border-teal-800 text-teal-900 dark:text-teal-200 text-xs sm:text-sm font-black shadow-2xs">
            <Radio className="w-4 h-4 text-teal-700 dark:text-teal-400 animate-pulse" />
            <span>Face Recognition Biometrics • 24/7 Speech-to-Text • Photo Journal</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-950 dark:text-white tracking-tight leading-tight">
            Empowering Independence. <br className="hidden sm:inline" />
            <span className="text-teal-700 dark:text-teal-400">Reassuring Caregivers.</span>
          </h1>

          <p className="text-base sm:text-xl text-slate-700 dark:text-slate-300 leading-relaxed font-normal pt-2">
            Remi assists people living with dementia with daily routines, memory journals, and 24/7 ambient conversation listening with auto-extracted memory insights.
          </p>
        </div>

        {/* Global Face Recognition Hero Banner */}
        <div
          id="hero-face-scan-banner"
          className="mt-8 p-6 rounded-3xl bg-linear-to-r from-indigo-900 via-indigo-950 to-slate-950 text-white shadow-xl border border-indigo-700/40 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden"
        >
          <div className="absolute right-0 top-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600/40 border border-indigo-400/30 flex items-center justify-center text-teal-300 shrink-0">
              <Scan className="w-7 h-7 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-black text-white">
                  Biometric Face Recognition Sign-In
                </h3>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-teal-400 text-slate-950 uppercase">
                  Active
                </span>
              </div>
              <p className="text-xs sm:text-sm text-indigo-200 font-medium mt-1">
                Instant contactless authentication using AI facial landmark recognition.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button
              id="btn-face-login-patient"
              onClick={() => handleOpenFaceScan('patient')}
              className="flex-1 md:flex-initial px-5 py-3 rounded-2xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Camera className="w-4 h-4" />
              Patient Face Scan
            </button>
            <button
              id="btn-face-login-caregiver"
              onClick={() => handleOpenFaceScan('caregiver')}
              className="flex-1 md:flex-initial px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <ShieldCheck className="w-4 h-4" />
              Caregiver Face Scan
            </button>
          </div>
        </div>

        {/* Direct Login Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mt-10">
          
          {/* Card 1: Patient Login */}
          <div
            id="role-card-patient"
            className="group relative bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-10 border-2 border-slate-200 dark:border-slate-800 hover:border-teal-600 dark:hover:border-teal-500 shadow-xl shadow-slate-200/50 dark:shadow-none hover:shadow-2xl transition-all duration-300 flex flex-col justify-between overflow-hidden text-left"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-teal-50 dark:bg-teal-950/40 rounded-bl-full -z-10 group-hover:scale-110 transition-transform" />
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-16 h-16 rounded-2xl bg-teal-100 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-800 flex items-center justify-center text-teal-800 dark:text-teal-300 shadow-2xs">
                  <User className="w-9 h-9" />
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-black uppercase tracking-wider">
                  Patient Portal
                </span>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  Patient Portal
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 font-medium leading-relaxed">
                  High-contrast, dementia-friendly tablet interface featuring daily routines, photo memory journal, voice story playback, and emergency assistance.
                </p>
              </div>
            </div>

            <div className="pt-8 space-y-3">
              <button
                id="login-patient-face-btn"
                onClick={() => handleOpenFaceScan('patient')}
                className="w-full py-3.5 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-98"
              >
                <Camera className="w-5 h-5" />
                <span>Sign In with Face Recognition</span>
              </button>

              <button
                id="login-patient-btn"
                onClick={() => setRole('patient')}
                className="w-full py-3.5 px-6 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>Direct Access</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Card 2: Caregiver Login */}
          <div
            id="role-card-caregiver"
            className="group relative bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-10 border-2 border-slate-200 dark:border-slate-800 hover:border-indigo-600 dark:hover:border-indigo-500 shadow-xl shadow-slate-200/50 dark:shadow-none hover:shadow-2xl transition-all duration-300 flex flex-col justify-between overflow-hidden text-left"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 dark:bg-indigo-950/40 rounded-bl-full -z-10 group-hover:scale-110 transition-transform" />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-16 h-16 rounded-2xl bg-indigo-100 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-800 dark:text-indigo-300 shadow-2xs">
                  <ShieldCheck className="w-9 h-9" />
                </div>
                <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-300 text-xs font-black uppercase tracking-wider">
                  Caregiver Portal
                </span>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  Caregiver Portal
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 font-medium leading-relaxed">
                  Real-time caregiver dashboard with 24/7 ambient conversation transcript stream, AI memory insight extraction, safe zone radar, and remote reminders.
                </p>
              </div>
            </div>

            <div className="pt-8 space-y-3">
              <button
                id="login-caregiver-face-btn"
                onClick={() => handleOpenFaceScan('caregiver')}
                className="w-full py-3.5 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-98"
              >
                <Camera className="w-5 h-5" />
                <span>Sign In with Face Recognition</span>
              </button>

              <button
                id="login-caregiver-btn"
                onClick={() => setRole('caregiver')}
                className="w-full py-3.5 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>Direct Access</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="w-full bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-6 text-center text-xs text-slate-600 dark:text-slate-400 font-medium">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Remi — 24/7 Biometric Dementia Assistance & Safety Network</span>
          <span>Equipped with AI Facial Biometrics & Continuous Ambient Speech Intelligence</span>
        </div>
      </footer>

      {/* Face Recognition Modal */}
      <FaceRecognitionModal
        isOpen={isFaceModalOpen}
        targetRole={faceModalRole}
        onClose={() => setIsFaceModalOpen(false)}
        onSuccess={handleFaceSuccess}
      />
    </div>
  );
};
