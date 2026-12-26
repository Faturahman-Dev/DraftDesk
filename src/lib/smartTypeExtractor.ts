import type { Node as ProseMirrorNode } from '@tiptap/pm/model';
import type { CharacterStat, SmartTypeLists } from '../types/screenplay';

export const DEFAULT_SCENE_PREFIXES = ['INT. ', 'EXT. ', 'INT./EXT. ', 'EXT./INT. ', 'EST. '];

export const DEFAULT_TIMES_OF_DAY = [
  'DAY',
  'NIGHT',
  'MORNING',
  'AFTERNOON',
  'EVENING',
  'DUSK',
  'DAWN',
  'CONTINUOUS',
  'LATER',
  'MOMENTS LATER',
  'PAGI',
  'SIANG',
  'SORE',
  'MALAM',
];

export const DEFAULT_CHARACTER_EXTENSIONS = ['(V.O.)', '(O.S.)', "(CONT'D)", '(O.C.)', '(FILTERED)'];

const SCENE_PREFIX_STRIP_RE = /^(INT\.?\/EXT\.?|EXT\.?\/INT\.?|I\/E\.?|INT\.|EXT\.|EST\.)\s+/i;

export function normalizeCharacterName(raw: string): string {
  return raw
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

export function extractLocationFromHeading(heading: string): { location: string; timeOfDay: string } {
  const withoutPrefix = heading.trim().replace(SCENE_PREFIX_STRIP_RE, '');
  const dashIdx = withoutPrefix.lastIndexOf(' - ');
  if (dashIdx === -1) {
    return { location: withoutPrefix.trim().toUpperCase(), timeOfDay: '' };
  }
  return {
    location: withoutPrefix.slice(0, dashIdx).trim().toUpperCase(),
    timeOfDay: withoutPrefix.slice(dashIdx + 3).trim().toUpperCase(),
  };
}

export function extractSmartTypeAndCharacters(
  doc: ProseMirrorNode,
  customCharacters: string[] = [],
  customLocations: string[] = []
): { smartType: SmartTypeLists; characterStats: CharacterStat[] } {
  const charCounts = new Map<
    string,
    { count: number; scenes: Set<number>; firstPos: number; positions: number[]; lastOrder: number }
  >();
  const locationCounts = new Map<string, number>();
  const timeSet = new Set<string>(DEFAULT_TIMES_OF_DAY);

  let currentScene = 0;
  let order = 0;

  doc.forEach((node, offset) => {
    order++;
    const text = node.textContent.trim();
    if (!text) return;

    if (node.type.name === 'sceneHeading') {
      currentScene++;
      const { location, timeOfDay } = extractLocationFromHeading(text);
      if (location) {
        locationCounts.set(location, (locationCounts.get(location) ?? 0) + 1);
      }
      if (timeOfDay) {
        timeSet.add(timeOfDay);
      }
    } else if (node.type.name === 'character') {
      const baseName = normalizeCharacterName(text);
      if (!baseName) return;
      const existing = charCounts.get(baseName);
      if (existing) {
        existing.count++;
        existing.scenes.add(currentScene);
        existing.positions.push(offset + 1);
        existing.lastOrder = order;
      } else {
        charCounts.set(baseName, {
          count: 1,
          scenes: new Set([currentScene]),
          firstPos: offset + 1,
          positions: [offset + 1],
          lastOrder: order,
        });
      }
    }
  });

  // Sort characters by frequency desc, then most recently appearing
  const characterStats: CharacterStat[] = Array.from(charCounts.entries())
    .sort((a, b) => {
      if (b[1].count !== a[1].count) return b[1].count - a[1].count;
      return b[1].lastOrder - a[1].lastOrder;
    })
    .map(([name, info]) => ({
      name,
      dialogueCount: info.count,
      sceneCount: info.scenes.size,
      firstPos: info.firstPos,
      positions: info.positions,
    }));

  const characterList = Array.from(
    new Set([
      ...characterStats.map((c) => c.name),
      ...customCharacters.map((c) => c.trim().toUpperCase()).filter(Boolean),
    ])
  );

  const locationList = Array.from(
    new Set([
      ...Array.from(locationCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([loc]) => loc),
      ...customLocations.map((l) => l.trim().toUpperCase()).filter(Boolean),
    ])
  );

  return {
    smartType: {
      characters: characterList,
      locations: locationList,
      timesOfDay: Array.from(timeSet),
      extensions: DEFAULT_CHARACTER_EXTENSIONS,
    },
    characterStats,
  };
}
