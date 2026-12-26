import { Extension, type Editor } from '@tiptap/core';
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';

export interface SearchMatch {
  from: number;
  to: number;
}

export interface SearchPluginState {
  query: string;
  caseSensitive: boolean;
  currentIndex: number;
  matches: SearchMatch[];
}

export const searchPluginKey = new PluginKey<SearchPluginState>('screenplaySearchHighlight');

function computeMatches(
  doc: import('@tiptap/pm/model').Node,
  query: string,
  caseSensitive: boolean
): SearchMatch[] {
  if (!query) return [];
  const matches: SearchMatch[] = [];
  const needle = caseSensitive ? query : query.toLowerCase();

  doc.descendants((node, pos) => {
    if (!node.isText || !node.text) return;
    const haystack = caseSensitive ? node.text : node.text.toLowerCase();
    let idx = 0;
    while (idx <= haystack.length - needle.length) {
      const found = haystack.indexOf(needle, idx);
      if (found === -1) break;
      matches.push({
        from: pos + found,
        to: pos + found + needle.length,
      });
      idx = found + Math.max(1, needle.length);
    }
  });

  return matches;
}

export function updateSearchHighlight(
  editor: Editor,
  query: string,
  caseSensitive: boolean,
  currentIndex = 0
): SearchPluginState {
  const tr = editor.state.tr.setMeta(searchPluginKey, {
    query,
    caseSensitive,
    currentIndex,
  });
  editor.view.dispatch(tr);
  return (
    searchPluginKey.getState(editor.state) ?? {
      query,
      caseSensitive,
      currentIndex: 0,
      matches: [],
    }
  );
}

export function focusSearchMatch(editor: Editor, index: number): void {
  const pluginState = searchPluginKey.getState(editor.state);
  if (!pluginState || pluginState.matches.length === 0) return;

  const safeIndex =
    ((index % pluginState.matches.length) + pluginState.matches.length) %
    pluginState.matches.length;
  const match = pluginState.matches[safeIndex];

  const tr = editor.state.tr
    .setMeta(searchPluginKey, {
      query: pluginState.query,
      caseSensitive: pluginState.caseSensitive,
      currentIndex: safeIndex,
    })
    .setSelection(TextSelection.create(editor.state.doc, match.from, match.to))
    .scrollIntoView();

  editor.view.dispatch(tr);
}

export function replaceCurrentSearchMatch(editor: Editor, replacement: string): SearchPluginState {
  const pluginState = searchPluginKey.getState(editor.state);
  if (!pluginState || pluginState.matches.length === 0) {
    return pluginState ?? { query: '', caseSensitive: false, currentIndex: 0, matches: [] };
  }

  const match = pluginState.matches[pluginState.currentIndex] ?? pluginState.matches[0];
  const tr = editor.state.tr
    .insertText(replacement, match.from, match.to)
    .setMeta(searchPluginKey, {
      query: pluginState.query,
      caseSensitive: pluginState.caseSensitive,
      currentIndex: pluginState.currentIndex,
    })
    .scrollIntoView();
  editor.view.dispatch(tr);
  return (
    searchPluginKey.getState(editor.state) ?? {
      query: pluginState.query,
      caseSensitive: pluginState.caseSensitive,
      currentIndex: 0,
      matches: [],
    }
  );
}

export function replaceAllSearchMatches(editor: Editor, replacement: string): number {
  const pluginState = searchPluginKey.getState(editor.state);
  if (!pluginState || pluginState.matches.length === 0) return 0;

  const count = pluginState.matches.length;
  const tr = editor.state.tr;
  // Replace from end to start so earlier positions remain valid
  for (let i = pluginState.matches.length - 1; i >= 0; i--) {
    const m = pluginState.matches[i];
    tr.insertText(replacement, m.from, m.to);
  }
  tr.setMeta(searchPluginKey, {
    query: pluginState.query,
    caseSensitive: pluginState.caseSensitive,
    currentIndex: 0,
  });
  editor.view.dispatch(tr);
  return count;
}

export const SearchHighlightExtension = Extension.create({
  name: 'searchHighlight',

  addProseMirrorPlugins() {
    return [
      new Plugin<SearchPluginState>({
        key: searchPluginKey,
        state: {
          init() {
            return {
              query: '',
              caseSensitive: false,
              currentIndex: 0,
              matches: [],
            };
          },
          apply(tr, prev, _oldState, newState) {
            const meta = tr.getMeta(searchPluginKey) as Partial<SearchPluginState> | undefined;
            const query = meta?.query !== undefined ? meta.query : prev.query;
            const caseSensitive =
              meta?.caseSensitive !== undefined ? meta.caseSensitive : prev.caseSensitive;

            if (!meta && !tr.docChanged) {
              return prev;
            }

            const matches = computeMatches(newState.doc, query, caseSensitive);
            let currentIndex =
              meta?.currentIndex !== undefined ? meta.currentIndex : prev.currentIndex;
            if (matches.length === 0) {
              currentIndex = 0;
            } else {
              currentIndex = ((currentIndex % matches.length) + matches.length) % matches.length;
            }

            return {
              query,
              caseSensitive,
              currentIndex,
              matches,
            };
          },
        },
        props: {
          decorations(state) {
            const pluginState = searchPluginKey.getState(state);
            if (!pluginState || pluginState.matches.length === 0) {
              return DecorationSet.empty;
            }
            const decos = pluginState.matches.map((m, idx) =>
              Decoration.inline(m.from, m.to, {
                class: idx === pluginState.currentIndex ? 'search-match-active' : 'search-match',
              })
            );
            return DecorationSet.create(state.doc, decos);
          },
        },
      }),
    ];
  },
});
