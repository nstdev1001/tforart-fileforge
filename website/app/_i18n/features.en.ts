import type { Features } from "./features.vi";

export const featuresEn: Features = {
  title: "Automate your file delivery",
  subtitle: "Compress, upload, download and sort files in one app, with details on how each feature works.",
  items: [
    {
      id: "upload",
      shot: "compress-upload",
      title: "Compress and upload",
      text: "Choose a source folder and a Drive destination. A share link is ready when the upload completes.",
      facts: [["8 MiB", "per upload chunk"], [".zip", "widely supported format"]],
      points: [
        ["Disk space check", "Free space is verified before compression to prevent mid-task failures."],
        ["In-app destination picker", "Browse Drive and create folders without leaving the app."],
        ["Sharing control", "Allow anyone with the link to view the file, or keep it private."],
        ["Automatic cleanup", "The temporary ZIP is deleted after a successful upload."],
      ],
    },
    {
      id: "download",
      shot: "download-extract",
      title: "Download and extract",
      text: "Paste the link or ID of a ZIP on Drive. The app downloads, extracts and opens the output folder.",
      facts: [["1 link", "to get started"], ["0 times", "manual extraction steps"]],
      points: [
        ["Resumable downloads", "After a lost connection or restart, downloads continue from the saved position."],
        ["Archive safety checks", "Archives that attempt to write outside the destination are blocked."],
        ["No overwrites", "Each archive is extracted to its own subfolder, numbered if the name exists."],
        ["Space planning", "Free space is checked for both the ZIP and the extracted files."],
      ],
    },
    {
      id: "photos",
      shot: "copy-selected",
      title: "Photo selection",
      text: "Paste a list of photo names to copy the matching RAW files into one folder. Works offline.",
      facts: [["23", "RAW formats"], ["20,000", "names per run"]],
      points: [
        ["Flexible input", "Separate names with commas, spaces or new lines, or open a .txt file."],
        ["Subfolder search", "Letter case is ignored and file extensions do not have to match."],
        ["Copy options", "RAW only, RAW with XMP, or every file with that name."],
        ["Missing file report", "Copy the names that were not found for follow-up. Originals are never modified."],
      ],
    },
    {
      id: "watch",
      shot: "track-folder",
      title: "Automatic export uploads",
      text: "Select your export folder. Each completed file is uploaded to Drive.",
      facts: [["1–10 s", "wait for a file to settle"], ["30 s", "without new files, then it stops"]],
      points: [
        ["Complete files only", "Files upload once their size is stable. .tmp and .part files are skipped."],
        ["Supported formats", "jpg, jpeg, png, mp4, mov. Subfolders are watched too."],
        ["Link available immediately", "Copy the Drive folder link as soon as watching begins."],
        ["Sharing on completion", "The destination folder becomes viewable by anyone with the link. Choose a folder intended for sharing."],
      ],
    },
  ],
  control: {
    title: "Automated task management",
    text: "All tasks share one queue. Track progress, pause or retry at any time.",
    points: [
      ["Network recovery", "Tasks wait for the connection and resume automatically."],
      ["Restart recovery", "Unfinished tasks are restored when the app reopens."],
      ["Background operation", "Processing continues with the window closed. Pause or resume all tasks at once."],
      ["Result notifications", "Windows notifications report completed and failed tasks."],
      ["Task logs", "Each step is recorded for later review."],
      ["Secure updates", "Update packages are signature-verified and installed when you choose."],
    ],
  },
  settings: {
    title: "Configure your workflow",
    rows: [
      ["Concurrent tasks", "1–10"],
      ["Bandwidth limit", "10 / 25 Mbps"],
      ["Theme", "Light, dark, Windows"],
      ["Language", "Vietnamese, English"],
      ["Start with Windows", "On / off"],
      ["Clean up temporary ZIPs", "One click"],
    ],
  },
  ctaTitle: "Start with your next project",
};
