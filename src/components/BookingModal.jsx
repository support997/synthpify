import React, { useState, useEffect } from 'react';
import { X, Calendar, ExternalLink, Loader2 } from 'lucide-react';

export const CAL_BOOKING_URL = 'https://cal.com/wesley-lin-z4ni32/30min';
const CAL_EMBED_URL = `${CAL_BOOKING_URL}?embed=true&layout=month_view&theme=light`;

export default function BookingModal({ isOpen, onClose }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative z-10 w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-100 bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
              <Calendar size={18} />
            </div>
            <div className="min-w-0">
              <h2
                id="booking-modal-title"
                className="text-base sm:text-lg font-bold text-slate-900 truncate"
              >
                Schedule a 30-Min Consultation
              </h2>
              <p className="text-xs text-slate-500 hidden sm:block">
                Pick a time that works for you — instant calendar invite sent to your email.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={CAL_BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition whitespace-nowrap"
            >
              <span>Open in new tab</span>
              <ExternalLink size={13} />
            </a>
            <button
              onClick={onClose}
              aria-label="Close booking modal"
              className="p-2 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Cal.com Embed Body */}
        <div className="relative flex-1 bg-white min-h-[520px] h-[75vh] max-h-[720px]">
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white z-10">
              <Loader2 size={28} className="text-brand-600 animate-spin" />
              <p className="text-sm font-medium text-slate-500">Loading calendar...</p>
            </div>
          )}
          <iframe
            src={CAL_EMBED_URL}
            title="Schedule a 30-minute consultation with Synthpify"
            className="w-full h-full border-0"
            onLoad={() => setLoading(false)}
          />
        </div>
      </div>
    </div>
  );
}
