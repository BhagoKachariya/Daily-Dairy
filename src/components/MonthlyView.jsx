import React from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  Timer,
  TrendingUp,
  Umbrella,
  Zap,
} from 'lucide-react';
import MonthNav from './MonthNav.jsx';

export default function MonthlyView({
  month,
  setMonth,
  monthName,
  monthRows,
  monthTotal,
  avg,
  daysInMonth,
  leaveDaysInMonth,
  monthOvertime,
  monthShort,
  monthCompleted,
  monthShortDays,
  fmt,
  exportToExcel,
}) {
  const completionRate =
    monthRows.length === 0 ? 0 : Math.round((monthRows.length / daysInMonth) * 100);

  return (
    <div
      id="panel-monthly"
      role="tabpanel"
      aria-labelledby="tab-monthly"
      className="tab-panel"
    >
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Monthly Summary</h2>
          <p className="panel-subtitle">{monthName} performance overview</p>
        </div>
        <div className="panel-actions">
          <MonthNav month={month} onChange={setMonth} />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={exportToExcel}
          >
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      <div className="grid-4 stat-strip">
        <div className="stat-card">
          <div className="stat-icon">
            <CalendarDays size={17} />
          </div>
          <div className="stat-value">{monthRows.length}</div>
          <div className="stat-label">Days Recorded</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon accent">
            <Clock3 size={17} />
          </div>
          <div className="stat-value accent">{fmt(monthTotal)}</div>
          <div className="stat-label">Total Net Hours</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon good">
            <TrendingUp size={17} />
          </div>
          <div className="stat-value">{fmt(avg)}</div>
          <div className="stat-label">Daily Average</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <CalendarDays size={17} />
          </div>
          <div className="stat-value">{completionRate}%</div>
          <div className="stat-label">Month Coverage</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '18px' }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Monthly Coverage</h3>
            <p className="card-subtitle">
              {monthRows.length} of {daysInMonth} days recorded in {monthName}
            </p>
          </div>
          <span className="pill pill-accent">{completionRate}%</span>
        </div>
        <div
          className="inline-progress-track"
          role="progressbar"
          aria-valuenow={completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="inline-progress-fill"
            style={{ width: `${Math.min(100, completionRate)}%` }}
          />
        </div>
      </div>

      <div className="grid-3">
        <div className="card insight-card">
          <div className="insight-head">
            <span className="stat-icon good">
              <CheckCircle2 size={16} />
            </span>
            <span className="insight-label">Target Completed Days</span>
          </div>
          <div className="insight-value good">{monthCompleted}</div>
          <p className="insight-sub">Days meeting or beating daily goal</p>
        </div>

        <div className="card insight-card">
          <div className="insight-head">
            <span className="stat-icon warn">
              <Timer size={16} />
            </span>
            <span className="insight-label">Short Days</span>
          </div>
          <div className="insight-value warn">{monthShortDays}</div>
          <p className="insight-sub">Total shortfall: {fmt(monthShort)}</p>
        </div>

        <div className="card insight-card">
          <div className="insight-head">
            <span className="stat-icon accent">
              <Zap size={16} />
            </span>
            <span className="insight-label">Overtime Earned</span>
          </div>
          <div className="insight-value accent">{fmt(monthOvertime)}</div>
          <p className="insight-sub">Extra hours logged above target</p>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: '16px' }}>
        <div className="card compact-row-card">
          <div className="compact-left">
            <span className="stat-icon">
              <CalendarDays size={16} />
            </span>
            <div>
              <div className="compact-label">Days in Month</div>
              <div className="compact-sub">Total calendar days in {monthName}</div>
            </div>
          </div>
          <div className="compact-value">{daysInMonth}</div>
        </div>

        <div className="card compact-row-card">
          <div className="compact-left">
            <span className="stat-icon danger">
              <Umbrella size={16} />
            </span>
            <div>
              <div className="compact-label">Marked Leave Days</div>
              <div className="compact-sub">Explicit leaves in {monthName}</div>
            </div>
          </div>
          <div className="compact-value">{leaveDaysInMonth}</div>
        </div>
      </div>
    </div>
  );
}
