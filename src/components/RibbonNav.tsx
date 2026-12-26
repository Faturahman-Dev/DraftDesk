import React, { useEffect, useRef, useState } from 'react';
import type { Editor } from '@tiptap/react';
import { useScriptStore } from '../store/useScriptStore';
import {
  SCREENPLAY_ELEMENTS,
  type RecentFileEntry,
  type RibbonTabKey,
  type ScreenplayElementType,
} from '../types/screenplay';
import {
  BeatBoardIcon,
  BrandMarkIcon,
  CameraShotIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CopyIcon,
  CutIcon,
  GearSettingsIcon,
  HighlightIcon,
  ImageInsertIcon,
  IndexCardsIcon,
  NewDocIcon,
  NoteInsertIcon,
  OpenFolderIcon,
  OutlineIcon,
  PageViewIcon,
  PasteIcon,
  PlusIcon,
  PrintPdfIcon,
  RedoIcon,
  SaveDiskIcon,
  SearchIcon,
  SidebarLeftIcon,
  SidebarRightIcon,
  SpellingIcon,
  SplitHorizontalIcon,
  SplitUnsplitIcon,
  SplitVerticalIcon,
  SwapPanesIcon,
  TableViewIcon,
  ThemeDarkIcon,
  ThemeLightIcon,
  ThesaurusIcon,
  TitlePageIcon,
  UndoIcon,
} from './Icons';

interface RibbonNavProps {
  editor: Editor | null;
  onNewScript: () => void;
  onOpenScript: () => void;
  onOpenRecent: (entry: RecentFileEntry) => void;
  onSaveScript: () => void;
  onSaveScriptAs: () => void;
  onExportFdx: () => void;
  onExportFountain: () => void;
  onExportShotListCsv: () => void;
  onPrintScriptPdf: () => void;
  onPrintShotListPdf: () => void;
  onLoadSample: () => void;
  onInsertScene: () => void;
  onInsertImageToNote: () => void;
  onQuickAddShot: () => void;
  onJumpToPos: (pos: number) => void;
}

const RIBBON_TABS: Array<{ key: RibbonTabKey; label: string }> = [
  { key: 'home', label: 'Home' },
  { key: 'file', label: 'File' },
  { key: 'edit', label: 'Edit' },
  { key: 'view', label: 'View' },
  { key: 'format', label: 'Format' },
  { key: 'insert', label: 'Insert' },
  { key: 'document', label: 'Document' },
  { key: 'tools', label: 'Tools' },
  { key: 'production', label: 'Production' },
  { key: 'help', label: 'Help' },
];

const HIGHLIGHT_COLORS = [
  { label: 'Yellow', value: '#fef08a' },
  { label: 'Green', value: '#bbf7d0' },
  { label: 'Blue', value: '#bfdbfe' },
  { label: 'Pink', value: '#fbcfe8' },
];

const TEXT_COLORS = [
  { label: 'Slate Cobalt', value: '#1d4e89' },
  { label: 'Crimson', value: '#991b1b' },
  { label: 'Forest', value: '#166534' },
  { label: 'Amber', value: '#92400e' },
  { label: 'Charcoal', value: '#374151' },
];

