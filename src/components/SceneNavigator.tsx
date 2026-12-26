import React, { useMemo, useRef, useState } from 'react';
import { stripHtmlToPlainText } from '../lib/metaSidecar';
import { useScriptStore } from '../store/useScriptStore';
import { ChevronDownIcon, ChevronUpIcon, CloseIcon, PlusIcon } from './Icons';

interface SceneNavigatorProps {
  onJumpToPos: (pos: number) => void;
  onReorderScene: (fromIndex: number, toIndex: number) => void;
  onInsertScene: () => void;
  onLoadSample: () => void;
}

export const SceneNavigator: React.FC<SceneNavigatorProps> = ({
  onJumpToPos,
  onReorderScene,
  onInsertScene,
  onLoadSample,
}) => {
  const scenes = useScriptStore((s) => s.scenes);
  const characterStats = useScriptStore((s) => s.characterStats);
  const shotLists = useScriptStore((s) => s.shotLists);
  const sceneRichNotes = useScriptStore((s) => s.sceneRichNotes);
  const activeSceneId = useScriptStore((s) => s.activeSceneId);
  const navigatorTab = useScriptStore((s) => s.navigatorTab);
  const setNavigatorTab = useScriptStore((s) => s.setNavigatorTab);
  const setShowNavigator = useScriptStore((s) => s.setShowNavigator);
  const setViewMode = useScriptStore((s) => s.setViewMode);

  const [filterQuery, setFilterQuery] = useState('');
  const [dragFromIdx, setDragFromIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const charCycleRef = useRef<Record<string, number>>({});

  const allShots = useMemo(() => {
    const rows: Array<{
      id: string;
      sceneNumber: number;
      scenePos: number;
      shotNumber: string;
      shotSize: string;
      status: string;
      description: string;
    }> = [];
    for (const scene of scenes) {
      const shots = [...(shotLists[scene.id] ?? [])].sort((a, b) => a.order - b.order);
      for (const shot of shots) {
        rows.push({
          id: shot.id,
          sceneNumber: scene.sceneNumber,
          scenePos: scene.pos,
          shotNumber: shot.shotNumber,
          shotSize: shot.shotSize,
          status: shot.status,
          description: shot.description,
        });
      }
    }
    return rows;
  }, [scenes, shotLists]);

  const filteredScenes = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return scenes;
    return scenes.filter(
      (s) =>
        s.heading.toLowerCase().includes(q) ||
        s.beat.toLowerCase().includes(q) ||
        String(s.sceneNumber) === q
    );
  }, [scenes, filterQuery]);

  const filteredChars = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return characterStats;
    return characterStats.filter((c) => c.name.toLowerCase().includes(q));
  }, [characterStats, filterQuery]);

  const filteredShots = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return allShots;
    return allShots.filter(
      (sh) =>
        sh.shotNumber.toLowerCase().includes(q) ||
        sh.description.toLowerCase().includes(q) ||
        sh.shotSize.toLowerCase().includes(q)
    );
  }, [allShots, filterQuery]);

  const isFiltering = filterQuery.trim().length > 0;

  const handleCharacterJump = (name: string, positions: number[]) => {
    if (positions.length === 0) return;
    const prevIdx = charCycleRef.current[name] ?? -1;
    const nextIdx = (prevIdx + 1) % positions.length;
    charCycleRef.current[name] = nextIdx;
    onJumpToPos(positions[nextIdx]);
  };

  return (
    <aside className="side-panel side-panel-left" aria-label="Scene, Character, and Shot Navigator">
      <div className="panel-header">
        <h2 className="panel-title">Navigator</h2>
        <button
          type="button"
          className="toolbar-btn"
          style={{ minHeight: 24, minWidth: 24, padding: 2 }}
          onClick={() => setShowNavigator(false)}
          title="Hide Navigator (Ctrl+\)"
          aria-label="Hide Navigator"
        >
          <CloseIcon size={12} />
        </button>
      </div>

      <div className="panel-tabs" role="tablist" aria-label="Navigator sections">
        <button
          type="button"
          role="tab"
          aria-selected={navigatorTab === 'scenes'}
          className={`panel-tab ${navigatorTab === 'scenes' ? 'panel-tab-active' : ''}`}
          onClick={() => setNavigatorTab('scenes')}
        >
          Scenes ({scenes.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={navigatorTab === 'characters'}
          className={`panel-tab ${navigatorTab === 'characters' ? 'panel-tab-active' : ''}`}
          onClick={() => setNavigatorTab('characters')}
        >
          Chars ({characterStats.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={navigatorTab === 'shots'}
          className={`panel-tab ${navigatorTab === 'shots' ? 'panel-tab-active' : ''}`}
          onClick={() => setNavigatorTab('shots')}
        >
          Shots ({allShots.length})
        </button>
      </div>

      <div className="p-2" style={{ borderBottom: '1px solid var(--divider)' }}>
        <label htmlFor="navigator-filter" className="sr-only">
          Filter navigator items
        </label>
        <input
          id="navigator-filter"
          type="search"
          className="classic-input"
          placeholder={
            navigatorTab === 'scenes'
              ? 'Filter scenes...'
              : navigatorTab === 'characters'
                ? 'Filter characters...'
                : 'Filter shots...'
          }
          value={filterQuery}
          onChange={(e) => setFilterQuery(e.target.value)}
        />
      </div>

      <div className="panel-scroll" role="tabpanel">
        {navigatorTab === 'scenes' ? (
          scenes.length === 0 ? (
            <div className="p-3 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
              <p className="m-0 mb-2 font-semibold" style={{ color: 'var(--text-primary)' }}>
                No scenes in this script yet
              </p>
              <p className="m-0 mb-3">
                Type <code>INT. </code> or <code>EXT. </code> in the editor to start Scene 1, or
                insert one now.
              </p>
              <div className="flex flex-col gap-2">
                <button type="button" className="primary-btn w-full" onClick={onInsertScene}>
                  <PlusIcon size={13} />
                  Insert Scene Heading
                </button>
                <button type="button" className="secondary-btn w-full" onClick={onLoadSample}>
                  Load Sample Script
                </button>
              </div>
            </div>
          ) : filteredScenes.length === 0 ? (
            <div className="p-3 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
              <p className="m-0 mb-2">No scenes match &quot;{filterQuery}&quot;.</p>
              <button
                type="button"
                className="secondary-btn w-full"
                onClick={() => setFilterQuery('')}
              >
                Clear Filter
              </button>
            </div>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {filteredScenes.map((scene) => {
                const realIdx = scene.sceneNumber - 1;
                const isActive = scene.id === activeSceneId;
                const isDropTarget = dragOverIdx === realIdx && dragFromIdx !== realIdx;
                const shotCount = (shotLists[scene.id] ?? []).length;
                const hasNote = Boolean(
                  stripHtmlToPlainText(sceneRichNotes[scene.id]?.html ?? '')
                );

                return (
                  <li
                    key={scene.id}
                    draggable={!isFiltering}
                    onDragStart={(e) => {
                      setDragFromIdx(realIdx);
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', String(realIdx));
                    }}
                    onDragOver={(e) => {
                      if (isFiltering) return;
                      e.preventDefault();
                      setDragOverIdx(realIdx);
                    }}
                    onDragLeave={() => {
                      if (dragOverIdx === realIdx) setDragOverIdx(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragFromIdx !== null && dragFromIdx !== realIdx) {
                        onReorderScene(dragFromIdx, realIdx);
                      }
                      setDragFromIdx(null);
                      setDragOverIdx(null);
                    }}
                    onDragEnd={() => {
                      setDragFromIdx(null);
                      setDragOverIdx(null);
                    }}
                    style={{
                      borderTop: isDropTarget ? '2px solid var(--accent)' : '2px solid transparent',
                    }}
                  >
                    <div
                      className="flex items-start gap-1 rounded-[3px] border p-1.5"
                      style={{
                        backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--elevated-bg)',
                        borderColor: isActive ? 'var(--accent)' : 'var(--divider)',
                      }}
                    >
                      <button
                        type="button"
                        className="min-w-0 flex-1 border-0 bg-transparent p-0 text-left cursor-pointer"
                        onClick={() => onJumpToPos(scene.pos)}
                        title={`${scene.sceneNumber}. ${scene.heading} (Page ${scene.pageNumber})`}
                      >
                        <div
                          className="truncate text-[12px] font-semibold"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {scene.sceneNumber}. {scene.heading}
                        </div>
                        <div
                          className="mt-0.5 flex items-center gap-2 text-[11px]"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <span>p. {scene.pageNumber}</span>
                          {shotCount > 0 && (
                            <span>
                              {shotCount} {shotCount === 1 ? 'shot' : 'shots'}
                            </span>
                          )}
                          {hasNote && <span>Note</span>}
                        </div>
                      </button>

                      {!isFiltering && scenes.length > 1 && (
                        <div className="flex flex-col gap-0.5">
                          <button
                            type="button"
                            className="border-0 bg-transparent p-0.5 cursor-pointer"
                            style={{ color: 'var(--text-secondary)' }}
                            disabled={realIdx === 0}
                            onClick={() => onReorderScene(realIdx, realIdx - 1)}
                            title="Move scene up"
                            aria-label={`Move scene ${scene.sceneNumber} up`}
                          >
                            <ChevronUpIcon size={12} />
                          </button>
                          <button
                            type="button"
                            className="border-0 bg-transparent p-0.5 cursor-pointer"
                            style={{ color: 'var(--text-secondary)' }}
                            disabled={realIdx === scenes.length - 1}
                            onClick={() => onReorderScene(realIdx, realIdx + 1)}
                            title="Move scene down"
                            aria-label={`Move scene ${scene.sceneNumber} down`}
                          >
                            <ChevronDownIcon size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )
        ) : navigatorTab === 'characters' ? (
          characterStats.length === 0 ? (
            <div className="p-3 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
              <p className="m-0 mb-2 font-semibold" style={{ color: 'var(--text-primary)' }}>
                No speaking characters yet
              </p>
              <p className="m-0">
                Press <code>Tab</code> on an Action block or <code>Ctrl+3</code> to create a Character
                cue.
              </p>
            </div>
          ) : filteredChars.length === 0 ? (
            <div className="p-3 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
              <p className="m-0 mb-2">No characters match &quot;{filterQuery}&quot;.</p>
              <button
                type="button"
                className="secondary-btn w-full"
                onClick={() => setFilterQuery('')}
              >
                Clear Filter
              </button>
            </div>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {filteredChars.map((ch) => (
                <li key={ch.name}>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between rounded-[3px] border p-2 text-left cursor-pointer"
                    style={{
                      backgroundColor: 'var(--elevated-bg)',
                      borderColor: 'var(--divider)',
                    }}
                    onClick={() => handleCharacterJump(ch.name, ch.positions)}
                    title={`Jump to next dialogue cue for ${ch.name}`}
                  >
                    <span
                      className="truncate text-[12px] font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {ch.name}
                    </span>
                    <span className="shrink-0 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {ch.dialogueCount} {ch.dialogueCount === 1 ? 'cue' : 'cues'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )
        ) : allShots.length === 0 ? (
          <div className="p-3 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
            <p className="m-0 mb-2 font-semibold" style={{ color: 'var(--text-primary)' }}>
              No shots planned yet
            </p>
            <p className="m-0 mb-3">
              Open the Shot List from the Production ribbon tab to plan camera framing per scene.
            </p>
            <button
              type="button"
              className="secondary-btn w-full"
              onClick={() => setViewMode('shotList')}
            >
              Open Shot List
            </button>
          </div>
        ) : filteredShots.length === 0 ? (
          <div className="p-3 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
            <p className="m-0 mb-2">No shots match &quot;{filterQuery}&quot;.</p>
            <button
              type="button"
              className="secondary-btn w-full"
              onClick={() => setFilterQuery('')}
            >
              Clear Filter
            </button>
          </div>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {filteredShots.map((sh) => (
              <li key={sh.id}>
                <button
                  type="button"
                  className="flex w-full flex-col gap-0.5 rounded-[3px] border p-2 text-left cursor-pointer"
                  style={{
                    backgroundColor: 'var(--elevated-bg)',
                    borderColor: 'var(--divider)',
                  }}
                  onClick={() => onJumpToPos(sh.scenePos)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-script text-[12px] font-bold">
                      {sh.shotNumber} ({sh.shotSize})
                    </span>
                    <span className={`shot-status-select shot-status-${sh.status}`} style={{ fontSize: 10, padding: '1px 5px' }}>
                      {sh.status}
                    </span>
                  </div>
                  <div className="truncate text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
                    {sh.description || `Scene ${sh.sceneNumber} shot`}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
};
