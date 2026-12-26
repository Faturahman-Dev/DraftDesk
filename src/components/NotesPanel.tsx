import React, { useMemo } from 'react';
import { formatDurationSeconds } from '../lib/shotListExport';
import { useScriptStore } from '../store/useScriptStore';
import {
  CAMERA_MOVEMENT_OPTIONS,
  EMPTY_SCENE_BREAKDOWN,
  SHOT_SIZE_OPTIONS,
  SHOT_STATUS_OPTIONS,
  type CameraMovement,
  type ShotSize,
  type ShotStatus,
} from '../types/screenplay';
import { CloseIcon, PlusIcon, TrashIcon } from './Icons';
import { RichSceneNoteEditor } from './RichSceneNoteEditor';

export const NotesPanel: React.FC = () => {
  const scenes = useScriptStore((s) => s.scenes);
  const activeSceneId = useScriptStore((s) => s.activeSceneId);
  const titlePage = useScriptStore((s) => s.titlePage);
  const rightPanelTab = useScriptStore((s) => s.rightPanelTab);
  const setRightPanelTab = useScriptStore((s) => s.setRightPanelTab);
  const setShowNotes = useScriptStore((s) => s.setShowNotes);
  const setActiveModal = useScriptStore((s) => s.setActiveModal);
  const setViewMode = useScriptStore((s) => s.setViewMode);

  const sceneRichNotes = useScriptStore((s) => s.sceneRichNotes);
  const updateSceneRichNote = useScriptStore((s) => s.updateSceneRichNote);
  const setSceneBeat = useScriptStore((s) => s.setSceneBeat);
  const noteFocusSignal = useScriptStore((s) => s.noteFocusSignal);

  const shotLists = useScriptStore((s) => s.shotLists);
  const addShot = useScriptStore((s) => s.addShot);
  const updateShot = useScriptStore((s) => s.updateShot);
  const deleteShot = useScriptStore((s) => s.deleteShot);

  const sceneBreakdowns = useScriptStore((s) => s.sceneBreakdowns);
  const updateSceneBreakdown = useScriptStore((s) => s.updateSceneBreakdown);
  const spellcheck = useScriptStore((s) => s.spellcheck);

  const activeScene = useMemo(() => {
    if (scenes.length === 0) return null;
    return scenes.find((s) => s.id === activeSceneId) ?? scenes[0];
  }, [scenes, activeSceneId]);

  const activeShots = useMemo(() => {
    if (!activeScene) return [];
    return [...(shotLists[activeScene.id] ?? [])].sort((a, b) => a.order - b.order);
  }, [activeScene, shotLists]);

  const activeShotDuration = useMemo(
    () => activeShots.reduce((sum, s) => sum + (s.durationSec ?? 0), 0),
    [activeShots]
  );

  const activeBreakdown = activeScene
    ? (sceneBreakdowns[activeScene.id] ?? EMPTY_SCENE_BREAKDOWN)
    : EMPTY_SCENE_BREAKDOWN;

  return (
    <aside
      className="side-panel side-panel-right"
      style={{ width: 296, maxWidth: 330 }}
      aria-label="Scene notes, shot list, and breakdown inspector"
    >
      <div className="panel-header">
        <h2 className="panel-title">Inspector</h2>
        <button
          type="button"
          className="toolbar-btn"
          style={{ minHeight: 24, minWidth: 24, padding: 2 }}
          onClick={() => setShowNotes(false)}
          title="Hide Right Panel (Ctrl+Shift+\)"
          aria-label="Hide Right Panel"
        >
          <CloseIcon size={12} />
        </button>
      </div>

      <div className="panel-tabs" role="tablist" aria-label="Inspector sections">
        <button
          type="button"
          role="tab"
          aria-selected={rightPanelTab === 'notes'}
          className={`panel-tab ${rightPanelTab === 'notes' ? 'panel-tab-active' : ''}`}
          onClick={() => setRightPanelTab('notes')}
        >
          Notes
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={rightPanelTab === 'shots'}
          className={`panel-tab ${rightPanelTab === 'shots' ? 'panel-tab-active' : ''}`}
          onClick={() => setRightPanelTab('shots')}
        >
          Shots ({activeShots.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={rightPanelTab === 'breakdown'}
          className={`panel-tab ${rightPanelTab === 'breakdown' ? 'panel-tab-active' : ''}`}
          onClick={() => setRightPanelTab('breakdown')}
        >
          Prep
        </button>
      </div>

      <div className="panel-scroll flex flex-col gap-3" role="tabpanel">
        {/* Active Scene Header Context */}
        {!activeScene ? (
          <div
            className="rounded-[3px] border p-2.5 text-[12px]"
            style={{
              backgroundColor: 'var(--elevated-bg)',
              borderColor: 'var(--divider)',
              color: 'var(--text-secondary)',
            }}
          >
            Add a Scene Heading to attach rich-text notes, shot lists, and production breakdown
            saved automatically in your <code>.meta.json</code> sidecar file.
          </div>
        ) : (
          <div
            className="rounded-[3px] border px-2 py-1.5 font-script text-[11.5px] font-bold"
            style={{
              backgroundColor: 'var(--elevated-bg)',
              borderColor: 'var(--divider)',
              color: 'var(--text-primary)',
            }}
          >
            Scene {activeScene.sceneNumber}: {activeScene.heading}
          </div>
        )}

        {/* TAB 1: RICH-TEXT SCENE NOTES */}
        {rightPanelTab === 'notes' && (
          <>
            {activeScene && (
              <div className="flex flex-col gap-3">
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-[11.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      Rich-Text Scene Note
                    </span>
                    <span className="text-[10.5px]" style={{ color: 'var(--text-secondary)' }}>
                      Saved to .meta.json
                    </span>
                  </div>
                  <RichSceneNoteEditor
                    sceneId={activeScene.id}
                    sceneLabel={`Scene ${activeScene.sceneNumber}: ${activeScene.heading}`}
                    html={sceneRichNotes[activeScene.id]?.html ?? ''}
                    onChangeHtml={(nextHtml) => updateSceneRichNote(activeScene.id, nextHtml)}
                    focusSignal={noteFocusSignal}
                  />
                </div>

                <div>
                  <label
                    htmlFor="scene-beat-input"
                    className="mb-1 block text-[11.5px] font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Beat Summary (synced with Index Cards)
                  </label>
                  <textarea
                    id="scene-beat-input"
                    rows={2}
                    spellCheck={spellcheck}
                    className="classic-input resize-y"
                    placeholder="One-sentence summary of what changes in this scene..."
                    value={activeScene.beat}
                    onChange={(e) => setSceneBeat(activeScene.id, e.target.value)}
                  />
                </div>
              </div>
            )}

            <hr className="m-0 border-0" style={{ borderTop: '1px solid var(--divider)' }} />

            {/* Title Page Info Summary */}
            <section aria-labelledby="title-page-info-heading">
              <h3
                id="title-page-info-heading"
                className="m-0 mb-2 text-[12px] font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                Title Page Info
              </h3>
              <dl
                className="m-0 mb-2.5 flex flex-col gap-1.5 rounded-[3px] border p-2.5 text-[12px]"
                style={{
                  backgroundColor: 'var(--elevated-bg)',
                  borderColor: 'var(--divider)',
                }}
              >
                <div>
                  <dt className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    Title
                  </dt>
                  <dd className="m-0 font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {titlePage.title.trim() || 'Not set'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    Author
                  </dt>
                  <dd className="m-0" style={{ color: 'var(--text-primary)' }}>
                    {titlePage.author.trim() || 'Not set'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    Draft Date
                  </dt>
                  <dd className="m-0" style={{ color: 'var(--text-primary)' }}>
                    {titlePage.draftDate.trim() || 'Not set'}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                className="secondary-btn w-full"
                onClick={() => setActiveModal('titlePage')}
              >
                Edit Title Page...
              </button>
            </section>
          </>
        )}

        {/* TAB 2: SCENE SHOT LIST COMPACT INSPECTOR */}
        {rightPanelTab === 'shots' && activeScene && (
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
              <span>
                {activeShots.length} {activeShots.length === 1 ? 'shot' : 'shots'} | Est.{' '}
                {formatDurationSeconds(activeShotDuration)}
              </span>
              <button
                type="button"
                className="border-0 bg-transparent p-0 text-[11.5px] font-semibold cursor-pointer"
                style={{ color: 'var(--accent)' }}
                onClick={() => setViewMode('shotList')}
              >
                Full Table
              </button>
            </div>

            <button
              type="button"
              className="primary-btn w-full"
              onClick={() => addShot(activeScene.id, activeScene.sceneNumber)}
            >
              <PlusIcon size={13} />
              Add Shot to Scene {activeScene.sceneNumber}
            </button>

            {activeShots.length === 0 ? (
              <p className="m-0 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                No shots planned for Scene {activeScene.sceneNumber} yet. Click above to add Shot{' '}
                {activeScene.sceneNumber}A.
              </p>
            ) : (
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {activeShots.map((shot) => (
                  <li
                    key={shot.id}
                    className="flex flex-col gap-1.5 rounded-[3px] border p-2"
                    style={{
                      backgroundColor: 'var(--elevated-bg)',
                      borderColor: 'var(--divider)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-script text-[12px] font-bold">Shot {shot.shotNumber}</span>
                      <div className="flex items-center gap-1">
                        <select
                          aria-label={`Status for shot ${shot.shotNumber}`}
                          className={`shot-status-select shot-status-${shot.status}`}
                          value={shot.status}
                          onChange={(e) =>
                            updateShot(activeScene.id, shot.id, {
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
                        <button
                          type="button"
                          className="border-0 bg-transparent p-0.5 cursor-pointer"
                          style={{ color: 'var(--text-secondary)' }}
                          onClick={() => deleteShot(activeScene.id, shot.id)}
                          aria-label={`Delete shot ${shot.shotNumber}`}
                          title="Delete shot"
                        >
                          <TrashIcon size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1">
                      <select
                        aria-label={`Shot size for ${shot.shotNumber}`}
                        className="classic-input"
                        style={{ minHeight: 26, fontSize: 11.5, padding: '2px 4px' }}
                        value={shot.shotSize}
                        onChange={(e) =>
                          updateShot(activeScene.id, shot.id, {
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
                      <select
                        aria-label={`Movement for ${shot.shotNumber}`}
                        className="classic-input"
                        style={{ minHeight: 26, fontSize: 11.5, padding: '2px 4px' }}
                        value={shot.movement}
                        onChange={(e) =>
                          updateShot(activeScene.id, shot.id, {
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
                    </div>

                    <textarea
                      rows={2}
                      spellCheck={spellcheck}
                      className="classic-input resize-y"
                      style={{ fontSize: 11.5 }}
                      placeholder="Framing / action description..."
                      value={shot.description}
                      onChange={(e) =>
                        updateShot(activeScene.id, shot.id, { description: e.target.value })
                      }
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* TAB 3: PRODUCTION SCENE BREAKDOWN */}
        {rightPanelTab === 'breakdown' && activeScene && (
          <div className="flex flex-col gap-2.5">
            <p className="m-0 text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
              Production prep notes for Scene {activeScene.sceneNumber}, saved alongside your script
              in <code>.meta.json</code>.
            </p>
            {(
              [
                ['cast', 'Cast / Extras', 'Characters or background extras...'],
                ['props', 'Props', 'Hand props, set dressing items...'],
                ['wardrobe', 'Wardrobe & Continuity', 'Costume notes, wet/damaged continuity...'],
                ['sfx', 'Sound / SFX / VFX', 'Ambience, foley cues, practical effects...'],
              ] as const
            ).map(([field, label, placeholder]) => (
              <div key={field}>
                <label
                  htmlFor={`breakdown-${field}`}
                  className="mb-1 block text-[11.5px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {label}
                </label>
                <textarea
                  id={`breakdown-${field}`}
                  rows={2}
                  spellCheck={spellcheck}
                  className="classic-input resize-y"
                  placeholder={placeholder}
                  value={activeBreakdown[field]}
                  onChange={(e) => updateSceneBreakdown(activeScene.id, { [field]: e.target.value })}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
