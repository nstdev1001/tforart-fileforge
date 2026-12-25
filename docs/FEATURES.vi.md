[English](FEATURES.md) | **Tiếng Việt**

# Tforart FileForge: tính năng và luồng sử dụng

FileForge là ứng dụng desktop cho Windows: nén thư mục và giao file qua Google Drive, tải về và giải nén, gom đúng file RAW khách đã chọn, và tự tải lên file mới trong một thư mục được theo dõi. Ứng dụng được viết bằng Tauri v2 (Rust) và React.

Tài liệu này mô tả ứng dụng làm được gì và từng luồng hoạt động ra sao. Cấu trúc dự án và ghi chú kỹ thuật nằm trong [README](../README.md).

Tên nút và màn hình trong tài liệu lấy theo giao diện tiếng Việt của app. Ảnh chụp dùng giao diện tiếng Anh.

![Tổng quan](../website/public/screenshots/dashboard.webp)

## Mục lục

- [Chuẩn bị](#chuẩn-bị)
- [Các màn hình](#các-màn-hình)
- [Lần chạy đầu tiên](#lần-chạy-đầu-tiên)
- [Nén & tải lên](#nén--tải-lên)
- [Tải xuống & giải nén](#tải-xuống--giải-nén)
- [Lọc ảnh đã chọn](#lọc-ảnh-đã-chọn)
- [Theo dõi thư mục](#theo-dõi-thư-mục)
- [Tác vụ và Lịch sử](#tác-vụ-và-lịch-sử)
- [Cài đặt](#cài-đặt)
- [Chạy nền, khôi phục và cập nhật](#chạy-nền-khôi-phục-và-cập-nhật)
- [Quyền riêng tư và dữ liệu](#quyền-riêng-tư-và-dữ-liệu)
- [Chạy từ mã nguồn](#chạy-từ-mã-nguồn)
- [Giới hạn đã biết](#giới-hạn-đã-biết)
- [Giấy phép](#giấy-phép)

## Chuẩn bị

| Yêu cầu | Dùng cho | Ghi chú |
| --- | --- | --- |
| Windows 10 hoặc 11, 64-bit | Mọi tính năng | Cần WebView2, Windows thường đã có sẵn. |
| 7-Zip (`7z.exe`) | Nén, giải nén | Cài từ [7-zip.org](https://www.7-zip.org/download.html). |
| Tài khoản Google | Tải lên, tải xuống, theo dõi thư mục | Lọc ảnh đã chọn không cần. |

Giao diện có tiếng Anh và tiếng Việt.

## Các màn hình

| Màn hình | Việc làm được |
| --- | --- |
| Tổng quan | Vào nhanh bốn công việc chính và xem tác vụ gần đây. |
| Nén & tải lên | Nén ZIP một thư mục trên máy và đưa lên Drive. |
| Tải xuống & giải nén | Lấy file ZIP từ Drive và giải nén. |
| Lọc ảnh đã chọn | Copy các file khớp với danh sách tên ảnh. |
| Theo dõi thư mục | Tự động tải lên file có sẵn và file mới trong một thư mục. |
| Tác vụ | Theo dõi và điều khiển từng tác vụ. |
| Lịch sử | Đọc nhật ký của từng tác vụ. |
| Cài đặt | Google Drive, 7-Zip, ngôn ngữ, giao diện, bộ xử lý tác vụ, hành vi desktop, cập nhật, dọn bộ nhớ đệm. |

## Lần chạy đầu tiên

```mermaid
flowchart TD
    A[Cài và mở FileForge] --> B{Tìm thấy 7-Zip?}
    B -- Không --> C[Cài 7-Zip hoặc nhập đường dẫn tới 7z.exe]
    C --> B
    B -- Có --> D[Cài đặt: Kết nối Google Drive]
    D --> E[Đăng nhập và đồng ý trên trình duyệt]
    E --> F[Sẵn sàng]
```

FileForge tìm 7-Zip theo đường dẫn đã lưu trong Cài đặt, các thư mục `Program Files` mặc định và biến `PATH`. Đăng nhập Google dùng OAuth 2.0 với PKCE qua một cổng cục bộ tạm thời, cần hoàn tất trong năm phút.

![Cài đặt Google Drive và 7-Zip](../website/public/screenshots/settings.webp)

## Nén & tải lên

![Form nén và tải lên](../website/public/screenshots/compress-upload.webp)

1. Chọn **Thư mục nguồn**. Tên file ZIP được điền theo tên thư mục và có thể sửa.
2. Chọn **Thư mục đích trên Google Drive** (mặc định là My Drive). Có thể tạo thư mục mới ngay trong hộp chọn.
3. Quyết định ô **Bất kỳ ai có liên kết đều có thể xem**. Ô này **được bật sẵn**.
4. Bấm **Nén & tải lên**.

```mermaid
flowchart LR
    A[Kiểm tra dung lượng trống] --> B[Nén thành ZIP tạm]
    B --> C[Tải lên có thể tiếp tục]
    C --> D{Chia sẻ bằng liên kết?}
    D -- Có --> E[Cấp quyền xem công khai]
    D -- Không --> F[Giữ riêng tư]
    E --> G[Sao chép link]
    F --> G
    G --> H[Xoá ZIP tạm]
```

- Nén bằng 7-Zip, định dạng ZIP, mức 5.
- File được tải theo từng khối 8 MiB (256 KiB khi giới hạn băng thông) và tiếp tục từ phần Google đã nhận.
- ZIP tạm được xoá sau khi tải lên thành công. Nếu lỗi, file được giữ lại để lần thử lại dùng tiếp.

![Đang tải lên](../website/public/screenshots/upload-progress.webp)

## Tải xuống & giải nén

![Form tải xuống và giải nén](../website/public/screenshots/download-extract.webp)

1. Dán **Liên kết Google Drive ZIP hoặc ID tệp**.
2. Chọn **Thư mục giải nén**.
3. Giữ ô **Tạo thư mục con mới** (bật sẵn) để không lẫn với file đang có.
4. Bấm **Tải xuống & giải nén**.

```mermaid
flowchart LR
    A[Kiểm tra liên kết và quyền] --> B[Tải xuống, có thể tiếp tục]
    B --> C[Kiểm tra ZIP]
    C --> D{Đường dẫn an toàn và đủ chỗ?}
    D -- Không --> X[Tác vụ thất bại]
    D -- Có --> E[Giải nén bằng 7-Zip]
    E --> F[Xoá ZIP đã tải và mở thư mục]
```

Mục trong file nén có đường dẫn tuyệt đối hoặc chứa `..` sẽ bị từ chối trước khi giải nén. Xem [Giới hạn đã biết](#giới-hạn-đã-biết) để biết app mở được file Drive nào.

## Lọc ảnh đã chọn

Dành cho nhiếp ảnh gia: khách gửi lại tên những ảnh họ chọn, bạn cần đúng file gốc. Tính năng này chạy hoàn toàn offline.

![Lọc ảnh đã chọn](../website/public/screenshots/copy-selected.webp)

1. Chọn **Thư mục nguồn**. Thư mục con cũng được tìm.
2. Dán **Tên ảnh**, hoặc bấm **Mở file .txt**.
3. Chọn thư mục đích, hoặc để trống để tạo thư mục `<tên thư mục> - selected` bên trong thư mục nguồn.
4. Chọn **Loại file cần copy**, rồi bấm **Copy ảnh**.

**Quy tắc tên**

- Ngăn cách các tên bằng dấu cách, xuống dòng, dấu phẩy hoặc dấu chấm phẩy.
- So khớp không phân biệt hoa thường và bỏ qua phần đuôi file.
- Tên trùng chỉ tính một lần. Tối đa 20.000 tên.

| Loại file cần copy | Kết quả |
| --- | --- |
| Chỉ file RAW | File RAW của máy ảnh (ARW, CR2, CR3, NEF, RAF, ORF, RW2, DNG và một số loại khác). |
| File RAW và file XMP đi kèm | Như trên, thêm file `.xmp`. Đây là lựa chọn mặc định. |
| Mọi file trùng tên | Mọi loại file có tên đó. |

Ảnh gốc không bao giờ bị di chuyển, chỉnh sửa hay xoá. Tên không tìm thấy được báo trên thẻ tác vụ, nút **Sao chép tên bị thiếu** đưa chúng vào clipboard. File được ghi ra `.part` trước, nên tác vụ bị gián đoạn có thể thử lại mà không copy lại file đã xong.

## Theo dõi thư mục

Trỏ FileForge vào thư mục render hoặc export. File có sẵn được tải lên trước, sau đó file mới được tải lên khi ghi xong. File được tải **từng cái một, không nén**.

![Theo dõi thư mục](../website/public/screenshots/track-folder.webp)

1. Nhập tên (không bắt buộc) và chọn **Thư mục trên máy**.
2. Đặt **Độ trễ ổn định**, từ 1 đến 10 giây (mặc định 3).
3. Chọn **Định dạng tệp áp dụng**: `jpg`, `jpeg`, `png`, `mp4`, `mov`.
4. Chọn **Thư mục đích trên Google Drive** và bấm **Bắt đầu theo dõi**.

```mermaid
flowchart TD
    S[Đưa file có sẵn vào hàng đợi, cũ trước] --> A[Đang theo dõi, gồm thư mục con]
    A --> B{Có file mới hoặc thay đổi khớp định dạng?}
    B -- Có --> C[Chờ đến khi dung lượng và thời gian ngừng đổi]
    C --> D[Đưa vào hàng đợi tải lên]
    D --> A
    B -- 30 giây không có file mới --> E[Ngừng theo dõi]
    E --> F[Tải nốt hàng đợi]
    F --> G[Chia sẻ thư mục đích bằng liên kết]
    G --> H[Thông báo]
```

- File `.tmp` và `.part` bị bỏ qua.
- Đếm ngược 30 giây chỉ bắt đầu khi đã có file khớp định dạng, và tính lại từ đầu mỗi khi có file mới. Thư mục trống thì app vẫn chờ. Nếu thư mục đã có sẵn file, hãy bắt đầu theo dõi khi sắp export, vì app dừng sau 30 giây không có file mới.
- File có sẵn mà thư mục Drive đã có (cùng tên và dung lượng) được bỏ qua, nên chạy lại không tạo bản trùng.
- Việc theo dõi chưa xong được khôi phục sau khi khởi động lại app.

> **Lưu ý:** khi theo dõi hoàn tất, thư mục đích trên Drive sẽ cho phép bất kỳ ai có liên kết xem. Hãy chọn thư mục dùng để chia sẻ.

## Tác vụ và Lịch sử

![Tác vụ](../website/public/screenshots/tasks.webp)

```mermaid
stateDiagram-v2
    state "Đang chờ" as Q
    state "Đang chạy" as R
    state "Tạm dừng" as P
    state "Đang chờ mạng" as W
    state "Hoàn thành" as C
    state "Thất bại" as F
    state "Đã dừng" as S
    [*] --> Q
    Q --> R
    R --> C
    R --> P
    P --> Q: Tiếp tục
    R --> W: mất mạng
    W --> Q: có mạng lại
    R --> F
    R --> S: Dừng
    F --> Q: Thử lại
    S --> Q: Thử lại
```

- **Tác vụ** lọc theo trạng thái, hiện tiến độ, tốc độ, thời gian còn lại và link Drive.
- **Tạm dừng** có hiệu lực giữa các khối tải lên, hoặc trước bước tiếp theo khi đang nén.
- **Xóa** gỡ bản ghi tác vụ cùng file tạm của nó.
- **Lịch sử** hiện nhật ký đã lưu của từng tác vụ. Mỗi lần theo dõi thư mục hiện thành một bản ghi tổng hợp.

## Cài đặt

| Mục | Mặc định | Tác dụng |
| --- | --- | --- |
| Ngôn ngữ | Tiếng Anh | Tiếng Anh hoặc tiếng Việt. |
| Giao diện | Hệ thống | Sáng, tối hoặc theo Windows. |
| Số tác vụ tải lên đồng thời | 3 | Từ 1 đến 10 tác vụ cùng lúc. |
| Thư mục tạm | Mặc định hệ thống | Nơi ghi file ZIP tạm. |
| Băng thông tối đa | Bật | Khi tắt, mọi tác vụ dùng chung 10 Mbps tải lên và 25 Mbps tải xuống. |
| Khởi động cùng Windows | Tắt | Khởi chạy ẩn trong khay hệ thống. |
| Tiếp tục chạy nền khi đóng cửa sổ | Bật | Nút đóng chỉ ẩn ứng dụng. |
| Thông báo tác vụ hệ thống | Bật | Thông báo Windows khi thành công hoặc thất bại. |

Cài đặt còn có **Dọn dẹp bộ nhớ đệm** để xoá file ZIP tạm còn sót. File của tác vụ đang chạy, đang chờ hoặc tạm dừng được giữ lại.

![Giao diện tối](../website/public/screenshots/settings-dark.webp)

## Chạy nền, khôi phục và cập nhật

- Menu khay hệ thống có **Open**, **Pause All**, **Resume All** và **Quit** (menu này hiển thị tiếng Anh).
- Sau khi khởi động lại, các tác vụ đang chờ, đang chạy, tạm dừng và chờ mạng được khôi phục.
- Mất mạng thì tác vụ chờ và tự chạy tiếp. Riêng file từ tính năng theo dõi thư mục được tải lại từ đầu.
- FileForge kiểm tra cập nhật ngay sau khi mở và mỗi bốn giờ. Bạn chọn lúc cài, app không khởi động lại khi còn tác vụ đang chạy, và gói cập nhật được kiểm tra chữ ký.

## Quyền riêng tư và dữ liệu

- File đi thẳng giữa máy bạn và Google Drive.
- Token Google lưu trong Windows Credential Manager, không lưu trong database hay giao diện web.
- Tác vụ, thư mục theo dõi, cài đặt và nhật ký nằm trong database SQLite cục bộ (`fileforge.db`) ở thư mục dữ liệu của app.
- **Ngắt kết nối** sẽ xoá token đã lưu.

## Chạy từ mã nguồn

Cần Node.js 20.19+ hoặc 22.12+, Rust stable (target MSVC), Microsoft C++ Build Tools và WebView2.

```powershell
git clone https://github.com/nstdev1001/tforart-fileforge
cd tforart-fileforge
npm install
copy .env.example .env   # rồi điền OAuth client Google của riêng bạn
npm run tauri:dev
```

Tính năng Google cần OAuth client của riêng bạn: bật Google Drive API trong Google Cloud, tạo client loại **Desktop app** và đặt `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Các bước chi tiết có trong [README](../README.md#google-drive-oauth-setup).

| Lệnh | Công dụng |
| --- | --- |
| `npm run dev` | Chỉ giao diện trên trình duyệt, không có tính năng native. |
| `npm run test` | Chạy test frontend. |
| `npm run tauri:build` | Build bộ cài Windows. |
| `npm run web:dev` | Chạy website trong `website/` ở cổng 3002. |

## Giới hạn đã biết

- **Chỉ chạy trên Windows.**
- **Phạm vi quyền Drive.** App xin quyền [`drive.file`](https://developers.google.com/workspace/drive/api/guides/api-specific-auth), Google giới hạn quyền này trong các file và thư mục do app tạo ra hoặc được cấp riêng. Vì vậy hộp chọn Drive có thể không liệt kê các thư mục khác của bạn, và Tải xuống & giải nén có thể thất bại với file ZIP không do FileForge tải lên.
- Chỉ nén ra định dạng ZIP.
- Theo dõi thư mục chỉ hỗ trợ năm đuôi file nêu trên.
- Không có kéo thả; chọn thư mục bằng nút **Chọn thư mục**.

## Phản hồi

[Liên hệ chung](https://contact.tforart.vn/?app=fileforge&type=contact) · [Báo lỗi](https://contact.tforart.vn/?app=fileforge&type=bug) · [Đề xuất tính năng](https://contact.tforart.vn/?app=fileforge&type=feature)

## Giấy phép

Mã nguồn phát hành theo [giấy phép MIT](../LICENSE).
