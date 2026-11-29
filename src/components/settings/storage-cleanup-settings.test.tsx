import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { StorageCleanupSettings } from "@/components/settings/storage-cleanup-settings";
import { clearTempArchives, getTempStorageUsage } from "@/lib/tauri";

vi.mock("@/lib/tauri", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/tauri")>()),
  getTempStorageUsage: vi.fn(),
  clearTempArchives: vi.fn(),
}));

describe("StorageCleanupSettings", () => {
  beforeEach(() => {
    vi.mocked(getTempStorageUsage).mockReset();
    vi.mocked(clearTempArchives).mockReset();
  });

  it("asks for confirmation, cleans the cache and refreshes the usage", async () => {
    vi.mocked(getTempStorageUsage)
      .mockResolvedValueOnce({ files: 2, bytes: 2048 })
      .mockResolvedValueOnce({ files: 0, bytes: 0 });
    vi.mocked(clearTempArchives).mockResolvedValue({
      filesDeleted: 2,
      bytesFreed: 2048,
      filesSkipped: 0,
    });

    render(<StorageCleanupSettings />);
    expect(await screen.findByText(/2 files/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Clean up" }));
    expect(clearTempArchives).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Confirm delete" }));

    expect(clearTempArchives).toHaveBeenCalledOnce();
    expect(await screen.findByRole("status")).toHaveTextContent("Deleted 2 files");
    await waitFor(() => expect(screen.getByText("The cache is empty.")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Clean up" })).toBeDisabled();
  });

  it("does not clean up when the confirmation is cancelled", async () => {
    vi.mocked(getTempStorageUsage).mockResolvedValue({ files: 1, bytes: 10 });

    render(<StorageCleanupSettings />);
    await screen.findByText(/1 file/);
    await userEvent.click(screen.getByRole("button", { name: "Clean up" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(clearTempArchives).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Clean up" })).toBeEnabled();
  });

  it("shows the backend error", async () => {
    vi.mocked(getTempStorageUsage).mockResolvedValue({ files: 1, bytes: 10 });
    vi.mocked(clearTempArchives).mockRejectedValue(new Error("cache unavailable"));

    render(<StorageCleanupSettings />);
    await screen.findByText(/1 file/);
    await userEvent.click(screen.getByRole("button", { name: "Clean up" }));
    await userEvent.click(screen.getByRole("button", { name: "Confirm delete" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("cache unavailable");
  });
});
