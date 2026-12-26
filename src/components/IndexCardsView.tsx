import React, { useState } from 'react';
import { useScriptStore } from '../store/useScriptStore';
import { ChevronDownIcon, ChevronUpIcon, PlusIcon } from './Icons';

interface IndexCardsViewProps {
  onOpenSceneInEditor: (pos: number) => void;
  onReorderScene: (fromIndex: number, toIndex: number) => void;
  onAddSceneCard: () => void;
  onLoadSample: () => void;
}

export const IndexCardsView: React.FC<IndexCardsViewProps> = ({
  onOpenSceneInEditor,
  onReorderScene,
  onAddSceneCard,
  onLoadSample,
}) => {
  const scenes = useScriptStore((s) => s.scenes);
  const setSceneBeat = useScriptStore((s) => s.setSceneBeat);
  const setViewMode = useScriptStore((s) => s.setViewMode);

  const [dragFromIdx, setDragFromIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  return (
    <div className="cards-board" aria-label="Index Cards Beat Board">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="m-0 text-[16px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            Index Cards (Beat Board)
          </h1>
          <p className="m-0 mt-0.5 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
            Drag cards or use the move buttons to reorder full scenes in your screenplay.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" className="primary-btn" onClick={onAddSceneCard}>
            <PlusIcon size={14} />
            Add Scene Card
          </button>
          <button type="button" className="secondary-btn" onClick={() => setViewMode('page')}>
            Return to Page View
          </button>
        </div>
      </div>

      {scenes.length === 0 ? (
        <div
          className="rounded-[3px] border p-6 text-center"
          style={{
            backgroundColor: 'var(--elevated-bg)',
            borderColor: 'var(--control-border)',
          }}
        >
          <h2 className="m-0 mb-1 text-[14px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            No scene cards yet
          </h2>
          <p className="m-0 mb-4 text-[12.5px]" style={{ color: 'var(--text-secondary)' }}>
            Create your first scene card here or load the sample screenplay to explore the Beat Board.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className="primary-btn" onClick={onAddSceneCard}>
              <PlusIcon size={14} />
              Create First Scene
            </button>
            <button type="button" className="secondary-btn" onClick={onLoadSample}>
              Load Sample Script
            </button>
          </div>
        </div>
      ) : (
        <div className="cards-grid">
          {scenes.map((scene, idx) => {
            const isTarget = dragOverIdx === idx && dragFromIdx !== idx;
            return (
              <article
                key={scene.id}
                className="index-card"
                draggable
                onDragStart={(e) => {
                  setDragFromIdx(idx);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', String(idx));
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverIdx(idx);
                }}
                onDragLeave={() => {
                  if (dragOverIdx === idx) setDragOverIdx(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragFromIdx !== null && dragFromIdx !== idx) {
                    onReorderScene(dragFromIdx, idx);
                  }
                  setDragFromIdx(null);
                  setDragOverIdx(null);
                }}
                onDragEnd={() => {
                  setDragFromIdx(null);
                  setDragOverIdx(null);
                }}
                style={{
                  outline: isTarget ? '2px solid var(--accent)' : undefined,
                }}
              >
                <div className="index-card-header">
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold" style={{ color: 'var(--accent)' }}>
                      Scene {scene.sceneNumber} | p. {scene.pageNumber}
                    </div>
                    <div className="index-card-heading mt-0.5">{scene.heading}</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      className="toolbar-btn"
                      style={{ minHeight: 24, minWidth: 24, padding: 2 }}
                      disabled={idx === 0}
                      onClick={() => onReorderScene(idx, idx - 1)}
                      title="Move scene earlier"
                      aria-label={`Move scene ${scene.sceneNumber} earlier`}
                    >
                      <ChevronUpIcon size={12} />
                    </button>
                    <button
                      type="button"
                      className="toolbar-btn"
                      style={{ minHeight: 24, minWidth: 24, padding: 2 }}
                      disabled={idx === scenes.length - 1}
                      onClick={() => onReorderScene(idx, idx + 1)}
                      title="Move scene later"
                      aria-label={`Move scene ${scene.sceneNumber} later`}
                    >
                      <ChevronDownIcon size={12} />
                    </button>
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-2 p-2.5">
                  <label htmlFor={`card-beat-${scene.id}`} className="sr-only">
                    Beat summary for Scene {scene.sceneNumber}
                  </label>
                  <textarea
                    id={`card-beat-${scene.id}`}
                    rows={4}
                    className="classic-input flex-1 resize-none"
                    placeholder="Write the story beat or objective for this scene..."
                    value={scene.beat}
                    onChange={(e) => setSceneBeat(scene.id, e.target.value)}
                  />

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {scene.notes.length} {scene.notes.length === 1 ? 'note' : 'notes'} |{' '}
                      {Math.max(1, Math.round(scene.lineCount / 7))}/8 pg
                    </span>
                    <button
                      type="button"
                      className="secondary-btn"
                      style={{ minHeight: 26, padding: '2px 10px', fontSize: 11.5 }}
                      onClick={() => onOpenSceneInEditor(scene.pos)}
                    >
                      Open Scene
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
