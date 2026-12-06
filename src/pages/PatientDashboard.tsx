import React, { useState, useEffect } from 'react';
import {
  Menu,
  X,
  Clock,
  Calendar,
  PhoneCall,
  Heart,
  Wind,
  User,
  LogOut,
  Sparkles,
  Phone,
  AlertOctagon,
  Radio,
  ListChecks,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Reminder, ReminderCategory } from '../types';
import { PatientRoutineView } from '../components/patient/PatientRoutineView';
import { PatientScheduleView } from '../components/patient/PatientScheduleView';
import { PatientContactsView } from '../components/patient/PatientContactsView';
import { PatientMemoriesView } from '../components/patient/PatientMemoriesView';
import { PatientCalmView } from '../components/patient/PatientCalmView';
import { PatientInfoView } from '../components/patient/PatientInfoView';
import { PatientConversationBulletsView } from '../components/patient/PatientConversationBulletsView';

type PatientTab = 'routine' | 'schedule' | 'contacts' | 'convo-bullets' | 'memories' | 'calm' | 'info';

export const PatientDashboard: React.FC = () => {
  const {
    patient,
    reminders,
    patientMarkReminderDone,
    patientSnoozeReminder,
    triggerPatientEmergency,
    dismissPatientEmergency,
    isPatientEmergencyActive,
    setRole,
  } = useApp();

  const [activeTab, setActiveTab] = useState<PatientTab>('routine');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [currentTimeStr, setCurrentTimeStr] = useState<string>('');
  const [currentDateStr, setCurrentDateStr] = useState<string>('');
  const [acknowledgmentMessage, setAcknowledgmentMessage] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  // Live digital clock for cognitive grounding
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTimeStr(
        now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      );
      setCurrentDateStr(
        now.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Find the prominent active/pending reminder
  const activeReminders = reminders.filter(
    (r) => r.status === 'Pending' || r.status === 'Sent' || r.status === 'Active'
  );
  const currentReminder: Reminder | undefined =
    activeReminders.length > 0
      ? activeReminders[0]
      : reminders.find((r) => r.status === 'Acknowledged');

  const upcomingReminders = reminders
    .filter((r) => r.id !== currentReminder?.id && r.status !== 'Acknowledged')
    .slice(0, 4);

  // Helper for category emoji
  const getCategoryEmoji = (category: ReminderCategory) => {
    switch (category) {
      case 'Medication':
        return '💊';
      case 'Food':
        return '🍽️';
      case 'Appointment':
        return '🩺';
      case 'Activity':
        return '🚶';
      default:
        return '📝';
    }
  };

  const getReminderHeadline = (reminder?: Reminder) => {
    if (!reminder) return 'YOU ARE ALL CAUGHT UP FOR NOW';
    if (reminder.status === 'Acknowledged') {
      return 'YOU COMPLETED YOUR LATEST TASK';
    }
    switch (reminder.category) {
      case 'Medication':
        return 'TIME FOR YOUR MEDICINE';
      case 'Food':
        return 'TIME FOR YOUR MEAL / DRINK';
      case 'Appointment':
        return 'UPCOMING APPOINTMENT';
      case 'Activity':
        return 'TIME FOR YOUR ACTIVITY';
      default:
        return 'DAILY REMINDER';
    }
  };

  // Text-To-Speech read aloud
  const handleReadAloud = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85; // slightly slower for cognitive clarity
      utterance.pitch = 1.0;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleDone = (reminderId: string) => {
    patientMarkReminderDone(reminderId);
    setAcknowledgmentMessage(`Great job, ${patient.preferredName}! Marked as done.`);
    setTimeout(() => {
      setAcknowledgmentMessage(null);
    }, 4000);
  };

  const handleSnooze = (reminderId: string) => {
    patientSnoozeReminder(reminderId);
    setAcknowledgmentMessage(`No problem, ${patient.preferredName}. We will remind you again soon.`);
    setTimeout(() => {
      setAcknowledgmentMessage(null);
    }, 4000);
  };

  const menuItems: { id: PatientTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    {
      id: 'routine',
      label: "Today's Routine",
      icon: <Clock className="w-6 h-6 sm:w-7 sm:h-7" />,
      badge: activeReminders.length > 0 ? `${activeReminders.length}` : undefined,
    },
    {
      id: 'schedule',
      label: 'Full Day Schedule',
      icon: <Calendar className="w-6 h-6 sm:w-7 sm:h-7" />,
    },
    {
      id: 'contacts',
      label: 'Call Family & Help',
      icon: <PhoneCall className="w-6 h-6 sm:w-7 sm:h-7" />,
    },
    {
      id: 'convo-bullets',
      label: '24/7 Convo Bullets',
      icon: <ListChecks className="w-6 h-6 sm:w-7 sm:h-7" />,
      badge: 'AI',
    },
    {
      id: 'memories',
      label: 'Daily Memories & Journal',
      icon: <Heart className="w-6 h-6 sm:w-7 sm:h-7" />,
    },
    {
      id: 'calm',
      label: 'Calm & Breathe',
      icon: <Wind className="w-6 h-6 sm:w-7 sm:h-7" />,
    },
    {
      id: 'info',
      label: 'My Information',
      icon: <User className="w-6 h-6 sm:w-7 sm:h-7" />,
    },
  ];

  const handleSelectTab = (tab: PatientTab) => {
    setActiveTab(tab);
    setIsSidebarOpen(false); // auto-close on mobile
  };

  return (
    <div
      id="patient-dashboard-container"
      className="min-h-screen bg-amber-50/40 text-slate-900 font-sans flex flex-col select-none"
    >
      {/* Top Accessible Navigation Bar */}
      <header className="bg-white border-b-2 border-amber-200 px-3 sm:px-8 py-2.5 sm:py-5 shadow-xs sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Left: Side Menu Toggle & Patient Greeting */}
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <button
              id="patient-side-menu-toggle-btn"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-teal-50 hover:bg-teal-100 text-teal-900 border-2 border-teal-300 font-black text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2 transition-all cursor-pointer active:scale-95 shadow-2xs flex-shrink-0 min-h-[40px]"
              aria-label="Toggle Navigation Menu"
            >
              {isSidebarOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
              <span className="font-black text-xs sm:text-base hidden md:inline">Side Menu</span>
            </button>

            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-14 sm:h-14 rounded-full bg-teal-700 border-2 border-teal-200 flex items-center justify-center text-white font-black text-base sm:text-2xl shadow-xs flex-shrink-0">
                {patient.preferredName.charAt(0)}
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-2xl font-black tracking-tight text-slate-900 leading-tight truncate">
                  Hello, {patient.preferredName}!
                </h1>
                <p className="text-[11px] sm:text-sm font-bold text-teal-800 truncate">
                  {currentDateStr || 'Today'} · {currentTimeStr}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Quick Emergency Button & Log Out */}
          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            <button
              id="patient-header-help-btn"
              onClick={triggerPatientEmergency}
              className="px-2.5 sm:px-4 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-black text-xs sm:text-sm shadow-md shadow-rose-600/20 transition-all flex items-center gap-1 sm:gap-1.5 cursor-pointer active:scale-95 min-h-[38px]"
            >
              <AlertOctagon className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              <span>HELP</span>
            </button>

            <button
              id="patient-switch-role-btn"
              onClick={() => setRole('landing')}
              className="px-2.5 sm:px-4 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm border border-slate-300 transition-colors cursor-pointer flex items-center gap-1 sm:gap-1.5 active:scale-95 min-h-[38px]"
              title="Log out and return to main page"
            >
              <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              <span className="hidden xs:inline sm:inline">Log Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Body with Side Menu + Main Content */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex relative">
        
        {/* SIDE MENU (Sidebar on Desktop, Slide-out Drawer on Mobile) */}
        {/* Backdrop for mobile drawer */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <aside
          id="patient-side-menu"
          className={`fixed lg:sticky top-0 lg:top-[73px] left-0 z-50 lg:z-10 h-full lg:h-[calc(100vh-73px)] w-72 sm:w-80 bg-white border-r-2 border-amber-200 p-4 sm:p-6 flex flex-col justify-between overflow-y-auto transition-transform duration-300 ease-in-out shadow-xl lg:shadow-none ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="space-y-6">
            
            {/* Menu Header on Mobile */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 lg:hidden">
              <div className="flex items-center gap-2">
                <Menu className="w-6 h-6 text-teal-800" />
                <span className="font-black text-xl text-slate-900">Features Menu</span>
              </div>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Menu Navigation Buttons */}
            <nav className="space-y-2">
              {menuItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    id={`patient-menu-tab-${item.id}`}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full p-3.5 sm:p-4 rounded-xl sm:rounded-2xl font-black text-left flex items-center justify-between gap-2.5 sm:gap-3 transition-all cursor-pointer text-sm sm:text-lg min-h-[48px] active:scale-95 ${
                      isActive
                        ? 'bg-teal-700 text-white shadow-md shadow-teal-700/25'
                        : 'bg-slate-50 hover:bg-teal-50 text-slate-800 border border-slate-200 hover:border-teal-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
                      <span className={`flex-shrink-0 ${isActive ? 'text-teal-200' : 'text-teal-700'}`}>
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </div>

                    {item.badge && (
                      <span
                        className={`flex-shrink-0 px-2 py-0.5 rounded-full text-xs font-black ${
                          isActive
                            ? 'bg-white text-teal-900'
                            : 'bg-teal-100 text-teal-900'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Quick Call Doctor / Caregiver Reassurance */}
          <div className="pt-4 sm:pt-6 border-t border-slate-200 space-y-2.5 sm:space-y-3">
            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-teal-50/80 border border-teal-200 text-teal-950 text-xs sm:text-sm font-bold">
              <p className="font-black text-teal-900 flex items-center gap-1.5 pb-1">
                <Heart className="w-4 h-4 text-rose-500" />
                <span>Caring Support</span>
              </p>
              <span>{patient.primaryCaregiver.name} is always just a tap away.</span>
            </div>

            <button
              onClick={() => handleSelectTab('contacts')}
              className="w-full py-2.5 sm:py-3 px-3 sm:px-4 rounded-xl bg-teal-800 hover:bg-teal-900 active:bg-teal-950 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs min-h-[44px] active:scale-95"
            >
              <Phone className="w-4 h-4 text-teal-300 flex-shrink-0" />
              <span>Call {patient.primaryCaregiver.name.split(' ')[0]}</span>
            </button>
          </div>
        </aside>

        {/* MAIN VIEW CONTAINER */}
        <main className="flex-1 p-3 sm:p-6 lg:p-8 min-w-0 max-w-4xl mx-auto pb-16">
          
          {/* Quick-Access Upper Tab Scroller */}
          <div
            id="patient-upper-tab-scroller"
            className="mb-4 sm:mb-6 flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-thin scrollbar-thumb-teal-500/30 scrollbar-track-transparent"
          >
            {menuItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={`upper-tab-${item.id}`}
                  id={`patient-upper-tab-${item.id}`}
                  onClick={() => handleSelectTab(item.id)}
                  className={`flex-shrink-0 flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap min-h-[40px] sm:min-h-[44px] active:scale-95 shadow-2xs ${
                    isActive
                      ? 'bg-teal-700 text-white shadow-md shadow-teal-700/20'
                      : 'bg-white hover:bg-teal-50 text-slate-700 border border-slate-200 hover:border-teal-300'
                  }`}
                >
                  <span className={`w-4 h-4 flex items-center justify-center ${isActive ? 'text-teal-200' : 'text-teal-700'}`}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] sm:text-xs font-black ${
                        isActive
                          ? 'bg-white text-teal-900'
                          : 'bg-teal-100 text-teal-900'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {activeTab === 'routine' && (
            <PatientRoutineView
              patient={patient}
              currentReminder={currentReminder}
              upcomingReminders={upcomingReminders}
              acknowledgmentMessage={acknowledgmentMessage}
              isSpeaking={isSpeaking}
              onReadAloud={handleReadAloud}
              onDone={handleDone}
              onSnooze={handleSnooze}
              onTriggerEmergency={triggerPatientEmergency}
              getCategoryEmoji={getCategoryEmoji}
              getReminderHeadline={getReminderHeadline}
            />
          )}

          {activeTab === 'schedule' && (
            <PatientScheduleView
              reminders={reminders}
              onMarkDone={handleDone}
              getCategoryEmoji={getCategoryEmoji}
            />
          )}

          {activeTab === 'contacts' && (
            <PatientContactsView
              patient={patient}
              onEmergencyTrigger={triggerPatientEmergency}
            />
          )}

          {activeTab === 'convo-bullets' && <PatientConversationBulletsView />}

          {activeTab === 'memories' && <PatientMemoriesView />}

          {activeTab === 'calm' && <PatientCalmView />}

          {activeTab === 'info' && <PatientInfoView patient={patient} />}
        </main>

      </div>

      {/* EMERGENCY SOS POPUP MODAL (When SOS is triggered by patient) */}
      {isPatientEmergencyActive && (
        <div
          id="patient-sos-active-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl bg-white rounded-2xl sm:rounded-4xl border-3 sm:border-4 border-rose-600 shadow-2xl p-4 sm:p-10 text-center space-y-4 sm:space-y-6">
            <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-rose-600 text-white flex items-center justify-center mx-auto shadow-xl shadow-rose-600/40 animate-pulse">
              <PhoneCall className="w-8 h-8 sm:w-12 sm:h-12" />
            </div>

            <div className="space-y-2 sm:space-y-3">
              <span className="px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-rose-100 text-rose-900 font-black text-xs sm:text-sm uppercase tracking-wider">
                Emergency Alert Active
              </span>
              <h2 className="text-xl sm:text-4xl font-black text-slate-950 leading-tight">
                Help is on the way, {patient.preferredName}!
              </h2>
              <p className="text-sm sm:text-xl font-bold text-slate-700">
                We have notified your daughter, <b>{patient.primaryCaregiver.name}</b> ({patient.primaryCaregiver.phone}).
              </p>
            </div>

            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-amber-50 border-2 border-amber-200 text-amber-900 text-xs sm:text-lg font-bold text-left leading-relaxed">
              💡 <b>What to do right now:</b> Please sit comfortably and stay where you are. Audio and GPS channel is open.
            </div>

            <div className="space-y-3 pt-1 sm:pt-2">
              <button
                id="patient-dismiss-sos-btn"
                onClick={dismissPatientEmergency}
                className="w-full py-3.5 sm:py-5 px-4 sm:px-6 rounded-xl sm:rounded-2xl bg-slate-800 hover:bg-slate-900 active:bg-slate-950 text-white font-black text-base sm:text-xl cursor-pointer min-h-[48px] active:scale-95"
              >
                I Am Safe Now (Close Alert)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
