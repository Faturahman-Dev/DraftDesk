import { Extension, Mark, Node, mergeAttributes } from '@tiptap/core';
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { useScriptStore } from '../../store/useScriptStore';
import {
  SCREENPLAY_ELEMENTS,
  type ScreenplayElementType,
  generateSceneId,
} from '../../types/screenplay';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    screenplayCommands: {
      setScreenplayElement: (elementType: ScreenplayElementType) => ReturnType;
      toggleGeneralAlign: () => ReturnType;
      toggleDualDialogue: () => ReturnType;
      cycleSelectionCase: () => ReturnType;
      clearRevisionMarks: () => ReturnType;
    };
    underline: {
      toggleUnderline: () => ReturnType;
    };
  }
}

export const ScreenplayDocument = Node.create({
  name: 'doc',
  topNode: true,
  content: 'screenplayBlock+',
});

export const UnderlineMark = Mark.create({
  name: 'underline',
  parseHTML() {
    return [{ tag: 'u' }, { style: 'text-decoration=underline' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['u', mergeAttributes(HTMLAttributes), 0];
  },
  addCommands() {
    return {
      toggleUnderline:
        () =>
        ({ commands }) => {
          return commands.toggleMark(this.name);
        },
    };
  },
  addKeyboardShortcuts() {
    return {
      'Mod-u': () => this.editor.commands.toggleUnderline(),
    };
  },
});

const revisedAttr = {
  revised: {
    default: false,
    parseHTML: (el: HTMLElement) => el.getAttribute('data-revised') === 'true',
    renderHTML: (attrs: Record<string, unknown>) =>
      attrs.revised ? { 'data-revised': 'true' } : {},
  },
};

const dualDialogueAttr = {
  dualDialogue: {
    default: false,
    parseHTML: (el: HTMLElement) => el.getAttribute('data-dual-dialogue') === 'true',
    renderHTML: (attrs: Record<string, unknown>) =>
      attrs.dualDialogue ? { 'data-dual-dialogue': 'true' } : {},
  },
};

export const SceneHeadingNode = Node.create({
  name: 'sceneHeading',
  group: 'screenplayBlock',
  content: 'inline*',
  defining: true,

  addAttributes() {
    return {
      ...revisedAttr,
      sceneId: {
        default: null,
        parseHTML: (el) => el.getAttribute('data-scene-id'),
        renderHTML: (attrs) => (attrs.sceneId ? { 'data-scene-id': attrs.sceneId } : {}),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-element="sceneHeading"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-element': 'sceneHeading',
        class: 'script-block node-scene-heading',
      }),
      0,
    ];
  },
});

export const ActionNode = Node.create({
  name: 'action',
  group: 'screenplayBlock',
  content: 'inline*',
  defining: true,

  addAttributes() {
    return { ...revisedAttr };
  },

  parseHTML() {
    return [{ tag: 'div[data-element="action"]' }, { tag: 'p' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-element': 'action',
        class: 'script-block node-action',
      }),
      0,
    ];
  },
});

export const CharacterNode = Node.create({
  name: 'character',
  group: 'screenplayBlock',
  content: 'inline*',
  defining: true,

  addAttributes() {
    return {
      ...revisedAttr,
      ...dualDialogueAttr,
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-element="character"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-element': 'character',
        class: 'script-block node-character',
      }),
      0,
    ];
  },
});

export const ParentheticalNode = Node.create({
  name: 'parenthetical',
  group: 'screenplayBlock',
  content: 'inline*',
  defining: true,

  addAttributes() {
    return {
      ...revisedAttr,
      ...dualDialogueAttr,
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-element="parenthetical"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-element': 'parenthetical',
        class: 'script-block node-parenthetical',
      }),
      0,
    ];
  },
});

export const DialogueNode = Node.create({
  name: 'dialogue',
  group: 'screenplayBlock',
  content: 'inline*',
  defining: true,

  addAttributes() {
    return {
      ...revisedAttr,
      ...dualDialogueAttr,
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-element="dialogue"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-element': 'dialogue',
        class: 'script-block node-dialogue',
      }),
      0,
    ];
  },
});

export const TransitionNode = Node.create({
  name: 'transition',
  group: 'screenplayBlock',
  content: 'inline*',
  defining: true,

  addAttributes() {
    return { ...revisedAttr };
  },

  parseHTML() {
    return [{ tag: 'div[data-element="transition"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-element': 'transition',
        class: 'script-block node-transition',
      }),
      0,
    ];
  },
});

