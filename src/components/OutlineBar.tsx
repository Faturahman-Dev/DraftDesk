import React from 'react';
import { useScriptStore } from '../store/useScriptStore';

interface OutlineBarProps {
  onJumpToPos: (pos: number) => void;
}

export const OutlineBar: React.FC<OutlineBarProps> = ({ onJumpToPos }) => {
  const showOutlineBar = useScriptStore((s) => s.showOutlineBar);
  const scenes = useScriptStore((s) => s.scenes);
  const activeSceneId = useScriptStore((s) => s.activeSceneId);

  if (!showOutlineBar) return null;

  return (
    <nav className="outline-bar" aria-label="Script Scene Outline">
      <span className="shrink-0 text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
        Outline:
      </span>
      {scenes.length === 0 ? (
        <span className="text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
          No scenes in outline yet.
        </span>
      ) : (
        scenes.map((scene) => (
          <button
            key={scene.id}
            type="button"
            className={`outline-chip ${scene.id === activeSceneId ? 'outline-chip-active' : ''}`}
            onClick={() => onJumpToPos(scene.pos)}
            title={scene.beat || `${scene.sceneNumber}. ${scene.heading}`}
          >
            <span>
              {scene.sceneNumber}. {scene.heading}
            </span>
          </button>
        ))
      )}
    </nav>
  );
};
