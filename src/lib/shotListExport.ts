import {
  CAMERA_ANGLE_OPTIONS,
  CAMERA_MOVEMENT_OPTIONS,
  SHOT_SIZE_OPTIONS,
  SHOT_STATUS_OPTIONS,
  type SceneItem,
  type ShotItem,
} from '../types/screenplay';

const ANGLE_LABEL = Object.fromEntries(CAMERA_ANGLE_OPTIONS.map((o) => [o.value, o.label]));
const MOVE_LABEL = Object.fromEntries(CAMERA_MOVEMENT_OPTIONS.map((o) => [o.value, o.label]));
const SIZE_LABEL = Object.fromEntries(SHOT_SIZE_OPTIONS.map((o) => [o.value, o.label]));
const STATUS_LABEL = Object.fromEntries(SHOT_STATUS_OPTIONS.map((o) => [o.value, o.label]));

/**
 * Suggests the next industry-standard shot code for a scene: 1A, 1B, 1C, ..., 1Z, 1AA.
 */
export function generateNextShotNumber(sceneNumber: number, existingShots: ShotItem[]): string {
  const used = new Set(existingShots.map((s) => s.shotNumber.trim().toUpperCase()));
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i < alphabet.length; i++) {
    const candidate = `${sceneNumber}${alphabet[i]}`;
    if (!used.has(candidate)) return candidate;
  }
  for (let i = 0; i < alphabet.length; i++) {
    const candidate = `${sceneNumber}A${alphabet[i]}`;
    if (!used.has(candidate)) return candidate;
  }
  return `${sceneNumber}-${existingShots.length + 1}`;
}

function escapeCsvCell(value: string | number | undefined): string {
  const str = value === undefined || value === null ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportShotListCsv(
  scenes: SceneItem[],
  shotLists: Record<string, ShotItem[]>
): string {
  const headers = [
    'Scene #',
    'Scene Heading',
    'Shot #',
    'Shot Size',
    'Camera Angle',
    'Movement',
    'Lens',
    'Subject',
    'Description',
    'Audio',
    'Equipment',
    'Duration (sec)',
    'Status',
    'Technical Notes',
  ];

  const rows: string[] = [headers.map(escapeCsvCell).join(',')];

  for (const scene of scenes) {
    const shots = [...(shotLists[scene.id] ?? [])].sort((a, b) => a.order - b.order);
    for (const shot of shots) {
      rows.push(
        [
          scene.sceneNumber,
          scene.heading,
          shot.shotNumber,
          SIZE_LABEL[shot.shotSize] ?? shot.shotSize,
          ANGLE_LABEL[shot.angle] ?? shot.angle,
          MOVE_LABEL[shot.movement] ?? shot.movement,
          shot.lens ?? '',
          shot.subject ?? '',
          shot.description,
          shot.audio ?? '',
          shot.equipment ?? '',
          shot.durationSec ?? '',
          STATUS_LABEL[shot.status] ?? shot.status,
          shot.notes ?? '',
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    }
  }

  return rows.join('\r\n') + '\r\n';
}

export function formatDurationSeconds(totalSeconds: number): string {
  if (!totalSeconds || totalSeconds <= 0) return '0s';
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `${secs}s`;
  return secs === 0 ? `${mins}m` : `${mins}m ${secs}s`;
}
