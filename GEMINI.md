# Project Rules — Lâu Đài Phép Thuật Bé Bông (`bebongweb`)

## 1. Thông tin dự án & Môi trường
- **Repository:** `https://github.com/mmaedugroup/bebongweb.git` (nhánh chính: `main`)
- **Tác giả / Tài khoản GitHub:** `mmaedugroup@gmail.com`
- **Tech stack:** React 18, TypeScript, Vite, Tailwind CSS
- **Hosting:** Firebase Hosting (Project: `laudai-bebong`, Site: `be-bong`, URL: `https://be-bong.web.app`, Tài khoản Firebase: `huynhdangpgs@gmail.com`, thư mục build: `dist`)

## 2. Quy tắc bắt buộc sau MỖI phiên làm việc (End-of-Session Checklist)
Sau khi hoàn thành chỉnh sửa code trong mỗi phiên, **luôn luôn** thực hiện đầy đủ 4 bước sau trước khi kết thúc (nếu bước nào thiếu quyền/chưa đăng nhập thì báo rõ cho người dùng):

1. **Kiểm tra Build & TypeScript:**
   - Chạy `npm run build` (bao gồm `tsc && vite build`) và đảm bảo thoát mã `0`, không có lỗi.
2. **Commit & Push lên GitHub:**
   - Đảm bảo `git config user.email "mmaedugroup@gmail.com"` (cấu hình cục bộ cho repo nếu cần).
   - Chạy `git add -A`, `git commit -m "<mô tả ngắn gọn, rõ ràng>"`, và `git push origin main`.
3. **Deploy Hosting (Firebase Hosting):**
   - Đảm bảo đang dùng tài khoản `huynhdangpgs@gmail.com` (`firebase login:use huynhdangpgs@gmail.com` nếu cần).
   - Chạy `firebase deploy --only hosting` (sau khi đã build `dist/`) để cập nhật bản chạy thực tế lên `https://be-bong.web.app`.
4. **Kiểm tra chéo đồng bộ giữa thư mục máy & GitHub:**
   - Chạy `git status` → đảm bảo `working tree clean` (không còn file chưa commit/untracked ngoài `.gitignore`).
   - Chạy `git fetch origin` và `git rev-list --left-right --count HEAD...origin/main` → phải trả về `0\t0` (local và `origin/main` trùng khớp hoàn toàn).
   - Chạy `git diff --stat HEAD origin/main` → phải rỗng.

## 3. Quy tắc UX & Kỹ thuật cốt lõi của app Bé Bông
- **Hiển thị Tablet Auto-Fit:** Bé học chủ yếu trên tablet có thanh địa chỉ trình duyệt. Mọi màn hình học tập và xem phim của bé phải dùng khung `100dvh` kết hợp `ViewportFit` để tự động co giãn vừa khít màn hình, không phải cuộn dọc để thấy nút bên dưới.
- **Phát âm tiếng Anh:** Ưu tiên chấm nhanh, cơ chế chấm "thoáng" và khuyến khích theo 3 mức (Xuất sắc / Khá + nghe lại mẫu / Gần đúng + nghe chậm) để bé không bị nản.
- **Đọc đánh vần & phản hồi giọng nói:** Không được chuyển câu khi `SpeechSynthesis` chưa đọc xong; luôn giữ tham chiếu utterance và dùng fallback timeout động theo độ dài câu đọc.
- **Rạp phim YouTube:** Playlist phải nhúng qua `https://www.youtube.com/embed/videoseries?list=...&enablejsapi=1` gắn với `YT.Player` và tự động bỏ qua tập lỗi (`2`, `100`, `101`, `150`) để tránh lỗi `Invalid video id`.
