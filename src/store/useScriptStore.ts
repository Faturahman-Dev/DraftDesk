import { create } from 'zustand';
import { generateNextShotNumber } from '../lib/shotListExport';
import {
  DEFAULT_CHARACTER_EXTENSIONS,
  DEFAULT_TIMES_OF_DAY,
} from '../lib/smartTypeExtractor';
import {
  EMPTY_SCENE_BREAKDOWN,
  EMPTY_TITLE_PAGE,
  type AutosaveSnapshot,
  type BeatActColumn,
  type BeatBoardCard,
  type BeatCardColor,
  type CharacterStat,
  type PaperSize,
  type PrintMode,
  type RecentFileEntry,
  type RibbonTabKey,
  type RichSceneNote,
  type RightPanelTab,
  type SaveStatus,
  type SceneBreakdown,
  type SceneItem,
  type SceneMetadata,
  type ScreenplayElementType,
  type ScriptStats,
  type ShotItem,
  type SmartTypeLists,
  type SplitMode,
  type SplitSecondaryMode,
  type ThemeMode,
  type TitlePageData,
  type ViewMode,
  generateBeatCardId,
  generateNoteId,
  generateShotId,
} from '../types/screenplay';

export type ActiveModalType =
  | null
  | 'titlePage'
  | 'stats'
  | 'smartType'
  | 'shortcuts'
  | 'about'
  | 'elementsSettings'
  | 'thesaurus'
  | 'proofing';

export interface ScriptStoreState {
  // File & persistence
  filePath: string | null;
  fileName: string;
  saveStatus: SaveStatus;
  errorMessage: string | null;
  statusNotice: string | null;
  isLoading: boolean;
  recoverySnapshot: AutosaveSnapshot | null;

  // Document & sidecar metadata
  titlePage: TitlePageData;
  sceneMetaById: Record<string, SceneMetadata>;
  sceneRichNotes: Record<string, RichSceneNote>;
  shotLists: Record<string, ShotItem[]>;
  sceneBreakdowns: Record<string, SceneBreakdown>;
  beatBoardCards: BeatBoardCard[];

  // Derived screenplay analytics
  scenes: SceneItem[];
  characterStats: CharacterStat[];
  smartType: SmartTypeLists;
  customCharacters: string[];
  customLocations: string[];
  stats: ScriptStats;
  activeElement: ScreenplayElementType;
  activeSceneId: string | null;
  currentPage: number;
  canUndo: boolean;
  canRedo: boolean;
  activeSelectionText: string;

  // Classic Ribbon & Workspace preferences
  activeRibbonTab: RibbonTabKey;
  ribbonCollapsed: boolean;
  theme: ThemeMode;
  paperSize: PaperSize;
  nightPaper: boolean;
  zoom: number;
  viewMode: ViewMode;
  splitMode: SplitMode;
  splitSecondaryMode: SplitSecondaryMode;
  splitSwapped: boolean;
  showNavigator: boolean;
  showNotes: boolean;
  showOutlineBar: boolean;
  showRulers: boolean;
  showSceneNumbers: boolean;
  boldSceneHeadings: boolean;
  revisionMode: boolean;
  spellcheck: boolean;
  smartTypeEnabled: boolean;
  autoFormatEnabled: boolean;
  navigatorTab: 'scenes' | 'characters' | 'shots';
  rightPanelTab: RightPanelTab;
  findBarOpen: boolean;
  findShowReplace: boolean;
  activeModal: ActiveModalType;
  recentFiles: RecentFileEntry[];
  printMode: PrintMode;
  noteFocusSignal: number;

  // Actions
  setFileInfo: (path: string | null, name: string) => void;
  setSaveStatus: (status: SaveStatus) => void;
  setErrorMessage: (message: string | null) => void;
  setStatusNotice: (message: string | null) => void;
  setIsLoading: (loading: boolean) => void;
  setRecoverySnapshot: (snapshot: AutosaveSnapshot | null) => void;

  setTitlePage: (titlePage: TitlePageData) => void;
  setSceneMetaById: (meta: Record<string, SceneMetadata>) => void;
  addSceneNote: (sceneId: string, text: string) => void;
  updateSceneNote: (sceneId: string, noteId: string, text: string) => void;
  deleteSceneNote: (sceneId: string, noteId: string) => void;
  setSceneBeat: (sceneId: string, beat: string) => void;

