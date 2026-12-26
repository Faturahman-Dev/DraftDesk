import type { Node as ProseMirrorNode } from '@tiptap/pm/model';

/**
 * Curated offline screenwriting thesaurus (English + Indonesian common screenwriting verbs/adjectives).
 * Used when clicking Home/Tools > Thesaurus (Shift+F7) with zero network dependency.
 */
const THESAURUS_MAP: Record<string, string[]> = {
  // English verbs & screenwriting action terms
  walk: ['stride', 'pace', 'stroll', 'trudge', 'cross', 'wander', 'step'],
  walks: ['strides', 'paces', 'strolls', 'trudges', 'crosses', 'wanders', 'steps'],
  look: ['glance', 'stare', 'peer', 'gaze', 'scan', 'study', 'squint'],
  looks: ['glances', 'stares', 'peers', 'gazes', 'scans', 'studies', 'squints'],
  run: ['sprint', 'bolt', 'dash', 'race', 'rush', 'hurry', 'flee'],
  runs: ['sprints', 'bolts', 'dashes', 'races', 'rushes', 'hurries', 'flees'],
  say: ['mutter', 'whisper', 'snap', 'murmur', 'declare', 'reply', 'bark'],
  says: ['mutters', 'whispers', 'snaps', 'murmurs', 'declares', 'replies', 'barks'],
  hold: ['grip', 'clutch', 'cradle', 'clasp', 'grasp', 'steady'],
  holds: ['grips', 'clutches', 'cradles', 'clasps', 'grasps', 'steadies'],
  turn: ['pivot', 'spin', 'wheel', 'twist', 'swing'],
  turns: ['pivots', 'spins', 'wheels', 'twists', 'swings'],
  open: ['unlatch', 'push open', 'swing open', 'crack open', 'pry open'],
  opens: ['unlatches', 'pushes open', 'swings open', 'cracks open'],
  close: ['shut', 'slam', 'latch', 'seal', 'pull shut'],
  closes: ['shuts', 'slams', 'latches', 'seals'],
  sit: ['slump', 'perch', 'settle', 'sink', 'hunch'],
  sits: ['slumps', 'perches', 'settles', 'sinks', 'hunches'],
  stand: ['rise', 'loom', 'linger', 'hover', 'brace'],
  quiet: ['hushed', 'still', 'silent', 'muted', 'soft', 'low'],
  quietly: ['softly', 'gently', 'faintly', 'under breath', 'barely audible'],
  loud: ['booming', 'deafening', 'harsh', 'piercing', 'sharp'],
  dark: ['dim', 'shadowed', 'murky', 'unlit', 'gloomy', 'pitch-black'],
  bright: ['glaring', 'vivid', 'radiant', 'blinding', 'crisp'],
  fast: ['swift', 'brisk', 'rapid', 'abrupt', 'sudden'],
  slow: ['gradual', 'measured', 'unhurried', 'lingering', 'heavy'],
  slowly: ['gradually', 'deliberately', 'hesitantly', 'cautiously'],
  angry: ['furious', 'tense', 'seething', 'sharp', 'bristling'],
  sad: ['hollow', 'heavy', 'forlorn', 'quiet', 'subdued'],
  scared: ['shaken', 'startled', 'rattled', 'tense', 'frozen'],
  rain: ['downpour', 'drizzle', 'shower', 'storm', 'mist'],
  old: ['worn', 'weathered', 'aged', 'faded', 'tattered'],
  empty: ['deserted', 'vacant', 'bare', 'hollow', 'abandoned'],
  // Indonesian screenwriting terms
  jalan: ['melangkah', 'menyusuri', 'berjalan pelan', 'berderap', 'berlalu'],
  lihat: ['menatap', 'melirik', 'mengamati', 'memandang', 'mengintai'],
  melihat: ['menatap', 'melirik', 'mengamati', 'memandang', 'mengawasi'],
  lari: ['berlari cepat', 'melesat', 'kabur', 'tergesa', 'menghambur'],
  bilang: ['berbisik', 'menyela', 'menggumam', 'menjawab', 'menegaskan'],
  pelan: ['lirih', 'perlahan', 'halus', 'lembut', 'hati-hati'],
  cepat: ['sigap', 'mendadak', 'gesit', 'seketika', 'terburu-buru'],
  gelap: ['remang', 'temaram', 'kelam', 'suram', 'gulita'],
  sepi: ['lengang', 'sunyi', 'hening', 'kosong', 'senyap'],
  marah: ['geram', 'murka', 'tegang', 'tajam', 'ketus'],
  sedih: ['murung', 'pilu', 'hampa', 'sendu', 'terpukul'],
  takut: ['cemas', 'gentar', 'gemetar', 'tegang', 'was-was'],
  hujan: ['gerimis', 'hujan deras', 'badai', 'rintik hujan'],
  lama: ['usang', 'lusuh', 'tua', 'pudar', 'berumur'],
};

