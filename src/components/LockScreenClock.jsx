import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  Coffee,
  Lock,
  LogIn,
  LogOut,
  Timer,
} from 'lucide-react';
import './LockScreenClock.css';

const formatLockTime = (date) => {
  const h24 = date.getHours();
  const h12 = h24 % 12 || 12;
  const hours = String(h12);
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  const period = h24 >= 12 ? 'PM' : 'AM';
  const dateLabel = date
    .toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    })
    .toUpperCase();

  return { hours, minutes, seconds, period, dateLabel };
};

export function AttendanceMetricCard({
  icon: Icon,
  label,
  value,
  sublabel,
  tone = 'default',
  wide = false,
  clockDigits = false,
}) {
  return (
    <div
      className={`ls-glass-card ls-tone-${tone}${wide ? ' ls-glass-card-wide' : ''}${clockDigits ? ' ls-glass-card-digits' : ''}`}
    >
      <div className="ls-card-head">
        <span className="ls-card-icon" aria-hidden="true">
          <Icon size={14} strokeWidth={1.9} />
        </span>
        <span className="ls-card-label">{label}</span>
      </div>
      <div className={`ls-card-value${clockDigits ? ' is-clock-digits' : ''}`}>
        {value}
      </div>
      {sublabel ? <div className="ls-card-sublabel">{sublabel}</div> : null}
    </div>
  );
}

