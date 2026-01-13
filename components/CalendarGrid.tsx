
import React, { useState } from 'react';

interface CalendarGridProps {
  onSelect: (date: Date) => void;
  targetDate?: Date;
}

export const CalendarGrid: React.FC<CalendarGridProps> = ({ onSelect }) => {
  const [viewDate, setViewDate] = useState(new Date());
  
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDay }, (_, i) => i);

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const handlePrev = () => setViewDate(new Date(year, month - 1));
  const handleNext = () => setViewDate(new Date(year, month + 1));

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <button onClick={handlePrev} className="p-2 hover:bg-zinc-800 rounded-full text-zinc-400">&larr;</button>
        <h3 className="text-xl font-bold text-white">{months[month]} {year}</h3>
        <button onClick={handleNext} className="p-2 hover:bg-zinc-800 rounded-full text-zinc-400">&rarr;</button>
      </div>
      
      <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-zinc-500 mb-2">
        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => <div key={d}>{d}</div>)}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {blanks.map(b => <div key={`b-${b}`} className="h-10 w-10" />)}
        {days.map(d => (
          <button
            key={d}
            onClick={() => onSelect(new Date(year, month, d))}
            className="h-10 w-10 flex items-center justify-center rounded-lg hover:bg-indigo-600 hover:text-white transition-colors border border-zinc-800 text-zinc-300 font-medium"
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  );
};
