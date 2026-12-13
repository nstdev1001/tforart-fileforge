//! File-system logic for the "Copy selected photos" workflow: parsing the
//! pasted name list, scanning the source folder, choosing destination names,
//! and copying one file at a time. The source folder is only ever read.

use std::{
    collections::{HashMap, HashSet},
    io::ErrorKind,
    path::{Path, PathBuf},
};

use serde::{Deserialize, Serialize};
use tokio::{sync::Mutex, task::JoinHandle};
use walkdir::{DirEntry, WalkDir};

use crate::task_engine::unique_destination_path;

const FOLDER_SUFFIX: &str = "selected";
const MAX_NAMES: usize = 20_000;
const MAX_LOGGED_NAMES: usize = 50;
const RAW_EXTENSIONS: [&str; 23] = [
    "arw", "cr2", "cr3", "crw", "nef", "nrw", "raf", "rw2", "orf", "dng", "pef", "srw", "3fr",
    "iiq", "rwl", "x3f", "erf", "mef", "mos", "kdc", "dcr", "srf", "sr2",
];
const SIDECAR_EXTENSIONS: [&str; 1] = ["xmp"];
const TEMPORARY_EXTENSIONS: [&str; 2] = ["tmp", "part"];

#[derive(Clone, Copy, Debug, Default, Deserialize, Eq, PartialEq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum FileFilter {
    RawOnly,
    #[default]
    RawAndSidecar,
    AllMatching,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StartCopySelectedRequest {
    pub source_path: String,
    /// Raw pasted text or the content of a .txt file.
    pub names_text: String,
    /// `None` uses a `<source name> - selected` folder inside the source folder.
    pub destination_path: Option<String>,
    #[serde(default = "enabled")]
    pub create_subfolder: bool,
    #[serde(default)]
    pub include_subfolders: bool,
    #[serde(default)]
    pub file_filter: FileFilter,
}

fn enabled() -> bool {
    true
}

/// Splits the pasted text into unique file stems, keeping first-seen order.
/// `src/lib/copy-selected.ts` implements the same rules for the live preview.
pub fn parse_names(text: &str) -> Result<Vec<String>, String> {
    let mut seen = HashSet::new();
    let mut names = Vec::new();
    for entry in text.split(is_separator).filter(|entry| !entry.is_empty()) {
        if entry.contains("..") || entry.chars().any(is_invalid_in_file_name) {
            return Err(format!("'{entry}' is not a valid file name"));
        }
        let stem = match entry.rfind('.') {
            Some(index) if index > 0 => &entry[..index],
            _ => entry,
        };
        if seen.insert(stem.to_lowercase()) {
            names.push(stem.to_owned());
        }
    }
    if names.is_empty() {
        return Err("enter at least one file name".to_owned());
    }
    if names.len() > MAX_NAMES {
        return Err(format!(
            "the list contains {} names; the maximum is {MAX_NAMES}",
            names.len()
        ));
    }
    Ok(names)
}

fn is_separator(character: char) -> bool {
    // A byte-order mark can survive copying text out of some editors.
    character.is_whitespace() || matches!(character, ',' | ';' | '\u{feff}')
}

fn is_invalid_in_file_name(character: char) -> bool {
    character < ' '
        || matches!(
            character,
            '<' | '>' | ':' | '"' | '/' | '\\' | '|' | '?' | '*'
        )
}

/// Resolves the folder the files are copied into. A new subfolder is created
/// immediately so that two queued tasks can never be given the same one.
pub fn resolve_destination(
    source: &Path,
    requested: Option<&str>,
    create_subfolder: bool,
) -> Result<PathBuf, String> {
    let requested = requested.map(str::trim).filter(|path| !path.is_empty());
    let parent = match requested {
        Some(path) => canonical_folder(Path::new(path), "destination")?,
        None => source.to_path_buf(),
    };
    if create_subfolder {
        let destination = unique_destination_path(&parent, &default_folder_name(&parent));
        std::fs::create_dir(&destination)
            .map_err(|error| format!("cannot create destination folder: {error}"))?;
        return Ok(destination);
    }
    if requested.is_some() {
        if is_same_path(&parent, source) {
            return Err("destination must be different from the source folder".to_owned());
        }
        return Ok(parent);
    }
    let destination = parent.join(default_folder_name(&parent));
    if destination.exists() {
        canonical_folder(&destination, "destination")
    } else {
        Ok(destination)
    }
}

