import { describe, expect, it } from 'vitest';
import { exportToFdx } from './fdx';
import { parseFountain, serializeFountain } from './fountain';
import { SAMPLE_FOUNTAIN_SCRIPT } from './sampleScript';

describe('Fountain parser & serializer', () => {
  it('parses title page metadata, elements, beats, and scene notes', () => {
    const input = `Title: MIDNIGHT STATION
Credit: Written by
Author: Raka Pratama
Draft date: 2026-12-26

INT. KEDAI KOPI - PAGI
[[BEAT: Opening standoff in the coffee shop.]]
[[Keep camera tight on Rama's hands.]]

Hujan turun deras di luar jendela kaca.

RAMA
(pelan)
Lu yakin mau pergi sekarang?

> CUT TO:

EXT. JALAN RAYA - MALAM

> THE END <
`;

    const parsed = parseFountain(input);
    expect(parsed.titlePage.title).toBe('MIDNIGHT STATION');
    expect(parsed.titlePage.credit).toBe('Written by');
    expect(parsed.titlePage.author).toBe('Raka Pratama');
    expect(parsed.titlePage.draftDate).toBe('2026-12-26');

    const blocks = parsed.doc.content ?? [];
    expect(blocks.map((b) => b.type)).toEqual([
      'sceneHeading',
      'action',
      'character',
      'parenthetical',
      'dialogue',
      'transition',
      'sceneHeading',
      'general',
    ]);

    const firstSceneId = blocks[0].attrs?.sceneId as string;
    expect(parsed.sceneMetaById[firstSceneId].beat).toBe('Opening standoff in the coffee shop.');
    expect(parsed.sceneMetaById[firstSceneId].notes[0].text).toBe(
      "Keep camera tight on Rama's hands."
    );
  });

  it('round-trips sample script losslessly through Fountain serialize -> parse', () => {
    const firstPass = parseFountain(SAMPLE_FOUNTAIN_SCRIPT);
    const serialized = serializeFountain(
      firstPass.doc,
      firstPass.titlePage,
      firstPass.sceneMetaById
    );
    const secondPass = parseFountain(serialized);

    expect(secondPass.titlePage.title).toBe(firstPass.titlePage.title);
    expect(secondPass.titlePage.author).toBe(firstPass.titlePage.author);
    expect((secondPass.doc.content ?? []).map((n) => n.type)).toEqual(
      (firstPass.doc.content ?? []).map((n) => n.type)
    );

    const firstSceneId = firstPass.doc.content?.[0].attrs?.sceneId as string;
    const secondSceneId = secondPass.doc.content?.[0].attrs?.sceneId as string;
    expect(secondPass.sceneMetaById[secondSceneId].beat).toBe(
      firstPass.sceneMetaById[firstSceneId].beat
    );
    expect(secondPass.sceneMetaById[secondSceneId].notes.length).toBe(
      firstPass.sceneMetaById[firstSceneId].notes.length
    );
  });

  it('exports valid escaped Final Draft (.fdx) XML with TitlePage and ScriptNotes', () => {
    const parsed = parseFountain(SAMPLE_FOUNTAIN_SCRIPT);
    const xml = exportToFdx(parsed.doc, parsed.titlePage, parsed.sceneMetaById);

    expect(xml).toContain('<FinalDraft DocumentType="Script" Template="No" Version="5">');
    expect(xml).toContain('<Paragraph Type="Scene Heading">');
    expect(xml).toContain('<Paragraph Type="Character">');
    expect(xml).toContain('<Paragraph Type="Parenthetical">');
    expect(xml).toContain('<Paragraph Type="Dialogue">');
    expect(xml).toContain('<Paragraph Type="Transition">');
    expect(xml).toContain('<TitlePage>');
    expect(xml).toContain('<ScriptNote Color="#D9E2EC" Name="Beat">');
    expect(xml).toContain('</FinalDraft>');
  });
});
