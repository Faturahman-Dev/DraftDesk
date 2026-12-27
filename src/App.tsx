import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Highlight from '@tiptap/extension-highlight';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import { TextSelection } from '@tiptap/pm/state';
import { BeatBoardView } from './components/BeatBoardView';
import { EditorCanvas } from './components/EditorCanvas';
import { FindReplaceBar } from './components/FindReplaceBar';
import { AlertIcon, CloseIcon } from './components/Icons';
import { IndexCardsView } from './components/IndexCardsView';
import { NotesPanel } from './components/NotesPanel';
import { OutlineBar } from './components/OutlineBar';
import { PrintableShotList } from './components/PrintableShotList';
import { RibbonNav } from './components/RibbonNav';
import { SceneNavigator } from './components/SceneNavigator';
import { SceneViewTable } from './components/SceneViewTable';
import { ShotListView } from './components/ShotListView';
import { StatusBar } from './components/StatusBar';
import { TitlePageModal } from './components/TitlePageModal';
import { ConfirmDialog, WorkspaceModals } from './components/WorkspaceModals';
import { ScreenplayAutoFormat } from './editor/extensions/autoFormat';
import { ScreenplayKeymap } from './editor/extensions/keymap';
import { SCREENPLAY_NODE_EXTENSIONS } from './editor/extensions/screenplayNodes';
import { SearchHighlightExtension } from './editor/extensions/searchHighlight';
import {
  analyzeDocumentPagination,
  getPageAtSelection,
  reorderSceneInEditor,
} from './editor/pagination';
import { exportToFdx } from './lib/fdx';
import { parseFountain, serializeFountain } from './lib/fountain';
import {
  legacyNotesToRichNote,
  loadSidecarMeta,
  saveSidecarMeta,
} from './lib/metaSidecar';
import {
  SAMPLE_FOUNTAIN_SCRIPT,
  SAMPLE_SCRIPT_FILENAME,
  SAMPLE_SIDECAR_META,
} from './lib/sampleScript';
import { generateScreenplayPdf, generateShotListPdf } from './lib/pdfExport';
import { exportShotListCsv } from './lib/shotListExport';
import { extractSmartTypeAndCharacters } from './lib/smartTypeExtractor';
import {
  clearAutosaveSnapshot,
  isTauriRuntime,
  loadAppConfig,
  loadAutosaveSnapshot,
  openRecentScript,
  openScriptDialog,
  saveAppConfig,
  saveAutosaveSnapshot,
  savePdfDialog,
  saveScriptAsDialog,
  writeScriptToPath,
} from './lib/tauriFs';
import { useScriptStore } from './store/useScriptStore';
import {
  EMPTY_TITLE_PAGE,
  type RecentFileEntry,
  type RichSceneNote,
  type ScreenplayElementType,
  type ScriptSidecarMeta,
  type SplitSecondaryMode,
  createEmptyDoc,
  generateSceneId,
} from './types/screenplay';

