import { ArrowLeft } from 'lucide-react';

interface StaticPageProps {
  onNavigate: (route: string) => void;
}

export function AboutPage({ onNavigate }: StaticPageProps) {
  return (
    <article className="prose-page">
      <button
        type="button"
        className="link-btn"
        style={{ marginBottom: 12 }}
        onClick={() => onNavigate('#/')}
      >
        <ArrowLeft size={15} />
        <span>Quay lại Trang chủ</span>
      </button>

      <h1>Giới thiệu về GitHub Pulse</h1>
      <p className="prose-lead">
        GitHub Pulse là trang tin tức tự động tổng hợp các dự án mã nguồn mở nổi bật nhất trên GitHub theo 4 khung thời gian: Ngày, Tuần, Tháng và Năm.
      </p>

      <h2>Cách hệ thống vận hành</h2>
      <ul>
        <li>
          <strong>Nguồn dữ liệu minh bạch:</strong> Dữ liệu được truy vấn trực tiếp từ GitHub Search API dựa trên số lượng sao (stars) của các repository mới tạo trong 1 ngày, 7 ngày, 30 ngày và 365 ngày gần nhất.
        </li>
        <li>
          <strong>Cập nhật tự động hàng ngày:</strong> Hệ thống chạy lịch tự động qua GitHub Actions và Antigravity để rà soát Top 20 mỗi ngày, lưu lịch sử theo từng ngày vào kho lưu trữ JSON.
        </li>
        <li>
          <strong>Tóm tắt tiếng Việt dễ đọc:</strong> Các dự án được phân loại chủ đề và biên tập tiêu đề, mô tả ngắn gọn giúp lập trình viên nắm bắt nhanh giá trị của từng công cụ.
        </li>
      </ul>

      <h2>Tài khoản &amp; Lưu trữ</h2>
      <p>
        Bạn có thể đọc toàn bộ bản tin hoàn toàn miễn phí mà không cần tài khoản. Khi đăng nhập bằng GitHub hoặc Google, danh sách dự án đã lưu (Bookmark) sẽ được quản lý riêng theo tài khoản của bạn.
      </p>
    </article>
  );
}
