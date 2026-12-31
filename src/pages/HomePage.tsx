import { ArrowRight, Calendar, Star } from 'lucide-react';
import type { DailyDigest, RankingPeriod, RepoNewsItem } from '../types/news';

interface HomePageProps {
  digest: DailyDigest | null;
  loading: boolean;
  loadError: string;
  onNavigate: (route: string) => void;
  onSelectRepo: (item: RepoNewsItem) => void;
}

const SECTIONS: { key: RankingPeriod; title: string; subtitle: string }[] = [
  {
    key: 'daily',
    title: 'Top 20 Ngày',
    subtitle: 'Các dự án mới ra mắt và bùng nổ sao nhanh nhất trong 24 giờ qua.',
  },
  {
    key: 'weekly',
    title: 'Top 20 Tuần',
    subtitle: 'Những công cụ và mã nguồn mở được cộng đồng quan tâm nhất 7 ngày qua.',
  },
  {
    key: 'monthly',
    title: 'Top 20 Tháng',
    subtitle: 'Xu hướng công nghệ nổi bật dẫn đầu lượng sao trong 30 ngày gần nhất.',
  },
  {
    key: 'yearly',
    title: 'Top 20 Năm',
    subtitle: 'Các dự án có sức ảnh hưởng lớn nhất trên GitHub trong 12 tháng qua.',
  },
];

export function HomePage({ digest, loading, loadError, onNavigate, onSelectRepo }: HomePageProps) {
  const formattedUpdated = digest?.generatedAt
    ? new Date(digest.generatedAt).toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : '';

  const featuredDaily = digest?.periods.daily.slice(0, 3) || [];

  return (
    <>
      <section className="masthead">
        <div className="masthead-top">
          <div>
            <h1>Tin tức Mã nguồn mở GitHub mỗi ngày</h1>
            <p>
              Tự động rà soát, tổng hợp và xếp hạng Top 20 dự án nhiều sao nhất trên GitHub theo Ngày, Tuần, Tháng và Năm.
            </p>
          </div>
          <div className="meta-strip">
            {formattedUpdated && (
              <span className="stat-item">
                <Calendar size={14} />
                Cập nhật: {formattedUpdated}
              </span>
            )}
          </div>
        </div>
      </section>

      {loading ? (
        <div className="empty-state">Đang tải bản tin hôm nay...</div>
      ) : loadError ? (
        <div className="empty-state">{loadError}</div>
      ) : (
        <>
          {featuredDaily.length > 0 && (
            <section className="home-section">
              <div className="section-head">
                <h2>Tiêu điểm hôm nay</h2>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => onNavigate('#/top/daily')}
                >
                  <span>Xem đủ Top 20 Ngày</span>
                  <ArrowRight size={15} />
                </button>
              </div>

              <div className="featured-grid">
                {featuredDaily.map((item) => (
                  <article
                    key={item.fullName}
                    className="featured-card"
                    onClick={() => onSelectRepo(item)}
                  >
                    <div className="repo-kicker">
                      <span className="rank-badge">#{String(item.rank).padStart(2, '0')}</span>
                      <span className="category-tag">{item.category}</span>
                      <span>{item.language}</span>
                    </div>
                    <h3 className="featured-title">{item.headline}</h3>
                    <p className="featured-summary">{item.summary}</p>
                    <div className="repo-stats" style={{ marginTop: 'auto' }}>
                      <span className="stat-item">
                        <Star size={14} />
                        <strong>{item.stars.toLocaleString('vi-VN')}</strong>
                      </span>
                      <span className="stat-item">{item.fullName}</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          <section className="home-section">
            <div className="section-head">
              <h2>Các chuyên mục bảng xếp hạng</h2>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-soft)' }}>
                Chọn một chuyên mục để đọc trọn bộ Top 20 bài đăng
              </span>
            </div>

            <div className="digest-grid">
              {SECTIONS.map((sec) => {
                const list = digest?.periods[sec.key] || [];
                const preview = list.slice(0, 3);
                return (
                  <div key={sec.key} className="digest-card">
                    <div className="digest-card-head">
                      <div>
                        <h3>{sec.title}</h3>
                        <p>{sec.subtitle}</p>
                      </div>
                      <span className="count-pill">{list.length} dự án</span>
                    </div>

                    <ul className="preview-list">
                      {preview.map((repo) => (
                        <li key={repo.fullName}>
                          <button
                            type="button"
                            className="preview-item-btn"
                            onClick={() => onSelectRepo(repo)}
                          >
                            <span className="preview-rank">#{repo.rank}</span>
                            <span className="preview-name">{repo.fullName}</span>
                            <span className="preview-stars">
                              <Star size={12} />
                              {repo.stars.toLocaleString('vi-VN')}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      className="btn"
                      style={{ width: '100%', marginTop: 14 }}
                      onClick={() => onNavigate(`#/top/${sec.key}`)}
                    >
                      <span>Đọc bài đăng {sec.title}</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </>
  );
}
