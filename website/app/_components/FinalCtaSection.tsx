import { Download } from "lucide-react";
import Link from "next/link";
import { DOWNLOAD_URL, FEATURES_DOC_URL } from "@/app/_lib/site";

export default function FinalCtaSection() {
  return (
    <section id="download" className="bg-pine px-4 py-20 text-center text-white sm:px-6 md:py-24">
      <h2 className="mx-auto max-w-2xl text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
        Gửi bộ file tiếp theo bằng FileForge
      </h2>
      <p className="mx-auto mt-5 max-w-xl leading-relaxed text-white/80">
        Miễn phí, mã nguồn mở, chạy trên Windows 10 và Windows 11.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href={DOWNLOAD_URL}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 font-semibold text-forest hover:bg-mint"
        >
          <Download className="size-5" />
          Tải bản mới nhất
        </Link>
        <Link
          href={FEATURES_DOC_URL}
          className="inline-flex h-12 items-center justify-center rounded-xl border border-white/30 px-6 font-medium hover:bg-white/10"
        >
          Đọc tài liệu tính năng
        </Link>
      </div>
    </section>
  );
}
