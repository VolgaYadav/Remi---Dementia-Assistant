import React from 'react';
import {
  Volume2,
  Check,
  Clock,
  AlertOctagon,
  Sparkles,
  Calendar,
} from 'lucide-react';
import { Reminder, ReminderCategory, PatientProfile } from '../../types';

interface PatientRoutineViewProps {
  patient: PatientProfile;
  currentReminder?: Reminder;
  upcomingReminders: Reminder[];
  acknowledgmentMessage: string | null;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
  onDone: (reminderId: string) => void;
  onSnooze: (reminderId: string) => void;
  onTriggerEmergency: () => void;
  getCategoryEmoji: (category: ReminderCategory) => string;
  getReminderHeadline: (reminder?: Reminder) => string;
}

export const PatientRoutineView: React.FC<PatientRoutineViewProps> = ({
  patient,
  currentReminder,
  upcomingReminders,
  acknowledgmentMessage,
  isSpeaking,
  onReadAloud,
  onDone,
  onSnooze,
  onTriggerEmergency,
  getCategoryEmoji,
  getReminderHeadline,
}) => {
  return (
    <div className="space-y-4 sm:space-y-6 lg:space-y-8">
      {/* Reassurance Banner when Task Done */}
      {acknowledgmentMessage && (
        <div
          id="patient-acknowledgment-toast"
          className="bg-emerald-600 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 text-center text-lg sm:text-2xl font-black shadow-lg animate-in zoom-in-95 flex items-center justify-center gap-2 sm:gap-3"
        >
          <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-300 animate-spin flex-shrink-0" />
          <span>{acknowledgmentMessage}</span>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 1. CURRENT ACTIVE REMINDER CARD */}
      {/* ------------------------------------------------------------- */}
      <section
        id="patient-current-reminder-section"
        className="bg-white rounded-2xl sm:rounded-3xl lg:rounded-4xl p-4 sm:p-7 lg:p-9 border-3 sm:border-4 border-teal-600 shadow-xl relative overflow-hidden"
      >
        {/* Top Label & Read to Me */}
        <div className="flex items-center justify-between gap-2 pb-3.5 sm:pb-4 border-b-2 border-slate-100">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-teal-100 text-teal-900 font-black text-sm sm:text-lg">
            <span className="text-lg sm:text-2xl">{getCategoryEmoji(currentReminder?.category || 'General')}</span>
            <span className="truncate">{currentReminder?.category ? `${currentReminder.category} Reminder` : 'Routine Reminder'}</span>
          </div>

          {currentReminder && (
            <button
              id="patient-read-aloud-btn"
              onClick={() =>
                onReadAloud(
                  `${getReminderHeadline(currentReminder)}. ${currentReminder.title}. Scheduled for ${currentReminder.time}. ${currentReminder.instructions || ''}`
                )
              }
              className={`flex-shrink-0 flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl text-xs sm:text-base font-black transition-all cursor-pointer shadow-2xs active:scale-95 ${
                isSpeaking
                  ? 'bg-amber-400 text-slate-950 animate-pulse'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
              }`}
              aria-label="Read reminder out loud"
            >
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-teal-700" />
              <span>{isSpeaking ? 'Reading...' : '🔊 Read to Me'}</span>
            </button>
          )}
        </div>

        {/* Headline & Details */}
        <div className="py-4 sm:py-6 space-y-2.5 sm:space-y-4">
          <h2
            id="patient-current-reminder-headline"
            className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-950 leading-snug uppercase"
          >
            {getReminderHeadline(currentReminder)}
          </h2>

          {currentReminder ? (
            <div className="space-y-2.5">
              <p className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-teal-800">
                {currentReminder.title}
              </p>

              <div className="flex items-center gap-2 text-base sm:text-xl font-bold text-slate-700">
                <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-teal-700 flex-shrink-0" />
                <span>Scheduled Time: <b>{currentReminder.time}</b></span>
              </div>

              {currentReminder.instructions && (
                <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-amber-50 border-2 border-amber-200 text-amber-950 text-sm sm:text-lg font-bold leading-relaxed">
                  👉 {currentReminder.instructions}
                </div>
              )}
            </div>
          ) : (
            <p className="text-base sm:text-xl font-bold text-slate-700">
              You have finished all your reminders for today. Enjoy your day!
            </p>
          )}
        </div>

        {/* LARGE ACTION BUTTONS: DONE & REMIND ME LATER */}
        {currentReminder && currentReminder.status !== 'Acknowledged' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5 pt-3 sm:pt-4">
            {/* DONE BUTTON */}
            <button
              id="patient-reminder-done-btn"
              onClick={() => onDone(currentReminder.id)}
              className="w-full py-4 sm:py-6 px-4 sm:px-6 rounded-2xl sm:rounded-3xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-black text-xl sm:text-2xl lg:text-3xl tracking-wide flex items-center justify-center gap-2.5 sm:gap-3 shadow-lg shadow-emerald-600/30 transition-all active:scale-95 cursor-pointer border-2 sm:border-3 border-emerald-400 min-h-[56px] sm:min-h-[68px]"
            >
              <Check className="w-7 h-7 sm:w-9 sm:h-9 stroke-[3] flex-shrink-0" />
              <span>DONE</span>
            </button>

            {/* REMIND ME LATER BUTTON */}
            <button
              id="patient-reminder-later-btn"
              onClick={() => onSnooze(currentReminder.id)}
              className="w-full py-4 sm:py-6 px-4 sm:px-6 rounded-2xl sm:rounded-3xl bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 font-black text-base sm:text-xl lg:text-2xl tracking-wide flex items-center justify-center gap-2 sm:gap-2.5 shadow-md shadow-amber-500/20 transition-all active:scale-95 cursor-pointer border-2 sm:border-3 border-amber-300 min-h-[56px] sm:min-h-[68px]"
            >
              <Clock className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.5] flex-shrink-0" />
              <span>REMIND ME LATER</span>
            </button>
          </div>
        )}

        {/* If already completed */}
        {currentReminder && currentReminder.status === 'Acknowledged' && (
          <div className="pt-2 text-center">
            <div className="inline-flex items-center gap-2 sm:gap-3 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-emerald-100 text-emerald-900 text-base sm:text-xl font-black">
              <Check className="w-5 h-5 sm:w-7 sm:h-7 text-emerald-700 stroke-[3]" />
              <span>Completed today {currentReminder.completedAt ? `(${currentReminder.completedAt})` : ''}</span>
            </div>
          </div>
        )}
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 2. UPCOMING REMINDERS */}
      {/* ------------------------------------------------------------- */}
      <section
        id="patient-upcoming-reminders-section"
        className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border-2 border-slate-200 shadow-md space-y-3 sm:space-y-4"
      >
        <div className="flex items-center gap-2.5 sm:gap-3 pb-2 border-b border-slate-200">
          <Calendar className="w-5 h-5 sm:w-7 sm:h-7 text-teal-700" />
          <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900">
            Coming Up Next
          </h3>
        </div>

        {upcomingReminders.length === 0 ? (
          <p className="text-sm sm:text-lg font-bold text-slate-600 py-2 sm:py-3">
            No further reminders scheduled for the rest of today.
          </p>
        ) : (
          <div className="space-y-2.5 pt-1">
            {upcomingReminders.map((item) => (
              <div
                key={item.id}
                className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50 border-2 border-slate-200 hover:border-teal-400 flex items-center justify-between gap-3 transition-all"
              >
                <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
                  <span className="text-2xl sm:text-3xl flex-shrink-0">{getCategoryEmoji(item.category)}</span>
                  <div className="min-w-0">
                    <h4 className="text-base sm:text-xl font-black text-slate-900 truncate">
                      {item.title}
                    </h4>
                    <p className="text-xs sm:text-base font-bold text-slate-600">
                      Scheduled at <b>{item.time}</b>
                    </p>
                  </div>
                </div>

                <span className="flex-shrink-0 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-teal-100 text-teal-900 font-black text-xs sm:text-base">
                  {item.time}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 3. EMERGENCY ASSISTANCE */}
      {/* ------------------------------------------------------------- */}
      <section id="patient-emergency-section" className="pt-1 sm:pt-2">
        <button
          id="patient-emergency-help-btn"
          onClick={onTriggerEmergency}
          className="w-full py-4 sm:py-7 px-4 sm:px-8 rounded-2xl sm:rounded-3xl lg:rounded-4xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-black text-xl sm:text-3xl lg:text-4xl tracking-wide flex items-center justify-center gap-3 sm:gap-5 shadow-xl shadow-rose-600/30 border-3 sm:border-4 border-rose-400 transition-all active:scale-95 cursor-pointer min-h-[56px] sm:min-h-[76px]"
        >
          <AlertOctagon className="w-7 h-7 sm:w-11 sm:h-11 flex-shrink-0 animate-bounce" />
          <span>🚨 I NEED HELP</span>
        </button>
        <p className="text-center text-slate-600 text-xs sm:text-base font-bold mt-2 sm:mt-3">
          Pressing this button sends an immediate alert to Dr. Sarah Vance.
        </p>
      </section>
    </div>
  );
};
