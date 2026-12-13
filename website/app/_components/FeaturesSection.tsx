import AppShot from "./AppShot";

const features = [
  {
    title: "Nén và tải lên",
    lead: "Chọn thư mục, chọn nơi lưu trên Drive, bấm một lần.",
    points: [
      "Nén ZIP bằng 7-Zip có sẵn trên máy, kiểm tra dung lượng trống trước khi nén.",
      "Tạo link chia sẻ khi tải xong (tắt được nếu bạn muốn giữ riêng tư).",
      "ZIP tạm tự xoá sau khi tải lên thành công.",
    ],
    shot: "compress-upload",
    alt: "Form Compress & upload với thư mục nguồn và thư mục đích trên Drive",
  },
  {
    title: "Tải về và giải nén",
    lead: "Dán link hoặc file ID của ZIP trên Google Drive.",
    points: [
      "Đứt mạng giữa chừng thì tải tiếp từ chỗ đang dở.",
      "Chặn đường dẫn không an toàn bên trong file nén trước khi giải nén.",
      "Giải nén vào thư mục con mới rồi tự mở thư mục đó.",
    ],
    shot: "download-extract",
    alt: "Form Download & extract với ô dán link Google Drive",
  },
  {
    title: "Lọc ảnh khách đã chọn",
    lead: "Dán danh sách tên ảnh, FileForge gom đúng file RAW tương ứng.",
    points: [
      "Tìm cả trong thư mục con, lấy kèm file XMP nếu cần.",
      "Báo những tên không tìm thấy để bạn hỏi lại khách.",
      "Chỉ sao chép. Ảnh gốc không bị di chuyển, sửa hay xoá.",
    ],
    shot: "copy-selected",
    alt: "Màn hình Copy selected photos với ô nhập danh sách tên ảnh",
  },
  {
    title: "Theo dõi thư mục",
    lead: "File render xong là tự vào hàng đợi tải lên.",
    points: [
      "Chỉ lấy file khi dung lượng đã ngừng thay đổi (chờ 1–10 giây).",
      "Chọn đuôi file cần lấy: jpg, jpeg, png, mp4, mov.",
      "Sau 30 giây không có file mới, tải nốt hàng đợi rồi chia sẻ thư mục đích.",
    ],
    shot: "track-folder",
    alt: "Màn hình Track folder cấu hình thư mục theo dõi",
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto max-w-[1240px]">
        <h2 className="max-w-2xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
          Bốn việc lặp đi lặp lại, giờ để máy làm
        </h2>
        <div className="mt-14 space-y-20 md:space-y-28">
          {features.map((feature, index) => (
            <article key={feature.title} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <div className={`lg:col-span-4 ${index % 2 ? "lg:order-2" : ""}`}>
                <h3 className="text-2xl font-semibold tracking-tight">{feature.title}</h3>
                <p className="mt-3 text-[17px] leading-relaxed text-ink/70">{feature.lead}</p>
                <ul className="mt-6 space-y-3 border-t border-ink/10 pt-6">
                  {feature.points.map((point) => (
                    <li key={point} className="flex gap-3 text-[15px] leading-relaxed text-ink/80">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-pine" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl bg-mist p-3 sm:p-8 lg:col-span-8">
                <AppShot name={feature.shot} alt={feature.alt} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