pub fn canonical_folder(path: &Path, label: &str) -> Result<PathBuf, String> {
    let canonical = path
        .canonicalize()
        .map_err(|error| format!("cannot access {label} folder: {error}"))?;
    if !canonical.is_dir() {
        return Err(format!("{label} path must be a folder"));
    }
    Ok(canonical)
}

/// Names an output folder after the folder that contains it. A drive root has
/// no name, so its output folder is just `selected`.
fn default_folder_name(parent: &Path) -> String {
    match parent.file_name() {
        Some(name) => format!("{} - {FOLDER_SUFFIX}", name.to_string_lossy()),
        None => FOLDER_SUFFIX.to_owned(),
    }
}

/// Whether a folder has the name FileForge gives to its own output folders.
pub fn is_default_output_folder(path: &Path) -> bool {
    let (Some(name), Some(parent)) = (path.file_name(), path.parent()) else {
        return false;
    };
    let name = name.to_string_lossy();
    let expected = default_folder_name(parent);
    name == expected.as_str() || name.starts_with(&format!("{expected} ("))
}

fn is_same_path(left: &Path, right: &Path) -> bool {
    left.to_string_lossy().to_lowercase() == right.to_string_lossy().to_lowercase()
}

#[derive(Debug, Default)]
pub struct ScanResult {
    files: HashMap<String, Vec<PathBuf>>,
    /// Subfolders or entries that could not be read and were skipped.
    pub unreadable: usize,
}

/// Indexes the source folder once by lowercase stem. `excluded` lists folders
/// that hold copies, such as the destination, and must not be scanned.
pub fn scan_source(
    source: &Path,
    excluded: &[PathBuf],
    include_subfolders: bool,
) -> Result<ScanResult, String> {
    let mut result = ScanResult::default();
    let walker = WalkDir::new(source)
        .follow_links(false)
        .max_depth(if include_subfolders { usize::MAX } else { 1 })
        .into_iter()
        .filter_entry(|entry| {
            entry.depth() == 0
                || !(is_hidden_or_system(entry)
                    || entry.file_type().is_dir()
                        && excluded
                            .iter()
                            .any(|folder| is_same_path(entry.path(), folder)))
        });
    for entry in walker {
        let entry = match entry {
            Ok(entry) => entry,
            Err(error) if error.depth() == 0 => {
                return Err(format!("cannot read source folder: {error}"));
            }
            Err(_) => {
                result.unreadable += 1;
                continue;
            }
        };
        if !entry.file_type().is_file() || has_extension(entry.path(), &TEMPORARY_EXTENSIONS) {
            continue;
        }
        if let Some(stem) = entry.path().file_stem() {
            result
                .files
                .entry(stem.to_string_lossy().to_lowercase())
                .or_default()
                .push(entry.into_path());
        }
    }
    Ok(result)
}

#[cfg(windows)]
fn is_hidden_or_system(entry: &DirEntry) -> bool {
    use std::os::windows::fs::MetadataExt;

    const FILE_ATTRIBUTE_HIDDEN: u32 = 0x2;
    const FILE_ATTRIBUTE_SYSTEM: u32 = 0x4;
    entry.metadata().is_ok_and(|metadata| {
        metadata.file_attributes() & (FILE_ATTRIBUTE_HIDDEN | FILE_ATTRIBUTE_SYSTEM) != 0
    })
}

