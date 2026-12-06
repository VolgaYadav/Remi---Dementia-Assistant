import React from 'react';
import { Calendar, CheckCircle2, Clock, Sun, Moon, Coffee, Sparkles } from 'lucide-react';
import { Reminder, ReminderCategory } from '../../types';

interface PatientScheduleViewProps {
  reminders: Reminder[];
  onMarkDone: (id: string) => void;
  getCategoryEmoji: (cat: ReminderCategory) => string;
}

export const PatientScheduleView: React.FC<PatientScheduleViewProps> = ({
  reminders,
  onMarkDone,
  getCategoryEmoji,
}) => {
  // Sort reminders by time or partition into Morning, Afternoon, Evening
  const periods = [
    {
      id: 'morning',
      name: 'Morning Schedule',
      timeframe: '7:00 AM - 12:00 PM',
      icon: <Sun className="w-8 h-8 text-amber-500" />,
      bg: 'bg-amber-50/80 border-amber-200',
      items: reminders.filter((r) => {
        const hour = parseInt(r.time.split(':')[0], 10);
        const isPM = r.time.toLowerCase().includes('pm');
        const h24 = isPM && hour !== 12 ? hour + 12 : !isPM && hour === 12 ? 0 : hour;
        return h24 >= 5 && h24 < 12;
      }),
    },
    {
      id: 'afternoon',
      name: 'Afternoon Schedule',
      timeframe: '12:00 PM - 5:00 PM',
      icon: <Coffee className="w-8 h-8 text-orange-500" />,
      bg: 'bg-orange-50/80 border-orange-200',
      items: reminders.filter((r) => {
        const hour = parseInt(r.time.split(':')[0], 10);
        const isPM = r.time.toLowerCase().includes('pm');
        const h24 = isPM && hour !== 12 ? hour + 12 : !isPM && hour === 12 ? 0 : hour;
        return h24 >= 12 && h24 < 17;
      }),
    },
    {
      id: 'evening',
      name: 'Evening & Night Schedule',
      timeframe: '5:00 PM - 10:00 PM',
      icon: <Moon className="w-8 h-8 text-indigo-500" />,
      bg: 'bg-indigo-50/80 border-indigo-200',
      items: reminders.filter((r) => {
        const hour = parseInt(r.time.split(':')[0], 10);
        const isPM = r.time.toLowerCase().includes('pm');
        const h24 = isPM && hour !== 12 ? hour + 12 : !isPM && hour === 12 ? 0 : hour;
        return h24 >= 17 || h24 < 5;
      }),
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6 lg:space-y-8 animate-in fade-in duration-200">
      {/* Title */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border-2 border-slate-200 shadow-md">
        <div className="flex items-center gap-3 pb-1">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-teal-100 flex items-center justify-center text-teal-800 flex-shrink-0">
            <Calendar className="w-5 h-5 sm:w-7 sm:h-7" />
          </div>
          <div>
            <h2 className="text-xl sm:text-3xl lg:text-4xl font-black text-slate-900 leading-tight">
              My Full Day Schedule
            </h2>
            <p className="text-xs sm:text-base font-bold text-slate-600">
              All your daily activities and tasks organized by time of day.
            </p>
          </div>
        </div>
      </div>

      {/* Periods Breakdown */}
      <div className="space-y-4 sm:space-y-6">
        {periods.map((period) => (
          <section
            key={period.id}
            className={`rounded-2xl sm:rounded-3xl p-4 sm:p-7 border-2 shadow-sm ${period.bg}`}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <span className="flex-shrink-0">{period.icon}</span>
                <div>
                  <h3 className="text-lg sm:text-2xl lg:text-3xl font-black text-slate-900 leading-tight">
                    {period.name}
                  </h3>
                  <span className="text-xs sm:text-sm font-bold text-slate-600">
                    {period.timeframe}
                  </span>
                </div>
              </div>
              <span className="flex-shrink-0 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-xl bg-white/90 text-slate-800 font-extrabold text-xs sm:text-sm border border-slate-200 shadow-2xs">
                {period.items.length} {period.items.length === 1 ? 'task' : 'tasks'}
              </span>
            </div>

            {/* Tasks list */}
            {period.items.length === 0 ? (
              <p className="text-sm sm:text-base font-bold text-slate-500 py-4 sm:py-6 text-center">
                ✨ No activities scheduled for this time. Enjoy resting!
              </p>
            ) : (
              <div className="space-y-3 pt-3">
                {period.items.map((task) => {
                  const isDone = task.status === 'Acknowledged';
                  return (
                    <div
                      key={task.id}
                      className={`p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isDone
                          ? 'bg-emerald-50/90 border-emerald-300 opacity-90'
                          : 'bg-white border-slate-200 hover:border-teal-400 shadow-xs'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="text-2xl sm:text-4xl p-0.5 flex-shrink-0">
                          {getCategoryEmoji(task.category)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-lg bg-teal-100 text-teal-900 text-xs sm:text-sm font-black">
                              {task.time}
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-slate-500">
                              {task.category}
                            </span>
                          </div>
                          <h4 className={`text-base sm:text-xl font-black mt-1 ${isDone ? 'line-through text-slate-600' : 'text-slate-900'}`}>
                            {task.title}
                          </h4>
                          {task.instructions && (
                            <p className="text-xs sm:text-base font-bold text-slate-600 mt-0.5">
                              {task.instructions}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Done Button / Badge */}
                      <div className="flex-shrink-0 pt-1 sm:pt-0">
                        {isDone ? (
                          <span className="inline-flex items-center justify-center w-full sm:w-auto gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-black text-xs sm:text-base shadow-xs min-h-[40px]">
                            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                            <span>Completed</span>
                          </span>
                        ) : (
                          <button
                            onClick={() => onMarkDone(task.id)}
                            className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-black text-sm sm:text-lg transition-transform active:scale-95 shadow-md shadow-emerald-600/20 cursor-pointer flex items-center justify-center gap-2 min-h-[44px]"
                          >
                            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                            <span>Mark Done</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
};
