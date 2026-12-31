import { ArrowLeft, ExternalLink } from 'lucide-react';

interface StaticPageProps {
  onNavigate: (route: string) => void;
}

export function ContactPage({ onNavigate }: StaticPageProps) {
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

      <h1>Liên hệ &amp; Đóng góp</h1>
      <p className="prose-lead">
        GitHub Pulse là dự án mã nguồn mở. Mọi ý kiến đóng góp, báo lỗi hoặc đề xuất tính năng mới đều được hoan nghênh trực tiếp trên GitHub.
      </p>

      <div className="contact-cards">
        <div className="notice-box">
          <strong>Mã nguồn dự án</strong>
          <p style={{ margin: '6px 0 12px' }}>
            Xem mã nguồn, lịch sử cập nhật dữ liệu và cấu hình tự động hóa trên GitHub.
          </p>
          <a
            className="btn"
            href="https://github.com/iamtee999-sketch/github-trending-news"
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={15} />
            <span>Mở Repository GitHub</span>
          </a>
        </div>

        <div className="notice-box">
          <strong>Báo lỗi &amp; Đề xuất tính năng</strong>
          <p style={{ margin: '6px 0 12px' }}>
            Gửi yêu cầu cải tiến giao diện, bộ lọc hoặc báo lỗi dữ liệu qua mục GitHub Issues.
          </p>
          <a
            className="btn"
            href="https://github.com/iamtee999-sketch/github-trending-news/issues"
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={15} />
            <span>Tạo Issue mới</span>
          </a>
        </div>
      </div>
    </article>
  );
}
