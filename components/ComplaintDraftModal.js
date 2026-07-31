"use client";

import { Copy, X } from "lucide-react";

export default function ComplaintDraftModal({ draft, onClose }) {
  if (!draft) return null;

  return (
    <div className="modal-backdrop">
      <section className="modal">
        <div className="actions" style={{ justifyContent: "space-between" }}>
          <h3>Complaint Draft</h3>
          <button className="icon-button" type="button" onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>
        <textarea readOnly value={draft} />
        <div className="actions">
          <button
            className="primary-button"
            type="button"
            onClick={() => navigator.clipboard.writeText(draft)}
          >
            <Copy size={16} />
            Copy
          </button>
        </div>
      </section>
    </div>
  );
}
