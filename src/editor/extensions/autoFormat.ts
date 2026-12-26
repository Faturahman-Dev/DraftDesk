import { Extension } from '@tiptap/core';
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { useScriptStore } from '../../store/useScriptStore';
import { generateSceneId } from '../../types/screenplay';

const AUTO_SCENE_RE = /^(INT\.?\/EXT\.?|EXT\.?\/INT\.?|I\/E\.?|INT\.|EXT\.|EST\.)\s/i;
const AUTO_TRANSITION_RE =
  /^(CUT TO:|DISSOLVE TO:|SMASH CUT TO:|MATCH CUT TO:|JUMP CUT TO:|WIPE TO:|FADE IN:|FADE OUT\.|FADE TO BLACK\.|CUT TO BLACK\.)$/i;

const autoFormatKey = new PluginKey('screenplayAutoFormat');

export const ScreenplayAutoFormat = Extension.create({
  name: 'screenplayAutoFormat',

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: autoFormatKey,
        appendTransaction(transactions, oldState, newState) {
          if (!useScriptStore.getState().autoFormatEnabled) return null;
          const docChanged = transactions.some((tr) => tr.docChanged);
          if (!docChanged) return null;

          // Ignore programmatic document loads or history undo/redo
          const isHistory = transactions.some(
            (tr) => tr.getMeta('history$') || tr.getMeta('screenplayLoad')
          );
          if (isHistory) return null;

          // Only react to small interactive text insertions (typing)
          if (Math.abs(newState.doc.content.size - oldState.doc.content.size) > 4) {
            return null;
          }

          const { $from } = newState.selection;
          if (!newState.selection.empty || $from.depth < 1) return null;

          const blockPos = $from.before(1);
          const node = $from.node(1);
          const typeName = node.type.name;
          const text = node.textContent;

          // 1. Action starting with INT. / EXT. / INT./EXT. -> Scene Heading
          if (typeName === 'action' && AUTO_SCENE_RE.test(text)) {
            const sceneHeadingType = newState.schema.nodes.sceneHeading;
            if (!sceneHeadingType) return null;
            return newState.tr.setNodeMarkup(blockPos, sceneHeadingType, {
              sceneId: generateSceneId(),
            });
          }

          // 2. Action matching recognized transition (CUT TO:, FADE OUT., etc.) -> Transition
          if (typeName === 'action' && AUTO_TRANSITION_RE.test(text.trim())) {
            const transitionType = newState.schema.nodes.transition;
            if (!transitionType) return null;
            return newState.tr.setNodeMarkup(blockPos, transitionType);
          }

          // 3. Dialogue starting with '(' -> Parenthetical wrapped as '()' with caret inside
          if (typeName === 'dialogue' && text === '(') {
            const parenType = newState.schema.nodes.parenthetical;
            if (!parenType) return null;
            const tr = newState.tr;
            tr.setNodeMarkup(blockPos, parenType);
            tr.insertText(')', blockPos + 2);
            tr.setSelection(TextSelection.create(tr.doc, blockPos + 2));
            return tr;
          }

          return null;
        },
      }),
    ];
  },
});
