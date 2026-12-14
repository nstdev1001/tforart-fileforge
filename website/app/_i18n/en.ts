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
    title: "Send big files to clients without babysitting them",
    subtitle:
      "Pick a folder and FileForge zips it, puts it on Google Drive and hands you the link. Free and open source.",
    download: "Download for Windows",
    more: "See features",
    jobsTitle: "Four jobs, one app",
    cardAlt: "A finished zip and upload job with its copy link button",
    highlights: [
      ["One button", "Zipping, uploading and link creation run in one go."],
      ["Dropped connection? Fine", "It carries on when you are back online, without starting over."],
      ["Your files stay yours", "They go straight from your computer to your Drive, with no server in between."],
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
    subtitle: "Free for 64-bit Windows 10 and 11.",
    button: "Download installer (.exe)",
    version: "Version",
    allReleases: "See earlier versions",
    stepsTitle: "Installing",
    steps: [
      ["Run the installer", "Open the downloaded file and follow along."],
      ["Install 7-Zip", "Skip this if you have it. Get it at 7-zip.org."],
      ["Connect Drive", "Open Settings and click Connect Google Drive."],
    ],
    updates: "When a new version is out, the app will tell you.",
  },
  legal: { effective: "Effective: 1 January 2025", updated: "Last updated: 2026" },
  notFound: { title: "We could not find that page", home: "Back to home" },
};
