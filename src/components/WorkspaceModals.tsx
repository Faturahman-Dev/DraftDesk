import React, { useEffect, useMemo, useState } from 'react';
import type { Editor } from '@tiptap/react';
import { TextSelection } from '@tiptap/pm/state';
import { lookupSynonyms, runScriptProofing } from '../lib/thesaurus';
import { useScriptStore } from '../store/useScriptStore';
import { BrandMarkIcon, CloseIcon, PlusIcon, TrashIcon } from './Icons';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="modal-dialog" style={{ maxWidth: 420 }}>
        <div className="modal-header">
          <h2 id="confirm-dialog-title" className="modal-title">
            {title}
          </h2>
          <button type="button" className="toolbar-btn" onClick={onCancel} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        <div className="modal-body">
          <p className="m-0 text-[13px]" style={{ color: 'var(--text-primary)' }}>
            {message}
          </p>
        </div>
        <div className="modal-footer">
          <button type="button" className="secondary-btn" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" className="primary-btn" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

interface WorkspaceModalsProps {
  editor: Editor | null;
}

export const WorkspaceModals: React.FC<WorkspaceModalsProps> = ({ editor }) => {
  const activeModal = useScriptStore((s) => s.activeModal);
  const setActiveModal = useScriptStore((s) => s.setActiveModal);
  const stats = useScriptStore((s) => s.stats);
  const characterStats = useScriptStore((s) => s.characterStats);
  const smartType = useScriptStore((s) => s.smartType);
  const customCharacters = useScriptStore((s) => s.customCharacters);
  const customLocations = useScriptStore((s) => s.customLocations);
  const addCustomCharacter = useScriptStore((s) => s.addCustomCharacter);
  const removeCustomCharacter = useScriptStore((s) => s.removeCustomCharacter);
  const addCustomLocation = useScriptStore((s) => s.addCustomLocation);
  const removeCustomLocation = useScriptStore((s) => s.removeCustomLocation);

  const paperSize = useScriptStore((s) => s.paperSize);
  const setPaperSize = useScriptStore((s) => s.setPaperSize);
  const boldSceneHeadings = useScriptStore((s) => s.boldSceneHeadings);
  const setBoldSceneHeadings = useScriptStore((s) => s.setBoldSceneHeadings);
  const showSceneNumbers = useScriptStore((s) => s.showSceneNumbers);
  const setShowSceneNumbers = useScriptStore((s) => s.setShowSceneNumbers);
  const showRulers = useScriptStore((s) => s.showRulers);
  const setShowRulers = useScriptStore((s) => s.setShowRulers);
  const spellcheck = useScriptStore((s) => s.spellcheck);
  const setSpellcheck = useScriptStore((s) => s.setSpellcheck);
  const activeSelectionText = useScriptStore((s) => s.activeSelectionText);

  const [newChar, setNewChar] = useState('');
  const [newLoc, setNewLoc] = useState('');
  const [thesaurusWord, setThesaurusWord] = useState('');
  const [proofingTick, setProofingTick] = useState(0);

  useEffect(() => {
    if (activeModal === 'thesaurus') {
      const firstWord = activeSelectionText.trim().split(/\s+/)[0] ?? '';
      setThesaurusWord(firstWord);
    }
    if (activeModal === 'proofing') {
      setProofingTick((t) => t + 1);
    }
  }, [activeModal, activeSelectionText]);

  useEffect(() => {
    if (!activeModal || activeModal === 'titlePage') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeModal, setActiveModal]);

  const synonyms = useMemo(() => lookupSynonyms(thesaurusWord), [thesaurusWord]);
  const proofingIssues = useMemo(() => {
    if (activeModal !== 'proofing' || !editor) return [];
    void proofingTick;
    return runScriptProofing(editor.state.doc);
  }, [activeModal, editor, proofingTick]);

  if (!activeModal || activeModal === 'titlePage') return null;

  const totalActionDialogue = stats.actionBlocks + stats.dialogueBlocks;
  const dialoguePct =
    totalActionDialogue > 0 ? Math.round((stats.dialogueBlocks / totalActionDialogue) * 100) : 0;

  const handleReplaceWithSynonym = (syn: string) => {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    if (from !== to) {
      editor.view.dispatch(editor.state.tr.insertText(syn, from, to));
      editor.commands.focus();
      setActiveModal(null);
    } else {
      navigator.clipboard?.writeText(syn).catch(() => {});
      setActiveModal(null);
    }
  };

  const handleFixIssue = (from: number, to: number, replacement: string) => {
    if (!editor) return;
    const tr = editor.state.tr
      .insertText(replacement, from, to)
      .setSelection(TextSelection.create(editor.state.doc, Math.min(from, editor.state.doc.content.size)));
    editor.view.dispatch(tr.scrollIntoView());
    setProofingTick((t) => t + 1);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workspace-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
    >
      <div className="modal-dialog">
        {/* ELEMENTS & PAGE SETUP SETTINGS */}
        {activeModal === 'elementsSettings' && (
          <>
            <div className="modal-header">
              <h2 id="workspace-modal-title" className="modal-title">
                Script Elements &amp; Page Setup
              </h2>
              <button
                type="button"
                className="toolbar-btn"
                onClick={() => setActiveModal(null)}
                aria-label="Close Elements Settings"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="modal-body flex flex-col gap-4 text-[12.5px]">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="settings-paper-size" className="mb-1 block font-semibold">
                    Paper Size
                  </label>
                  <select
                    id="settings-paper-size"
                    className="classic-input"
                    value={paperSize}
                    onChange={(e) => setPaperSize(e.target.value as 'letter' | 'a4')}
                  >
                    <option value="letter">US Letter (8.5 x 11 in, 54 lines/pg)</option>
                    <option value="a4">A4 (210 x 297 mm, 58 lines/pg)</option>
                  </select>
                </div>

                <div className="flex flex-col justify-center gap-2 pt-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={boldSceneHeadings}
                      onChange={(e) => setBoldSceneHeadings(e.target.checked)}
                    />
                    <span>Bold Scene Headings</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showSceneNumbers}
                      onChange={(e) => setShowSceneNumbers(e.target.checked)}
                    />
                    <span>Show Scene Numbers in Margins</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showRulers}
                      onChange={(e) => setShowRulers(e.target.checked)}
                    />
                    <span>Show Horizontal Paper Ruler</span>
                  </label>
                </div>
              </div>

              <div>
                <h3 className="m-0 mb-1.5 text-[12px] font-semibold">
                  Standard Margin Spec (Courier Prime 12pt)
                </h3>
                <table className="w-full border-collapse text-[12px]">
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--divider)' }}>
                      <th className="py-1 text-left">Element</th>
                      <th className="py-1 text-left">Left Indent</th>
                      <th className="py-1 text-left">Right Margin</th>
                      <th className="py-1 text-left">Format</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['Scene Heading', '1.5"', '1.0"', 'UPPERCASE'],
                      ['Action', '1.5"', '1.0"', 'Normal'],
                      ['Character', '3.7"', '1.0"', 'UPPERCASE'],
                      ['Parenthetical', '3.1"', '2.5"', '(wrapped)'],
                      ['Dialogue', '2.5"', '2.0"', 'Normal'],
                      ['Transition', 'Right-aligned', '1.0"', 'UPPERCASE'],
                    ].map(([el, l, r, fmt]) => (
                      <tr key={el} style={{ borderBottom: '1px solid var(--divider)' }}>
                        <td className="py-1 font-semibold">{el}</td>
                        <td className="py-1">{l}</td>
                        <td className="py-1">{r}</td>
                        <td className="py-1" style={{ color: 'var(--text-secondary)' }}>
                          {fmt}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="primary-btn" onClick={() => setActiveModal(null)}>
                Done
              </button>
            </div>
          </>
        )}

        {/* THESAURUS MODAL (Shift+F7) */}
        {activeModal === 'thesaurus' && (
          <>
            <div className="modal-header">
              <h2 id="workspace-modal-title" className="modal-title">
                Offline Screenwriting Thesaurus
              </h2>
              <button
                type="button"
                className="toolbar-btn"
                onClick={() => setActiveModal(null)}
                aria-label="Close Thesaurus"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="modal-body flex flex-col gap-3">
              <div>
                <label htmlFor="thesaurus-input" className="mb-1 block text-[12px] font-semibold">
                  Look up English or Indonesian word
                </label>
                <input
                  id="thesaurus-input"
                  type="text"
                  className="classic-input"
                  placeholder="Try: walk, look, quietly, rain, jalan, lihat, pelan..."
                  value={thesaurusWord}
                  onChange={(e) => setThesaurusWord(e.target.value)}
                  autoFocus
                />
              </div>

              {!thesaurusWord.trim() ? (
                <p className="m-0 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                  Highlight a word in your script before pressing <code>Shift+F7</code>, or type a
                  word above to find screenwriting alternatives.
                </p>
              ) : synonyms.length === 0 ? (
                <p className="m-0 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                  No offline synonyms recorded for &quot;{thesaurusWord}&quot;. DraftDesk stays 100%
                  offline without external API lookups.
                </p>
              ) : (
                <div>
                  <div className="mb-1.5 text-[11.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {activeSelectionText.trim()
                      ? 'Click a synonym to replace selected text in script:'
                      : 'Click a synonym to copy to clipboard:'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {synonyms.map((syn) => (
                      <button
                        key={syn}
                        type="button"
                        className="secondary-btn"
                        style={{ minHeight: 28, padding: '3px 10px' }}
                        onClick={() => handleReplaceWithSynonym(syn)}
                      >
                        {syn}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="primary-btn" onClick={() => setActiveModal(null)}>
                Close
              </button>
            </div>
          </>
        )}

        {/* SPELLING & PROOFING MODAL (F7) */}
        {activeModal === 'proofing' && (
          <>
            <div className="modal-header">
              <h2 id="workspace-modal-title" className="modal-title">
                Spelling &amp; Script Proofing
              </h2>
              <button
                type="button"
                className="toolbar-btn"
                onClick={() => setActiveModal(null)}
                aria-label="Close Proofing"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="modal-body flex flex-col gap-3">
              <label
                className="flex items-center justify-between rounded-[3px] border p-2.5 text-[12.5px] cursor-pointer"
                style={{ backgroundColor: 'var(--chrome-bg)', borderColor: 'var(--divider)' }}
              >
                <span>Enable live OS spellcheck underline in editor</span>
                <input
                  type="checkbox"
                  checked={spellcheck}
                  onChange={(e) => setSpellcheck(e.target.checked)}
                />
              </label>

              <div>
                <h3 className="m-0 mb-1.5 text-[12.5px] font-semibold">
                  Formatting &amp; Typo Check ({proofingIssues.length}{' '}
                  {proofingIssues.length === 1 ? 'item' : 'items'})
                </h3>
                {proofingIssues.length === 0 ? (
                  <p className="m-0 text-[12.5px]" style={{ color: 'var(--positive)' }}>
                    No repeated words, double spaces, unclosed parentheticals, or malformed scene
                    prefixes detected.
                  </p>
                ) : (
                  <ul className="m-0 flex max-h-60 list-none flex-col gap-1.5 overflow-y-auto p-0">
                    {proofingIssues.map((issue) => (
                      <li
                        key={issue.id}
                        className="flex items-center justify-between gap-2 rounded-[3px] border p-2 text-[12px]"
                        style={{ borderColor: 'var(--divider)', backgroundColor: 'var(--elevated-bg)' }}
                      >
                        <div className="min-w-0">
                          <div className="font-semibold">{issue.message}</div>
                          <div className="truncate font-script text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
                            &quot;{issue.excerpt}&quot; -&gt; &quot;{issue.replacement}&quot;
                          </div>
                        </div>
                        <button
                          type="button"
                          className="secondary-btn shrink-0"
                          style={{ minHeight: 26, padding: '2px 10px', fontSize: 11.5 }}
                          onClick={() => handleFixIssue(issue.from, issue.to, issue.replacement)}
                        >
                          Fix
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="primary-btn" onClick={() => setActiveModal(null)}>
                Done
              </button>
            </div>
          </>
        )}

        {/* SCRIPT STATISTICS MODAL */}
        {activeModal === 'stats' && (
          <>
            <div className="modal-header">
              <h2 id="workspace-modal-title" className="modal-title">
                Script Statistics &amp; Reports
              </h2>
              <button
                type="button"
                className="toolbar-btn"
                onClick={() => setActiveModal(null)}
                aria-label="Close Statistics"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="modal-body flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {[
                  ['Estimated Pages', String(stats.pageCount)],
                  ['Est. Runtime', `~${stats.estimatedMinutes} min`],
                  ['Scenes', String(stats.sceneCount)],
                  ['Words', String(stats.wordCount)],
                  ['Characters', String(stats.characterCount)],
                  ['Dialogue Share', `${dialoguePct}%`],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-[3px] border p-2.5"
                    style={{
                      backgroundColor: 'var(--chrome-bg)',
                      borderColor: 'var(--divider)',
                    }}
                  >
                    <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {label}
                    </div>
                    <div className="mt-0.5 text-[16px] font-semibold">{value}</div>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="m-0 mb-2 text-[12.5px] font-semibold">Speaking Characters</h3>
                {characterStats.length === 0 ? (
                  <p className="m-0 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                    No character dialogue blocks recorded in this script yet.
                  </p>
                ) : (
                  <table className="w-full border-collapse text-[12px]">
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--divider)' }}>
                        <th className="py-1.5 text-left font-semibold">Character</th>
                        <th className="py-1.5 text-right font-semibold">Dialogue Cues</th>
                        <th className="py-1.5 text-right font-semibold">Scenes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {characterStats.map((ch) => (
                        <tr key={ch.name} style={{ borderBottom: '1px solid var(--divider)' }}>
                          <td className="py-1.5 font-script font-bold">{ch.name}</td>
                          <td className="py-1.5 text-right tabular-nums">{ch.dialogueCount}</td>
                          <td className="py-1.5 text-right tabular-nums">{ch.sceneCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="primary-btn" onClick={() => setActiveModal(null)}>
                Close
              </button>
            </div>
          </>
        )}

        {/* SMARTTYPE LISTS MODAL */}
        {activeModal === 'smartType' && (
          <>
            <div className="modal-header">
              <h2 id="workspace-modal-title" className="modal-title">
                SmartType Autocomplete Lists
              </h2>
              <button
                type="button"
                className="toolbar-btn"
                onClick={() => setActiveModal(null)}
                aria-label="Close SmartType Lists"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="modal-body grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <h3 className="m-0 mb-1.5 text-[12.5px] font-semibold">
                  Characters ({smartType.characters.length})
                </h3>
                <form
                  className="mb-2 flex gap-1.5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newChar.trim()) return;
                    addCustomCharacter(newChar);
                    setNewChar('');
                  }}
                >
                  <input
                    type="text"
                    className="classic-input flex-1"
                    placeholder="Add character name..."
                    value={newChar}
                    onChange={(e) => setNewChar(e.target.value)}
                  />
                  <button type="submit" className="secondary-btn" aria-label="Add character">
                    <PlusIcon size={13} />
                  </button>
                </form>
                <ul
                  className="m-0 max-h-48 list-none overflow-y-auto rounded-[3px] border p-1.5"
                  style={{ borderColor: 'var(--divider)', backgroundColor: 'var(--chrome-bg)' }}
                >
                  {smartType.characters.length === 0 ? (
                    <li className="p-2 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                      No characters collected yet.
                    </li>
                  ) : (
                    smartType.characters.map((name) => (
                      <li
                        key={name}
                        className="flex items-center justify-between px-1.5 py-1 font-script text-[12px]"
                      >
                        <span>{name}</span>
                        {customCharacters.includes(name) && (
                          <button
                            type="button"
                            className="border-0 bg-transparent p-0.5 cursor-pointer"
                            style={{ color: 'var(--text-secondary)' }}
                            onClick={() => removeCustomCharacter(name)}
                            aria-label={`Remove custom character ${name}`}
                          >
                            <TrashIcon size={12} />
                          </button>
                        )}
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <div>
                <h3 className="m-0 mb-1.5 text-[12.5px] font-semibold">
                  Locations ({smartType.locations.length})
                </h3>
                <form
                  className="mb-2 flex gap-1.5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newLoc.trim()) return;
                    addCustomLocation(newLoc);
                    setNewLoc('');
                  }}
                >
                  <input
                    type="text"
                    className="classic-input flex-1"
                    placeholder="Add location..."
                    value={newLoc}
                    onChange={(e) => setNewLoc(e.target.value)}
                  />
                  <button type="submit" className="secondary-btn" aria-label="Add location">
                    <PlusIcon size={13} />
                  </button>
                </form>
                <ul
                  className="m-0 max-h-48 list-none overflow-y-auto rounded-[3px] border p-1.5"
                  style={{ borderColor: 'var(--divider)', backgroundColor: 'var(--chrome-bg)' }}
                >
                  {smartType.locations.length === 0 ? (
                    <li className="p-2 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                      No locations collected yet.
                    </li>
                  ) : (
                    smartType.locations.map((loc) => (
                      <li
                        key={loc}
                        className="flex items-center justify-between px-1.5 py-1 font-script text-[12px]"
                      >
                        <span>{loc}</span>
                        {customLocations.includes(loc) && (
                          <button
                            type="button"
                            className="border-0 bg-transparent p-0.5 cursor-pointer"
                            style={{ color: 'var(--text-secondary)' }}
                            onClick={() => removeCustomLocation(loc)}
                            aria-label={`Remove custom location ${loc}`}
                          >
                            <TrashIcon size={12} />
                          </button>
                        )}
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="primary-btn" onClick={() => setActiveModal(null)}>
                Done
              </button>
            </div>
          </>
        )}

        {/* KEYBOARD SHORTCUTS & GUIDE MODAL */}
        {activeModal === 'shortcuts' && (
          <>
            <div className="modal-header">
              <h2 id="workspace-modal-title" className="modal-title">
                Keyboard Shortcuts &amp; Writing Flow
              </h2>
              <button
                type="button"
                className="toolbar-btn"
                onClick={() => setActiveModal(null)}
                aria-label="Close Shortcuts"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="modal-body flex flex-col gap-3 text-[12.5px]">
              <table className="w-full border-collapse">
                <tbody>
                  {[
                    ['Enter', 'Advance to next screenplay element (Scene -> Action, Character -> Dialogue, empty Dialogue -> Action)'],
                    ['Tab / Shift+Tab', 'Switch element in place (Action -> Character -> Parenthetical -> Dialogue, Scene -> Transition)'],
                    ['Ctrl+1 .. Ctrl+7', 'Scene Heading, Action, Character, Parenthetical, Dialogue, Transition, General/Centered'],
                    ['Ctrl+D', 'Toggle Dual Dialogue on current Character + Dialogue group'],
                    ['Ctrl+B / I / U / Shift+X', 'Bold, Italic, Underline, Strikethrough (works in Script or Rich Scene Notes)'],
                    ['Shift+F3', 'Cycle selection case (UPPERCASE / lowercase / Title Case)'],
                    ['F7 / Shift+F7', 'Spelling & Proofing Check / Offline Thesaurus'],
                    ['Ctrl+Shift+N', 'Open and focus Rich-Text Scene Notes'],
                    ['Ctrl+Shift+7 / 8', 'Numbered List / Bullet List inside Rich-Text Scene Notes'],
                    ['Ctrl+Shift+L/E/R/J', 'Align Left / Center / Right / Justify inside Scene Notes'],
                    ['Ctrl+N / O / S / P', 'New, Open, Save (.fountain + .meta.json), Print PDF'],
                    ['Ctrl+F / Ctrl+H', 'Find / Find and Replace'],
                    ['Ctrl+\\ / Ctrl+Shift+\\', 'Toggle Left Navigator / Toggle Right Inspector'],
                  ].map(([keys, desc]) => (
                    <tr key={keys} style={{ borderBottom: '1px solid var(--divider)' }}>
                      <td className="py-1.5 pr-3 font-semibold whitespace-nowrap">{keys}</td>
                      <td className="py-1.5" style={{ color: 'var(--text-secondary)' }}>
                        {desc}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="modal-footer">
              <button type="button" className="primary-btn" onClick={() => setActiveModal(null)}>
                Close
              </button>
            </div>
          </>
        )}

        {/* ABOUT MODAL */}
        {activeModal === 'about' && (
          <>
            <div className="modal-header">
              <h2 id="workspace-modal-title" className="modal-title">
                About DraftDesk
              </h2>
              <button
                type="button"
                className="toolbar-btn"
                onClick={() => setActiveModal(null)}
                aria-label="Close About"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="modal-body flex flex-col gap-3 text-[13px]">
              <div className="flex items-center gap-3">
                <BrandMarkIcon size={32} />
                <div>
                  <div className="text-[15px] font-semibold">DraftDesk v1.1.1</div>
                  <div className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                    Classic offline-first screenwriting &amp; shot planning desktop app
                  </div>
                </div>
              </div>
              <p className="m-0 text-[12.5px]" style={{ color: 'var(--text-secondary)' }}>
                Built with Tauri v2, React, TipTap, Courier Prime (12pt), open plain-text Fountain
                (<code>.fountain</code>), sidecar metadata (<code>.meta.json</code>) for Rich-Text
                Scene Notes &amp; Shot Lists, plus Final Draft (<code>.fdx</code>), CSV, and print
                PDF output.
              </p>
            </div>
            <div className="modal-footer">
              <button type="button" className="primary-btn" onClick={() => setActiveModal(null)}>
                Close
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
