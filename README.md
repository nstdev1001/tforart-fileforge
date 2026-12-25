# Tforart FileForge

Windows desktop task manager and file automation foundation built with Tauri v2, Rust, React, TypeScript, Tailwind CSS, shadcn/ui conventions, Zustand, React Hook Form, Zod, and SQLite.

**New here?** Read [Features and user flows](docs/FEATURES.md) ([Tiếng Việt](docs/FEATURES.vi.md)).

## Implementation status

Implemented:

- Tauri v2 desktop shell with a Vite + React frontend.
- SQLite database initialized in the OS app-data directory (`fileforge.db`) with transactional, versioned migration.
- `tasks`, `watchers`, `settings`, and `logs` tables, constraints, indexes, and safe defaults.
- Native Rust commands for folder selection, volume total/free space, and database health.
- Responsive desktop layout with Dashboard, Tasks, Watchers, History, and Settings views.
- Light, dark, and system theme support persisted with Zustand.
- Reusable Task Card visuals for Queued, Running, Waiting for network, Paused, Failed, and Completed states.
- Settings form using React Hook Form + Zod.
- Frontend component/unit tests and Rust migration/command tests.
- OAuth2 Authorization Code flow for desktop with PKCE S256, CSRF state validation, a random loopback port, and a five-minute timeout.
- Access and refresh token storage in the native Windows Credential Manager; tokens are never sent into the React webview or SQLite.
- Automatic access-token refresh with a safety window and a single-flight refresh lock.
- Google Drive API commands for connection testing, folder listing, file metadata, and `webViewLink` retrieval.
- Reusable in-app Google Drive browser with nested navigation, breadcrumbs, filtering, pagination, new-folder creation, and folder destination selection.
- Google Drive connection UI in Settings with account/quota information and a root-folder browser.
- 7-Zip discovery through SQLite settings, standard Windows install locations, and process PATH.
- Compress-folder workflow with preflight source sizing, temporary-volume free-space validation, native 7-Zip progress parsing, and cache cleanup.
- Google Drive resumable ZIP upload using 8 MiB chunks, persisted session URI, `308 Range` recovery, retryable `429/5xx` handling, and exponential backoff.
- Pause/resume between upload chunks, live speed/ETA/bytes/retry metrics, SQLite task/log persistence, public reader permission, and final `webViewLink`.
- Safe Google Drive link/file-ID parser for common `drive.google.com` and `docs.google.com` URL forms with strict host and ID validation.
- Authenticated streaming ZIP downloads using `files.get?alt=media`, HTTP Range recovery, pause/resume, backoff, and persisted task metrics.
- ZIP metadata/capability validation, archive path traversal checks, uncompressed-size disk preflight, native 7-Zip extraction, temporary download cleanup, and automatic Explorer open.
- Configurable worker pool with a live SQLite-backed concurrency limit from 1 to 10; queued, paused, and network-waiting jobs do not consume execution slots.
- Startup recovery for queued, running, paused, and network-waiting workflows, including persisted Google resumable-upload sessions and HTTP Range continuation from partial download files.
- Automatic network-loss handling that parks transient transfer failures in `waiting_for_network`, releases their worker slot, and resumes them when Google Drive is reachable again; failed tasks also expose a manual Retry action.
- Per-task operational history for queue admission, worker start, stage transitions, retry/backoff events, recovery, completion, warnings, and failures.
- Native recursive folder watching with configurable 1–10 second stability detection, case-insensitive extension filters, and automatic `.tmp`/`.part` exclusion.
- Automatic resumable watcher uploads through the shared worker pool, one aggregate watcher task with live file counts, a 30-second inactivity stop, queue draining, and persisted Google Drive folder links.
- Native system tray controls for opening FileForge, pausing/resuming every task, and explicitly quitting the background process.
- Configurable close-to-tray behavior, hidden `--background` startup, and Windows auto-start integration.
- Native desktop notifications for successful and failed tasks, completed/error watchers, plus a Settings test action.
- Shared upload/download bandwidth modes: regulated defaults of 10/25 Mbps or unrestricted maximum throughput.
- Copy-selected-photos workflow: matches a pasted or imported name list against a source folder, copies the RAW files and XMP sidecars into a new folder, and reports the names without a match.

## Requirements

- Node.js 20.19+ or 22.12+ (Node 24 is supported)
- Rust stable with the MSVC target
- Microsoft C++ Build Tools and WebView2, as required by Tauri on Windows

## Commands

```powershell
npm install
npm run dev
npm run test
npm run build
npm run tauri:dev
./scripts/verify-phase1.ps1
./scripts/verify-phase2.ps1
./scripts/verify-phase3.ps1
./scripts/verify-phase4.ps1
./scripts/verify-phase5.ps1
./scripts/verify-phase6.ps1
./scripts/verify-phase7.ps1
./scripts/verify-phase8.ps1
./scripts/verify-phase9.ps1
```

`npm run dev` runs the browser UI only. Native folder picking, disk-space inspection, and SQLite health are available when running `npm run tauri:dev`.

