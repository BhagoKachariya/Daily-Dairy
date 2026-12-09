import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CalendarDays, Clock3, Coffee, Timer, TrendingUp, ChevronLeft, ChevronRight, Download, BriefcaseBusiness } from 'lucide-react';
import * as XLSX from 'xlsx';
import './style.css';

const fmt = n => { n = Math.max(0, n); const h = Math.floor(n / 3600); const m = Math.floor((n % 3600) / 60); const s = Math.floor(n % 60); return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`; };
const toSec = t => { if (!t) return null; const [h, m, s = '0'] = t.split(':').map(Number); return h * 3600 + m * 60 + s; };
const duration = (a, b) => { if (a == null || b == null) return 0; return (b - a + 86400) % 86400; };
const today = () => new Date().toLocaleDateString('en-CA');
const nowTime = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`; };
const prettyDate = d => new Date(`${d}T12:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const hhmm = s => { if (!s) return '-'; const h = Math.floor(s / 3600) % 24; const m = Math.floor((s % 3600) / 60); return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`; };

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
  const [note, setNote] = useState('');
  const [month, setMonth] = useState(today().slice(0, 7));
  const [settings, setSettings] = useState(() => {
    const s = JSON.parse(localStorage.getItem('office-hours-settings') || '{}');
    return { targetHours: s.targetHours ?? 8, targetMinutes: s.targetMinutes ?? 30, breakMinutes: s.breakMinutes ?? 45 };
  });

  useEffect(() => localStorage.setItem('office-hours-records', JSON.stringify(records)), [records]);
  useEffect(() => localStorage.setItem('office-hours-settings', JSON.stringify(settings)), [settings]);
  useEffect(() => { const t = setInterval(() => setOutTime(nowTime()), 1000); return () => clearInterval(t); }, []);

  // Load today's record inTime when records change
  useEffect(() => {
    const todayRecord = records.find(r => r.date === today());
    if (todayRecord) {
      setInTime(todayRecord.inTime);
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
  const checkoutTime = hhmm(toSec(inTime) + TARGET + BREAKS);

  const save = () => {
    if (!inTime || !outTime) { alert('Please enter both clock-in and clock-out times.'); return; }
    const net = Math.max(0, duration(toSec(inTime), toSec(outTime)) - BREAKS);
    const item = { date: today(), inTime, outTime, worked: net, elapsed: duration(toSec(inTime), toSec(outTime)), note };
    setRecords(prev => [...prev.filter(r => r.date !== today()), item].sort((a, b) => b.date.localeCompare(a.date)));
    setNote('');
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

  const latest = records.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const monthRows = records.filter(r => r.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  const monthTotal = monthRows.reduce((s, r) => s + r.worked, 0);
  const avg = monthRows.length ? Math.round(monthTotal / monthRows.length) : 0;
  const daysInMonth = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
  const monthName = new Date(`${month}-02T12:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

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
          <div className="section-title">Today</div>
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
            <div style={{marginTop: 'calc(var(--spacing) * 4)', padding: 'calc(var(--spacing) * 4)', background: 'rgba(76, 194, 240, 0.1)', border: '1px solid rgba(76, 194, 240, 0.3)', borderRadius: 'var(--radius-xl)'}}>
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
            {latest.length ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Date</th><th>Clock In</th><th>Target Out</th><th>Clock Out</th><th>Net Hours</th><th>Note</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {latest.map(r => (
                      <tr key={r.date}>
                        <td>{prettyDate(r.date)}</td>
                        <td>{r.inTime}</td>
                        <td><strong>{hhmm(toSec(r.inTime) + TARGET + BREAKS)}</strong></td>
                        <td>{r.outTime}</td>
                        <td><strong>{fmt(r.worked)}</strong></td>
                        <td style={{maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}} title={r.note || ''}>{r.note || '—'}</td>
                        <td><span className={`status ${r.worked >= TARGET ? 'status-done' : 'status-short'}`}>{r.worked >= TARGET ? 'Completed' : 'Short by ' + fmt(TARGET - r.worked)}</span></td>
                      </tr>
                    ))}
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

        <footer className="footer">
          <span>Your records are saved locally in this browser.</span>
          <span>Office Hours Tracker · v1.0</span>
        </footer>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);