import React from 'react';
import { useScriptStore } from '../store/useScriptStore';
import { ELEMENT_LABEL_MAP } from '../types/screenplay';
import { AlertIcon, CheckIcon } from './Icons';

export const StatusBar: React.FC = () => {
  const currentPage = useScriptStore((s) => s.currentPage);
  const stats = useScriptStore((s) => s.stats);
  const activeElement = useScriptStore((s) => s.activeElement);
  const paperSize = useScriptStore((s) => s.paperSize);
  const saveStatus = useScriptStore((s) => s.saveStatus);
  const isLoading = useScriptStore((s) => s.isLoading);
  const statusNotice = useScriptStore((s) => s.statusNotice);

  return (
    <footer className="classic-statusbar" role="status" aria-live="polite">
      <div className="statusbar-group">
        <span>
          Page <strong>{Math.min(currentPage, stats.pageCount)}</strong> of{' '}
          <strong>{stats.pageCount}</strong>
        </span>
        <span className="statusbar-sep" aria-hidden="true" />
        <span>~{stats.estimatedMinutes} min</span>
        <span className="statusbar-sep" aria-hidden="true" />
        <span>Scenes: {stats.sceneCount}</span>
        <span className="statusbar-sep statusbar-hide-narrow" aria-hidden="true" />
        <span className="statusbar-hide-narrow">Words: {stats.wordCount}</span>
        <span className="statusbar-sep statusbar-hide-narrow" aria-hidden="true" />
        <span className="statusbar-hide-narrow">
          Element: <strong>{ELEMENT_LABEL_MAP[activeElement]}</strong>
        </span>
      </div>

      <div className="statusbar-group">
        {statusNotice && (
          <>
            <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{statusNotice}</span>
            <span className="statusbar-sep" aria-hidden="true" />
          </>
        )}
        <span className="statusbar-hide-narrow">
          {paperSize === 'a4' ? 'A4' : 'US Letter'}
        </span>
        <span className="statusbar-sep statusbar-hide-narrow" aria-hidden="true" />
        {isLoading ? (
          <span className="status-unsaved">Loading document...</span>
        ) : saveStatus === 'saved' ? (
          <span className="status-saved">
            <CheckIcon size={12} />
            Saved
          </span>
        ) : saveStatus === 'saving' ? (
          <span className="status-unsaved">Saving...</span>
        ) : saveStatus === 'error' ? (
          <span className="status-error">
            <AlertIcon size={12} />
            Save failed
          </span>
        ) : (
          <span className="status-unsaved">Unsaved changes</span>
        )}
      </div>
    </footer>
  );
};
