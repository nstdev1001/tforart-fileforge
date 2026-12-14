import { featuresVi } from "./features.vi";

export const vi = {
  meta: {
    home: {
      title: "Tforart FileForge — Nén và gửi file qua Google Drive trên Windows",
      description:
        "Ứng dụng Windows mã nguồn mở: nén thư mục, tải lên Google Drive và lấy link chia sẻ. Đứt mạng thì tự chạy tiếp.",
    },
    features: {
      title: "Tính năng — Tforart FileForge",
      description: "Nén và tải lên, tải về và giải nén, lọc ảnh khách chọn, tự tải file mới.",
    },
    faq: {
      title: "Câu hỏi thường gặp — Tforart FileForge",
      description: "Giải đáp về bảo mật, link chia sẻ, mất mạng và yêu cầu cài đặt.",
    },
    download: {
      title: "Tải xuống — Tforart FileForge",
      description: "Tải bộ cài Tforart FileForge cho Windows 10 và 11.",
    },
    privacy: {
      title: "Chính sách quyền riêng tư — Tforart FileForge",
      description: "Cách FileForge xử lý dữ liệu và token Google của bạn.",
    },
    terms: {
      title: "Điều khoản dịch vụ — Tforart FileForge",
      description: "Điều khoản khi tải về và sử dụng Tforart FileForge.",
    },
  },
  nav: {
    home: "Trang chủ",
    features: "Tính năng",
    faq: "Hỏi đáp",
    download: "Tải xuống",
    openMenu: "Mở menu",
    closeMenu: "Đóng menu",
    language: "Ngôn ngữ",
  },
  footer: {
    tagline: "Ứng dụng nén và giao file qua Google Drive dành cho Windows.",
    privacy: "Chính sách bảo mật",
    terms: "Điều khoản dịch vụ",
    source: "Mã nguồn",
    contact: { contact: "Liên hệ", bug: "Báo lỗi", feature: "Góp ý tính năng" },
  },
  home: {
    videoLabel: "Video giới thiệu FileForge",
    title: "Tự động bàn giao file lớn",
    subtitle:
      "FileForge nén thư mục, tải lên Google Drive và tạo liên kết chia sẻ. Miễn phí, mã nguồn mở.",
    download: "Tải cho Windows",
    more: "Xem tính năng",
    jobsTitle: "Bốn tính năng chính",
    demo: {
      alt: "Minh họa một tác vụ: nén thư mục, tải lên Google Drive rồi tạo liên kết chia sẻ",
      compress: "Nén",
      upload: "Tải lên",
      compressing: "Đang nén",
      uploading: "Đang tải lên",
      done: "Hoàn tất",
      copyLink: "Sao chép link",
    },
    highlights: [
      ["Quy trình một bước", "Nén, tải lên và tạo liên kết trong một thao tác."],
      ["Tự động tiếp tục", "Khi có mạng trở lại, tác vụ chạy tiếp từ phần đã tải."],
      ["Dữ liệu riêng tư", "File được tải thẳng từ máy tính lên Google Drive, không qua máy chủ trung gian."],
    ],
  },
  features: featuresVi,
  faq: {
    title: "Câu hỏi thường gặp",
    contactPrompt: "Chưa thấy câu trả lời?",
    items: [
      ["FileForge có giữ file của tôi không?", "Không. File đi thẳng từ máy bạn lên Google Drive của bạn. App không có máy chủ riêng."],
      ["Đăng nhập Google có an toàn không?", "Bạn đăng nhập trên trình duyệt như bình thường. Token được Windows cất trong Credential Manager, app không lưu mật khẩu của bạn."],
      ["Đang tải lên mà rớt mạng thì sao?", "Tác vụ sẽ chờ mạng rồi chạy tiếp từ phần đã tải. Riêng file do tính năng theo dõi thư mục gửi lên thì tải lại từ đầu."],
      ["Ai mở được link tôi gửi?", "Mặc định là bất kỳ ai có link. Muốn giữ riêng thì bỏ chọn ô chia sẻ trước khi bấm. Khi theo dõi thư mục xong, thư mục đích cũng được mở cho người có link."],
      ["Tôi có cần cài gì thêm không?", "Cần 7-Zip bản 64-bit. Nếu chưa có, app sẽ chỉ bạn chỗ tải."],
      ["App chạy trên máy nào?", "Windows 10 và 11 bản 64-bit. Chưa có bản cho macOS hay Linux."],
      ["Có mất phí không?", "Không. FileForge miễn phí, mã nguồn mở theo giấy phép MIT. Dung lượng lưu trữ tính vào tài khoản Google Drive của bạn."],
      ["Lọc ảnh có cần mạng hay tài khoản Google không?", "Không. Việc này chạy hoàn toàn trên máy bạn."],
    ],
  },
  download: {
    title: "Tải xuống Tforart FileForge",
    subtitle: "Phần mềm miễn phí, mã nguồn mở, dành cho Windows 10 và 11 (64-bit).",
    button: "Tải bộ cài đặt (.exe)",
    source: "Mã nguồn trên GitHub",
    version: "Phiên bản mới nhất",
    allReleases: "Lịch sử phiên bản",
    stepsTitle: "Hướng dẫn cài đặt",
    steps: [
      ["Chạy bộ cài đặt", "Mở tệp vừa tải về và làm theo hướng dẫn trên màn hình."],
      ["Cài đặt 7-Zip", "FileForge cần 7-Zip bản 64-bit, tải tại 7-zip.org. Bỏ qua bước này nếu máy đã có."],
      ["Kết nối Google Drive", "Mở Cài đặt, chọn Kết nối Google Drive và đăng nhập trên trình duyệt."],
    ],
    updates: "Ứng dụng sẽ thông báo khi có phiên bản mới.",
  },
  legal: { effective: "Có hiệu lực từ: 01/01/2025", updated: "Cập nhật lần cuối: Năm 2026" },
  notFound: { title: "Không tìm thấy trang này", home: "Về trang chủ" },
};

export type Dictionary = typeof vi;
