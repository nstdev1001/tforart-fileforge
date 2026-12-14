import Link from "next/link";
import { CONTACT_URL } from "../_lib/contact";
import { REPO_URL } from "../_lib/site";
import { Out, type LegalDocument } from "./LegalPage";

export const termsEn: LegalDocument = {
  title: "Terms of Service",
  intro: (
    <>
      The rights, obligations and legal responsibilities that apply when you download and use{" "}
      <strong>Tforart FileForge</strong>.
    </>
  ),
  sections: [
    {
      title: "Acceptance of these terms",
      body: (
        <>
          <p>
            By downloading, installing or running <strong>Tforart FileForge</strong> (the &quot;App&quot;), you confirm
            that you have read, understood and agree to these terms and to our{" "}
            <Link href="/en/privacy">Privacy Policy</Link>.
          </p>
          <p>If you do not agree with any of these terms, please stop using the App and remove it from your device.</p>
        </>
      ),
    },
    {
      title: "Intellectual property and licence",
      body: (
        <>
          <p>
            The <strong>Tforart</strong> and <strong>Tforart FileForge</strong> brands and marks, the interface design,
            the logo and all parts of the application source code are lawfully owned by <strong>Nguyễn Sơn Tùng</strong>{" "}
            and <strong>Tforart Production</strong>.
          </p>
          <ul>
            <li>
              You may use the App free of charge for personal, commercial, studio or business purposes in your file
              compression and upload workflow.
            </li>
            <li>
              Your media, video and image files remain entirely yours. Tforart claims no ownership or copyright over user
              data.
            </li>
            <li>
              The application source code is released under the <Out href={`${REPO_URL}/blob/main/LICENSE`}>MIT License</Out>.
              The Tforart and Tforart FileForge names and logos are not covered by that licence.
            </li>
          </ul>
        </>
      ),
    },
    {
      title: "Third-party terms (Google Drive)",
      body: (
        <>
          <p>When you use FileForge to upload to Google Drive, you agree to:</p>
          <ul>
            <li>
              Comply with the <Out href="https://policies.google.com/terms">Google Terms of Service</Out> and the Google
              Drive acceptable use policy.
            </li>
            <li>
              Not use FileForge to distribute malware, viruses, spyware, or material that infringes copyright or breaks
              applicable law.
            </li>
          </ul>
        </>
      ),
    },
    {
      title: "Limitation of liability and warranty",
      body: (
        <>
          <p>
            The App is provided <strong>&quot;AS IS&quot;</strong> and <strong>&quot;AS AVAILABLE&quot;</strong>.
          </p>
          <p>
            <strong>Disk space and network:</strong> although FileForge checks free space before compressing and retries
            automatically (exponential backoff) on an unstable network, you need to make sure there is enough disk space
            and a stable internet connection for very large files (tens of GB). We are not liable for losses caused by
            your own hardware, your network provider or outages of Google services.
          </p>
        </>
      ),
    },
    {
      title: "Contact",
      body: (
        <>
          <p>For questions or legal support requests about these terms, contact:</p>
          <p>
            <strong>Tforart support:</strong> <Out href={CONTACT_URL}>contact.tforart.vn</Out>
            <br />
            <strong>Ecosystem home page:</strong> <Out href="https://tforart.vn">https://tforart.vn</Out>
          </p>
        </>
      ),
    },
  ],
};