#[cfg(not(windows))]
fn is_hidden_or_system(entry: &DirEntry) -> bool {
    entry.file_name().to_string_lossy().starts_with('.')
}

fn has_extension(path: &Path, extensions: &[&str]) -> bool {
    path.extension()
        .and_then(|value| value.to_str())
        .is_some_and(|value| {
            extensions
                .iter()
                .any(|extension| value.eq_ignore_ascii_case(extension))
        })
}

#[derive(Debug, Default)]
pub struct Selection {
    /// Files of each matched name, in the order the names were requested.
    pub matched: Vec<Vec<PathBuf>>,
    pub missing: Vec<String>,
}

/// Matches the requested names against the scan. In the RAW modes a name that
/// only has a sidecar counts as missing, because its photo was not found.
pub fn select_files(names: &[String], scan: &ScanResult, filter: FileFilter) -> Selection {
    let mut selection = Selection::default();
    for name in names {
        let candidates = scan
            .files
            .get(&name.to_lowercase())
            .map(Vec::as_slice)
            .unwrap_or_default();
        let is_raw = |path: &&PathBuf| has_extension(path, &RAW_EXTENSIONS);
        let found = match filter {
            FileFilter::AllMatching => !candidates.is_empty(),
            FileFilter::RawOnly | FileFilter::RawAndSidecar => {
                candidates.iter().any(|p| is_raw(&p))
            }
        };
        if !found {
            selection.missing.push(name.clone());
            continue;
        }
        let mut files: Vec<PathBuf> = candidates
            .iter()
            .filter(|path| match filter {
                FileFilter::AllMatching => true,
                FileFilter::RawOnly => is_raw(path),
                FileFilter::RawAndSidecar => {
                    is_raw(path) || has_extension(path, &SIDECAR_EXTENSIONS)
                }
            })
            .cloned()
            .collect();
        // Directory order is not guaranteed, and a retry must choose the same
        // destination names as the interrupted run.
        files.sort();
        selection.matched.push(files);
    }
    selection
}

/// One log line describing the missing names, shortened for display. The full
/// list travels in the log context.
pub fn describe_missing(missing: &[String], requested: usize) -> String {
    let listed = missing
        .iter()
        .take(MAX_LOGGED_NAMES)
        .map(String::as_str)
        .collect::<Vec<_>>()
        .join(", ");
    let remaining = missing.len().saturating_sub(MAX_LOGGED_NAMES);
    let suffix = if remaining > 0 {
        format!(" and {remaining} more")
    } else {
        String::new()
    };
    format!(
        "{} of {requested} names have no matching file: {listed}{suffix}",
        missing.len()
    )
}

#[derive(Debug, Eq, PartialEq)]
pub struct PlannedCopy {
    pub source: PathBuf,
    pub target: PathBuf,
    pub bytes: u64,
    /// Index of the requested name in `Selection::matched`.
    pub name_index: usize,
    /// The destination already holds this file from an earlier run.
    pub done: bool,
}

/// Flattens the matched files into the destination. Files with the same stem
/// and source folder share one suffix, so a sidecar always stays next to its
/// own RAW file. Existing files of a different size are never overwritten.
pub fn plan_copies(
    matched: &[Vec<PathBuf>],
    destination: &Path,
) -> Result<Vec<PlannedCopy>, String> {
    let mut plan = Vec::new();
    for (name_index, files) in matched.iter().enumerate() {
        let mut folders: Vec<(&Path, Vec<(&PathBuf, u64)>)> = Vec::new();
        for path in files {
            let bytes = std::fs::metadata(path)
                .map_err(|error| format!("cannot read '{}': {error}", path.display()))?
                .len();
            let folder = path.parent().unwrap_or(Path::new(""));
            match folders.iter_mut().find(|(known, _)| *known == folder) {
                Some((_, group)) => group.push((path, bytes)),
                None => folders.push((folder, vec![(path, bytes)])),
            }
        }
        // Names are unique, so only folders of the same name can collide.
        let mut suffix = 1;
        for (_, group) in folders {
            let targets = loop {
                let targets = group
                    .iter()
                    .map(|(path, bytes)| {
                        let target = destination.join(suffixed_file_name(path, suffix));
                        let existing = existing_size(&target)?;
                        Ok((target, existing.map(|size| size == *bytes)))
                    })
                    .collect::<Result<Vec<_>, String>>()?;
                suffix += 1;
                if targets
                    .iter()
                    .all(|(_, same_size)| *same_size != Some(false))
                {
                    break targets;
                }
            };
            plan.extend(group.into_iter().zip(targets).map(
                |((path, bytes), (target, same_size))| PlannedCopy {
                    source: path.clone(),
                    target,
                    bytes,
                    name_index,
                    done: same_size == Some(true),
                },
            ));
        }
    }
    Ok(plan)
}

