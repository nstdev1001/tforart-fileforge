export const featuresVi = {
  title: "Tự động hóa khâu bàn giao file",
  subtitle: "Nén, tải lên, tải về và lọc file trong một ứng dụng, kèm chi tiết cách hoạt động của từng tính năng.",
  items: [
    {
      id: "upload",
      shot: "compress-upload",
      title: "Nén và tải lên",
      text: "Chọn thư mục nguồn và nơi lưu trên Drive. Liên kết chia sẻ sẵn sàng khi tải xong.",
      facts: [["8 MiB", "mỗi phần tải lên"], [".zip", "định dạng phổ biến"]],
      points: [
        ["Kiểm tra dung lượng", "Ổ đĩa được kiểm tra trước khi nén để tránh lỗi giữa chừng."],
        ["Chọn nơi lưu trong ứng dụng", "Duyệt Drive và tạo thư mục mới mà không cần mở trình duyệt."],
        ["Quyền chia sẻ", "Tùy chọn cho phép bất kỳ ai có liên kết xem file, hoặc giữ riêng tư."],
        ["Tự dọn file tạm", "File ZIP tạm được xóa sau khi tải lên hoàn tất."],
      ],
    },
    {
      id: "download",
      shot: "download-extract",
      title: "Tải về và giải nén",
      text: "Dán liên kết hoặc ID của file ZIP trên Drive. Ứng dụng tải về, giải nén và mở thư mục kết quả.",
      facts: [["1 liên kết", "để bắt đầu"], ["0 lần", "thao tác giải nén thủ công"]],
      points: [
        ["Tiếp tục tải dở", "Sau khi mất mạng hoặc đóng ứng dụng, việc tải chạy tiếp từ phần đã có."],
        ["Kiểm tra an toàn", "File nén cố ghi ra ngoài thư mục đích sẽ bị chặn."],
        ["Không ghi đè dữ liệu", "Mỗi lần giải nén dùng một thư mục con riêng, tên trùng được đánh số."],
        ["Dự tính dung lượng", "Chỗ trống được kiểm tra cho cả file ZIP và dữ liệu sau giải nén."],
      ],
    },
    {
      id: "photos",
      shot: "copy-selected",
      title: "Lọc ảnh theo lựa chọn",
      text: "Dán danh sách tên ảnh, các file RAW tương ứng được sao chép vào một thư mục. Hoạt động ngoại tuyến.",
      facts: [["23", "định dạng RAW"], ["20.000", "tên mỗi lần"]],
      points: [
        ["Nhập danh sách linh hoạt", "Phân tách bằng dấu phẩy, khoảng trắng hoặc xuống dòng, hoặc mở file .txt."],
        ["Tìm trong thư mục con", "Không phân biệt chữ hoa, chữ thường và phần mở rộng."],
        ["Chọn phạm vi sao chép", "Chỉ RAW, RAW kèm XMP, hoặc mọi file trùng tên."],
        ["Báo cáo file thiếu", "Sao chép danh sách tên không tìm thấy để đối chiếu. Ảnh gốc được giữ nguyên."],
      ],
    },
    {
      id: "watch",
      shot: "track-folder",
      title: "Tự động tải file xuất",
      text: "Chọn thư mục xuất file. Mỗi file hoàn tất được tải lên Drive.",
      facts: [["1–10 giây", "chờ file ghi xong"], ["30 giây", "không có file mới thì dừng"]],
      points: [
        ["Chỉ tải file hoàn chỉnh", "File được tải khi dung lượng đã ổn định. Bỏ qua .tmp và .part."],
        ["Định dạng hỗ trợ", "jpg, jpeg, png, mp4, mov. Theo dõi luôn cả thư mục con."],
        ["Liên kết có sẵn từ đầu", "Sao chép liên kết thư mục Drive ngay khi bắt đầu theo dõi."],
        ["Chia sẻ khi hoàn tất", "Thư mục đích được mở cho người có liên kết. Hãy chọn thư mục dành riêng để chia sẻ."],
      ],
    },
  ],
  control: {
    title: "Quản lý tác vụ tự động",
    text: "Mọi tác vụ nằm trong một hàng đợi. Theo dõi tiến trình, tạm dừng hoặc chạy lại bất cứ lúc nào.",
    points: [
      ["Chờ kết nối mạng", "Tác vụ tạm chờ và tự chạy tiếp khi có mạng."],
      ["Khôi phục sau khởi động lại", "Các tác vụ dở dang được khôi phục khi mở lại ứng dụng."],
      ["Chạy nền", "Tiếp tục xử lý khi đóng cửa sổ. Có thể tạm dừng hoặc tiếp tục tất cả."],
      ["Thông báo kết quả", "Thông báo Windows cho biết tác vụ hoàn tất hoặc lỗi."],
      ["Nhật ký tác vụ", "Từng bước xử lý được ghi lại để tra cứu."],
      ["Cập nhật an toàn", "Gói cập nhật được xác minh chữ ký, bạn chọn thời điểm cài đặt."],
    ],
  },
  settings: {
    title: "Tùy chỉnh theo quy trình",
    rows: [
      ["Tác vụ đồng thời", "1–10"],
      ["Giới hạn băng thông", "10 / 25 Mbps"],
      ["Giao diện", "Sáng, tối, theo Windows"],
      ["Ngôn ngữ", "Việt, Anh"],
      ["Khởi động cùng Windows", "Bật / tắt"],
      ["Dọn file ZIP tạm", "Một nút"],
    ],
  },
  ctaTitle: "Bắt đầu với dự án tiếp theo",
};

export type Features = typeof featuresVi;
