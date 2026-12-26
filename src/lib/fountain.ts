import type { JSONContent } from '@tiptap/core';
import {
  EMPTY_TITLE_PAGE,
  type ParsedFountainDocument,
  type SceneMetadata,
  type ScreenplayElementType,
  type TitlePageData,
  createEmptyDoc,
  generateNoteId,
} from '../types/screenplay';

const SCENE_HEADING_PREFIX_RE = /^(INT\.?\/EXT\.?|EXT\.?\/INT\.?|I\/E\.?|INT\.|EXT\.|EST\.)(\s+|$)/i;
const TRANSITION_AUTO_RE = /^([A-Z0-9\s\-']+TO:|FADE IN:|FADE OUT\.|FADE TO BLACK\.|CUT TO BLACK\.)$/;
const TITLE_KEY_RE = /^(Title|Credit|Author|Authors|Source|Draft date|Contact|Notes)\s*:\s*(.*)$/i;
const NOTE_LINE_RE = /^\[\[(.*)\]\]$/;

function getNodeText(node: JSONContent): string {
  if (!node.content) return '';
  return node.content
    .map((child) => {
      if (child.type === 'text') return child.text ?? '';
      if (child.type === 'hardBreak') return '\n';
      return getNodeText(child);
    })
    .join('');
}

function makeTextNodes(raw: string): JSONContent[] {
  if (!raw) return [];
  const result: JSONContent[] = [];
  // Basic Fountain inline formatting: ***bold italic***, **bold**, *italic*, _underline_
  const tokenRe = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|_[^_]+_)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRe.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      result.push({ type: 'text', text: raw.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('***') && token.endsWith('***')) {
      result.push({
        type: 'text',
        text: token.slice(3, -3),
        marks: [{ type: 'bold' }, { type: 'italic' }],
      });
    } else if (token.startsWith('**') && token.endsWith('**')) {
      result.push({
        type: 'text',
        text: token.slice(2, -2),
        marks: [{ type: 'bold' }],
      });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      result.push({
        type: 'text',
        text: token.slice(1, -1),
        marks: [{ type: 'italic' }],
      });
    } else if (token.startsWith('_') && token.endsWith('_')) {
      result.push({
        type: 'text',
        text: token.slice(1, -1),
        marks: [{ type: 'underline' }],
      });
    }
    lastIndex = tokenRe.lastIndex;
  }

  if (lastIndex < raw.length) {
    result.push({ type: 'text', text: raw.slice(lastIndex) });
  }
  return result;
}

function serializeInline(node: JSONContent): string {
  if (!node.content) return '';
  return node.content
    .map((child) => {
      if (child.type === 'hardBreak') return '\n';
      if (child.type !== 'text') return serializeInline(child);
      let text = child.text ?? '';
      const marks = child.marks ?? [];
      const hasBold = marks.some((m) => m.type === 'bold');
      const hasItalic = marks.some((m) => m.type === 'italic');
      const hasUnderline = marks.some((m) => m.type === 'underline');
      if (hasUnderline) text = `_${text}_`;
      if (hasBold && hasItalic) text = `***${text}***`;
      else if (hasBold) text = `**${text}**`;
      else if (hasItalic) text = `*${text}*`;
      return text;
    })
    .join('');
}

function isAllCapsCharacterCandidate(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('@')) return true;
  if (SCENE_HEADING_PREFIX_RE.test(trimmed)) return false;
  if (TRANSITION_AUTO_RE.test(trimmed)) return false;
  // Strip optional trailing ^ (dual dialogue) and parenthetical extensions like (V.O.)
  const cleaned = trimmed.replace(/\^$/, '').trim();
  if (!/[A-Z]/.test(cleaned)) return false;
  return cleaned === cleaned.toUpperCase() && !cleaned.endsWith('.');
}

