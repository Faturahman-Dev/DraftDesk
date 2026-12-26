import { Extension, type Editor } from '@tiptap/core';
import { TextSelection } from '@tiptap/pm/state';
import { type ScreenplayElementType, generateSceneId } from '../../types/screenplay';

export interface SmartTypeKeyBridge {
  isOpen: () => boolean;
  onArrowDown: () => boolean;
  onArrowUp: () => boolean;
  onAccept: () => boolean;
  onDismiss: () => boolean;
}

let activeSmartTypeBridge: SmartTypeKeyBridge | null = null;

export function registerSmartTypeKeyBridge(bridge: SmartTypeKeyBridge | null): void {
  activeSmartTypeBridge = bridge;
}

const TAB_TRANSITIONS: Record<ScreenplayElementType, ScreenplayElementType> = {
  action: 'character',
  character: 'parenthetical',
  dialogue: 'parenthetical',
  parenthetical: 'dialogue',
  sceneHeading: 'transition',
  transition: 'sceneHeading',
  general: 'action',
};

const SHIFT_TAB_TRANSITIONS: Record<ScreenplayElementType, ScreenplayElementType> = {
  dialogue: 'character',
  parenthetical: 'character',
  character: 'action',
  action: 'general',
  general: 'sceneHeading',
  sceneHeading: 'action',
  transition: 'sceneHeading',
};

function handleScreenplayEnter(editor: Editor): boolean {
  if (activeSmartTypeBridge?.isOpen()) {
    return activeSmartTypeBridge.onAccept();
  }

  const { state, view } = editor;
  const { selection, schema } = state;
  const { $from } = selection;

  if ($from.depth < 1) return false;

  const blockPos = $from.before(1);
  const currentNode = $from.node(1);
  const currentType = currentNode.type.name as ScreenplayElementType;
  const text = currentNode.textContent;
  const isEmpty = text.trim() === '';

  // Empty-line smart transitions specified in plan.md Section 4B
  if (isEmpty && currentType === 'dialogue') {
    return editor.commands.setScreenplayElement('action');
  }

  if (isEmpty && currentType === 'action') {
    return editor.commands.setScreenplayElement('character');
  }

  if (isEmpty && currentType === 'character') {
    return editor.commands.setScreenplayElement('action');
  }

  if (isEmpty && currentType === 'sceneHeading') {
    return editor.commands.setScreenplayElement('action');
  }

  if (currentType === 'parenthetical' && (isEmpty || text.trim() === '()')) {
    return editor.commands.setScreenplayElement('dialogue');
  }

  // Determine the next block type according to the screenplay state machine
  let nextType: ScreenplayElementType = 'action';
  switch (currentType) {
    case 'sceneHeading':
      nextType = 'action';
      break;
    case 'action':
      nextType = 'action';
      break;
    case 'character':
      nextType = 'dialogue';
      break;
    case 'parenthetical':
      nextType = 'dialogue';
      break;
    case 'dialogue':
      nextType = 'character';
      break;
    case 'transition':
      nextType = 'sceneHeading';
      break;
    case 'general':
      nextType = 'action';
      break;
  }

  const nextNodeType = schema.nodes[nextType];
  if (!nextNodeType) return false;

  const tr = state.tr;
  const blockEnd = blockPos + currentNode.nodeSize;

  // If leaving parenthetical, ensure closing parenthesis exists
  if (currentType === 'parenthetical') {
    const trimmed = text.trim();
    if (trimmed && (!trimmed.startsWith('(') || !trimmed.endsWith(')'))) {
      const cleaned = trimmed.replace(/^\(|\)$/g, '');
      tr.insertText(`(${cleaned})`, blockPos + 1, blockPos + 1 + currentNode.content.size);
    }
    const afterPos = tr.mapping.map(blockEnd);
    const created = nextNodeType.create();
    tr.insert(afterPos, created);
    tr.setSelection(TextSelection.create(tr.doc, afterPos + 1));
    view.dispatch(tr.scrollIntoView());
    return true;
  }

  // If caret is at the end of current block (most common writing flow), append fresh next block
  const atEnd = selection.empty && $from.parentOffset === currentNode.content.size;
  if (atEnd) {
    const attrs = nextType === 'sceneHeading' ? { sceneId: generateSceneId() } : undefined;
    const created = nextNodeType.create(attrs);
    tr.insert(blockEnd, created);
    tr.setSelection(TextSelection.create(tr.doc, blockEnd + 1));
    view.dispatch(tr.scrollIntoView());
    return true;
  }

  // Otherwise split block cleanly at caret and convert second half to nextType
  const attrs = nextType === 'sceneHeading' ? { sceneId: generateSceneId() } : undefined;
  tr.deleteSelection();
  tr.split(tr.selection.from, 1, [{ type: nextNodeType, attrs }]);
  view.dispatch(tr.scrollIntoView());
  return true;
}

function handleScreenplayTab(editor: Editor, reverse: boolean): boolean {
  if (!reverse && activeSmartTypeBridge?.isOpen()) {
    return activeSmartTypeBridge.onAccept();
  }

  const { $from } = editor.state.selection;
  if ($from.depth < 1) return false;

  const currentType = $from.node(1).type.name as ScreenplayElementType;
  const target = reverse ? SHIFT_TAB_TRANSITIONS[currentType] : TAB_TRANSITIONS[currentType];
  if (!target) return false;

  return editor.commands.setScreenplayElement(target);
}

export const ScreenplayKeymap = Extension.create({
  name: 'screenplayKeymap',
  priority: 1000,

  addKeyboardShortcuts() {
    return {
      Enter: () => handleScreenplayEnter(this.editor),
      Tab: () => handleScreenplayTab(this.editor, false),
      'Shift-Tab': () => handleScreenplayTab(this.editor, true),
      ArrowDown: () => {
        if (activeSmartTypeBridge?.isOpen()) {
          return activeSmartTypeBridge.onArrowDown();
        }
        return false;
      },
      ArrowUp: () => {
        if (activeSmartTypeBridge?.isOpen()) {
          return activeSmartTypeBridge.onArrowUp();
        }
        return false;
      },
      Escape: () => {
        if (activeSmartTypeBridge?.isOpen()) {
          return activeSmartTypeBridge.onDismiss();
        }
        return false;
      },
      'Mod-1': () => this.editor.commands.setScreenplayElement('sceneHeading'),
      'Mod-2': () => this.editor.commands.setScreenplayElement('action'),
      'Mod-3': () => this.editor.commands.setScreenplayElement('character'),
      'Mod-4': () => this.editor.commands.setScreenplayElement('parenthetical'),
      'Mod-5': () => this.editor.commands.setScreenplayElement('dialogue'),
      'Mod-6': () => this.editor.commands.setScreenplayElement('transition'),
      'Mod-7': () => this.editor.commands.setScreenplayElement('general'),
      'Mod-d': () => this.editor.commands.toggleDualDialogue(),
      'Shift-F3': () => this.editor.commands.cycleSelectionCase(),
    };
  },
});