export const RibbonNav: React.FC<RibbonNavProps> = ({
  editor,
  onNewScript,
  onOpenScript,
  onOpenRecent,
  onSaveScript,
  onSaveScriptAs,
  onExportFdx,
  onExportFountain,
  onExportShotListCsv,
  onPrintScriptPdf,
  onPrintShotListPdf,
  onLoadSample,
  onInsertScene,
  onInsertImageToNote,
  onQuickAddShot,
  onJumpToPos,
}) => {
  const activeTab = useScriptStore((s) => s.activeRibbonTab);
  const setActiveTab = useScriptStore((s) => s.setActiveRibbonTab);
  const ribbonCollapsed = useScriptStore((s) => s.ribbonCollapsed);
  const toggleRibbonCollapsed = useScriptStore((s) => s.toggleRibbonCollapsed);

  const fileName = useScriptStore((s) => s.fileName);
  const saveStatus = useScriptStore((s) => s.saveStatus);
  const recentFiles = useScriptStore((s) => s.recentFiles);
  const clearRecentFiles = useScriptStore((s) => s.clearRecentFiles);
  const scenes = useScriptStore((s) => s.scenes);
  const activeElement = useScriptStore((s) => s.activeElement);
  const canUndo = useScriptStore((s) => s.canUndo);
  const canRedo = useScriptStore((s) => s.canRedo);

  const viewMode = useScriptStore((s) => s.viewMode);
  const setViewMode = useScriptStore((s) => s.setViewMode);
  const splitMode = useScriptStore((s) => s.splitMode);
  const setSplitMode = useScriptStore((s) => s.setSplitMode);
  const setSplitSecondaryMode = useScriptStore((s) => s.setSplitSecondaryMode);
  const swapSplitPanes = useScriptStore((s) => s.swapSplitPanes);
  const showOutlineBar = useScriptStore((s) => s.showOutlineBar);
  const setShowOutlineBar = useScriptStore((s) => s.setShowOutlineBar);
  const showNavigator = useScriptStore((s) => s.showNavigator);
  const toggleNavigator = useScriptStore((s) => s.toggleNavigator);
  const showNotes = useScriptStore((s) => s.showNotes);
  const toggleNotes = useScriptStore((s) => s.toggleNotes);
  const setShowNotes = useScriptStore((s) => s.setShowNotes);
  const setRightPanelTab = useScriptStore((s) => s.setRightPanelTab);
  const requestFocusSceneNote = useScriptStore((s) => s.requestFocusSceneNote);
  const showRulers = useScriptStore((s) => s.showRulers);
  const setShowRulers = useScriptStore((s) => s.setShowRulers);
  const showSceneNumbers = useScriptStore((s) => s.showSceneNumbers);
  const setShowSceneNumbers = useScriptStore((s) => s.setShowSceneNumbers);
  const boldSceneHeadings = useScriptStore((s) => s.boldSceneHeadings);
  const setBoldSceneHeadings = useScriptStore((s) => s.setBoldSceneHeadings);
  const revisionMode = useScriptStore((s) => s.revisionMode);
  const setRevisionMode = useScriptStore((s) => s.setRevisionMode);
  const spellcheck = useScriptStore((s) => s.spellcheck);
  const setSpellcheck = useScriptStore((s) => s.setSpellcheck);
  const smartTypeEnabled = useScriptStore((s) => s.smartTypeEnabled);
  const setSmartTypeEnabled = useScriptStore((s) => s.setSmartTypeEnabled);
  const autoFormatEnabled = useScriptStore((s) => s.autoFormatEnabled);
  const setAutoFormatEnabled = useScriptStore((s) => s.setAutoFormatEnabled);
  const theme = useScriptStore((s) => s.theme);
  const setTheme = useScriptStore((s) => s.setTheme);
  const toggleTheme = useScriptStore((s) => s.toggleTheme);
  const nightPaper = useScriptStore((s) => s.nightPaper);
  const setNightPaper = useScriptStore((s) => s.setNightPaper);
  const paperSize = useScriptStore((s) => s.paperSize);
  const setPaperSize = useScriptStore((s) => s.setPaperSize);
  const zoom = useScriptStore((s) => s.zoom);
  const setZoom = useScriptStore((s) => s.setZoom);
  const openFindBar = useScriptStore((s) => s.openFindBar);
  const setActiveModal = useScriptStore((s) => s.setActiveModal);

  const [openPopover, setOpenPopover] = useState<'highlight' | 'textColor' | 'recent' | 'goto' | null>(null);
  const [popoverCoords, setPopoverCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const shellRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!openPopover) return;
    const onDown = (e: MouseEvent) => {
      if (shellRef.current && !shellRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPopover(null);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [openPopover]);

  const togglePopoverAt = (
    name: 'highlight' | 'textColor' | 'recent' | 'goto',
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (openPopover === name) {
      setOpenPopover(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setPopoverCoords({
      top: rect.bottom + 4,
      left: Math.min(window.innerWidth - 220, Math.max(8, rect.left)),
    });
    setOpenPopover(name);
  };

  const applyElement = (next: ScreenplayElementType) => {
    if (!editor) return;
    if (viewMode !== 'page' && viewMode !== 'draft') {
      setViewMode('page');
    }
    editor.chain().focus().setScreenplayElement(next).run();
  };

  const isDualActive = (() => {
    if (!editor) return false;
    const { $from } = editor.state.selection;
    if ($from.depth < 1) return false;
    return Boolean($from.node(1).attrs?.dualDialogue);
  })();

  const handleCopy = () => {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    if (from === to) return;
    const text = editor.state.doc.textBetween(from, to, '\n');
    navigator.clipboard?.writeText(text).catch(() => {});
  };

  const handleCut = () => {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    if (from === to) return;
    const text = editor.state.doc.textBetween(from, to, '\n');
    navigator.clipboard?.writeText(text).catch(() => {});
    editor.chain().focus().deleteSelection().run();
  };

  const handlePastePlain = async () => {
    if (!editor) return;
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        // Strip rich HTML by inserting plain text directly into ProseMirror
        const { from, to } = editor.state.selection;
        editor.view.dispatch(editor.state.tr.insertText(text, from, to));
        editor.commands.focus();
      }
    } catch {
      editor.commands.focus();
    }
  };

  const insertCharExtension = (ext: string) => {
    if (!editor) return;
    if (viewMode !== 'page' && viewMode !== 'draft') setViewMode('page');
    editor.chain().focus().insertContent(` ${ext}`).run();
  };

  return (
    <header ref={shellRef} className="ribbon-shell" aria-label="Application Ribbon">
      {/* Row 1: Brand + Ribbon Tabs + Quick Access Right */}
      <div className="ribbon-tab-row">
        <div className="flex min-w-0 flex-1 items-center gap-1">
          <div className="menubar-brand" title="DraftDesk Classic Screenwriting Workbench">
            <BrandMarkIcon size={16} />
            <span>DraftDesk</span>
          </div>

          <div className="ribbon-tabs-scroll" role="tablist" aria-label="Ribbon Tabs">
            {RIBBON_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={activeTab === t.key}
                className={`ribbon-tab ${activeTab === t.key ? 'ribbon-tab-active' : ''}`}
                onClick={() => {
                  setActiveTab(t.key);
                  if (ribbonCollapsed) toggleRibbonCollapsed();
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ribbon-quick-right">
          <button
            type="button"
            className="ribbon-btn-sm"
            disabled={!canUndo}
            onClick={() => editor?.chain().focus().undo().run()}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
          >
            <UndoIcon size={13} />
          </button>
          <button
            type="button"
            className="ribbon-btn-sm"
            disabled={!canRedo}
            onClick={() => editor?.chain().focus().redo().run()}
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
          >
            <RedoIcon size={13} />
          </button>
          <button
            type="button"
            className="ribbon-btn-sm"
            onClick={onSaveScript}
            title="Save Script (Ctrl+S)"
            aria-label="Save Script"
          >
            <SaveDiskIcon size={13} />
          </button>
          <span className="menubar-doc-title" title={fileName}>
            {fileName}
            {saveStatus === 'unsaved' ? ' *' : ''}
          </span>
          <button
            type="button"
            className="ribbon-btn-sm"
            onClick={toggleTheme}
            title={theme === 'light' ? 'Switch to Classic Dark' : 'Switch to Classic Light'}
            aria-label="Toggle Light or Dark Theme"
          >
            {theme === 'light' ? <ThemeDarkIcon size={13} /> : <ThemeLightIcon size={13} />}
          </button>
          <button
            type="button"
            className="ribbon-btn-sm"
            onClick={toggleRibbonCollapsed}
            title={ribbonCollapsed ? 'Expand Ribbon' : 'Collapse Ribbon for Focus Mode'}
            aria-label={ribbonCollapsed ? 'Expand Ribbon' : 'Collapse Ribbon'}
            aria-expanded={!ribbonCollapsed}
          >
            {ribbonCollapsed ? <ChevronDownIcon size={13} /> : <ChevronUpIcon size={13} />}
          </button>
        </div>
      </div>

      {/* Row 2: Active Tab Ribbon Groups */}
      {!ribbonCollapsed && (
        <div className="ribbon-body" role="tabpanel" aria-label={`${activeTab} ribbon tools`}>
          {/* ===================== HOME TAB ===================== */}
          {activeTab === 'home' && (
            <>
              {/* 1. Proofing */}
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button
                    type="button"
                    className={`ribbon-btn-tall ${spellcheck ? 'ribbon-btn-active' : ''}`}
                    onClick={() => setActiveModal('proofing')}
                    title="Spelling & Script Proofing Check (F7)"
                  >
                    <SpellingIcon size={16} />
                    <span>Spelling</span>
                  </button>
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    onClick={() => setActiveModal('thesaurus')}
                    title="Thesaurus Lookup for Selected Word (Shift+F7)"
                  >
                    <ThesaurusIcon size={16} />
                    <span>Thesaurus</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Proofing</div>
              </div>

              {/* 2. Clipboard */}
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    onClick={() => void handlePastePlain()}
                    title="Paste Plain Text (Ctrl+V)"
                  >
                    <PasteIcon size={16} />
                    <span>Paste</span>
                  </button>
                  <div className="ribbon-col">
                    <button
                      type="button"
                      className="ribbon-btn-sm"
                      onClick={handleCut}
                      title="Cut Selection (Ctrl+X)"
                    >
                      <CutIcon size={13} />
                      <span>Cut</span>
                    </button>
                    <button
                      type="button"
                      className="ribbon-btn-sm"
                      onClick={handleCopy}
                      title="Copy Selection (Ctrl+C)"
                    >
                      <CopyIcon size={13} />
                      <span>Copy</span>
                    </button>
                  </div>
                </div>
                <div className="ribbon-group-label">Clipboard</div>
              </div>

              {/* 3. Font */}
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <div className="ribbon-col">
                    <div className="ribbon-row">
                      <button
                        type="button"
                        className={`ribbon-btn-sm ${editor?.isActive('bold') ? 'ribbon-btn-active' : ''}`}
                        onClick={() => editor?.chain().focus().toggleBold().run()}
                        title="Bold (Ctrl+B)"
                        aria-label="Bold"
                      >
                        <strong>B</strong>
                      </button>
                      <button
                        type="button"
                        className={`ribbon-btn-sm ${editor?.isActive('italic') ? 'ribbon-btn-active' : ''}`}
                        onClick={() => editor?.chain().focus().toggleItalic().run()}
                        title="Italic (Ctrl+I)"
                        aria-label="Italic"
                      >
                        <em>I</em>
                      </button>
                      <button
                        type="button"
                        className={`ribbon-btn-sm ${editor?.isActive('underline') ? 'ribbon-btn-active' : ''}`}
                        onClick={() => editor?.chain().focus().toggleUnderline().run()}
                        title="Underline (Ctrl+U)"
                        aria-label="Underline"
                      >
                        <u>U</u>
                      </button>
                      <button
                        type="button"
                        className={`ribbon-btn-sm ${editor?.isActive('strike') ? 'ribbon-btn-active' : ''}`}
                        onClick={() => editor?.chain().focus().toggleStrike().run()}
                        title="Strikethrough (Ctrl+Shift+X)"
                        aria-label="Strikethrough"
                      >
                        <s>S</s>
                      </button>
                    </div>
                    <div className="ribbon-row">
                      <button
                        type="button"
                        className="ribbon-btn-sm"
                        onClick={() => editor?.chain().focus().cycleSelectionCase().run()}
                        title="Change Case: UPPER / lower / Title (Shift+F3)"
                        aria-label="Change Case"
                      >
                        AA
                      </button>
                      <button
                        type="button"
                        className={`ribbon-btn-sm ${editor?.isActive('highlight') ? 'ribbon-btn-active' : ''}`}
                        onClick={(e) => togglePopoverAt('highlight', e)}
                        title="Highlight Color"
                        aria-label="Highlight Color"
                      >
                        <HighlightIcon size={13} />
                        <ChevronDownIcon size={10} />
                      </button>
                      <button
                        type="button"
                        className="ribbon-btn-sm"
                        onClick={(e) => togglePopoverAt('textColor', e)}
                        title="Text Color"
                        aria-label="Text Color"
                      >
                        <span style={{ fontWeight: 700, borderBottom: '2px solid var(--accent)' }}>T</span>
                        <ChevronDownIcon size={10} />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="ribbon-group-label">Font</div>
              </div>

              {/* 4. Insert */}
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    onClick={onInsertImageToNote}
                    title="Insert Reference Image into Active Scene Notes"
                  >
                    <ImageInsertIcon size={16} />
                    <span>Image</span>
                  </button>
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    onClick={requestFocusSceneNote}
                    title="Open & Focus Scene Note (Ctrl+Shift+N)"
                  >
                    <NoteInsertIcon size={16} />
                    <span>ScriptNote</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Insert</div>
              </div>

              {/* 5. Script Elements */}
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    onClick={() => setActiveModal('elementsSettings')}
                    title="Elements & Page Setup Settings"
                  >
                    <GearSettingsIcon size={15} />
                    <span>Settings</span>
                  </button>
                  <div className="ribbon-col" style={{ minWidth: 148 }}>
                    <label htmlFor="ribbon-element-select" className="sr-only">
                      Screenplay element type
                    </label>
                    <select
                      id="ribbon-element-select"
                      className="toolbar-select"
                      style={{ minHeight: 24, fontSize: 11.5, padding: '1px 22px 1px 6px' }}
                      value={activeElement}
                      onChange={(e) => applyElement(e.target.value as ScreenplayElementType)}
                      title="Change screenplay block element (Ctrl+1..Ctrl+7)"
                    >
                      {SCREENPLAY_ELEMENTS.map((el) => (
                        <option key={el.type} value={el.type}>
                          {el.label} ({el.shortcut})
                        </option>
                      ))}
                    </select>
                    <label
                      className="inline-flex items-center gap-1.5 px-1 text-[11px] cursor-pointer"
                      title="Toggle Dual Dialogue on current Character/Dialogue block (Ctrl+D)"
                    >
                      <input
                        type="checkbox"
                        checked={isDualActive}
                        onChange={() => editor?.chain().focus().toggleDualDialogue().run()}
                      />
                      <span>Dual Dialogue</span>
                    </label>
                  </div>
                </div>
                <div className="ribbon-group-label">Script Elements</div>
              </div>

              {/* 6. Title Page */}
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    onClick={() => setActiveModal('titlePage')}
                    title="Open Title Page Metadata Editor"
                  >
                    <TitlePageIcon size={16} />
                    <span>Open</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Title Page</div>
              </div>

              {/* 7. Views */}
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <div className="ribbon-col">
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${viewMode === 'page' || viewMode === 'draft' ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setViewMode(viewMode === 'page' ? 'draft' : 'page')}
                      title="Script View (click again to switch Page / Draft View)"
                    >
                      <PageViewIcon size={13} />
                      <span>{viewMode === 'draft' ? 'Draft' : 'Script'}</span>
                    </button>
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${viewMode === 'cards' ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setViewMode('cards')}
                      title="Index Cards View"
                    >
                      <IndexCardsIcon size={13} />
                      <span>Cards</span>
                    </button>
                  </div>
                  <div className="ribbon-col">
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${viewMode === 'sceneView' ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setViewMode('sceneView')}
                      title="Scene View Table"
                    >
                      <TableViewIcon size={13} />
                      <span>Scene View</span>
                    </button>
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${viewMode === 'beatBoard' ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setViewMode('beatBoard')}
                      title="Beat Board Story Columns"
                    >
                      <BeatBoardIcon size={13} />
                      <span>Beat Board</span>
                    </button>
                  </div>
                  <div className="ribbon-col">
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${showOutlineBar ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setShowOutlineBar(!showOutlineBar)}
                      title="Show / Hide Outline Bar"
                    >
                      <OutlineIcon size={13} />
                      <span>Outline</span>
                    </button>
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${showNavigator ? 'ribbon-btn-active' : ''}`}
                      onClick={toggleNavigator}
                      title="Show / Hide Left Navigator (Ctrl+\)"
                    >
                      <SidebarLeftIcon size={13} />
                      <span>Navigator</span>
                    </button>
                  </div>
                </div>
                <div className="ribbon-group-label">Views</div>
              </div>

              {/* 8. Split */}
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button
                    type="button"
                    className={`ribbon-btn-tall ${splitMode === 'none' ? 'ribbon-btn-active' : ''}`}
                    onClick={() => setSplitMode('none')}
                    title="Unsplit to Single View"
                  >
                    <SplitUnsplitIcon size={15} />
                    <span>Unsplit</span>
                  </button>
                  <div className="ribbon-col">
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${splitMode === 'vertical' ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setSplitMode('vertical')}
                      title="Split Vertically (Left / Right)"
                    >
                      <SplitVerticalIcon size={13} />
                      <span>Vertically</span>
                    </button>
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${splitMode === 'horizontal' ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setSplitMode('horizontal')}
                      title="Split Horizontally (Top / Bottom)"
                    >
                      <SplitHorizontalIcon size={13} />
                      <span>Horizontally</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    disabled={splitMode === 'none'}
                    onClick={swapSplitPanes}
                    title="Swap Split Panes"
                  >
                    <SwapPanesIcon size={15} />
                    <span>Swap</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Split</div>
              </div>
            </>
          )}

          {/* ===================== FILE TAB ===================== */}
          {activeTab === 'file' && (
            <>
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button type="button" className="ribbon-btn-tall" onClick={onNewScript} title="New Script (Ctrl+N)">
                    <NewDocIcon size={16} />
                    <span>New</span>
                  </button>
                  <button type="button" className="ribbon-btn-tall" onClick={onOpenScript} title="Open .fountain (Ctrl+O)">
                    <OpenFolderIcon size={16} />
                    <span>Open</span>
                  </button>
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    onClick={(e) => togglePopoverAt('recent', e)}
                    title="Open Recent Files"
                  >
                    <OpenFolderIcon size={16} />
                    <span>Recent ({recentFiles.length})</span>
                  </button>
                  <button type="button" className="ribbon-btn-tall" onClick={onLoadSample} title="Load Sample Screenplay & Shot List">
                    <PageViewIcon size={16} />
                    <span>Sample</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Document</div>
              </div>

              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button type="button" className="ribbon-btn-tall" onClick={onSaveScript} title="Save Script + Sidecar .meta.json (Ctrl+S)">
                    <SaveDiskIcon size={16} />
                    <span>Save</span>
                  </button>
                  <button type="button" className="ribbon-btn-tall" onClick={onSaveScriptAs} title="Save As (Ctrl+Shift+S)">
                    <SaveDiskIcon size={16} />
                    <span>Save As</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Save</div>
              </div>

              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button type="button" className="ribbon-btn-tall" onClick={onPrintScriptPdf} title="Print / Save Script as PDF (Ctrl+P)">
                    <PrintPdfIcon size={16} />
                    <span>Print PDF</span>
                  </button>
                  <div className="ribbon-col">
                    <button type="button" className="ribbon-btn-sm" onClick={onExportFountain}>
                      <span>Export .fountain</span>
                    </button>
                    <button type="button" className="ribbon-btn-sm" onClick={onExportFdx}>
                      <span>Export .fdx</span>
                    </button>
                  </div>
                  <div className="ribbon-col">
                    <button type="button" className="ribbon-btn-sm" onClick={onExportShotListCsv}>
                      <span>Shot List CSV</span>
                    </button>
                    <button type="button" className="ribbon-btn-sm" onClick={onPrintShotListPdf}>
                      <span>Shot List PDF</span>
                    </button>
                  </div>
                </div>
                <div className="ribbon-group-label">Export &amp; Print</div>
              </div>
            </>
          )}

          {/* ===================== EDIT TAB ===================== */}
          {activeTab === 'edit' && (
            <>
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    disabled={!canUndo}
                    onClick={() => editor?.chain().focus().undo().run()}
                  >
                    <UndoIcon size={16} />
                    <span>Undo</span>
                  </button>
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    disabled={!canRedo}
                    onClick={() => editor?.chain().focus().redo().run()}
                  >
                    <RedoIcon size={16} />
                    <span>Redo</span>
                  </button>
                </div>
                <div className="ribbon-group-label">History</div>
              </div>

              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button type="button" className="ribbon-btn-tall" onClick={() => void handlePastePlain()}>
                    <PasteIcon size={16} />
                    <span>Paste</span>
                  </button>
                  <div className="ribbon-col">
                    <button type="button" className="ribbon-btn-sm" onClick={handleCut}>
                      <CutIcon size={13} />
                      <span>Cut</span>
                    </button>
                    <button type="button" className="ribbon-btn-sm" onClick={handleCopy}>
                      <CopyIcon size={13} />
                      <span>Copy</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    onClick={() => editor?.chain().focus().selectAll().run()}
                  >
                    <PageViewIcon size={15} />
                    <span>Select All</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Clipboard</div>
              </div>

              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button type="button" className="ribbon-btn-tall" onClick={() => openFindBar(false)}>
                    <SearchIcon size={15} />
                    <span>Find</span>
                  </button>
                  <button type="button" className="ribbon-btn-tall" onClick={() => openFindBar(true)}>
                    <SearchIcon size={15} />
                    <span>Replace</span>
                  </button>
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    onClick={(e) => togglePopoverAt('goto', e)}
                  >
                    <OutlineIcon size={15} />
                    <span>Go To Scene</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Find &amp; Navigate</div>
              </div>
            </>
          )}

          {/* ===================== VIEW TAB ===================== */}
          {activeTab === 'view' && (
            <>
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button
                    type="button"
                    className={`ribbon-btn-tall ${viewMode === 'page' ? 'ribbon-btn-active' : ''}`}
                    onClick={() => setViewMode('page')}
                  >
                    <PageViewIcon size={15} />
                    <span>Page View</span>
                  </button>
                  <button
                    type="button"
                    className={`ribbon-btn-tall ${viewMode === 'draft' ? 'ribbon-btn-active' : ''}`}
                    onClick={() => setViewMode('draft')}
                  >
                    <PageViewIcon size={15} />
                    <span>Draft View</span>
                  </button>
                  <button
                    type="button"
                    className={`ribbon-btn-tall ${viewMode === 'sceneView' ? 'ribbon-btn-active' : ''}`}
                    onClick={() => setViewMode('sceneView')}
                  >
                    <TableViewIcon size={15} />
                    <span>Scene View</span>
                  </button>
                  <button
                    type="button"
                    className={`ribbon-btn-tall ${viewMode === 'cards' ? 'ribbon-btn-active' : ''}`}
                    onClick={() => setViewMode('cards')}
                  >
                    <IndexCardsIcon size={15} />
                    <span>Index Cards</span>
                  </button>
                  <button
                    type="button"
                    className={`ribbon-btn-tall ${viewMode === 'beatBoard' ? 'ribbon-btn-active' : ''}`}
                    onClick={() => setViewMode('beatBoard')}
                  >
                    <BeatBoardIcon size={15} />
                    <span>Beat Board</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Modes</div>
              </div>

              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <div className="ribbon-col">
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${theme === 'light' ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setTheme('light')}
                    >
                      <ThemeLightIcon size={13} />
                      <span>Classic Light</span>
                    </button>
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${theme === 'dark' ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setTheme('dark')}
                    >
                      <ThemeDarkIcon size={13} />
                      <span>Classic Dark</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    className={`ribbon-btn-tall ${nightPaper && theme === 'dark' ? 'ribbon-btn-active' : ''}`}
                    disabled={theme !== 'dark'}
                    onClick={() => setNightPaper(!nightPaper)}
                    title="Dark paper surface (available in Classic Dark)"
                  >
                    <ThemeDarkIcon size={15} />
                    <span>Night Paper</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Appearance</div>
              </div>

              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button type="button" className="ribbon-btn-sm" onClick={() => setZoom(zoom - 0.1)}>
                    -
                  </button>
                  <button type="button" className="ribbon-btn-sm" onClick={() => setZoom(1)}>
                    {Math.round(zoom * 100)}%
                  </button>
                  <button type="button" className="ribbon-btn-sm" onClick={() => setZoom(zoom + 0.1)}>
                    +
                  </button>
                </div>
                <div className="ribbon-group-label">Zoom (50%-200%)</div>
              </div>

              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <div className="ribbon-col">
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${showNavigator ? 'ribbon-btn-active' : ''}`}
                      onClick={toggleNavigator}
                    >
                      <SidebarLeftIcon size={13} />
                      <span>Navigator</span>
                    </button>
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${showNotes ? 'ribbon-btn-active' : ''}`}
                      onClick={toggleNotes}
                    >
                      <SidebarRightIcon size={13} />
                      <span>Right Panel</span>
                    </button>
                  </div>
                  <div className="ribbon-col">
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${showRulers ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setShowRulers(!showRulers)}
                    >
                      <span>{showRulers ? '[x] ' : ''}Rulers</span>
                    </button>
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${showOutlineBar ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setShowOutlineBar(!showOutlineBar)}
                    >
                      <span>{showOutlineBar ? '[x] ' : ''}Outline</span>
                    </button>
                  </div>
                </div>
                <div className="ribbon-group-label">Panels &amp; Guides</div>
              </div>
            </>
          )}

          {/* ===================== FORMAT TAB ===================== */}
          {activeTab === 'format' && (
            <>
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <div className="ribbon-row" style={{ flexWrap: 'wrap', maxWidth: 420 }}>
                    {SCREENPLAY_ELEMENTS.map((el) => (
                      <button
                        key={el.type}
                        type="button"
                        className={`ribbon-btn-sm ${activeElement === el.type ? 'ribbon-btn-active' : ''}`}
                        onClick={() => applyElement(el.type)}
                        title={`${el.label} (${el.shortcut})`}
                      >
                        {el.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="ribbon-group-label">Screenplay Elements</div>
              </div>

              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button
                    type="button"
                    className={`ribbon-btn-tall ${isDualActive ? 'ribbon-btn-active' : ''}`}
                    onClick={() => editor?.chain().focus().toggleDualDialogue().run()}
                    title="Toggle Dual Dialogue (Ctrl+D)"
                  >
                    <SplitVerticalIcon size={15} />
                    <span>Dual Dlg</span>
                  </button>
                  <button
                    type="button"
                    className={`ribbon-btn-tall ${boldSceneHeadings ? 'ribbon-btn-active' : ''}`}
                    onClick={() => setBoldSceneHeadings(!boldSceneHeadings)}
                  >
                    <strong>SH</strong>
                    <span>Bold Scene</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Dialogue &amp; Headings</div>
              </div>

              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <div className="ribbon-col">
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${paperSize === 'letter' ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setPaperSize('letter')}
                    >
                      US Letter (8.5x11)
                    </button>
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${paperSize === 'a4' ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setPaperSize('a4')}
                    >
                      A4 (210x297mm)
                    </button>
                  </div>
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    onClick={() => setActiveModal('elementsSettings')}
                  >
                    <GearSettingsIcon size={15} />
                    <span>Page Setup</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Page Setup</div>
              </div>
            </>
          )}

          {/* ===================== INSERT TAB ===================== */}
          {activeTab === 'insert' && (
            <>
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button type="button" className="ribbon-btn-tall" onClick={onInsertScene}>
                    <PlusIcon size={15} />
                    <span>New Scene</span>
                  </button>
                  <button type="button" className="ribbon-btn-tall" onClick={requestFocusSceneNote}>
                    <NoteInsertIcon size={15} />
                    <span>ScriptNote</span>
                  </button>
                  <button type="button" className="ribbon-btn-tall" onClick={onInsertImageToNote}>
                    <ImageInsertIcon size={15} />
                    <span>Ref Image</span>
                  </button>
                  <button type="button" className="ribbon-btn-tall" onClick={onQuickAddShot}>
                    <CameraShotIcon size={15} />
                    <span>Add Shot</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Scene &amp; Media</div>
              </div>

              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <div className="ribbon-row">
                    {['(V.O.)', '(O.S.)', "(CONT'D)"].map((ext) => (
                      <button
                        key={ext}
                        type="button"
                        className="ribbon-btn-sm"
                        onClick={() => insertCharExtension(ext)}
                      >
                        {ext}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="ribbon-group-label">Character Extensions</div>
              </div>

              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    onClick={() => setActiveModal('titlePage')}
                  >
                    <TitlePageIcon size={15} />
                    <span>Title Page</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Front Matter</div>
              </div>
            </>
          )}

          {/* ===================== DOCUMENT TAB ===================== */}
          {activeTab === 'document' && (
            <>
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button type="button" className="ribbon-btn-tall" onClick={() => setActiveModal('titlePage')}>
                    <TitlePageIcon size={15} />
                    <span>Title Page</span>
                  </button>
                  <button type="button" className="ribbon-btn-tall" onClick={() => setActiveModal('smartType')}>
                    <OutlineIcon size={15} />
                    <span>SmartType</span>
                  </button>
                  <button type="button" className="ribbon-btn-tall" onClick={() => setActiveModal('stats')}>
                    <TableViewIcon size={15} />
                    <span>Script Stats</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Metadata &amp; Lists</div>
              </div>

              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button
                    type="button"
                    className={`ribbon-btn-tall ${showSceneNumbers ? 'ribbon-btn-active' : ''}`}
                    onClick={() => setShowSceneNumbers(!showSceneNumbers)}
                  >
                    <span>#1#</span>
                    <span>Scene Nos</span>
                  </button>
                  <button
                    type="button"
                    className={`ribbon-btn-tall ${revisionMode ? 'ribbon-btn-active' : ''}`}
                    onClick={() => setRevisionMode(!revisionMode)}
                    title="Mark edited blocks with right-margin revision asterisk (*)"
                  >
                    <strong>*</strong>
                    <span>Revision Mode</span>
                  </button>
                  <button
                    type="button"
                    className="ribbon-btn-sm"
                    onClick={() => editor?.chain().focus().clearRevisionMarks().run()}
                  >
                    Clear Marks (*)
                  </button>
                </div>
                <div className="ribbon-group-label">Numbering &amp; Revisions</div>
              </div>
            </>
          )}

          {/* ===================== TOOLS TAB ===================== */}
          {activeTab === 'tools' && (
            <>
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button type="button" className="ribbon-btn-tall" onClick={() => setActiveModal('proofing')}>
                    <SpellingIcon size={16} />
                    <span>Spelling</span>
                  </button>
                  <button type="button" className="ribbon-btn-tall" onClick={() => setActiveModal('thesaurus')}>
                    <ThesaurusIcon size={16} />
                    <span>Thesaurus</span>
                  </button>
                  <button type="button" className="ribbon-btn-tall" onClick={() => openFindBar(true)}>
                    <SearchIcon size={15} />
                    <span>Find/Replace</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Proofing &amp; Search</div>
              </div>

              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <div className="ribbon-col">
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${spellcheck ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setSpellcheck(!spellcheck)}
                    >
                      <span>{spellcheck ? '[x] ' : ''}Spellcheck &amp; Auto-Correct</span>
                    </button>
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${smartTypeEnabled ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setSmartTypeEnabled(!smartTypeEnabled)}
                    >
                      <span>{smartTypeEnabled ? '[x] ' : ''}SmartType Autocomplete</span>
                    </button>
                  </div>
                  <div className="ribbon-col">
                    <button
                      type="button"
                      className={`ribbon-btn-sm ${autoFormatEnabled ? 'ribbon-btn-active' : ''}`}
                      onClick={() => setAutoFormatEnabled(!autoFormatEnabled)}
                    >
                      <span>{autoFormatEnabled ? '[x] ' : ''}Auto-Format (INT./CUT TO:)</span>
                    </button>
                    <button
                      type="button"
                      className="ribbon-btn-sm"
                      onClick={() => setActiveModal('stats')}
                    >
                      <span>Character &amp; Scene Report</span>
                    </button>
                  </div>
                </div>
                <div className="ribbon-group-label">Typing Aids &amp; Reports</div>
              </div>
            </>
          )}

          {/* ===================== PRODUCTION TAB ===================== */}
          {activeTab === 'production' && (
            <>
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button
                    type="button"
                    className={`ribbon-btn-tall ${viewMode === 'shotList' ? 'ribbon-btn-active' : ''}`}
                    onClick={() => setViewMode('shotList')}
                    title="Open Full Shot List Table"
                  >
                    <CameraShotIcon size={16} />
                    <span>Shot List</span>
                  </button>
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    onClick={onQuickAddShot}
                    title="Quick Add Shot to Active Scene"
                  >
                    <PlusIcon size={15} />
                    <span>Add Shot</span>
                  </button>
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    onClick={() => {
                      setViewMode('page');
                      setSplitSecondaryMode('shotList');
                      setSplitMode('vertical');
                    }}
                    title="Open Script alongside Shot List in Split View"
                  >
                    <SplitVerticalIcon size={15} />
                    <span>Split Shot List</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Shot List</div>
              </div>

              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    onClick={() => {
                      setShowNotes(true);
                      setRightPanelTab('breakdown');
                    }}
                  >
                    <TableViewIcon size={15} />
                    <span>Breakdown</span>
                  </button>
                  <button
                    type="button"
                    className="ribbon-btn-tall"
                    onClick={() => {
                      setShowNotes(true);
                      setRightPanelTab('shots');
                    }}
                  >
                    <SidebarRightIcon size={15} />
                    <span>Scene Shots</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Scene Prep</div>
              </div>

              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button type="button" className="ribbon-btn-tall" onClick={onPrintShotListPdf}>
                    <PrintPdfIcon size={15} />
                    <span>Export PDF</span>
                  </button>
                  <button type="button" className="ribbon-btn-tall" onClick={onExportShotListCsv}>
                    <SaveDiskIcon size={15} />
                    <span>Export CSV</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Production Export</div>
              </div>
            </>
          )}

          {/* ===================== HELP TAB ===================== */}
          {activeTab === 'help' && (
            <>
              <div className="ribbon-group">
                <div className="ribbon-group-controls">
                  <button type="button" className="ribbon-btn-tall" onClick={() => setActiveModal('shortcuts')}>
                    <OutlineIcon size={15} />
                    <span>Shortcuts</span>
                  </button>
                  <button type="button" className="ribbon-btn-tall" onClick={() => setActiveModal('about')}>
                    <BrandMarkIcon size={16} />
                    <span>About</span>
                  </button>
                </div>
                <div className="ribbon-group-label">Reference</div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Floating Popovers for Highlight, Text Color, Recent Files, and Go To Scene */}
      {openPopover === 'highlight' && (
        <div
          className="ribbon-popover"
          style={{ top: popoverCoords.top, left: popoverCoords.left, minWidth: 170 }}
        >
          <div className="mb-1.5 text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Highlight Color
          </div>
          <div className="flex flex-wrap gap-1.5">
            {HIGHLIGHT_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                className="h-6 w-6 rounded-[2px] border cursor-pointer"
                style={{ backgroundColor: c.value, borderColor: 'var(--control-border)' }}
                title={`Highlight ${c.label}`}
                aria-label={`Highlight ${c.label}`}
                onClick={() => {
                  editor?.chain().focus().setHighlight({ color: c.value }).run();
                  setOpenPopover(null);
                }}
              />
            ))}
          </div>
          <button
            type="button"
            className="secondary-btn mt-2 w-full"
            style={{ minHeight: 26, fontSize: 11.5 }}
            onClick={() => {
              editor?.chain().focus().unsetHighlight().run();
              setOpenPopover(null);
            }}
          >
            Remove Highlight
          </button>
        </div>
      )}

      {openPopover === 'textColor' && (
        <div
          className="ribbon-popover"
          style={{ top: popoverCoords.top, left: popoverCoords.left, minWidth: 185 }}
        >
          <div className="mb-1.5 text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Text Color
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TEXT_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                className="h-6 w-6 rounded-[2px] border cursor-pointer"
                style={{ backgroundColor: c.value, borderColor: 'var(--control-border)' }}
                title={c.label}
                aria-label={`Set text color to ${c.label}`}
                onClick={() => {
                  editor?.chain().focus().setColor(c.value).run();
                  setOpenPopover(null);
                }}
              />
            ))}
          </div>
          <button
            type="button"
            className="secondary-btn mt-2 w-full"
            style={{ minHeight: 26, fontSize: 11.5 }}
            onClick={() => {
              editor?.chain().focus().unsetColor().run();
              setOpenPopover(null);
            }}
          >
            Reset to Default
          </button>
        </div>
      )}

      {openPopover === 'recent' && (
        <div
          className="ribbon-popover"
          style={{ top: popoverCoords.top, left: popoverCoords.left, minWidth: 220 }}
        >
          <div className="mb-1 text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Recent Files
          </div>
          {recentFiles.length === 0 ? (
            <div className="py-1.5 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
              No recent files yet.
            </div>
          ) : (
            <div className="flex flex-col gap-0.5">
              {recentFiles.slice(0, 8).map((rf) => (
                <button
                  key={rf.path}
                  type="button"
                  className="menu-item rounded-[2px]"
                  onClick={() => {
                    setOpenPopover(null);
                    onOpenRecent(rf);
                  }}
                >
                  <span className="truncate">{rf.name}</span>
                </button>
              ))}
              <div className="menu-separator" />
              <button
                type="button"
                className="menu-item rounded-[2px]"
                onClick={() => {
                  clearRecentFiles();
                  setOpenPopover(null);
                }}
              >
                Clear Recent Files
              </button>
            </div>
          )}
        </div>
      )}

      {openPopover === 'goto' && (
        <div
          className="ribbon-popover"
          style={{
            top: popoverCoords.top,
            left: popoverCoords.left,
            minWidth: 240,
            maxHeight: 260,
            overflowY: 'auto',
          }}
        >
          <div className="mb-1 text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Go To Scene
          </div>
          {scenes.length === 0 ? (
            <div className="py-1.5 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
              No scenes in script yet.
            </div>
          ) : (
            scenes.map((s) => (
              <button
                key={s.id}
                type="button"
                className="menu-item rounded-[2px]"
                onClick={() => {
                  setOpenPopover(null);
                  onJumpToPos(s.pos);
                }}
              >
                <span className="truncate">
                  {s.sceneNumber}. {s.heading}
                </span>
                <span className="menu-shortcut">p. {s.pageNumber}</span>
              </button>
            ))
          )}
        </div>
      )}
    </header>
  );
};
