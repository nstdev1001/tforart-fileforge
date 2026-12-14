import Link from "next/link";
import { CONTACT_URL } from "../_lib/contact";
import { REPO_URL } from "../_lib/site";
import { Out, type LegalDocument } from "./LegalPage";

export const termsVi: LegalDocument = {
  title: "Điều Khoản Dịch Vụ",
  intro: (
    <>
      Quy định quyền lợi, nghĩa vụ và trách nhiệm pháp lý khi tải về và sử dụng phần mềm{" "}
      <strong>Tforart FileForge</strong>.
    </>
  ),
  sections: [
    {
      title: "Chấp thuận Điều khoản Sử dụng",
      body: (
        <>
          <p>
            Bằng việc tải về, cài đặt hoặc chạy ứng dụng <strong>Tforart FileForge</strong> (sau đây gọi là &quot;Ứng
            dụng&quot;), bạn xác nhận rằng bạn đã đọc, hiểu và đồng ý tuân thủ toàn bộ các điều khoản và điều kiện được
            nêu tại văn bản này cũng như <Link href="/privacy">Chính sách Quyền Riêng Tư</Link> của chúng tôi.
          </p>
          <p>
            Nếu bạn không đồng ý với bất kỳ điều khoản nào, xin vui lòng ngừng sử dụng và gỡ bỏ ứng dụng khỏi thiết bị
            của bạn.
          </p>
        </>
      ),
    },
    {
      title: "Quyền sở hữu trí tuệ & Giấy phép sử dụng",
      body: (
        <>
          <p>
            Thương hiệu, biểu trưng <strong>Tforart</strong>, <strong>Tforart FileForge</strong>, thiết kế giao diện,
            logo và toàn bộ các thành phần mã nguồn ứng dụng thuộc sở hữu hợp pháp của <strong>Nguyễn Sơn Tùng</strong>{" "}
            và <strong>Tforart Production</strong>.
          </p>
          <ul>
            <li>
              Bạn được cấp quyền sử dụng miễn phí ứng dụng cho mục đích cá nhân, thương mại, studio hoặc doanh nghiệp
              trong quy trình nén và tải lên tệp tin.
            </li>
            <li>
              Nội dung tệp tin media, video, hình ảnh của bạn hoàn toàn thuộc quyền sở hữu của bạn. Tforart không có
              bất kỳ quyền sở hữu hoặc yêu cầu bản quyền nào đối với dữ liệu người dùng.
            </li>
            <li>
              Mã nguồn ứng dụng được phát hành theo <Out href={`${REPO_URL}/blob/main/LICENSE`}>giấy phép MIT</Out>.
              Tên và logo Tforart, Tforart FileForge không nằm trong giấy phép này.
            </li>
          </ul>
        </>
      ),
    },
    {
      title: "Tuân thủ Điều khoản của Dịch vụ Bên thứ ba (Google Drive)",
      body: (
        <>
          <p>Khi sử dụng tính năng tải lên Google Drive của FileForge, bạn đồng ý tuân thủ:</p>
          <ul>
            <li>
              <Out href="https://policies.google.com/terms">Điều khoản dịch vụ của Google</Out> và chính sách sử dụng có
              thể chấp nhận được của Google Drive.
            </li>
            <li>
              Không sử dụng FileForge để phân tán mã độc, virus, phần mềm gián điệp hoặc tài liệu vi phạm bản quyền và
              pháp luật hiện hành.
            </li>
          </ul>
        </>
      ),
    },
    {
      title: "Giới hạn Trách nhiệm & Bảo đảm Kỹ thuật",
      body: (
        <>
          <p>
            Ứng dụng được cung cấp trên cơ sở <strong>&quot;NGUYÊN TRẠNG&quot; (AS IS)</strong> và{" "}
            <strong>&quot;TÙY THUỘC VÀO SẴN CÓ&quot; (AS AVAILABLE)</strong>.
          </p>
          <p>
            <strong>Lưu ý về dung lượng ổ đĩa và đường truyền mạng:</strong> Mặc dù FileForge tích hợp thuật toán
            preflight kiểm tra dung lượng trống trước khi nén và thuật toán thử lại tự động (exponential backoff) khi
            mạng chập chờn, người dùng cần đảm bảo hệ điều hành có đủ không gian đĩa đệm và đường truyền internet ổn
            định cho các tệp dung lượng lớn (hàng chục GB). Chúng tôi không chịu trách nhiệm đối với các tổn thất phát
            sinh do lỗi phần cứng cá nhân, nhà mạng viễn thông hoặc sự cố dịch vụ của Google.
          </p>
        </>
      ),
    },
    {
      title: "Thông tin Liên hệ",
      body: (
        <>
          <p>Mọi thắc mắc hoặc yêu cầu hỗ trợ pháp lý về điều khoản dịch vụ, xin gửi thư điện tử về:</p>
          <p>
            <strong>Bộ phận hỗ trợ Tforart:</strong> <Out href={CONTACT_URL}>contact.tforart.vn</Out>
            <br />
            <strong>Trang chủ hệ sinh thái:</strong> <Out href="https://tforart.vn">https://tforart.vn</Out>
          </p>
        </>
      ),
    },
  ],
};
