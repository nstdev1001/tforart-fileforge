import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TaskCard } from "@/components/tasks/task-card";
import { deleteTask, listTaskLogs, openFolder, retryTask, stopTask } from "@/lib/tauri";
import { folderWatcherToTask } from "@/lib/task-utils";
import { useAppStore } from "@/store/app-store";
import { TASK_STATUSES, taskStatusLabel, type FolderWatcher, type Task, type TaskStatus } from "@/types/task";

vi.mock("@/lib/tauri", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/tauri")>()),
  listTaskLogs: vi.fn(),
  openFolder: vi.fn(),
  pauseTask: vi.fn(),
  resumeTask: vi.fn(),
  stopTask: vi.fn(),
  retryTask: vi.fn(),
  deleteTask: vi.fn(),
}));

function createTask(status: TaskStatus): Task {
  return {
    id: status,
    name: `${taskStatusLabel[status]} example`,
    kind: "compress-upload",
    status,
    stage: status === "completed"
      ? "completed"
      : status === "failed"
        ? "failed"
        : status === "stopped"
          ? "stopped"
          : "queued",
    sourcePath: "C:\\Projects\\example",
    progress: status === "completed" ? 100 : 42,
    bytesProcessed: 42 * 1024,
    bytesTotal: 100 * 1024,
    retryCount: status === "failed" ? 2 : 0,
    errorMessage: status === "failed" ? "Network interrupted" : undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

describe("TaskCard", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useAppStore.setState({ tasks: [], removedTaskIds: [] });
  });

  it.each(TASK_STATUSES)("renders the %s visual state", (status) => {
    render(<TaskCard task={createTask(status)} />);

    expect(screen.getByText(`${taskStatusLabel[status]} example`)).toBeInTheDocument();
    if (status === "running") {
      expect(screen.getByText("Estimating...")).toBeInTheDocument();
      expect(screen.queryByText("Running")).not.toBeInTheDocument();
    } else {
      expect(screen.getByText(taskStatusLabel[status])).toBeInTheDocument();
    }
    expect(screen.getByRole("progressbar", { name: "Compression progress" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Upload progress" })).toBeInTheDocument();
  });

  it("shows estimated remaining time in place of the Running label", () => {
    const task = createTask("running");
    task.etaSeconds = 590;
    const { rerender } = render(<TaskCard task={task} />);

    expect(screen.getByText("ETA 10m")).toBeInTheDocument();
    expect(screen.queryByText("Running")).not.toBeInTheDocument();

    rerender(<TaskCard task={{ ...task, etaSeconds: 42 }} />);
    expect(screen.getByText("ETA 42s")).toBeInTheDocument();

    rerender(<TaskCard task={{ ...task, etaSeconds: 5_400 }} />);
    expect(screen.getByText("ETA 1h 30m")).toBeInTheDocument();
  });

  it("splits compress-upload progress into separate compression and upload bars", () => {
    const task = createTask("running");
    task.stage = "compressing";
    task.progress = 14;
    const { rerender } = render(<TaskCard task={task} />);

    expect(screen.getByRole("progressbar", { name: "Compression progress" })).toHaveAttribute("aria-valuenow", "40");
    expect(screen.getByRole("progressbar", { name: "Upload progress" })).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByText("· Waiting")).toBeInTheDocument();

    rerender(<TaskCard task={{ ...task, stage: "uploading", progress: 65 }} />);
    expect(screen.getByRole("progressbar", { name: "Compression progress" })).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByRole("progressbar", { name: "Upload progress" })).toHaveAttribute("aria-valuenow", "50");
  });

  it("does not show the source folder path in the card subtitle", () => {
    const task = createTask("completed");
    task.sourcePath = "\\\\?\\D:\\CV";

    render(<TaskCard task={task} />);

    expect(screen.queryByText(/D:\\CV/)).not.toBeInTheDocument();
    expect(screen.getByText("Complete")).toHaveAttribute("title", "D:\\CV");
  });

  it("keeps a single progress bar for download tasks", () => {
    const task = createTask("running");
    task.kind = "download-extract";

    render(<TaskCard task={task} />);

    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "42");
  });

  it("explains that a network-waiting task will resume automatically", () => {
    render(<TaskCard task={createTask("waiting_for_network")} />);

    expect(screen.getByText("Waiting for network")).toBeInTheDocument();
    expect(screen.getByText(
      "Resumes automatically when the connection returns",
    )).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Retry" })).not.toBeInTheDocument();
  });

  it("retries a failed regular task and stores the returned task", async () => {
    const failedTask = createTask("failed");
    const queuedTask: Task = {
      ...failedTask,
      status: "queued",
      stage: "queued",
      errorMessage: undefined,
      updatedAt: new Date(Date.now() + 1_000).toISOString(),
    };
    vi.mocked(retryTask).mockResolvedValue(queuedTask);
    useAppStore.setState({ tasks: [failedTask] });

    render(<TaskCard task={failedTask} />);
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(retryTask).toHaveBeenCalledWith(failedTask.id);
    await waitFor(() => {
      expect(useAppStore.getState().tasks).toContainEqual(queuedTask);
    });
  });

  it("does not offer task retry for a failed watcher aggregate", () => {
    const watcherTask = createTask("failed");
    watcherTask.kind = "watcher";

    render(<TaskCard task={watcherTask} />);

    expect(screen.queryByRole("button", { name: "Retry" })).not.toBeInTheDocument();
  });

  it("constrains long task content to the available card width", () => {
    const task = createTask("completed");
    task.sourcePath = `https://drive.google.com/file/d/${"a".repeat(180)}/view`;
    const { container } = render(<TaskCard task={task} />);

    expect(container.firstElementChild).toHaveClass(
      "w-full",
      "min-w-0",
      "max-w-full",
      "overflow-hidden",
    );
    expect(screen.getByTitle(task.sourcePath)).toHaveClass("truncate");
  });

  it("offers a visible copy link button and a menu action for completed uploads", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    const task = createTask("completed");
    task.driveWebViewLink = "https://drive.google.com/file/d/uploaded-file/view";

    render(<TaskCard task={task} />);

    await userEvent.click(screen.getByRole("button", { name: "Copy link" }));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole("button", { name: "Copied" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: `More options for ${task.name}` }));
    expect(screen.getByRole("menu", { name: `Task actions for ${task.name}` })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("menuitem", { name: "Copy link" }));

    expect(writeText).toHaveBeenCalledTimes(2);
    expect(writeText).toHaveBeenCalledWith(task.driveWebViewLink);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("opens the extraction destination from a download task menu", async () => {
    vi.mocked(openFolder).mockResolvedValue(undefined);
    const task = createTask("completed");
    task.kind = "download-extract";
    task.destinationPath = "C:\\Projects\\example\\extracted";

    render(<TaskCard task={task} />);

    await userEvent.click(screen.getByRole("button", { name: `More options for ${task.name}` }));
    expect(screen.queryByRole("menuitem", { name: "Copy link" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("menuitem", { name: "Open folder" }));

    expect(openFolder).toHaveBeenCalledWith(task.destinationPath);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("shows a missing folder modal instead of an inline task error", async () => {
    const nativeError = {
      code: "folder_not_found",
      message: "cannot access '\\\\?\\C:\\Missing\\Extracted': The system cannot find the file specified. (os error 2)",
    };
    const destinationPath = "C:\\Missing\\Extracted";
    vi.mocked(openFolder).mockRejectedValue(nativeError);
    const task = createTask("completed");
    task.kind = "download-extract";
    task.destinationPath = destinationPath;

    render(<TaskCard task={task} />);

    const menuButton = screen.getByRole("button", { name: `More options for ${task.name}` });
    await userEvent.click(menuButton);
    await userEvent.click(screen.getByRole("menuitem", { name: "Open folder" }));

    const dialog = await screen.findByRole("alertdialog", { name: "Folder not found" });
    expect(dialog).toHaveTextContent("We couldn't find this folder. It may have been moved or deleted.");
    expect(dialog).toHaveTextContent(destinationPath);
    expect(screen.queryByText(nativeError.message)).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(menuButton).toHaveFocus();
  });

  it("does not mislabel other folder-opening failures as a missing folder", async () => {
    vi.mocked(openFolder).mockRejectedValue({
      code: "open_failed",
      message: "Windows denied access to the folder",
    });
    const task = createTask("completed");
    task.kind = "download-extract";
    task.destinationPath = "C:\\Restricted\\Extracted";

    render(<TaskCard task={task} />);

    await userEvent.click(screen.getByRole("button", { name: `More options for ${task.name}` }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Open folder" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Windows denied access to the folder");
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it.each(["compress-upload", "download-extract"] as const)(
    "deletes a %s task from its menu",
    async (kind) => {
      const task = createTask("completed");
      task.id = `delete-${kind}`;
      task.kind = kind;
      if (kind === "download-extract") task.destinationPath = "C:\\Projects\\example";
      useAppStore.setState({ tasks: [task], removedTaskIds: [] });
      vi.mocked(deleteTask).mockResolvedValue(undefined);

      render(<TaskCard task={task} />);
      await userEvent.click(screen.getByRole("button", { name: `More options for ${task.name}` }));
      await userEvent.click(screen.getByRole("menuitem", { name: "Delete task" }));

      expect(deleteTask).toHaveBeenCalledWith(task.id);
      await waitFor(() => expect(useAppStore.getState().tasks).toEqual([]));
      expect(useAppStore.getState().removedTaskIds).toContain(task.id);
    },
  );

  it("keeps a task visible and shows the error when backend deletion fails", async () => {
    const task = createTask("failed");
    task.id = "delete-fails";
    useAppStore.setState({ tasks: [task], removedTaskIds: [] });
    vi.mocked(deleteTask).mockRejectedValue(new Error("task is still active"));

    render(<TaskCard task={task} />);
    await userEvent.click(screen.getByRole("button", { name: `More options for ${task.name}` }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Delete task" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("task is still active");
    expect(useAppStore.getState().tasks).toEqual([task]);
  });

  it("allows stopping a running task and stores the stopped task", async () => {
    const runningTask = createTask("running");
    runningTask.stage = "compressing";
    const stoppedTask: Task = {
      ...runningTask,
      status: "stopped",
      updatedAt: new Date(Date.now() + 1_000).toISOString(),
    };
    vi.mocked(stopTask).mockResolvedValue(stoppedTask);
    useAppStore.setState({ tasks: [runningTask] });

    render(<TaskCard task={runningTask} />);
    await userEvent.click(screen.getByRole("button", { name: "Stop" }));

    expect(stopTask).toHaveBeenCalledWith(runningTask.id);
    await waitFor(() => {
      expect(useAppStore.getState().tasks).toContainEqual(stoppedTask);
    });
  });

  it("allows retrying a stopped regular task", async () => {
    const stoppedTask = createTask("stopped");
    const queuedTask: Task = {
      ...stoppedTask,
      status: "queued",
      stage: "queued",
      updatedAt: new Date(Date.now() + 1_000).toISOString(),
    };
    vi.mocked(retryTask).mockResolvedValue(queuedTask);
    useAppStore.setState({ tasks: [stoppedTask] });

    render(<TaskCard task={stoppedTask} />);
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(retryTask).toHaveBeenCalledWith(stoppedTask.id);
    await waitFor(() => {
      expect(useAppStore.getState().tasks).toContainEqual(queuedTask);
    });
  });

  it("allows deleting a running task from its menu", async () => {
    const task = createTask("running");
    task.stage = "compressing";
    useAppStore.setState({ tasks: [task], removedTaskIds: [] });
    vi.mocked(deleteTask).mockResolvedValue(undefined);

    render(<TaskCard task={task} />);
    await userEvent.click(screen.getByRole("button", { name: `More options for ${task.name}` }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Delete task" }));

    // An active task asks for confirmation before it is cancelled.
    expect(deleteTask).not.toHaveBeenCalled();
    const confirmItem = screen.getByRole("menuitem", { name: "Stop & delete task" });
    expect(confirmItem).toBeEnabled();

    await userEvent.click(confirmItem);

    expect(deleteTask).toHaveBeenCalledWith(task.id);
    await waitFor(() => expect(useAppStore.getState().tasks).toEqual([]));
    expect(useAppStore.getState().removedTaskIds).toContain(task.id);
  });

  describe("copy-selected tasks", () => {
    function createCopyTask(status: TaskStatus, missing: number): Task {
      return {
        ...createTask(status),
        kind: "copy-selected",
        destinationPath: "D:\\Shoot\\Selected",
        filesDetected: 40,
        filesUploaded: 12,
        filesFailed: missing,
      };
    }

    it("shows photo progress and the copying stage while running", () => {
      const task = createCopyTask("running", 0);
      task.stage = "copying";
      render(<TaskCard task={task} />);

      expect(screen.getByText("12/40 photos")).toBeInTheDocument();
      expect(screen.getByText("Copying")).toBeInTheDocument();
      expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "42");
      expect(screen.queryByText(/missing/)).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Copy missing names" })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Open folder" })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Stop" })).toBeInTheDocument();
    });

    it("uses Vietnamese labels", () => {
      useAppStore.setState({ language: "vi" });
      const task = createCopyTask("running", 3);
      task.stage = "scanning";
      render(<TaskCard task={task} />);
      useAppStore.setState({ language: "en" });

      expect(screen.getByText("12/40 ảnh")).toBeInTheDocument();
      expect(screen.getByText("Thiếu 3 tên")).toBeInTheDocument();
      expect(screen.getByText("Đang quét")).toBeInTheDocument();
    });

    it("opens the destination and copies the missing names after completion", async () => {
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
      vi.mocked(openFolder).mockResolvedValue(undefined);
      vi.mocked(listTaskLogs).mockResolvedValue([{
        id: 1,
        level: "warn",
        event: "copy.missing_names",
        message: "2 of 40 names have no matching file: A, B",
        contextJson: '{"names":["A","B"]}',
        createdAt: new Date().toISOString(),
      }]);
      const task = createCopyTask("completed", 2);
      render(<TaskCard task={task} />);

      expect(screen.getByText("2 missing")).toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: "Copy missing names" }));
      expect(listTaskLogs).toHaveBeenCalledWith(task.id);
      expect(writeText).toHaveBeenCalledWith("A\nB");
      expect(await screen.findByRole("button", { name: "Copied" })).toBeInTheDocument();

      await userEvent.click(screen.getByRole("button", { name: "Open folder" }));
      expect(openFolder).toHaveBeenCalledWith(task.destinationPath);
    });

    it("says so when the missing names can no longer be read", async () => {
      vi.mocked(listTaskLogs).mockResolvedValue([]);
      render(<TaskCard task={createCopyTask("failed", 2)} />);

      await userEvent.click(screen.getByRole("button", { name: "Copy missing names" }));
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "The list of missing names is no longer available.",
      );
    });
  });

  it("renders watcher counts and copies its folder link while running", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    const watcher: FolderWatcher = {
      id: "watcher-one",
      name: "Render output",
      localPath: "C:\\Projects\\renders",
      driveFolderId: "drive-folder",
      driveFolderName: "Client delivery",
      enabled: true,
      status: "watching",
      settlingDelayMs: 3_000,
      includeExtensions: ["jpg"],
      excludePatterns: [],
      autoStopSeconds: 30,
      driveWebViewLink: "https://drive.google.com/drive/folders/drive-folder",
      filesDetected: 8,
      filesUploading: 2,
      filesUploaded: 5,
      filesFailed: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    render(<TaskCard task={folderWatcherToTask(watcher)} />);

    expect(screen.getByRole("heading", { name: "Render output" })).toBeInTheDocument();
    expect(screen.queryByText("Auto-upload Render output")).not.toBeInTheDocument();
    expect(screen.getByText("8 Detected")).toBeInTheDocument();
    expect(screen.getByText("5 Uploaded")).toBeInTheDocument();
    expect(screen.getByText("renders")).toHaveAttribute("title", watcher.localPath);
    expect(screen.getByText("Client delivery")).toHaveAttribute(
      "title",
      watcher.driveFolderName,
    );
    expect(screen.queryByText(watcher.driveFolderId!)).not.toBeInTheDocument();
    expect(screen.queryByText(watcher.driveWebViewLink!)).not.toBeInTheDocument();
    expect(screen.queryByText("2 Uploading")).not.toBeInTheDocument();
    expect(screen.getByText("63%")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "62.5");
    expect(screen.queryByText("0 B / 0 B")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Pause" })).not.toBeInTheDocument();

    expect(screen.queryByRole("button", { name: "Copy folder link" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: `More options for ${watcher.name}` }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Copy folder link" }));
    expect(writeText).toHaveBeenCalledWith(watcher.driveWebViewLink);
  });

  it("does not render a legacy Drive folder ID when its name is unavailable", () => {
    const watcher: FolderWatcher = {
      id: "legacy-watcher",
      name: "Legacy watcher",
      localPath: "C:\\Projects\\legacy",
      driveFolderId: "0a7HHOsbWYMG-UGO7beVstXc",
      enabled: false,
      status: "stopped",
      settlingDelayMs: 3_000,
      includeExtensions: ["jpg"],
      excludePatterns: [],
      autoStopSeconds: 30,
      driveWebViewLink: "https://drive.google.com/drive/folders/0a7HHOsbWYMG-UGO7beVstXc",
      filesDetected: 1,
      filesUploading: 0,
      filesUploaded: 1,
      filesFailed: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    render(<TaskCard task={folderWatcherToTask(watcher)} />);

    expect(screen.getByText("Unknown folder")).toBeInTheDocument();
    expect(screen.queryByText(watcher.driveFolderId!)).not.toBeInTheDocument();
    expect(screen.queryByText(watcher.driveWebViewLink!)).not.toBeInTheDocument();
  });

  it("renders an empty stopped watcher without completed status or progress", () => {
    const watcher: FolderWatcher = {
      id: "empty-watcher",
      name: "Empty output",
      localPath: "C:\\Projects\\empty-output",
      driveFolderId: "drive-folder",
      enabled: false,
      status: "stopped",
      settlingDelayMs: 3_000,
      includeExtensions: ["jpg"],
      excludePatterns: [],
      autoStopSeconds: 30,
      filesDetected: 0,
      filesUploading: 0,
      filesUploaded: 0,
      filesFailed: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    render(<TaskCard task={folderWatcherToTask(watcher)} />);

    expect(screen.getByText("Stopped")).toBeInTheDocument();
    expect(screen.queryByText("Completed")).not.toBeInTheDocument();
    expect(screen.getByText("0%")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });
});
