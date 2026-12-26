import type { JSONContent } from '@tiptap/core';
import type { SceneMetadata, ScreenplayElementType, TitlePageData } from '../types/screenplay';

const FDX_TYPE_MAP: Record<ScreenplayElementType, string> = {
  sceneHeading: 'Scene Heading',
  action: 'Action',
  character: 'Character',
  parenthetical: 'Parenthetical',
  dialogue: 'Dialogue',
  transition: 'Transition',
  general: 'General',
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function serializeRuns(node: JSONContent, forceUpper: boolean): string {
  const children = node.content ?? [];
  if (children.length === 0) {
    return '      <Text></Text>';
  }
  return children
    .map((child) => {
      if (child.type === 'hardBreak') {
        return '      <Text>&#10;</Text>';
      }
      const rawText = child.text ?? '';
      const text = forceUpper ? rawText.toUpperCase() : rawText;
      const marks = child.marks ?? [];
      const styles: string[] = [];
      if (marks.some((m) => m.type === 'bold')) styles.push('Bold');
      if (marks.some((m) => m.type === 'italic')) styles.push('Italic');
      if (marks.some((m) => m.type === 'underline')) styles.push('Underline');
      const styleAttr = styles.length > 0 ? ` Style="${styles.join('+')}"` : '';
      return `      <Text${styleAttr}>${escapeXml(text)}</Text>`;
    })
    .join('\n');
}

export function exportToFdx(
  doc: JSONContent,
  titlePage: TitlePageData,
  sceneMetaById: Record<string, SceneMetadata> = {}
): string {
  const nodes = doc.content ?? [];
  const paragraphXml: string[] = [];

  for (const node of nodes) {
    const type = (node.type as ScreenplayElementType) || 'action';
    const fdxType = FDX_TYPE_MAP[type] ?? 'Action';
    const forceUpper = type === 'sceneHeading' || type === 'character' || type === 'transition';
    const alignAttr = type === 'general' ? ' Alignment="Center"' : '';

    const sceneId = typeof node.attrs?.sceneId === 'string' ? node.attrs.sceneId : null;
    const sceneMeta = sceneId ? sceneMetaById[sceneId] : undefined;
    let notesBlock = '';

    if (type === 'sceneHeading' && sceneMeta) {
      const noteItems: string[] = [];
      if (sceneMeta.beat.trim()) {
        noteItems.push(
          `        <ScriptNote Color="#D9E2EC" Name="Beat">\n          <Paragraph>\n            <Text>${escapeXml(sceneMeta.beat.trim())}</Text>\n          </Paragraph>\n        </ScriptNote>`
        );
      }
      for (const note of sceneMeta.notes) {
        if (note.text.trim()) {
          noteItems.push(
            `        <ScriptNote Color="#FFF3CD" Name="Scene Note">\n          <Paragraph>\n            <Text>${escapeXml(note.text.trim())}</Text>\n          </Paragraph>\n        </ScriptNote>`
          );
        }
      }
      if (noteItems.length > 0) {
        notesBlock = `\n      <ScriptNotes>\n${noteItems.join('\n')}\n      </ScriptNotes>`;
      }
    }

    paragraphXml.push(
      `    <Paragraph Type="${fdxType}"${alignAttr}>\n${serializeRuns(node, forceUpper)}${notesBlock}\n    </Paragraph>`
    );
  }

  const titleLines: string[] = [];
  const addCentered = (text: string, style?: string) => {
    if (!text.trim()) return;
    const styleAttr = style ? ` Style="${style}"` : '';
    for (const line of text.split('\n')) {
      titleLines.push(
        `      <Paragraph Alignment="Center">\n        <Text${styleAttr}>${escapeXml(line)}</Text>\n      </Paragraph>`
      );
    }
  };
  addCentered(titlePage.title.toUpperCase(), 'Bold');
  addCentered(titlePage.credit);
  addCentered(titlePage.author);
  addCentered(titlePage.source);
  addCentered(titlePage.draftDate);
  if (titlePage.contact.trim()) {
    for (const line of titlePage.contact.split('\n')) {
      titleLines.push(
        `      <Paragraph Alignment="Left">\n        <Text>${escapeXml(line)}</Text>\n      </Paragraph>`
      );
    }
  }

  const titlePageSection =
    titleLines.length > 0
      ? `\n  <TitlePage>\n    <Content>\n${titleLines.join('\n')}\n    </Content>\n  </TitlePage>`
      : '';

  return [
    '<?xml version="1.0" encoding="UTF-8" standalone="no" ?>',
    '<FinalDraft DocumentType="Script" Template="No" Version="5">',
    '  <Content>',
    paragraphXml.join('\n'),
    '  </Content>' + titlePageSection,
    '</FinalDraft>',
    '',
  ].join('\n');
}
