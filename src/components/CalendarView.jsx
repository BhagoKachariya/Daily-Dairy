import React from 'react';
import { Plus } from 'lucide-react';
import MonthNav from './MonthNav.jsx';

export default function CalendarView({
  month,
  setMonth,
  monthName,
  daysInMonth,
  records,
  todayStr,
  isLeave,
  leaveTypeOf,
  leaveReasons,
  openLeavePopup,
  prettyDate,
  hhmm12,
  toSec,
  fmt,
}) {
  return (
    <div
      id="panel-calendar"
      role="tabpanel"
      aria-labelledby="tab-calendar"
      className="tab-panel"
    >
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Monthly Calendar</h2>
          <p className="panel-subtitle">
            {monthName} · tap + on any missed or leave day to add a reason
          </p>
        </div>
        <MonthNav month={month} onChange={setMonth} />
      </div>

      <div className="calendar-legend" aria-label="Calendar legend">
        <span className="legend-item">
          <span className="legend-dot dot-today" /> Today
        </span>
        <span className="legend-item">
          <span className="legend-dot dot-record" /> Recorded
        </span>
        <span className="legend-item">
          <span className="legend-dot dot-leave" /> Leave
        </span>
        <span className="legend-item">
          <span className="legend-dot dot-absent" /> Missed / Absent
        </span>
      </div>

      <div className="card calendar-card">
        <div className="month-grid">
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const date = `${month}-${String(day).padStart(2, '0')}`;
            const record = records.find((r) => r.date === date);
            const isPastMissing = date < todayStr && !record && !isLeave(date);

            if (isLeave(date) || isPastMissing) {
              const reason = leaveReasons[date] || '';
              const typeLabel = isLeave(date) ? leaveTypeOf(date) : '';
              const detail = reason || typeLabel;
              return (
                <div
                  key={date}
                  className={`day-card ${
                    date < todayStr ? 'day-absent' : 'day-leave'
                  } ${date === todayStr ? 'day-today' : ''}`}
                  title={detail || 'Leave'}
                >
                  <div className="day-top">
                    <div className="day-number">{day}</div>
                    <button
                      type="button"
                      className="day-plus"
                      aria-label={`Add leave reason for ${prettyDate(date)}`}
                      onClick={() => openLeavePopup(date)}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <div className="day-status">Leave</div>
                  {detail ? <div className="day-type">{detail}</div> : null}
                </div>
              );
            }

            if (record) {
              return (
                <div
                  key={date}
                  className={`day-card day-record ${
                    date === todayStr ? 'day-today' : ''
                  }`}
                  title={record.note || ''}
                >
                  <div className="day-number">{day}</div>
                  <div className="day-time">
                    {hhmm12(toSec(record.inTime))} – {hhmm12(toSec(record.outTime))}
                  </div>
                  <div className="day-worked">{fmt(record.worked)}</div>
                </div>
              );
            }

            return (
              <div
                key={date}
                className={`day-card day-empty ${
                  date === todayStr ? 'day-today' : ''
                }`}
              >
                <div className="day-number">{day}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
