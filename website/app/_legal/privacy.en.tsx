import { CONTACT_URL } from "../_lib/contact";
import { Out, type LegalDocument } from "./LegalPage";

export const privacyEn: LegalDocument = {
  title: "Privacy Policy",
  intro: (
    <>
      Our commitment on data protection, encryption and content ownership for users of the{" "}
      <strong>Tforart FileForge</strong> desktop application.
    </>
  ),
  sections: [
    {
      title: "Introduction and local-first approach",
      body: (
        <>
          <p>
            Welcome to <strong>Tforart FileForge</strong>, part of the <strong>Tforart</strong> creative ecosystem. The
            app is <strong>local-first</strong>: compressing files, watching folders and uploading to the cloud all
            happen directly between your Windows computer and your own Google Drive account.
          </p>
          <p>
            We do not store, relay, copy or monitor the content of the media, video or image files you process with the
            app.
          </p>
        </>
      ),
    },
    {
      title: "Google OAuth 2.0 sign-in and token security",
      body: (
        <>
          <p>
            To upload files to Google Drive, FileForge uses the{" "}
            <strong>OAuth 2.0 Authorization Code flow with PKCE (Proof Key for Code Exchange)</strong>, following
            Google&apos;s strictest standard for desktop apps:
          </p>
          <ul>
            <li>
              <strong>Secure storage in the operating system:</strong> access and refresh tokens are stored encrypted in{" "}
              <strong>Windows Credential Manager</strong>. They are never stored as plaintext, never written to the
              SQLite database and never shown in the web view.
            </li>
            <li>
              <strong>Automatic, isolated token refresh:</strong> refreshing happens entirely in native Rust code, with a
              single-flight lock to avoid session conflicts.
            </li>
            <li>
              <strong>Disconnect at any time:</strong> press <em>Disconnect</em> in Settings to remove the tokens
              from your computer immediately. This does not revoke the access granted on Google&apos;s side. To revoke
              it completely, remove FileForge from{" "}
              <Out href="https://myaccount.google.com/connections">your Google Account&apos;s connected apps</Out>.
            </li>
          </ul>
        </>
      ),
    },
    {
      title: "Google API Services User Data Policy (Limited Use)",
      body: (
        <>
          <p>
            Tforart FileForge&apos;s use and transfer to any other app of information received from Google APIs will
            adhere to the{" "}
            <Out href="https://developers.google.com/terms/api-services-user-data-policy">
              Google API Services User Data Policy
            </Out>
            , including the <em>Limited Use</em> requirements:
          </p>
          <ul>
            <li>
              Google Drive access is used only to:
              <ul>
                <li>Show the name, email, profile picture and storage usage of the connected account.</li>
                <li>List and create folders so you can choose a destination.</li>
                <li>Upload the archive made from the folder you select.</li>
                <li>
                  Upload each original photo or video (not zipped) that appears in a folder you choose to watch, until
                  the watch session ends.
                </li>
                <li>Download the ZIP file whose link or ID you paste, then extract it to the folder you choose.</li>
                <li>Set link viewing permission and obtain share links, as described in the next section.</li>
              </ul>
            </li>
            <li>Your Google data is never transferred or sold to third parties, data brokers or advertisers.</li>
            <li>Your data is never used to develop, train or fine-tune generalised AI/ML models.</li>
          </ul>
        </>
      ),
    },
    {
      title: "Public sharing through Google Drive links",
      body: (
        <>
          <p>
            FileForge can let <strong>anyone with the link view</strong> content on your Drive. People who have the
            link can view and download it without signing in or asking you.
          </p>
          <ul>
            <li>
              <strong>Compress and upload:</strong> the archive is shared publicly by link when this option is on. It is{" "}
              <strong>on by default</strong>, and you can turn it off before starting.
            </li>
            <li>
              <strong>Folder watching:</strong> when a watch session ends, the <strong>entire destination folder</strong>{" "}
              on Drive is shared publicly by link, including files that were already in it. There is currently no option
              to turn this off, so choose a folder meant for sharing.
            </li>
          </ul>
          <p>
            You can remove this access at any time in Google Drive&apos;s sharing settings. Disconnecting or uninstalling
            FileForge does not change permissions that were already set.
          </p>
        </>
      ),
    },
    {
      title: "Local data (SQLite and logs)",
      body: (
        <>
          <p>
            FileForge keeps a local SQLite database in the operating system&apos;s app data folder (
            <code className="break-words">AppData/Roaming/com.tforart.fileforge/fileforge.db</code>). It only holds:
          </p>
          <ul>
            <li>The list and status of tasks (Queued, Running, Paused, Completed, Failed).</li>
            <li>Paths of source folders on your computer, used for compressing and folder watching.</li>
            <li>Settings such as concurrency, the 7z.exe path and the light or dark theme.</li>
            <li>Local operation logs, so you can review history and troubleshoot.</li>
          </ul>
          <p>
            All of this data is yours. Uninstalling the app deletes it only if you tick the option to delete application
            data in the uninstaller. Otherwise, you can delete the <code>com.tforart.fileforge</code> folder yourself.
            Uninstalling does not remove your Google tokens, so disconnect before you uninstall.
          </p>
        </>
      ),
    },
    {
      title: "Contact and privacy support",
      body: (
        <>
          <p>If you have questions, feedback or requests about this privacy policy, please contact us:</p>
          <p>
            <strong>Developer:</strong> Tforart Production and the Tforart creative team
            <br />
            <strong>Technical representative:</strong> Nguyễn Sơn Tùng
            <br />
            <strong>Contact:</strong> <Out href={CONTACT_URL}>contact.tforart.vn</Out>
            <br />
            <strong>Ecosystem:</strong> <Out href="https://tforart.vn">https://tforart.vn</Out> (Tforart Production)
          </p>
        </>
      ),
    },
  ],
};
