import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import {
  format, addMonths, subMonths, startOfMonth, endOfMonth,
  eachDayOfInterval, isSameMonth, isSameDay, isToday, parseISO
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { EntryType } from '../types';

export function CalendarView() {
  const navigate = useNavigate();
  const entries = useStore((state) => state.entries);

  const [currentMonth, setCurrentMonth] = useState(new Date());

  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth)
  });

  // Pad beginning of month to align days of week
  const firstDayOfMonth = startOfMonth(currentMonth).getDay();
  const emptyDays = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  const getEntriesForDay = (date: Date) => {
    return entries.filter(entry => {
      const entryDate = parseISO(entry.entryDate);
      return isSameDay(entryDate, date);
    });
  };

  const getTypeColor = (type: EntryType) => {
    switch (type) {
      case 'written': return 'bg-blue-100 text-blue-700';
      case 'video': return 'bg-purple-100 text-purple-700';
      case 'audio': return 'bg-orange-100 text-orange-700';
      case 'transcript': return 'bg-emerald-100 text-emerald-700';
    }
  };

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-semibold">Calendar</h1>
          <p className="text-slate-500 mt-1">View your memories and entries across time.</p>
        </div>
        <button
          onClick={() => navigate('/create')}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors"
        >
          <Plus size={20} />
          Log for Today
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex-1 flex flex-col overflow-hidden">
        {/* Calendar Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-xl font-medium text-slate-900">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
          <div className="flex gap-2">
            <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-100 rounded-md transition-colors">
              <ChevronLeft size={20} />
            </button>
            <button onClick={() => setCurrentMonth(new Date())} className="px-3 py-1 text-sm font-medium hover:bg-slate-100 rounded-md transition-colors">
              Today
            </button>
            <button onClick={handleNextMonth} className="p-2 hover:bg-slate-100 rounded-md transition-colors">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50 sticky top-0 z-10">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 auto-rows-[minmax(120px,1fr)]">
            {emptyDays.map((_, index) => (
              <div key={`empty-${index}`} className="border-r border-b border-slate-100 bg-slate-50/50 p-2" />
            ))}

            {daysInMonth.map((day) => {
              const dayEntries = getEntriesForDay(day);
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isCurrentDay = isToday(day);

              return (
                <div
                  key={day.toISOString()}
                  className={`border-r border-b border-slate-100 p-2 min-h-[120px] transition-colors hover:bg-slate-50 ${!isCurrentMonth ? 'opacity-50 bg-slate-50' : 'bg-white'}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${
                      isCurrentDay ? 'bg-primary-600 text-white' : 'text-slate-700'
                    }`}>
                      {format(day, 'd')}
                    </span>

                    <button
                      onClick={() => navigate(`/create?date=${format(day, 'yyyy-MM-dd')}`)}
                      className="opacity-0 hover:opacity-100 text-primary-600 hover:bg-primary-50 p-1 rounded transition-all"
                      title="Add entry for this date"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div className="flex flex-col gap-1 overflow-y-auto max-h-[80px] no-scrollbar">
                    {dayEntries.map(entry => (
                      <div
                        key={entry.id}
                        onClick={() => navigate(`/editor?id=${entry.id}`)}
                        className={`text-xs px-2 py-1 rounded truncate cursor-pointer hover:opacity-80 transition-opacity ${getTypeColor(entry.entryType)}`}
                        title={entry.title}
                      >
                        {entry.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