The Tauri npm commands use `scripts/run-tauri.ps1`, which locates Cargo in the standard rustup directory and repairs a stale process PATH locally. This prevents `cargo metadata ... program not found` after installing Rust while an existing terminal or Codex session is still open.

## Project file map

```text
.
├── components.json                   # shadcn/ui aliases and style configuration
├── package.json                      # frontend, test, and Tauri scripts/dependencies
├── vite.config.ts                    # Vite, React, Tailwind v4, Vitest
├── src/
│   ├── App.tsx                       # view composition
│   ├── components/
│   │   ├── google/                   # OAuth/Drive settings UI
│   │   ├── layout/                   # sidebar, top bar, desktop shell
│   │   ├── tasks/task-card.tsx       # all five task states
│   │   └── ui/                       # shadcn-style primitives
│   ├── hooks/use-theme.ts            # system/light/dark synchronization
│   ├── lib/tauri.ts                  # typed Rust command client
│   ├── pages/                        # five primary application views
│   ├── store/app-store.ts            # Zustand UI/task state
│   ├── styles/globals.css            # Tailwind and design tokens
│   ├── test/setup.ts                 # Vitest DOM setup
│   └── types/                        # task, Drive, and system contracts
├── src-tauri/
│   ├── capabilities/default.json     # minimum Tauri core permissions
│   ├── migrations/0001_initial.sql   # Phase 1 SQLite schema
│   ├── migrations/0003_task_recovery.sql # Phase 5 recovery metadata
│   ├── migrations/0004_watch_automation.sql # Phase 6 watcher state
│   ├── migrations/0005_desktop_experience.sql # Phase 7 desktop preferences
│   ├── migrations/0006_bandwidth_mode.sql # bandwidth mode preference
│   ├── migrations/0007_watcher_drive_folder_name.sql # watcher Drive folder labels
│   ├── migrations/0011_copy_selected_task.sql # copy_selected task type and counters
│   ├── src/bandwidth.rs              # shared upload/download rate limiter
│   ├── src/commands.rs               # folder picker, disk space, DB health
│   ├── src/copy_selected.rs          # name parsing, folder scan, and safe file copies
│   ├── src/database.rs               # connection, pragmas, migrations
│   ├── src/desktop.rs                # tray, auto-start, background mode, notifications
│   ├── src/google/                    # OAuth, keyring, and Drive API client
│   ├── src/lib.rs                    # Tauri application builder
│   ├── src/main.rs                   # Windows executable entry point
│   └── tauri.conf.json               # window, security, bundle configuration
└── scripts/                          # Phase 1 and Phase 2 verification
```

## Google Drive OAuth setup

1. Create or select a Google Cloud project.
2. Enable **Google Drive API** in APIs & Services → Library.
3. Configure the Google Auth Platform consent screen, add your user as a test user while the app is in Testing, and declare the Google Drive scope.
4. Create an OAuth client with application type **Desktop app**. Loopback redirects on `127.0.0.1` use a random runtime port and do not need a fixed redirect URI entry for a Desktop client.
5. Copy `.env.example` to `.env`, then populate both values:

```dotenv
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

6. Run `npm run tauri:dev`, open Settings, and choose **Connect Google Drive**.

FileForge requests `https://www.googleapis.com/auth/drive.file`, which Google limits to files and folders the app created or was explicitly given. During development, keep the consent screen in Testing and explicitly add test users.

Although Google Desktop application client secrets cannot be treated as confidential once an app is distributed, this repository still accepts the provided client secret through the native process environment and never exposes it to Vite or the webview. OAuth access and refresh tokens receive the stronger at-rest protection of Windows Credential Manager.

## Compress and upload a folder

