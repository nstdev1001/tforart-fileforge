import { describe, expect, it } from "vitest";

import { CONTACT_URL } from "../../website/app/_lib/contact";

describe("website CONTACT_URL", () => {
  it("points to the shared Tforart contact site", () => {
    const url = new URL(CONTACT_URL);
    expect(url.origin).toBe("https://contact.tforart.vn");
    expect(url.pathname).toBe("/");
  });

  it("pre-selects FileForge on the contact form", () => {
    expect(new URL(CONTACT_URL).searchParams.get("app")).toBe("fileforge");
  });
});
