export const SITE_URL = "https://fileforge.tforart.vn";
export const REPO_URL = "https://github.com/nstdev1001/tforart-fileforge";
export const RELEASES_URL = `${REPO_URL}/releases`;

/** Newest installer from GitHub; falls back to the release page if it cannot be read. */
export async function getLatestInstaller(): Promise<{ url: string; version?: string }> {
  try {
    const response = await fetch(
      "https://api.github.com/repos/nstdev1001/tforart-fileforge/releases/latest",
      { next: { revalidate: 3600 } },
    );
    if (response.ok) {
      const release: {
        tag_name: string;
        assets: { name: string; browser_download_url: string }[];
      } = await response.json();
      const installer = release.assets.find((asset) => asset.name.endsWith("-setup.exe"));
      if (installer) return { url: installer.browser_download_url, version: release.tag_name };
    }
  } catch {
    // Offline or rate limited: the release page still works.
  }
  return { url: `${RELEASES_URL}/latest` };
}
