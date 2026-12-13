"use client";

import { useState } from "react";
import AppShot from "./AppShot";

const screens = [
  { shot: "dashboard", label: "Dashboard", note: "Bốn lối tắt vào bốn công việc chính." },
  { shot: "tasks", label: "Tác vụ", note: "Lọc theo trạng thái, xem tiến trình và copy link." },
  { shot: "settings", label: "Cài đặt", note: "Kết nối Google Drive, 7-Zip và ngôn ngữ Việt / Anh." },
  { shot: "settings-dark", label: "Giao diện tối", note: "Số luồng tải, băng thông, khởi động cùng Windows." },
];

export default function ShowcaseSection() {
  const [active, setActive] = useState(0);
  const screen = screens[active];

  return (
    <section id="showcase" className="bg-mist px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto max-w-[1040px] text-center">
        <h2 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
          Gọn gàng như một ứng dụng Windows nên thế
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {screens.map((item, index) => (
            <button
              key={item.shot}
              type="button"
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              className={`h-11 cursor-pointer rounded-full px-5 text-sm font-medium ${
                index === active ? "bg-forest text-white" : "bg-white text-ink/70 hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="mt-4 min-h-12 text-[15px] text-ink/70">{screen.note}</p>
        <AppShot key={screen.shot} name={screen.shot} alt={`Màn hình ${screen.label}: ${screen.note}`} />
      </div>
    </section>
  );
}
