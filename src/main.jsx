import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BriefcaseBusiness, CalendarDays, CheckCircle2, Info } from 'lucide-react';
import * as XLSX from 'xlsx';
import { BottomTabBar, TopTabBar } from './components/TabNav.jsx';
import TodayView from './components/TodayView.jsx';
import HistoryView from './components/HistoryView.jsx';
import MonthlyView from './components/MonthlyView.jsx';
import CalendarView from './components/CalendarView.jsx';
import SettingsView from './components/SettingsView.jsx';
import LeaveModal from './components/LeaveModal.jsx';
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

const VALID_TABS = ['today', 'history', 'monthly', 'calendar', 'settings'];

function App() {
  const [activeTab, setActiveTab] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return VALID_TABS.includes(hash) ? hash : 'today';
  });
  const [toast, setToast] = useState(null);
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

  const showToast = (message, tone = 'good') => {
    setToast({ message, tone });
  };

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    window.history.replaceState(null, '', `#${tabId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
  const addLeave = () => {
    if (!leaveDate) {
      showToast('Please select a leave date.', 'warn');
      return;
    }
    setLeaves(prev => prev.includes(leaveDate) ? prev : [...prev, leaveDate].sort());
    setLeaveTypes(prev => ({ ...prev, [leaveDate]: leaveType }));
    showToast(`Leave marked for ${prettyDate(leaveDate)}`);
  };
  const removeLeave = (d) => {
    setLeaves(prev => prev.filter(x => x !== d));
    setLeaveTypes(prev => { const next = { ...prev }; delete next[d]; return next; });
    setLeaveReasons(prev => { const next = { ...prev }; delete next[d]; return next; });
    showToast(`Removed leave on ${prettyDate(d)}`, 'info');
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
    showToast(`Leave reason saved for ${prettyDate(date)}`);
  };

  const save = () => {
    if (!inTime || !outTime) {
      showToast('Please enter both clock-in and clock-out times.', 'warn');
      return;
    }
    const net = Math.max(0, duration(toSec(inTime), toSec(outTime)) - BREAKS);
    const item = { date: today(), inTime, outTime, worked: net, elapsed: duration(toSec(inTime), toSec(outTime)), note };
    setRecords(prev => [...prev.filter(r => r.date !== today()), item].sort((a, b) => b.date.localeCompare(a.date)));
    showToast(selected ? "Today's record updated." : "Today's record saved.");
  };

  const exportToExcel = () => {
    if (records.length === 0) {
      showToast('No records to export yet.', 'warn');
      return;
    }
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
    showToast(`Exported office-hours-${month}.xlsx`);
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
  const monthName = new Date(`${month}-02T12:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  // Calculate overtime/short for monthly view
  let monthOvertime = 0, monthShort = 0, monthCompleted = 0, monthShortDays = 0;
  monthRows.forEach(r => {
    const workedSec = r.worked || 0;
    if (workedSec >= TARGET) { monthCompleted++; monthOvertime += workedSec - TARGET; }
    else if (workedSec > 0) { monthShortDays++; monthShort += TARGET - workedSec; }
  });

  return (
    <div className="app-container">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-icon"><BriefcaseBusiness size={19} /></div>
            <div className="brand-text">
              <h1>Office Hours</h1>
              <span>Time Tracker</span>
            </div>
          </div>

          <TopTabBar activeTab={activeTab} onChange={handleTabChange} />

          <div className="topbar-right">
            <div className="date-badge">
              <span className="live-dot" aria-hidden="true" />
              <CalendarDays size={14} />
              <span>{prettyDate(todayStr)}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="workspace">
        {activeTab === 'today' && (
          <TodayView
            inTime={inTime}
            setInTime={setInTime}
            outTime={outTime}
            setOutTime={setOutTime}
            note={note}
            setNote={setNote}
            selected={selected}
            save={save}
            elapsed={elapsed}
            worked={worked}
            remaining={remaining}
            extra={extra}
            dayProgress={dayProgress}
            checkoutTime={checkoutTime}
            settings={settings}
            fmt={fmt}
            toSec={toSec}
            hhmm12={hhmm12}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            recentEntries={recentEntries}
            records={records}
            setRecords={setRecords}
            targetSeconds={TARGET}
            breakSeconds={BREAKS}
            prettyDate={prettyDate}
            hhmm12={hhmm12}
            toSec={toSec}
            duration={duration}
            fmt={fmt}
            exportToExcel={exportToExcel}
            showToast={showToast}
          />
        )}

        {activeTab === 'monthly' && (
          <MonthlyView
            month={month}
            setMonth={setMonth}
            monthName={monthName}
            monthRows={monthRows}
            monthTotal={monthTotal}
            avg={avg}
            daysInMonth={daysInMonth}
            leaveDaysInMonth={leaveDaysInMonth}
            monthOvertime={monthOvertime}
            monthShort={monthShort}
            monthCompleted={monthCompleted}
            monthShortDays={monthShortDays}
            fmt={fmt}
            exportToExcel={exportToExcel}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            month={month}
            setMonth={setMonth}
            monthName={monthName}
            daysInMonth={daysInMonth}
            records={records}
            todayStr={todayStr}
            isLeave={isLeave}
            leaveTypeOf={leaveTypeOf}
            leaveReasons={leaveReasons}
            openLeavePopup={openLeavePopup}
            prettyDate={prettyDate}
            hhmm12={hhmm12}
            toSec={toSec}
            fmt={fmt}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            setSettings={setSettings}
            leaveDate={leaveDate}
            setLeaveDate={setLeaveDate}
            leaveType={leaveType}
            setLeaveTypeSel={setLeaveTypeSel}
            leaveTypes={LEAVE_TYPES}
            leaves={leaves}
            leaveTypeOf={leaveTypeOf}
            leaveReasons={leaveReasons}
            addLeave={addLeave}
            removeLeave={removeLeave}
            prettyDate={prettyDate}
            exportToExcel={exportToExcel}
          />
        )}

        <footer className="footer">
          <span>Your records are saved locally in this browser.</span>
          <span>Made for a balanced workday ✦</span>
        </footer>
      </main>

      <BottomTabBar activeTab={activeTab} onChange={handleTabChange} />

      <LeaveModal
        leavePopup={leavePopup}
        leaveTypes={LEAVE_TYPES}
        prettyDate={prettyDate}
        onChange={(patch) => setLeavePopup(prev => ({ ...prev, ...patch }))}
        onClose={() => setLeavePopup(null)}
        onSave={saveLeaveReason}
      />

      {toast && (
        <div
          className={`toast is-${toast.tone}`}
          role="status"
          aria-live="polite"
        >
          {toast.tone === 'good' ? <CheckCircle2 size={15} /> : <Info size={15} />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
