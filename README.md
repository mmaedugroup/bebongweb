# 🏰 Lâu Đài Phép Thuật của Bé Bông

Ứng dụng học mà chơi dành riêng cho bé gái 5 tuổi (Bé Bông), tối ưu cho **máy tính bảng Android**, **điện thoại Android** và **Laptop**.

## ✨ Tính năng nổi bật
- **🔤 Chữ Cái Diệu Kỳ (Tiếng Việt):** Làm quen 29 chữ cái qua giọng đọc tiếng Việt, chọn chữ theo hình, ghép từ đơn giản và Bảng 29 Chữ Biết Nói.
- **🐰 Khu Vườn Toán Học:** Chạm đếm từng hình phát âm 1..N, so sánh nhiều hơn – ít hơn, cộng trừ trực quan bằng hình ảnh.
- **🗣️ Tiếng Anh Cùng Thỏ (Ngữ điệu tự nhiên):** Nghe mẫu câu vui nhộn kiểu đời thường & luyện nói theo Micro cầu vồng với lời khen khích lệ (không phạt lỗi).
- **👗 Phòng Công Chúa & Khu Vườn Phép Thuật:** Đổi đá quý (`💎`) mở khóa váy công chúa, đuôi nàng tiên cá, vương miện, Mèo Máy Xanh, Thỏ Bông, Kỳ Lân và kéo thả sticker trang trí khu vườn.
- **🎬 Rạp Phim Like Nastya Tự Tắt:** Đủ sao (`⭐`) mới mở khóa. Tích hợp sẵn nhiều kênh/playlist **Like Nastya tiếng Anh** + **Super Simple Songs**. Hết giờ tự động đóng lại ngay!
- **🛡️ Bảo vệ mắt & Thời gian chuẩn WHO/AAP:** Mặc định tổng màn hình 45 phút/ngày, nhắc nghỉ mắt 20 giây, lọc ánh sáng xanh dịu mắt, tự khóa giờ đi ngủ 20:30. Ba mẹ mở khóa bằng mã PIN (mặc định `1234`) để tùy chỉnh linh động & thêm link YouTube bất kỳ.
- **☁️ Đồng bộ 3 thiết bị + Cài thành App (PWA):** Hỗ trợ đồng bộ tự động qua Firebase Realtime Database miễn phí hoặc sao lưu file JSON.

## 🚀 Cách chạy trên máy tính
```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5173`.

## 📱 Mở trên Máy tính bảng Android & Điện thoại cùng Wi-Fi
1. Chạy `npm run dev` trên laptop (đã bật `host: true`).
2. Xem địa chỉ `Network: http://192.168.x.x:5173` hiện trên terminal.
3. Mở Chrome trên máy tính bảng/điện thoại Android cùng Wi-Fi và truy cập địa chỉ đó.
4. Bấm dấu **⋮** trên Chrome → **Thêm vào Màn hình chính / Cài đặt ứng dụng** để bé dùng toàn màn hình như app thật.

## 🌐 Đưa lên mạng miễn phí (Vercel / Netlify) & Đồng bộ 3 thiết bị
- Đưa thư mục này lên **Vercel** hoặc **Netlify** (miễn phí) để có link dùng mọi lúc mọi nơi.
- Để tự động đồng bộ điểm sao, váy công chúa và giới hạn thời gian giữa **Tablet Android – Điện thoại – Laptop**:
  1. Tạo 1 project miễn phí trên [Firebase Console](https://console.firebase.google.com/).
  2. Vào **Realtime Database** → **Create Database**.
  3. Mở **Ba Mẹ** (PIN `1234`) → tab **Đồng Bộ 3 Thiết Bị** → dán URL Database và đặt cùng **Mã Gia Đình** trên cả 3 máy.
