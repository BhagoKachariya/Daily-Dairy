import React from 'react';
import {
  CheckCircle2,
  Clock3,
  Download,
  FileSpreadsheet,
  Timer,
  Umbrella,
} from 'lucide-react';

// Inline-edit functionality for timetable data has been disabled.
// The table below is read-only. To re-enable editing, restore the
// editingDate/editValues state, startEdit/cancelEdit/saveEdit handlers,
// timeInput helper, and the Action column cells below.

export default function HistoryView({
  recentEntries,
  targetSeconds,
  breakSeconds,
  prettyDate,
  hhmm12,
  toSec,
  fmt,
  exportToExcel,
}) {
  const workEntries = recentEntries.filter((e) => !e.isLeave);
  const completedCount = workEntries.filter(
    (e) => (e.worked || 0) >= targetSeconds
  ).length;
  const shortCount = workEntries.length - completedCount;
  const leaveCount = recentEntries.filter((e) => e.isLeave).length;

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
                </tr>
              </thead>
              <tbody>
                {recentEntries.map((entry) => {
                  if (entry.isLeave) {
                    const reason = entry.reason || entry.type;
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
                          <span className="cell-note" title={reason}>
                            {reason}
                          </span>
                        </td>
                        <td data-label="Status">
                          <span className="status status-leave">Leave</span>
                        </td>
                      </tr>
                    );
                  }
                  const r = entry;
                  const met = r.worked >= targetSeconds;
                  const targetOut = hhmm12(toSec(r.inTime) + targetSeconds + breakSeconds);
                  return (
                    <tr key={r.date}>
                      <td data-label="Date">
                        <strong>{prettyDate(r.date)}</strong>
                      </td>
                      <td data-label="Clock In">
                        <span className="mono">{hhmm12(toSec(r.inTime))}</span>
                      </td>
                      <td data-label="Target Out">
                        <span className="mono strong">{targetOut}</span>
                      </td>
                      <td data-label="Clock Out">
                        <span className="mono">
                          {r.outTime ? hhmm12(toSec(r.outTime)) : '—'}
                        </span>
                      </td>
                      <td data-label="Net Hours">
                        <strong className="mono">{fmt(r.worked)}</strong>
                      </td>
                      <td data-label="Note">
                        <span className="cell-note" title={r.note || ''}>
                          {r.note || '—'}
                        </span>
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