  // Rich-Text Scene Notes & Sidecar Metadata
  setSceneRichNotes: (notes: Record<string, RichSceneNote>) => void;
  updateSceneRichNote: (sceneId: string, html: string) => void;
  setShotLists: (lists: Record<string, ShotItem[]>) => void;
  addShot: (sceneId: string, sceneNumber: number, partial?: Partial<ShotItem>) => ShotItem;
  updateShot: (sceneId: string, shotId: string, patch: Partial<ShotItem>) => void;
  deleteShot: (sceneId: string, shotId: string) => void;
  reorderShot: (sceneId: string, fromIndex: number, toIndex: number) => void;
  setSceneBreakdowns: (breakdowns: Record<string, SceneBreakdown>) => void;
  updateSceneBreakdown: (sceneId: string, patch: Partial<SceneBreakdown>) => void;
  setBeatBoardCards: (cards: BeatBoardCard[]) => void;
  addBeatBoardCard: (act: BeatActColumn, title: string, body?: string, color?: BeatCardColor) => void;
  updateBeatBoardCard: (id: string, patch: Partial<BeatBoardCard>) => void;
  deleteBeatBoardCard: (id: string) => void;

  setDerivedAnalytics: (payload: {
    scenes: SceneItem[];
    characterStats: CharacterStat[];
    smartType: SmartTypeLists;
    stats: ScriptStats;
  }) => void;
  setSelectionState: (payload: {
    activeElement: ScreenplayElementType;
    activeSceneId: string | null;
    currentPage: number;
    canUndo: boolean;
    canRedo: boolean;
    activeSelectionText?: string;
  }) => void;

  addCustomCharacter: (name: string) => void;
  removeCustomCharacter: (name: string) => void;
  addCustomLocation: (loc: string) => void;
  removeCustomLocation: (loc: string) => void;

  setActiveRibbonTab: (tab: RibbonTabKey) => void;
  setRibbonCollapsed: (collapsed: boolean) => void;
  toggleRibbonCollapsed: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setPaperSize: (size: PaperSize) => void;
  setNightPaper: (enabled: boolean) => void;
  setZoom: (zoom: number) => void;
  setViewMode: (mode: ViewMode) => void;
  setSplitMode: (mode: SplitMode) => void;
  setSplitSecondaryMode: (mode: SplitSecondaryMode) => void;
  swapSplitPanes: () => void;
  setShowNavigator: (show: boolean) => void;
  toggleNavigator: () => void;
  setShowNotes: (show: boolean) => void;
  toggleNotes: () => void;
  setShowOutlineBar: (show: boolean) => void;
  setShowRulers: (show: boolean) => void;
  setShowSceneNumbers: (show: boolean) => void;
  setBoldSceneHeadings: (bold: boolean) => void;
  setRevisionMode: (enabled: boolean) => void;
  setSpellcheck: (enabled: boolean) => void;
  setSmartTypeEnabled: (enabled: boolean) => void;
  setAutoFormatEnabled: (enabled: boolean) => void;
  setNavigatorTab: (tab: 'scenes' | 'characters' | 'shots') => void;
  setRightPanelTab: (tab: RightPanelTab) => void;
  requestFocusSceneNote: () => void;
  openFindBar: (showReplace?: boolean) => void;
  closeFindBar: () => void;
  setActiveModal: (modal: ActiveModalType) => void;
  setRecentFiles: (entries: RecentFileEntry[]) => void;
  pushRecentFile: (entry: RecentFileEntry) => void;
  clearRecentFiles: () => void;
  setPrintMode: (mode: PrintMode) => void;
}