export const App: React.FC = () => {
  const fileName = useScriptStore((s) => s.fileName);
  const saveStatus = useScriptStore((s) => s.saveStatus);
  const errorMessage = useScriptStore((s) => s.errorMessage);
  const recoverySnapshot = useScriptStore((s) => s.recoverySnapshot);
  const titlePage = useScriptStore((s) => s.titlePage);
  const sceneMetaById = useScriptStore((s) => s.sceneMetaById);
  const sceneRichNotes = useScriptStore((s) => s.sceneRichNotes);
  const shotLists = useScriptStore((s) => s.shotLists);
  const sceneBreakdowns = useScriptStore((s) => s.sceneBreakdowns);
  const beatBoardCards = useScriptStore((s) => s.beatBoardCards);
  const customCharacters = useScriptStore((s) => s.customCharacters);
  const customLocations = useScriptStore((s) => s.customLocations);
  const theme = useScriptStore((s) => s.theme);
  const paperSize = useScriptStore((s) => s.paperSize);
  const nightPaper = useScriptStore((s) => s.nightPaper);
  const zoom = useScriptStore((s) => s.zoom);
  const viewMode = useScriptStore((s) => s.viewMode);
  const splitMode = useScriptStore((s) => s.splitMode);
  const splitSecondaryMode = useScriptStore((s) => s.splitSecondaryMode);
  const splitSwapped = useScriptStore((s) => s.splitSwapped);
  const setSplitMode = useScriptStore((s) => s.setSplitMode);
  const setSplitSecondaryMode = useScriptStore((s) => s.setSplitSecondaryMode);
  const showNavigator = useScriptStore((s) => s.showNavigator);
  const showNotes = useScriptStore((s) => s.showNotes);
  const showSceneNumbers = useScriptStore((s) => s.showSceneNumbers);
  const boldSceneHeadings = useScriptStore((s) => s.boldSceneHeadings);
  const showRulers = useScriptStore((s) => s.showRulers);
  const ribbonCollapsed = useScriptStore((s) => s.ribbonCollapsed);
  const spellcheck = useScriptStore((s) => s.spellcheck);
  const smartTypeEnabled = useScriptStore((s) => s.smartTypeEnabled);
  const autoFormatEnabled = useScriptStore((s) => s.autoFormatEnabled);
  const recentFiles = useScriptStore((s) => s.recentFiles);
  const printMode = useScriptStore((s) => s.printMode);

  const [pendingAction, setPendingAction] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    run: () => void;
  } | null>(null);

  const configLoadedRef = useRef(false);
  const suppressDirtyRef = useRef(false);
  const analyticsTimerRef = useRef<number | null>(null);
  const autosaveTimerRef = useRef<number | null>(null);
  const ribbonImageInputRef = useRef<HTMLInputElement | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        document: false,
        paragraph: false,
        heading: false,
        blockquote: false,
        bulletList: false,
        orderedList: false,
        listItem: false,
        codeBlock: false,
        horizontalRule: false,
      }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      ...SCREENPLAY_NODE_EXTENSIONS,
      ScreenplayKeymap,
      ScreenplayAutoFormat,
      SearchHighlightExtension,
    ],
    content: createEmptyDoc(),
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': 'Screenplay editor canvas',
        spellcheck: 'false',
        autocorrect: 'off',
        autocapitalize: 'off',
        autocomplete: 'off',
      },
    },
  });

  const buildCurrentSidecarMeta = useCallback((): ScriptSidecarMeta => {
    const store = useScriptStore.getState();
    const sceneBeats: Record<string, string> = {};
    for (const [sid, meta] of Object.entries(store.sceneMetaById)) {
      if (meta.beat.trim()) sceneBeats[sid] = meta.beat;
    }
    return {
      version: 1,
      scriptFile: store.fileName,
      sceneNotes: store.sceneRichNotes,
      sceneBeats,
      shotLists: store.shotLists,
      sceneBreakdowns: store.sceneBreakdowns,
      beatBoardCards: store.beatBoardCards,
      uiPreferences: {
        ribbonCollapsed: store.ribbonCollapsed,
        activeTab: store.activeRibbonTab,
      },
    };
  }, []);

  // Compute active scene, selection text & status immediately
  const syncSelectionState = useCallback(() => {
    if (!editor) return;
    const { state } = editor;
    const { $from, from, to } = state.selection;
    const activeElement: ScreenplayElementType =
      $from.depth >= 1 ? ($from.node(1).type.name as ScreenplayElementType) : 'action';

    const cursorPos = $from.pos;
    let activeSceneId: string | null = null;
    state.doc.forEach((node, offset) => {
      if (node.type.name === 'sceneHeading' && offset <= cursorPos) {
        activeSceneId = (node.attrs?.sceneId as string) || null;
      }
    });

    const currentPage = getPageAtSelection(
      state.doc,
      cursorPos,
      useScriptStore.getState().paperSize
    );

    const activeSelectionText = from !== to ? state.doc.textBetween(from, to, ' ') : '';

    useScriptStore.getState().setSelectionState({
      activeElement,
      activeSceneId,
      currentPage,
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
      activeSelectionText,
    });
  }, [editor]);

  // Recompute pagination, scenes, characters, and SmartType (debounced during rapid typing)
  const runDocumentAnalytics = useCallback(
    (immediate = false) => {
      if (!editor) return;
      const compute = () => {
        const store = useScriptStore.getState();
        const { scenes, stats } = analyzeDocumentPagination(
          editor.state.doc,
          store.paperSize,
          store.sceneMetaById
        );
        const { smartType, characterStats } = extractSmartTypeAndCharacters(
          editor.state.doc,
          store.customCharacters,
          store.customLocations
        );
        store.setDerivedAnalytics({
          scenes,
          stats,
          smartType,
          characterStats,
        });
      };

      if (analyticsTimerRef.current !== null) {
        window.clearTimeout(analyticsTimerRef.current);
      }
      if (immediate) {
        compute();
      } else {
        analyticsTimerRef.current = window.setTimeout(compute, 220);
      }
    },
    [editor]
  );

  // Schedule auto-save (1.5s debounce) for both .fountain and sidecar .meta.json
  const scheduleAutoSave = useCallback(() => {
    if (!editor) return;
    if (autosaveTimerRef.current !== null) {
      window.clearTimeout(autosaveTimerRef.current);
    }
    autosaveTimerRef.current = window.setTimeout(async () => {
      const store = useScriptStore.getState();
      const fountainText = serializeFountain(
        editor.getJSON(),
        store.titlePage,
        store.sceneMetaById
      );

      await saveAutosaveSnapshot({
        filePath: store.filePath,
        fileName: store.fileName,
        content: fountainText,
        savedAt: new Date().toISOString(),
      });

      await saveSidecarMeta(store.filePath, store.fileName, buildCurrentSidecarMeta());

      if (isTauriRuntime() && store.filePath) {
        store.setSaveStatus('saving');
        try {
          await writeScriptToPath(store.filePath, fountainText);
          store.setSaveStatus('saved');
          await clearAutosaveSnapshot();
        } catch (err) {
          store.setSaveStatus('error');
          store.setErrorMessage(
            err instanceof Error ? err.message : 'Auto-save failed. Use File > Save As.'
          );
        }
      }
    }, 1500);
  }, [editor, buildCurrentSidecarMeta]);

  // Subscribe to TipTap editor updates
  useEffect(() => {
    if (!editor) return;

    const handleUpdate = () => {
      syncSelectionState();
      runDocumentAnalytics(false);
      if (!suppressDirtyRef.current) {
        useScriptStore.getState().setSaveStatus('unsaved');
        scheduleAutoSave();
      }
    };

    const handleSelection = () => {
      syncSelectionState();
    };

    editor.on('update', handleUpdate);
    editor.on('selectionUpdate', handleSelection);
    runDocumentAnalytics(true);
    syncSelectionState();

    return () => {
      editor.off('update', handleUpdate);
      editor.off('selectionUpdate', handleSelection);
    };
  }, [editor, syncSelectionState, runDocumentAnalytics, scheduleAutoSave]);

  // Re-run analytics when paper size, scene notes, or custom SmartType entries change
  useEffect(() => {
    runDocumentAnalytics(true);
    syncSelectionState();
  }, [paperSize, sceneMetaById, customCharacters, customLocations, runDocumentAnalytics, syncSelectionState]);

  // Auto-save when sidecar metadata or title page changes
  useEffect(() => {
    if (saveStatus === 'unsaved') {
      scheduleAutoSave();
    }
  }, [
    titlePage,
    sceneMetaById,
    sceneRichNotes,
    shotLists,
    sceneBreakdowns,
    beatBoardCards,
    saveStatus,
    scheduleAutoSave,
  ]);

  // Load saved AppConfig & check for crash recovery snapshot on mount
  useEffect(() => {
    let active = true;
    const init = async () => {
      if (window.innerWidth <= 1024) {
        useScriptStore.getState().setShowNavigator(false);
        useScriptStore.getState().setShowNotes(false);
      }

      const cfg = await loadAppConfig();
      if (!active) return;
      const store = useScriptStore.getState();
      store.setTheme(cfg.theme);
      store.setPaperSize(cfg.paperSize);
      store.setNightPaper(cfg.nightPaper);
      store.setZoom(cfg.zoom);
      store.setShowSceneNumbers(cfg.showSceneNumbers);
      store.setBoldSceneHeadings(cfg.boldSceneHeadings);
      store.setShowRulers(cfg.showRulers);
      store.setRibbonCollapsed(cfg.ribbonCollapsed);
      store.setSpellcheck(cfg.spellcheck);
      store.setSmartTypeEnabled(cfg.smartTypeEnabled);
      store.setAutoFormatEnabled(cfg.autoFormatEnabled);
      store.setRecentFiles(cfg.recentFiles);
      configLoadedRef.current = true;

      const snapshot = await loadAutosaveSnapshot();
      if (active && snapshot && snapshot.content.trim().length > 0) {
        store.setRecoverySnapshot(snapshot);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  // Automatically collapse floating side drawers when window narrows below tablet width
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 1024) {
        useScriptStore.getState().setShowNavigator(false);
        useScriptStore.getState().setShowNotes(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Sync live spellcheck & autocorrect attributes on the TipTap editor DOM
  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const dom = editor.view.dom as HTMLElement;
    dom.setAttribute('spellcheck', spellcheck ? 'true' : 'false');
    dom.setAttribute('autocorrect', spellcheck ? 'on' : 'off');
    dom.setAttribute('autocapitalize', spellcheck ? 'sentences' : 'off');
  }, [editor, spellcheck]);

  // Sync print mode attribute onto body for @media print switching (Script vs Shot List PDF)
  useEffect(() => {
    document.body.setAttribute('data-print-mode', printMode);
  }, [printMode]);

  // Sync theme & nightPaper to documentElement + persist AppConfig
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-night-paper', nightPaper ? 'true' : 'false');

    if (!configLoadedRef.current) return;
    void saveAppConfig({
      theme,
      paperSize,
      nightPaper,
      zoom,
      showSceneNumbers,
      boldSceneHeadings,
      showRulers,
      ribbonCollapsed,
      spellcheck,
      smartTypeEnabled,
      autoFormatEnabled,
      recentFiles,
    });
  }, [
    theme,
    paperSize,
    nightPaper,
    zoom,
    showSceneNumbers,
    boldSceneHeadings,
    showRulers,
    ribbonCollapsed,
    spellcheck,
    smartTypeEnabled,
    autoFormatEnabled,
    recentFiles,
  ]);

  useEffect(() => {
    document.title = `DraftDesk - ${fileName}${saveStatus === 'unsaved' ? ' *' : ''}`;
  }, [fileName, saveStatus]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (useScriptStore.getState().saveStatus === 'unsaved') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const flashNotice = useCallback((msg: string) => {
    useScriptStore.getState().setStatusNotice(msg);
    window.setTimeout(() => {
      if (useScriptStore.getState().statusNotice === msg) {
        useScriptStore.getState().setStatusNotice(null);
      }
    }, 2800);
  }, []);

  const loadFountainIntoEditor = useCallback(
    async (
      rawFountain: string,
      meta: {
        path: string | null;
        name: string;
        markUnsaved?: boolean;
        addToRecent?: boolean;
        overrideSidecar?: ScriptSidecarMeta | null;
      }
    ) => {
      if (!editor) return;
      const parsed = parseFountain(rawFountain);
      suppressDirtyRef.current = true;
      const store = useScriptStore.getState();

      editor.commands.setContent(parsed.doc, false);
      store.setTitlePage(parsed.titlePage);
      store.setSceneMetaById(parsed.sceneMetaById);
      store.setFileInfo(meta.path, meta.name);

      // Load sidecar .meta.json (Rich-Text Scene Notes, Shot Lists, Breakdowns, Beat Board)
      const sidecar =
        meta.overrideSidecar !== undefined
          ? meta.overrideSidecar
          : await loadSidecarMeta(meta.path, meta.name);

      const mergedRichNotes: Record<string, RichSceneNote> = {};
      for (const [sid, sm] of Object.entries(parsed.sceneMetaById)) {
        const legacy = legacyNotesToRichNote(sm.notes);
        if (legacy) mergedRichNotes[sid] = legacy;
      }
      if (sidecar?.sceneNotes) {
        Object.assign(mergedRichNotes, sidecar.sceneNotes);
      }

      store.setSceneRichNotes(mergedRichNotes);
      store.setShotLists(sidecar?.shotLists ?? {});
      store.setSceneBreakdowns(sidecar?.sceneBreakdowns ?? {});
      store.setBeatBoardCards(sidecar?.beatBoardCards ?? []);

      if (sidecar?.sceneBeats) {
        const mergedMeta = { ...parsed.sceneMetaById };
        for (const [sid, beat] of Object.entries(sidecar.sceneBeats)) {
          mergedMeta[sid] = {
            notes: mergedMeta[sid]?.notes ?? [],
            beat: beat || mergedMeta[sid]?.beat || '',
          };
        }
        store.setSceneMetaById(mergedMeta);
      }

      store.setSaveStatus(meta.markUnsaved ? 'unsaved' : 'saved');
      store.setErrorMessage(null);
      store.setViewMode('page');

      if (meta.addToRecent && meta.path) {
        store.pushRecentFile({
          path: meta.path,
          name: meta.name,
          lastOpened: new Date().toISOString(),
          cachedContent: isTauriRuntime() ? undefined : rawFountain,
        });
      }

      suppressDirtyRef.current = false;
      runDocumentAnalytics(true);
      syncSelectionState();
      editor.commands.focus('start');
    },
    [editor, runDocumentAnalytics, syncSelectionState]
  );

  const guardUnsavedThen = useCallback(
    (title: string, message: string, confirmLabel: string, action: () => void) => {
      if (useScriptStore.getState().saveStatus === 'unsaved') {
        setPendingAction({
          title,
          message,
          confirmLabel,
          run: () => {
            setPendingAction(null);
            action();
          },
        });
      } else {
        action();
      }
    },
    []
  );

  const handleNewScript = useCallback(() => {
    guardUnsavedThen(
      'Create New Screenplay?',
      'You have unsaved changes in the current script. Creating a new script will discard those edits.',
      'Discard and Create New',
      () => {
        if (!editor) return;
        suppressDirtyRef.current = true;
        const store = useScriptStore.getState();
        editor.commands.setContent(createEmptyDoc(), false);
        store.setTitlePage({ ...EMPTY_TITLE_PAGE });
        store.setSceneMetaById({});
        store.setSceneRichNotes({});
        store.setShotLists({});
        store.setSceneBreakdowns({});
        store.setBeatBoardCards([]);
        store.setFileInfo(null, 'Untitled.fountain');
        store.setSaveStatus('saved');
        store.setErrorMessage(null);
        store.setViewMode('page');
        store.setSplitMode('none');
        void clearAutosaveSnapshot();
        suppressDirtyRef.current = false;
        runDocumentAnalytics(true);
        syncSelectionState();
        editor.commands.focus('start');
        flashNotice('New screenplay ready');
      }
    );
  }, [editor, guardUnsavedThen, runDocumentAnalytics, syncSelectionState, flashNotice]);

  const handleOpenScript = useCallback(() => {
    guardUnsavedThen(
      'Open Another Screenplay?',
      'You have unsaved changes in the current script. Opening another file will replace your current draft.',
      'Discard and Open',
      () => {
        void (async () => {
          const store = useScriptStore.getState();
          store.setIsLoading(true);
          try {
            const opened = await openScriptDialog();
            if (opened) {
              await loadFountainIntoEditor(opened.content, {
                path: opened.path,
                name: opened.name,
                addToRecent: true,
              });
              await clearAutosaveSnapshot();
              flashNotice(`Opened ${opened.name}`);
            }
          } catch (err) {
            store.setErrorMessage(
              err instanceof Error ? err.message : 'Failed to open Fountain file.'
            );
          } finally {
            store.setIsLoading(false);
          }
        })();
      }
    );
  }, [guardUnsavedThen, loadFountainIntoEditor, flashNotice]);

  const handleOpenRecent = useCallback(
    (entry: RecentFileEntry) => {
      guardUnsavedThen(
        `Open ${entry.name}?`,
        'You have unsaved changes in the current script. Opening this recent file will replace your current draft.',
        'Discard and Open',
        () => {
          void (async () => {
            const store = useScriptStore.getState();
            store.setIsLoading(true);
            try {
              const opened = await openRecentScript(entry);
              await loadFountainIntoEditor(opened.content, {
                path: opened.path,
                name: opened.name,
                addToRecent: true,
              });
              flashNotice(`Opened ${opened.name}`);
            } catch (err) {
              store.setErrorMessage(
                err instanceof Error ? err.message : `Could not open ${entry.name}.`
              );
            } finally {
              store.setIsLoading(false);
            }
          })();
        }
      );
    },
    [guardUnsavedThen, loadFountainIntoEditor, flashNotice]
  );

  const handleLoadSample = useCallback(() => {
    guardUnsavedThen(
      'Load Sample Screenplay?',
      'You have unsaved changes in the current script. Loading the sample script will replace your current draft.',
      'Load Sample Script',
      () => {
        void loadFountainIntoEditor(SAMPLE_FOUNTAIN_SCRIPT, {
          path: null,
          name: SAMPLE_SCRIPT_FILENAME,
          markUnsaved: false,
          addToRecent: false,
          overrideSidecar: SAMPLE_SIDECAR_META,
        });
        flashNotice('Loaded sample screenplay + Shot List');
      }
    );
  }, [guardUnsavedThen, loadFountainIntoEditor, flashNotice]);

  const handleSaveScriptAs = useCallback(async () => {
    if (!editor) return;
    const store = useScriptStore.getState();
    store.setSaveStatus('saving');
    try {
      const content = serializeFountain(editor.getJSON(), store.titlePage, store.sceneMetaById);
      const saved = await saveScriptAsDialog(store.fileName, content, 'fountain');
      if (!saved) {
        store.setSaveStatus('unsaved');
        return;
      }
      store.setFileInfo(saved.path, saved.name);
      await saveSidecarMeta(saved.path, saved.name, buildCurrentSidecarMeta());
      store.setSaveStatus('saved');
      store.setErrorMessage(null);
      store.pushRecentFile({
        path: saved.path,
        name: saved.name,
        lastOpened: new Date().toISOString(),
        cachedContent: isTauriRuntime() ? undefined : content,
      });
      await clearAutosaveSnapshot();
      flashNotice(`Saved ${saved.name} + .meta.json`);
    } catch (err) {
      store.setSaveStatus('error');
      store.setErrorMessage(err instanceof Error ? err.message : 'Failed to save Fountain file.');
    }
  }, [editor, buildCurrentSidecarMeta, flashNotice]);

  const handleSaveScript = useCallback(async () => {
    if (!editor) return;
    const store = useScriptStore.getState();
    const content = serializeFountain(editor.getJSON(), store.titlePage, store.sceneMetaById);

    if (isTauriRuntime() && store.filePath) {
      store.setSaveStatus('saving');
      try {
        await writeScriptToPath(store.filePath, content);
        await saveSidecarMeta(store.filePath, store.fileName, buildCurrentSidecarMeta());
        store.setSaveStatus('saved');
        store.setErrorMessage(null);
        await clearAutosaveSnapshot();
        flashNotice(`Saved ${store.fileName}`);
      } catch (err) {
        store.setSaveStatus('error');
        store.setErrorMessage(
          err instanceof Error ? err.message : 'Failed to write file to disk.'
        );
      }
      return;
    }

    await handleSaveScriptAs();
  }, [editor, buildCurrentSidecarMeta, handleSaveScriptAs, flashNotice]);

  const handleExportFdx = useCallback(async () => {
    if (!editor) return;
    const store = useScriptStore.getState();
    try {
      const fdxXml = exportToFdx(editor.getJSON(), store.titlePage, store.sceneMetaById);
      const result = await saveScriptAsDialog(store.fileName, fdxXml, 'fdx');
      if (result) flashNotice(`Exported ${result.name}`);
    } catch (err) {
      store.setErrorMessage(
        err instanceof Error ? err.message : 'Failed to export Final Draft (.fdx) file.'
      );
    }
  }, [editor, flashNotice]);

  const handleExportShotListCsv = useCallback(async () => {
    const store = useScriptStore.getState();
    try {
      const csv = exportShotListCsv(store.scenes, store.shotLists);
      const base = store.fileName.replace(/\.[^.]+$/, '') + '-shotlist.csv';
      const result = await saveScriptAsDialog(base, csv, 'csv');
      if (result) flashNotice(`Exported ${result.name}`);
    } catch (err) {
      store.setErrorMessage(
        err instanceof Error ? err.message : 'Failed to export Shot List CSV.'
      );
    }
  }, [flashNotice]);

  const handlePrintScriptPdf = useCallback(() => {
    if (!editor) return;
    void (async () => {
      const store = useScriptStore.getState();
      try {
        const pdfBytes = await generateScreenplayPdf(editor.getJSON(), store.titlePage, {
          paperSize: store.paperSize,
          boldSceneHeadings: store.boldSceneHeadings,
          showSceneNumbers: store.showSceneNumbers,
        });
        const baseName = store.fileName.replace(/\.[^.]+$/, '') + '.pdf';
        const saved = await savePdfDialog(baseName, pdfBytes);
        if (saved) {
          flashNotice(`Exported ${saved.name}`);
        }
      } catch (err) {
        store.setErrorMessage(
          err instanceof Error ? err.message : 'Failed to generate screenplay PDF.'
        );
      }
    })();
  }, [editor, flashNotice]);

  const handlePrintShotListPdf = useCallback(() => {
    void (async () => {
      const store = useScriptStore.getState();
      try {
        const pdfBytes = await generateShotListPdf(
          store.scenes,
          store.shotLists,
          store.titlePage,
          store.fileName,
          store.paperSize
        );
        const baseName = store.fileName.replace(/\.[^.]+$/, '') + '-shotlist.pdf';
        const saved = await savePdfDialog(baseName, pdfBytes);
        if (saved) {
          flashNotice(`Exported ${saved.name}`);
        }
      } catch (err) {
        store.setErrorMessage(
          err instanceof Error ? err.message : 'Failed to generate Shot List PDF.'
        );
      }
    })();
  }, [flashNotice]);

  const handleJumpToPos = useCallback(
    (pos: number) => {
      if (!editor) return;
      const store = useScriptStore.getState();
      if (store.viewMode !== 'page' && store.viewMode !== 'draft') {
        store.setViewMode('page');
      }
      if (window.innerWidth <= 1024) {
        store.setShowNavigator(false);
      }
      window.setTimeout(() => {
        const clamped = Math.max(1, Math.min(pos, editor.state.doc.content.size));
        const tr = editor.state.tr
          .setSelection(TextSelection.create(editor.state.doc, clamped))
          .scrollIntoView();
        editor.view.dispatch(tr);
        editor.commands.focus();
      }, 20);
    },
    [editor]
  );

  const handleReorderScene = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (!editor) return;
      const ok = reorderSceneInEditor(editor, fromIndex, toIndex);
      if (ok) {
        runDocumentAnalytics(true);
        syncSelectionState();
        flashNotice(`Moved scene ${fromIndex + 1} to position ${toIndex + 1}`);
      }
    },
    [editor, runDocumentAnalytics, syncSelectionState, flashNotice]
  );

  const handleInsertScene = useCallback(() => {
    if (!editor) return;
    const store = useScriptStore.getState();
    const { state, view } = editor;
    const endPos = state.doc.content.size;
    const firstChild = state.doc.firstChild;

    if (state.doc.childCount === 1 && firstChild && firstChild.textContent.trim() === '') {
      const tr = state.tr
        .setNodeMarkup(0, state.schema.nodes.sceneHeading, { sceneId: generateSceneId() })
        .insertText('INT. NEW LOCATION - DAY', 1);
      tr.setSelection(TextSelection.create(tr.doc, 1, 24));
      view.dispatch(tr.scrollIntoView());
    } else {
      const sceneNode = state.schema.nodes.sceneHeading.create(
        { sceneId: generateSceneId() },
        state.schema.text('INT. NEW LOCATION - DAY')
      );
      const actionNode = state.schema.nodes.action.create();
      const tr = state.tr.insert(endPos, [sceneNode, actionNode]);
      tr.setSelection(TextSelection.create(tr.doc, endPos + 1, endPos + 24));
      view.dispatch(tr.scrollIntoView());
    }
    if (store.viewMode === 'page' || store.viewMode === 'draft') {
      editor.commands.focus();
    }
    runDocumentAnalytics(true);
    syncSelectionState();
  }, [editor, runDocumentAnalytics, syncSelectionState]);

  const handleQuickAddShot = useCallback(() => {
    const store = useScriptStore.getState();
    const targetScene =
      store.scenes.find((s) => s.id === store.activeSceneId) ?? store.scenes[0];
    if (!targetScene) {
      store.setErrorMessage('Add a Scene Heading first before creating a shot.');
      return;
    }
    const created = store.addShot(targetScene.id, targetScene.sceneNumber);
    store.setShowNotes(true);
    store.setRightPanelTab('shots');
    flashNotice(`Added Shot ${created.shotNumber} to Scene ${targetScene.sceneNumber}`);
  }, [flashNotice]);

  const handleRibbonInsertImage = useCallback(() => {
    const store = useScriptStore.getState();
    const targetScene =
      store.scenes.find((s) => s.id === store.activeSceneId) ?? store.scenes[0];
    if (!targetScene) {
      store.setErrorMessage('Add a Scene Heading first to attach a reference image to its notes.');
      return;
    }
    ribbonImageInputRef.current?.click();
  }, []);

  const handleRibbonImagePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const store = useScriptStore.getState();
    const targetScene =
      store.scenes.find((s) => s.id === store.activeSceneId) ?? store.scenes[0];
    if (!targetScene) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const existingHtml = store.sceneRichNotes[targetScene.id]?.html ?? '';
        const nextHtml = `${existingHtml}<p><img src="${reader.result}" alt="${file.name.replace(/"/g, '')}" /></p>`;
        store.updateSceneRichNote(targetScene.id, nextHtml);
        store.setShowNotes(true);
        store.setRightPanelTab('notes');
        flashNotice(`Inserted image into Scene ${targetScene.sceneNumber} notes`);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Global desktop keyboard shortcuts (respecting independent Rich-Text Scene Notes focus)
  useEffect(() => {
    const handleGlobalKeys = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;

      if (e.key === 'F1') {
        e.preventDefault();
        useScriptStore.getState().setActiveModal('shortcuts');
        return;
      }

      if (e.key === 'F7' && e.shiftKey) {
        e.preventDefault();
        useScriptStore.getState().setActiveModal('thesaurus');
        return;
      }

      if (e.key === 'F7') {
        e.preventDefault();
        useScriptStore.getState().setActiveModal('proofing');
        return;
      }

      if (!mod) return;
      const key = e.key.toLowerCase();

      if (key === 's' && e.shiftKey) {
        e.preventDefault();
        void handleSaveScriptAs();
      } else if (key === 's') {
        e.preventDefault();
        void handleSaveScript();
      } else if (key === 'o') {
        e.preventDefault();
        handleOpenScript();
      } else if (key === 'n' && e.shiftKey) {
        e.preventDefault();
        useScriptStore.getState().requestFocusSceneNote();
      } else if (key === 'n') {
        e.preventDefault();
        handleNewScript();
      } else if (key === 'p') {
        e.preventDefault();
        handlePrintScriptPdf();
      } else if (key === 'f') {
        e.preventDefault();
        useScriptStore.getState().openFindBar(false);
      } else if (key === 'h') {
        e.preventDefault();
        useScriptStore.getState().openFindBar(true);
      } else if (e.key === '\\' && e.shiftKey) {
        e.preventDefault();
        useScriptStore.getState().toggleNotes();
      } else if (e.key === '\\') {
        e.preventDefault();
        useScriptStore.getState().toggleNavigator();
      } else if (e.key === '=' || e.key === '+') {
        e.preventDefault();
        useScriptStore.getState().setZoom(useScriptStore.getState().zoom + 0.1);
      } else if (e.key === '-') {
        e.preventDefault();
        useScriptStore.getState().setZoom(useScriptStore.getState().zoom - 0.1);
      } else if (e.key === '0') {
        e.preventDefault();
        useScriptStore.getState().setZoom(1);
      }
    };

    window.addEventListener('keydown', handleGlobalKeys);
    return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, [
    handleNewScript,
    handleOpenScript,
    handleSaveScript,
    handleSaveScriptAs,
    handlePrintScriptPdf,
  ]);

  const handleRestoreRecovery = () => {
    if (!recoverySnapshot) return;
    void loadFountainIntoEditor(recoverySnapshot.content, {
      path: recoverySnapshot.filePath,
      name: recoverySnapshot.fileName || 'Recovered.fountain',
      markUnsaved: true,
    });
    useScriptStore.getState().setRecoverySnapshot(null);
    flashNotice('Restored recovery draft');
  };

  const handleDismissRecovery = () => {
    useScriptStore.getState().setRecoverySnapshot(null);
    void clearAutosaveSnapshot();
  };

  const primaryPane = (
    <div className="split-pane">
      {splitMode !== 'none' && (
        <div className="split-pane-header">
          <strong>Primary View</strong>
          <span style={{ color: 'var(--text-secondary)' }}>
            {viewMode === 'page' || viewMode === 'draft'
              ? 'Screenplay Editor'
              : viewMode === 'shotList'
                ? 'Shot List'
                : viewMode === 'sceneView'
                  ? 'Scene View'
                  : viewMode === 'beatBoard'
                    ? 'Beat Board'
                    : 'Index Cards'}
          </span>
        </div>
      )}
      <main className="canvas-viewport" aria-label="Primary screenplay workspace">
        <FindReplaceBar editor={editor} />

        {viewMode === 'page' || viewMode === 'draft' ? (
          <EditorCanvas editor={editor} />
        ) : viewMode === 'cards' ? (
          <IndexCardsView
            onOpenSceneInEditor={handleJumpToPos}
            onReorderScene={handleReorderScene}
            onAddSceneCard={handleInsertScene}
            onLoadSample={handleLoadSample}
          />
        ) : viewMode === 'sceneView' ? (
          <SceneViewTable
            onOpenScene={handleJumpToPos}
            onInsertScene={handleInsertScene}
            onLoadSample={handleLoadSample}
          />
        ) : viewMode === 'beatBoard' ? (
          <BeatBoardView />
        ) : (
          <ShotListView
            onOpenSceneInScript={handleJumpToPos}
            onExportCsv={() => void handleExportShotListCsv()}
            onPrintPdf={handlePrintShotListPdf}
            onInsertScene={handleInsertScene}
            onLoadSample={handleLoadSample}
          />
        )}
      </main>
    </div>
  );

  const secondaryPane = splitMode !== 'none' && (
    <div className="split-pane">
      <div className="split-pane-header">
        <div className="flex items-center gap-2">
          <strong>Reference Pane</strong>
          <select
            className="toolbar-select"
            style={{ minHeight: 22, fontSize: 11.5, padding: '1px 20px 1px 6px' }}
            aria-label="Secondary split view content"
            value={splitSecondaryMode}
            onChange={(e) => setSplitSecondaryMode(e.target.value as SplitSecondaryMode)}
          >
            <option value="shotList">Shot List</option>
            <option value="sceneView">Scene View</option>
            <option value="cards">Index Cards</option>
            <option value="script">Script Preview (Read-Only)</option>
          </select>
        </div>
        <button
          type="button"
          className="ribbon-btn-sm"
          onClick={() => setSplitMode('none')}
          title="Close Split View"
          aria-label="Close Split View"
        >
          <CloseIcon size={12} />
        </button>
      </div>

      <div className="canvas-viewport" style={{ padding: '14px 14px 40px' }}>
        {splitSecondaryMode === 'shotList' ? (
          <ShotListView
            compact
            onOpenSceneInScript={handleJumpToPos}
            onExportCsv={() => void handleExportShotListCsv()}
            onPrintPdf={handlePrintShotListPdf}
            onInsertScene={handleInsertScene}
            onLoadSample={handleLoadSample}
          />
        ) : splitSecondaryMode === 'sceneView' ? (
          <SceneViewTable
            compact
            onOpenScene={handleJumpToPos}
            onInsertScene={handleInsertScene}
            onLoadSample={handleLoadSample}
          />
        ) : splitSecondaryMode === 'cards' ? (
          <IndexCardsView
            onOpenSceneInEditor={handleJumpToPos}
            onReorderScene={handleReorderScene}
            onAddSceneCard={handleInsertScene}
            onLoadSample={handleLoadSample}
          />
        ) : (
          <div
            className="w-full max-w-[740px] rounded-[3px] border p-6 font-script text-[12pt] leading-[14pt]"
            style={{
              backgroundColor: 'var(--paper-bg)',
              color: 'var(--paper-text)',
              borderColor: 'var(--divider)',
              whiteSpace: 'pre-wrap',
            }}
          >
            {editor
              ? serializeFountain(editor.getJSON(), titlePage, sceneMetaById) ||
                'Start writing in the primary script pane to reference your script here.'
              : ''}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="classic-shell">
      <input
        ref={ribbonImageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleRibbonImagePicked}
      />

      <RibbonNav
        editor={editor}
        onNewScript={handleNewScript}
        onOpenScript={handleOpenScript}
        onOpenRecent={handleOpenRecent}
        onSaveScript={() => void handleSaveScript()}
        onSaveScriptAs={() => void handleSaveScriptAs()}
        onExportFdx={() => void handleExportFdx()}
        onExportFountain={() => void handleSaveScriptAs()}
        onExportShotListCsv={() => void handleExportShotListCsv()}
        onPrintScriptPdf={handlePrintScriptPdf}
        onPrintShotListPdf={handlePrintShotListPdf}
        onLoadSample={handleLoadSample}
        onInsertScene={handleInsertScene}
        onInsertImageToNote={handleRibbonInsertImage}
        onQuickAddShot={handleQuickAddShot}
        onJumpToPos={handleJumpToPos}
      />

      <OutlineBar onJumpToPos={handleJumpToPos} />

      {/* Crash-Recovery Snapshot Banner */}
      {recoverySnapshot && (
        <div className="notice-banner" role="region" aria-label="Auto-save recovery">
          <span>
            Recovered draft found for <strong>{recoverySnapshot.fileName}</strong> (saved{' '}
            {new Date(recoverySnapshot.savedAt).toLocaleString()}).
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="primary-btn"
              style={{ minHeight: 26, padding: '2px 10px', fontSize: 12 }}
              onClick={handleRestoreRecovery}
            >
              Restore Draft
            </button>
            <button
              type="button"
              className="secondary-btn"
              style={{ minHeight: 26, padding: '2px 10px', fontSize: 12 }}
              onClick={handleDismissRecovery}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Explicit Error Banner (R-27) */}
      {errorMessage && (
        <div className="notice-banner notice-banner-error" role="alert">
          <span className="inline-flex items-center gap-2">
            <AlertIcon size={15} />
            <span>{errorMessage}</span>
          </span>
          <button
            type="button"
            className="toolbar-btn"
            style={{ minHeight: 24, minWidth: 24, padding: 2 }}
            onClick={() => useScriptStore.getState().setErrorMessage(null)}
            aria-label="Dismiss error"
          >
            <CloseIcon size={12} />
          </button>
        </div>
      )}

      <div className="workspace-body">
        {(showNavigator || showNotes) && (
          <div
            className="drawer-backdrop"
            aria-hidden="true"
            onClick={() => {
              useScriptStore.getState().setShowNavigator(false);
              useScriptStore.getState().setShowNotes(false);
            }}
          />
        )}

        {showNavigator && (
          <SceneNavigator
            onJumpToPos={handleJumpToPos}
            onReorderScene={handleReorderScene}
            onInsertScene={handleInsertScene}
            onLoadSample={handleLoadSample}
          />
        )}

        <div
          className={`split-container ${
            splitMode === 'vertical'
              ? 'split-vertical'
              : splitMode === 'horizontal'
                ? 'split-horizontal'
                : ''
          }`}
        >
          {splitSwapped && secondaryPane ? (
            <>
              {secondaryPane}
              {primaryPane}
            </>
          ) : (
            <>
              {primaryPane}
              {secondaryPane}
            </>
          )}
        </div>

        {showNotes && <NotesPanel />}
      </div>

      <StatusBar />

      {/* Dedicated Shot List Print Sheet (visible only during Shot List PDF print) */}
      <PrintableShotList />

      <TitlePageModal />
      <WorkspaceModals editor={editor} />
      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={pendingAction?.title ?? ''}
        message={pendingAction?.message ?? ''}
        confirmLabel={pendingAction?.confirmLabel ?? 'Continue'}
        onConfirm={() => pendingAction?.run()}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
};

export default App;
