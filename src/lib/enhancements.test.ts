import { describe, expect, it } from 'vitest';
import { getSidecarPath, legacyNotesToRichNote, stripHtmlToPlainText } from './metaSidecar';
import { exportShotListCsv, formatDurationSeconds, generateNextShotNumber } from './shotListExport';
import { lookupSynonyms } from './thesaurus';
import type { SceneItem, ShotItem } from '../types/screenplay';

describe('Enhancement features: sidecar, shot list, and thesaurus', () => {
  it('computes clean .meta.json sidecar paths and converts legacy Fountain notes to HTML', () => {
    expect(getSidecarPath('C:\\Scripts\\film-gw.fountain')).toBe('C:\\Scripts\\film-gw.meta.json');
    expect(getSidecarPath('draft.fountain')).toBe('draft.meta.json');

    const rich = legacyNotesToRichNote([
      { id: 'n1', text: 'Fokus ke ekspresi Rama.' },
      { id: 'n2', text: 'Gelas kopi setengah kosong.' },
    ]);
    expect(rich?.html).toContain('<ol>');
    expect(rich?.html).toContain('<li><p>Fokus ke ekspresi Rama.</p></li>');
    expect(stripHtmlToPlainText(rich?.html ?? '')).toBe(
      'Fokus ke ekspresi Rama. Gelas kopi setengah kosong.'
    );
  });

  it('auto-numbers shots sequentially (1A, 1B, 1C) and exports RFC-4180 CSV', () => {
    const shots: ShotItem[] = [
      {
        id: 's1',
        sceneId: 'scene-1',
        shotNumber: '1A',
        description: 'Establishing booth, rain on glass',
        shotSize: 'WS',
        angle: 'EYE_LEVEL',
        movement: 'STATIC',
        lens: '24mm',
        subject: 'MAYA',
        durationSec: 6,
        status: 'PLANNED',
        order: 0,
      },
      {
        id: 's2',
        sceneId: 'scene-1',
        shotNumber: '1B',
        description: 'Close-up on "handset"',
        shotSize: 'CU',
        angle: 'HIGH',
        movement: 'DOLLY_IN',
        durationSec: 8,
        status: 'DONE',
        order: 1,
      },
    ];

    expect(generateNextShotNumber(1, [])).toBe('1A');
    expect(generateNextShotNumber(1, shots)).toBe('1C');
    expect(formatDurationSeconds(14)).toBe('14s');
    expect(formatDurationSeconds(75)).toBe('1m 15s');

    const scenes: SceneItem[] = [
      {
        id: 'scene-1',
        sceneNumber: 1,
        heading: 'INT. BOOTH - NIGHT',
        blockIndex: 0,
        endBlockIndex: 5,
        pos: 1,
        pageNumber: 1,
        lineCount: 14,
        beat: '',
        notes: [],
      },
    ];

    const csv = exportShotListCsv(scenes, { 'scene-1': shots });
    expect(csv).toContain('Scene #,Scene Heading,Shot #');
    expect(csv).toContain('"Establishing booth, rain on glass"');
    expect(csv).toContain('"Close-up on ""handset"""');
  });

  it('looks up bilingual English and Indonesian screenplay synonyms offline', () => {
    expect(lookupSynonyms('walk')).toContain('stride');
    expect(lookupSynonyms('pelan')).toContain('lirih');
    expect(lookupSynonyms('glances')).toContain('looks');
    expect(lookupSynonyms('nonexistentwordxyz')).toEqual([]);
  });
});
