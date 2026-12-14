import { CONTACT_URL } from "../_lib/contact";
import { Out, type LegalDocument } from "./LegalPage";

export const privacyVi: LegalDocument = {
  title: "Chính Sách Quyền Riêng Tư",
  intro: (
    <>
      Cam kết bảo mật dữ liệu, cơ chế mã hóa và quyền sở hữu nội dung dành cho người dùng ứng dụng desktop{" "}
      <strong>Tforart FileForge</strong>.
    </>
  ),
  sections: [
    {
      title: "Giới thiệu & Triết lý Local-first",
      body: (
        <>
          <p>
            Chào mừng bạn đến với <strong>Tforart FileForge</strong> (thuộc hệ sinh thái sáng tạo{" "}
            <strong>Tforart</strong>). Ứng dụng được thiết kế theo triết lý <strong>Local-first</strong>: toàn bộ quá
            trình nén tệp tin, theo dõi thư mục và tải lên đám mây diễn ra trực tiếp giữa máy tính Windows của bạn và
            tài khoản Google Drive cá nhân của bạn.
          </p>
          <p>
            Chúng tôi không lưu trữ, trung chuyển, sao chép hay giám sát nội dung các tệp tin media, video hoặc hình
            ảnh mà bạn xử lý qua ứng dụng.
          </p>
        </>
      ),
    },
    {
      title: "Xác thực Google OAuth 2.0 & Bảo mật Token",
      body: (
        <>
          <p>
            Để thực hiện tải tệp lên Google Drive, FileForge sử dụng luồng xác thực{" "}
            <strong>OAuth 2.0 Authorization Code PKCE (Proof Key for Code Exchange)</strong> theo tiêu chuẩn khắt khe
            nhất của Google dành cho ứng dụng Desktop:
          </p>
          <ul>
            <li>
              <strong>Lưu trữ an toàn tại hệ điều hành:</strong> Access Token và Refresh Token được lưu trữ mã hóa
              trong <strong>Windows Credential Manager</strong>. Token không bao giờ được lưu dưới dạng văn bản thô
              (plaintext), không ghi vào cơ sở dữ liệu SQLite và không bao giờ xuất hiện trong giao diện Webview.
            </li>
            <li>
              <strong>Làm mới token tự động & độc lập:</strong> Quá trình refresh token diễn ra hoàn toàn trong tầng mã
              nguồn Rust native, sử dụng cơ chế khoá đơn luồng (single-flight lock) để đảm bảo không bị xung đột phiên.
            </li>
            <li>
              <strong>Quyền ngắt kết nối tuyệt đối:</strong> Bạn có thể nhấn nút <em>Disconnect</em> trong phần Cài
              đặt bất kỳ lúc nào để xóa token khỏi máy tính ngay lập tức. Thao tác này không thu hồi quyền đã cấp phía
              Google. Để thu hồi hoàn toàn, hãy gỡ FileForge trong{" "}
              <Out href="https://myaccount.google.com/connections">phần ứng dụng kết nối của Tài khoản Google</Out>.
            </li>
          </ul>
        </>
      ),
    },
    {
      title: "Tuân thủ Chính sách Dữ liệu Người dùng Google API (Limited Use)",
      body: (
        <>
          <p>
            Việc Tforart FileForge sử dụng và truyền thông tin nhận được từ Google API sang bất kỳ ứng dụng nào khác sẽ
            tuân thủ nghiêm ngặt{" "}
            <Out href="https://developers.google.com/terms/api-services-user-data-policy">
              Chính sách Dữ liệu Người dùng Dịch vụ Google API
            </Out>
            , bao gồm các yêu cầu về <em>Sử dụng có giới hạn (Limited Use)</em>:
          </p>
          <ul>
            <li>
              Chỉ sử dụng quyền truy cập Google Drive cho những việc sau:
              <ul>
                <li>Hiển thị tên, email, ảnh đại diện và dung lượng lưu trữ của tài khoản đã kết nối.</li>
                <li>Liệt kê và tạo thư mục để bạn chọn nơi lưu.</li>
                <li>Tải lên tệp nén từ thư mục bạn chọn.</li>
                <li>
                  Tải lên từng tệp ảnh, video gốc (không nén) xuất hiện trong thư mục bạn bật theo dõi, cho đến khi
                  phiên theo dõi kết thúc.
                </li>
                <li>Tải về máy tệp ZIP mà bạn dán link hoặc ID, rồi giải nén vào thư mục bạn chọn.</li>
                <li>Đặt quyền xem qua link và lấy đường dẫn chia sẻ, như mô tả ở mục tiếp theo.</li>
              </ul>
            </li>
            <li>
              Không chuyển nhượng hoặc bán dữ liệu Google của bạn cho bất kỳ bên thứ ba, nhà môi giới dữ liệu hoặc đối
              tác quảng cáo nào.
            </li>
            <li>
              Không sử dụng dữ liệu của bạn để phát triển, huấn luyện hoặc tinh chỉnh các mô hình trí tuệ nhân tạo
              (AI/ML) tổng quát.
            </li>
          </ul>
        </>
      ),
    },
    {
      title: "Chia sẻ Công khai qua Link Google Drive",
      body: (
        <>
          <p>
            FileForge có thể đặt quyền <strong>bất kỳ ai có link đều xem được</strong> cho nội dung trên Drive của bạn.
            Người có link không cần đăng nhập hay xin phép bạn để xem và tải về.
          </p>
          <ul>
            <li>
              <strong>Nén và tải lên:</strong> tệp nén được chia sẻ công khai qua link nếu tùy chọn này đang bật. Tùy
              chọn <strong>bật sẵn</strong>, bạn có thể tắt trước khi bắt đầu.
            </li>
            <li>
              <strong>Theo dõi thư mục:</strong> khi phiên theo dõi kết thúc, <strong>toàn bộ thư mục đích</strong>{" "}
              trên Drive được chia sẻ công khai qua link, gồm cả những tệp đã có sẵn trong đó. Hiện chưa có tùy chọn
              tắt, vì vậy hãy chọn một thư mục dành riêng cho việc chia sẻ.
            </li>
          </ul>
          <p>
            Bạn có thể thu hồi quyền này bất cứ lúc nào trong phần chia sẻ của Google Drive. Ngắt kết nối hoặc gỡ
            FileForge không làm thay đổi quyền đã đặt.
          </p>
        </>
      ),
    },
    {
      title: "Lưu trữ Dữ liệu Cục bộ (SQLite & Logs)",
      body: (
        <>
          <p>
            Trên máy tính của bạn, FileForge sử dụng một cơ sở dữ liệu SQLite cục bộ nằm trong thư mục dữ liệu ứng
            dụng của hệ điều hành (<code className="break-words">AppData/Roaming/com.tforart.fileforge/fileforge.db</code>). Cơ sở dữ liệu này chỉ lưu giữ:
          </p>
          <ul>
            <li>Danh sách và trạng thái các tác vụ (Queued, Running, Paused, Completed, Failed).</li>
            <li>Đường dẫn thư mục nguồn trên máy tính của bạn để phục vụ việc nén và theo dõi tự động (Watchers).</li>
            <li>Cấu hình số luồng chạy đồng thời, đường dẫn 7z.exe và tùy chọn giao diện sáng/tối.</li>
            <li>Nhật ký vận hành cục bộ (log tiến trình) nhằm giúp bạn tra cứu lịch sử và khắc phục sự cố.</li>
          </ul>
          <p>
            Toàn bộ dữ liệu này thuộc về bạn. Khi gỡ ứng dụng, dữ liệu chỉ bị xóa nếu bạn đánh dấu ô xóa dữ liệu ứng
            dụng trong trình gỡ cài đặt. Nếu không, bạn có thể tự xóa thư mục <code>com.tforart.fileforge</code> nói
            trên. Gỡ ứng dụng không xóa token Google, vì vậy hãy ngắt kết nối trước khi gỡ.
          </p>
        </>
      ),
    },
    {
      title: "Liên hệ Ban Quản trị & Hỗ trợ Quyền riêng tư",
      body: (
        <>
          <p>
            Nếu bạn có bất kỳ thắc mắc, phản hồi hoặc yêu cầu liên quan đến chính sách quyền riêng tư của FileForge,
            xin vui lòng liên hệ với chúng tôi:
          </p>
          <p>
            <strong>Đơn vị phát triển:</strong> Tforart Production & Đội ngũ sáng tạo Tforart
            <br />
            <strong>Người đại diện kỹ thuật:</strong> Nguyễn Sơn Tùng
            <br />
            <strong>Liên hệ:</strong> <Out href={CONTACT_URL}>contact.tforart.vn</Out>
            <br />
            <strong>Hệ sinh thái:</strong> <Out href="https://tforart.vn">https://tforart.vn</Out> (Tforart Production)
          </p>
        </>
      ),
    },
  ],
};
