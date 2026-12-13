import Link from "next/link";
import { CONTACT_LINKS } from "@/app/_lib/contact";
import { DOWNLOAD_URL, NAV_LINKS, REPO_URL } from "@/app/_lib/site";

const columns = [
  { title: "Sản phẩm", links: [...NAV_LINKS, { name: "Tải FileForge", href: DOWNLOAD_URL }] },
  {
    title: "Liên hệ",
    links: CONTACT_LINKS.map(({ label, url }) => ({ name: label, href: url })),
  },
  {
    title: "Thông tin",
    links: [
      { name: "Mã nguồn GitHub", href: REPO_URL },
      { name: "Tforart Production", href: "https://tforart.vn" },
      { name: "Chính sách bảo mật", href: "/privacy" },
      { name: "Điều khoản dịch vụ", href: "/terms" },
    ],
  },
];

export default function FooterHome() {
  return (
    <footer className="bg-forest px-4 pt-14 pb-8 text-sm text-white/70 sm:px-6">
      <div className="mx-auto max-w-[1240px]">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-lg font-semibold text-white">Tforart FileForge</p>
            <p className="mt-3 max-w-xs leading-relaxed">
              Nén, tải lên và giao file qua Google Drive trên Windows.
            </p>
          </div>
          {columns.map((column) => (
            <div key={column.title}>
              <p className="font-semibold text-white">{column.title}</p>
              <ul className="mt-2">
                {column.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="inline-block py-1.5 hover:text-white"
                      {...(link.href.startsWith("http")
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-10 border-t border-white/10 pt-6 text-[13px]">
          © 2026 Tforart FileForge. Made by Nguyen Son Tung.
        </p>
      </div>
    </footer>
  );
}
