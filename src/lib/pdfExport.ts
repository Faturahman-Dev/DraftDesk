import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import type { JSONContent } from '@tiptap/core';
import {
  CAMERA_ANGLE_OPTIONS,
  CAMERA_MOVEMENT_OPTIONS,
  SHOT_STATUS_OPTIONS,
  type PaperSize,
  type SceneItem,
  type ScreenplayElementType,
  type ShotItem,
  type TitlePageData,
} from '../types/screenplay';
import { formatDurationSeconds } from './shotListExport';

export interface ScreenplayPdfOptions {
  paperSize: PaperSize;
  boldSceneHeadings: boolean;
  showSceneNumbers: boolean;
}

interface TextRun {
  text: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
}

interface WrappedLine {
  runs: TextRun[];
  plainText: string;
}

const ANGLE_LABELS = Object.fromEntries(CAMERA_ANGLE_OPTIONS.map((o) => [o.value, o.label]));
const MOVE_LABELS = Object.fromEntries(CAMERA_MOVEMENT_OPTIONS.map((o) => [o.value, o.label]));
const STATUS_LABELS = Object.fromEntries(SHOT_STATUS_OPTIONS.map((o) => [o.value, o.label]));

/**
 * Normalizes common Unicode punctuation into WinAnsi-safe characters so Standard PDF fonts
 * never throw encoding errors on pasted smart quotes, dashes, or ellipsis.
 */
function sanitizeWinAnsi(raw: string): string {
  return raw
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '');
}

function getPageDimensions(paperSize: PaperSize): [number, number] {
  // Points (72 pt = 1 inch): US Letter = 8.5x11in, A4 = 210x297mm
  return paperSize === 'a4' ? [595.28, 841.89] : [612, 792];
}

function extractRuns(node: JSONContent, forceUpper: boolean, defaultBold = false): TextRun[] {
  const runs: TextRun[] = [];
  const children = node.content ?? [];
  for (const child of children) {
    if (child.type === 'hardBreak') {
      runs.push({ text: '\n', bold: defaultBold, italic: false, underline: false });
      continue;
    }
    if (child.type === 'text' && child.text) {
      const marks = child.marks ?? [];
      const text = sanitizeWinAnsi(forceUpper ? child.text.toUpperCase() : child.text);
      runs.push({
        text,
        bold: defaultBold || marks.some((m) => m.type === 'bold'),
        italic: marks.some((m) => m.type === 'italic'),
        underline: marks.some((m) => m.type === 'underline'),
      });
    }
  }
  return runs;
}

/**
 * Word-wraps rich TextRuns cleanly to a maximum character count (exact for monospace 12pt Courier).
 */
function wrapRunsMonospace(runs: TextRun[], maxChars: number): WrappedLine[] {
  if (runs.length === 0) return [{ runs: [], plainText: '' }];

  // Tokenize runs into words, spaces, and explicit newlines preserving formatting
  const tokens: TextRun[] = [];
  for (const run of runs) {
    const parts = run.text.split(/(\n|\s+)/);
    for (const part of parts) {
      if (!part) continue;
      tokens.push({ ...run, text: part });
    }
  }

  const lines: WrappedLine[] = [];
  let currentRuns: TextRun[] = [];
  let currentLen = 0;

  const pushLine = () => {
    // Trim trailing whitespace on wrapped lines
    while (
      currentRuns.length > 0 &&
      /^\s+$/.test(currentRuns[currentRuns.length - 1].text)
    ) {
      currentRuns.pop();
    }
    const plainText = currentRuns.map((r) => r.text).join('');
    lines.push({ runs: currentRuns, plainText });
    currentRuns = [];
    currentLen = 0;
  };

  for (const token of tokens) {
    if (token.text === '\n') {
      pushLine();
      continue;
    }
    if (/^\s+$/.test(token.text) && currentLen === 0) {
      continue;
    }

    if (currentLen + token.text.length <= maxChars) {
      currentRuns.push(token);
      currentLen += token.text.length;
    } else if (token.text.length > maxChars) {
      // Break long unbroken word cleanly across lines
      let remaining = token.text;
      while (remaining.length > 0) {
        const room = Math.max(1, maxChars - currentLen);
        const slice = remaining.slice(0, room);
        currentRuns.push({ ...token, text: slice });
        currentLen += slice.length;
        remaining = remaining.slice(room);
        if (remaining.length > 0) pushLine();
      }
    } else {
      pushLine();
      if (!/^\s+$/.test(token.text)) {
        currentRuns.push(token);
        currentLen = token.text.length;
      }
    }
  }

  if (currentRuns.length > 0 || lines.length === 0) {
    pushLine();
  }
  return lines;
}

