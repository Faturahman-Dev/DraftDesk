import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EditorContent, type Editor } from '@tiptap/react';
import { TextSelection } from '@tiptap/pm/state';
import { registerSmartTypeKeyBridge } from '../editor/extensions/keymap';
import {
  computeSmartTypeSuggestions,
  type SmartTypeSuggestion,
} from '../editor/extensions/smartType';
import { useScriptStore } from '../store/useScriptStore';
import type { ScreenplayElementType } from '../types/screenplay';

interface EditorCanvasProps {
  editor: Editor | null;
}

interface PageBreakGuide {
  pageNumber: number;
  topPx: number;
}

// 96 CSS px per inch: Letter printable height = 9in (864px), A4 printable height = 246.2mm (~930.5px)
const LETTER_BODY_HEIGHT_PX = 9 * 96;
const A4_BODY_HEIGHT_PX = (246.2 / 25.4) * 96;
const LETTER_TOP_PADDING_PX = 96;
const A4_TOP_PADDING_PX = 96;

export const EditorCanvas: React.FC<EditorCanvasProps> = ({ editor }) => {
  const paperSize = useScriptStore((s) => s.paperSize);
  const zoom = useScriptStore((s) => s.zoom);
  const viewMode = useScriptStore((s) => s.viewMode);
  const showSceneNumbers = useScriptStore((s) => s.showSceneNumbers);
  const boldSceneHeadings = useScriptStore((s) => s.boldSceneHeadings);
  const showRulers = useScriptStore((s) => s.showRulers);
  const titlePage = useScriptStore((s) => s.titlePage);
  const smartType = useScriptStore((s) => s.smartType);
  const smartTypeEnabled = useScriptStore((s) => s.smartTypeEnabled);
  const stats = useScriptStore((s) => s.stats);

  const paperRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const [pageBreaks, setPageBreaks] = useState<PageBreakGuide[]>([]);
  const [suggestions, setSuggestions] = useState<SmartTypeSuggestion[]>([]);
  const [selectedSuggestionIdx, setSelectedSuggestionIdx] = useState(0);
  const [popupCoords, setPopupCoords] = useState<{
    top: number;
    left: number;
    placeAbove: boolean;
  } | null>(null);
  const dismissedForTextRef = useRef<string | null>(null);

  const hasTitlePageContent = useMemo(
    () =>
      Boolean(
        titlePage.title.trim() ||
          titlePage.author.trim() ||
          titlePage.source.trim() ||
          titlePage.draftDate.trim() ||
          titlePage.contact.trim()
      ),
    [titlePage]
  );

  // Recalculate visual page-break ruler positions from actual rendered script height
  const recalculatePageBreaks = useCallback(() => {
    const contentEl = contentRef.current;
    if (!contentEl) return;
    const bodyHeight = paperSize === 'a4' ? A4_BODY_HEIGHT_PX : LETTER_BODY_HEIGHT_PX;
    const topPad = paperSize === 'a4' ? A4_TOP_PADDING_PX : LETTER_TOP_PADDING_PX;
    const actualHeight = contentEl.scrollHeight;
    const estimatedPages = Math.max(stats.pageCount, Math.ceil(actualHeight / bodyHeight));

    const guides: PageBreakGuide[] = [];
    for (let page = 2; page <= estimatedPages; page++) {
      const y = topPad + (page - 1) * bodyHeight;
      if (y < actualHeight + topPad + 20) {
        guides.push({ pageNumber: page, topPx: y });
      }
    }
    setPageBreaks(guides);
  }, [paperSize, stats.pageCount]);

  useEffect(() => {
    recalculatePageBreaks();
    if (!contentRef.current) return;
    const observer = new ResizeObserver(() => recalculatePageBreaks());
    observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, [recalculatePageBreaks]);

  // Accept selected SmartType suggestion into current block
  const applySuggestion = useCallback(
    (suggestion: SmartTypeSuggestion) => {
      if (!editor) return;
      const { state, view } = editor;
      const { $from } = state.selection;
      if ($from.depth < 1) return;

      const blockPos = $from.before(1);
      const node = $from.node(1);
      const start = blockPos + 1;
      const end = start + node.content.size;

      const tr = state.tr.insertText(suggestion.replacement, start, end);
      tr.setSelection(TextSelection.create(tr.doc, start + suggestion.replacement.length));
      view.dispatch(tr.scrollIntoView());
      editor.commands.focus();

      setSuggestions([]);
      setSelectedSuggestionIdx(0);
      dismissedForTextRef.current = suggestion.replacement;
    },
    [editor]
  );

  // Sync SmartType suggestions on selection/text update
  useEffect(() => {
    if (!editor) return;

    const refreshSmartType = () => {
      if (!smartTypeEnabled || !editor.isFocused) {
        setSuggestions([]);
        return;
      }
      const { selection } = editor.state;
      if (!selection.empty || selection.$from.depth < 1) {
        setSuggestions([]);
        return;
      }
      const node = selection.$from.node(1);
      const elementType = node.type.name as ScreenplayElementType;
      const text = node.textContent;

      if (dismissedForTextRef.current === text) {
        setSuggestions([]);
        return;
      }
      dismissedForTextRef.current = null;

      const next = computeSmartTypeSuggestions(elementType, text, smartType);
      setSuggestions(next);
      setSelectedSuggestionIdx(0);

      if (next.length > 0) {
        try {
          const coords = editor.view.coordsAtPos(selection.from);
          const placeAbove = coords.bottom + 215 > window.innerHeight && coords.top > 220;
          setPopupCoords({
            top: placeAbove ? coords.top - 6 : coords.bottom + 6,
            left: Math.min(window.innerWidth - 260, Math.max(12, coords.left)),
            placeAbove,
          });
        } catch {
          setPopupCoords(null);
        }
      } else {
        setPopupCoords(null);
      }
    };

    const handleBlur = () => {
      // Delay slightly so mousedown on popup item completes before closing
      setTimeout(() => setSuggestions([]), 120);
    };

    editor.on('update', refreshSmartType);
    editor.on('selectionUpdate', refreshSmartType);
    editor.on('blur', handleBlur);
    return () => {
      editor.off('update', refreshSmartType);
      editor.off('selectionUpdate', refreshSmartType);
      editor.off('blur', handleBlur);
    };
  }, [editor, smartType, smartTypeEnabled]);

  // Wire SmartType keyboard bridge so Enter/Tab/Arrows/Esc work cleanly inside TipTap
  useEffect(() => {
    registerSmartTypeKeyBridge({
      isOpen: () => suggestions.length > 0,
      onArrowDown: () => {
        if (suggestions.length === 0) return false;
        setSelectedSuggestionIdx((prev) => (prev + 1) % suggestions.length);
        return true;
      },
      onArrowUp: () => {
        if (suggestions.length === 0) return false;
        setSelectedSuggestionIdx((prev) => (prev - 1 + suggestions.length) % suggestions.length);
        return true;
      },
      onAccept: () => {
        if (suggestions.length === 0) return false;
        const chosen = suggestions[selectedSuggestionIdx] ?? suggestions[0];
        if (chosen) {
          applySuggestion(chosen);
          return true;
        }
        return false;
      },
      onDismiss: () => {
        if (suggestions.length === 0) return false;
        if (editor && editor.state.selection.$from.depth >= 1) {
          dismissedForTextRef.current = editor.state.selection.$from.node(1).textContent;
        }
        setSuggestions([]);
        return true;
      },
    });
    return () => registerSmartTypeKeyBridge(null);
  }, [suggestions, selectedSuggestionIdx, applySuggestion, editor]);

  const handlePaperBackgroundClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!editor) return;
    if (e.target === paperRef.current) {
      editor.commands.focus('end');
    }
  };

  return (
    <>
      {/* Dynamic @page size rule so browser/WebView2 print dialog matches US Letter or A4 */}
      <style>{`@media print { @page { size: ${paperSize === 'a4' ? 'A4' : 'letter'}; } }`}</style>

      {/* Dedicated printable Title Page (hidden on screen, printed as page 1 when populated) */}
      <section
        className="print-title-page"
        data-has-content={hasTitlePageContent ? 'true' : 'false'}
        aria-hidden="true"
      >
        <div className="print-title-center">
          {titlePage.title.trim() && <div className="print-title-main">{titlePage.title}</div>}
          {titlePage.credit.trim() && titlePage.author.trim() && (
            <div className="print-title-meta">{titlePage.credit}</div>
          )}
          {titlePage.author.trim() && <div className="print-title-meta">{titlePage.author}</div>}
          {titlePage.source.trim() && <div className="print-title-meta">{titlePage.source}</div>}
        </div>
        <div className="print-title-footer">
          <div className="print-title-contact">{titlePage.contact}</div>
          <div className="print-title-draft">
            {titlePage.draftDate}
            {titlePage.notes ? `\n${titlePage.notes}` : ''}
          </div>
        </div>
      </section>

      <div className="paper-zoom-wrapper" style={{ flexDirection: 'column', alignItems: 'center' }}>
        {showRulers && (
          <div
            className="paper-ruler"
            style={{ width: paperSize === 'a4' ? '210mm' : '8.5in', maxWidth: '100%' }}
            aria-hidden="true"
          >
            {['0"', '1"', '1.5" (Margin)', '2.5" (Dlg)', '3.7" (Char)', '5"', '6"', '7.5"', '8.5"'].map(
              (tick) => (
                <span key={tick}>{tick}</span>
              )
            )}
          </div>
        )}

        <div
          ref={paperRef}
          className="script-paper"
          data-paper={paperSize}
          data-scene-numbers={showSceneNumbers ? 'true' : 'false'}
          data-bold-scenes={boldSceneHeadings ? 'true' : 'false'}
          data-draft-mode={viewMode === 'draft' ? 'true' : 'false'}
          style={zoom !== 1 ? { transform: `scale(${zoom})`, marginBottom: `${(zoom - 1) * 900}px` } : undefined}
          onClick={handlePaperBackgroundClick}
        >
          {/* Visual Page-Break Guides */}
          <div className="page-break-overlay" aria-hidden="true">
            {pageBreaks.map((pb) => (
              <div
                key={pb.pageNumber}
                className="page-break-guide"
                style={{ top: `${pb.topPx}px` }}
              >
                <span className="page-break-label">Page {pb.pageNumber}</span>
                <span className="page-break-number">{pb.pageNumber}.</span>
              </div>
            ))}
          </div>

          <div ref={contentRef} className="script-editor-content">
            <EditorContent editor={editor} />
          </div>
        </div>
      </div>

      {/* SmartType Autocomplete Popup */}
      {suggestions.length > 0 && popupCoords && (
        <div
          className="smarttype-popup"
          role="listbox"
          aria-label="SmartType suggestions"
          style={{
            top: `${popupCoords.top}px`,
            left: `${popupCoords.left}px`,
            transform: popupCoords.placeAbove ? 'translateY(-100%)' : undefined,
          }}
        >
          <div className="smarttype-header">
            SmartType ({suggestions[0].category}) - Tab or Enter to insert
          </div>
          {suggestions.map((item, idx) => (
            <button
              key={`${item.category}-${item.label}`}
              type="button"
              role="option"
              aria-selected={idx === selectedSuggestionIdx}
              className={`smarttype-item ${idx === selectedSuggestionIdx ? 'smarttype-item-active' : ''}`}
              onMouseDown={(e) => {
                e.preventDefault();
                applySuggestion(item);
              }}
            >
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
};
