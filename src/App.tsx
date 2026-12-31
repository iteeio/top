import { useEffect, useMemo, useState } from 'react';
import { Calendar, Search } from 'lucide-react';
import type { User } from 'firebase/auth';
import { logout, subscribeAuth } from './lib/firebase';
import type { ArchiveIndex, DailyDigest, RankingPeriod, RepoNewsItem } from './types/news';
import { Header } from './components/Header';
import { AuthModal } from './components/AuthModal';
import { RepoCard } from './components/RepoCard';
import { RepoDetailModal } from './components/RepoDetailModal';

const PERIOD_TABS: { key: RankingPeriod; label: string }[] = [
  { key: 'daily', label: 'Top 20 Ngày' },
  { key: 'weekly', label: 'Top 20 Tuần' },
  { key: 'monthly', label: 'Top 20 Tháng' },
  { key: 'yearly', label: 'Top 20 Năm' },
];

function getBookmarkStorageKey(user: User | null) {
  return user ? `gh_pulse_bookmarks_${user.uid}` : 'gh_pulse_bookmarks_guest';
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [activePeriod, setActivePeriod] = useState<RankingPeriod>('daily');
  const [digest, setDigest] = useState<DailyDigest | null>(null);
  const [archiveDates, setArchiveDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('latest');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('ALL');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [selectedRepo, setSelectedRepo] = useState<RepoNewsItem | null>(null);

  useEffect(() => {
    return subscribeAuth((nextUser) => {
      setUser(nextUser);
    });
  }, []);

  useEffect(() => {
    const key = getBookmarkStorageKey(user);
    try {
      const raw = localStorage.getItem(key);
      setBookmarks(raw ? JSON.parse(raw) : []);
    } catch {
      setBookmarks([]);
    }
  }, [user]);

  useEffect(() => {
    fetch('./data/index.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ArchiveIndex | null) => {
        if (data?.dates) setArchiveDates(data.dates);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError('');

    const url = selectedDate === 'latest' ? './data/latest.json' : `./data/archive/${selectedDate}.json`;
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Không tải được dữ liệu (${res.status})`);
        return res.json();
      })
      .then((data: DailyDigest) => {
        if (!cancelled) {
          setDigest(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Lỗi tải dữ liệu bản tin.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

  function toggleBookmark(fullName: string) {
    setBookmarks((prev) => {
      const next = prev.includes(fullName)
        ? prev.filter((item) => item !== fullName)
        : [...prev, fullName];
      localStorage.setItem(getBookmarkStorageKey(user), JSON.stringify(next));
      return next;
    });
  }

  const currentItems = useMemo(() => {
    if (!digest) return [];
    return digest.periods[activePeriod] || [];
  }, [digest, activePeriod]);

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
      if (showSavedOnly && !bookmarks.includes(item.fullName)) return false;
      if (selectedLanguage !== 'ALL' && item.language !== selectedLanguage) return false;
      if (q) {
        const hay = `${item.fullName} ${item.headline} ${item.summary} ${item.description} ${item.language}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [currentItems, searchQuery, selectedLanguage, showSavedOnly, bookmarks]);

  const formattedUpdated = digest?.generatedAt
    ? new Date(digest.generatedAt).toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : '';

  return (
    <>
      <Header
        user={user}
        bookmarkCount={bookmarks.length}
        showSavedOnly={showSavedOnly}
        onToggleSavedOnly={() => setShowSavedOnly((v) => !v)}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={() => logout()}
      />

      <main className="container">
        <section className="masthead">
          <div className="masthead-top">
            <div>
              <h1>Bảng xếp hạng Top 20 GitHub</h1>
              <p>
                Tổng hợp tự động mỗi ngày các dự án mã nguồn mở tăng trưởng sao nổi bật nhất theo Ngày, Tuần, Tháng và Năm.
              </p>
            </div>
            <div className="meta-strip">
              {formattedUpdated && <span>Cập nhật: {formattedUpdated}</span>}
              {digest && (
                <span>· {digest.aiEnabled ? 'Biên tập AI (Gemini)' : 'Dữ liệu chuẩn GitHub API'}</span>
              )}
            </div>
          </div>
        </section>

        <section className="controls-bar">
          <div className="period-tabs" role="tablist" aria-label="Khoảng thời gian xếp hạng">
            {PERIOD_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activePeriod === tab.key}
                className={`tab-btn ${activePeriod === tab.key ? 'active' : ''}`}
                onClick={() => {
                  setActivePeriod(tab.key);
                  setSelectedLanguage('ALL');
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
                  onChange={(e) => setSelectedDate(e.target.value)}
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
          <div className="empty-state">Đang tải bản tin xếp hạng...</div>
        ) : loadError ? (
          <div className="empty-state">{loadError}</div>
        ) : filteredItems.length === 0 ? (
          <div className="empty-state">
            Không có dự án nào phù hợp với bộ lọc hiện tại.
          </div>
        ) : (
          <section className="ranking-list">
            {filteredItems.map((item) => (
              <RepoCard
                key={`${activePeriod}-${item.fullName}`}
                item={item}
                isBookmarked={bookmarks.includes(item.fullName)}
                onToggleBookmark={toggleBookmark}
                onSelect={setSelectedRepo}
              />
            ))}
          </section>
        )}

        <footer className="site-footer">
          <span>GitHub Pulse — Tự động cập nhật hàng ngày qua GitHub Actions &amp; Antigravity</span>
          <span>Nguồn dữ liệu: GitHub Search API</span>
        </footer>
      </main>

      {authModalOpen && <AuthModal onClose={() => setAuthModalOpen(false)} />}
      {selectedRepo && <RepoDetailModal item={selectedRepo} onClose={() => setSelectedRepo(null)} />}
    </>
  );
}