function wrapPlainText(text: string, font: PDFFont, fontSize: number, maxWidth: number): string[] {
  const safe = sanitizeWinAnsi(text);
  const paragraphs = safe.split('\n');
  const out: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      out.push('');
      continue;
    }
    let line = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${line} ${words[i]}`;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        line = candidate;
      } else {
        out.push(line);
        line = words[i];
      }
    }
    out.push(line);
  }
  return out;
}

function pickCourierFont(
  run: TextRun,
  fonts: { regular: PDFFont; bold: PDFFont; italic: PDFFont; boldItalic: PDFFont }
): PDFFont {
  if (run.bold && run.italic) return fonts.boldItalic;
  if (run.bold) return fonts.bold;
  if (run.italic) return fonts.italic;
  return fonts.regular;
}

function drawTitlePage(
  pdfDoc: PDFDocument,
  titlePage: TitlePageData,
  paperSize: PaperSize,
  fonts: { regular: PDFFont; bold: PDFFont; italic: PDFFont; boldItalic: PDFFont }
): void {
  const [pageW, pageH] = getPageDimensions(paperSize);
  const page = pdfDoc.addPage([pageW, pageH]);
  const ink = rgb(0.05, 0.05, 0.05);
  const subtleInk = rgb(0.28, 0.28, 0.28);
  const ruleColor = rgb(0.35, 0.35, 0.35);

  const leftMargin = 86;
  const rightMargin = 86;
  const usableW = pageW - leftMargin - rightMargin;
  const centerX = pageW / 2;

  // Optical upper-middle placement (eliminates cramped tiny text and excessive empty void)
  let cursorY = pageH * 0.64;

  const drawCentered = (text: string, font: PDFFont, size: number, lineHeight: number, color = ink) => {
    const lines = wrapPlainText(text, font, size, usableW);
    for (const line of lines) {
      const w = font.widthOfTextAtSize(line, size);
      page.drawText(line, {
        x: centerX - w / 2,
        y: cursorY,
        size,
        font,
        color,
      });
      cursorY -= lineHeight;
    }
  };

  // Main Title (large, authoritative 22pt Bold Courier)
  if (titlePage.title.trim()) {
    drawCentered(titlePage.title.trim().toUpperCase(), fonts.bold, 22, 28, ink);
    // Clean centered horizontal rule beneath title
    cursorY += 4;
    const ruleW = Math.min(220, usableW * 0.48);
    page.drawLine({
      start: { x: centerX - ruleW / 2, y: cursorY },
      end: { x: centerX + ruleW / 2, y: cursorY },
      thickness: 1.1,
      color: ruleColor,
    });
    cursorY -= 32;
  }

  // Credit ("Written by")
  if (titlePage.credit.trim() && titlePage.author.trim()) {
    drawCentered(titlePage.credit.trim(), fonts.regular, 13, 20, subtleInk);
    cursorY -= 4;
  }

  // Author
  if (titlePage.author.trim()) {
    drawCentered(titlePage.author.trim(), fonts.bold, 15, 24, ink);
    cursorY -= 8;
  }

  // Optional Source ("Based on...")
  if (titlePage.source.trim()) {
    drawCentered(titlePage.source.trim(), fonts.italic, 12.5, 19, subtleInk);
  }

  // Bottom Metadata Bar (Contact on left, Draft Date & Notes on right)
  const hasFooterMeta = Boolean(
    titlePage.contact.trim() || titlePage.draftDate.trim() || titlePage.notes.trim()
  );

  if (hasFooterMeta) {
    const contactLines = titlePage.contact.trim()
      ? wrapPlainText(titlePage.contact.trim(), fonts.regular, 11.5, usableW * 0.48)
      : [];
    const rightBlocks = [titlePage.draftDate.trim(), titlePage.notes.trim()].filter(Boolean).join('\n');
    const rightLines = rightBlocks
      ? wrapPlainText(rightBlocks, fonts.regular, 11.5, usableW * 0.48)
      : [];

    const maxRows = Math.max(contactLines.length, rightLines.length, 1);
    const footerLineH = 15;
    const footerTopY = 76 + maxRows * footerLineH;

    // Subtle divider rule above footer metadata
    page.drawLine({
      start: { x: leftMargin, y: footerTopY + 12 },
      end: { x: pageW - rightMargin, y: footerTopY + 12 },
      thickness: 0.6,
      color: rgb(0.62, 0.62, 0.62),
    });

    contactLines.forEach((line, idx) => {
      page.drawText(line, {
        x: leftMargin,
        y: footerTopY - idx * footerLineH,
        size: 11.5,
        font: fonts.regular,
        color: ink,
      });
    });

    rightLines.forEach((line, idx) => {
      const w = fonts.regular.widthOfTextAtSize(line, 11.5);
      page.drawText(line, {
        x: pageW - rightMargin - w,
        y: footerTopY - idx * footerLineH,
        size: 11.5,
        font: fonts.regular,
        color: ink,
      });
    });
  }
}

export async function generateScreenplayPdf(
  doc: JSONContent,
  titlePage: TitlePageData,
  options: ScreenplayPdfOptions
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const titleText = sanitizeWinAnsi(titlePage.title.trim() || 'Screenplay');
  pdfDoc.setTitle(titleText);
  if (titlePage.author.trim()) {
    pdfDoc.setAuthor(sanitizeWinAnsi(titlePage.author.trim()));
  }

  const fonts = {
    regular: await pdfDoc.embedFont(StandardFonts.Courier),
    bold: await pdfDoc.embedFont(StandardFonts.CourierBold),
    italic: await pdfDoc.embedFont(StandardFonts.CourierOblique),
    boldItalic: await pdfDoc.embedFont(StandardFonts.CourierBoldOblique),
  };

  const hasTitlePage = Boolean(
    titlePage.title.trim() ||
      titlePage.author.trim() ||
      titlePage.source.trim() ||
      titlePage.draftDate.trim() ||
      titlePage.contact.trim() ||
      titlePage.notes.trim()
  );

  if (hasTitlePage) {
    drawTitlePage(pdfDoc, titlePage, options.paperSize, fonts);
  }

  const [pageW, pageH] = getPageDimensions(options.paperSize);
  const leftMargin = 108; // 1.5in
  const rightMargin = 72; // 1.0in
  const topMargin = 72; // 1.0in
  const bottomMargin = 72; // 1.0in
  const contentWidth = pageW - leftMargin - rightMargin;
  const fontSize = 12;
  const lineHeight = 12;
  const charWidth = fonts.regular.widthOfTextAtSize('M', fontSize); // exact 7.2pt for 12pt Courier
  const ink = rgb(0, 0, 0);

  let scriptPageNum = 0;
  let currentPage!: PDFPage;
  let cursorY = 0;

  const startNewScriptPage = () => {
    scriptPageNum++;
    currentPage = pdfDoc.addPage([pageW, pageH]);
    cursorY = pageH - topMargin - fontSize;

    // Industry standard: page numbers begin on Script Page 2 in top-right margin ("2.", "3.", ...)
    if (scriptPageNum >= 2) {
      const label = `${scriptPageNum}.`;
      const w = fonts.regular.widthOfTextAtSize(label, fontSize);
      currentPage.drawText(label, {
        x: pageW - rightMargin - w,
        y: pageH - 42,
        size: fontSize,
        font: fonts.regular,
        color: ink,
      });
    }
  };

  startNewScriptPage();

  // Pre-wrap every screenplay block so orphan protection can look ahead cleanly
  interface PreparedBlock {
    type: ScreenplayElementType;
    lines: WrappedLine[];
    topBlankLines: number;
    xOffset: number;
    align: 'left' | 'right' | 'center';
    sceneNumber?: number;
  }

  const rawNodes = doc.content ?? [];
  const prepared: PreparedBlock[] = [];
  let sceneCounter = 0;

  for (let i = 0; i < rawNodes.length; i++) {
    const node = rawNodes[i];
    const type = (node.type as ScreenplayElementType) || 'action';
    const forceUpper = type === 'sceneHeading' || type === 'character' || type === 'transition';
    const defaultBold = type === 'sceneHeading' && options.boldSceneHeadings;
    const runs = extractRuns(node, forceUpper, defaultBold);

    const hasContent = runs.some((r) => r.text.trim().length > 0);
    if (!hasContent && rawNodes.length > 1) {
      continue;
    }

    let xOffset = 0;
    let maxWidth = contentWidth;
    let topBlankLines = 1;
    let align: 'left' | 'right' | 'center' = 'left';
    let sceneNumber: number | undefined;

    switch (type) {
      case 'sceneHeading':
        sceneCounter++;
        sceneNumber = sceneCounter;
        topBlankLines = 2;
        break;
      case 'action':
        topBlankLines = 1;
        break;
      case 'character':
        xOffset = 158.4; // +2.2in -> 3.7in from left edge
        maxWidth = contentWidth - xOffset;
        topBlankLines = 1;
        break;
      case 'parenthetical':
        xOffset = 115.2; // +1.6in -> 3.1in from left edge
        maxWidth = Math.max(140, contentWidth - xOffset - 108);
        topBlankLines = 0;
        break;
      case 'dialogue':
        xOffset = 72; // +1.0in -> 2.5in from left edge
        maxWidth = Math.max(180, contentWidth - 144);
        topBlankLines = 0;
        break;
      case 'transition':
        align = 'right';
        topBlankLines = 1;
        break;
      case 'general':
        align = node.attrs?.align === 'left' ? 'left' : 'center';
        topBlankLines = 1;
        break;
    }

    const maxChars = Math.max(16, Math.floor(maxWidth / charWidth));
    const lines = wrapRunsMonospace(runs, maxChars);
    prepared.push({ type, lines, topBlankLines, xOffset, align, sceneNumber });
  }

  for (let i = 0; i < prepared.length; i++) {
    const block = prepared[i];
    const atTopOfPage = cursorY >= pageH - topMargin - fontSize - 1;
    const spacingBefore = atTopOfPage ? 0 : block.topBlankLines * lineHeight;
    const blockHeight = block.lines.length * lineHeight;

    // Orphan protection: keep Scene Heading with next 2 lines; keep Character/Parenthetical with following Dialogue
    let keepWithNextHeight = 0;
    const nextBlock = prepared[i + 1];
    if (block.type === 'sceneHeading' && nextBlock) {
      keepWithNextHeight = (nextBlock.topBlankLines + Math.min(2, nextBlock.lines.length)) * lineHeight;
    } else if ((block.type === 'character' || block.type === 'parenthetical') && nextBlock) {
      keepWithNextHeight = Math.min(2, nextBlock.lines.length) * lineHeight;
      if (block.type === 'character' && nextBlock.type === 'parenthetical' && prepared[i + 2]) {
        keepWithNextHeight += lineHeight;
      }
    }

    if (!atTopOfPage && cursorY - spacingBefore - blockHeight - keepWithNextHeight < bottomMargin) {
      startNewScriptPage();
    } else {
      cursorY -= spacingBefore;
    }

    // Draw optional scene numbers in left & right margin gutters
    if (block.type === 'sceneHeading' && options.showSceneNumbers && block.sceneNumber) {
      const numStr = String(block.sceneNumber);
      currentPage.drawText(numStr, {
        x: leftMargin - 42,
        y: cursorY,
        size: fontSize,
        font: fonts.bold,
        color: ink,
      });
      currentPage.drawText(numStr, {
        x: pageW - rightMargin + 16,
        y: cursorY,
        size: fontSize,
        font: fonts.bold,
        color: ink,
      });
    }

    for (const line of block.lines) {
      if (cursorY < bottomMargin) {
        startNewScriptPage();
      }

      const lineW = line.plainText.length * charWidth;
      let drawX = leftMargin + block.xOffset;
      if (block.align === 'right') {
        drawX = pageW - rightMargin - lineW;
      } else if (block.align === 'center') {
        drawX = leftMargin + (contentWidth - lineW) / 2;
      }

      for (const run of line.runs) {
        const font = pickCourierFont(run, fonts);
        const runW = font.widthOfTextAtSize(run.text, fontSize);
        currentPage.drawText(run.text, {
          x: drawX,
          y: cursorY,
          size: fontSize,
          font,
          color: ink,
        });
        if (run.underline && run.text.trim().length > 0) {
          currentPage.drawLine({
            start: { x: drawX, y: cursorY - 1.5 },
            end: { x: drawX + runW, y: cursorY - 1.5 },
            thickness: 0.7,
            color: ink,
          });
        }
        drawX += runW;
      }

      cursorY -= lineHeight;
    }
  }

  return pdfDoc.save();
}

export async function generateShotListPdf(
  scenes: SceneItem[],
  shotLists: Record<string, ShotItem[]>,
  titlePage: TitlePageData,
  fileName: string,
  paperSize: PaperSize
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const titleLabel = sanitizeWinAnsi(
    titlePage.title.trim() || fileName.replace(/\.[^.]+$/, '') || 'Shot List'
  );
  pdfDoc.setTitle(`Shot List - ${titleLabel}`);

  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const monoBold = await pdfDoc.embedFont(StandardFonts.CourierBold);

  // Landscape orientation for comfortable multi-column Shot List tables
  const [portraitW, portraitH] = getPageDimensions(paperSize);
  const pageW = portraitH;
  const pageH = portraitW;
  const margin = 42;
  const usableW = pageW - margin * 2;
  const ink = rgb(0.07, 0.07, 0.07);
  const muted = rgb(0.32, 0.32, 0.32);
  const border = rgb(0.72, 0.72, 0.72);
  const headerFill = rgb(0.93, 0.93, 0.92);

  let totalShots = 0;
  let totalSec = 0;
  for (const scene of scenes) {
    for (const s of shotLists[scene.id] ?? []) {
      totalShots++;
      if (s.status !== 'CUT') totalSec += s.durationSec ?? 0;
    }
  }

  const cols = [
    { key: 'shot', label: 'Shot', width: 46 },
    { key: 'size', label: 'Size', width: 52 },
    { key: 'angle', label: 'Angle', width: 68 },
    { key: 'move', label: 'Movement', width: 68 },
    { key: 'lens', label: 'Lens', width: 48 },
    { key: 'subject', label: 'Subject', width: 84 },
    { key: 'desc', label: 'Description & Notes', width: usableW - 46 - 52 - 68 - 68 - 48 - 84 - 40 - 58 },
    { key: 'sec', label: 'Sec', width: 40 },
    { key: 'status', label: 'Status', width: 58 },
  ];

  const pages: PDFPage[] = [];
  let page!: PDFPage;
  let cursorY = 0;

  const newPage = (isFirst: boolean) => {
    page = pdfDoc.addPage([pageW, pageH]);
    pages.push(page);
    cursorY = pageH - margin;

    if (isFirst) {
      page.drawText(`SHOT LIST: ${titleLabel}`, {
        x: margin,
        y: cursorY - 14,
        size: 15,
        font: bold,
        color: ink,
      });
      const sub = sanitizeWinAnsi(
        `Author: ${titlePage.author.trim() || 'Unspecified'}  |  Draft: ${titlePage.draftDate.trim() || 'Current'}  |  Total Shots: ${totalShots}  |  Est. Duration: ${formatDurationSeconds(totalSec)}`
      );
      page.drawText(sub, {
        x: margin,
        y: cursorY - 30,
        size: 9.5,
        font: regular,
        color: muted,
      });
      page.drawLine({
        start: { x: margin, y: cursorY - 38 },
        end: { x: pageW - margin, y: cursorY - 38 },
        thickness: 1,
        color: ink,
      });
      cursorY -= 54;
    } else {
      page.drawText(`SHOT LIST: ${titleLabel} (continued)`, {
        x: margin,
        y: cursorY - 10,
        size: 9.5,
        font: bold,
        color: muted,
      });
      cursorY -= 24;
    }
  };

  const drawTableHeader = () => {
    const rowH = 19;
    page.drawRectangle({
      x: margin,
      y: cursorY - rowH,
      width: usableW,
      height: rowH,
      color: headerFill,
      borderColor: border,
      borderWidth: 0.6,
    });
    let x = margin;
    for (const col of cols) {
      page.drawText(col.label, {
        x: x + 4,
        y: cursorY - 13,
        size: 8.5,
        font: bold,
        color: ink,
      });
      x += col.width;
    }
    cursorY -= rowH;
  };

  newPage(true);

  if (totalShots === 0) {
    page.drawText('No shots have been added to this screenplay yet.', {
      x: margin,
      y: cursorY - 12,
      size: 10.5,
      font: regular,
      color: muted,
    });
  } else {
    for (const scene of scenes) {
      const shots = [...(shotLists[scene.id] ?? [])].sort((a, b) => a.order - b.order);
      if (shots.length === 0) continue;

      if (cursorY < margin + 72) {
        newPage(false);
      }

      const sceneHeader = sanitizeWinAnsi(
        `Scene ${scene.sceneNumber} - ${scene.heading} (${shots.length} ${shots.length === 1 ? 'shot' : 'shots'})`
      );
      page.drawText(sceneHeader, {
        x: margin,
        y: cursorY - 11,
        size: 10.5,
        font: monoBold,
        color: ink,
      });
      cursorY -= 18;
      drawTableHeader();

      for (const shot of shots) {
        const descCombined = [shot.description, shot.notes ? `Note: ${shot.notes}` : '']
          .filter(Boolean)
          .join(' | ');
        const descLines = wrapPlainText(descCombined || '-', regular, 8.5, cols[6].width - 8);
        const subjLines = wrapPlainText(shot.subject || '-', regular, 8.5, cols[5].width - 8);
        const lineCount = Math.max(descLines.length, subjLines.length, 1);
        const rowH = Math.max(20, lineCount * 11 + 8);

        if (cursorY - rowH < margin + 20) {
          newPage(false);
          drawTableHeader();
        }

        page.drawRectangle({
          x: margin,
          y: cursorY - rowH,
          width: usableW,
          height: rowH,
          borderColor: border,
          borderWidth: 0.5,
        });

        const cellValues = [
          shot.shotNumber,
          shot.shotSize,
          ANGLE_LABELS[shot.angle] ?? shot.angle,
          MOVE_LABELS[shot.movement] ?? shot.movement,
          shot.lens || '-',
          null,
          null,
          shot.durationSec ? `${shot.durationSec}s` : '-',
          STATUS_LABELS[shot.status] ?? shot.status,
        ];

        let x = margin;
        cols.forEach((col, idx) => {
          if (idx > 0) {
            page.drawLine({
              start: { x, y: cursorY },
              end: { x, y: cursorY - rowH },
              thickness: 0.4,
              color: border,
            });
          }
          if (idx === 5) {
            subjLines.forEach((l, li) => {
              page.drawText(l, {
                x: x + 4,
                y: cursorY - 12 - li * 11,
                size: 8.5,
                font: regular,
                color: ink,
              });
            });
          } else if (idx === 6) {
            descLines.forEach((l, li) => {
              page.drawText(l, {
                x: x + 4,
                y: cursorY - 12 - li * 11,
                size: 8.5,
                font: regular,
                color: ink,
              });
            });
          } else {
            const val = sanitizeWinAnsi(cellValues[idx] ?? '');
            page.drawText(val, {
              x: x + 4,
              y: cursorY - 12,
              size: 8.5,
              font: idx === 0 ? monoBold : regular,
              color: ink,
            });
          }
          x += col.width;
        });

        cursorY -= rowH;
      }

      cursorY -= 14;
    }
  }

  // Subtle bottom-right page numbers ("Page 1 of N") with zero URL or app watermark
  pages.forEach((p, idx) => {
    const label = `Page ${idx + 1} of ${pages.length}`;
    const w = regular.widthOfTextAtSize(label, 8.5);
    p.drawText(label, {
      x: pageW - margin - w,
      y: 20,
      size: 8.5,
      font: regular,
      color: muted,
    });
  });

  return pdfDoc.save();
}
