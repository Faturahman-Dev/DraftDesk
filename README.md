<div align="center">

<img src="public/draftdesk-icon.svg" alt="DraftDesk Logo" width="76" height="76" />

# DraftDesk

**An offline-first classic screenwriting and shot-planning desktop app built on the open Fountain format.**

![Version](https://img.shields.io/badge/version-1.1.0-1D4E89?style=flat-square)
![Tauri v2](https://img.shields.io/badge/Tauri-v2-24C8DB?style=flat-square&logo=tauri&logoColor=white)
![React 18](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=111)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Format](https://img.shields.io/badge/format-.fountain%20%7C%20.fdx%20%7C%20PDF%20%7C%20CSV-4E4D48?style=flat-square)
![Platform](https://img.shields.io/badge/platform-Windows%20x64-0078D6?style=flat-square)
[![License: MIT](https://img.shields.io/badge/license-MIT-166534?style=flat-square)](LICENSE)

[Download](https://github.com/Faturahman-Dev/DraftDesk/releases/latest) · [Screenshots](#screenshots) · [Features](#features) · [Writing Flow](#screenplay-writing-flow) · [File Format](#open-fountain--sidecar-metajson) · [Getting Started](#getting-started) · [Build Installer](#building-the-windows-installer)

<br />

<img src="docs/screenshots/hero-classic-light.png" alt="DraftDesk Classic Light workspace with Ribbon Navigation, Courier Prime screenplay canvas, and Rich-Text Scene Notes" width="100%" />

</div>

---

## Why DraftDesk?

Most screenwriting tools force a choice between expensive proprietary desktop suites that lock your scripts into closed formats, or heavy browser-based apps that require accounts and an internet connection.

**DraftDesk** takes a different approach:

- **Classic Desktop Workbench:** A structured Tabbed Ribbon interface with collapsible Navigator, Rich-Text Scene Notes, Shot List Inspector, Outline bar, and Split View.
- **Zero Vendor Lock-In:** Your screenplay is saved as plain-text **Fountain** (`.fountain`), compatible with Final Draft, Highland, Beat, Git, or any plain text editor.
- **Lightweight Native Desktop Shell:** Powered by **Tauri v2** (Rust + WebView2). The Windows installer weighs roughly **2.3 MB (NSIS)** or **3.3 MB (MSI)** with low memory usage and instant startup.
- **100% Offline:** No accounts, no cloud telemetry, no subscriptions. Includes locally bundled **Courier Prime (12pt)** fonts and an offline English/Indonesian screenwriting thesaurus.

---

## Screenshots

### Classic Dark Mode & Split View (Script + Shot List)
Write pages on one side while planning camera coverage on the other, with Outline navigation and color-coded shot statuses (`Planned`, `Setup`, `Done`, `Cut`).

<img src="docs/screenshots/dark-split-shotlist.png" alt="DraftDesk Classic Dark mode with Split View showing screenplay alongside Shot List" width="100%" />

<br />

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Production Shot List (Per Scene)</strong><br />
      Auto-numbered shots (<code>1A</code>, <code>1B</code>, <code>1C</code>), inline lens/angle/movement/duration editing, filters, drag-and-drop reorder, plus one-click <strong>PDF</strong> and <strong>CSV</strong> export.
      <br /><br />
      <img src="docs/screenshots/production-shot-list.png" alt="DraftDesk full Production Shot List table" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>Beat Board &amp; Story Structure</strong><br />
      Map story beats across Act I, Act II, Act III, and an Ideas parking lot with color-coded cards and drag-and-drop organization alongside Index Cards and Scene View.
      <br /><br />
      <img src="docs/screenshots/beat-board.png" alt="DraftDesk Beat Board across Act I, Act II, Act III, and Ideas columns" width="100%" />
    </td>
  </tr>
</table>

---

## Features

### Screenplay Writing Engine
- **Industry-Standard Formatting:** Exact US Letter (`8.5" x 11"`, 54 lines/page) and A4 (`210mm x 297mm`, 58 lines/page) margins with bundled **Courier Prime 12pt** (1 page approximates 1 minute of screen time).
- **7 Core Screenplay Blocks:** `Scene Heading`, `Action`, `Character`, `Parenthetical`, `Dialogue`, `Transition`, and `General / Centered`.
- **Smart `Enter` & `Tab` State Machine:** Format an entire script without lifting your hands from the keyboard.
- **Auto-Format Detection:** Typing `INT.`, `EXT.`, `INT./EXT.`, or `EST.` turns an Action line into a Scene Heading; typing `CUT TO:` or `FADE OUT.` converts to a Transition; typing `(` in Dialogue wraps a Parenthetical automatically.
- **SmartType Autocomplete:** Suggests scene prefixes, previously used locations, times of day (`DAY`, `NIGHT`, `CONTINUOUS`, `PAGI`, `MALAM`, etc.), character names, and character extensions (`(V.O.)`, `(O.S.)`, `(CONT'D)`).
- **Dual Dialogue (`Ctrl+D`) & Revision Mode:** Mark simultaneous speeches (`^` in Fountain) and track edited blocks with right-margin revision asterisks (`*`).
- **Proofing & Offline Thesaurus:** Script formatting check (`F7`), offline English + Indonesian screenwriting thesaurus (`Shift+F7`), and toggleable Spellcheck (off by default to keep bilingual dialogue free of distracting underlines).

### Classic Tabbed Ribbon & Views
- **10 Organized Ribbon Tabs:** `Home`, `File`, `Edit`, `View`, `Format`, `Insert`, `Document`, `Tools`, `Production`, and `Help`, plus a **Collapse Ribbon** toggle for distraction-free drafting.
- **Multiple Workspace Views:** Switch directly between `Page View`, `Draft View`, `Scene View` (tabular overview), `Index Cards`, `Beat Board`, and `Shot List`.
- **Split View (`Vertically`, `Horizontally`, `Swap`):** Reference your Shot List, Scene View, Index Cards, or a read-only script preview side-by-side while editing.
- **Classic Light, Classic Dark, & Night Paper:** Crisp white archival paper on a neutral drafting desk (`#D4D4D4` / `#1E1E1E`), plus an optional dark **Night Paper** surface for late-night sessions.

### Rich-Text Scene Notes & Production Shot List
- **Rich-Text Scene Notes:** Dedicated TipTap note editor per scene with **Bold, Italic, Underline, Strikethrough, Numbered List, Bullet List, Text Alignment (Left / Center / Right / Justify), Reference Images**, and independent Undo/Redo history.
- **Integrated Shot List:** Grouped automatically by scene with auto-numbering (`1A`, `1B`, `1C`), `Shot Size` (`EWS` to `ECU`, `OTS`, `POV`, `Insert`), `Camera Angle`, `Movement`, `Lens`, `Subject` (SmartType-linked), `Audio/Equipment`, `Duration`, `Status`, storyboard thumbnails, and scene breakdown prep (`Cast`, `Props`, `Wardrobe`, `SFX`).
- **Production Exports:**
  - **Print / Save as PDF (Script):** Dedicated Title Page without page number, top-right page numbering starting on page 2 (`2.`, `3.`), and orphan protection (`break-after: avoid`) on Scene Headings and Characters.
  - **Print / Export PDF (Shot List):** Clean on-set table grouped by scene.
  - **Export CSV (Shot List):** RFC-4180 compliant spreadsheet file for Excel or Google Sheets.
  - **Export Final Draft (`.fdx`):** Valid Final Draft XML v5 including Title Page and ScriptNotes.

---

## Screenplay Writing Flow

DraftDesk uses a predictable `Enter` and `Tab` state machine so you can draft scenes continuously without reaching for the mouse:

```mermaid
flowchart LR
    SH["Scene Heading (Ctrl+1)"] -->|Enter| ACT["Action (Ctrl+2)"]
    ACT -->|Enter| ACT
    ACT -->|Tab or Enter on empty| CHAR["Character (Ctrl+3)"]
    CHAR -->|Enter| DIA["Dialogue (Ctrl+5)"]
    CHAR -->|Tab| PAR["Parenthetical (Ctrl+4)"]
    PAR -->|Enter| DIA
    DIA -->|Enter| CHAR
    DIA -->|Tab| PAR
    DIA -->|Enter on empty| ACT
    TRANS["Transition (Ctrl+6)"] -->|Enter| SH
    SH -->|Tab| TRANS
```

### Key Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl+1` .. `Ctrl+7` | Set block to Scene Heading, Action, Character, Parenthetical, Dialogue, Transition, or General |
| `Ctrl+D` | Toggle Dual Dialogue on current Character + Dialogue group |
| `Ctrl+B` / `I` / `U` / `Shift+X` | Bold, Italic, Underline, Strikethrough (works in Script or Rich Scene Notes) |
| `Shift+F3` | Cycle selection case (`UPPERCASE` / `lowercase` / `Title Case`) |
| `F7` / `Shift+F7` | Script Proofing Check / Offline Thesaurus |
| `Ctrl+Shift+N` | Open and focus Rich-Text Scene Notes |
| `Ctrl+Shift+7` / `8` | Numbered List / Bullet List inside Scene Notes |
| `Ctrl+Shift+L` / `E` / `R` / `J` | Align Left / Center / Right / Justify inside Scene Notes |
| `Ctrl+F` / `Ctrl+H` | Find / Find and Replace |
| `Ctrl+\` / `Ctrl+Shift+\` | Toggle Left Navigator / Toggle Right Inspector |
| `Ctrl+N` / `O` / `S` / `P` | New, Open, Save (`.fountain` + `.meta.json`), Print / Save as PDF |

---

## Open `.fountain` + Sidecar `.meta.json`

To preserve 100% compatibility with standard Fountain parsers and Final Draft, DraftDesk keeps formatting HTML and production shot tables **out** of your `.fountain` file. Instead, saving `my-script.fountain` automatically writes a clean companion `my-script.meta.json` sidecar file in the same folder:

```fountain
Title: LATE SHIFT AT PLATFORM 4
Credit: Written by
Author: Your Name
Draft date: 2026-12-26

INT. STATION DISPATCH BOOTH - NIGHT

Rain taps steadily against the wide glass overlooking Platform 4.

MAYA
(into handset)
Regional 408, confirm your signal at marker twelve.

> CUT TO:
```

Companion `my-script.meta.json` (auto-managed alongside your script):

```json
{
  "version": 1,
  "scriptFile": "my-script.fountain",
  "sceneNotes": {
    "scene-1": {
      "html": "<ol><li><p>Keep the booth quiet except for <strong>radio static</strong>.</p></li></ol>",
      "updatedAt": "2026-12-26T12:00:00Z"
    }
  },
  "shotLists": {
    "scene-1": [
      {
        "id": "shot-1a",
        "sceneId": "scene-1",
        "shotNumber": "1A",
        "shotSize": "WS",
        "angle": "EYE_LEVEL",
        "movement": "STATIC",
        "lens": "24mm",
        "description": "Establishing booth interior through rain-streaked glass.",
        "status": "PLANNED",
        "order": 0
      }
    ]
  }
}
```

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Desktop Shell | [Tauri v2](https://v2.tauri.app/) (Rust, `tauri-plugin-fs`, `tauri-plugin-dialog`) |
| Frontend UI | React 18, TypeScript 5, Vite 6, Tailwind CSS |
| Editor Engine | [TipTap / ProseMirror](https://tiptap.dev/) (custom screenplay schema + rich-text notes) |
| State Management | [Zustand](https://zustand.docs.pmnd.rs/) |
| Typography | Bundled **Courier Prime** (Regular, Bold, Italic, Bold Italic `.woff2`) |
| Testing | Vitest |

---

## Getting Started

### Prerequisites
- **Node.js** (LTS 18+ or 20+)
- **Rust toolchain** (`rustup`, `cargo`, `rustc`) for desktop builds
- **Windows:** Microsoft C++ Build Tools (*Desktop development with C++* workload + Windows 10/11 SDK) and WebView2 Runtime (built into Windows 10/11)

### Run in Development

```bash
# 1. Clone the repository
git clone https://github.com/Faturahman-Dev/DraftDesk.git
cd DraftDesk

# 2. Install frontend dependencies
npm install

# 3. Run in browser preview mode (http://localhost:1420)
npm run dev

# Or run as a native desktop window via Tauri
npm run tauri dev
```

> **Windows PowerShell note:** If PowerShell blocks `npm.ps1` due to execution policy, use `npm.cmd` instead (for example `npm.cmd install`, `npm.cmd run dev`, `npm.cmd run tauri dev`).

### Run Unit Tests

```bash
npm run test
```

---

## Building the Windows Installer

Compile the optimized production desktop binary and installers (`.exe` NSIS setup and `.msi`):

```bash
npm run tauri build
```

Generated installers will appear under:
- `src-tauri/target/release/bundle/nsis/DraftDesk_1.1.0_x64-setup.exe`
- `src-tauri/target/release/bundle/msi/DraftDesk_1.1.0_x64_en-US.msi`

---

## Project Structure

```text
draftdesk/
├── docs/screenshots/              # README product screenshots
├── public/draftdesk-icon.svg      # App monogram icon
├── src/
│   ├── assets/fonts/              # Offline Courier Prime (.woff2)
│   ├── components/
│   │   ├── RibbonNav.tsx          # 10-tab Classic Ribbon navigation bar
│   │   ├── EditorCanvas.tsx       # US Letter / A4 paper canvas + SmartType + page breaks
│   │   ├── SceneNavigator.tsx     # Left panel (Scenes, Characters, Shots + drag reorder)
│   │   ├── NotesPanel.tsx         # Right Inspector (Rich Notes, Scene Shots, Breakdown Prep)
│   │   ├── RichSceneNoteEditor.tsx# Independent TipTap editor for formatted scene notes
│   │   ├── ShotListView.tsx       # Full per-scene Shot List table + filters + export
│   │   ├── PrintableShotList.tsx  # Dedicated @media print Shot List sheet
│   │   ├── SceneViewTable.tsx     # Tabular Scene View overview
│   │   ├── IndexCardsView.tsx     # Reorderable scene Index Cards
│   │   ├── BeatBoardView.tsx      # 4-column Act Beat Board
│   │   ├── OutlineBar.tsx         # Horizontal scene outline strip
│   │   ├── FindReplaceBar.tsx     # Ctrl+F / Ctrl+H overlay
│   │   ├── TitlePageModal.tsx     # Title Page metadata editor
│   │   ├── WorkspaceModals.tsx    # Stats, SmartType, Proofing, Thesaurus, Settings, Shortcuts
│   │   └── StatusBar.tsx          # Page count, runtime estimate, active element, save status
│   ├── editor/
│   │   ├── extensions/            # Custom nodes, keymap, autoFormat, smartType, searchHighlight
│   │   └── pagination.ts          # Line/page calculator and atomic scene reorder
│   ├── lib/
│   │   ├── fountain.ts            # Bidirectional .fountain parser & serializer
│   │   ├── fdx.ts                 # Final Draft (.fdx) XML v5 exporter
│   │   ├── metaSidecar.ts         # Companion .meta.json persistence & legacy note migration
│   │   ├── shotListExport.ts      # Auto-numbering (1A, 1B...) and RFC-4180 CSV exporter
│   │   ├── thesaurus.ts           # Offline EN/ID thesaurus & script proofing scanner
│   │   └── tauriFs.ts             # Tauri v2 native FS/dialog adapter with browser fallback
│   ├── store/useScriptStore.ts    # Zustand workspace & document state
│   └── styles/                    # Classic Light/Dark theme, screenplay layout, @media print
└── src-tauri/                     # Tauri v2 Rust backend, capabilities, and Windows icons
```

---

## License

This project is licensed under the [MIT License](LICENSE). Copyright (c) 2026 Faturahman.