fn suffixed_file_name(path: &Path, suffix: usize) -> String {
    let stem = path.file_stem().unwrap_or_default().to_string_lossy();
    let extension = path
        .extension()
        .map(|value| format!(".{}", value.to_string_lossy()))
        .unwrap_or_default();
    if suffix == 1 {
        format!("{stem}{extension}")
    } else {
        format!("{stem} ({suffix}){extension}")
    }
}

fn existing_size(path: &Path) -> Result<Option<u64>, String> {
    match std::fs::metadata(path) {
        Ok(metadata) => Ok(Some(metadata.len())),
        Err(error) if error.kind() == ErrorKind::NotFound => Ok(None),
        Err(error) => Err(format!("cannot inspect '{}': {error}", path.display())),
    }
}

struct PartialCopy {
    path: PathBuf,
    handle: Option<JoinHandle<std::io::Result<u64>>>,
}

/// The copy a worker is currently running. The operating system cannot abort
/// a native copy, so when the worker is dropped by a stop request the copy is
/// still running here and can be waited for before its file is deleted.
#[derive(Default)]
pub struct InFlightCopy {
    current: Mutex<Option<PartialCopy>>,
}

impl InFlightCopy {
    /// Copies through a `.part` file and renames it at the end. Windows may
    /// reserve the full size up front, so an interrupted copy under the final
    /// name could not be told apart from a complete one by its size.
    pub async fn copy(&self, task_id: &str, file: &PlannedCopy) -> Result<(), String> {
        let describe =
            |error: std::io::Error| format!("cannot copy '{}': {error}", file.source.display());
        let mut partial_name = file.target.clone().into_os_string();
        partial_name.push(format!(".{task_id}.part"));
        let partial = PathBuf::from(partial_name);
        // Left over when the app was closed during this copy.
        remove_if_present(&partial).await.map_err(describe)?;

        let mut current = self.current.lock().await;
        let copy = current.insert(PartialCopy {
            path: partial.clone(),
            handle: Some(tokio::spawn(tokio::fs::copy(
                file.source.clone(),
                partial.clone(),
            ))),
        });
        let copied = match copy.handle.as_mut() {
            Some(handle) => handle.await,
            None => unreachable!("the copy was started above"),
        };
        copy.handle = None;
        let result = match copied {
            Ok(Ok(_)) => publish_copy(&partial, file).await,
            Ok(Err(error)) => Err(describe(error)),
            Err(error) => Err(format!("copy task failed: {error}")),
        };
        if result.is_err() {
            let _ = remove_if_present(&partial).await;
        }
        *current = None;
        result
    }

    /// Waits for an interrupted copy to release its file and returns the
    /// partial file that should be deleted.
    pub async fn interrupted(&self) -> Option<PathBuf> {
        let copy = self.current.lock().await.take()?;
        if let Some(handle) = copy.handle {
            let _ = handle.await;
        }
        Some(copy.path)
    }
}

