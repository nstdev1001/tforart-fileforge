import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { TaskCard } from "@/components/tasks/task-card";
import { formatEta, formatRelativeTimeLocalized } from "@/lib/i18n";
import { SettingsPage } from "@/pages/settings-page";
import { useAppStore } from "@/store/app-store";
import type { Task } from "@/types/task";

describe("i18n Vietnamese support", () => {
  beforeEach(() => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    useAppStore.setState({
      activeView: "settings",
      sidebarCollapsed: false,
      language: "en",
      theme: "dark",
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("switches between English and Vietnamese from Settings without a header language button", async () => {
    render(
      <>
        <Sidebar />
        <Topbar />
        <SettingsPage />
      </>,
    );

    expect(screen.queryByRole("button", { name: "Switch to Vietnamese" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Settings" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Tiếng Việt/i }));

    expect(useAppStore.getState().language).toBe("vi");
    expect(screen.getByRole("heading", { name: "Cài đặt" })).toBeInTheDocument();
    expect(screen.getByText("Nén & tải lên")).toBeInTheDocument();
    expect(screen.getByText("Ngôn ngữ")).toBeInTheDocument();
  });

  it("renders TaskCard labels and ETA in Vietnamese", () => {
    useAppStore.setState({ language: "vi" });
    const runningTask: Task = {
      id: "vi-task",
      name: "Project.zip",
      kind: "compress-upload",
      status: "running",
      stage: "compressing",
      sourcePath: "C:\\Projects\\Demo",
      progress: 10,
      bytesProcessed: 1024,
      bytesTotal: 10240,
      etaSeconds: 590,
      retryCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    render(<TaskCard task={runningTask} />);

    expect(screen.getByText("Đang nén")).toBeInTheDocument();
    expect(screen.getByText("Còn 10 phút")).toBeInTheDocument();
    expect(screen.getByText("Nén")).toBeInTheDocument();
    expect(screen.getByText("Tải lên")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tạm dừng" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dừng" })).toBeInTheDocument();
  });

  it("formats ETA and relative time in Vietnamese and English", () => {
    expect(formatEta(42, "vi")).toBe("Còn 42 giây");
    expect(formatEta(600, "vi")).toBe("Còn 10 phút");
    expect(formatEta(5_400, "vi")).toBe("Còn 1g 30p");
    expect(formatEta(42, "en")).toBe("ETA 42s");

    const nowIso = new Date().toISOString();
    expect(formatRelativeTimeLocalized(nowIso, "vi")).toBe("vừa xong");
    expect(formatRelativeTimeLocalized(nowIso, "en")).toBe("just now");
  });
});
