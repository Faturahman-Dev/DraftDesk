import type { AppConfig, AutosaveSnapshot, RecentFileEntry } from '../types/screenplay';

const CONFIG_STORAGE_KEY = 'draftdesk:config:v1';
const AUTOSAVE_STORAGE_KEY = 'draftdesk:autosave:v1';

export const DEFAULT_APP_CONFIG: AppConfig = {
  recentFiles: [],
  theme: 'light',
  paperSize: 'letter',
  nightPaper: false,
  zoom: 1,
  showSceneNumbers: false,
  spellcheck: false,
  smartTypeEnabled: true,
  autoFormatEnabled: true,
  ribbonCollapsed: false,
  boldSceneHeadings: true,
  showRulers: false,
};

export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export function extractFileName(filePath: string): string {
  const normalized = filePath.replace(/\\/g, '/');
  const idx = normalized.lastIndexOf('/');
  return idx >= 0 ? normalized.slice(idx + 1) : normalized;
}

export async function loadAppConfig(): Promise<AppConfig> {
  if (isTauriRuntime()) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      const cfg = await invoke<AppConfig>('load_app_config');
      return { ...DEFAULT_APP_CONFIG, ...cfg };
    } catch {
      return { ...DEFAULT_APP_CONFIG };
    }
  }

  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_APP_CONFIG };
    const parsed = JSON.parse(raw) as Partial<AppConfig>;
    return { ...DEFAULT_APP_CONFIG, ...parsed };
  } catch {
    return { ...DEFAULT_APP_CONFIG };
  }
}

export async function saveAppConfig(config: AppConfig): Promise<void> {
  if (isTauriRuntime()) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      // Strip cachedContent when persisting to native Rust AppConfig
      const nativeConfig = {
        ...config,
        recentFiles: config.recentFiles.map(({ path, name, lastOpened }) => ({
          path,
          name,
          lastOpened,
        })),
      };
      await invoke('save_app_config', { config: nativeConfig });
      return;
    } catch {
      // Fall through silently if native save unavailable
    }
  }

  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

export async function saveAutosaveSnapshot(snapshot: AutosaveSnapshot): Promise<void> {
  if (isTauriRuntime()) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      await invoke('save_autosave_snapshot', { snapshot });
      return;
    } catch {
      // Fallback below
    }
  }
  try {
    localStorage.setItem(AUTOSAVE_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors
  }
}

export async function loadAutosaveSnapshot(): Promise<AutosaveSnapshot | null> {
  if (isTauriRuntime()) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      return await invoke<AutosaveSnapshot | null>('load_autosave_snapshot');
    } catch {
      return null;
    }
  }
  try {
    const raw = localStorage.getItem(AUTOSAVE_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AutosaveSnapshot;
  } catch {
    return null;
  }
}

