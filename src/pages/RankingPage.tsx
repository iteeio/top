import { useMemo, useState } from 'react';
import { ArrowLeft, Calendar, Search } from 'lucide-react';
import type { DailyDigest, RankingPeriod, RepoNewsItem } from '../types/news';
import { RepoCard } from '../components/RepoCard';

interface RankingPageProps {
  period: RankingPeriod;
  digest: DailyDigest | null;
  archiveDates: string[];
  selectedDate: string;
  onChangeDate: (date: string) => void;
  loading: boolean;
  loadError: string;
  bookmarks: string[];
  onToggleBookmark: (fullName: string) => void;
  onSelectRepo: (item: RepoNewsItem) => void;
  onNavigate: (route: string) => void;
}

const PERIOD_META: Record<RankingPeriod, { title: string; desc: string }> = {
  daily: {
    title: 'Top 20 GitHub Ngày',
    desc: 'Bảng xếp hạng 20 dự án mới nổi nhiều sao nhất trên GitHub trong 24 giờ qua.',
  },
  weekly: {
    title: 'Top 20 GitHub Tuần',
    desc: 'Bảng xếp hạng 20 dự án mã nguồn mở tăng trưởng sao tốt nhất trong 7 ngày qua.',
  },
  monthly: {
    title: 'Top 20 GitHub Tháng',
    desc: 'Bảng xếp hạng 20 dự án nổi bật nhất trên GitHub trong 30 ngày gần nhất.',
  },
  yearly: {
    title: 'Top 20 GitHub Năm',
    desc: 'Bảng xếp hạng 20 dự án có lượng sao cao nhất trong 365 ngày qua.',
  },
};

const PERIOD_TABS: { key: RankingPeriod; label: string }[] = [
  { key: 'daily', label: 'Top 20 Ngày' },
  { key: 'weekly', label: 'Top 20 Tuần' },
  { key: 'monthly', label: 'Top 20 Tháng' },
  { key: 'yearly', label: 'Top 20 Năm' },
];

export function RankingPage({
  period,
  digest,
  archiveDates,
  selectedDate,
  onChangeDate,
  loading,
  loadError,
  bookmarks,
  onToggleBookmark,
  onSelectRepo,
  onNavigate,
}: RankingPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('ALL');

  const meta = PERIOD_META[period];
  const currentItems = useMemo(() => digest?.periods[period] || [], [digest, period]);

  const availableLanguages = useMemo(() => {
    const set = new Set<string>();
    for (const item of currentItems) {
      if (item.language) set.add(item.language);
    }
    return Array.from(set).sort();
  }, [currentItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return currentItems.filter((item) => {
      if (selectedLanguage !== 'ALL' && item.language !== selectedLanguage) return false;
      if (q) {
        const hay = `${item.fullName} ${item.headline} ${item.summary} ${item.description} ${item.language}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [currentItems, searchQuery, selectedLanguage]);

  return (
    <>
      <section className="masthead">
        <button
          type="button"
          className="link-btn"
          style={{ marginBottom: 10 }}
          onClick={() => onNavigate('#/')}
        >
          <ArrowLeft size={15} />
          <span>Quay lại Trang chủ</span>
        </button>

        <div className="masthead-top">
          <div>
            <h1>{meta.title}</h1>
            <p>{meta.desc}</p>
          </div>
          {digest && (
            <div className="meta-strip">
              <span>Ngày dữ liệu: {digest.date}</span>
              <span>· {digest.aiEnabled ? 'Biên tập AI' : 'Dữ liệu chuẩn GitHub API'}</span>
            </div>
          )}
        </div>
      </section>

      <section className="controls-bar">
        <div className="period-tabs" role="tablist" aria-label="Chuyển chuyên mục bảng xếp hạng">
          {PERIOD_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={period === tab.key}
              className={`tab-btn ${period === tab.key ? 'active' : ''}`}
              onClick={() => {
                setSelectedLanguage('ALL');
                onNavigate(`#/top/${tab.key}`);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="filter-group">
          <div className="search-wrap">
            <Search size={15} />
            <input
              type="search"
              className="input"
              placeholder="Tìm dự án, từ khóa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="select"
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            aria-label="Lọc theo ngôn ngữ"
          >
            <option value="ALL">Mọi ngôn ngữ</option>
            {availableLanguages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          {archiveDates.length > 0 && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Calendar size={15} style={{ color: 'var(--text-soft)' }} />
              <select
                className="select"
                value={selectedDate}
                onChange={(e) => onChangeDate(e.target.value)}
                aria-label="Chọn ngày bản tin"
              >
                <option value="latest">Mới nhất</option>
                {archiveDates.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </section>

      {loading ? (
        <div className="empty-state">Đang tải bài đăng xếp hạng...</div>
      ) : loadError ? (
        <div className="empty-state">{loadError}</div>
      ) : filteredItems.length === 0 ? (
        <div className="empty-state">Không có dự án nào phù hợp với bộ lọc hiện tại.</div>
      ) : (
        <section className="ranking-list">
          {filteredItems.map((item) => (
            <RepoCard
              key={`${period}-${item.fullName}`}
              item={item}
              isBookmarked={bookmarks.includes(item.fullName)}
              onToggleBookmark={onToggleBookmark}
              onSelect={onSelectRepo}
            />
          ))}
        </section>
      )}
    </>
  );
}
