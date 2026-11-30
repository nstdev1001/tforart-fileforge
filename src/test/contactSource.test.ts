import { describe, expect, it } from "vitest";
import { getSourcePage, installContactSourceTracking, withContactSource } from "../../website/app/_lib/contactSource";

describe("contact source page", () => {
  const page = "https://fileforge.tforart.vn/privacy";

  it("sends only the origin and path of the current page", () => {
    expect(getSourcePage(page + "?token=abc#section")).toBe(page);
  });

  it("adds from to contact links and keeps app and type", () => {
    const url = new URL(withContactSource("https://contact.tforart.vn/?app=fileforge&type=bug", page));
    expect(url.searchParams.get("from")).toBe(page);
    expect(url.searchParams.get("app")).toBe("fileforge");
    expect(url.searchParams.get("type")).toBe("bug");
  });

  it("leaves other links unchanged", () => {
    expect(withContactSource("https://tforart.vn", page)).toBe("https://tforart.vn");
  });

  it("stamps a clicked link with the page being viewed, then cleans up", () => {
    const listeners = new Map<string, (event: Event) => void>();
    const root = {
      addEventListener: (type: string, listener: (event: Event) => void) => {
        listeners.set(type, listener);
      },
      removeEventListener: (type: string) => {
        listeners.delete(type);
      },
    } as unknown as Document;
    const link = { href: "https://contact.tforart.vn/?app=fileforge" };
    const click = { target: { closest: () => link } } as unknown as Event;
    let current = page;
    const cleanup = installContactSourceTracking(root, () => current);

    listeners.get("click")!(click);
    expect(new URL(link.href).searchParams.get("from")).toBe(page);

    current = "https://fileforge.tforart.vn/terms";
    listeners.get("click")!(click);
    expect(new URL(link.href).searchParams.getAll("from")).toEqual(["https://fileforge.tforart.vn/terms"]);

    cleanup();
    expect(listeners.size).toBe(0);
  });
});