/// Gives a finished copy its final name unless another program or task put a
/// different file there in the meantime.
async fn publish_copy(partial: &Path, file: &PlannedCopy) -> Result<(), String> {
    match existing_size(&file.target)? {
        None => tokio::fs::rename(partial, &file.target)
            .await
            .map_err(|error| format!("cannot save '{}': {error}", file.target.display())),
        Some(bytes) if bytes == file.bytes => remove_if_present(partial)
            .await
            .map_err(|error| format!("cannot delete '{}': {error}", partial.display())),
        Some(_) => Err(format!(
            "'{}' was created by another program while copying",
            file.target.display()
        )),
    }
}

async fn remove_if_present(path: &Path) -> std::io::Result<()> {
    match tokio::fs::remove_file(path).await {
        Err(error) if error.kind() != ErrorKind::NotFound => Err(error),
        _ => Ok(()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn write(path: &Path, content: &[u8]) {
        std::fs::create_dir_all(path.parent().expect("parent")).expect("create folder");
        std::fs::write(path, content).expect("write file");
    }

    fn names(values: &[&str]) -> Vec<String> {
        values.iter().map(|value| (*value).to_owned()).collect()
    }

    fn file_names(selection: &Selection) -> Vec<String> {
        selection
            .matched
            .iter()
            .flatten()
            .map(|path| {
                path.file_name()
                    .expect("file name")
                    .to_string_lossy()
                    .into_owned()
            })
            .collect()
    }

    fn listing(folder: &Path) -> Vec<String> {
        let mut entries: Vec<String> = std::fs::read_dir(folder)
            .expect("read folder")
            .map(|entry| {
                entry
                    .expect("entry")
                    .file_name()
                    .to_string_lossy()
                    .into_owned()
            })
            .collect();
        entries.sort();
        entries
    }

    /// Runs one complete pass and returns how many files were really copied.
    async fn copy_pass(source: &Path, destination: &Path, list: &[String]) -> usize {
        let scan = scan_source(source, &[destination.to_path_buf()], true).expect("scan");
        let selection = select_files(list, &scan, FileFilter::RawAndSidecar);
        std::fs::create_dir_all(destination).expect("destination");
        let plan = plan_copies(&selection.matched, destination).expect("plan");
        let in_flight = InFlightCopy::default();
        let mut copied = 0;
        for file in plan.iter().filter(|file| !file.done) {
            in_flight.copy("task", file).await.expect("copy file");
            copied += 1;
        }
        copied
    }

    #[test]
    fn names_are_split_on_every_separator_and_deduplicated_in_order() {
        let parsed = parse_names(
            "\u{feff}NST01279, NST01280;NST01324\r\nNST01330 NST01338\n\tnst01279\nNST01280.ARW,,",
        )
        .expect("parse names");
        assert_eq!(
            parsed,
            ["NST01279", "NST01280", "NST01324", "NST01330", "NST01338"]
        );
    }

    #[test]
    fn name_extensions_are_stripped_and_unicode_names_are_kept() {
        assert_eq!(
            parse_names("NST01279.ARW Ảnh_Cưới.cr3 .hidden ẢNH_CƯỚI").expect("parse names"),
            ["NST01279", "Ảnh_Cưới", ".hidden"]
        );
    }

    #[test]
    fn unsafe_empty_and_oversized_name_lists_are_rejected() {
        for list in [
            "..\\x", "a/b", "..", "C:evil", "a*", "a|b", "ok a?b", "a\u{1}b",
        ] {
            assert!(parse_names(list).is_err(), "{list:?} should be rejected");
        }
        assert!(parse_names(" ,;\r\n").is_err());

        let list = |count: usize| {
            (0..count)
                .map(|index| format!("N{index}"))
                .collect::<Vec<_>>()
                .join("\n")
        };
        assert_eq!(
            parse_names(&list(MAX_NAMES)).expect("limit").len(),
            MAX_NAMES
        );
        assert!(parse_names(&list(MAX_NAMES + 1)).is_err());
    }

    #[test]
    fn request_defaults_match_the_documented_options() {
        let request: StartCopySelectedRequest =
            serde_json::from_str(r#"{"sourcePath":"C:\\a","namesText":"A"}"#).expect("request");
        assert!(request.create_subfolder);
        assert!(!request.include_subfolders);
        assert_eq!(request.file_filter, FileFilter::RawAndSidecar);
        assert!(request.destination_path.is_none());
        assert_eq!(
            serde_json::from_str::<FileFilter>("\"all_matching\"").expect("filter"),
            FileFilter::AllMatching
        );
    }

    #[test]
    fn matching_ignores_case_and_respects_the_filter() {
        let folder = tempfile::tempdir().expect("temp folder");
        for name in [
            "nst01.ARW",
            "NST01.Xmp",
            "NST01.jpg",
            "NST02.jpg",
            "NST02.xmp",
            "NST03.arw.part",
            "NST010.arw",
        ] {
            write(&folder.path().join(name), b"x");
        }
        let scan = scan_source(folder.path(), &[], false).expect("scan");
        let requested = names(&["Nst01", "NST02", "NST03"]);

        let raw = select_files(&requested, &scan, FileFilter::RawOnly);
        assert_eq!(file_names(&raw), ["nst01.ARW"]);
        assert_eq!(raw.missing, ["NST02", "NST03"]);

        let sidecar = select_files(&requested, &scan, FileFilter::RawAndSidecar);
        assert_eq!(sidecar.matched.len(), 1);
        assert_eq!(sidecar.matched[0].len(), 2);
        assert_eq!(sidecar.missing, ["NST02", "NST03"]);

        let all = select_files(&requested, &scan, FileFilter::AllMatching);
        assert_eq!(all.matched[0].len(), 3);
        assert_eq!(all.matched[1].len(), 2);
        assert_eq!(all.missing, ["NST03"]);
    }

    #[test]
    fn scan_skips_the_destination_and_only_recurses_when_asked() {
        let folder = tempfile::tempdir().expect("temp folder");
        let destination = folder.path().join("Selected");
        write(&folder.path().join("A.arw"), b"a");
        write(&folder.path().join("day2").join("B.arw"), b"b");
        write(&destination.join("A.arw"), b"a");

        let flat = scan_source(folder.path(), &[], false).expect("flat scan");
        assert_eq!(flat.files.len(), 1);

        // Windows folder names are case-insensitive.
        let excluded = [folder.path().join("selected")];
        let deep = scan_source(folder.path(), &excluded, true).expect("deep scan");
        assert_eq!(deep.files["a"], [folder.path().join("A.arw")]);
        assert_eq!(deep.files["b"].len(), 1);

        assert!(scan_source(&folder.path().join("missing"), &[], true).is_err());
    }

    #[cfg(windows)]
    #[test]
    fn scan_skips_hidden_and_system_files() {
        let folder = tempfile::tempdir().expect("temp folder");
        for (name, flag) in [("H.arw", "+h"), ("S.arw", "+s")] {
            let path = folder.path().join(name);
            write(&path, b"x");
            let status = std::process::Command::new("attrib")
                .arg(flag)
                .arg(&path)
                .status()
                .expect("run attrib");
            assert!(status.success());
        }
        write(&folder.path().join("V.arw"), b"x");

        let scan = scan_source(folder.path(), &[], true).expect("scan");
        assert_eq!(scan.files.keys().collect::<Vec<_>>(), ["v"]);
    }

    #[test]
    fn destination_defaults_inside_the_source_and_gets_a_numeric_suffix() {
        let folder = tempfile::tempdir().expect("temp folder");
        let source = folder.path().canonicalize().expect("canonical source");
        let requested = source.to_string_lossy().into_owned();

        let plain = resolve_destination(&source, None, false).expect("default folder");
        let expected = format!(
            "{} - selected",
            source.file_name().expect("source name").to_string_lossy()
        );
        assert_eq!(plain, source.join(&expected));
        assert!(!plain.exists());

        let first = resolve_destination(&source, None, true).expect("first subfolder");
        assert_eq!(first, source.join(&expected));
        assert!(first.is_dir());
        let second = resolve_destination(&source, Some(&requested), true).expect("second");
        assert_eq!(second, source.join(format!("{expected} (2)")));
        assert!(is_default_output_folder(&first) && is_default_output_folder(&second));
        assert!(!is_default_output_folder(
            &source.join(format!("{expected} photos"))
        ));
        assert!(!is_default_output_folder(&source.join("Other - selected")));

        assert!(resolve_destination(&source, Some(&requested), false).is_err());
        assert_eq!(
            resolve_destination(&source, Some(&first.to_string_lossy()), false).expect("existing"),
            first
        );
        assert!(resolve_destination(&source, Some("Z:\\does\\not\\exist"), true).is_err());
    }

    #[test]
    fn output_folders_are_named_after_their_parent() {
        assert_eq!(
            default_folder_name(Path::new("D:/Ảnh/Đà Lạt 2027")),
            "Đà Lạt 2027 - selected"
        );
        assert_eq!(default_folder_name(Path::new("/")), "selected");
    }

    #[tokio::test]
    async fn second_pass_skips_files_that_were_already_copied() {
        let folder = tempfile::tempdir().expect("temp folder");
        let source = folder.path().join("Ảnh cưới – ngày 1");
        write(&source.join("NST01.ARW"), b"raw-1");
        write(&source.join("NST01.xmp"), b"xmp");
        write(&source.join("NST02.ARW"), b"raw-22");
        let destination = source.join("Selected");
        let list = names(&["NST01", "NST02"]);

        assert_eq!(copy_pass(&source, &destination, &list).await, 3);
        assert_eq!(copy_pass(&source, &destination, &list).await, 0);

        std::fs::remove_file(destination.join("NST02.ARW")).expect("remove one copy");
        assert_eq!(copy_pass(&source, &destination, &list).await, 1);
        assert_eq!(
            listing(&destination),
            ["NST01.ARW", "NST01.xmp", "NST02.ARW"]
        );
        assert_eq!(
            listing(&source),
            ["NST01.ARW", "NST01.xmp", "NST02.ARW", "Selected"]
        );
        assert_eq!(
            std::fs::read(destination.join("NST02.ARW")).expect("copied content"),
            b"raw-22"
        );
    }

    #[tokio::test]
    async fn flattened_collisions_keep_both_files_and_their_sidecars_together() {
        let folder = tempfile::tempdir().expect("temp folder");
        let source = folder.path().join("shoot");
        // Uncompressed RAW files from one camera all have the same size.
        write(&source.join("day1").join("A.ARW"), b"raw-day1");
        write(&source.join("day2").join("A.ARW"), b"raw-day2");
        write(&source.join("day2").join("A.xmp"), b"xmp-day2");
        let destination = folder.path().join("out");
        let list = names(&["A"]);

        assert_eq!(copy_pass(&source, &destination, &list).await, 3);
        assert_eq!(listing(&destination), ["A (2).ARW", "A (2).xmp", "A.ARW"]);
        assert_eq!(
            std::fs::read(destination.join("A (2).ARW")).expect("second raw"),
            b"raw-day2"
        );
        assert_eq!(copy_pass(&source, &destination, &list).await, 0);
    }

    #[tokio::test]
    async fn a_different_existing_file_is_never_overwritten() {
        let folder = tempfile::tempdir().expect("temp folder");
        let source = folder.path().join("shoot");
        write(&source.join("A.ARW"), b"new raw");
        let destination = folder.path().join("out");
        write(&destination.join("A.ARW"), b"mine");
        let list = names(&["A"]);

        assert_eq!(copy_pass(&source, &destination, &list).await, 1);
        assert_eq!(listing(&destination), ["A (2).ARW", "A.ARW"]);
        assert_eq!(
            std::fs::read(destination.join("A.ARW")).expect("existing file"),
            b"mine"
        );
        assert_eq!(copy_pass(&source, &destination, &list).await, 0);

        // The file can also appear after planning.
        let late = PlannedCopy {
            source: source.join("A.ARW"),
            target: destination.join("A.ARW"),
            bytes: 7,
            name_index: 0,
            done: false,
        };
        assert!(InFlightCopy::default().copy("task", &late).await.is_err());
        assert_eq!(listing(&destination), ["A (2).ARW", "A.ARW"]);
    }

    #[tokio::test]
    async fn protected_photos_replace_a_leftover_partial_file() {
        let folder = tempfile::tempdir().expect("temp folder");
        let source = folder.path().join("A.ARW");
        write(&source, b"locked in camera");
        let read_only = |path: &Path, value: bool| {
            let mut permissions = std::fs::metadata(path).expect("metadata").permissions();
            permissions.set_readonly(value);
            std::fs::set_permissions(path, permissions).expect("set permissions");
        };
        read_only(&source, true);
        let destination = folder.path().join("out");
        let leftover = destination.join("A.ARW.task.part");
        write(&leftover, b"half");
        read_only(&leftover, true);

        assert_eq!(
            copy_pass(folder.path(), &destination, &names(&["A"])).await,
            1
        );
        assert_eq!(listing(&destination), ["A.ARW"]);
        read_only(&source, false);
        read_only(&destination.join("A.ARW"), false);
    }

    #[tokio::test]
    async fn an_interrupted_copy_reports_only_its_partial_file() {
        let folder = tempfile::tempdir().expect("temp folder");
        let source = folder.path().join("A.ARW");
        write(&source, &vec![7_u8; 32 * 1024 * 1024]);
        let destination = folder.path().join("out");
        write(&destination.join("done.ARW"), b"done");
        let file = PlannedCopy {
            source: source.clone(),
            target: destination.join("A.ARW"),
            bytes: 32 * 1024 * 1024,
            name_index: 0,
            done: false,
        };
        let in_flight = InFlightCopy::default();
        // Drop the worker as soon as the native copy has been started.
        tokio::select! {
            biased;
            _ = in_flight.copy("task", &file) => panic!("copy finished before the stop"),
            _ = async {
                while in_flight.current.try_lock().is_ok() {
                    tokio::task::yield_now().await;
                }
            } => {}
        }

        let partial = in_flight.interrupted().await.expect("partial file");
        assert_eq!(partial, destination.join("A.ARW.task.part"));
        std::fs::remove_file(partial).expect("partial file is released");
        assert_eq!(listing(&destination), ["done.ARW"]);
        assert!(source.exists());
        assert!(in_flight.interrupted().await.is_none());
    }

    #[cfg(windows)]
    #[tokio::test]
    async fn paths_longer_than_the_windows_limit_are_copied() {
        let folder = tempfile::tempdir().expect("temp folder");
        // Canonical Windows paths use the prefix that lifts the 260 limit.
        let root = folder.path().canonicalize().expect("canonical root");
        let source = root.join("a".repeat(120)).join("b".repeat(120));
        write(&source.join("A.ARW"), b"raw");
        let destination = source.join("Selected");
        assert!(destination.as_os_str().len() > 260);

        assert_eq!(copy_pass(&root, &destination, &names(&["A"])).await, 1);
        assert_eq!(listing(&destination), ["A.ARW"]);
    }

    #[test]
    fn missing_names_are_summarised_in_one_message() {
        assert_eq!(
            describe_missing(&names(&["A", "B"]), 5),
            "2 of 5 names have no matching file: A, B"
        );
        let many: Vec<String> = (0..60).map(|index| format!("N{index}")).collect();
        assert!(describe_missing(&many, 60).ends_with("N49 and 10 more"));
    }
}
