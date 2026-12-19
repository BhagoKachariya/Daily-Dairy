import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CalendarDays, Clock3, Coffee, Timer, TrendingUp, ChevronLeft, ChevronRight, Download, BriefcaseBusiness, Plus } from 'lucide-react';
import { QRCodeSVG as QRCode } from 'qrcode.react';
import * as XLSX from 'xlsx';
import './style.css';

const fmt = n => { n = Math.max(0, n); const h = Math.floor(n / 3600); const m = Math.floor((n % 3600) / 60); const s = Math.floor(n % 60); return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`; };
const toSec = t => { if (!t) return null; const [h, m, s = '0'] = t.split(':').map(Number); return h * 3600 + m * 60 + s; };
const duration = (a, b) => { if (a == null || b == null) return 0; return (b - a + 86400) % 86400; };
const today = () => new Date().toLocaleDateString('en-CA');
const nowTime = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`; };
const prettyDate = d => new Date(`${d}T12:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const hhmm12 = s => {
  if (s == null || Number.isNaN(s)) return '-';
  const total = ((s % 86400) + 86400) % 86400;
  const h24 = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
};
const shiftDate = (iso, days) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-CA');
};

function App() {
  const [records, setRecords] = useState(() => JSON.parse(localStorage.getItem('office-hours-records') || '[]'));
  
  const getInitialInTime = () => {
    const saved = JSON.parse(localStorage.getItem('office-hours-records') || '[]');
    const todayRecord = saved.find(r => r.date === today());
    if (todayRecord) return todayRecord.inTime;
    const lastRecord = saved.sort((a, b) => b.date.localeCompare(a.date))[0];
    return lastRecord?.inTime || '09:30:00';
  };

  const [inTime, setInTime] = useState(getInitialInTime);
  const [outTime, setOutTime] = useState(nowTime());
  const todayRecordInit = records.find(r => r.date === today());
  const [note, setNote] = useState(todayRecordInit?.note || '');
  const [month, setMonth] = useState(today().slice(0, 7));
  const [leaves, setLeaves] = useState(() => JSON.parse(localStorage.getItem('office-hours-leaves') || '[]'));
  const [leaveTypes, setLeaveTypes] = useState(() => {
    const raw = localStorage.getItem('office-hours-leave-types');
    return raw ? JSON.parse(raw) : {};
  });
  const LEAVE_TYPES = ['Sick Leave', 'Casual Leave', 'Earned Leave', 'Unpaid Leave', 'Other'];
  const [leaveReasons, setLeaveReasons] = useState(() => {
    const raw = localStorage.getItem('office-hours-leave-reasons');
    return raw ? JSON.parse(raw) : {};
  });
  const [leaveDate, setLeaveDate] = useState(today());
  const [leaveType, setLeaveTypeSel] = useState(LEAVE_TYPES[0]);
  const [leavePopup, setLeavePopup] = useState(null);
  const [settings, setSettings] = useState(() => {
    const s = JSON.parse(localStorage.getItem('office-hours-settings') || '{}');
    return { targetHours: s.targetHours ?? 8, targetMinutes: s.targetMinutes ?? 30, breakMinutes: s.breakMinutes ?? 45 };
  });

  useEffect(() => localStorage.setItem('office-hours-records', JSON.stringify(records)), [records]);
  useEffect(() => localStorage.setItem('office-hours-leaves', JSON.stringify(leaves)), [leaves]);
  useEffect(() => localStorage.setItem('office-hours-leave-types', JSON.stringify(leaveTypes)), [leaveTypes]);
  useEffect(() => localStorage.setItem('office-hours-leave-reasons', JSON.stringify(leaveReasons)), [leaveReasons]);
  useEffect(() => {
    if (!leavePopup) return;
    const onKey = (e) => { if (e.key === 'Escape') setLeavePopup(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [leavePopup]);
  useEffect(() => localStorage.setItem('office-hours-settings', JSON.stringify(settings)), [settings]);
  useEffect(() => { const t = setInterval(() => setOutTime(nowTime()), 1000); return () => clearInterval(t); }, []);

  // Load today's record inTime and note when records change
  useEffect(() => {
    const todayRecord = records.find(r => r.date === today());
    if (todayRecord) {
      setInTime(todayRecord.inTime);
      setNote(todayRecord.note || '');
    }
  }, [records]);

  const TARGET = (settings.targetHours * 60 + settings.targetMinutes) * 60;
  const BREAKS = settings.breakMinutes * 60;
  const elapsed = duration(toSec(inTime), toSec(outTime));
  const worked = Math.max(0, elapsed - BREAKS);
  const remaining = Math.max(0, TARGET - worked);
  const extra = Math.max(0, worked - TARGET);
  const selected = records.find(r => r.date === today());
  const dayProgress = Math.min(100, Math.round(worked / TARGET * 100));
  const checkoutTime = hhmm12(toSec(inTime) + TARGET + BREAKS);

  const isLeave = (date) => leaves.includes(date);
  const leaveTypeOf = (date) => leaveTypes[date] || 'Leave';
  const toggleLeave = (date) => {
    setLeaves(prev => prev.includes(date) 
      ? prev.filter(d => d !== date) 
      : [...prev, date].sort()
    );
  };
  const addLeave = () => {
    if (!leaveDate) return;
    setLeaves(prev => prev.includes(leaveDate) ? prev : [...prev, leaveDate].sort());
    setLeaveTypes(prev => ({ ...prev, [leaveDate]: leaveType }));
  };
  const removeLeave = (d) => {
    setLeaves(prev => prev.filter(x => x !== d));
    setLeaveTypes(prev => { const next = { ...prev }; delete next[d]; return next; });
    setLeaveReasons(prev => { const next = { ...prev }; delete next[d]; return next; });
  };
  const openLeavePopup = (date) => {
    setLeavePopup({
      date,
      type: leaveTypes[date] || LEAVE_TYPES[0],
      reason: leaveReasons[date] || '',
      error: '',
    });
  };
  const saveLeaveReason = () => {
    const reason = leavePopup.reason.trim();
    if (!reason) {
      setLeavePopup(prev => ({ ...prev, error: 'Please enter a reason for this leave.' }));
      return;
    }
    const { date, type } = leavePopup;
    setLeaves(prev => prev.includes(date) ? prev : [...prev, date].sort());
    setLeaveTypes(prev => ({ ...prev, [date]: type }));
    setLeaveReasons(prev => ({ ...prev, [date]: reason }));
    setLeavePopup(null);
  };

  const save = () => {
    if (!inTime || !outTime) { alert('Please enter both clock-in and clock-out times.'); return; }
    const net = Math.max(0, duration(toSec(inTime), toSec(outTime)) - BREAKS);
    const item = { date: today(), inTime, outTime, worked: net, elapsed: duration(toSec(inTime), toSec(outTime)), note };
    setRecords(prev => [...prev.filter(r => r.date !== today()), item].sort((a, b) => b.date.localeCompare(a.date)));
  };

  const exportToExcel = () => {
    if (records.length === 0) { alert('No records to export.'); return; }
    const wsData = [
      ['Date', 'Clock In', 'Clock Out', 'Office Duration', 'Break Deduction (min)', 'Net Working Time', 'Note', 'Target Met'],
      ...records.sort((a, b) => a.date.localeCompare(b.date)).map(r => [
        prettyDate(r.date), r.inTime, r.outTime, fmt(r.elapsed), settings.breakMinutes, fmt(r.worked), r.note || '', r.worked >= TARGET ? 'Yes' : 'No'
      ])
    ];
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, 'Office Hours');
    XLSX.writeFile(wb, `office-hours-${month}.xlsx`);
  };

  const todayStr = today();
  const recordedDates = new Set(records.map(r => r.date));
  const explicitLeaves = new Set(leaves);
  const implicitLeaves = [];
  for (let i = 1; i <= 31; i++) {
    const date = shiftDate(todayStr, -i);
    if (!recordedDates.has(date) && !explicitLeaves.has(date)) implicitLeaves.push(date);
  }
  const leaveEntries = [...leaves, ...implicitLeaves]
    .filter(d => !recordedDates.has(d))
    .map(d => ({
      date: d,
      type: explicitLeaves.has(d) ? leaveTypeOf(d) : 'Leave',
      reason: leaveReasons[d] || '',
      isLeave: true,
    }));
  const recentEntries = [...records.map(r => ({ ...r, isLeave: false })), ...leaveEntries]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 14);
  const monthRows = records.filter(r => r.date.startsWith(month) && !isLeave(r.date)).sort((a, b) => b.date.localeCompare(a.date));
  const leaveDaysInMonth = leaves.filter(d => d.startsWith(month)).length;
  const monthTotal = monthRows.reduce((s, r) => s + (r.worked || 0), 0);
  const avg = monthRows.length ? Math.round(monthTotal / monthRows.length) : 0;
  const daysInMonth = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
  const workingDaysInMonth = daysInMonth - leaveDaysInMonth;
  const monthName = new Date(`${month}-02T12:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  
  // Calculate overtime/short for monthly view
  let monthOvertime = 0, monthShort = 0, monthCompleted = 0, monthShortDays = 0;
  monthRows.forEach(r => {
    const worked = r.worked || 0;
    if (worked >= TARGET) { monthCompleted++; monthOvertime += worked - TARGET; }
    else if (worked > 0) { monthShortDays++; monthShort += TARGET - worked; }
  });

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><BriefcaseBusiness size={20} /></div>
          <div className="brand-text">
            <h1>Office Hours</h1>
            <span>PERSONAL TIME TRACKER</span>
          </div>
        </div>

        <div className="sidebar-section">
          <div className="section-title text-center font-bold">Welcome to Office Hours</div>
          {/* <a href="https://daily-dairy-bice.vercel.app/" target="_blank" rel="noopener noreferrer" className="scanner-link">https://daily-dairy-bice.vercel.app/</a> */}
          <div className="scanner-qr">
            <QRCode value="https://daily-dairy-bice.vercel.app/" size={120} />
          </div>
          <div className="card">
            <div className="card-header">
              <span className="card-title">Live Summary</span>
            </div>
            <div className="metric">
              <span className="metric-label"><span className="icon-sm"><Clock3 size={16} /></span>Net Working Time</span>
              <span className="metric-value accent">{fmt(worked)}</span>
            </div>
            <div className="metric">
              <span className="metric-label"><span className="icon-sm"><Timer size={16} /></span>Time Remaining</span>
              <span className="metric-value good">{remaining === 0 ? `+ ${fmt(extra)} extra` : fmt(remaining)}</span>
            </div>
            <div className="metric">
              <span className="metric-label"><span className="icon-sm"><Clock3 size={16} /></span>Clock In</span>
              <span className="metric-value">{inTime}</span>
            </div>
            <div className="metric">
              <span className="metric-label"><span className="icon-sm"><Clock3 size={16} /></span>Clock Out</span>
              <span className="metric-value live">{outTime}</span>
            </div>
            <div className="form-field" style={{marginTop: 'calc(var(--spacing) * 3)'}}>
              <label className="form-label">Note</label>
              <textarea className="input" value={note} onChange={e => setNote(e.target.value)} rows={2} placeholder="Add a note for today..." />
            </div>
            <button className="btn btn-primary" onClick={save} style={{marginTop: 'calc(var(--spacing) * 3)'}}>
              {selected ? 'Update Today' : 'Save Today'}
            </button>
          </div>
        </div>

        <div className="sidebar-section">
          <div className="section-title">Settings</div>
          <div className="card">
            <div className="form-row">
              <div className="form-field">
                <label className="form-label">Target Hours</label>
                <input className="input" type="number" min="1" max="24" value={settings.targetHours} onChange={e=>setSettings({...settings,targetHours:Math.max(1,Math.min(24,parseInt(e.target.value)||1))})} />
              </div>
              <div className="form-field">
                <label className="form-label">Target Minutes</label>
                <input className="input" type="number" min="0" max="59" value={settings.targetMinutes} onChange={e=>setSettings({...settings,targetMinutes:Math.max(0,Math.min(59,parseInt(e.target.value)||0))})} />
              </div>
            </div>
            <div className="form-field" style={{marginTop: 'calc(var(--spacing) * 3)'}}>
              <label className="form-label">Break Minutes</label>
              <input className="input" type="number" min="0" max="120" value={settings.breakMinutes} onChange={e=>setSettings({...settings,breakMinutes:Math.max(0,Math.min(120,parseInt(e.target.value)||0))})} />
            </div>
          </div>
        </div>

        {/* <div className="sidebar-section">
          <div className="section-title">Leave</div>
          <div className="card">
            <div className="form-row" style={{flexDirection: 'column'}}>
              <div className="form-field" style={{width: '100%'}}>
                <label className="form-label">Date</label>
                <input className="input" type="date" value={leaveDate} onChange={e => setLeaveDate(e.target.value)} />
              </div>
              <div className="form-field" style={{width: '100%', marginTop: 'calc(var(--spacing) * 2)'}}>
                <label className="form-label">Leave Type</label>
                <select className="input" value={leaveType} onChange={e => setLeaveTypeSel(e.target.value)}>
                  {LEAVE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div style={{display: 'flex', gap: 'calc(var(--spacing) * 3)', marginTop: 'calc(var(--spacing) * 3)'}}>
              <button className="btn btn-primary" onClick={addLeave} style={{flex: 1}}>Add Leave</button>
              <button className="btn btn-secondary" onClick={() => removeLeave(leaveDate)} style={{flex: 1}}>Remove Leave</button>
            </div>
            {leaves.length > 0 && (
              <div style={{marginTop: 'calc(var(--spacing) * 4)'}}>
                <div className="section-title" style={{marginBottom: 'calc(var(--spacing) * 2)', fontSize: '10px'}}>Active Leaves</div>
                {leaves.map(d => (
                  <div key={d} style={{display: 'flex', justifyContent: 'space-between', gap: 'calc(var(--spacing) * 2)', paddingBottom: 'calc(var(--spacing) * 2)', borderBottom: '1px solid var(--color-line)', marginBottom: 'calc(var(--spacing) * 2)', fontSize: '12px'}}>
                    <span>{prettyDate(d)}</span>
                    <span style={{color: 'var(--color-muted)'}}>{leaveTypeOf(d)}</span>
                    <button className="btn btn-secondary" onClick={() => removeLeave(d)} style={{padding: 'calc(var(--spacing) * 1) calc(var(--spacing) * 2)', fontSize: '11px'}}>Remove</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div> */}

        <div className="sidebar-foot" style={{marginTop: 'auto', color: 'var(--color-faint)', fontSize: '11px', paddingTop: 'calc(var(--spacing) * 8)'}}>
          Made for a more balanced workday <span style={{color: 'var(--color-warn)'}}>✦</span>
        </div>
      </aside>

      <main className="main">
        <header className="page-header">
          <div>
            <h1 className="page-title">Daily Overview</h1>
            <p className="page-subtitle">Track your office hours and stay on target</p>
          </div>
          <div className="date-badge"><CalendarDays size={16} /> {prettyDate(today())}</div>
        </header>

        <div className="grid-3" style={{marginBottom: 'calc(var(--spacing) * 6)'}}>
          <div className="stat-card">
            <div className="stat-top"><div className="stat-icon"><Clock3 size={18} /></div></div>
            <div className="stat-value accent">{fmt(worked)}</div>
            <div className="stat-label">Net Working Time</div>
          </div>
          <div className="stat-card">
            <div className="stat-top"><div className="stat-icon"><Timer size={18} /></div></div>
            <div className="stat-value good">{remaining === 0 ? `+ ${fmt(extra)}` : fmt(remaining)}</div>
            <div className="stat-label">Time Remaining</div>
          </div>
          <div className="stat-card">
            <div className="stat-top"><div className="stat-icon"><Coffee size={18} /></div></div>
            <div className="stat-value">{settings.breakMinutes} min</div>
            <div className="stat-label">Break Deduction</div>
          </div>
        </div>

        <div className="grid-2" style={{marginBottom: 'calc(var(--spacing) * 6)'}}>
          <div className="card">
            <div className="card-header"><span className="card-title">Log Today's Hours</span></div>
            <div className="form-row">
              <div className="form-field">
                <label className="form-label">Clock In</label>
                <input className="input" type="time" value={inTime} onChange={e => setInTime(e.target.value)} step="1" />
              </div>
              <div className="form-field">
                <label className="form-label">Clock Out</label>
                <input className="input" type="time" value={outTime} onChange={e => setOutTime(e.target.value)} step="1" />
              </div>
            </div>
            <div className="form-field" style={{marginTop: 'calc(var(--spacing) * 3)'}}>
              <label className="form-label">Note (optional)</label>
              <textarea className="input" value={note} onChange={e => setNote(e.target.value)} placeholder="Add a note for this day..." style={{minHeight: '80px', resize: 'vertical'}} />
            </div>
            <div style={{display: 'flex', flexWrap: 'wrap', gap: 'calc(var(--spacing) * 3)', marginTop: 'calc(var(--spacing) * 3)', alignItems: 'flex-end'}}>
              <div style={{flex: '1 1 200px', fontSize: '13px', color: 'var(--color-muted)'}}>
                <div><strong>Target:</strong> {settings.targetHours}h {String(settings.targetMinutes).padStart(2,'0')}m</div>
                <div><strong>Break:</strong> {settings.breakMinutes} min</div>
              </div>
              <button className="btn btn-primary" onClick={save} style={{flex: '1 1 200px', minWidth: '200px'}}>
                {selected ? 'Update Today' : 'Save Today'}
              </button>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><span className="card-title">Today's Calculation</span></div>
            <div style={{display: 'flex', flexDirection: 'column', gap: 'calc(var(--spacing) * 2)'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', paddingBottom: 'calc(var(--spacing) * 2)', borderBottom: '1px solid var(--color-line)'}}>
                <span style={{color: 'var(--color-muted)'}}>Office Duration</span>
                <span style={{fontWeight: 600, fontVariantNumeric: 'tabular-nums'}}>{fmt(elapsed)}</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between', paddingBottom: 'calc(var(--spacing) * 2)', borderBottom: '1px solid var(--color-line)'}}>
                <span style={{color: 'var(--color-muted)'}}>Break Deduction</span>
                <span style={{fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: 'var(--color-warn)'}}>− {settings.breakMinutes} min</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between', paddingBottom: 'calc(var(--spacing) * 2)', borderBottom: '1px solid var(--color-line)'}}>
                <span style={{color: 'var(--color-accent)', fontWeight: 600}}>Net Working Time</span>
                <span style={{fontWeight: 700, fontSize: '16px', fontVariantNumeric: 'tabular-nums', color: 'var(--color-accent)'}}>{fmt(worked)}</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                <span style={{color: remaining === 0 ? 'var(--color-good)' : 'var(--color-warn)', fontWeight: 600}}>
                  {remaining === 0 ? 'Target Achieved' : 'Still Needed'}
                </span>
                <span style={{fontWeight: 700, fontSize: '16px', fontVariantNumeric: 'tabular-nums', color: remaining === 0 ? 'var(--color-good)' : 'var(--color-warn)'}}>
                  {remaining === 0 ? `+ ${fmt(extra)} extra` : fmt(remaining)}
                </span>
              </div>
            </div>
            <div style={{marginTop: 'calc(var(--spacing) * 4)', padding: 'calc(var(--spacing) * 4)', background: 'rgba(100, 216, 54, 0.1)', border: '1px solid rgba(77, 201, 20, 0.3)', borderRadius: 'var(--radius-xl)'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 'calc(var(--spacing) * 2)', marginBottom: 'calc(var(--spacing) * 2)', color: 'var(--color-accent)', fontWeight: 600, fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em'}}>
                <Clock3 size={16} /> Check-out Target
              </div>
              <div className="checkout-target" style={{fontSize: '28px', fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'var(--color-accent)', fontFamily: 'var(--font-display)', letterSpacing: '-0.025em'}}>
                {checkoutTime}
              </div>
              <div style={{marginTop: 'calc(var(--spacing) * 1)', fontSize: '13px', color: 'var(--color-muted)'}}>
                to complete your {settings.targetHours}h {String(settings.targetMinutes).padStart(2,'0')}m target
              </div>
            </div>
          </div>
        </div>

        <section className="section">
          <div className="section-head">
            <h2>Recent Days</h2>
          </div>
          <div className="card" style={{padding: 0}}>
            {recentEntries.length ? (
              <div className="table-wrap">
                <table className="recent-table">
                  <thead>
                    <tr><th>Date</th><th>Clock In</th><th>Target Out</th><th>Clock Out</th><th>Net Hours</th><th>Note</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {recentEntries.map(entry => {
                      if (entry.isLeave) {
                        const reason = entry.reason || entry.type;
                        return (
                          <tr key={entry.date}>
                            <td data-label="Date"><span>{prettyDate(entry.date)}</span></td>
                            <td data-label="Clock In"><span>-</span></td>
                            <td data-label="Target Out"><span>-</span></td>
                            <td data-label="Clock Out"><span>-</span></td>
                            <td data-label="Net Hours"><span>-</span></td>
                            <td data-label="Note"><span className="cell-note" title={reason}>{reason}</span></td>
                            <td data-label="Status"><span className="status status-leave">Leave</span></td>
                          </tr>
                        );
                      }
                      const r = entry;
                      return (
                        <tr key={r.date}>
                          <td data-label="Date"><span>{prettyDate(r.date)}</span></td>
                          <td data-label="Clock In"><span>{r.inTime}</span></td>
                          <td data-label="Target Out"><strong>{hhmm12(toSec(r.inTime) + TARGET + BREAKS)}</strong></td>
                          <td data-label="Clock Out"><span>{r.outTime ? hhmm12(toSec(r.outTime)) : '-'}</span></td>
                          <td data-label="Net Hours"><strong>{fmt(r.worked)}</strong></td>
                          <td data-label="Note"><span className="cell-note" title={r.note || ''}>{r.note || '—'}</span></td>
                          <td data-label="Status"><span className={`status ${r.worked >= TARGET ? 'status-done' : 'status-short'}`}>{r.worked >= TARGET ? 'Completed' : 'Short by ' + fmt(TARGET - r.worked)}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty">No records yet. Save your first workday above.</div>
            )}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <h2>Monthly Summary</h2>
            <div className="month-nav">
              <button className="month-btn" onClick={() => { const d = new Date(`${month}-02T12:00:00`); d.setMonth(d.getMonth() - 1); setMonth(d.toISOString().slice(0, 7)); }}><ChevronLeft size={18} /></button>
              <select className="month-select" value={month} onChange={e => setMonth(e.target.value)}>
                {Array.from({length: 12}, (_, i) => {
                  const d = new Date(Number(month.slice(0,4)), i, 1);
                  const val = d.toISOString().slice(0, 7);
                  return <option key={val} value={val}>{d.toLocaleDateString('en-US', {month: 'long', year: 'numeric'})}</option>;
                })}
              </select>
              <button className="month-btn" onClick={() => { const d = new Date(`${month}-02T12:00:00`); d.setMonth(d.getMonth() + 1); setMonth(d.toISOString().slice(0, 7)); }}><ChevronRight size={18} /></button>
              <button className="btn btn-secondary" onClick={exportToExcel} style={{marginLeft: 'calc(var(--spacing) * 3)', padding: 'calc(var(--spacing) * 2) calc(var(--spacing) * 3)', whiteSpace: 'nowrap'}}><Download size={16} /> Export</button>
            </div>
          </div>
          <div className="grid-3" style={{marginBottom: 'calc(var(--spacing) * 4)'}}>
            <div className="stat-card">
              <div className="stat-top"><div className="stat-icon"><CalendarDays size={18} /></div></div>
              <div className="stat-value">{monthRows.length}</div>
              <div className="stat-label">Days Recorded</div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><div className="stat-icon"><Clock3 size={18} /></div></div>
              <div className="stat-value">{fmt(monthTotal)}</div>
              <div className="stat-label">Total Net Hours</div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><div className="stat-icon"><TrendingUp size={18} /></div></div>
              <div className="stat-value">{fmt(avg)}</div>
              <div className="stat-label">Daily Average</div>
            </div>
          </div>
          <div className="grid-2">
            <div className="stat-card">
              <div className="stat-top"><div className="stat-icon"><CalendarDays size={18} /></div></div>
              <div className="stat-value">{daysInMonth}</div>
              <div className="stat-label">Days in Month</div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><div className="stat-icon"><TrendingUp size={18} /></div></div>
              <div className="stat-value">{monthRows.length === 0 ? '0%' : Math.round((monthRows.length / daysInMonth) * 100)}%</div>
              <div className="stat-label">Completion Rate</div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <h2>Monthly Calendar</h2>
          </div>
          <div className="card" style={{padding: 0}}>
            <div className="month-grid">
              {Array.from({length: daysInMonth}, (_, i) => {
                const day = i + 1;
                const date = `${month}-${String(day).padStart(2,'0')}`;
                const record = records.find(r => r.date === date);
                const isPastMissing = date < todayStr && !record && !isLeave(date);
                if (isLeave(date) || isPastMissing) {
                  const reason = leaveReasons[date] || '';
                  const typeLabel = isLeave(date) ? leaveTypeOf(date) : '';
                  const detail = reason || typeLabel;
                  return (
                    <div key={date} className={`day-card ${date < todayStr ? 'day-absent' : 'day-leave'} ${date === todayStr ? 'day-today' : ''}`} title={detail || 'Leave'}>
                      <div className="day-top">
                        <div className="day-number">{day}</div>
                        <button type="button" className="day-plus" aria-label={`Add leave reason for ${prettyDate(date)}`} onClick={() => openLeavePopup(date)}>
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
                    <div key={date} className={`day-card day-record ${date === todayStr ? 'day-today' : ''}`} title={record.note || ''}>
                      <div className="day-number">{day}</div>
                      <div className="day-time">{record.inTime} - {record.outTime}</div>
                      <div className="day-worked">{fmt(record.worked)}</div>
                    </div>
                  );
                }
                return (
                  <div key={date} className={`day-card day-empty ${date === todayStr ? 'day-today' : ''}`}>
                    <div className="day-number">{day}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {leavePopup && (
          <div className="modal-backdrop" onClick={() => setLeavePopup(null)}>
            <div className="modal" role="dialog" aria-modal="true" aria-labelledby="leave-reason-title" onClick={e => e.stopPropagation()}>
              <h3 id="leave-reason-title">Leave reason</h3>
              <p className="modal-date">{prettyDate(leavePopup.date)}</p>
              <div className="form-field">
                <label className="form-label" htmlFor="leave-popup-type">Leave Type</label>
                <select id="leave-popup-type" className="input" value={leavePopup.type} onChange={e => setLeavePopup(prev => ({ ...prev, type: e.target.value, error: '' }))}>
                  {LEAVE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-field" style={{marginTop: 'calc(var(--spacing) * 3)'}}>
                <label className="form-label" htmlFor="leave-popup-reason">Reason</label>
                <textarea id="leave-popup-reason" className="input" value={leavePopup.reason} onChange={e => setLeavePopup(prev => ({ ...prev, reason: e.target.value, error: '' }))} placeholder="Why were you on leave?" style={{minHeight: '96px', resize: 'vertical'}} />
              </div>
              {leavePopup.error ? <p className="modal-error">{leavePopup.error}</p> : null}
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setLeavePopup(null)}>Cancel</button>
                <button type="button" className="btn btn-primary" onClick={saveLeaveReason}>Save Reason</button>
              </div>
            </div>
          </div>
        )}

        <footer className="footer">
          <span>Your records are saved locally in this browser.</span>
          <span>Office Hours Tracker · v1.0</span>
        </footer>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);