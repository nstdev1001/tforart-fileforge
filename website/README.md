# Tforart FileForge — Website & Landing Page

Landing page giới thiệu và tải ứng dụng **Tforart FileForge**, đồng bộ nhận diện thương hiệu và phong cách thiết kế với hệ sinh thái **Tforart** (`https://tforart.vn`).

## Cấu trúc trang

| Đường dẫn (Việt / Anh) | Nội dung |
| --- | --- |
| `/` · `/en` | Video giới thiệu và vài điểm nổi bật |
| `/features` · `/en/features` | Tính năng kèm ảnh giao diện |
| `/faq` · `/en/faq` | Câu hỏi thường gặp |
| `/download` · `/en/download` | Tải bộ cài mới nhất (đọc từ GitHub Releases, làm mới mỗi giờ) |
| `/privacy` · `/en/privacy` | Chính sách quyền riêng tư (Google API Limited Use) |
| `/terms` · `/en/terms` | Điều khoản dịch vụ |

- Ngôn ngữ: `middleware.ts` giữ URL tiếng Việt không tiền tố, tiếng Anh dùng `/en`, lựa chọn được nhớ trong cookie `tforart-language`.
- Chữ trên trang: `app/_i18n/vi.ts`, `app/_i18n/en.ts`; văn bản pháp lý: `app/_legal/`. Sửa một ngôn ngữ thì sửa cả ngôn ngữ kia.
- Ảnh giao diện: `public/screenshots/` (WebP 1242×812). Khi thay ảnh, giữ tên file và che thông tin cá nhân.

## Hướng dẫn chạy thử nghiệm

Tại thư mục gốc của repository:

```bash
# Chạy máy chủ dev của website (cổng 3002)
npm run web:dev

# Build phiên bản production
npm run web:build

# Chạy bản production đã build
npm run web:start
```

Hoặc di chuyển trực tiếp vào thư mục `website/`:

```bash
cd website
npm run dev
```

Truy cập: [http://localhost:3002](http://localhost:3002)

## Hướng dẫn Deploy (Vercel / Cloudflare Pages)

1. Kết nối Git repository `tforart-fileforge` vào Vercel / Cloudflare Pages.
2. Tại mục **Project Settings** > **General** > **Root Directory**: Chọn `website`.
3. Framework Preset sẽ tự động nhận diện là **Next.js**.
4. Bấm **Deploy**.
