import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Sidebar } from "@/components/layout/sidebar";
import { useAppStore } from "@/store/app-store";

type MediaChangeListener = (event: MediaQueryListEvent) => void;

function mockCompactMedia(initialMatches: boolean) {
  let matches = initialMatches;
  const listeners = new Set<MediaChangeListener>();

  const mediaQueryList = {
    get matches() {
      return matches;
    },
    media: "(max-width: 1023px)",
    onchange: null,
    addEventListener: vi.fn((type: string, listener: EventListenerOrEventListenerObject) => {
      if (type === "change" && typeof listener === "function") {
        listeners.add(listener as MediaChangeListener);
      }
    }),
    removeEventListener: vi.fn((type: string, listener: EventListenerOrEventListenerObject) => {
      if (type === "change" && typeof listener === "function") {
        listeners.delete(listener as MediaChangeListener);
      }
    }),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList;

  vi.spyOn(window, "matchMedia").mockReturnValue(mediaQueryList);

  return {
    setMatches(next: boolean) {
      matches = next;
      const event = { matches: next, media: "(max-width: 1023px)" } as MediaQueryListEvent;
      for (const listener of listeners) {
        listener(event);
      }
    },
  };
}

describe("Sidebar", () => {
  beforeEach(() => {
    useAppStore.setState({ activeView: "dashboard", sidebarCollapsed: false, language: "en" });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("auto-expands on wide windows, auto-collapses on narrow windows, and toggles smoothly with opacity", async () => {
    const media = mockCompactMedia(false);
    render(<Sidebar />);

    const dashboardLabel = screen.getByText("Dashboard");
    expect(screen.queryByText("Collapse")).not.toBeInTheDocument();
    expect(dashboardLabel).toHaveClass("whitespace-nowrap", "opacity-100");
    expect(screen.getByText("Settings")).toHaveClass("whitespace-nowrap", "opacity-100");

    // Clicking the logo collapses the sidebar by fading labels out without unmounting or wrapping.
    await userEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(dashboardLabel).toHaveClass("whitespace-nowrap", "opacity-0");
    expect(dashboardLabel).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toHaveAttribute("aria-expanded", "false");

    // Clicking the logo again expands the sidebar.
    await userEvent.click(screen.getByRole("button", { name: "Expand sidebar" }));
    expect(dashboardLabel).toHaveClass("whitespace-nowrap", "opacity-100");
    expect(dashboardLabel).toHaveAttribute("aria-hidden", "false");
    expect(screen.getByRole("button", { name: "Collapse sidebar" })).toHaveAttribute("aria-expanded", "true");

    // Narrowing the window auto-collapses the sidebar.
    act(() => media.setMatches(true));
    expect(dashboardLabel).toHaveClass("opacity-0");

    // Widening the window auto-expands the sidebar.
    act(() => media.setMatches(false));
    expect(dashboardLabel).toHaveClass("opacity-100");
  });

  it("starts collapsed when the window opens narrow", () => {
    mockCompactMedia(true);
    render(<Sidebar />);

    expect(screen.getByText("Dashboard")).toHaveClass("whitespace-nowrap", "opacity-0");
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toHaveAttribute("aria-expanded", "false");
  });
});
