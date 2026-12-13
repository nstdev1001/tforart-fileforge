import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "FileForge có đưa file của tôi qua máy chủ trung gian không?",
    a: "Không. File đi thẳng từ máy bạn lên Google Drive qua API chính thức của Google bằng HTTPS. Ứng dụng không có máy chủ riêng để nhận hay lưu file.",
  },
  {
    q: "Token đăng nhập Google được bảo vệ thế nào?",
    a: "Đăng nhập dùng OAuth 2.0 với PKCE. Token được lưu trong Windows Credential Manager, không ghi vào database SQLite và không đưa lên giao diện.",
  },
  {
    q: "Đang tải lên mà rớt mạng thì sao?",
    a: "Tác vụ chuyển sang trạng thái Waiting for network. Khi có mạng lại, FileForge tiếp tục phiên tải lên từ phần Google đã nhận. Riêng file do tính năng theo dõi thư mục tải lên sẽ được tải lại từ đầu để tránh trộn nội dung cũ và mới.",
  },
  {
    q: "Ai xem được link tôi tạo?",
    a: "Mặc định ô “Anyone with link can view” được bật, nên ai có link đều xem được. Bỏ chọn ô đó trước khi bấm nếu nội dung cần riêng tư. Theo dõi thư mục sẽ chia sẻ công khai thư mục đích khi hoàn tất.",
  },
  {
    q: "Cần gì để chạy?",
    a: "Windows 10 hoặc 11 bản 64-bit, WebView2 (thường đã có sẵn) và 7-Zip x64. Giao diện có tiếng Việt và tiếng Anh.",
  },
];

export default function FaqSection() {
  return (
    <section id="faq" className="bg-mist px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto grid max-w-[1240px] gap-10 lg:grid-cols-12">
        <h2 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl lg:col-span-4">
          Câu hỏi thường gặp
        </h2>
        <div className="divide-y divide-ink/10 rounded-2xl bg-white px-5 sm:px-8 lg:col-span-8">
          {faqs.map((faq, index) => (
            <details key={faq.q} open={index === 0} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold [&::-webkit-details-marker]:hidden">
                {faq.q}
                <ChevronDown className="size-5 shrink-0 text-pine group-open:rotate-180" />
              </summary>
              <p className="pb-6 text-[15px] leading-relaxed text-ink/70">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
