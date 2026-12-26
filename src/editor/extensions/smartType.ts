import {
  DEFAULT_CHARACTER_EXTENSIONS,
  DEFAULT_SCENE_PREFIXES,
} from '../../lib/smartTypeExtractor';
import type { ScreenplayElementType, SmartTypeLists } from '../../types/screenplay';

export interface SmartTypeSuggestion {
  label: string;
  replacement: string;
  category: string;
}

const SCENE_PREFIX_RE = /^(INT\.?\/EXT\.?|EXT\.?\/INT\.?|I\/E\.?|INT\.|EXT\.|EST\.)\s+/i;

export function computeSmartTypeSuggestions(
  elementType: ScreenplayElementType,
  blockText: string,
  lists: SmartTypeLists
): SmartTypeSuggestion[] {
  const trimmedStart = blockText.trimStart();
  const upper = trimmedStart.toUpperCase();

  if (elementType === 'sceneHeading') {
    // Stage 3: After " - ", suggest Time of Day
    const dashIdx = upper.lastIndexOf(' - ');
    if (dashIdx !== -1 && SCENE_PREFIX_RE.test(upper)) {
      const base = upper.slice(0, dashIdx + 3);
      const timeQuery = upper.slice(dashIdx + 3).trim();
      return lists.timesOfDay
        .filter((t) => t.startsWith(timeQuery) && t !== timeQuery)
        .slice(0, 8)
        .map((t) => ({
          label: t,
          replacement: `${base}${t}`,
          category: 'Time of Day',
        }));
    }

    // Stage 2: After INT./EXT. prefix, suggest known locations
    const prefixMatch = upper.match(SCENE_PREFIX_RE);
    if (prefixMatch) {
      const prefix = prefixMatch[0];
      const locQuery = upper.slice(prefix.length);
      if (locQuery.length === 0 && lists.locations.length === 0) {
        return [];
      }
      return lists.locations
        .filter((loc) => loc.startsWith(locQuery) && loc !== locQuery)
        .slice(0, 8)
        .map((loc) => ({
          label: loc,
          replacement: `${prefix}${loc} - `,
          category: 'Location',
        }));
    }

    // Stage 1: Suggest scene heading prefixes (INT., EXT., INT./EXT., EST.)
    if (upper.length > 0 && upper.length <= 8) {
      return DEFAULT_SCENE_PREFIXES.filter((p) => p.startsWith(upper) && p !== upper).map((p) => ({
        label: p.trim(),
        replacement: p,
        category: 'Scene Prefix',
      }));
    }
    return [];
  }

  if (elementType === 'character') {
    if (!upper) return [];

    // Suggest character extensions when user types '(' after character name
    const openParenIdx = upper.lastIndexOf('(');
    if (openParenIdx > 0 && !upper.slice(openParenIdx).includes(')')) {
      const base = upper.slice(0, openParenIdx).trimEnd();
      const extQuery = upper.slice(openParenIdx);
      const extensions = lists.extensions.length > 0 ? lists.extensions : DEFAULT_CHARACTER_EXTENSIONS;
      return extensions
        .filter((ext) => ext.startsWith(extQuery) && ext !== extQuery)
        .map((ext) => ({
          label: ext,
          replacement: `${base} ${ext}`,
          category: 'Extension',
        }));
    }

    // Suggest matching character names
    return lists.characters
      .filter((name) => name.startsWith(upper) && name !== upper)
      .slice(0, 8)
      .map((name) => ({
        label: name,
        replacement: name,
        category: 'Character',
      }));
  }

  return [];
}
