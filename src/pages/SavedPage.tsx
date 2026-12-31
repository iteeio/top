import { useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { DailyDigest, RepoNewsItem } from '../types/news';
import { RepoCard } from '../components/RepoCard';

interface SavedPageProps {
  digest: DailyDigest | null;
  bookmarks: string[];
  onToggleBookmark: (fullName: string) => void;
  onSelectRepo: (item: RepoNewsItem) => void;
  onNavigate: (route: string) => void;
}

export function SavedPage({
  digest,
  bookmarks,
  onToggleBookmark,
  onSelectRepo,
  onNavigate,
}: SavedPageProps) {
  const savedRepos = useMemo(() => {
    if (!digest || bookmarks.length === 0) return [];
    const seen = new Set<string>();
    const results: RepoNewsItem[] = [];
    const allPeriods = [
      ...digest.periods.daily,
      ...digest.periods.weekly,
      ...digest.periods.monthly,
      ...digest.periods.yearly,
    ];
    for (const item of allPeriods) {
      if (bookmarks.includes(item.fullName) && !seen.has(item.fullName)) {
        seen.add(item.fullName);
        results.push(item);
      }
    }
    return results;
  }, [digest, bookmarks]);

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
        <h1>Dự án đã lưu ({savedRepos.length})</h1>
        <p>Danh sách các repository bạn đã đánh dấu để xem lại nhanh.</p>
      </section>

      {savedRepos.length === 0 ? (
        <div className="empty-state">
          Bạn chưa lưu dự án nào. Hãy vào các mục Top 20 và bấm biểu tượng đánh dấu để lưu lại.
        </div>
      ) : (
        <section className="ranking-list">
          {savedRepos.map((item, idx) => (
            <RepoCard
              key={item.fullName}
              item={{ ...item, rank: idx + 1 }}
              isBookmarked={true}
              onToggleBookmark={onToggleBookmark}
              onSelect={onSelectRepo}
            />
          ))}
        </section>
      )}
    </>
  );
}
