import React from 'react';
import { X } from 'lucide-react';

export default function LeaveModal({
  leavePopup,
  leaveTypes,
  prettyDate,
  onChange,
  onClose,
  onSave,
}) {
  if (!leavePopup) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="leave-reason-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <h3 id="leave-reason-title">Leave Reason</h3>
            <p className="modal-date">{prettyDate(leavePopup.date)}</p>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="leave-popup-type">
            Leave Type
          </label>
          <select
            id="leave-popup-type"
            className="input"
            value={leavePopup.type}
            onChange={(e) => onChange({ type: e.target.value, error: '' })}
          >
            {leaveTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field" style={{ marginTop: '14px' }}>
          <label className="form-label" htmlFor="leave-popup-reason">
            Reason
          </label>
          <textarea
            id="leave-popup-reason"
            className="input textarea-md"
            value={leavePopup.reason}
            onChange={(e) => onChange({ reason: e.target.value, error: '' })}
            placeholder="Why were you on leave?"
          />
        </div>

        {leavePopup.error ? (
          <p className="modal-error" role="alert">
            {leavePopup.error}
          </p>
        ) : null}

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={onSave}>
            Save Reason
          </button>
        </div>
      </div>
    </div>
  );
}
