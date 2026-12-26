import React, { useState } from 'react';
import { useScriptStore } from '../store/useScriptStore';
import type { BeatActColumn, BeatCardColor } from '../types/screenplay';
import { PlusIcon, TrashIcon } from './Icons';

const ACT_COLUMNS: Array<{ key: BeatActColumn; title: string; subtitle: string }> = [
  { key: 'act1', title: 'Act I - Setup', subtitle: 'Opening image, inciting incident' },
  { key: 'act2', title: 'Act II - Confrontation', subtitle: 'Escalation, midpoint, turning point' },
  { key: 'act3', title: 'Act III - Resolution', subtitle: 'Climax and final image' },
  { key: 'unassigned', title: 'Ideas & Parking Lot', subtitle: 'Unassigned beats and research' },
];

const COLOR_SWATCHES: BeatCardColor[] = ['neutral', 'blue', 'amber', 'green', 'rose'];

export const BeatBoardView: React.FC = () => {
  const beatBoardCards = useScriptStore((s) => s.beatBoardCards);
  const addBeatBoardCard = useScriptStore((s) => s.addBeatBoardCard);
  const updateBeatBoardCard = useScriptStore((s) => s.updateBeatBoardCard);
  const deleteBeatBoardCard = useScriptStore((s) => s.deleteBeatBoardCard);
  const setViewMode = useScriptStore((s) => s.setViewMode);
  const spellcheck = useScriptStore((s) => s.spellcheck);

  const [dragCardId, setDragCardId] = useState<string | null>(null);

  return (
    <div className="shotlist-container" aria-label="Beat Board">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="m-0 text-[16px] font-semibold">Beat Board</h1>
          <p className="m-0 mt-0.5 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
            Sketch story beats across acts before or while drafting pages. Saved automatically in{' '}
            <code>.meta.json</code>.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="primary-btn"
            onClick={() => addBeatBoardCard('unassigned', 'New Beat Idea', '', 'blue')}
          >
            <PlusIcon size={13} />
            New Beat Card
          </button>
          <button type="button" className="secondary-btn" onClick={() => setViewMode('page')}>
            Return to Script
          </button>
        </div>
      </div>

      <div className="beatboard-grid">
        {ACT_COLUMNS.map((col) => {
          const colCards = beatBoardCards.filter((c) => c.act === col.key);
          return (
            <section
              key={col.key}
              className="beatboard-col"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (dragCardId) {
                  updateBeatBoardCard(dragCardId, { act: col.key });
                  setDragCardId(null);
                }
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="m-0 text-[13px] font-semibold">{col.title}</h2>
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {col.subtitle}
                  </div>
                </div>
                <button
                  type="button"
                  className="rich-note-btn"
                  onClick={() => addBeatBoardCard(col.key, 'New Beat', '', 'neutral')}
                  title={`Add beat card to ${col.title}`}
                  aria-label={`Add beat card to ${col.title}`}
                >
                  <PlusIcon size={13} />
                </button>
              </div>

              {colCards.length === 0 ? (
                <div
                  className="rounded-[3px] border border-dashed p-3 text-[11.5px]"
                  style={{ borderColor: 'var(--divider)', color: 'var(--text-secondary)' }}
                >
                  Drop a beat card here or click + to add one.
                </div>
              ) : (
                colCards.map((card) => (
                  <article
                    key={card.id}
                    className="beat-card"
                    data-color={card.color}
                    draggable
                    onDragStart={() => setDragCardId(card.id)}
                    onDragEnd={() => setDragCardId(null)}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <input
                        type="text"
                        spellCheck={spellcheck}
                        className="shot-inline-input font-semibold"
                        aria-label="Beat card title"
                        value={card.title}
                        onChange={(e) => updateBeatBoardCard(card.id, { title: e.target.value })}
                      />
                      <button
                        type="button"
                        className="rich-note-btn"
                        onClick={() => deleteBeatBoardCard(card.id)}
                        title="Delete beat card"
                        aria-label={`Delete beat card ${card.title}`}
                      >
                        <TrashIcon size={12} />
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      spellCheck={spellcheck}
                      className="classic-input resize-y"
                      style={{ fontSize: 11.5 }}
                      placeholder="Describe the story beat..."
                      value={card.body}
                      onChange={(e) => updateBeatBoardCard(card.id, { body: e.target.value })}
                    />
                    <div className="flex items-center justify-between gap-1 pt-0.5">
                      <div className="flex items-center gap-1">
                        {COLOR_SWATCHES.map((sw) => (
                          <button
                            key={sw}
                            type="button"
                            className="h-3.5 w-3.5 rounded-[2px] border cursor-pointer"
                            style={{
                              borderColor:
                                card.color === sw ? 'var(--text-primary)' : 'var(--divider)',
                              backgroundColor:
                                sw === 'blue'
                                  ? 'var(--status-planned-fg)'
                                  : sw === 'amber'
                                    ? 'var(--status-setup-fg)'
                                    : sw === 'green'
                                      ? 'var(--status-done-fg)'
                                      : sw === 'rose'
                                        ? 'var(--status-cut-fg)'
                                        : 'var(--divider)',
                            }}
                            title={`Color ${sw}`}
                            aria-label={`Set card color ${sw}`}
                            onClick={() => updateBeatBoardCard(card.id, { color: sw })}
                          />
                        ))}
                      </div>
                      <select
                        className="shot-inline-select"
                        style={{ width: 'auto', fontSize: 11 }}
                        aria-label="Move beat to act column"
                        value={card.act}
                        onChange={(e) =>
                          updateBeatBoardCard(card.id, { act: e.target.value as BeatActColumn })
                        }
                      >
                        {ACT_COLUMNS.map((c) => (
                          <option key={c.key} value={c.key}>
                            {c.title.split(' - ')[0]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </article>
                ))
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
