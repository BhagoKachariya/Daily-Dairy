import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  Download,
  Edit,
  FileSpreadsheet,
  Save,
  Timer,
  Umbrella,
  X,
} from 'lucide-react';

export default function HistoryView({
  recentEntries,
  records,
  setRecords,
  targetSeconds,
  breakSeconds,
  prettyDate,
  hhmm12,
  toSec,
  duration,
  fmt,
  exportToExcel,
  showToast,
}) {
  const workEntries = recentEntries.filter((e) => !e.isLeave);
  const completedCount = workEntries.filter(
    (e) => (e.worked || 0) >= targetSeconds
  ).length;
  const shortCount = workEntries.length - completedCount;
  const leaveCount = recentEntries.filter((e) => e.isLeave).length;

  const [editingDate, setEditingDate] = useState(null);
  const [editValues, setEditValues] = useState({ inTime: '', outTime: '', note: '' });

  const startEdit = (entry) => {
    setEditingDate(entry.date);
    setEditValues({
      inTime: entry.inTime ? entry.inTime.slice(0, 5) : '',
      outTime: entry.outTime ? entry.outTime.slice(0, 5) : '',
      note: entry.note || '',
    });
  };

  const cancelEdit = () => {
    setEditingDate(null);
    setEditValues({ inTime: '', outTime: '', note: '' });
  };

  const saveEdit = (date) => {
    const { inTime, outTime, note } = editValues;
    if (!inTime || !outTime) {
      showToast('Please enter both clock-in and clock-out times.', 'warn');
      return;
    }
    const inSec = toSec(`${inTime}:00`);
    const outSec = toSec(`${outTime}:00`);
    if (inSec == null || outSec == null) {
      showToast('Invalid time format.', 'warn');
      return;
    }
    const elapsedSec = duration(inSec, outSec);
    const workedSec = Math.max(0, elapsedSec - breakSeconds);

    setRecords((prev) =>
      prev.map((r) => {
        if (r.date !== date) return r;
        return {
          ...r,
          inTime: `${inTime}:00`,
          outTime: `${outTime}:00`,
          elapsed: elapsedSec,
          worked: workedSec,
          note: note.trim(),
        };
      })
    );
    setEditingDate(null);
    setEditValues({ inTime: '', outTime: '', note: '' });
    showToast('Record updated.');
  };

  const timeInput = (value, onChange) => (
    <input
      className="history-input"
      type="time"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      step="60"
    />
  );

  return (
    <div
      id="panel-history"
      role="tabpanel"
      aria-labelledby="tab-history"
      className="tab-panel"
    >
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Recent History</h2>
          <p className="panel-subtitle">
            Last 14 days of attendance records and leaves
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={exportToExcel}
        >
          <Download size={16} />
          Export Excel
        </button>
      </div>

      <div className="grid-4 stat-strip">
        <div className="stat-card">
          <div className="stat-icon">
            <Clock3 size={17} />
          </div>
          <div className="stat-value">{workEntries.length}</div>
          <div className="stat-label">Logged Days</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon good">
            <CheckCircle2 size={17} />
          </div>
          <div className="stat-value good">{completedCount}</div>
          <div className="stat-label">Target Met</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon warn">
            <Timer size={17} />
          </div>
          <div className="stat-value warn">{shortCount}</div>
          <div className="stat-label">Short Days</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon danger">
            <Umbrella size={17} />
          </div>
          <div className="stat-value">{leaveCount}</div>
          <div className="stat-label">Leave Days</div>
        </div>
      </div>

      <div className="card card-flush">
        {recentEntries.length ? (
          <div className="table-wrap">
            <table className="recent-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Clock In</th>
                  <th>Target Out</th>
                  <th>Clock Out</th>
                  <th>Net Hours</th>
                  <th>Note</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentEntries.map((entry) => {
                  if (entry.isLeave) {
                    const reason = entry.reason || entry.type;
                    const isEditing = editingDate === entry.date;
                    return (
                      <tr key={entry.date}>
                        <td data-label="Date">
                          <strong>{prettyDate(entry.date)}</strong>
                        </td>
                        <td data-label="Clock In">
                          <span className="muted">—</span>
                        </td>
                        <td data-label="Target Out">
                          <span className="muted">—</span>
                        </td>
                        <td data-label="Clock Out">
                          <span className="muted">—</span>
                        </td>
                        <td data-label="Net Hours">
                          <span className="muted">—</span>
                        </td>
                        <td data-label="Note">
                          {isEditing ? (
                            timeInput(editValues.note, (v) =>
                              setEditValues((p) => ({ ...p, note: v }))
                            )
                          ) : (
                            <span className="cell-note" title={reason}>
                              {reason}
                            </span>
                          )}
                        </td>
                        <td data-label="Status">
                          <span className="status status-leave">Leave</span>
                        </td>
                        <td data-label="Action">
                          {isEditing ? (
                            <div className="row-actions">
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => saveEdit(entry.date)}
                              >
                                <Save size={14} /> Save
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={cancelEdit}
                              >
                                <X size={14} /> Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => startEdit(entry)}
                            >
                              <Edit size={14} /> Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  }
                  const r = entry;
                  const met = r.worked >= targetSeconds;
                  const isEditing = editingDate === r.date;
                  const targetOut = hhmm12(toSec(r.inTime) + targetSeconds + breakSeconds);
                  return (
                    <tr key={r.date}>
                      <td data-label="Date">
                        <strong>{prettyDate(r.date)}</strong>
                      </td>
                      <td data-label="Clock In">
                        {isEditing ? (
                          timeInput(editValues.inTime, (v) =>
                            setEditValues((p) => ({ ...p, inTime: v }))
                          )
                        ) : (
                          <span className="mono">{hhmm12(toSec(r.inTime))}</span>
                        )}
                      </td>
                      <td data-label="Target Out">
                        {isEditing ? (
                          <span className="muted mono small">{targetOut}</span>
                        ) : (
                          <span className="mono strong">{targetOut}</span>
                        )}
                      </td>
                      <td data-label="Clock Out">
                        {isEditing ? (
                          timeInput(editValues.outTime, (v) =>
                            setEditValues((p) => ({ ...p, outTime: v }))
                          )
                        ) : (
                          <span className="mono">
                            {r.outTime ? hhmm12(toSec(r.outTime)) : '—'}
                          </span>
                        )}
                      </td>
                      <td data-label="Net Hours">
                        {isEditing ? (
                          <span className="muted mono small">—</span>
                        ) : (
                          <strong className="mono">{fmt(r.worked)}</strong>
                        )}
                      </td>
                      <td data-label="Note">
                        {isEditing ? (
                          timeInput(editValues.note, (v) =>
                            setEditValues((p) => ({ ...p, note: v }))
                          )
                        ) : (
                          <span className="cell-note" title={r.note || ''}>
                            {r.note || '—'}
                          </span>
                        )}
                      </td>
                      <td data-label="Status">
                        <span
                          className={`status ${
                            met ? 'status-done' : 'status-short'
                          }`}
                        >
                          {met
                            ? 'Completed'
                            : `Short by ${fmt(targetSeconds - r.worked)}`}
                        </span>
                      </td>
                      <td data-label="Action">
                        {isEditing ? (
                          <div className="row-actions">
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => saveEdit(r.date)}
                            >
                              <Save size={14} /> Save
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={cancelEdit}
                            >
                              <X size={14} /> Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => startEdit(r)}
                          >
                            <Edit size={14} /> Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">
            <FileSpreadsheet size={32} />
            <p>No records yet. Save your first workday in the Today tab.</p>
          </div>
        )}
      </div>
    </div>
  );
}
