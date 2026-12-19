import React from 'react';
import { Clock3, Save, Sparkles } from 'lucide-react';
import LockScreenClock from './LockScreenClock.jsx';

export default function TodayView({
  inTime,
  setInTime,
  outTime,
  setOutTime,
  note,
  setNote,
  selected,
  save,
  elapsed,
  worked,
  remaining,
  extra,
  dayProgress,
  checkoutTime,
  settings,
  fmt,
  toSec,
  hhmm12,
}) {
  const targetLabel = `${settings.targetHours}h ${String(
    settings.targetMinutes
  ).padStart(2, '0')}m`;

  return (
    <div
      id="panel-today"
      role="tabpanel"
      aria-labelledby="tab-today"
      className="tab-panel"
    >
      <div className="today-layout">
        {/* Left: Log Today's Hours */}
        <section className="card today-side-card today-left" aria-label="Log today's hours">
          <div className="card-header">
            <div>
              <h2 className="card-title">Log Today&apos;s Hours</h2>
              <p className="card-subtitle">
                Adjust clock-in time or add a note
              </p>
            </div>
            <span className={`pill ${selected ? 'pill-good' : 'pill-muted'}`}>
              {selected ? 'Saved' : 'Unsaved'}
            </span>
          </div>

          <div className="today-form-stack">
            <div className="form-field">
              <label className="form-label" htmlFor="today-clock-in">
                Clock In
              </label>
              <input
                id="today-clock-in"
                className="input"
                type="time"
                value={inTime}
                onChange={(e) => setInTime(e.target.value)}
                step="1"
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="today-clock-out">
                Clock Out (Live)
              </label>
              <input
                id="today-clock-out"
                className="input"
                type="time"
                value={outTime}
                onChange={(e) => setOutTime(e.target.value)}
                step="1"
              />
            </div>

            <div className="form-field today-note-field">
              <label className="form-label" htmlFor="today-note">
                Note (optional)
              </label>
              <textarea
                id="today-note"
                className="input today-note-area"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What did you work on today?"
              />
            </div>
          </div>

          <div className="log-footer today-log-footer">
            <div className="log-meta">
              <span>
                <strong>Target:</strong>{' '}
                <span className="time-digits">{targetLabel}</span>
              </span>
              <span className="meta-sep">·</span>
              <span>
                <strong>Break:</strong>{' '}
                <span className="time-digits">{settings.breakMinutes} min</span>
              </span>
            </div>
            <button type="button" className="btn btn-primary" onClick={save}>
              <Save size={16} />
              {selected ? 'Update Today' : 'Save Today'}
            </button>
          </div>
        </section>

        {/* Center: iPhone Lock Screen Clock */}
        <div className="today-center">
          <LockScreenClock
            inTimeDisplay={hhmm12(toSec(inTime))}
            outTimeDisplay={hhmm12(toSec(outTime))}
            workedFormatted={fmt(worked)}
            remainingFormatted={
              remaining === 0 ? `+ ${fmt(extra)} extra` : fmt(remaining)
            }
            isTargetAchieved={remaining === 0}
            breakMinutes={settings.breakMinutes}
            targetHours={settings.targetHours}
            targetMinutes={settings.targetMinutes}
            progressPercent={dayProgress}
            checkoutTarget={checkoutTime}
          />
        </div>

        {/* Right: Today's Calculation */}
        <section className="card today-side-card today-right" aria-label="Today's calculation">
          <div className="card-header">
            <div>
              <h2 className="card-title">Today&apos;s Calculation</h2>
              <p className="card-subtitle">Live breakdown of your shift</p>
            </div>
          </div>

          <div className="calc-list">
            <div className="calc-row">
              <span className="calc-label">Office Duration</span>
              <span className="calc-value">{fmt(elapsed)}</span>
            </div>
            <div className="calc-row">
              <span className="calc-label">Break Deduction</span>
              <span className="calc-value warn">− {settings.breakMinutes} min</span>
            </div>
            <div className="calc-row">
              <span className="calc-label strong">Net Working Time</span>
              <span className="calc-value light-green strong">{fmt(worked)}</span>
            </div>
            <div className="calc-row">
              <span
                className={`calc-label strong ${
                  remaining === 0 ? 'light-green' : 'light-red'
                }`}
              >
                {remaining === 0 ? 'Target Achieved' : 'Still Needed'}
              </span>
              <span
                className={`calc-value strong ${
                  remaining === 0 ? 'light-green' : 'light-red'
                }`}
              >
                {remaining === 0 ? `+ ${fmt(extra)} extra` : fmt(remaining)}
              </span>
            </div>
          </div>

          <div className="checkout-banner">
            <div className="checkout-banner-head">
              {remaining === 0 ? <Sparkles size={15} /> : <Clock3 size={15} />}
              <span>Check-out Target</span>
            </div>
            <div className="checkout-target">{checkoutTime}</div>
            <div className="checkout-sub">
              to complete your {targetLabel} daily target
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
