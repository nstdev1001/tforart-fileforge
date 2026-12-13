import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { NewCopySelectedForm } from "@/components/tasks/new-copy-selected-form";
import { pickFolder, startCopySelected } from "@/lib/tauri";
import { useAppStore } from "@/store/app-store";
import type { Task } from "@/types/task";

vi.mock("@/lib/tauri", () => ({
  pickFolder: vi.fn(),
  startCopySelected: vi.fn(),
}));

const queuedTask: Task = {
  id: "copy-one",
  name: "Copy 2 selected photos from Shoot",
  kind: "copy-selected",
  status: "queued",
  stage: "queued",
  sourcePath: "D:\\Shoot",
  destinationPath: "D:\\Shoot\\Shoot - selected",
  progress: 0,
  bytesProcessed: 0,
  bytesTotal: 0,
  retryCount: 0,
  filesDetected: 2,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const submitButton = () => screen.getByRole("button", { name: "Copy photos" });
const browseButton = (index: number) => screen.getAllByRole("button", { name: "Browse" })[index];

describe("NewCopySelectedForm", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useAppStore.setState({ tasks: [], removedTaskIds: [], activeView: "copy-selected", language: "en" });
  });

  it("enables the start button only with a source folder and valid names", async () => {
    vi.mocked(pickFolder).mockResolvedValue("D:\\Shoot");
    const user = userEvent.setup();
    render(<NewCopySelectedForm onClose={vi.fn()} />);
    expect(submitButton()).toBeDisabled();

    const namesInput = screen.getByLabelText("Photo names");
    await user.type(namesInput, "NST01279, nst01279.ARW NST01280");
    expect(screen.getByText("2 unique names")).toBeInTheDocument();
    expect(submitButton()).toBeDisabled();

    await user.click(browseButton(0));
    await waitFor(() => expect(submitButton()).toBeEnabled());
    expect(screen.getByLabelText("Destination folder")).toHaveValue("D:\\Shoot\\Shoot - selected");

    await user.type(namesInput, " a/b");
    expect(await screen.findByRole("alert")).toHaveTextContent("Not valid file names: a/b.");
    expect(namesInput).toHaveAttribute("aria-invalid", "true");
    expect(submitButton()).toBeDisabled();

    for (const [value, warning] of [
      ["NST@01279", "Not valid file names: NST@01279."],
      ["NST01279NST01280", "joined together: NST01279NST01280."],
    ]) {
      await user.clear(namesInput);
      await user.type(namesInput, value);
      await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(warning));
      expect(submitButton()).toBeDisabled();
    }

    await user.clear(namesInput);
    await user.type(namesInput, "NST01279 NST01280");
    await waitFor(() => expect(submitButton()).toBeEnabled());
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    await user.clear(namesInput);
    expect(await screen.findByText("Enter at least one photo name.")).toBeInTheDocument();
  });

  it("submits the default options, stores the task, and opens Tasks", async () => {
    vi.mocked(pickFolder).mockResolvedValue("D:\\Shoot");
    vi.mocked(startCopySelected).mockResolvedValue(queuedTask);
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<NewCopySelectedForm onClose={onClose} />);

    await user.click(browseButton(0));
    await user.type(screen.getByLabelText("Photo names"), "NST01279 NST01280");
    await waitFor(() => expect(submitButton()).toBeEnabled());
    await user.click(submitButton());

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(startCopySelected).toHaveBeenCalledWith({
      sourcePath: "D:\\Shoot",
      namesText: "NST01279 NST01280",
      destinationPath: undefined,
      createSubfolder: true,
      includeSubfolders: false,
      fileFilter: "raw_and_sidecar",
    });
    expect(useAppStore.getState().tasks).toEqual([queuedTask]);
    expect(useAppStore.getState().activeView).toBe("tasks");
  });

  it("submits an overridden destination and changed options", async () => {
    vi.mocked(pickFolder).mockResolvedValue("E:\\Out");
    vi.mocked(startCopySelected).mockResolvedValue(queuedTask);
    const user = userEvent.setup();
    // Prefilled values are how a later deep link will open this form.
    render(
      <NewCopySelectedForm
        onClose={vi.fn()}
        initialValues={{ sourcePath: "D:\\Shoot", namesText: "NST01279" }}
      />,
    );

    await user.click(browseButton(1));
    const destination = screen.getByLabelText("Destination folder");
    await waitFor(() => expect(destination).toHaveValue("E:\\Out\\Out - selected"));
    await user.click(screen.getByRole("checkbox", { name: /Create a new subfolder/ }));
    expect(destination).toHaveValue("E:\\Out");
    await user.click(screen.getByRole("checkbox", { name: "Include subfolders" }));
    await user.selectOptions(screen.getByLabelText("Files to copy"), "all_matching");
    await user.click(submitButton());

    await waitFor(() => expect(startCopySelected).toHaveBeenCalledWith({
      sourcePath: "D:\\Shoot",
      namesText: "NST01279",
      destinationPath: "E:\\Out",
      createSubfolder: false,
      includeSubfolders: true,
      fileFilter: "all_matching",
    }));
  });

  it("loads names from a text file", async () => {
    const user = userEvent.setup();
    render(<NewCopySelectedForm onClose={vi.fn()} />);
    const file = new File(["NST01279\r\nNST01280\r\n"], "names.txt", { type: "text/plain" });
    // jsdom does not implement Blob.text() in every supported version.
    Object.defineProperty(file, "text", { value: async () => "NST01279\r\nNST01280\r\n" });

    await user.upload(screen.getByLabelText("Open .txt"), file);

    expect(await screen.findByText("2 unique names")).toBeInTheDocument();
  });

  it("keeps the form open and shows a backend error", async () => {
    vi.mocked(startCopySelected).mockRejectedValue("cannot access source folder: missing");
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <NewCopySelectedForm
        onClose={onClose}
        initialValues={{ sourcePath: "D:\\Gone", namesText: "NST01279" }}
      />,
    );

    await waitFor(() => expect(submitButton()).toBeEnabled());
    await user.click(submitButton());

    expect(await screen.findByRole("alert")).toHaveTextContent("cannot access source folder: missing");
    expect(onClose).not.toHaveBeenCalled();
    expect(useAppStore.getState().activeView).toBe("copy-selected");
  });
});
