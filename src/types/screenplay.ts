import type { JSONContent } from '@tiptap/core';

export type ScreenplayElementType =
  | 'sceneHeading'
  | 'action'
  | 'character'
  | 'parenthetical'
  | 'dialogue'
  | 'transition'
  | 'general';

export interface ElementMeta {
  type: ScreenplayElementType;
  label: string;
  shortLabel: string;
  shortcut: string;
  shortcutNumber: number;
  uppercase?: boolean;
  placeholder: string;
}

export const SCREENPLAY_ELEMENTS: ElementMeta[] = [
  {
    type: 'sceneHeading',
    label: 'Scene Heading',
    shortLabel: 'Scene',
    shortcut: 'Ctrl+1',
    shortcutNumber: 1,
    uppercase: true,
    placeholder: 'INT. LOCATION - DAY',
  },
  {
    type: 'action',
    label: 'Action',
    shortLabel: 'Action',
    shortcut: 'Ctrl+2',
    shortcutNumber: 2,
    placeholder: 'Describe the action on screen...',
  },
  {
    type: 'character',
    label: 'Character',
    shortLabel: 'Character',
    shortcut: 'Ctrl+3',
    shortcutNumber: 3,
    uppercase: true,
    placeholder: 'CHARACTER NAME',
  },
  {
    type: 'parenthetical',
    label: 'Parenthetical',
    shortLabel: 'Paren.',
    shortcut: 'Ctrl+4',
    shortcutNumber: 4,
    placeholder: '(quietly)',
  },
  {
    type: 'dialogue',
    label: 'Dialogue',
    shortLabel: 'Dialogue',
    shortcut: 'Ctrl+5',
    shortcutNumber: 5,
    placeholder: 'Spoken dialogue...',
  },
  {
    type: 'transition',
    label: 'Transition',
    shortLabel: 'Transition',
    shortcut: 'Ctrl+6',
    shortcutNumber: 6,
    uppercase: true,
    placeholder: 'CUT TO:',
  },
  {
    type: 'general',
    label: 'General / Centered',
    shortLabel: 'Centered',
    shortcut: 'Ctrl+7',
    shortcutNumber: 7,
    placeholder: 'Centered or general text...',
  },
];

export const ELEMENT_LABEL_MAP: Record<ScreenplayElementType, string> = {
  sceneHeading: 'Scene Heading',
  action: 'Action',
  character: 'Character',
  parenthetical: 'Parenthetical',
  dialogue: 'Dialogue',
  transition: 'Transition',
  general: 'General / Centered',
};

export interface TitlePageData {
  title: string;
  credit: string;
  author: string;
  source: string;
  draftDate: string;
  contact: string;
  notes: string;
}

export const EMPTY_TITLE_PAGE: TitlePageData = {
  title: '',
  credit: 'Written by',
  author: '',
  source: '',
  draftDate: '',
  contact: '',
  notes: '',
};

export interface SceneNote {
  id: string;
  text: string;
}

export interface RichSceneNote {
  html: string;
  updatedAt: string;
}

export interface SceneBreakdown {
  props: string;
  cast: string;
  wardrobe: string;
  sfx: string;
}

export const EMPTY_SCENE_BREAKDOWN: SceneBreakdown = {
  props: '',
  cast: '',
  wardrobe: '',
  sfx: '',
};

export interface SceneMetadata {
  notes: SceneNote[];
  beat: string;
}

export interface SceneItem {
  id: string;
  sceneNumber: number;
  heading: string;
  blockIndex: number;
  endBlockIndex: number;
  pos: number;
  pageNumber: number;
  lineCount: number;
  beat: string;
  notes: SceneNote[];
}

export interface CharacterStat {
  name: string;
  dialogueCount: number;
  sceneCount: number;
  firstPos: number;
  positions: number[];
}

export interface ScriptStats {
  pageCount: number;
  estimatedMinutes: number;
  sceneCount: number;
  wordCount: number;
  dialogueBlocks: number;
  actionBlocks: number;
  characterCount: number;
}

/* Shot List Types (Enhancement Spec Section 2B) */
export type ShotSize =
  | 'EWS'
  | 'WS'
  | 'FS'
  | 'MS'
  | 'MCU'
  | 'CU'
  | 'ECU'
  | 'OTS'
  | 'POV'
  | 'TWO_SHOT'
  | 'INSERT';

export type CameraAngle =
  | 'EYE_LEVEL'
  | 'HIGH'
  | 'LOW'
  | 'DUTCH'
  | 'OVERHEAD'
  | 'BIRD_EYE'
  | 'WORM_EYE';

export type CameraMovement =
  | 'STATIC'
  | 'PAN'
  | 'TILT'
  | 'DOLLY_IN'
  | 'DOLLY_OUT'
  | 'TRACKING'
  | 'HANDHELD'
  | 'GIMBAL'
  | 'CRANE'
  | 'ZOOM';

export type ShotStatus = 'PLANNED' | 'SETUP' | 'DONE' | 'CUT';

export interface ShotItem {
  id: string;
  sceneId: string;
  shotNumber: string;
  description: string;
  shotSize: ShotSize;
  angle: CameraAngle;
  movement: CameraMovement;
  lens?: string;
  subject?: string;
  audio?: string;
  equipment?: string;
  durationSec?: number;
  status: ShotStatus;
  notes?: string;
  referenceImage?: string;
  order: number;
}

