# GitHub Pulse — Tin tức Top 20 App GitHub mỗi ngày

Ứng dụng tin tức công nghệ tĩnh (static web app) triển khai trên **GitHub Pages**, tự động tổng hợp **Top 20 dự án nhiều sao nhất trên GitHub** theo 4 mục (**Ngày / Tuần / Tháng / Năm**), dùng **Gemini API** tóm tắt tin tức tiếng Việt và hỗ trợ đăng nhập **GitHub & Google** qua **Firebase Auth**.

## Tính năng chính

- **4 bảng xếp hạng Top 20:** Ngày, Tuần, Tháng và Năm, lưu trữ dạng JSON trong `public/data/`.
- **Tự động cập nhật hàng ngày:** GitHub Actions chạy lúc `07:30` sáng (giờ Việt Nam) mỗi ngày để cào dữ liệu mới, gọi Gemini viết tóm tắt tiếng Việt, commit vào repo và tự động deploy lại GitHub Pages.
- **Lưu trữ lịch sử bản tin:** Lưu bản tin theo từng ngày trong `public/data/archive/YYYY-MM-DD.json`.
- **Đăng nhập GitHub & Google:** Sử dụng Firebase Auth (miễn phí, chạy trực tiếp trên GitHub Pages không cần backend). Người dùng đăng nhập có thể lưu danh sách dự án yêu thích riêng.
- **Hỗ trợ Antigravity rà soát bổ sung:** Có thể chạy `npm run fetch:news` bất cứ lúc nào từ máy hoặc qua lịch `/schedule` của Antigravity.

## Hướng dẫn cài đặt & triển khai lên GitHub

### 1. Chạy thử trên máy (Local)

```bash
npm install
npm run fetch:news
npm run dev
```

### 2. Bật đăng nhập GitHub & Google (Firebase Auth)

1. Tạo project miễn phí tại [Firebase Console](https://console.firebase.google.com/).
2. Vào **Authentication → Sign-in method**, bật **Google** và **GitHub** (với GitHub cần tạo OAuth App tại GitHub Developer Settings và dán Callback URL mà Firebase cung cấp).
3. Vào **Authentication → Settings → Authorized domains**, thêm domain GitHub Pages của bạn (ví dụ: `<username>.github.io`).
4. Lấy 6 thông số cấu hình Web App (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).

### 3. Cấu hình GitHub Repository & GitHub Pages

1. Push toàn bộ thư mục dự án lên một repository mới trên GitHub (nhánh `main`).
2. Vào **Settings → Pages → Source**, chọn **GitHub Actions**.
3. Vào **Settings → Secrets and variables → Actions → Repository secrets**, thêm các secret:
   - `GEMINI_API_KEY`: API key lấy tại [Google AI Studio](https://aistudio.google.com/apikey) (nếu chưa có, app vẫn tự động chạy với tóm tắt chuẩn từ GitHub API).
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
4. Vào tab **Actions**, chạy thử workflow **Daily GitHub Trending Update** để kiểm tra.
