# Tforart FileForge — Website & Landing Page

Landing page giới thiệu và tải ứng dụng **Tforart FileForge**, đồng bộ nhận diện thương hiệu và phong cách thiết kế với hệ sinh thái **Tforart** (`https://tforart.vn`).

## Tính năng trang web

- **Trang chủ (`/`)**: hero, 4 tính năng chính, xem các màn hình app, độ tin cậy và 3 bước bắt đầu, FAQ, tải về.
  - Ảnh giao diện nằm trong `public/screenshots/` (WebP 1242×812, chỉ cắt phần cửa sổ app). Khi thay ảnh, giữ nguyên tên file và nhớ che thông tin cá nhân.
- **Trang Chính sách Quyền riêng tư (`/privacy`)**:
  - Tuân thủ chính sách **Google API Services User Data Policy (Limited Use)**.
  - Minh bạch về cơ chế lưu trữ token trong **Windows Credential Manager**.
  - Cam kết Local-first: không lưu hay sao chép tệp tin media của người dùng.
- **Trang Điều khoản Dịch vụ (`/terms`)**:
  - Quy định sử dụng, bản quyền thương hiệu Tforart và giới hạn kỹ thuật.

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
