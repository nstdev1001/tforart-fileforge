import { describe, expect, it } from "vitest";
import { CONTACT_LINKS, CONTACT_URL, getContactUrl } from "../../website/app/_lib/contact";

describe("contact links", () => {
  it("points to the shared Tforart contact site", () => {
    const url = new URL(CONTACT_URL);
    expect(url.origin).toBe("https://contact.tforart.vn");
    expect(url.pathname).toBe("/");
  });

  it("pre-selects the app on the contact form", () => {
    expect(new URL(CONTACT_URL).searchParams.get("app")).toBe("fileforge");
  });

  it("builds a link for each of the three kinds", () => {
    for (const kind of ["contact", "bug", "feature"] as const) {
      const url = new URL(getContactUrl(kind));
      expect(url.searchParams.get("app")).toBe("fileforge");
      expect(url.searchParams.get("type")).toBe(kind);
    }
  });

  it("exposes the three options in form order", () => {
    expect(CONTACT_LINKS.map((link) => link.kind)).toEqual(["contact", "bug", "feature"]);
    expect(CONTACT_LINKS.map((link) => link.label)).toEqual([
      "Liên hệ chung",
      "Báo lỗi",
      "Đề xuất tính năng",
    ]);
    expect(new Set(CONTACT_LINKS.map((link) => link.url)).size).toBe(3);
  });
});
