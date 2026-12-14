import type { Features } from "./features.vi";

export const featuresEn: Features = {
  title: "Less file wrangling, more real work",
  subtitle: "FileForge handles the zipping, sending, downloading and sorting. Here is each job, with enough detail to know how it behaves.",
  items: [
    {
      id: "upload",
      shot: "compress-upload",
      title: "Zip and send",
      text: "Pick a folder, pick a place on Drive, click once. You get a link to send.",
      facts: [["8 MiB", "per upload chunk"], [".zip", "opens on any computer"]],
      points: [
        ["Checks your disk first", "It makes sure there is room before zipping, so it does not fail halfway."],
        ["Choose the place in the app", "Browse Drive and create folders without opening a browser."],
        ["Public or private", "One checkbox decides whether anyone with the link can view it."],
        ["Leaves nothing behind", "The temporary ZIP is deleted once the upload is done."],
      ],
    },
    {
      id: "download",
      shot: "download-extract",
      title: "Download and unpack",
      text: "Paste the link or ID of a ZIP on Drive. The app downloads it, unpacks it and opens the folder.",
      facts: [["1 link", "is all it takes"], ["0 times", "unzipping by hand"]],
      points: [
        ["Picks up where it stopped", "After a lost connection or a restart, it continues from the same spot."],
        ["Looks before it unpacks", "Archives that try to write outside the folder are blocked."],
        ["No accidental overwrites", "Each archive gets its own subfolder, numbered if the name exists."],
        ["Plans for the space", "It checks room for both the ZIP and the unpacked files."],
      ],
    },
    {
      id: "photos",
      shot: "copy-selected",
      title: "Collect client picks",
      text: "Paste the photo names your client sent and the matching RAW files land in one folder. No internet needed.",
      facts: [["23", "RAW formats"], ["20,000", "names per run"]],
      points: [
        ["Paste it any way", "Commas, spaces or new lines all work. So does a .txt file."],
        ["Searches subfolders", "Letter case is ignored and file extensions do not have to match."],
        ["Takes what you need", "RAW only, RAW with XMP, or every file with that name."],
        ["Tells you what is missing", "Copy the names it could not find and ask your client. Originals stay put."],
      ],
    },
    {
      id: "watch",
      shot: "track-folder",
      title: "Upload as you export",
      text: "Point the app at your export folder. Each finished file goes up to Drive, one by one.",
      facts: [["1–10 s", "wait for a file to settle"], ["30 s", "without new files, then it stops"]],
      points: [
        ["Never sends half a file", "It waits until the size stops changing, and skips .tmp and .part files."],
        ["Choose the file types", "jpg, jpeg, png, mp4, mov. Subfolders are watched too."],
        ["Link from the start", "Copy the Drive folder link as soon as watching begins."],
        ["Opens sharing at the end", "When uploads finish, anyone with the link can view the folder. Use one meant for sharing."],
      ],
    },
  ],
  control: {
    title: "Leave it running",
    text: "Everything sits in one queue. Check progress, pause or retry any job whenever you like.",
    points: [
      ["Waits out bad networks", "Jobs wait for the connection, then carry on."],
      ["Remembers after a restart", "Open the app again and unfinished jobs are restored."],
      ["Runs in the tray", "It keeps going with the window closed. Pause or resume everything at once."],
      ["Tells you when it is done", "Windows notifications say what finished and what failed."],
      ["Keeps a log", "Every job records its steps, so you can look back."],
      ["Announces updates", "Packages are signature-checked and you choose when to install."],
    ],
  },
  settings: {
    title: "Set it up your way",
    rows: [
      ["Jobs at once", "1–10"],
      ["With bandwidth limit on", "10 / 25 Mbps"],
      ["Theme", "Light, dark, Windows"],
      ["Language", "Vietnamese, English"],
      ["Start with Windows", "On / off"],
      ["Clean up temporary ZIPs", "One click"],
    ],
  },
  ctaTitle: "Try it on your next delivery",
};