export async function clearAutosaveSnapshot(): Promise<void> {
  if (isTauriRuntime()) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      await invoke('clear_autosave_snapshot');
      return;
    } catch {
      // Ignore
    }
  }
  try {
    localStorage.removeItem(AUTOSAVE_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export interface OpenedScriptFile {
  path: string | null;
  name: string;
  content: string;
}

export async function openScriptDialog(): Promise<OpenedScriptFile | null> {
  if (isTauriRuntime()) {
    const [{ open }, { invoke }] = await Promise.all([
      import('@tauri-apps/plugin-dialog'),
      import('@tauri-apps/api/core'),
    ]);
    const selected = await open({
      multiple: false,
      title: 'Open Screenplay',
      filters: [
        { name: 'Fountain Screenplay', extensions: ['fountain', 'spmd', 'txt'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });
    if (!selected || Array.isArray(selected)) return null;
    const content = await invoke<string>('read_script_file', { path: selected });
    return {
      path: selected,
      name: extractFileName(selected),
      content,
    };
  }

  // Browser preview fallback using native file input
  return new Promise<OpenedScriptFile | null>((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.fountain,.txt,.spmd';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      const content = await file.text();
      resolve({
        path: file.name,
        name: file.name,
        content,
      });
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
}

export async function openRecentScript(entry: RecentFileEntry): Promise<OpenedScriptFile> {
  if (isTauriRuntime()) {
    const { invoke } = await import('@tauri-apps/api/core');
    const content = await invoke<string>('read_script_file', { path: entry.path });
    return { path: entry.path, name: entry.name, content };
  }
  if (entry.cachedContent !== undefined) {
    return { path: entry.path, name: entry.name, content: entry.cachedContent };
  }
  throw new Error(
    `Cannot reopen "${entry.name}" directly in browser mode. Use File > Open to select the file from disk.`
  );
}

export async function writeScriptToPath(path: string, content: string): Promise<void> {
  if (isTauriRuntime()) {
    const { invoke } = await import('@tauri-apps/api/core');
    await invoke('write_script_file', { path, content });
    return;
  }
  // In browser mode, autosave updates localStorage snapshot silently; explicit Save As downloads file.
}

function triggerBrowserDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function saveScriptAsDialog(
  defaultFileName: string,
  content: string,
  format: 'fountain' | 'fdx' | 'csv' = 'fountain'
): Promise<{ path: string; name: string } | null> {
  const ext = format;
  const ensuredName = defaultFileName.toLowerCase().endsWith(`.${ext}`)
    ? defaultFileName
    : `${defaultFileName.replace(/\.[^.]+$/, '')}.${ext}`;

  if (isTauriRuntime()) {
    const [{ save }, { invoke }] = await Promise.all([
      import('@tauri-apps/plugin-dialog'),
      import('@tauri-apps/api/core'),
    ]);
    const dialogTitle =
      format === 'fdx'
        ? 'Export Final Draft (.fdx)'
        : format === 'csv'
          ? 'Export Shot List (.csv)'
          : 'Save Screenplay As';
    const filter =
      format === 'fdx'
        ? [{ name: 'Final Draft XML', extensions: ['fdx'] }]
        : format === 'csv'
          ? [{ name: 'CSV Spreadsheet', extensions: ['csv'] }]
          : [{ name: 'Fountain Screenplay', extensions: ['fountain'] }];

    const targetPath = await save({
      title: dialogTitle,
      defaultPath: ensuredName,
      filters: filter,
    });
    if (!targetPath) return null;
    await invoke('write_script_file', { path: targetPath, content });
    return { path: targetPath, name: extractFileName(targetPath) };
  }

  // Browser preview fallback
  const mime =
    format === 'fdx'
      ? 'application/xml;charset=utf-8'
      : format === 'csv'
        ? 'text/csv;charset=utf-8'
        : 'text/plain;charset=utf-8';
  triggerBrowserDownload(ensuredName, content, mime);
  return { path: ensuredName, name: ensuredName };
}

export async function savePdfDialog(
  defaultFileName: string,
  pdfBytes: Uint8Array
): Promise<{ path: string; name: string } | null> {
  const ensuredName = defaultFileName.toLowerCase().endsWith('.pdf')
    ? defaultFileName
    : `${defaultFileName.replace(/\.[^.]+$/, '')}.pdf`;

  if (isTauriRuntime()) {
    const [{ save }, { invoke }] = await Promise.all([
      import('@tauri-apps/plugin-dialog'),
      import('@tauri-apps/api/core'),
    ]);
    const targetPath = await save({
      title: 'Export PDF',
      defaultPath: ensuredName,
      filters: [{ name: 'PDF Document', extensions: ['pdf'] }],
    });
    if (!targetPath) return null;
    await invoke('write_binary_file', {
      path: targetPath,
      bytes: Array.from(pdfBytes),
    });
    return { path: targetPath, name: extractFileName(targetPath) };
  }

  // Browser preview fallback
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = ensuredName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { path: ensuredName, name: ensuredName };
}
