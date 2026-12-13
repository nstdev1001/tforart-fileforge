import type { TaskLog } from "@/types/task";

export const MAX_SELECTED_NAMES = 20_000;
const FOLDER_SUFFIX = "selected";
export const MISSING_NAMES_EVENT = "copy.missing_names";

// Same separators as `is_separator` in src-tauri/src/copy_selected.rs. `\s`
// covers the byte-order mark; U+0085 is whitespace in Rust but not in `\s`.
const SEPARATORS = /[\s\u0085,;]+/;
const INVALID_CHARACTERS = /[<>:"/\\|?*\u0000-\u001f]/;

// Stricter than the backend, which only rejects what Windows cannot store:
// these are the characters expected in a photo name, in any language.
const EXPECTED_CHARACTERS = /^[\p{L}\p{M}\p{N}_.()-]+$/u;
// A hyphen or underscore between two names can be intentional, so it is allowed.
// The same prefix and number twice in one entry, e.g. NST01279NST01280 or
// NST01279.NST01280: a separator was lost. Digit-only names cannot be told apart.
const JOINED_NAMES = /([\p{L}_-]*\p{L}[\p{L}_-]*)\d{3,}(?:\.[a-z0-9]{2,4})?\.?\1\d{3,}/iu;

export interface ParsedNames {
  /** Unique file stems in first-seen order. */
  names: string[];
  /** Entries that cannot be file names. The backend rejects the whole list. */
  invalid: string[];
}

/** Mirrors `parse_names` in src-tauri/src/copy_selected.rs. */
export function parseSelectedNames(text: string): ParsedNames {
  const seen = new Set<string>();
  const names: string[] = [];
  const invalid: string[] = [];
  for (const entry of text.split(SEPARATORS)) {
    if (!entry) continue;
    if (entry.includes("..") || INVALID_CHARACTERS.test(entry)) {
      invalid.push(entry);
      continue;
    }
    const extensionIndex = entry.lastIndexOf(".");
    const stem = extensionIndex > 0 ? entry.slice(0, extensionIndex) : entry;
    const key = stem.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(stem);
  }
  return { names, invalid };
}

export interface NameProblems {
  /** Entries with characters that are not allowed. */
  invalid: string[];
  /** Entries that look like several names without a separator. */
  joined: string[];
}

/** Entries the form refuses to submit. */
export function findNameProblems(text: string): NameProblems {
  const problems: NameProblems = { invalid: [], joined: [] };
  for (const entry of new Set(text.split(SEPARATORS))) {
    if (!entry) continue;
    if (entry.includes("..") || !EXPECTED_CHARACTERS.test(entry)) problems.invalid.push(entry);
    else if (JOINED_NAMES.test(entry)) problems.joined.push(entry);
  }
  return problems;
}

/** The folder the backend will use, before any " (2)" suffix is added. */
export function resolveDestinationPreview(
  sourcePath: string,
  destinationPath: string,
  createSubfolder: boolean,
): string {
  const parent = destinationPath || sourcePath;
  if (!parent) return "";
  if (destinationPath && !createSubfolder) return destinationPath;
  const trimmed = parent.replace(/[\\/]+$/, "");
  const name = trimmed.split(/[\\/]/).pop() ?? "";
  // A drive root has no name, so its output folder is just `selected`.
  const folder = !name || /^[a-z]:$/i.test(name) ? FOLDER_SUFFIX : `${name} - ${FOLDER_SUFFIX}`;
  return `${trimmed}\\${folder}`;
}

/** Reads the full missing-name list that the latest run wrote to the task log. */
export function missingNamesFromLogs(logs: readonly TaskLog[]): string[] {
  const entry = logs.filter((log) => log.event === MISSING_NAMES_EVENT).pop();
  if (!entry?.contextJson) return [];
  try {
    const context = JSON.parse(entry.contextJson) as { names?: unknown };
    return Array.isArray(context.names)
      ? context.names.filter((name): name is string => typeof name === "string")
      : [];
  } catch {
    return [];
  }
}