function stripSceneNumber(heading: string): string {
  return heading.replace(/\s*#[^#]+#\s*$/, '').trim();
}

export function parseFountain(rawText: string): ParsedFountainDocument {
  const normalized = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = normalized.split('\n');

  const titlePage: TitlePageData = { ...EMPTY_TITLE_PAGE };
  let startLine = 0;

  // 1. Parse optional Title Page block at top of file
  if (lines.length > 0 && TITLE_KEY_RE.test(lines[0])) {
    let currentKey: keyof TitlePageData | null = null;
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (line.trim() === '') {
        i++;
        break;
      }
      const keyMatch = line.match(TITLE_KEY_RE);
      if (keyMatch) {
        const rawKey = keyMatch[1].toLowerCase();
        const val = keyMatch[2].trim();
        if (rawKey === 'title') currentKey = 'title';
        else if (rawKey === 'credit') currentKey = 'credit';
        else if (rawKey === 'author' || rawKey === 'authors') currentKey = 'author';
        else if (rawKey === 'source') currentKey = 'source';
        else if (rawKey === 'draft date') currentKey = 'draftDate';
        else if (rawKey === 'contact') currentKey = 'contact';
        else if (rawKey === 'notes') currentKey = 'notes';
        if (currentKey) {
          titlePage[currentKey] = val;
        }
      } else if (currentKey && (/^\s{2,}/.test(line) || line.startsWith('\t'))) {
        const extra = line.trim();
        titlePage[currentKey] = titlePage[currentKey]
          ? `${titlePage[currentKey]}\n${extra}`
          : extra;
      } else {
        // Not part of title page
        break;
      }
      i++;
    }
    startLine = i;
  }

  // 2. Parse body blocks
  const blocks: JSONContent[] = [];
  const sceneMetaById: Record<string, SceneMetadata> = {};
  let sceneCounter = 0;
  let activeSceneId: string | null = null;

  let i = startLine;
  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (trimmed === '') {
      i++;
      continue;
    }

    // Scene note / beat marker [[...]]
    const noteMatch = trimmed.match(NOTE_LINE_RE);
    if (noteMatch) {
      const body = noteMatch[1].trim();
      const targetSceneId = activeSceneId ?? 'scene-0';
      if (!sceneMetaById[targetSceneId]) {
        sceneMetaById[targetSceneId] = { notes: [], beat: '' };
      }
      if (/^BEAT:\s*/i.test(body)) {
        sceneMetaById[targetSceneId].beat = body.replace(/^BEAT:\s*/i, '').trim();
      } else if (body.length > 0) {
        sceneMetaById[targetSceneId].notes.push({
          id: generateNoteId(),
          text: body,
        });
      }
      i++;
      continue;
    }

    // Centered / General: > text <
    if (trimmed.startsWith('>') && trimmed.endsWith('<') && trimmed.length >= 2) {
      const centeredText = trimmed.slice(1, -1).trim();
      blocks.push({
        type: 'general',
        attrs: { align: 'center' },
        content: makeTextNodes(centeredText),
      });
      i++;
      continue;
    }

    // Forced Transition: > TRANSITION
    if (trimmed.startsWith('>')) {
      const transText = trimmed.slice(1).trim();
      blocks.push({
        type: 'transition',
        content: makeTextNodes(transText),
      });
      i++;
      continue;
    }

    // Forced Action: !text
    if (trimmed.startsWith('!')) {
      blocks.push({
        type: 'action',
        content: makeTextNodes(trimmed.slice(1).trimStart()),
      });
      i++;
      continue;
    }

    // Forced Scene Heading (.HEADING) or Natural Scene Heading (INT./EXT.)
    const isForcedScene = trimmed.startsWith('.') && !trimmed.startsWith('..') && trimmed.length > 1;
    const isNaturalScene = SCENE_HEADING_PREFIX_RE.test(trimmed);
    if (isForcedScene || isNaturalScene) {
      sceneCounter++;
      const sceneId = `scene-${sceneCounter}`;
      activeSceneId = sceneId;
      if (!sceneMetaById[sceneId]) {
        sceneMetaById[sceneId] = { notes: [], beat: '' };
      }
      const cleanHeading = stripSceneNumber(isForcedScene ? trimmed.slice(1).trim() : trimmed);
      blocks.push({
        type: 'sceneHeading',
        attrs: { sceneId },
        content: makeTextNodes(cleanHeading.toUpperCase()),
      });
      i++;
      continue;
    }

    // Natural Transition (CUT TO:, FADE OUT., etc. surrounded by blank lines or standalone)
    const prevBlank = i === startLine || lines[i - 1].trim() === '';
    const nextBlank = i + 1 >= lines.length || lines[i + 1].trim() === '';
    if (prevBlank && nextBlank && TRANSITION_AUTO_RE.test(trimmed)) {
      blocks.push({
        type: 'transition',
        content: makeTextNodes(trimmed),
      });
      i++;
      continue;
    }

    // Character + Dialogue / Parenthetical block
    const hasNextNonBlank = i + 1 < lines.length && lines[i + 1].trim() !== '';
    if (prevBlank && hasNextNonBlank && isAllCapsCharacterCandidate(trimmed)) {
      const isDual = trimmed.endsWith('^');
      const charText = trimmed.startsWith('@')
        ? trimmed.slice(1).replace(/\s*\^$/, '').trim()
        : trimmed.replace(/\s*\^$/, '').trim();
      blocks.push({
        type: 'character',
        attrs: isDual ? { dualDialogue: true } : undefined,
        content: makeTextNodes(charText),
      });
      i++;

      // Consume subsequent dialogue & parenthetical lines until blank line
      let dialogueBuffer: string[] = [];
      const flushDialogue = () => {
        if (dialogueBuffer.length > 0) {
          blocks.push({
            type: 'dialogue',
            attrs: isDual ? { dualDialogue: true } : undefined,
            content: makeTextNodes(dialogueBuffer.join(' ')),
          });
          dialogueBuffer = [];
        }
      };

      while (i < lines.length && lines[i].trim() !== '') {
        const dLine = lines[i].trim();
        const inlineNote = dLine.match(NOTE_LINE_RE);
        if (inlineNote) {
          const targetId = activeSceneId ?? 'scene-0';
          if (!sceneMetaById[targetId]) {
            sceneMetaById[targetId] = { notes: [], beat: '' };
          }
          sceneMetaById[targetId].notes.push({
            id: generateNoteId(),
            text: inlineNote[1].trim(),
          });
          i++;
          continue;
        }
        if (dLine.startsWith('(') && dLine.endsWith(')')) {
          flushDialogue();
          blocks.push({
            type: 'parenthetical',
            attrs: isDual ? { dualDialogue: true } : undefined,
            content: makeTextNodes(dLine),
          });
        } else {
          dialogueBuffer.push(dLine);
        }
        i++;
      }
      flushDialogue();
      continue;
    }

    // Default: Action paragraph (collect contiguous non-blank lines that aren't special markers)
    const actionLines: string[] = [rawLine.trimEnd()];
    i++;
    while (i < lines.length && lines[i].trim() !== '') {
      const nextTrimmed = lines[i].trim();
      if (
        NOTE_LINE_RE.test(nextTrimmed) ||
        SCENE_HEADING_PREFIX_RE.test(nextTrimmed) ||
        (nextTrimmed.startsWith('.') && !nextTrimmed.startsWith('..')) ||
        nextTrimmed.startsWith('>')
      ) {
        break;
      }
      actionLines.push(lines[i].trimEnd());
      i++;
    }
    blocks.push({
      type: 'action',
      content: makeTextNodes(actionLines.join(' ')),
    });
  }

  if (blocks.length === 0) {
    return {
      titlePage,
      doc: createEmptyDoc(),
      sceneMetaById,
    };
  }

  return {
    titlePage,
    doc: {
      type: 'doc',
      content: blocks,
    },
    sceneMetaById,
  };
}

