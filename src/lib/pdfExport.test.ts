import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { parseFountain } from './fountain';
import { generateScreenplayPdf, generateShotListPdf } from './pdfExport';
import { SAMPLE_FOUNTAIN_SCRIPT, SAMPLE_SIDECAR_META } from './sampleScript';
import type { SceneItem } from '../types/screenplay';

describe('Direct watermark-free PDF export', () => {
  it('generates a clean multi-page screenplay PDF with Title Page and zero browser watermarks', async () => {
    const parsed = parseFountain(SAMPLE_FOUNTAIN_SCRIPT);
    const bytes = await generateScreenplayPdf(parsed.doc, parsed.titlePage, {
      paperSize: 'letter',
      boldSceneHeadings: true,
      showSceneNumbers: true,
    });

    // Valid PDF binary signature
    const header = new TextDecoder('ascii').decode(bytes.slice(0, 5));
    expect(header).toBe('%PDF-');

    const loaded = await PDFDocument.load(bytes);
    // At least Title Page + 1 script page
    expect(loaded.getPageCount()).toBeGreaterThanOrEqual(2);

    // Ensure no WebView2 / browser watermark strings ever exist in the generated PDF
    const rawText = new TextDecoder('latin1').decode(bytes);
    expect(rawText).not.toContain('tauri.localhost');
    expect(rawText).not.toContain('DraftDesk -');
  });

  it('generates a clean landscape Shot List PDF grouped by scene', async () => {
    const parsed = parseFountain(SAMPLE_FOUNTAIN_SCRIPT);
    const scenes: SceneItem[] = [
      {
        id: 'scene-1',
        sceneNumber: 1,
        heading: 'INT. STATION DISPATCH BOOTH - NIGHT',
        blockIndex: 0,
        endBlockIndex: 8,
        pos: 1,
        pageNumber: 1,
        lineCount: 24,
        beat: '',
        notes: [],
      },
      {
        id: 'scene-2',
        sceneNumber: 2,
        heading: 'EXT. PLATFORM 4 - CONTINUOUS',
        blockIndex: 9,
        endBlockIndex: 16,
        pos: 500,
        pageNumber: 1,
        lineCount: 18,
        beat: '',
        notes: [],
      },
    ];

    const bytes = await generateShotListPdf(
      scenes,
      SAMPLE_SIDECAR_META.shotLists,
      parsed.titlePage,
      'sample.fountain',
      'a4'
    );

    const header = new TextDecoder('ascii').decode(bytes.slice(0, 5));
    expect(header).toBe('%PDF-');

    const loaded = await PDFDocument.load(bytes);
    expect(loaded.getPageCount()).toBeGreaterThanOrEqual(1);
    const firstPage = loaded.getPage(0);
    // Landscape A4: width > height
    expect(firstPage.getWidth()).toBeGreaterThan(firstPage.getHeight());
  });
});
