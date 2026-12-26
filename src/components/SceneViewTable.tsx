import React from 'react';
import { extractLocationFromHeading } from '../lib/smartTypeExtractor';
import { stripHtmlToPlainText } from '../lib/metaSidecar';
import { useScriptStore } from '../store/useScriptStore';
import { PlusIcon } from './Icons';

interface SceneViewTableProps {
  compact?: boolean;
  onOpenScene: (pos: number) => void;
  onInsertScene: () => void;
  onLoadSample: () => void;
}

export const SceneViewTable: React.FC<SceneViewTableProps> = ({
  compact = false,
  onOpenScene,
  onInsertScene,
  onLoadSample,
}) => {
  const scenes = useScriptStore((s) => s.scenes);
  const shotLists = useScriptStore((s) => s.shotLists);
  const sceneRichNotes = useScriptStore((s) => s.sceneRichNotes);
  const setSceneBeat = useScriptStore((s) => s.setSceneBeat);
  const setViewMode = useScriptStore((s) => s.setViewMode);

  return (
    <div className="shotlist-container" aria-label="Scene View Table">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="m-0 text-[16px] font-semibold">Scene View</h1>
          <p className="m-0 mt-0.5 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
            Compact production overview of every scene, location, estimated length, and planned shots.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="primary-btn" onClick={onInsertScene}>
            <PlusIcon size={13} />
            Add Scene
          </button>
          {!compact && (
            <button type="button" className="secondary-btn" onClick={() => setViewMode('page')}>
              Return to Script
            </button>
          )}
        </div>
      </div>

      {scenes.length === 0 ? (
        <div
          className="rounded-[3px] border p-6 text-center"
          style={{ backgroundColor: 'var(--elevated-bg)', borderColor: 'var(--control-border)' }}
        >
          <p className="m-0 mb-3 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
            No scenes in this screenplay yet.
          </p>
          <div className="flex justify-center gap-2">
            <button type="button" className="primary-btn" onClick={onInsertScene}>
              Insert First Scene
            </button>
            <button type="button" className="secondary-btn" onClick={onLoadSample}>
              Load Sample Script
            </button>
          </div>
        </div>
      ) : (
        <div
          className="overflow-x-auto rounded-[3px] border"
          style={{ borderColor: 'var(--control-border)' }}
        >
          <table className="shot-table">
            <thead>
              <tr>
                <th style={{ width: 48 }}>#</th>
                <th>Scene Heading</th>
                <th>Location</th>
                <th style={{ width: 96 }}>Time</th>
                <th style={{ width: 64 }}>Page</th>
                <th style={{ width: 78 }}>Length</th>
                <th style={{ width: 68 }}>Shots</th>
                <th style={{ width: 72 }}>Notes</th>
                <th style={{ minWidth: 200 }}>Beat Summary</th>
                <th style={{ width: 76 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {scenes.map((scene) => {
                const { location, timeOfDay } = extractLocationFromHeading(scene.heading);
                const shotCount = (shotLists[scene.id] ?? []).length;
                const hasNote = Boolean(
                  stripHtmlToPlainText(sceneRichNotes[scene.id]?.html ?? '')
                );
                return (
                  <tr key={scene.id}>
                    <td className="font-semibold tabular-nums">{scene.sceneNumber}</td>
                    <td className="font-script font-bold">{scene.heading}</td>
                    <td>{location || 'Unspecified'}</td>
                    <td>{timeOfDay || 'Unspecified'}</td>
                    <td className="tabular-nums">p. {scene.pageNumber}</td>
                    <td className="tabular-nums">{Math.max(1, Math.round(scene.lineCount / 7))}/8 pg</td>
                    <td className="tabular-nums">{shotCount}</td>
                    <td>{hasNote ? 'Yes' : 'None'}</td>
                    <td>
                      <input
                        type="text"
                        className="shot-inline-input"
                        placeholder="Add beat summary..."
                        aria-label={`Beat summary for Scene ${scene.sceneNumber}`}
                        value={scene.beat}
                        onChange={(e) => setSceneBeat(scene.id, e.target.value)}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="secondary-btn"
                        style={{ minHeight: 26, padding: '2px 8px', fontSize: 11.5 }}
                        onClick={() => onOpenScene(scene.pos)}
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
