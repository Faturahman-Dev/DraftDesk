import React, { useEffect, useState } from 'react';
import { useScriptStore } from '../store/useScriptStore';
import type { TitlePageData } from '../types/screenplay';
import { CloseIcon } from './Icons';

export const TitlePageModal: React.FC = () => {
  const activeModal = useScriptStore((s) => s.activeModal);
  const setActiveModal = useScriptStore((s) => s.setActiveModal);
  const titlePage = useScriptStore((s) => s.titlePage);
  const setTitlePage = useScriptStore((s) => s.setTitlePage);

  const [draft, setDraft] = useState<TitlePageData>(titlePage);

  useEffect(() => {
    if (activeModal === 'titlePage') {
      setDraft(titlePage);
    }
  }, [activeModal, titlePage]);

  useEffect(() => {
    if (activeModal !== 'titlePage') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeModal, setActiveModal]);

  if (activeModal !== 'titlePage') return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTitlePage(draft);
    setActiveModal(null);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="title-page-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
    >
      <div className="modal-dialog">
        <div className="modal-header">
          <h2 id="title-page-modal-title" className="modal-title">
            Title Page Metadata
          </h2>
          <button
            type="button"
            className="toolbar-btn"
            onClick={() => setActiveModal(null)}
            aria-label="Close Title Page dialog"
          >
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="modal-body flex flex-col gap-3">
            <p className="m-0 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
              Saved at the top of your <code>.fountain</code> file and printed as a dedicated Title
              Page when exporting to PDF or Final Draft (<code>.fdx</code>).
            </p>

            <div>
              <label htmlFor="tp-title" className="mb-1 block text-[12px] font-semibold">
                Title
              </label>
              <input
                id="tp-title"
                type="text"
                className="classic-input"
                placeholder="Your Screenplay Title"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="tp-credit" className="mb-1 block text-[12px] font-semibold">
                  Credit
                </label>
                <input
                  id="tp-credit"
                  type="text"
                  className="classic-input"
                  placeholder="Written by"
                  value={draft.credit}
                  onChange={(e) => setDraft({ ...draft, credit: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="tp-author" className="mb-1 block text-[12px] font-semibold">
                  Author
                </label>
                <input
                  id="tp-author"
                  type="text"
                  className="classic-input"
                  placeholder="Your Name"
                  value={draft.author}
                  onChange={(e) => setDraft({ ...draft, author: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="tp-source" className="mb-1 block text-[12px] font-semibold">
                  Source (optional)
                </label>
                <input
                  id="tp-source"
                  type="text"
                  className="classic-input"
                  placeholder="Based on..."
                  value={draft.source}
                  onChange={(e) => setDraft({ ...draft, source: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="tp-date" className="mb-1 block text-[12px] font-semibold">
                  Draft Date
                </label>
                <input
                  id="tp-date"
                  type="text"
                  className="classic-input"
                  placeholder="YYYY-MM-DD or Draft #1"
                  value={draft.draftDate}
                  onChange={(e) => setDraft({ ...draft, draftDate: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label htmlFor="tp-contact" className="mb-1 block text-[12px] font-semibold">
                Contact Information
              </label>
              <textarea
                id="tp-contact"
                rows={2}
                className="classic-input resize-y"
                placeholder="email@example.com"
                value={draft.contact}
                onChange={(e) => setDraft({ ...draft, contact: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="tp-notes" className="mb-1 block text-[12px] font-semibold">
                Draft Notes (optional)
              </label>
              <input
                id="tp-notes"
                type="text"
                className="classic-input"
                placeholder="Revision or copyright notice"
                value={draft.notes}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setActiveModal(null)}
            >
              Cancel
            </button>
            <button type="submit" className="primary-btn">
              Save Title Page
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
