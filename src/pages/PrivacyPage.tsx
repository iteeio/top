import { ArrowLeft } from 'lucide-react';

interface StaticPageProps {
  onNavigate: (route: string) => void;
}

export function PrivacyPage({ onNavigate }: StaticPageProps) {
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

      <h1>Chính sách bảo mật</h1>
      <p className="prose-lead">
        GitHub Pulse tôn trọng quyền riêng tư của người dùng và chỉ sử dụng thông tin tối thiểu cần thiết để vận hành tính năng đăng nhập.
      </p>

      <h2>1. Thông tin đăng nhập</h2>
      <p>
        Khi bạn chọn đăng nhập bằng tài khoản Google hoặc GitHub, quá trình xác thực được xử lý an toàn thông qua <strong>Firebase Authentication</strong>. Ứng dụng chỉ hiển thị tên, email và ảnh đại diện công khai của bạn trên giao diện để nhận diện phiên đăng nhập.
      </p>

      <h2>2. Dữ liệu đánh dấu (Bookmark)</h2>
      <p>
        Danh sách dự án bạn lưu được lưu cục bộ trong <code>localStorage</code> của trình duyệt gắn với mã định danh tài khoản. Chúng tôi không bán, chia sẻ hay chuyển giao dữ liệu người dùng cho bên thứ ba.
      </p>

      <h2>3. Mã nguồn mở</h2>
      <p>
        Toàn bộ mã nguồn của website được công khai trên GitHub để cộng đồng có thể kiểm tra và xác minh tính minh bạch.
      </p>
    </article>
  );
}
