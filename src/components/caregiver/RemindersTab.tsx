import React, { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Calendar,
  Clock,
  Pill,
  Utensils,
  CalendarDays,
  Sparkles,
  Layers,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock3,
  Send,
  AlertOctagon,
  Check,
  AlertTriangle,
  Repeat,
  FileText,
} from 'lucide-react';
import {
  Reminder,
  ReminderCategory,
  ReminderPriority,
  ReminderStatus,
} from '../../types';

interface RemindersTabProps {
  reminders: Reminder[];
  onAddReminderClick: () => void;
  onEditReminderClick: (reminder: Reminder) => void;
  onDeleteReminder: (reminderId: string) => void;
  onUpdateReminderStatus: (reminderId: string, newStatus: ReminderStatus) => void;
}

export const RemindersTab: React.FC<RemindersTabProps> = ({
  reminders,
  onAddReminderClick,
  onEditReminderClick,
  onDeleteReminder,
  onUpdateReminderStatus,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const getCategoryIcon = (category: ReminderCategory) => {
    switch (category) {
      case 'Medication':
        return <Pill className="w-4 h-4 text-rose-600" />;
      case 'Food':
        return <Utensils className="w-4 h-4 text-amber-600" />;
      case 'Appointment':
        return <CalendarDays className="w-4 h-4 text-blue-600" />;
      case 'Activity':
        return <Sparkles className="w-4 h-4 text-emerald-600" />;
      case 'General':
      default:
        return <Layers className="w-4 h-4 text-purple-600" />;
    }
  };

  const getPriorityBadge = (priority: ReminderPriority) => {
    switch (priority) {
      case 'Urgent':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-rose-50 text-rose-800 border border-rose-200 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
            Urgent
          </span>
        );
      case 'Important':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-50 text-amber-900 border border-amber-200 shadow-2xs">
            Important
          </span>
        );
      case 'Normal':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
            Normal
          </span>
        );
    }
  };

  const getStatusBadge = (status: ReminderStatus) => {
    switch (status) {
      case 'Acknowledged':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Acknowledged
          </span>
        );
      case 'Sent':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-blue-50 text-blue-900 border border-blue-200 shadow-2xs">
            <Send className="w-3.5 h-3.5 text-blue-600" />
            Sent to Tablet
          </span>
        );
      case 'Missed':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-rose-50 text-rose-800 border border-rose-200 shadow-2xs">
            <AlertOctagon className="w-3.5 h-3.5 text-rose-600" />
            Missed / Overdue
          </span>
        );
      case 'Pending':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-amber-50 text-amber-900 border border-amber-200 shadow-2xs">
            <Clock3 className="w-3.5 h-3.5 text-amber-600" />
            Pending Schedule
          </span>
        );
    }
  };

  // Filtered List
  const filteredReminders = reminders.filter((rem) => {
    const matchesSearch =
      rem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (rem.instructions && rem.instructions.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (rem.dosageOrNotes && rem.dosageOrNotes.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCat = selectedCategory === 'all' || rem.category === selectedCategory;
    const matchesPriority = selectedPriority === 'all' || rem.priority === selectedPriority;
    const matchesStatus = selectedStatus === 'all' || rem.status === selectedStatus;

    return matchesSearch && matchesCat && matchesPriority && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Top Banner Toolbar */}
      <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Remote Reminder & Routine Management
            </h2>
            <span className="px-3 py-0.5 rounded-full text-xs font-black bg-teal-50 text-teal-800 border border-teal-200">
              {reminders.length} Routines
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
            Create, edit, schedule, and monitor prompt acknowledgments on Eleanor's device
          </p>
        </div>

        {/* PROMINENT + Add Reminder Button */}
        <button
          id="reminders-add-btn"
          onClick={onAddReminderClick}
          className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-teal-700 hover:bg-teal-800 active:scale-98 text-white font-black text-sm shadow-md shadow-teal-700/25 hover:shadow-lg transition-all flex-shrink-0 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>+ Add Reminder</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
            <input
              id="reminders-search-input"
              type="text"
              placeholder="Search reminder title, medication name, or instructions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/40 text-slate-900 text-xs sm:text-sm font-medium shadow-2xs transition-all"
            />
          </div>

          {/* Quick Dropdown Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              id="filter-category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by Category"
              className="px-3.5 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/40 shadow-2xs"
            >
              <option value="all">All Categories</option>
              <option value="Medication">💊 Medication</option>
              <option value="Food">🍲 Food / Meal</option>
              <option value="Appointment">📅 Appointment</option>
              <option value="Activity">✨ Activity</option>
              <option value="General">📋 General</option>
            </select>

            <select
              id="filter-priority-select"
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              aria-label="Filter by Priority"
              className="px-3.5 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/40 shadow-2xs"
            >
              <option value="all">All Priorities</option>
              <option value="Urgent">🚨 Urgent</option>
              <option value="Important">⚠️ Important</option>
              <option value="Normal">🟢 Normal</option>
            </select>

            <select
              id="filter-status-select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              aria-label="Filter by Status"
              className="px-3.5 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/40 shadow-2xs"
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Sent">Sent</option>
              <option value="Acknowledged">Acknowledged</option>
              <option value="Missed">Missed</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          <span className="text-slate-400 font-bold text-[11px] uppercase tracking-wider mr-1 flex-shrink-0">Quick Filter:</span>
          {['all', 'Medication', 'Food', 'Appointment', 'Activity', 'General'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-bold border transition-all whitespace-nowrap shadow-2xs ${
                selectedCategory === cat
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat === 'all' ? 'All' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Reminders List */}
      <div className="space-y-4">
        {filteredReminders.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
              <Calendar className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800">No Reminders Found</h3>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                No reminders match your selected filters or search query.
              </p>
            </div>
            <button
              onClick={onAddReminderClick}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-teal-700 text-white font-black text-xs shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Reminder</span>
            </button>
          </div>
        ) : (
          filteredReminders.map((rem) => {
            const isDone = rem.status === 'Acknowledged';
            const isDeleting = deleteConfirmId === rem.id;

            return (
              <div
                key={rem.id}
                id={`reminder-card-${rem.id}`}
                className={`bg-white/95 backdrop-blur-xs rounded-3xl p-5 sm:p-6 border transition-all shadow-2xs hover:shadow-sm ${
                  isDone
                    ? 'border-slate-200/70 bg-slate-50/50 opacity-80'
                    : rem.priority === 'Urgent'
                    ? 'border-rose-300 ring-1 ring-rose-200/80'
                    : 'border-slate-200/80 hover:border-teal-300'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  
                  {/* Left Column: Category icon + Title + Details */}
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200/80 shadow-2xs flex-shrink-0 mt-0.5">
                      {getCategoryIcon(rem.category)}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className={`text-base sm:text-lg font-black ${isDone ? 'text-slate-600 line-through' : 'text-slate-900'}`}>
                          {rem.title}
                        </h3>
                        {getPriorityBadge(rem.priority)}
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-slate-100 text-slate-700 border border-slate-200">
                          {rem.category}
                        </span>
                      </div>

                      {/* Date, Time & Recurrence */}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 font-semibold">
                        <span className="flex items-center gap-1.5 text-teal-800 font-bold">
                          <Clock className="w-3.5 h-3.5 text-teal-700" />
                          <span>{rem.time}</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{rem.date}</span>
                        </span>
                        {rem.repeatFrequency && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1 text-slate-500">
                              <Repeat className="w-3 h-3" />
                              <span>{rem.repeatFrequency}</span>
                            </span>
                          </>
                        )}
                      </div>

                      {/* Instructions / Spoken prompt */}
                      {rem.instructions && (
                        <p className="text-xs sm:text-sm text-slate-700 font-medium bg-slate-50/80 p-3 rounded-2xl border border-slate-200/60 mt-2">
                          <strong className="text-slate-900 font-bold block mb-0.5">Patient Prompt:</strong>
                          {rem.instructions}
                        </p>
                      )}

                      {/* Dosage or notes */}
                      {rem.dosageOrNotes && (
                        <p className="text-[11px] text-slate-500 font-semibold">
                          Note: {rem.dosageOrNotes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Status Selector & Action Buttons */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    
                    {/* Status Pill & Selector */}
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">Status:</label>
                      <select
                        aria-label={`Update status for ${rem.title}`}
                        value={rem.status}
                        onChange={(e) => onUpdateReminderStatus(rem.id, e.target.value as ReminderStatus)}
                        className={`px-3 py-1.5 rounded-2xl text-xs font-black border transition-all cursor-pointer shadow-2xs ${
                          rem.status === 'Acknowledged'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : rem.status === 'Sent'
                            ? 'bg-blue-50 text-blue-900 border-blue-200'
                            : rem.status === 'Missed'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : 'bg-amber-50 text-amber-900 border-amber-200'
                        }`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Sent">Sent to Device</option>
                        <option value="Acknowledged">Acknowledged ✓</option>
                        <option value="Missed">Missed / Overdue</option>
                      </select>
                    </div>

                    {/* Edit & Delete Controls */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onEditReminderClick(rem)}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors shadow-2xs cursor-pointer"
                        title="Edit Reminder"
                        aria-label={`Edit ${rem.title}`}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      {isDeleting ? (
                        <div className="flex items-center gap-1 animate-in fade-in">
                          <button
                            onClick={() => onDeleteReminder(rem.id)}
                            className="px-2.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-black shadow-2xs"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-2 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirmId(rem.id)}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-700 transition-colors shadow-2xs cursor-pointer"
                          title="Delete Reminder"
                          aria-label={`Delete ${rem.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                  </div>

                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
