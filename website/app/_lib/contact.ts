/**
 * App id understood by the shared contact site (`?app=`), so the feedback form
 * at contact.tforart.vn opens with Tforart FileForge already selected.
 */
export const CONTACT_APP_ID = "fileforge";

/** Message kinds of the contact site (`?type=`). */
export type ContactKind = "contact" | "bug" | "feature";

export const getContactUrl = (kind: ContactKind) =>
  `https://contact.tforart.vn/?app=${CONTACT_APP_ID}&type=${kind}`;

/** General contact link (default kind), for inline mentions. */
export const CONTACT_URL = getContactUrl("contact");

/** One link per option of the contact form. */
export const CONTACT_LINKS = [
  { kind: "contact", label: "Liên hệ chung", url: getContactUrl("contact") },
  { kind: "bug", label: "Báo lỗi", url: getContactUrl("bug") },
  { kind: "feature", label: "Đề xuất tính năng", url: getContactUrl("feature") },
] as const satisfies readonly { kind: ContactKind; label: string; url: string }[];