export const useScriptStore = create<ScriptStoreState>((set) => ({
  filePath: null,
  fileName: 'Untitled.fountain',
  saveStatus: 'saved',
  errorMessage: null,
  statusNotice: null,
  isLoading: false,
  recoverySnapshot: null,

  titlePage: { ...EMPTY_TITLE_PAGE },
  sceneMetaById: {},
  sceneRichNotes: {},
  shotLists: {},
  sceneBreakdowns: {},
  beatBoardCards: [],

  scenes: [],
  characterStats: [],
  smartType: {
    characters: [],
    locations: [],
    timesOfDay: DEFAULT_TIMES_OF_DAY,
    extensions: DEFAULT_CHARACTER_EXTENSIONS,
  },
  customCharacters: [],
  customLocations: [],
  stats: {
    pageCount: 1,
    estimatedMinutes: 1,
    sceneCount: 0,
    wordCount: 0,
    dialogueBlocks: 0,
    actionBlocks: 0,
    characterCount: 0,
  },
  activeElement: 'sceneHeading',
  activeSceneId: null,
  currentPage: 1,
  canUndo: false,
  canRedo: false,
  activeSelectionText: '',

  activeRibbonTab: 'home',
  ribbonCollapsed: false,
  theme: 'light',
  paperSize: 'letter',
  nightPaper: false,
  zoom: 1,
  viewMode: 'page',
  splitMode: 'none',
  splitSecondaryMode: 'shotList',
  splitSwapped: false,
  showNavigator: true,
  showNotes: true,
  showOutlineBar: false,
  showRulers: false,
  showSceneNumbers: false,
  boldSceneHeadings: true,
  revisionMode: false,
  spellcheck: false,
  smartTypeEnabled: true,
  autoFormatEnabled: true,
  navigatorTab: 'scenes',
  rightPanelTab: 'notes',
  findBarOpen: false,
  findShowReplace: false,
  activeModal: null,
  recentFiles: [],
  printMode: 'script',
  noteFocusSignal: 0,

  setFileInfo: (filePath, fileName) => set({ filePath, fileName }),
  setSaveStatus: (saveStatus) => set({ saveStatus }),
  setErrorMessage: (errorMessage) => set({ errorMessage }),
  setStatusNotice: (statusNotice) => set({ statusNotice }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setRecoverySnapshot: (recoverySnapshot) => set({ recoverySnapshot }),

  setTitlePage: (titlePage) => set({ titlePage, saveStatus: 'unsaved' }),
  setSceneMetaById: (sceneMetaById) => set({ sceneMetaById }),

  addSceneNote: (sceneId, text) =>
    set((state) => {
      const cleaned = text.trim();
      if (!cleaned) return state;
      const existing = state.sceneMetaById[sceneId] ?? { notes: [], beat: '' };
      const nextNotes = [...existing.notes, { id: generateNoteId(), text: cleaned }];
      const nextMeta = {
        ...state.sceneMetaById,
        [sceneId]: { ...existing, notes: nextNotes },
      };
      return {
        sceneMetaById: nextMeta,
        scenes: state.scenes.map((s) => (s.id === sceneId ? { ...s, notes: nextNotes } : s)),
        saveStatus: 'unsaved',
      };
    }),

  updateSceneNote: (sceneId, noteId, text) =>
    set((state) => {
      const existing = state.sceneMetaById[sceneId];
      if (!existing) return state;
      const nextNotes = existing.notes.map((n) => (n.id === noteId ? { ...n, text } : n));
      return {
        sceneMetaById: {
          ...state.sceneMetaById,
          [sceneId]: { ...existing, notes: nextNotes },
        },
        scenes: state.scenes.map((s) => (s.id === sceneId ? { ...s, notes: nextNotes } : s)),
        saveStatus: 'unsaved',
      };
    }),

  deleteSceneNote: (sceneId, noteId) =>
    set((state) => {
      const existing = state.sceneMetaById[sceneId];
      if (!existing) return state;
      const nextNotes = existing.notes.filter((n) => n.id !== noteId);
      return {
        sceneMetaById: {
          ...state.sceneMetaById,
          [sceneId]: { ...existing, notes: nextNotes },
        },
        scenes: state.scenes.map((s) => (s.id === sceneId ? { ...s, notes: nextNotes } : s)),
        saveStatus: 'unsaved',
      };
    }),

  setSceneBeat: (sceneId, beat) =>
    set((state) => {
      const existing = state.sceneMetaById[sceneId] ?? { notes: [], beat: '' };
      return {
        sceneMetaById: {
          ...state.sceneMetaById,
          [sceneId]: { ...existing, beat },
        },
        scenes: state.scenes.map((s) => (s.id === sceneId ? { ...s, beat } : s)),
        saveStatus: 'unsaved',
      };
    }),

  setSceneRichNotes: (sceneRichNotes) => set({ sceneRichNotes }),

  updateSceneRichNote: (sceneId, html) =>
    set((state) => ({
      sceneRichNotes: {
        ...state.sceneRichNotes,
        [sceneId]: { html, updatedAt: new Date().toISOString() },
      },
      saveStatus: 'unsaved',
    })),

  setShotLists: (shotLists) => set({ shotLists }),

  addShot: (sceneId, sceneNumber, partial = {}) => {
    let created!: ShotItem;
    set((state) => {
      const current = state.shotLists[sceneId] ?? [];
      created = {
        id: generateShotId(),
        sceneId,
        shotNumber: partial.shotNumber || generateNextShotNumber(sceneNumber, current),
        description: partial.description ?? '',
        shotSize: partial.shotSize ?? 'MS',
        angle: partial.angle ?? 'EYE_LEVEL',
        movement: partial.movement ?? 'STATIC',
        lens: partial.lens ?? '35mm',
        subject: partial.subject ?? '',
        audio: partial.audio ?? '',
        equipment: partial.equipment ?? '',
        durationSec: partial.durationSec ?? 5,
        status: partial.status ?? 'PLANNED',
        notes: partial.notes ?? '',
        referenceImage: partial.referenceImage,
        order: current.length,
      };
      return {
        shotLists: {
          ...state.shotLists,
          [sceneId]: [...current, created],
        },
        saveStatus: 'unsaved',
      };
    });
    return created;
  },

  updateShot: (sceneId, shotId, patch) =>
    set((state) => {
      const current = state.shotLists[sceneId] ?? [];
      return {
        shotLists: {
          ...state.shotLists,
          [sceneId]: current.map((s) => (s.id === shotId ? { ...s, ...patch } : s)),
        },
        saveStatus: 'unsaved',
      };
    }),

  deleteShot: (sceneId, shotId) =>
    set((state) => {
      const current = (state.shotLists[sceneId] ?? []).filter((s) => s.id !== shotId);
      return {
        shotLists: {
          ...state.shotLists,
          [sceneId]: current.map((s, idx) => ({ ...s, order: idx })),
        },
        saveStatus: 'unsaved',
      };
    }),

  reorderShot: (sceneId, fromIndex, toIndex) =>
    set((state) => {
      const current = [...(state.shotLists[sceneId] ?? [])].sort((a, b) => a.order - b.order);
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        fromIndex >= current.length ||
        toIndex < 0 ||
        toIndex >= current.length
      ) {
        return state;
      }
      const [moved] = current.splice(fromIndex, 1);
      current.splice(toIndex, 0, moved);
      return {
        shotLists: {
          ...state.shotLists,
          [sceneId]: current.map((s, idx) => ({ ...s, order: idx })),
        },
        saveStatus: 'unsaved',
      };
    }),

  setSceneBreakdowns: (sceneBreakdowns) => set({ sceneBreakdowns }),

  updateSceneBreakdown: (sceneId, patch) =>
    set((state) => {
      const current = state.sceneBreakdowns[sceneId] ?? { ...EMPTY_SCENE_BREAKDOWN };
      return {
        sceneBreakdowns: {
          ...state.sceneBreakdowns,
          [sceneId]: { ...current, ...patch },
        },
        saveStatus: 'unsaved',
      };
    }),

  setBeatBoardCards: (beatBoardCards) => set({ beatBoardCards }),

  addBeatBoardCard: (act, title, body = '', color = 'neutral') =>
    set((state) => ({
      beatBoardCards: [
        ...state.beatBoardCards,
        { id: generateBeatCardId(), title: title.trim() || 'New Beat', body, act, color },
      ],
      saveStatus: 'unsaved',
    })),

  updateBeatBoardCard: (id, patch) =>
    set((state) => ({
      beatBoardCards: state.beatBoardCards.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      saveStatus: 'unsaved',
    })),

  deleteBeatBoardCard: (id) =>
    set((state) => ({
      beatBoardCards: state.beatBoardCards.filter((c) => c.id !== id),
      saveStatus: 'unsaved',
    })),

  setDerivedAnalytics: (payload) => set(payload),
  setSelectionState: (payload) =>
    set((state) => ({
      ...payload,
      activeSelectionText: payload.activeSelectionText ?? state.activeSelectionText,
    })),

  addCustomCharacter: (name) =>
    set((state) => {
      const upper = name.trim().toUpperCase();
      if (!upper || state.customCharacters.includes(upper)) return state;
      const customCharacters = [...state.customCharacters, upper];
      const characters = Array.from(new Set([...state.smartType.characters, upper]));
      return {
        customCharacters,
        smartType: { ...state.smartType, characters },
      };
    }),

  removeCustomCharacter: (name) =>
    set((state) => ({
      customCharacters: state.customCharacters.filter((c) => c !== name),
      smartType: {
        ...state.smartType,
        characters: state.smartType.characters.filter((c) => c !== name),
      },
    })),

  addCustomLocation: (loc) =>
    set((state) => {
      const upper = loc.trim().toUpperCase();
      if (!upper || state.customLocations.includes(upper)) return state;
      const customLocations = [...state.customLocations, upper];
      const locations = Array.from(new Set([...state.smartType.locations, upper]));
      return {
        customLocations,
        smartType: { ...state.smartType, locations },
      };
    }),

  removeCustomLocation: (loc) =>
    set((state) => ({
      customLocations: state.customLocations.filter((l) => l !== loc),
      smartType: {
        ...state.smartType,
        locations: state.smartType.locations.filter((l) => l !== loc),
      },
    })),

  setActiveRibbonTab: (activeRibbonTab) => set({ activeRibbonTab }),
  setRibbonCollapsed: (ribbonCollapsed) => set({ ribbonCollapsed }),
  toggleRibbonCollapsed: () => set((s) => ({ ribbonCollapsed: !s.ribbonCollapsed })),
  setTheme: (theme) => set({ theme }),
  toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
  setPaperSize: (paperSize) => set({ paperSize }),
  setNightPaper: (nightPaper) => set({ nightPaper }),
  setZoom: (zoom) => set({ zoom: Math.min(2, Math.max(0.5, Number(zoom.toFixed(2)))) }),
  setViewMode: (viewMode) => set({ viewMode }),
  setSplitMode: (splitMode) => set({ splitMode }),
  setSplitSecondaryMode: (splitSecondaryMode) => set({ splitSecondaryMode }),
  swapSplitPanes: () => set((s) => ({ splitSwapped: !s.splitSwapped })),
  setShowNavigator: (showNavigator) => set({ showNavigator }),
  toggleNavigator: () => set((s) => ({ showNavigator: !s.showNavigator })),
  setShowNotes: (showNotes) => set({ showNotes }),
  toggleNotes: () => set((s) => ({ showNotes: !s.showNotes })),
  setShowOutlineBar: (showOutlineBar) => set({ showOutlineBar }),
  setShowRulers: (showRulers) => set({ showRulers }),
  setShowSceneNumbers: (showSceneNumbers) => set({ showSceneNumbers }),
  setBoldSceneHeadings: (boldSceneHeadings) => set({ boldSceneHeadings }),
  setRevisionMode: (revisionMode) => set({ revisionMode }),
  setSpellcheck: (spellcheck) => set({ spellcheck }),
  setSmartTypeEnabled: (smartTypeEnabled) => set({ smartTypeEnabled }),
  setAutoFormatEnabled: (autoFormatEnabled) => set({ autoFormatEnabled }),
  setNavigatorTab: (navigatorTab) => set({ navigatorTab }),
  setRightPanelTab: (rightPanelTab) => set({ rightPanelTab }),
  requestFocusSceneNote: () =>
    set((s) => ({
      showNotes: true,
      rightPanelTab: 'notes',
      noteFocusSignal: s.noteFocusSignal + 1,
    })),
  openFindBar: (showReplace = false) => set({ findBarOpen: true, findShowReplace: showReplace }),
  closeFindBar: () => set({ findBarOpen: false }),
  setActiveModal: (activeModal) => set({ activeModal }),
  setRecentFiles: (recentFiles) => set({ recentFiles }),
  pushRecentFile: (entry) =>
    set((state) => {
      const filtered = state.recentFiles.filter((r) => r.path !== entry.path);
      return { recentFiles: [entry, ...filtered].slice(0, 10) };
    }),
  clearRecentFiles: () => set({ recentFiles: [] }),
  setPrintMode: (printMode) => set({ printMode }),
}));