function formatTitleField(label: string, value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parts = trimmed.split('\n');
  if (parts.length === 1) {
    return `${label}: ${parts[0]}`;
  }
  return `${label}:\n${parts.map((p) => `   ${p}`).join('\n')}`;
}

export function serializeFountain(
  doc: JSONContent,
  titlePage: TitlePageData,
  sceneMetaById: Record<string, SceneMetadata> = {}
): string {
  const sections: string[] = [];

  // 1. Serialize Title Page only if at least one substantive field is filled
  const hasTitleMetadata = Boolean(
    titlePage.title.trim() ||
      titlePage.author.trim() ||
      titlePage.source.trim() ||
      titlePage.draftDate.trim() ||
      titlePage.contact.trim() ||
      titlePage.notes.trim()
  );

  if (hasTitleMetadata) {
    const titleLines: string[] = [];
    const fields: Array<[string, string]> = [
      ['Title', titlePage.title],
      ['Credit', titlePage.credit],
      ['Author', titlePage.author],
      ['Source', titlePage.source],
      ['Draft date', titlePage.draftDate],
      ['Contact', titlePage.contact],
      ['Notes', titlePage.notes],
    ];
    for (const [label, value] of fields) {
      const formatted = formatTitleField(label, value);
      if (formatted) titleLines.push(formatted);
    }
    if (titleLines.length > 0) {
      sections.push(titleLines.join('\n'));
    }
  }

  // 2. Serialize body nodes
  const nodes = doc.content ?? [];
  const bodyLines: string[] = [];

  for (let idx = 0; idx < nodes.length; idx++) {
    const node = nodes[idx];
    const type = node.type as ScreenplayElementType;
    const text = serializeInline(node).trim();
    const prevType = idx > 0 ? (nodes[idx - 1].type as ScreenplayElementType) : null;

    if (!text && type !== 'sceneHeading') {
      continue;
    }

    const pushBlankIfNeeded = () => {
      if (bodyLines.length > 0 && bodyLines[bodyLines.length - 1] !== '') {
        bodyLines.push('');
      }
    };

    if (type === 'sceneHeading') {
      pushBlankIfNeeded();
      const upper = text.toUpperCase();
      if (upper) {
        if (SCENE_HEADING_PREFIX_RE.test(upper)) {
          bodyLines.push(upper);
        } else {
          bodyLines.push(`.${upper}`);
        }
      }
      // Emit attached beat & notes for this scene
      const sceneId = typeof node.attrs?.sceneId === 'string' ? node.attrs.sceneId : null;
      if (sceneId && sceneMetaById[sceneId]) {
        const meta = sceneMetaById[sceneId];
        if (meta.beat.trim()) {
          bodyLines.push(`[[BEAT: ${meta.beat.trim()}]]`);
        }
        for (const note of meta.notes) {
          if (note.text.trim()) {
            bodyLines.push(`[[${note.text.trim()}]]`);
          }
        }
      }
    } else if (type === 'action') {
      pushBlankIfNeeded();
      // Force action with ! if plain text would otherwise be misread as scene heading or transition
      const plain = getNodeText(node).trim();
      if (
        SCENE_HEADING_PREFIX_RE.test(plain) ||
        TRANSITION_AUTO_RE.test(plain) ||
        plain.startsWith('>')
      ) {
        bodyLines.push(`!${text}`);
      } else {
        bodyLines.push(text);
      }
    } else if (type === 'character') {
      pushBlankIfNeeded();
      const upper = text.toUpperCase();
      const dualSuffix = node.attrs?.dualDialogue ? ' ^' : '';
      if (isAllCapsCharacterCandidate(upper)) {
        bodyLines.push(`${upper}${dualSuffix}`);
      } else {
        bodyLines.push(`@${upper}${dualSuffix}`);
      }
    } else if (type === 'parenthetical') {
      if (prevType !== 'character' && prevType !== 'dialogue' && prevType !== 'parenthetical') {
        pushBlankIfNeeded();
      }
      const wrapped = text.startsWith('(') && text.endsWith(')') ? text : `(${text.replace(/^\(|\)$/g, '')})`;
      bodyLines.push(wrapped);
    } else if (type === 'dialogue') {
      if (prevType !== 'character' && prevType !== 'parenthetical' && prevType !== 'dialogue') {
        pushBlankIfNeeded();
      }
      bodyLines.push(text);
    } else if (type === 'transition') {
      pushBlankIfNeeded();
      const upper = text.toUpperCase();
      if (TRANSITION_AUTO_RE.test(upper)) {
        bodyLines.push(upper);
      } else {
        bodyLines.push(`> ${upper}`);
      }
    } else if (type === 'general') {
      pushBlankIfNeeded();
      bodyLines.push(`> ${text} <`);
    }
  }

  if (bodyLines.length > 0) {
    sections.push(bodyLines.join('\n'));
  }

  return sections.join('\n\n') + (sections.length > 0 ? '\n' : '');
}