export function AttendanceProgressCard({
  progressPercent,
  workedFormatted,
  remainingFormatted,
  targetHours,
  targetMinutes,
  isTargetAchieved,
}) {
  const clamped = Math.max(0, Math.min(100, Number(progressPercent) || 0));
  const ringRadius = 18;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - clamped / 100);
  const targetLabel = `${targetHours}h ${String(targetMinutes).padStart(2, '0')}m`;

  return (
    <div
      className={`ls-progress-card${isTargetAchieved ? ' is-complete' : ''}`}
      role="region"
      aria-label="Daily working progress"
    >
      <div className="ls-progress-ring" aria-hidden="true">
        <svg viewBox="0 0 44 44" className="ls-progress-svg">
          <circle
            className="ls-ring-track"
            cx="22"
            cy="22"
            r={ringRadius}
            fill="none"
            strokeWidth="3.2"
          />
          <circle
            className="ls-ring-fill"
            cx="22"
            cy="22"
            r={ringRadius}
            fill="none"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray={ringCircumference}
            strokeDashoffset={ringOffset}
          />
        </svg>
        <span className="ls-ring-text">{clamped}%</span>
      </div>

      <div className="ls-progress-body">
        <div className="ls-progress-top">
          <span className="ls-progress-title">
            Daily Target · {targetLabel}
          </span>
          <span className="ls-progress-status">
            {isTargetAchieved ? 'Target Achieved' : `${clamped}% Complete`}
          </span>
        </div>

        <div
          className="ls-progress-track"
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Daily target completion"
        >
          <div
            className="ls-progress-bar"
            style={{ width: `${clamped}%` }}
          />
        </div>

        <div className="ls-progress-meta">
          <span>{workedFormatted} worked</span>
          <span>
            {isTargetAchieved
              ? `${remainingFormatted}`
              : `${remainingFormatted} remaining`}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function LockScreenClock({
  inTimeDisplay,
  outTimeDisplay,
  workedFormatted,
  remainingFormatted,
  isTargetAchieved,
  breakMinutes,
  targetHours,
  targetMinutes,
  progressPercent,
  checkoutTarget,
}) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const { hours, minutes, seconds, period, dateLabel } = formatLockTime(now);

  return (
    <section
      className="ls-shell"
      aria-label="Live time and daily attendance overview"
    >
      {/* Ambient blurred dark wallpaper layers */}
      <div className="ls-wallpaper" aria-hidden="true">
        <div className="ls-orb ls-orb-1" />
        <div className="ls-orb ls-orb-2" />
        <div className="ls-orb ls-orb-3" />
        <div className="ls-noise" />
        <div className="ls-vignette" />
      </div>

      <div className="ls-content">
        {/* Top lock-screen hero: check-out target pill, date, and tall clock */}
        <div className="ls-hero">
          <div className="ls-top-bar">
            <div className="ls-lock-badge" aria-hidden="true">
              <Lock size={13} strokeWidth={2} />
            </div>

            <div
              className={`ls-target-pill${isTargetAchieved ? ' is-complete' : ''}`}
              aria-label={`Check-out target ${checkoutTarget}`}
            >
              <span className="ls-target-pill-icon" aria-hidden="true">
                {isTargetAchieved ? (
                  <CheckCircle2 size={14} strokeWidth={2.2} />
                ) : (
                  <Clock3 size={14} strokeWidth={2.1} />
                )}
              </span>
              <span className="ls-target-pill-label">
                {isTargetAchieved ? 'Target Achieved' : 'Check-out Target'}
              </span>
              <span className="ls-target-pill-sep" aria-hidden="true" />
              <span className="ls-target-pill-time">{checkoutTarget}</span>
            </div>
          </div>

          <p className="ls-date">{dateLabel}</p>

          <div
            className="ls-clock-stage"
            aria-live="off"
            aria-label={`Current time ${hours}:${minutes}:${seconds} ${period}`}
          >
            <div className="ls-clock-glow" aria-hidden="true" />
            <div className="ls-clock-grid">
              <div className="ls-side-stat ls-side-left">
                <span className="ls-side-label">Total Working Hours</span>
                <span className="ls-side-value is-accent">
                  {workedFormatted}
                </span>
              </div>

              <div className="ls-clock-center">
                <div className="ls-time-main">
                  <span className="ls-hour">{hours}</span>
                  <span className="ls-colon" aria-hidden="true">
                    :
                  </span>
                  <span className="ls-minute">{minutes}</span>
                </div>
                <div className="ls-time-meta-inline">
                  <span>{seconds}s</span>
                  <span className="ls-meta-dot" aria-hidden="true">
                    ·
                  </span>
                  <span>{period}</span>
                </div>
              </div>

              <div className="ls-side-stat ls-side-right">
                <span className="ls-side-label">
                  {isTargetAchieved ? 'Extra Time' : 'Remaining Working Hours'}
                </span>
                <span
                  className={`ls-side-value${isTargetAchieved ? ' is-good' : ' is-warn'}`}
                >
                  {remainingFormatted}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Working progress capsule */}
        <AttendanceProgressCard
          progressPercent={progressPercent}
          workedFormatted={workedFormatted}
          remainingFormatted={remainingFormatted}
          targetHours={targetHours}
          targetMinutes={targetMinutes}
          isTargetAchieved={isTargetAchieved}
        />

        {/* Glass-style office attendance widgets */}
        <div className="ls-widgets-grid">
          <AttendanceMetricCard
            icon={LogIn}
            label="Clock In Time"
            value={inTimeDisplay}
            sublabel="Shift started"
            clockDigits
          />
          <AttendanceMetricCard
            icon={LogOut}
            label="Clock Out Time"
            value={outTimeDisplay}
            sublabel={`Target · ${checkoutTarget}`}
            clockDigits
          />
          <AttendanceMetricCard
            icon={Clock3}
            label="Total Working Hours"
            value={workedFormatted}
            sublabel="Net active time"
            tone="accent"
            clockDigits
          />
          <AttendanceMetricCard
            icon={isTargetAchieved ? CheckCircle2 : Timer}
            label="Remaining Working Hours"
            value={remainingFormatted}
            sublabel={isTargetAchieved ? 'Daily goal met' : 'To reach target'}
            tone={isTargetAchieved ? 'good' : 'danger'}
            clockDigits
          />
          <AttendanceMetricCard
            icon={Coffee}
            label="Break Duration"
            value={`${breakMinutes} min`}
            sublabel="Deducted daily"
            wide
            clockDigits
          />
        </div>
      </div>
    </section>
  );
}