export const GeneralNode = Node.create({
  name: 'general',
  group: 'screenplayBlock',
  content: 'inline*',
  defining: true,

  addAttributes() {
    return {
      ...revisedAttr,
      align: {
        default: 'center',
        parseHTML: (el) => el.getAttribute('data-align') || 'center',
        renderHTML: (attrs) => ({ 'data-align': attrs.align || 'center' }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-element="general"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-element': 'general',
        class: 'script-block node-general',
      }),
      0,
    ];
  },
});

const PLACEHOLDER_BY_TYPE: Record<string, string> = Object.fromEntries(
  SCREENPLAY_ELEMENTS.map((el) => [el.type, el.placeholder])
);

const sceneMetaPluginKey = new PluginKey('screenplaySceneMeta');

function toTitleCase(input: string): string {
  return input.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

export const ScreenplayHelpers = Extension.create({
  name: 'screenplayCommands',

  addCommands() {
    return {
      setScreenplayElement:
        (elementType: ScreenplayElementType) =>
        ({ state, dispatch }) => {
          const { selection, schema } = state;
          const { $from } = selection;
          const targetNodeType = schema.nodes[elementType];
          if (!targetNodeType) return false;

          const blockDepth = $from.depth >= 1 ? 1 : 0;
          const blockPos = blockDepth === 1 ? $from.before(1) : 0;
          const currentNode = blockDepth === 1 ? $from.node(1) : state.doc.firstChild;
          if (!currentNode) return false;

          const tr = state.tr;
          const attrs: Record<string, unknown> = {
            revised: Boolean(currentNode.attrs?.revised),
          };
          if (elementType === 'sceneHeading') {
            attrs.sceneId = currentNode.attrs?.sceneId || generateSceneId();
          } else if (elementType === 'general') {
            attrs.align = currentNode.attrs?.align || 'center';
          }

          tr.setNodeMarkup(blockPos, targetNodeType, attrs);

          const text = currentNode.textContent;
          const startPos = blockPos + 1;
          const endPos = blockPos + 1 + currentNode.content.size;

          if (elementType === 'parenthetical') {
            if (text.trim() === '') {
              tr.insertText('()', startPos, endPos);
              tr.setSelection(TextSelection.create(tr.doc, startPos + 1));
            } else if (!text.trim().startsWith('(') || !text.trim().endsWith(')')) {
              const cleaned = text.trim().replace(/^\(|\)$/g, '');
              tr.insertText(`(${cleaned})`, startPos, endPos);
              tr.setSelection(TextSelection.create(tr.doc, startPos + 1 + cleaned.length));
            }
          } else if (currentNode.type.name === 'parenthetical' && text.trim() === '()') {
            tr.delete(startPos, endPos);
            tr.setSelection(TextSelection.create(tr.doc, startPos));
          }

          if (dispatch) {
            dispatch(tr.scrollIntoView());
          }
          return true;
        },

      toggleGeneralAlign:
        () =>
        ({ state, dispatch }) => {
          const { $from } = state.selection;
          if ($from.depth < 1) return false;
          const node = $from.node(1);
          if (node.type.name !== 'general') return false;
          const nextAlign = node.attrs?.align === 'left' ? 'center' : 'left';
          if (dispatch) {
            dispatch(
              state.tr.setNodeMarkup($from.before(1), undefined, {
                ...node.attrs,
                align: nextAlign,
              })
            );
          }
          return true;
        },

      toggleDualDialogue:
        () =>
        ({ state, dispatch }) => {
          const { $from } = state.selection;
          if ($from.depth < 1) return false;

          // Collect all top-level blocks with their offsets
          const blocks: Array<{ node: import('@tiptap/pm/model').Node; pos: number; index: number }> = [];
          state.doc.forEach((node, offset, index) => {
            blocks.push({ node, pos: offset, index });
          });

          const currentBlockPos = $from.before(1);
          const currentIdx = blocks.findIndex((b) => b.pos === currentBlockPos);
          if (currentIdx === -1) return false;

          const currentType = blocks[currentIdx].node.type.name;
          if (
            currentType !== 'character' &&
            currentType !== 'parenthetical' &&
            currentType !== 'dialogue'
          ) {
            return false;
          }

          // Walk up to the Character heading of this dialogue speech
          let startIdx = currentIdx;
          while (startIdx > 0 && blocks[startIdx].node.type.name !== 'character') {
            const prevType = blocks[startIdx - 1].node.type.name;
            if (prevType === 'character' || prevType === 'parenthetical' || prevType === 'dialogue') {
              startIdx--;
            } else {
              break;
            }
          }

          // Walk down to include all contiguous parenthetical/dialogue lines belonging to this cue
          let endIdx = startIdx;
          while (endIdx + 1 < blocks.length) {
            const nextType = blocks[endIdx + 1].node.type.name;
            if (nextType === 'parenthetical' || nextType === 'dialogue') {
              endIdx++;
            } else {
              break;
            }
          }

          const nextValue = !Boolean(blocks[startIdx].node.attrs?.dualDialogue);
          const tr = state.tr;
          for (let i = startIdx; i <= endIdx; i++) {
            const b = blocks[i];
            tr.setNodeMarkup(b.pos, undefined, {
              ...b.node.attrs,
              dualDialogue: nextValue,
            });
          }

          if (dispatch) {
            dispatch(tr);
          }
          return true;
        },

      cycleSelectionCase:
        () =>
        ({ state, dispatch }) => {
          const { selection } = state;
          let from = selection.from;
          let to = selection.to;

          // If nothing selected, transform current block text
          if (from === to) {
            const { $from } = selection;
            if ($from.depth < 1) return false;
            from = $from.start(1);
            to = $from.end(1);
          }
          if (from >= to) return false;

          const text = state.doc.textBetween(from, to, '\n');
          if (!text.trim()) return false;

          let nextText: string;
          if (text === text.toUpperCase() && text !== text.toLowerCase()) {
            nextText = text.toLowerCase();
          } else if (text === text.toLowerCase()) {
            nextText = toTitleCase(text);
          } else {
            nextText = text.toUpperCase();
          }

          if (dispatch) {
            const tr = state.tr.insertText(nextText, from, to);
            tr.setSelection(TextSelection.create(tr.doc, from, from + nextText.length));
            dispatch(tr);
          }
          return true;
        },

      clearRevisionMarks:
        () =>
        ({ state, dispatch }) => {
          const tr = state.tr;
          let changed = false;
          state.doc.forEach((node, offset) => {
            if (node.attrs?.revised) {
              tr.setNodeMarkup(offset, undefined, { ...node.attrs, revised: false });
              changed = true;
            }
          });
          if (changed && dispatch) dispatch(tr);
          return changed;
        },
    };
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: sceneMetaPluginKey,
        appendTransaction(transactions, _oldState, newState) {
          const seenIds = new Set<string>();
          let tr = newState.tr;
          let modified = false;

          // 1. Ensure every sceneHeading has a unique, stable sceneId
          newState.doc.forEach((node, offset) => {
            if (node.type.name === 'sceneHeading') {
              const existingId = node.attrs?.sceneId as string | null;
              if (!existingId || seenIds.has(existingId)) {
                const freshId = generateSceneId();
                seenIds.add(freshId);
                tr = tr.setNodeMarkup(offset, undefined, {
                  ...node.attrs,
                  sceneId: freshId,
                });
                modified = true;
              } else {
                seenIds.add(existingId);
              }
            }
          });

          // 2. If Revision Mode is ON and the user edited text, mark the active block revised
          const docChanged = transactions.some((t) => t.docChanged);
          const isLoadOrHistory = transactions.some(
            (t) => t.getMeta('history$') || t.getMeta('screenplayLoad')
          );
          if (docChanged && !isLoadOrHistory && useScriptStore.getState().revisionMode) {
            const { $from } = newState.selection;
            if ($from.depth >= 1) {
              const blockPos = $from.before(1);
              const blockNode = tr.doc.nodeAt(blockPos);
              if (blockNode && !blockNode.attrs?.revised) {
                tr = tr.setNodeMarkup(blockPos, undefined, {
                  ...blockNode.attrs,
                  revised: true,
                });
                modified = true;
              }
            }
          }

          return modified ? tr : null;
        },

        props: {
          decorations(state) {
            const decorations: Decoration[] = [];
            const { $from } = state.selection;
            const activeBlockPos = $from.depth >= 1 ? $from.before(1) : -1;
            let sceneNum = 0;

            state.doc.forEach((node, offset) => {
              if (node.type.name === 'sceneHeading') {
                sceneNum++;
                decorations.push(
                  Decoration.node(offset, offset + node.nodeSize, {
                    'data-scene-number': String(sceneNum),
                  })
                );
              }

              const isEmpty = node.content.size === 0;
              const isOnlyBlock = state.doc.childCount === 1;
              if (isEmpty && (offset === activeBlockPos || isOnlyBlock)) {
                decorations.push(
                  Decoration.node(offset, offset + node.nodeSize, {
                    class: 'is-empty',
                    'data-placeholder': PLACEHOLDER_BY_TYPE[node.type.name] ?? '',
                  })
                );
              }
            });

            return DecorationSet.create(state.doc, decorations);
          },
        },
      }),
    ];
  },
});

export const SCREENPLAY_NODE_EXTENSIONS = [
  ScreenplayDocument,
  UnderlineMark,
  SceneHeadingNode,
  ActionNode,
  CharacterNode,
  ParentheticalNode,
  DialogueNode,
  TransitionNode,
  GeneralNode,
  ScreenplayHelpers,
];
