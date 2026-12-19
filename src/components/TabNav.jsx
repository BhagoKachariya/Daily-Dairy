import React from 'react';
import {
  BarChart3,
  CalendarDays,
  Clock3,
  History,
  Settings,
} from 'lucide-react';

export const APP_TABS = [
  { id: 'today', label: 'Today', icon: Clock3 },
  { id: 'history', label: 'History', icon: History },
  { id: 'monthly', label: 'Monthly', icon: BarChart3 },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function TopTabBar({ activeTab, onChange }) {
  return (
    <nav
      className="top-tabs"
      role="tablist"
      aria-label="Primary navigation"
    >
      {APP_TABS.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={isActive}
            aria-controls={`panel-${id}`}
            className={`top-tab${isActive ? ' is-active' : ''}`}
            onClick={() => onChange(id)}
          >
            <Icon size={16} strokeWidth={isActive ? 2.2 : 1.8} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function BottomTabBar({ activeTab, onChange }) {
  return (
    <nav
      className="bottom-tabs"
      role="tablist"
      aria-label="Mobile navigation"
    >
      {APP_TABS.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`panel-${id}`}
            className={`bottom-tab${isActive ? ' is-active' : ''}`}
            onClick={() => onChange(id)}
          >
            <span className="bottom-tab-icon">
              <Icon size={20} strokeWidth={isActive ? 2.2 : 1.75} />
            </span>
            <span className="bottom-tab-label">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
