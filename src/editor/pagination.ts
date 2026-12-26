import type { Editor } from '@tiptap/core';
import type { Node as ProseMirrorNode } from '@tiptap/pm/model';
import { TextSelection } from '@tiptap/pm/state';
import type {
  PaperSize,
  SceneItem,
  SceneMetadata,
  ScreenplayElementType,
  ScriptStats,
} from '../types/screenplay';

// Standard 12pt Courier Prime character widths per line for each screenplay element
const CHARS_PER_LINE: Record<ScreenplayElementType, number> = {
  sceneHeading: 60,
  action: 60,
  character: 38,
  parenthetical: 30,
  dialogue: 35,
  transition: 60,
  general: 60,
};

// Standard vertical top spacing (in lines) before each block
const TOP_MARGIN_LINES: Record<ScreenplayElementType, number> = {
  sceneHeading: 2,
  action: 1,
  character: 1,
  parenthetical: 0,
  dialogue: 0,
  transition: 1,
  general: 1,
};

export function getLinesPerPage(paperSize: PaperSize): number {
  return paperSize === 'a4' ? 58 : 54;
}

export function estimateBlockLines(
  type: ScreenplayElementType,
  text: string,
  isFirstBlock: boolean
): number {
  const maxChars = CHARS_PER_LINE[type] ?? 60;
  const topLines = isFirstBlock ? 0 : (TOP_MARGIN_LINES[type] ?? 1);
  const trimmed = text.trim();
  if (!trimmed) {
    return topLines + 1;
  }
  const paragraphs = trimmed.split('\n');
  let wrappedLines = 0;
  for (const para of paragraphs) {
    wrappedLines += Math.max(1, Math.ceil(para.length / maxChars));
  }
  return topLines + wrappedLines;
}

export interface PaginationSnapshot {
  scenes: SceneItem[];
  stats: ScriptStats;
  blockPages: number[];
}

export function analyzeDocumentPagination(
  doc: ProseMirrorNode,
  paperSize: PaperSize,
  sceneMetaById: Record<string, SceneMetadata>
): PaginationSnapshot {
  const linesPerPage = getLinesPerPage(paperSize);
  const scenes: SceneItem[] = [];
  const blockPages: number[] = [];

  let cumulativeLines = 0;
  let wordCount = 0;
  let dialogueBlocks = 0;
  let actionBlocks = 0;
  const uniqueChars = new Set<string>();

  let currentScene: SceneItem | null = null;
  let sceneLinesAccum = 0;

  doc.forEach((node, offset, index) => {
    const type = (node.type.name as ScreenplayElementType) || 'action';
    const text = node.textContent;
    const lines = estimateBlockLines(type, text, index === 0);

    const trimmed = text.trim();
    if (trimmed) {
      wordCount += trimmed.split(/\s+/).length;
    }

    if (type === 'dialogue') dialogueBlocks++;
    if (type === 'action') actionBlocks++;
    if (type === 'character' && trimmed) {
      uniqueChars.add(trimmed.replace(/\s*\([^)]*\)\s*/g, '').trim().toUpperCase());
    }

    const pageNumber = Math.max(1, Math.floor(cumulativeLines / linesPerPage) + 1);
    blockPages.push(pageNumber);

    const isBlankStarterDoc = doc.childCount === 1 && trimmed === '';
    if (type === 'sceneHeading' && !isBlankStarterDoc) {
      if (currentScene) {
        currentScene.endBlockIndex = index - 1;
        currentScene.lineCount = sceneLinesAccum;
      }
      const sceneId = (node.attrs?.sceneId as string) || `scene-${scenes.length + 1}`;
      const meta = sceneMetaById[sceneId];
      currentScene = {
        id: sceneId,
        sceneNumber: scenes.length + 1,
        heading: trimmed.toUpperCase() || 'UNTITLED SCENE',
        blockIndex: index,
        endBlockIndex: index,
        pos: offset + 1,
        pageNumber,
        lineCount: lines,
        beat: meta?.beat ?? '',
        notes: meta?.notes ?? [],
      };
      scenes.push(currentScene);
      sceneLinesAccum = lines;
    } else if (currentScene) {
      sceneLinesAccum += lines;
    }

    cumulativeLines += lines;
  });

  if (currentScene) {
    (currentScene as SceneItem).endBlockIndex = doc.childCount - 1;
    (currentScene as SceneItem).lineCount = sceneLinesAccum;
  }

  const pageCount = Math.max(1, Math.ceil(Math.max(1, cumulativeLines) / linesPerPage));

  return {
    scenes,
    blockPages,
    stats: {
      pageCount,
      estimatedMinutes: pageCount,
      sceneCount: scenes.length,
      wordCount,
      dialogueBlocks,
      actionBlocks,
      characterCount: uniqueChars.size,
    },
  };
}

export function getPageAtSelection(doc: ProseMirrorNode, pos: number, paperSize: PaperSize): number {
  const linesPerPage = getLinesPerPage(paperSize);
  let cumulativeLines = 0;
  let currentPage = 1;

  doc.forEach((node, offset, index) => {
    const blockStart = offset;
    const blockEnd = offset + node.nodeSize;
    const type = (node.type.name as ScreenplayElementType) || 'action';
    const lines = estimateBlockLines(type, node.textContent, index === 0);

    if (pos >= blockStart && pos <= blockEnd) {
      currentPage = Math.max(1, Math.floor(cumulativeLines / linesPerPage) + 1);
    }
    cumulativeLines += lines;
  });

  return currentPage;
}

/**
 * Atomically moves an entire scene (its heading + all following blocks until the next scene heading)
 * to another scene slot in one undoable ProseMirror transaction.
 */
export function reorderSceneInEditor(
  editor: Editor,
  fromSceneIndex: number,
  toSceneIndex: number
): boolean {
  if (fromSceneIndex === toSceneIndex) return false;

  const { state, view } = editor;
  const blocks: ProseMirrorNode[] = [];
  state.doc.forEach((node) => blocks.push(node));

  // Partition document into optional preamble (blocks before first sceneHeading) + scene chunks
  const preamble: ProseMirrorNode[] = [];
  const sceneChunks: ProseMirrorNode[][] = [];

  for (const block of blocks) {
    if (block.type.name === 'sceneHeading') {
      sceneChunks.push([block]);
    } else if (sceneChunks.length === 0) {
      preamble.push(block);
    } else {
      sceneChunks[sceneChunks.length - 1].push(block);
    }
  }

  if (
    fromSceneIndex < 0 ||
    fromSceneIndex >= sceneChunks.length ||
    toSceneIndex < 0 ||
    toSceneIndex >= sceneChunks.length
  ) {
    return false;
  }

  const [moved] = sceneChunks.splice(fromSceneIndex, 1);
  sceneChunks.splice(toSceneIndex, 0, moved);

  const reorderedNodes = [...preamble, ...sceneChunks.flat()];
  const newDoc = state.schema.nodes.doc.create(null, reorderedNodes);
  const tr = state.tr.replaceWith(0, state.doc.content.size, newDoc.content);

  // Move cursor to the moved scene's heading
  let targetPos = 1;
  let seenScenes = 0;
  tr.doc.forEach((node, offset) => {
    if (node.type.name === 'sceneHeading') {
      if (seenScenes === toSceneIndex) {
        targetPos = offset + 1;
      }
      seenScenes++;
    }
  });

  tr.setSelection(TextSelection.create(tr.doc, Math.min(targetPos, tr.doc.content.size)));
  view.dispatch(tr.scrollIntoView());
  return true;
}
