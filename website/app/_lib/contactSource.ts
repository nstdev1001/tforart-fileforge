/**
 * Tells contact.tforart.vn which page the visitor came from (?from=).
 * The links open with rel="noreferrer", so the browser sends no referrer.
 */
const CONTACT_ORIGIN = "https://contact.tforart.vn";

/**
 * Only the origin and path are sent: query strings and hashes may carry tokens,
 * and so may the path segments replaced here.
 */
const SECRET_PATHS: [RegExp, string][] = [];

export const getSourcePage = (pageHref: string) => {
  const { origin, pathname } = new URL(pageHref);
  const safePath = SECRET_PATHS.reduce(
    (path, [pattern, replacement]) => path.replace(pattern, replacement),
    pathname,
  );
  return `${origin}${safePath}`;
};

/** Adds `from` to a contact site URL; any other URL is returned unchanged. */
export const withContactSource = (url: string, pageHref: string) => {
  const target = new URL(url, pageHref);
  if (target.origin !== CONTACT_ORIGIN) return url;
  target.searchParams.set("from", getSourcePage(pageHref));
  return target.toString();
};

/**
 * Stamps every contact link with the current page right before it is used, so it
 * stays correct after client-side navigation. Returns a cleanup function.
 */
export const installContactSourceTracking = (
  root: Pick<Document, "addEventListener" | "removeEventListener"> = document,
  getPageHref: () => string = () => window.location.href,
) => {
  const events = ["click", "auxclick", "contextmenu"] as const;
  const stamp = (event: Event) => {
    const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
    if (!link) return;
    const next = withContactSource(link.href, getPageHref());
    if (next !== link.href) link.href = next;
  };

  events.forEach((type) => root.addEventListener(type, stamp, true));
  return () => events.forEach((type) => root.removeEventListener(type, stamp, true));
};
