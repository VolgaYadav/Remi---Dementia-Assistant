import React, { useState, useEffect } from 'react';
import {
  X,
  Bell,
  Calendar,
  Clock,
  Tag,
  AlertCircle,
  FileText,
  Repeat,
  CheckCircle,
  Pill,
  Utensils,
  CalendarDays,
  Sparkles,
  Layers,
} from 'lucide-react';
import {
  Reminder,
  ReminderCategory,
  ReminderPriority,
  ReminderStatus,
} from '../../types';

interface ReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (reminder: Omit<Reminder, 'id'>, existingId?: string) => void;
  initialData?: Reminder | null;
}

const CATEGORIES: { key: ReminderCategory; label: string; icon: React.FC<{ className?: string }>; color: string }[] = [
  { key: 'Medication', label: 'Medication', icon: Pill, color: 'text-rose-600 bg-rose-50 border-rose-200' },
  { key: 'Food', label: 'Food / Meal', icon: Utensils, color: 'text-amber-600 bg-amber-50 border-amber-200' },
  { key: 'Appointment', label: 'Appointment', icon: CalendarDays, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  { key: 'Activity', label: 'Activity / Exercise', icon: Sparkles, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  { key: 'General', label: 'General / Routine', icon: Layers, color: 'text-purple-600 bg-purple-50 border-purple-200' },
];

const PRIORITIES: { key: ReminderPriority; label: string; desc: string; color: string; activeColor: string }[] = [
  {
    key: 'Normal',
    label: 'Normal',
    desc: 'Standard daily routine',
    color: 'border-slate-200 text-slate-700 bg-white hover:bg-slate-50',
    activeColor: 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-400',
  },
  {
    key: 'Important',
    label: 'Important',
    desc: 'Requires notification & prompt',
    color: 'border-slate-200 text-slate-700 bg-white hover:bg-slate-50',
    activeColor: 'border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-400',
  },
  {
    key: 'Urgent',
    label: 'Urgent',
    desc: 'Critical med or safety task',
    color: 'border-slate-200 text-slate-700 bg-white hover:bg-slate-50',
    activeColor: 'border-rose-500 bg-rose-50 text-rose-900 ring-2 ring-rose-400',
  },
];

export const ReminderModal: React.FC<ReminderModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
}) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('02:30 PM');
  const [category, setCategory] = useState<ReminderCategory>('Medication');
  const [priority, setPriority] = useState<ReminderPriority>('Normal');
  const [status, setStatus] = useState<ReminderStatus>('Pending');
  const [instructions, setInstructions] = useState('');
  const [dosageOrNotes, setDosageOrNotes] = useState('');
  const [repeatFrequency, setRepeatFrequency] = useState<'Daily' | 'Weekdays' | 'Weekends' | 'Once'>('Daily');

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setDate(initialData.date || new Date().toISOString().split('T')[0]);
      setTime(initialData.time || '02:30 PM');
      setCategory(initialData.category || 'Medication');
      setPriority(initialData.priority || 'Normal');
      setStatus(initialData.status || 'Pending');
      setInstructions(initialData.instructions || '');
      setDosageOrNotes(initialData.dosageOrNotes || '');
      setRepeatFrequency(initialData.repeatFrequency || 'Daily');
    } else {
      // Defaults for new reminder
      const todayStr = new Date().toISOString().split('T')[0];
      setTitle('');
      setDate(todayStr);
      setTime('03:00 PM');
      setCategory('Medication');
      setPriority('Important');
      setStatus('Pending');
      setInstructions('');
      setDosageOrNotes('');
      setRepeatFrequency('Daily');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Please enter a reminder title or message.');
      return;
    }

    onSave(
      {
        title: title.trim(),
        date: date || new Date().toISOString().split('T')[0],
        time: time.trim() || '12:00 PM',
        category,
        priority,
        status,
        instructions: instructions.trim() || title.trim(),
        dosageOrNotes: dosageOrNotes.trim() || undefined,
        repeatFrequency,
      },
      initialData?.id
    );
    onClose();
  };

  return (
    <div
      id="reminder-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        id="reminder-modal-card"
        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[90vh] flex flex-col"
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-700 px-6 py-5 text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/15 rounded-2xl shadow-2xs">
              <Bell className="w-6 h-6 text-teal-100" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-white">
                {initialData ? 'Edit Patient Reminder' : 'Add New Remote Reminder'}
              </h2>
              <p className="text-teal-100 text-xs font-medium">
                Schedule timely notifications, medication cues, and voice prompts for Eleanor
              </p>
            </div>
          </div>
          <button
            id="reminder-modal-close-btn"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/15 text-teal-100 hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-6 overflow-y-auto flex-1">
          
          {/* Reminder Message / Title */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5">
              Reminder Title / Message <span className="text-rose-500">*</span>
            </label>
            <input
              id="reminder-input-title"
              type="text"
              required
              placeholder="e.g. Afternoon Donepezil Tablet & Tall Glass of Water"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600 text-slate-900 text-sm font-semibold transition-all shadow-2xs"
            />
          </div>

          {/* Category Selector */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">
              Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isSelected = category === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setCategory(cat.key)}
                    className={`flex items-center gap-2.5 px-3.5 py-3 rounded-2xl text-xs font-bold border transition-all text-left shadow-2xs ${
                      isSelected
                        ? 'bg-teal-50 border-teal-600 text-teal-950 ring-2 ring-teal-400'
                        : 'bg-white text-slate-700 border-slate-200/80 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`p-1.5 rounded-xl border ${cat.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Time Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-teal-700" />
                <span>Select Date</span>
              </label>
              <input
                id="reminder-input-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600 text-slate-900 text-sm font-semibold transition-all shadow-2xs"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-teal-700" />
                <span>Select Time</span>
              </label>
              <input
                id="reminder-input-time"
                type="text"
                placeholder="e.g. 02:30 PM"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600 text-slate-900 text-sm font-semibold transition-all shadow-2xs"
              />
            </div>
          </div>

          {/* Priority Level */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-teal-700" />
              <span>Priority Level</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {PRIORITIES.map((p) => {
                const isSelected = priority === p.key;
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => setPriority(p.key)}
                    className={`p-3 rounded-2xl text-left border transition-all shadow-2xs ${
                      isSelected ? p.activeColor : p.color
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-black text-sm">{p.label}</span>
                      {isSelected && <CheckCircle className="w-4 h-4" />}
                    </div>
                    <span className="text-[11px] text-slate-500 block mt-0.5">{p.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status & Recurrence Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5">
                Current Status
              </label>
              <select
                id="reminder-input-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ReminderStatus)}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600 text-slate-900 text-sm font-semibold transition-all shadow-2xs"
              >
                <option value="Pending">Pending (Scheduled)</option>
                <option value="Sent">Sent to Device</option>
                <option value="Acknowledged">Acknowledged (Completed)</option>
                <option value="Missed">Missed / Overdue</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Repeat className="w-3.5 h-3.5 text-teal-700" />
                <span>Repeat Schedule</span>
              </label>
              <select
                id="reminder-input-repeat"
                value={repeatFrequency}
                onChange={(e) => setRepeatFrequency(e.target.value as any)}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600 text-slate-900 text-sm font-semibold transition-all shadow-2xs"
              >
                <option value="Daily">Daily Routine</option>
                <option value="Weekdays">Monday to Friday</option>
                <option value="Weekends">Weekends Only</option>
                <option value="Once">One-time Event</option>
              </select>
            </div>
          </div>

          {/* Voice Prompt & Instructions */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-teal-700" />
              <span>Detailed Patient Prompt & Instructions (Displayed & Spoken)</span>
            </label>
            <textarea
              id="reminder-input-instructions"
              rows={2}
              placeholder="e.g. Eleanor, please take the round white pill from the noon tray with a fresh glass of water."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600 text-slate-900 text-sm font-medium transition-all shadow-2xs"
            />
          </div>

          {/* Dosage or Caregiver Notes */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5">
              Dosage or Caregiver Specific Notes (Optional)
            </label>
            <input
              id="reminder-input-notes"
              type="text"
              placeholder="e.g. Pillbox compartment 3; assist if needed"
              value={dosageOrNotes}
              onChange={(e) => setDosageOrNotes(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600 text-slate-900 text-sm font-medium transition-all shadow-2xs"
            />
          </div>

          {/* Action Buttons Footer */}
          <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-sm border border-slate-200 transition-colors shadow-2xs"
            >
              Cancel
            </button>
            <button
              id="reminder-modal-submit-btn"
              type="submit"
              className="flex-1 py-3 px-5 rounded-2xl bg-teal-700 hover:bg-teal-800 active:scale-98 text-white font-black text-sm shadow-md shadow-teal-700/20 hover:shadow-lg transition-all"
            >
              {initialData ? 'Save Changes' : 'Schedule Reminder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