export const SHOT_SIZE_OPTIONS: Array<{ value: ShotSize; label: string }> = [
  { value: 'EWS', label: 'EWS (Extreme Wide)' },
  { value: 'WS', label: 'WS (Wide Shot)' },
  { value: 'FS', label: 'FS (Full Shot)' },
  { value: 'MS', label: 'MS (Medium Shot)' },
  { value: 'MCU', label: 'MCU (Med. Close-Up)' },
  { value: 'CU', label: 'CU (Close-Up)' },
  { value: 'ECU', label: 'ECU (Extreme CU)' },
  { value: 'OTS', label: 'OTS (Over Shoulder)' },
  { value: 'POV', label: 'POV (Point of View)' },
  { value: 'TWO_SHOT', label: 'Two-Shot' },
  { value: 'INSERT', label: 'Insert' },
];

export const CAMERA_ANGLE_OPTIONS: Array<{ value: CameraAngle; label: string }> = [
  { value: 'EYE_LEVEL', label: 'Eye Level' },
  { value: 'HIGH', label: 'High Angle' },
  { value: 'LOW', label: 'Low Angle' },
  { value: 'DUTCH', label: 'Dutch Tilt' },
  { value: 'OVERHEAD', label: 'Overhead' },
  { value: 'BIRD_EYE', label: "Bird's Eye" },
  { value: 'WORM_EYE', label: "Worm's Eye" },
];

export const CAMERA_MOVEMENT_OPTIONS: Array<{ value: CameraMovement; label: string }> = [
  { value: 'STATIC', label: 'Static' },
  { value: 'PAN', label: 'Pan' },
  { value: 'TILT', label: 'Tilt' },
  { value: 'DOLLY_IN', label: 'Dolly In' },
  { value: 'DOLLY_OUT', label: 'Dolly Out' },
  { value: 'TRACKING', label: 'Tracking' },
  { value: 'HANDHELD', label: 'Handheld' },
  { value: 'GIMBAL', label: 'Gimbal' },
  { value: 'CRANE', label: 'Crane' },
  { value: 'ZOOM', label: 'Zoom' },
];

export const SHOT_STATUS_OPTIONS: Array<{ value: ShotStatus; label: string }> = [
  { value: 'PLANNED', label: 'Planned' },
  { value: 'SETUP', label: 'Setup' },
  { value: 'DONE', label: 'Done' },
  { value: 'CUT', label: 'Cut' },
];

/* Beat Board Idea Cards */
export type BeatActColumn = 'act1' | 'act2' | 'act3' | 'unassigned';
export type BeatCardColor = 'neutral' | 'blue' | 'amber' | 'green' | 'rose';

export interface BeatBoardCard {
  id: string;
  title: string;
  body: string;
  act: BeatActColumn;
  color: BeatCardColor;
  sceneId?: string;
}

/* Ribbon & Workspace Modes */
export type RibbonTabKey =
  | 'home'
  | 'file'
  | 'edit'
  | 'view'
  | 'format'
  | 'insert'
  | 'document'
  | 'tools'
  | 'production'
  | 'help';

export type PaperSize = 'letter' | 'a4';
export type ThemeMode = 'light' | 'dark';
export type ViewMode = 'page' | 'draft' | 'sceneView' | 'cards' | 'beatBoard' | 'shotList';
export type SplitMode = 'none' | 'vertical' | 'horizontal';
export type SplitSecondaryMode = 'script' | 'shotList' | 'sceneView' | 'cards';
export type RightPanelTab = 'notes' | 'shots' | 'breakdown';
export type SaveStatus = 'saved' | 'unsaved' | 'saving' | 'error';
export type PrintMode = 'script' | 'shotlist';

export interface ScriptSidecarMeta {
  version: 1;
  scriptFile: string;
  sceneNotes: Record<string, RichSceneNote>;
  sceneBeats: Record<string, string>;
  shotLists: Record<string, ShotItem[]>;
  sceneBreakdowns: Record<string, SceneBreakdown>;
  beatBoardCards: BeatBoardCard[];
  uiPreferences?: {
    ribbonCollapsed: boolean;
    activeTab: RibbonTabKey;
  };
}

export interface RecentFileEntry {
  path: string;
  name: string;
  lastOpened: string;
  cachedContent?: string;
}

export interface AppConfig {
  recentFiles: RecentFileEntry[];
  theme: ThemeMode;
  paperSize: PaperSize;
  nightPaper: boolean;
  zoom: number;
  showSceneNumbers: boolean;
  spellcheck: boolean;
  smartTypeEnabled: boolean;
  autoFormatEnabled: boolean;
  ribbonCollapsed: boolean;
  boldSceneHeadings: boolean;
  showRulers: boolean;
}

export interface AutosaveSnapshot {
  filePath: string | null;
  fileName: string;
  content: string;
  savedAt: string;
}

export interface ParsedFountainDocument {
  titlePage: TitlePageData;
  doc: JSONContent;
  sceneMetaById: Record<string, SceneMetadata>;
}

export interface SmartTypeLists {
  characters: string[];
  locations: string[];
  timesOfDay: string[];
  extensions: string[];
}

export function createEmptyDoc(): JSONContent {
  return {
    type: 'doc',
    content: [
      {
        type: 'sceneHeading',
        attrs: { sceneId: 'scene-1' },
        content: [],
      },
    ],
  };
}

export function generateSceneId(): string {
  return `scene-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function generateNoteId(): string {
  return `note-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function generateShotId(): string {
  return `shot-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function generateBeatCardId(): string {
  return `beat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
