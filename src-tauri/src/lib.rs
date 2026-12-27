use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use tauri::Manager;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RecentFileEntry {
    pub path: String,
    pub name: String,
    pub last_opened: String,
}

fn default_true() -> bool {
    true
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppConfig {
    pub recent_files: Vec<RecentFileEntry>,
    pub theme: String,
    pub paper_size: String,
    pub night_paper: bool,
    pub zoom: f64,
    pub show_scene_numbers: bool,
    #[serde(default)]
    pub spellcheck: bool,
    #[serde(default = "default_true")]
    pub smart_type_enabled: bool,
    #[serde(default = "default_true")]
    pub auto_format_enabled: bool,
    #[serde(default)]
    pub ribbon_collapsed: bool,
    #[serde(default = "default_true")]
    pub bold_scene_headings: bool,
    #[serde(default)]
    pub show_rulers: bool,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            recent_files: Vec::new(),
            theme: "light".to_string(),
            paper_size: "letter".to_string(),
            night_paper: false,
            zoom: 1.0,
            show_scene_numbers: false,
            spellcheck: false,
            smart_type_enabled: true,
            auto_format_enabled: true,
            ribbon_collapsed: false,
            bold_scene_headings: true,
            show_rulers: false,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AutosaveSnapshot {
    pub file_path: Option<String>,
    pub file_name: String,
    pub content: String,
    pub saved_at: String,
}

fn app_data_path(app: &tauri::AppHandle, filename: &str) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to resolve AppData directory: {e}"))?;
    fs::create_dir_all(&dir).map_err(|e| format!("Failed to create AppData directory: {e}"))?;
    Ok(dir.join(filename))
}

#[tauri::command]
fn load_app_config(app: tauri::AppHandle) -> Result<AppConfig, String> {
    let path = app_data_path(&app, "config.json")?;
    if !path.exists() {
        return Ok(AppConfig::default());
    }
    let raw = fs::read_to_string(&path).map_err(|e| format!("Failed to read config: {e}"))?;
    serde_json::from_str(&raw).map_err(|e| format!("Failed to parse config: {e}"))
}

#[tauri::command]
fn save_app_config(app: tauri::AppHandle, config: AppConfig) -> Result<(), String> {
    let path = app_data_path(&app, "config.json")?;
    let serialized =
        serde_json::to_string_pretty(&config).map_err(|e| format!("Failed to serialize config: {e}"))?;
    fs::write(&path, serialized).map_err(|e| format!("Failed to write config: {e}"))
}

#[tauri::command]
fn save_autosave_snapshot(app: tauri::AppHandle, snapshot: AutosaveSnapshot) -> Result<(), String> {
    let path = app_data_path(&app, "autosave_snapshot.json")?;
    let serialized = serde_json::to_string_pretty(&snapshot)
        .map_err(|e| format!("Failed to serialize snapshot: {e}"))?;
    fs::write(&path, serialized).map_err(|e| format!("Failed to write snapshot: {e}"))
}

#[tauri::command]
fn load_autosave_snapshot(app: tauri::AppHandle) -> Result<Option<AutosaveSnapshot>, String> {
    let path = app_data_path(&app, "autosave_snapshot.json")?;
    if !path.exists() {
        return Ok(None);
    }
    let raw = fs::read_to_string(&path).map_err(|e| format!("Failed to read snapshot: {e}"))?;
    let snapshot: AutosaveSnapshot =
        serde_json::from_str(&raw).map_err(|e| format!("Failed to parse snapshot: {e}"))?;
    Ok(Some(snapshot))
}

#[tauri::command]
fn clear_autosave_snapshot(app: tauri::AppHandle) -> Result<(), String> {
    let path = app_data_path(&app, "autosave_snapshot.json")?;
    if path.exists() {
        fs::remove_file(&path).map_err(|e| format!("Failed to remove snapshot: {e}"))?;
    }
    Ok(())
}

#[tauri::command]
fn read_script_file(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| format!("Could not read file '{path}': {e}"))
}

#[tauri::command]
fn read_optional_file(path: String) -> Result<Option<String>, String> {
    let target = PathBuf::from(&path);
    if !target.exists() {
        return Ok(None);
    }
    let content =
        fs::read_to_string(&target).map_err(|e| format!("Could not read file '{path}': {e}"))?;
    Ok(Some(content))
}

#[tauri::command]
fn write_script_file(path: String, content: String) -> Result<(), String> {
    fs::write(&path, content).map_err(|e| format!("Could not write file '{path}': {e}"))
}

#[tauri::command]
fn write_binary_file(path: String, bytes: Vec<u8>) -> Result<(), String> {
    fs::write(&path, bytes).map_err(|e| format!("Could not write binary file '{path}': {e}"))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            load_app_config,
            save_app_config,
            save_autosave_snapshot,
            load_autosave_snapshot,
            clear_autosave_snapshot,
            read_script_file,
            read_optional_file,
            write_script_file,
            write_binary_file
        ])
        .run(tauri::generate_context!())
        .expect("error while running DraftDesk");
}
