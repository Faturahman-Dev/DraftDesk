import React from 'react';
import { formatDurationSeconds } from '../lib/shotListExport';
import { useScriptStore } from '../store/useScriptStore';

export const PrintableShotList: React.FC = () => {
  const titlePage = useScriptStore((s) => s.titlePage);
  const fileName = useScriptStore((s) => s.fileName);
  const scenes = useScriptStore((s) => s.scenes);
  const shotLists = useScriptStore((s) => s.shotLists);

  let totalShots = 0;
  let totalSec = 0;
  for (const scene of scenes) {
    for (const s of shotLists[scene.id] ?? []) {
      totalShots++;
      if (s.status !== 'CUT') totalSec += s.durationSec ?? 0;
    }
  }

  return (
    <section className="print-shotlist-sheet" aria-hidden="true">
      <div style={{ marginBottom: '12pt', borderBottom: '2px solid #000', paddingBottom: '6pt' }}>
        <h1 style={{ margin: 0, fontSize: '15pt' }}>
          SHOT LIST: {titlePage.title.trim() || fileName.replace(/\.[^.]+$/, '')}
        </h1>
        <div style={{ fontSize: '9.5pt', marginTop: '3pt' }}>
          Author: {titlePage.author.trim() || 'Unspecified'} | Draft:{' '}
          {titlePage.draftDate.trim() || 'Current'} | Total Shots: {totalShots} | Est. Duration:{' '}
          {formatDurationSeconds(totalSec)}
        </div>
      </div>

      {scenes.map((scene) => {
        const shots = [...(shotLists[scene.id] ?? [])].sort((a, b) => a.order - b.order);
        if (shots.length === 0) return null;
        return (
          <div key={scene.id} style={{ breakInside: 'avoid', marginBottom: '14pt' }}>
            <h2 style={{ margin: '0 0 4pt', fontSize: '11pt', fontFamily: 'Courier Prime, monospace' }}>
              Scene {scene.sceneNumber} - {scene.heading} ({shots.length}{' '}
              {shots.length === 1 ? 'shot' : 'shots'})
            </h2>
            <table>
              <thead>
                <tr>
                  <th style={{ width: '7%' }}>Shot</th>
                  <th style={{ width: '9%' }}>Size</th>
                  <th style={{ width: '11%' }}>Angle</th>
                  <th style={{ width: '11%' }}>Move</th>
                  <th style={{ width: '8%' }}>Lens</th>
                  <th style={{ width: '12%' }}>Subject</th>
                  <th>Description / Notes</th>
                  <th style={{ width: '7%' }}>Sec</th>
                  <th style={{ width: '9%' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {shots.map((shot) => (
                  <tr key={shot.id}>
                    <td>
                      <strong>{shot.shotNumber}</strong>
                    </td>
                    <td>{shot.shotSize}</td>
                    <td>{shot.angle}</td>
                    <td>{shot.movement}</td>
                    <td>{shot.lens || '-'}</td>
                    <td>{shot.subject || '-'}</td>
                    <td>
                      {shot.description}
                      {shot.notes ? ` (${shot.notes})` : ''}
                    </td>
                    <td>{shot.durationSec ?? '-'}</td>
                    <td>{shot.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </section>
  );
};
