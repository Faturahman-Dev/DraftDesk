import React, { useMemo, useRef, useState } from 'react';
import { formatDurationSeconds } from '../lib/shotListExport';
import { useScriptStore } from '../store/useScriptStore';
import {
  CAMERA_ANGLE_OPTIONS,
  CAMERA_MOVEMENT_OPTIONS,
  SHOT_SIZE_OPTIONS,
  SHOT_STATUS_OPTIONS,
  type CameraAngle,
  type CameraMovement,
  type ShotItem,
  type ShotSize,
  type ShotStatus,
} from '../types/screenplay';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  ImageInsertIcon,
  PlusIcon,
  PrintPdfIcon,
  SaveDiskIcon,
  TrashIcon,
} from './Icons';

interface ShotListViewProps {
  compact?: boolean;
  onOpenSceneInScript: (pos: number) => void;
  onExportCsv: () => void;
  onPrintPdf: () => void;
  onInsertScene: () => void;
  onLoadSample: () => void;
}

export const ShotListView: React.FC<ShotListViewProps> = ({
  compact = false,
  onOpenSceneInScript,
  onExportCsv,
  onPrintPdf,
  onInsertScene,
  onLoadSample,
}) => {
  const scenes = useScriptStore((s) => s.scenes);
  const shotLists = useScriptStore((s) => s.shotLists);
  const smartType = useScriptStore((s) => s.smartType);
  const spellcheck = useScriptStore((s) => s.spellcheck);
  const addShot = useScriptStore((s) => s.addShot);
  const updateShot = useScriptStore((s) => s.updateShot);
  const deleteShot = useScriptStore((s) => s.deleteShot);
  const reorderShot = useScriptStore((s) => s.reorderShot);
  const setViewMode = useScriptStore((s) => s.setViewMode);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ShotStatus>('ALL');
  const [sizeFilter, setSizeFilter] = useState<'ALL' | ShotSize>('ALL');
  const [moveFilter, setMoveFilter] = useState<'ALL' | CameraMovement>('ALL');
  const [dragState, setDragState] = useState<{ sceneId: string; fromIdx: number } | null>(null);
  const imageTargetRef = useRef<{ sceneId: string; shotId: string } | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const summary = useMemo(() => {
    let total = 0;
    let done = 0;
    let totalSec = 0;
    for (const scene of scenes) {
      const shots = shotLists[scene.id] ?? [];
      total += shots.length;
      for (const s of shots) {
        if (s.status === 'DONE') done++;
        if (s.status !== 'CUT') totalSec += s.durationSec ?? 0;
      }
    }
    return { total, done, totalSec };
  }, [scenes, shotLists]);

  const matchesFilters = (shot: ShotItem): boolean => {
    if (statusFilter !== 'ALL' && shot.status !== statusFilter) return false;
    if (sizeFilter !== 'ALL' && shot.shotSize !== sizeFilter) return false;
    if (moveFilter !== 'ALL' && shot.movement !== moveFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      shot.shotNumber.toLowerCase().includes(q) ||
      shot.description.toLowerCase().includes(q) ||
      (shot.subject ?? '').toLowerCase().includes(q) ||
      (shot.lens ?? '').toLowerCase().includes(q) ||
      (shot.equipment ?? '').toLowerCase().includes(q) ||
      (shot.notes ?? '').toLowerCase().includes(q)
    );
  };

  const hasActiveFilter =
    searchQuery.trim() !== '' ||
    statusFilter !== 'ALL' ||
    sizeFilter !== 'ALL' ||
    moveFilter !== 'ALL';

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const target = imageTargetRef.current;
    if (!file || !target) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateShot(target.sceneId, target.shotId, { referenceImage: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="shotlist-container" aria-label="Production Shot List">
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageFileChange}
      />

      {/* SmartType Subject Datalist for inline Subject autocomplete */}
      <datalist id="shot-subject-suggestions">
        {smartType.characters.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>

      {/* Top Header & Summary */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="m-0 text-[16px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            Shot List
          </h1>
          <p className="m-0 mt-0.5 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
            Total Shots: <strong>{summary.total}</strong> | Completed:{' '}
            <strong>
              {summary.done}/{summary.total}
            </strong>{' '}
            | Est. Screen Time: <strong>{formatDurationSeconds(summary.totalSec)}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="secondary-btn" onClick={onPrintPdf}>
            <PrintPdfIcon size={14} />
            Export PDF
          </button>
          <button type="button" className="secondary-btn" onClick={onExportCsv}>
            <SaveDiskIcon size={14} />
            Export CSV
          </button>
          {!compact && (
            <button type="button" className="primary-btn" onClick={() => setViewMode('page')}>
              Return to Script
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div
        className="mb-4 flex flex-wrap items-center gap-2 rounded-[3px] border p-2.5"
        style={{ backgroundColor: 'var(--chrome-bg)', borderColor: 'var(--divider)' }}
      >
        <input
          type="search"
          className="classic-input"
          style={{ flex: '1 1 180px' }}
          placeholder="Search shot #, description, lens, subject..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search shots"
        />

        <select
          className="toolbar-select"
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ShotStatus)}
        >
          <option value="ALL">All Statuses</option>
          {SHOT_STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          className="toolbar-select"
          aria-label="Filter by shot size"
          value={sizeFilter}
          onChange={(e) => setSizeFilter(e.target.value as 'ALL' | ShotSize)}
        >
          <option value="ALL">All Sizes</option>
          {SHOT_SIZE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.value}
            </option>
          ))}
        </select>

        <select
          className="toolbar-select"
          aria-label="Filter by camera movement"
          value={moveFilter}
          onChange={(e) => setMoveFilter(e.target.value as 'ALL' | CameraMovement)}
        >
          <option value="ALL">All Movements</option>
          {CAMERA_MOVEMENT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        {hasActiveFilter && (
          <button
            type="button"
            className="secondary-btn"
            style={{ minHeight: 28, padding: '2px 10px' }}
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('ALL');
              setSizeFilter('ALL');
              setMoveFilter('ALL');
            }}
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Empty state if screenplay has no scenes yet */}
      {scenes.length === 0 ? (
        <div
          className="rounded-[3px] border p-6 text-center"
          style={{ backgroundColor: 'var(--elevated-bg)', borderColor: 'var(--control-border)' }}
        >
          <h2 className="m-0 mb-1 text-[14px] font-semibold">No scenes available for Shot List</h2>
          <p className="m-0 mb-4 text-[12.5px]" style={{ color: 'var(--text-secondary)' }}>
            Add a Scene Heading to your screenplay first, or load the sample screenplay with
            pre-built sample shots.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className="primary-btn" onClick={onInsertScene}>
              <PlusIcon size={14} />
              Insert First Scene
            </button>
            <button type="button" className="secondary-btn" onClick={onLoadSample}>
              Load Sample Script
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {scenes.map((scene) => {
            const allSceneShots = [...(shotLists[scene.id] ?? [])].sort(
              (a, b) => a.order - b.order
            );
            const visibleShots = allSceneShots.filter(matchesFilters);
            const sceneDurSec = allSceneShots.reduce(
              (sum, s) => (s.status === 'CUT' ? sum : sum + (s.durationSec ?? 0)),
              0
            );

            return (
              <section
                key={scene.id}
                className="overflow-hidden rounded-[3px] border"
                style={{
                  backgroundColor: 'var(--elevated-bg)',
                  borderColor: 'var(--control-border)',
                }}
              >
                <div
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                  style={{
                    backgroundColor: 'var(--chrome-bg)',
                    borderBottom: '1px solid var(--divider)',
                  }}
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      className="border-0 bg-transparent p-0 text-left font-script text-[13px] font-bold cursor-pointer"
                      style={{ color: 'var(--text-primary)' }}
                      onClick={() => onOpenSceneInScript(scene.pos)}
                      title="Jump to scene in script"
                    >
                      Scene {scene.sceneNumber} - {scene.heading}
                    </button>
                    <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {allSceneShots.length} {allSceneShots.length === 1 ? 'shot' : 'shots'} | Est.{' '}
                      {formatDurationSeconds(sceneDurSec)} | Page {scene.pageNumber}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="primary-btn"
                    style={{ minHeight: 28, padding: '3px 10px', fontSize: 12 }}
                    onClick={() => addShot(scene.id, scene.sceneNumber)}
                  >
                    <PlusIcon size={13} />
                    Add Shot
                  </button>
                </div>

                {visibleShots.length === 0 ? (
                  <div className="px-3 py-3 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                    {allSceneShots.length === 0
                      ? `No shots added to Scene ${scene.sceneNumber} yet. Click "+ Add Shot" to start Shot ${scene.sceneNumber}A.`
                      : 'No shots in this scene match the current filter.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="shot-table">
                      <thead>
                        <tr>
                          <th style={{ width: 66 }}>Shot #</th>
                          <th style={{ width: 92 }}>Size</th>
                          <th style={{ width: 108 }}>Angle</th>
                          <th style={{ width: 108 }}>Movement</th>
                          {!compact && <th style={{ width: 72 }}>Lens</th>}
                          {!compact && <th style={{ width: 112 }}>Subject</th>}
                          <th style={{ minWidth: 180 }}>Description &amp; Notes</th>
                          {!compact && <th style={{ width: 112 }}>Audio / Gear</th>}
                          <th style={{ width: 62 }}>Sec</th>
                          <th style={{ width: 92 }}>Status</th>
                          <th style={{ width: 96 }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleShots.map((shot, idx) => (
                          <tr
                            key={shot.id}
                            draggable={!hasActiveFilter}
                            onDragStart={() => setDragState({ sceneId: scene.id, fromIdx: idx })}
                            onDragOver={(e) => {
                              if (dragState?.sceneId === scene.id) e.preventDefault();
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              if (dragState && dragState.sceneId === scene.id) {
                                reorderShot(scene.id, dragState.fromIdx, idx);
                              }
                              setDragState(null);
                            }}
                            onDragEnd={() => setDragState(null)}
                          >
                            <td>
                              <input
                                type="text"
                                className="shot-inline-input font-script font-bold"
                                aria-label="Shot number"
                                value={shot.shotNumber}
                                onChange={(e) =>
                                  updateShot(scene.id, shot.id, { shotNumber: e.target.value })
                                }
                              />
                            </td>
                            <td>
                              <select
                                className="shot-inline-select"
                                aria-label={`Shot size for ${shot.shotNumber}`}
                                value={shot.shotSize}
                                onChange={(e) =>
                                  updateShot(scene.id, shot.id, {
                                    shotSize: e.target.value as ShotSize,
                                  })
                                }
                              >
                                {SHOT_SIZE_OPTIONS.map((o) => (
                                  <option key={o.value} value={o.value}>
                                    {o.value}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td>
                              <select
                                className="shot-inline-select"
                                aria-label={`Camera angle for ${shot.shotNumber}`}
                                value={shot.angle}
                                onChange={(e) =>
                                  updateShot(scene.id, shot.id, {
                                    angle: e.target.value as CameraAngle,
                                  })
                                }
                              >
                                {CAMERA_ANGLE_OPTIONS.map((o) => (
                                  <option key={o.value} value={o.value}>
                                    {o.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td>
                              <select
                                className="shot-inline-select"
                                aria-label={`Camera movement for ${shot.shotNumber}`}
                                value={shot.movement}
                                onChange={(e) =>
                                  updateShot(scene.id, shot.id, {
                                    movement: e.target.value as CameraMovement,
                                  })
                                }
                              >
                                {CAMERA_MOVEMENT_OPTIONS.map((o) => (
                                  <option key={o.value} value={o.value}>
                                    {o.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                            {!compact && (
                              <td>
                                <input
                                  type="text"
                                  className="shot-inline-input"
                                  placeholder="35mm"
                                  aria-label={`Lens for ${shot.shotNumber}`}
                                  value={shot.lens ?? ''}
                                  onChange={(e) =>
                                    updateShot(scene.id, shot.id, { lens: e.target.value })
                                  }
                                />
                              </td>
                            )}
                            {!compact && (
                              <td>
                                <input
                                  type="text"
                                  list="shot-subject-suggestions"
                                  className="shot-inline-input"
                                  placeholder="Character / prop"
                                  aria-label={`Subject for ${shot.shotNumber}`}
                                  value={shot.subject ?? ''}
                                  onChange={(e) =>
                                    updateShot(scene.id, shot.id, { subject: e.target.value })
                                  }
                                />
                              </td>
                            )}
                            <td>
                              <input
                                type="text"
                                spellCheck={spellcheck}
                                className="shot-inline-input"
                                placeholder="Action / framing description..."
                                aria-label={`Description for ${shot.shotNumber}`}
                                value={shot.description}
                                onChange={(e) =>
                                  updateShot(scene.id, shot.id, { description: e.target.value })
                                }
                              />
                              {shot.referenceImage && (
                                <img
                                  src={shot.referenceImage}
                                  alt={`Reference frame for shot ${shot.shotNumber}`}
                                  className="mt-1 max-h-14 rounded-[2px] border"
                                  style={{ borderColor: 'var(--divider)' }}
                                />
                              )}
                            </td>
                            {!compact && (
                              <td>
                                <input
                                  type="text"
                                  className="shot-inline-input"
                                  placeholder="Boom / Gimbal"
                                  aria-label={`Audio or equipment for ${shot.shotNumber}`}
                                  value={shot.equipment ?? ''}
                                  onChange={(e) =>
                                    updateShot(scene.id, shot.id, { equipment: e.target.value })
                                  }
                                />
                              </td>
                            )}
                            <td>
                              <input
                                type="number"
                                min={0}
                                max={999}
                                className="shot-inline-input tabular-nums"
                                aria-label={`Duration in seconds for ${shot.shotNumber}`}
                                value={shot.durationSec ?? ''}
                                onChange={(e) =>
                                  updateShot(scene.id, shot.id, {
                                    durationSec: e.target.value ? Number(e.target.value) : 0,
                                  })
                                }
                              />
                            </td>
                            <td>
                              <select
                                className={`shot-status-select shot-status-${shot.status}`}
                                aria-label={`Status for ${shot.shotNumber}`}
                                value={shot.status}
                                onChange={(e) =>
                                  updateShot(scene.id, shot.id, {
                                    status: e.target.value as ShotStatus,
                                  })
                                }
                              >
                                {SHOT_STATUS_OPTIONS.map((o) => (
                                  <option key={o.value} value={o.value}>
                                    {o.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td>
                              <div className="flex items-center gap-0.5">
                                {!hasActiveFilter && (
                                  <>
                                    <button
                                      type="button"
                                      className="rich-note-btn"
                                      disabled={idx === 0}
                                      onClick={() => reorderShot(scene.id, idx, idx - 1)}
                                      title="Move shot up"
                                      aria-label={`Move shot ${shot.shotNumber} up`}
                                    >
                                      <ChevronUpIcon size={12} />
                                    </button>
                                    <button
                                      type="button"
                                      className="rich-note-btn"
                                      disabled={idx === visibleShots.length - 1}
                                      onClick={() => reorderShot(scene.id, idx, idx + 1)}
                                      title="Move shot down"
                                      aria-label={`Move shot ${shot.shotNumber} down`}
                                    >
                                      <ChevronDownIcon size={12} />
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  className="rich-note-btn"
                                  onClick={() => {
                                    imageTargetRef.current = { sceneId: scene.id, shotId: shot.id };
                                    imageInputRef.current?.click();
                                  }}
                                  title="Attach storyboard / reference image"
                                  aria-label={`Attach reference image to shot ${shot.shotNumber}`}
                                >
                                  <ImageInsertIcon size={12} />
                                </button>
                                <button
                                  type="button"
                                  className="rich-note-btn"
                                  onClick={() => deleteShot(scene.id, shot.id)}
                                  title="Delete shot"
                                  aria-label={`Delete shot ${shot.shotNumber}`}
                                >
                                  <TrashIcon size={12} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
