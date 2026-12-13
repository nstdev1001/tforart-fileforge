import { describe, expect, it } from "vitest";

import { findNameProblems, missingNamesFromLogs, parseSelectedNames, resolveDestinationPreview } from "@/lib/copy-selected";
import type { TaskLog } from "@/types/task";

// The cases match the unit tests in src-tauri/src/copy_selected.rs.
describe("parseSelectedNames", () => {
  it("splits on every separator and deduplicates in first-seen order", () => {
    expect(parseSelectedNames(
      "\uFEFFNST01279, NST01280;NST01324\r\nNST01330 NST01338\n\tnst01279\nNST01280.ARW,,",
    )).toEqual({
      names: ["NST01279", "NST01280", "NST01324", "NST01330", "NST01338"],
      invalid: [],
    });
  });

  it("strips extensions and keeps Unicode names", () => {
    expect(parseSelectedNames("NST01279.ARW Ảnh_Cưới.cr3 .hidden ẢNH_CƯỚI").names)
      .toEqual(["NST01279", "Ảnh_Cưới", ".hidden"]);
  });

  it.each(["..\\x", "a/b", "..", "C:evil", "a*", "a|b", "a?b", "a\u0001b"])(
    "reports %j as invalid",
    (entry) => {
      expect(parseSelectedNames(`ok ${entry}`)).toEqual({ names: ["ok"], invalid: [entry] });
    },
  );

  it("returns no names for separators only", () => {
    expect(parseSelectedNames(" ,;\r\n\u0085")).toEqual({ names: [], invalid: [] });
  });
});

describe("findNameProblems", () => {
  it("accepts ordinary photo names", () => {
    expect(findNameProblems(
      "NST01279, _DSC0001.ARW IMG_20240101_120000 IMG(2) 2027-01-05_0001 NST01279-NST01280 NST01279_NST01280 Ảnh_Cưới01 Ảnh_Cưới01".normalize("NFD"),
    )).toEqual({ invalid: [], joined: [] });
  });

  it.each(["NST@01279", "#1", "a&b", "NST01279'", "a，b", "a/b", "..", "x\u200B"])(
    "reports %j as invalid",
    (entry) => {
      expect(findNameProblems(`ok ${entry}`)).toEqual({ invalid: [entry], joined: [] });
    },
  );

  it.each([
    "NST01279NST01280NST01324NST01330",
    "nst01279NST01280",
    "NST01279.NST01280",
    "NST01279.ARWNST01280.ARW",
  ])("reports %j as joined", (entry) => {
    expect(findNameProblems(entry)).toEqual({ invalid: [], joined: [entry] });
  });
});

describe("resolveDestinationPreview", () => {
  it.each([
    ["", "", true, ""],
    ["D:\\Shoot", "", true, "D:\\Shoot\\Shoot - selected"],
    ["D:\\Shoot", "", false, "D:\\Shoot\\Shoot - selected"],
    ["D:\\Ảnh\\Đà Lạt 2027\\", "", true, "D:\\Ảnh\\Đà Lạt 2027\\Đà Lạt 2027 - selected"],
    ["D:\\", "", true, "D:\\selected"],
    ["D:\\Shoot", "E:\\Out", true, "E:\\Out\\Out - selected"],
    ["D:\\Shoot", "E:\\Out", false, "E:\\Out"],
  ])("resolves source %j and destination %j (subfolder %j) to %j", (source, destination, create, expected) => {
    expect(resolveDestinationPreview(source, destination, create)).toBe(expected);
  });
});

describe("missingNamesFromLogs", () => {
  const log = (id: number, event: string, contextJson?: string): TaskLog => ({
    id,
    level: "warn",
    event,
    message: "",
    contextJson,
    createdAt: "2026-01-01T00:00:00.000Z",
  });

  it("uses the entry of the latest run", () => {
    expect(missingNamesFromLogs([
      log(1, "copy.missing_names", '{"names":["A","B"]}'),
      log(2, "copy.missing_names", '{"names":["B"]}'),
      log(3, "task.completed"),
    ])).toEqual(["B"]);
  });

  it("returns nothing for absent or unreadable entries", () => {
    expect(missingNamesFromLogs([])).toEqual([]);
    expect(missingNamesFromLogs([log(1, "copy.missing_names", "{")])).toEqual([]);
    expect(missingNamesFromLogs([log(1, "copy.missing_names", "{}")])).toEqual([]);
  });
});