export function lookupSynonyms(rawWord: string): string[] {
  const cleaned = rawWord.trim().toLowerCase().replace(/[^a-z'-]/g, '');
  if (!cleaned) return [];
  if (THESAURUS_MAP[cleaned]) {
    return THESAURUS_MAP[cleaned];
  }
  // Reverse lookup: if word is a value in any synonym list, suggest its group
  for (const [key, list] of Object.entries(THESAURUS_MAP)) {
    if (list.includes(cleaned)) {
      return [key, ...list.filter((w) => w !== cleaned)];
    }
  }
  return [];
}

export interface ProofingIssue {
  id: string;
  blockIndex: number;
  from: number;
  to: number;
  kind: 'repeated-word' | 'double-space' | 'unclosed-paren' | 'scene-prefix';
  message: string;
  excerpt: string;
  replacement: string;
}

export function runScriptProofing(doc: ProseMirrorNode): ProofingIssue[] {
  const issues: ProofingIssue[] = [];
  let count = 0;

  doc.forEach((node, offset, blockIndex) => {
    const text = node.textContent;
    if (!text) return;
    const base = offset + 1;

    // 1. Repeated consecutive words (e.g. "the the")
    const repeatRe = /\b([A-Za-z]+)\s+\1\b/gi;
    let match: RegExpExecArray | null;
    while ((match = repeatRe.exec(text)) !== null) {
      count++;
      issues.push({
        id: `issue-${count}`,
        blockIndex,
        from: base + match.index,
        to: base + match.index + match[0].length,
        kind: 'repeated-word',
        message: `Repeated word "${match[1]}"`,
        excerpt: match[0],
        replacement: match[1],
      });
    }

    // 2. Double spaces
    const spaceRe = / {2,}/g;
    while ((match = spaceRe.exec(text)) !== null) {
      count++;
      issues.push({
        id: `issue-${count}`,
        blockIndex,
        from: base + match.index,
        to: base + match.index + match[0].length,
        kind: 'double-space',
        message: 'Extra consecutive spaces',
        excerpt: text.slice(Math.max(0, match.index - 8), match.index + match[0].length + 8),
        replacement: ' ',
      });
    }

    // 3. Unclosed parenthetical
    if (node.type.name === 'parenthetical') {
      const trimmed = text.trim();
      if (trimmed && (!trimmed.startsWith('(') || !trimmed.endsWith(')'))) {
        count++;
        issues.push({
          id: `issue-${count}`,
          blockIndex,
          from: base,
          to: base + text.length,
          kind: 'unclosed-paren',
          message: 'Parenthetical should be enclosed in parentheses (...)',
          excerpt: trimmed,
          replacement: `(${trimmed.replace(/^\(|\)$/g, '')})`,
        });
      }
    }

    // 4. Scene heading missing space after INT. / EXT.
    if (node.type.name === 'sceneHeading') {
      const missingSpace = text.match(/^(INT\.|EXT\.|EST\.)([A-Za-z])/i);
      if (missingSpace) {
        count++;
        issues.push({
          id: `issue-${count}`,
          blockIndex,
          from: base,
          to: base + missingSpace[0].length,
          kind: 'scene-prefix',
          message: `Missing space after "${missingSpace[1].toUpperCase()}"`,
          excerpt: text.slice(0, 24),
          replacement: `${missingSpace[1].toUpperCase()} ${missingSpace[2]}`,
        });
      }
    }
  });

  return issues;
}
