import type {
  RichSceneNote,
  SceneNote,
  ScriptSidecarMeta,
} from '../types/screenplay';
import { isTauriRuntime } from './tauriFs';

const META_STORAGE_PREFIX = 'draftdesk:meta:v1:';

export function getSidecarPath(scriptPath: string): string {
  if (/\.[^\\/]+$/.test(scriptPath)) {
    return scriptPath.replace(/\.[^\\/]+$/, '.meta.json');
  }
  return `${scriptPath}.meta.json`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Converts plain Fountain [[note]] entries into structured HTML for Rich-Text Scene Notes
 * when opening a .fountain script that does not yet have a .meta.json sidecar file.
 */
export function legacyNotesToRichNote(notes: SceneNote[]): RichSceneNote | null {
  const nonEmpty = notes.map((n) => n.text.trim()).filter(Boolean);
  if (nonEmpty.length === 0) return null;
  const html =
    nonEmpty.length === 1
      ? `<p>${escapeHtml(nonEmpty[0])}</p>`
      : `<ol>${nonEmpty.map((t) => `<li><p>${escapeHtml(t)}</p></li>`).join('')}</ol>`;
  return {
    html,
    updatedAt: new Date().toISOString(),
  };
}

export function stripHtmlToPlainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function loadSidecarMeta(
  scriptPath: string | null,
  fileName: string
): Promise<ScriptSidecarMeta | null> {
  if (isTauriRuntime() && scriptPath) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      const sidecarPath = getSidecarPath(scriptPath);
      const raw = await invoke<string | null>('read_optional_file', { path: sidecarPath });
      if (!raw) return null;
      return JSON.parse(raw) as ScriptSidecarMeta;
    } catch {
      return null;
    }
  }

  try {
    const key = `${META_STORAGE_PREFIX}${scriptPath || fileName}`;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as ScriptSidecarMeta;
  } catch {
    return null;
  }
}

export async function saveSidecarMeta(
  scriptPath: string | null,
  fileName: string,
  meta: ScriptSidecarMeta
): Promise<void> {
  const serialized = JSON.stringify(meta, null, 2);

  if (isTauriRuntime() && scriptPath) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      const sidecarPath = getSidecarPath(scriptPath);
      await invoke('write_script_file', { path: sidecarPath, content: serialized });
      return;
    } catch {
      // Fallback to localStorage below if sidecar write fails
    }
  }

  try {
    const key = `${META_STORAGE_PREFIX}${scriptPath || fileName}`;
    localStorage.setItem(key, serialized);
  } catch {
    // Ignore storage quota errors
  }
}
