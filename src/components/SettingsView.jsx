import React from 'react';
import {
  Clock3,
  Download,
  ExternalLink,
  Plus,
  QrCode,
  ShieldCheck,
  Trash2,
  Umbrella,
} from 'lucide-react';
import { QRCodeSVG as QRCode } from 'qrcode.react';

export default function SettingsView({
  settings,
  setSettings,
  leaveDate,
  setLeaveDate,
  leaveType,
  setLeaveTypeSel,
  leaveTypes,
  leaves,
  leaveTypeOf,
  leaveReasons,
  addLeave,
  removeLeave,
  prettyDate,
  exportToExcel,
}) {
  const totalSpanMinutes =
    settings.targetHours * 60 + settings.targetMinutes + settings.breakMinutes;
  const spanHours = Math.floor(totalSpanMinutes / 60);
  const spanMins = totalSpanMinutes % 60;

  return (
    <div
      id="panel-settings"
      role="tabpanel"
      aria-labelledby="tab-settings"
      className="tab-panel"
    >
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Settings &amp; Tools</h2>
          <p className="panel-subtitle">
            Customize your daily schedule, manage leaves, and export your data
          </p>
        </div>
      </div>

      <div className="grid-2 settings-grid">
        <div className="card">
          <div className="card-header">
            <div className="header-with-icon">
              <span className="stat-icon accent">
                <Clock3 size={16} />
              </span>
              <div>
                <h3 className="card-title">Work Schedule</h3>
                <p className="card-subtitle">Applied instantly to live tracking</p>
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="setting-target-h">
                Target Hours
              </label>
              <input
                id="setting-target-h"
                className="input"
                type="number"
                min="1"
                max="24"
                value={settings.targetHours}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    targetHours: Math.max(
                      1,
                      Math.min(24, parseInt(e.target.value, 10) || 1)
                    ),
                  })
                }
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="setting-target-m">
                Target Minutes
              </label>
              <input
                id="setting-target-m"
                className="input"
                type="number"
                min="0"
                max="59"
                value={settings.targetMinutes}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    targetMinutes: Math.max(
                      0,
                      Math.min(59, parseInt(e.target.value, 10) || 0)
                    ),
                  })
                }
              />
            </div>
          </div>

          <div className="form-field" style={{ marginTop: '14px' }}>
            <label className="form-label" htmlFor="setting-break-m">
              Break Deduction (minutes)
            </label>
            <input
              id="setting-break-m"
              className="input"
              type="number"
              min="0"
              max="120"
              value={settings.breakMinutes}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  breakMinutes: Math.max(
                    0,
                    Math.min(120, parseInt(e.target.value, 10) || 0)
                  ),
                })
              }
            />
          </div>

          <div className="schedule-preview">
            <span>Required office span (target + break)</span>
            <strong>
              {spanHours}h {String(spanMins).padStart(2, '0')}m
            </strong>
          </div>
        </div>

        {/* <div className="card">
          <div className="card-header">
            <div className="header-with-icon">
              <span className="stat-icon danger">
                <Umbrella size={16} />
              </span>
              <div>
                <h3 className="card-title">Manage Leaves</h3>
                <p className="card-subtitle">
                  Mark upcoming or past leave dates directly
                </p>
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="leave-date-input">
                Date
              </label>
              <input
                id="leave-date-input"
                className="input"
                type="date"
                value={leaveDate}
                onChange={(e) => setLeaveDate(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="leave-type-select">
                Leave Type
              </label>
              <select
                id="leave-type-select"
                className="input"
                value={leaveType}
                onChange={(e) => setLeaveTypeSel(e.target.value)}
              >
                {leaveTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={addLeave}
            style={{ marginTop: '14px' }}
          >
            <Plus size={16} />
            Add Leave
          </button>

          {leaves.length > 0 ? (
            <div className="leave-list">
              <div className="leave-list-title">
                Active Leaves ({leaves.length})
              </div>
              {leaves.map((d) => (
                <div key={d} className="leave-list-item">
                  <div className="leave-item-info">
                    <strong>{prettyDate(d)}</strong>
                    <span>
                      {leaveTypeOf(d)}
                      {leaveReasons[d] ? ` · ${leaveReasons[d]}` : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="icon-danger-btn"
                    onClick={() => removeLeave(d)}
                    aria-label={`Remove leave on ${prettyDate(d)}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted-note">No explicit leave dates added yet.</p>
          )}
        </div> */}

        <div className="card qr-card">
          <div className="card-header">
            <div className="header-with-icon">
              <span className="stat-icon">
                <QrCode size={16} />
              </span>
              <div>
                <h3 className="card-title">Quick Access QR</h3>
                <p className="card-subtitle">
                  Scan to open Daily Dairy on your phone
                </p>
              </div>
            </div>
          </div>
          <div className="qr-body">
            <div className="scanner-qr">
              <QRCode value="https://daily-dairy-bice.vercel.app/" size={132} />
            </div>
            <div className="qr-info">
              <p>Open the companion link quickly from any mobile device.</p>
              <a
                href="https://daily-dairy-bice.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <ExternalLink size={14} />
                Open Link
              </a>
            </div>
          </div>
        </div>

        {/* <div className="card">
          <div className="card-header">
            <div className="header-with-icon">
              <span className="stat-icon good">
                <ShieldCheck size={16} />
              </span>
              <div>
                <h3 className="card-title">Data &amp; Backup</h3>
                <p className="card-subtitle">
                  Private local storage in your browser
                </p>
              </div>
            </div>
          </div>
          <p className="data-copy">
            All attendance logs, leave entries, and settings are saved locally in
            this browser&apos;s storage. Export an Excel backup anytime to keep
            records safe across devices.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={exportToExcel}
            style={{ width: '100%', marginTop: '14px' }}
          >
            <Download size={16} />
            Export Excel Backup
          </button>
          <div className="version-line">Office Hours Tracker · v2.0</div>
        </div> */}
      </div>
    </div>
  );
}
