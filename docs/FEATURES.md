**English** | [Tiếng Việt](FEATURES.vi.md)

# Tforart FileForge: features and user flows

FileForge is a Windows desktop app that compresses folders and delivers them through Google Drive, downloads and extracts them again, gathers the RAW files a client selected, and uploads new files from a watched folder. It is built with Tauri v2 (Rust) and React.

This document describes what the app does and how each flow works. For project layout and implementation notes, see the [README](../README.md).

![Dashboard](../website/public/screenshots/dashboard.webp)

## Contents

- [Before you start](#before-you-start)
- [App map](#app-map)
- [First run](#first-run)
- [Compress & upload](#compress--upload)
- [Download & extract](#download--extract)
- [Copy selected photos](#copy-selected-photos)
- [Track folder](#track-folder)
- [Tasks and History](#tasks-and-history)
- [Settings](#settings)
- [Background running, recovery and updates](#background-running-recovery-and-updates)
- [Privacy and data](#privacy-and-data)
- [Running from source](#running-from-source)
- [Known limits](#known-limits)
- [License](#license)

## Before you start

| Requirement | Needed for | Notes |
| --- | --- | --- |
| Windows 10 or 11, 64-bit | Everything | Uses WebView2, which Windows normally includes. |
| 7-Zip (`7z.exe`) | Compress, extract | Install from [7-zip.org](https://www.7-zip.org/download.html). |
| Google account | Upload, download, folder tracking | Not needed for Copy selected photos. |

The interface is available in English and Vietnamese.

## App map

| Screen | What you do there |
| --- | --- |
| Dashboard | Jump to the four main jobs and see recent tasks. |
| Compress & upload | Zip a local folder and send it to Drive. |
| Download & extract | Fetch a ZIP from Drive and unpack it. |
| Copy selected photos | Copy the files that match a list of photo names. |
| Track folder | Upload existing and new files from a folder automatically. |
| Tasks | Follow and control every task. |
| History | Read the log of each task. |
| Settings | Google Drive, 7-Zip, language, theme, engine, desktop behaviour, updates, storage cleanup. |

## First run

```mermaid
flowchart TD
    A[Install and open FileForge] --> B{7-Zip found?}
    B -- No --> C[Install 7-Zip, or enter the path to 7z.exe]
    C --> B
    B -- Yes --> D[Settings: Connect Google Drive]
    D --> E[Sign in and consent in your browser]
    E --> F[Ready]
```

FileForge looks for 7-Zip at the path saved in Settings, in the standard `Program Files` folders and on `PATH`. Google sign-in uses OAuth 2.0 with PKCE and a temporary local port, and must be finished within five minutes.

![Settings with Google Drive and 7-Zip](../website/public/screenshots/settings.webp)

## Compress & upload

![Compress and upload form](../website/public/screenshots/compress-upload.webp)

1. Choose the **source folder**. The ZIP filename is filled in from the folder name and can be changed.
2. Choose the **Google Drive destination** (My Drive by default). You can create a folder from the Drive picker.
3. Decide on **Anyone with link can view**. It is **on by default**.
4. Press **Compress & upload**.

```mermaid
flowchart LR
    A[Check free space] --> B[Compress to a temporary ZIP]
    B --> C[Resumable upload]
    C --> D{Share by link?}
    D -- Yes --> E[Set public read permission]
    D -- No --> F[Keep private]
    E --> G[Copy link]
    F --> G
    G --> H[Delete temporary ZIP]
```

- Compression uses 7-Zip in ZIP format at level 5.
- The upload is sent in 8 MiB chunks (256 KiB in limited bandwidth mode) and resumes from what Google has already received.
- The temporary ZIP is deleted after a successful upload. After a failure it is kept so a retry can reuse it.

![Upload in progress](../website/public/screenshots/upload-progress.webp)

## Download & extract

![Download and extract form](../website/public/screenshots/download-extract.webp)

1. Paste a Google Drive **ZIP link or file ID**.
2. Choose the **extraction destination**.
3. Keep **Create a new subfolder** on (default) to avoid mixing with existing files.
4. Press **Download & extract**.

```mermaid
flowchart LR
    A[Validate link and permission] --> B[Download, resumable]
    B --> C[Inspect ZIP]
    C --> D{Safe paths and enough space?}
    D -- No --> X[Task fails]
    D -- Yes --> E[Extract with 7-Zip]
    E --> F[Delete downloaded ZIP and open the folder]
```

Archive entries with absolute paths or `..` are rejected before anything is extracted. See [Known limits](#known-limits) for which Drive files the app can open.

## Copy selected photos

For photographers: a client sends back the names of the photos they picked, and you need the matching originals. This works fully offline.

![Copy selected photos](../website/public/screenshots/copy-selected.webp)

1. Choose the **source folder**. Subfolders are searched too.
2. Paste the **photo names**, or open a `.txt` file.
3. Choose a destination, or leave it empty to get a `<folder name> - selected` folder inside the source.
4. Choose **Files to copy**, then press **Copy photos**.

**Name rules**

- Separate names with spaces, new lines, commas or semicolons.
- Matching ignores letter case and file extensions.
- Duplicates are counted once. The limit is 20,000 names.

| Files to copy | Result |
| --- | --- |
| RAW files only | Camera RAW files (ARW, CR2, CR3, NEF, RAF, ORF, RW2, DNG and others). |
| RAW files and XMP sidecars | The same, plus `.xmp` files. This is the default. |
| Every file with a matching name | All file types with that name. |

Originals are never moved, changed or deleted. Names with no match are listed on the task card, where **Copy missing names** puts them on the clipboard. Files are written to a `.part` file first, so an interrupted task can be retried without copying finished files again.

## Track folder

Point FileForge at a render or export folder. Files already in it are uploaded first, then new files are uploaded as they are finished. Files are uploaded **one by one, not zipped**.

![Track folder](../website/public/screenshots/track-folder.webp)

1. Enter a name (optional) and choose the **local folder**.
2. Set the **stability delay**, 1 to 10 seconds (default 3).
3. Choose **extensions**: `jpg`, `jpeg`, `png`, `mp4`, `mov`.
4. Choose the **Drive destination** and press **Start watching**.

```mermaid
flowchart TD
    S[Queue existing files, oldest first] --> A[Watching, subfolders included]
    A --> B{New or changed matching file?}
    B -- Yes --> C[Wait until size and time stop changing]
    C --> D[Add to upload queue]
    D --> A
    B -- 30 s without a new file --> E[Stop watching]
    E --> F[Finish queued uploads]
    F --> G[Share the destination folder by link]
    G --> H[Notify]
```

- `.tmp` and `.part` files are ignored.
- The 30-second countdown starts once there is a matching file, and restarts with each new one. In an empty folder the watcher keeps waiting. If the folder already has files, start watching when the export is about to write, because it stops after 30 seconds without a new file.
- Existing files that are already in the Drive folder with the same name and size are skipped, so starting again does not create duplicates.
- Unfinished watchers are restored after a restart.

> **Note:** when a watcher finishes, the destination Drive folder becomes readable by anyone who has its link. Use a folder that is meant to be shared.

## Tasks and History

![Tasks](../website/public/screenshots/tasks.webp)

```mermaid
stateDiagram-v2
    [*] --> Queued
    Queued --> Running
    Running --> Completed
    Running --> Paused
    Paused --> Queued: Resume
    Running --> WaitingForNetwork: connection lost
    WaitingForNetwork --> Queued: connection back
    Running --> Failed
    Running --> Stopped: Stop
    Failed --> Queued: Retry
    Stopped --> Queued: Retry
```

- **Tasks** filters by status and shows progress, speed, time left and the Drive link.
- **Pause** takes effect between upload chunks, or before the next stage while compressing.
- **Delete** removes the task record and its temporary files.
- **History** shows the stored log of each task. A watcher appears as one summary record.

## Settings

| Setting | Default | Effect |
| --- | --- | --- |
| Language | English | English or Vietnamese. |
| Appearance | System | Light, dark or follow Windows. |
| Concurrent uploads | 3 | 1 to 10 tasks at once. |
| Temporary directory | System default | Where temporary ZIP files are written. |
| Maximum bandwidth | On | When off, all tasks share 10 Mbps up and 25 Mbps down. |
| Start with Windows | Off | Starts hidden in the system tray. |
| Keep running after window closes | On | The close button hides the app. |
| Native task notifications | On | Windows notifications on success or failure. |

Settings also has **Storage cleanup**, which deletes leftover temporary ZIP files. Files belonging to running, queued or paused tasks are kept.

![Dark theme](../website/public/screenshots/settings-dark.webp)

## Background running, recovery and updates

- The tray menu offers **Open**, **Pause All**, **Resume All** and **Quit**.
- After a restart, queued, running, paused and network-waiting tasks are restored.
- When the network drops, a task waits and resumes by itself. Files from a watcher restart their upload from the beginning.
- FileForge checks for updates shortly after launch and every four hours. You choose when to install, it does not restart while tasks are running, and update packages are signature-checked.

## Privacy and data

- Files go directly between your computer and Google Drive.
- Google tokens are stored in Windows Credential Manager, not in the database or the web view.
- Tasks, watchers, settings and logs are kept in a local SQLite database (`fileforge.db`) in the app data folder.
- **Disconnect** removes the stored tokens.

## Running from source

You need Node.js 20.19+ or 22.12+, Rust stable (MSVC target), Microsoft C++ Build Tools and WebView2.

```powershell
git clone https://github.com/nstdev1001/tforart-fileforge
cd tforart-fileforge
npm install
copy .env.example .env   # then add your own Google OAuth client
npm run tauri:dev
```

Google features need your own OAuth client: enable the Google Drive API in Google Cloud, create a **Desktop app** client and set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. The [README](../README.md#google-drive-oauth-setup) has the steps.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Browser-only UI, without native features. |
| `npm run test` | Frontend tests. |
| `npm run tauri:build` | Build the Windows installer. |
| `npm run web:dev` | The website in `website/`, on port 3002. |

## Known limits

- **Windows only.**
- **Drive access scope.** The app requests [`drive.file`](https://developers.google.com/workspace/drive/api/guides/api-specific-auth), which Google limits to files and folders the app created or was explicitly given. The Drive picker may therefore not list your other folders, and Download & extract may fail for a ZIP that FileForge did not upload.
- Compression output is ZIP only.
- Folder tracking supports the five extensions listed above.
- There is no drag and drop; folders are chosen with **Browse**.

## Feedback

[General contact](https://contact.tforart.vn/?app=fileforge&type=contact) · [Report a bug](https://contact.tforart.vn/?app=fileforge&type=bug) · [Suggest a feature](https://contact.tforart.vn/?app=fileforge&type=feature)

## License

Released under the [MIT License](../LICENSE).
