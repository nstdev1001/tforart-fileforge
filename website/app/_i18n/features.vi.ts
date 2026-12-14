export const featuresVi = {
  title: "Bớt việc tay chân, thêm giờ làm nghề",
  subtitle: "FileForge lo phần nén, gửi, tải và gom file. Dưới đây là từng việc, kèm chi tiết để bạn biết nó chạy ra sao.",
  items: [
    {
      id: "upload",
      shot: "compress-upload",
      title: "Nén rồi gửi",
      text: "Chọn thư mục, chọn chỗ lưu trên Drive, bấm một lần. Xong thì có link để gửi khách.",
      facts: [["8 MiB", "mỗi phần tải lên"], [".zip", "mở được trên mọi máy"]],
      points: [
        ["Kiểm tra ổ đĩa trước", "App xem còn đủ chỗ không rồi mới nén, khỏi lỗi giữa chừng."],
        ["Chọn chỗ lưu ngay trong app", "Duyệt Drive, tạo thư mục mới mà không phải mở trình duyệt."],
        ["Công khai hay riêng tư", "Một ô chọn quyết định ai có link thì xem được, hay chỉ mình bạn."],
        ["Không để lại rác", "File ZIP tạm tự xoá khi đã tải lên xong."],
      ],
    },
    {
      id: "download",
      shot: "download-extract",
      title: "Tải về, giải nén luôn",
      text: "Dán link hoặc ID của file ZIP trên Drive. App tải về, bung ra và mở sẵn thư mục.",
      facts: [["1 link", "là đủ để bắt đầu"], ["0 lần", "tự tay giải nén"]],
      points: [
        ["Tải tiếp phần còn dở", "Rớt mạng hay tắt app thì lần sau chạy tiếp từ chỗ đó."],
        ["Soi file trước khi bung", "File nén có đường dẫn lạ, muốn ghi ra ngoài thư mục, sẽ bị chặn."],
        ["Không ghi đè nhầm", "Mỗi lần giải nén nằm trong thư mục con riêng, trùng tên thì thêm số."],
        ["Tính trước dung lượng", "App kiểm tra chỗ trống cho cả file ZIP lẫn phần sau khi giải nén."],
      ],
    },
    {
      id: "photos",
      shot: "copy-selected",
      title: "Lọc ảnh khách chọn",
      text: "Dán danh sách tên ảnh khách gửi, app gom đúng file RAW vào một thư mục. Không cần mạng.",
      facts: [["23", "định dạng RAW"], ["20.000", "tên mỗi lần"]],
      points: [
        ["Dán kiểu nào cũng được", "Cách nhau bằng dấu phẩy, dấu cách hay xuống dòng, hoặc mở file .txt."],
        ["Tìm cả thư mục con", "Không phân biệt hoa thường, đuôi file khác nhau vẫn khớp."],
        ["Lấy đúng thứ cần", "Chỉ RAW, RAW kèm XMP, hoặc mọi file trùng tên."],
        ["Báo tên bị thiếu", "Copy danh sách tên không tìm thấy để hỏi lại khách. Ảnh gốc vẫn nằm nguyên."],
      ],
    },
    {
      id: "watch",
      shot: "track-folder",
      title: "Render xong tự tải lên",
      text: "Chỉ cho app thư mục xuất file. File nào ghi xong là được đưa lên Drive, từng file một.",
      facts: [["1–10 giây", "chờ file ghi xong"], ["30 giây", "không có file mới thì dừng"]],
      points: [
        ["Không gửi file dở dang", "App đợi dung lượng ngừng thay đổi rồi mới tải, bỏ qua .tmp và .part."],
        ["Chọn loại file", "jpg, jpeg, png, mp4, mov. Theo dõi luôn cả thư mục con."],
        ["Có link từ đầu", "Copy link thư mục Drive ngay khi bắt đầu theo dõi."],
        ["Xong thì mở chia sẻ", "Khi tải hết, ai có link đều xem được thư mục đích. Hãy chọn thư mục dành để chia sẻ."],
      ],
    },
  ],
  control: {
    title: "Cứ để đó, nó tự lo",
    text: "Mọi việc nằm chung một hàng đợi. Bạn xem tiến trình, tạm dừng hay chạy lại từng việc lúc nào cũng được.",
    points: [
      ["Rớt mạng thì đợi", "Tác vụ chuyển sang chờ mạng, có lại là chạy tiếp."],
      ["Tắt máy vẫn nhớ", "Mở lại app, những việc đang dở được khôi phục."],
      ["Chạy ngầm dưới khay", "Đóng cửa sổ vẫn chạy. Có nút tạm dừng và chạy lại tất cả."],
      ["Xong thì báo", "Thông báo của Windows cho biết việc nào xong, việc nào lỗi."],
      ["Có nhật ký", "Mỗi tác vụ lưu lại từng bước để tra khi cần."],
      ["Bản mới tự báo", "Gói cập nhật được kiểm tra chữ ký, bạn chọn lúc cài."],
    ],
  },
  settings: {
    title: "Chỉnh theo cách bạn làm",
    rows: [
      ["Tác vụ cùng lúc", "1–10"],
      ["Khi giới hạn băng thông", "10 / 25 Mbps"],
      ["Giao diện", "Sáng, tối, theo Windows"],
      ["Ngôn ngữ", "Việt, Anh"],
      ["Khởi động cùng Windows", "Bật / tắt"],
      ["Dọn file ZIP tạm", "Một nút"],
    ],
  },
  ctaTitle: "Thử với bộ file tiếp theo của bạn",
};

export type Features = typeof featuresVi;
