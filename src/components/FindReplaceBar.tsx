import React, { useEffect, useRef, useState } from 'react';
import type { Editor } from '@tiptap/react';
import {
  focusSearchMatch,
  replaceAllSearchMatches,
  replaceCurrentSearchMatch,
  updateSearchHighlight,
} from '../editor/extensions/searchHighlight';
import { useScriptStore } from '../store/useScriptStore';
import { ChevronDownIcon, ChevronUpIcon, CloseIcon } from './Icons';

interface FindReplaceBarProps {
  editor: Editor | null;
}

export const FindReplaceBar: React.FC<FindReplaceBarProps> = ({ editor }) => {
  const findBarOpen = useScriptStore((s) => s.findBarOpen);
  const findShowReplace = useScriptStore((s) => s.findShowReplace);
  const openFindBar = useScriptStore((s) => s.openFindBar);
  const closeFindBar = useScriptStore((s) => s.closeFindBar);
  const setStatusNotice = useScriptStore((s) => s.setStatusNotice);

  const [query, setQuery] = useState('');
  const [replacement, setReplacement] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [matchCount, setMatchCount] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);

  const findInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (findBarOpen) {
      setTimeout(() => {
        findInputRef.current?.focus();
        findInputRef.current?.select();
      }, 20);
    } else if (editor) {
      updateSearchHighlight(editor, '', false, 0);
    }
  }, [findBarOpen, editor]);

  useEffect(() => {
    if (!findBarOpen || !editor) return;
    const state = updateSearchHighlight(editor, query, caseSensitive, 0);
    setMatchCount(state.matches.length);
    setCurrentIndex(state.currentIndex);
  }, [query, caseSensitive, findBarOpen, editor]);

  if (!findBarOpen) return null;

  const handleStep = (delta: number) => {
    if (!editor || matchCount === 0) return;
    const nextIdx = (currentIndex + delta + matchCount) % matchCount;
    setCurrentIndex(nextIdx);
    focusSearchMatch(editor, nextIdx);
  };

  const handleReplace = () => {
    if (!editor || matchCount === 0) return;
    const nextState = replaceCurrentSearchMatch(editor, replacement);
    setMatchCount(nextState.matches.length);
    setCurrentIndex(nextState.currentIndex);
    if (nextState.matches.length > 0) {
      focusSearchMatch(editor, nextState.currentIndex);
    }
  };

  const handleReplaceAll = () => {
    if (!editor || matchCount === 0) return;
    const replaced = replaceAllSearchMatches(editor, replacement);
    setMatchCount(0);
    setCurrentIndex(0);
    setStatusNotice(`Replaced ${replaced} ${replaced === 1 ? 'occurrence' : 'occurrences'}`);
    setTimeout(() => setStatusNotice(null), 2500);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeFindBar();
      editor?.commands.focus();
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleStep(1);
    } else if (e.key === 'Enter' && e.shiftKey) {
      e.preventDefault();
      handleStep(-1);
    }
  };

  return (
    <div
      className="find-replace-bar"
      role="search"
      aria-label="Find and Replace"
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-center gap-1.5">
        <label htmlFor="find-query-input" className="sr-only">
          Find text
        </label>
        <input
          ref={findInputRef}
          id="find-query-input"
          type="text"
          className="classic-input flex-1"
          placeholder="Find in screenplay..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span
          className="shrink-0 text-[11.5px] tabular-nums"
          style={{ color: 'var(--text-secondary)', minWidth: 66, textAlign: 'right' }}
          aria-live="polite"
        >
          {query ? (matchCount > 0 ? `${currentIndex + 1} of ${matchCount}` : 'No matches') : ''}
        </span>
        <button
          type="button"
          className="toolbar-btn"
          disabled={matchCount === 0}
          onClick={() => handleStep(-1)}
          title="Previous match (Shift+Enter)"
          aria-label="Previous match"
        >
          <ChevronUpIcon />
        </button>
        <button
          type="button"
          className="toolbar-btn"
          disabled={matchCount === 0}
          onClick={() => handleStep(1)}
          title="Next match (Enter)"
          aria-label="Next match"
        >
          <ChevronDownIcon />
        </button>
        <button
          type="button"
          className="toolbar-btn"
          onClick={() => {
            closeFindBar();
            editor?.commands.focus();
          }}
          title="Close Find bar (Escape)"
          aria-label="Close Find bar"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 text-[12px]">
        <label className="inline-flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={caseSensitive}
            onChange={(e) => setCaseSensitive(e.target.checked)}
          />
          <span>Match case</span>
        </label>

        <button
          type="button"
          className="border-0 bg-transparent p-0 text-[12px] font-semibold cursor-pointer"
          style={{ color: 'var(--accent)' }}
          onClick={() => openFindBar(!findShowReplace)}
        >
          {findShowReplace ? 'Hide Replace' : 'Show Replace'}
        </button>
      </div>

      {findShowReplace && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <label htmlFor="replace-query-input" className="sr-only">
            Replace with
          </label>
          <input
            id="replace-query-input"
            type="text"
            className="classic-input flex-1"
            placeholder="Replace with..."
            value={replacement}
            onChange={(e) => setReplacement(e.target.value)}
          />
          <button
            type="button"
            className="secondary-btn"
            style={{ minHeight: 30, padding: '4px 10px' }}
            disabled={matchCount === 0}
            onClick={handleReplace}
          >
            Replace
          </button>
          <button
            type="button"
            className="secondary-btn"
            style={{ minHeight: 30, padding: '4px 10px' }}
            disabled={matchCount === 0}
            onClick={handleReplaceAll}
          >
            Replace All
          </button>
        </div>
      )}
    </div>
  );
};
