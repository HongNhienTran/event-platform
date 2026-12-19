# AGENTS.md — Brotherhood Workspace

## Tổng quan dự án
Dự án **Brotherhood** gồm hai ứng dụng web độc lập tại root, dùng chung một cơ sở dữ liệu Supabase:
- `web/` (**BrotherhoodEvent** — Next.js App Router + TypeScript + Tailwind CSS): website công khai của công ty tổ chức sự kiện (chỉ cung cấp thông tin, SSG/ISR, SEO).
- `admin/` (**BrotherhoodAdmin** — Vite + React + TypeScript + Tailwind CSS): website quản trị nội dung.

## Cấu trúc thư mục
```
/
├─ web/                       # BrotherhoodEvent (Next.js App Router + TypeScript)
├─ admin/                     # BrotherhoodAdmin (Vite + React + TypeScript)
├─ doc/                       # Tài liệu kế hoạch, prompt và brotherhood_schema.sql
├─ stitch_brotherhood_event_agency_platform/  # Mẫu thiết kế giao diện chuẩn
├─ AGENTS.md
└─ .gitignore
```

## 8 Quy tắc bất biến
1. **Tuyệt đối không mockup dữ liệu.** Không seed, không hard-code danh sách dịch vụ/sự kiện/bài viết/kênh liên hệ/banner, không lorem ipsum, không tên công ty/số điện thoại/email/địa chỉ/con số thống kê/khách hàng/lời chứng thực bịa ra, không ảnh stock giả làm nội dung. Mọi dữ liệu động chỉ đến từ Supabase.
2. **Chưa có dữ liệu thì hiển thị trạng thái trống** bằng tiếng Việt, gọn và đúng phong cách giao diện (ví dụ: "Hiện chưa có dịch vụ nào", "Hiện chưa có sự kiện nào", "Chưa có bài viết nào").
3. **Văn bản cố định (tĩnh trong code)** chỉ gồm: nhãn giao diện, tiêu đề mục, nút bấm, và nội dung của các trang thiết kế sẵn (Về chúng tôi, phần giới thiệu ngắn ở Trang chủ) chép đúng theo chữ trong thiết kế. Không tự bịa nội dung giới thiệu công ty.
4. **Ảnh mặc định (fallback khi thiếu ảnh)** chỉ là tài nguyên trung tính trong code (nền gradient hoặc SVG theo bảng màu thiết kế), không phải ảnh sự kiện/dịch vụ giả. Chỉ có logo thương hiệu đặt trong `public/`.
5. **Nội dung nháp/lưu trữ không bao giờ xuất hiện ở website công khai** (RLS lo ở tầng database, code vẫn lọc thêm một lớp `is_published = true` hoặc `status = 'published'`).
6. **Chỉ tiếng Việt** (`<html lang="vi">`), giờ hiển thị theo `Asia/Ho_Chi_Minh`.
7. **Không commit khóa bí mật.** Website công khai chỉ dùng `VITE_SUPABASE_ANON_KEY`. Không dùng `service_role` ở `web/`.
8. **Không tự thêm tính năng ngoài tài liệu** (đăng ký sự kiện nội bộ, thanh toán, đăng nhập khách, đa ngôn ngữ...).