1. Run `npm run tauri:dev` and confirm Google Drive is connected in Settings.
2. Confirm the **7-Zip engine** card reports Ready. If discovery fails, FileForge opens a setup dialog where you can visit the [official 7-Zip download page](https://www.7-zip.org/download.html), check again after installation, or persist a custom `7z.exe` path.
3. Open Tasks → New task, choose a source folder, use **Browse Drive** to navigate to the destination, then start **Compress & upload**.
4. Task Cards receive native progress events and expose Pause/Resume during active work. Pausing while compression is running takes effect before the upload stage; upload pauses between chunks.
5. A successful task exposes a copyable Drive link and removes its temporary ZIP from the app cache.

Resumable sessions and progress are persisted for recovery. Transient network failures move the task to `waiting_for_network` without discarding its ZIP or upload session; the task resumes automatically when connectivity returns. Non-network failures keep their temporary ZIP for diagnostics and can be retried from the Task Card.

## Download and extract a Drive ZIP

1. Open Tasks → **Download & extract**.
2. Paste a raw Drive file ID or a standard Google Drive sharing link.
3. Choose a local destination. **Create a new subfolder** is enabled by default to prevent accidental overwrites; duplicate names receive a numeric suffix.
4. FileForge validates Drive metadata and download permission before creating the task, downloads with byte-range recovery, and rejects ZIP entries containing absolute or parent-traversal paths.
5. After extraction, the temporary ZIP is deleted and the result folder opens in Windows Explorer. Failed tasks keep the downloaded ZIP for diagnostics.

## Copy selected photos

1. Open **Copy selected photos** and choose the folder with the original photos.
2. Paste the names exported by Tforart Review, or load them with **Open .txt**. Names can be separated by new lines, commas, semicolons, or spaces; extensions are ignored and duplicates are removed. The form blocks the start button for names with special characters and for names that look joined together, such as `NST01279NST01280`.
3. Keep the default destination, a new `<folder name> - selected` folder inside the source folder (for example `Đà Lạt 2027 - selected` inside `Đà Lạt 2027`), or browse to another one. Choose whether to copy RAW files only, RAW files with XMP sidecars, or every file with a matching name.
4. The Task Card shows copied photos, the number of missing names, and, on completion, **Open folder** and **Copy missing names**. A run with missing names still completes; it fails only when nothing matches.

Subfolders are always searched, and matches are copied flat into the destination. The source folder is only read. Each file is copied to a `.part` file and renamed when complete, so a stopped or interrupted task can be retried without recopying finished files: a destination file with the same name and size counts as copied, and one with a different size is kept while the new file gets a numeric suffix. Pausing takes effect after the current file. Folders named `<parent folder> - selected` are treated as earlier output and are not searched.

## Worker pool and recovery

The worker limit is configured under Settings → Task engine and takes effect immediately. Lowering the limit never interrupts an active workflow; it prevents additional queued tasks from starting until the active count falls below the new limit.

On launch, FileForge reloads `queued`, `running`, `paused`, and `waiting_for_network` workflows from SQLite. Upload recovery reuses an existing ZIP and asks Google for the committed offset of the saved resumable session. Download recovery opens the task-owned temporary file at its current length and requests the remaining bytes with HTTP Range. A task that had already entered extraction safely reruns 7-Zip with overwrite confirmation, while a paused task remains paused after restart.

When a Google Drive operation fails because the network is unavailable or times out, FileForge preserves the current stage and partial artifacts, releases the worker slot, and waits in `waiting_for_network`. A background connectivity check atomically requeues waiting tasks once Drive is reachable, so archive uploads continue from their resumable session and downloads continue from the partial file. Mutable files created by a watcher restart their upload from byte zero after recovery to avoid combining old and replaced content. A task that fails for a non-network reason remains `failed` and can be started again with **Retry**.

Open History to select any persisted task and inspect its chronological operational log.

## Watch folder automation

1. Open Watchers and choose **Add watcher**.
2. Select a local render/output folder and use **Browse Drive** to navigate to the destination Google Drive folder.
3. Choose a stability delay from 1 to 10 seconds. All supported image and video extensions are selected by default; use the edit button beside **Included extensions** to change the checklist.
4. FileForge first queues the matching files already in the folder, oldest first, skipping those the Drive folder already holds with the same name and size. It then watches the folder recursively. A matching file is queued only after its size and modified timestamp remain unchanged for the full settling delay. `.tmp` and `.part` files are always ignored.
5. The destination folder link is copyable as soon as monitoring starts. Once the folder has at least one matching file, existing or new, 30 seconds without another one ends monitoring: the watcher stops accepting events, waits for every queued upload, and then applies public-reader permission to the Drive folder.

Enabled watchers and unfinished uploads are restored after an application restart. A watcher that had already entered its draining phase resumes only draining/finalization, including retrying transient Drive sharing failures, instead of opening a new watch session. Per-file upload jobs remain internal so resumable recovery and the shared worker pool still work, while Tasks, Dashboard, and History expose one aggregate record per watcher with detected and uploaded file counts.

## Desktop background experience

The tray menu exposes **Open FileForge**, **Pause All**, **Resume All**, and **Quit**. A left click on the tray icon restores and focuses the main window. Global pause also holds newly queued tasks until **Resume All** is selected.

Settings → Desktop experience controls Windows auto-start, close-to-tray, and native task notifications. Auto-start launches FileForge with `--background`; the main window remains hidden while the tray and recovery workers stay active. When close-to-tray is disabled, closing the main window exits the process.

Use **Send test** in Settings to validate notifications. On Windows, test the final notification identity and icon from an installed FileForge bundle; notifications emitted by a development executable can appear under the PowerShell development identity.

## Bandwidth mode

Settings → Task engine includes a **Maximum bandwidth** toggle. It is on by default: FileForge applies no rate limit and uses 8 MiB resumable-upload chunks. Turning it off makes all active workers share a combined 10 Mbps upload limit and a combined 25 Mbps download limit.

The selected mode is persisted in SQLite and takes effect without restarting FileForge. Default-mode uploads use Google-compatible 256 KiB chunks; download response chunks are paced before being written to disk so concurrent transfers respect the shared directional limit.

## License

[MIT](LICENSE) © 2026 Nguyen Son Tung
