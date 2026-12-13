const reliability = [
  ["Mất mạng không mất công", "Tác vụ chuyển sang chờ mạng và tự chạy tiếp từ phần đã truyền."],
  ["Token nằm trong Windows", "Lưu ở Windows Credential Manager, không ghi vào database."],
  ["Chạy ngầm dưới khay", "Đóng cửa sổ vẫn chạy, báo bằng thông báo Windows khi xong."],
  ["Nhiều tác vụ cùng lúc", "Đặt từ 1 đến 10 luồng, tạm dừng hoặc chạy lại từng tác vụ."],
];

const steps = [
  ["Cài đặt", "Tải file .exe và cài 7-Zip nếu máy chưa có. Ứng dụng tự tìm 7z.exe."],
  ["Kết nối Drive", "Vào Settings, bấm Connect Google Drive và đăng nhập trong trình duyệt."],
  ["Giao file", "Chọn thư mục, bấm Compress & upload, rồi copy link gửi đi."],
];

export default function HowItWorksSection() {
  return (
    <>
      <section className="bg-forest px-4 py-16 text-white sm:px-6 md:py-20">
        <div className="mx-auto grid max-w-[1240px] gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
          {reliability.map(([title, text]) => (
            <div key={title}>
              <h3 className="text-lg font-semibold text-mint">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/75">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="px-4 py-20 sm:px-6 md:py-28">
        <div className="mx-auto max-w-[1240px]">
          <h2 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
            Bắt đầu trong ba bước
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map(([title, text], index) => (
              <li key={title} className="border-t-2 border-pine pt-5">
                <span className="text-4xl font-semibold text-pine">{index + 1}</span>
                <h3 className="mt-3 text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink/70">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
