import { Download } from "lucide-react";
import Link from "next/link";
import { DOWNLOAD_URL, REPO_URL } from "@/app/_lib/site";
import AppShot from "./AppShot";

export default function HeroSection() {
  return (
    <section>
      <div className="bg-forest px-4 pt-14 text-white sm:px-6 md:pt-20">
        <div className="mx-auto max-w-[1240px] text-center">
          <h1 className="mx-auto max-w-4xl text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl md:text-[52px]">
            Nén thư mục, đưa lên Google Drive và lấy link trong một lần bấm
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-pretty text-white/75 sm:text-[17px]">
            Tforart FileForge là ứng dụng mã nguồn mở cho Windows, dành cho studio ảnh, editor và
            người làm media phải gửi file nặng mỗi ngày.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={DOWNLOAD_URL}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-mint px-6 font-semibold text-forest hover:bg-white"
            >
              <Download className="size-5" />
              Tải cho Windows (.exe)
            </Link>
            <Link
              href={REPO_URL}
              className="inline-flex h-12 items-center justify-center rounded-xl border border-white/25 px-6 font-medium hover:bg-white/10"
            >
              Xem mã nguồn trên GitHub
            </Link>
          </div>
        </div>
      </div>
      {/* The window straddles the hero and the page below it */}
      <div className="bg-[linear-gradient(to_bottom,var(--color-forest)_55%,white_55%)] px-4 pt-12 sm:px-6">
        <div className="mx-auto max-w-[1040px]">
          <AppShot
            name="upload-progress"
            alt="Màn hình Compress & upload đang nén và tải một thư mục lên Google Drive"
            priority
          />
        </div>
      </div>
    </section>
  );
}
