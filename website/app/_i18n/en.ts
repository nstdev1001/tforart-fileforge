import { featuresEn } from "./features.en";
import type { Dictionary } from "./vi";

export const en: Dictionary = {
  meta: {
    home: {
      title: "Tforart FileForge — Zip and send files through Google Drive on Windows",
      description:
        "An open source Windows app: zip a folder, upload it to Google Drive and get a share link. It picks up where it left off after a dropped connection.",
    },
    features: {
      title: "Features — Tforart FileForge",
      description: "Zip and upload, download and extract, collect client picks, upload new files automatically.",
    },
    faq: {
      title: "FAQ — Tforart FileForge",
      description: "Answers about security, share links, lost connections and requirements.",
    },
    download: {
      title: "Download — Tforart FileForge",
      description: "Get the Tforart FileForge installer for Windows 10 and 11.",
    },
    privacy: {
      title: "Privacy Policy — Tforart FileForge",
      description: "How FileForge handles your data and your Google tokens.",
    },
    terms: {
      title: "Terms of Service — Tforart FileForge",
      description: "Terms for downloading and using Tforart FileForge.",
    },
  },
  nav: {
    home: "Home",
    features: "Features",
    faq: "FAQ",
    download: "Download",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    language: "Language",
  },
  footer: {
    tagline: "Zip and deliver files through Google Drive on Windows.",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    source: "Source code",
    contact: { contact: "Contact", bug: "Report a bug", feature: "Suggest a feature" },
  },
  home: {
    videoLabel: "FileForge introduction video",
    title: "Automated large-file delivery",
    subtitle:
      "FileForge compresses a folder, uploads it to Google Drive and creates a share link. Free and open source.",
    download: "Download for Windows",
    more: "See features",
    jobsTitle: "Four core features",
    demo: {
      alt: "Illustration of a task: compressing a folder, uploading it to Google Drive and creating a share link",
      compress: "Compress",
      upload: "Upload",
      compressing: "Compressing",
      uploading: "Uploading",
      done: "Complete",
      copyLink: "Copy link",
    },
    highlights: [
      ["One-step workflow", "Compression, upload and link creation in a single action."],
      ["Automatic resume", "Once back online, uploads continue from where they stopped."],
      ["Private by design", "Files go directly from your computer to Google Drive, with no intermediate server."],
    ],
  },
  features: featuresEn,
  faq: {
    title: "Frequently asked questions",
    contactPrompt: "Still stuck?",
    items: [
      ["Does FileForge keep my files?", "No. Files go straight from your computer to your own Google Drive. The app has no server of its own."],
      ["Is signing in with Google safe?", "You sign in through your browser as usual. Windows keeps the token in Credential Manager, and the app never stores your password."],
      ["What if the connection drops mid-upload?", "The task waits and then continues from what was already uploaded. Files sent by folder tracking start again from the beginning."],
      ["Who can open the link I send?", "By default, anyone who has it. Untick the sharing box first to keep it private. When folder tracking finishes, the destination folder is also opened to anyone with the link."],
      ["Do I need anything else?", "You need 64-bit 7-Zip. If it is missing, the app shows you where to get it."],
      ["Which computers does it run on?", "64-bit Windows 10 and 11. There is no macOS or Linux version yet."],
      ["Does it cost anything?", "No. FileForge is free and open source under the MIT License. Storage counts against your Google Drive account."],
      ["Does photo collecting need internet or a Google account?", "No. It runs entirely on your computer."],
    ],
  },
  download: {
    title: "Download Tforart FileForge",
    subtitle: "Free, open-source software for 64-bit Windows 10 and 11.",
    button: "Download installer (.exe)",
    source: "View source on GitHub",
    version: "Latest version",
    allReleases: "Release history",
    stepsTitle: "Installation guide",
    steps: [
      ["Run the installer", "Open the downloaded file and follow the on-screen instructions."],
      ["Install 7-Zip", "FileForge requires 64-bit 7-Zip, available at 7-zip.org. Skip this step if it is already installed."],
      ["Connect Google Drive", "Open Settings, choose Connect Google Drive and sign in through your browser."],
    ],
    updates: "The app will notify you when a new version is available.",
  },
  legal: { effective: "Effective: 1 January 2025", updated: "Last updated: 2026" },
  notFound: { title: "We could not find that page", home: "Back to home" },
};
