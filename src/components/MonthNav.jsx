import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function MonthNav({ month, onChange }) {
  const shiftMonth = (delta) => {
    const d = new Date(`${month}-02T12:00:00`);
    d.setMonth(d.getMonth() + delta);
    onChange(d.toISOString().slice(0, 7));
  };

  const year = Number(month.slice(0, 4));

  return (
    <div className="month-nav" role="group" aria-label="Select month">
      <button
        type="button"
        className="month-btn"
        onClick={() => shiftMonth(-1)}
        aria-label="Previous month"
      >
        <ChevronLeft size={17} />
      </button>
      <select
        className="month-select"
        value={month}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Month"
      >
        {Array.from({ length: 12 }, (_, i) => {
          const d = new Date(year, i, 1);
          const val = `${year}-${String(i + 1).padStart(2, '0')}`;
          return (
            <option key={val} value={val}>
              {d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </option>
          );
        })}
      </select>
      <button
        type="button"
        className="month-btn"
        onClick={() => shiftMonth(1)}
        aria-label="Next month"
      >
        <ChevronRight size={17} />
      </button>
    </div>
  );
}
