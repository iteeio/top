import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { logout, subscribeAuth } from './lib/firebase';
import type { ArchiveIndex, DailyDigest, RankingPeriod, RepoNewsItem } from './types/news';
import { Header } from './components/Header';
import { AuthModal } from './components/AuthModal';
import { RepoDetailModal } from './components/RepoDetailModal';
import { HomePage } from './pages/HomePage';
import { RankingPage } from './pages/RankingPage';
import { SavedPage } from './pages/SavedPage';
import { AboutPage } from './pages/AboutPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ContactPage } from './pages/ContactPage';

function getBookmarkStorageKey(user: User | null) {
  return user ? `gh_pulse_bookmarks_${user.uid}` : 'gh_pulse_bookmarks_guest';
}

function getCurrentHashRoute(): string {
  const hash = window.location.hash;
  if (!hash || hash === '#') return '#/';
  return hash;
}

export default function App() {
  const [route, setRoute] = useState<string>(getCurrentHashRoute);
  const [user, setUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [digest, setDigest] = useState<DailyDigest | null>(null);
  const [archiveDates, setArchiveDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('latest');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [selectedRepo, setSelectedRepo] = useState<RepoNewsItem | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getCurrentHashRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    return subscribeAuth((nextUser) => setUser(nextUser));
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

  function navigate(nextRoute: string) {
    if (window.location.hash !== nextRoute) {
      window.location.hash = nextRoute;
    } else {
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function toggleBookmark(fullName: string) {
    setBookmarks((prev) => {
      const next = prev.includes(fullName)
        ? prev.filter((item) => item !== fullName)
        : [...prev, fullName];
      localStorage.setItem(getBookmarkStorageKey(user), JSON.stringify(next));
      return next;
    });
  }

  function renderPage() {
    if (route.startsWith('#/top/')) {
      const periodKey = route.replace('#/top/', '') as RankingPeriod;
      const validPeriods: RankingPeriod[] = ['daily', 'weekly', 'monthly', 'yearly'];
      const period = validPeriods.includes(periodKey) ? periodKey : 'daily';
      return (
        <RankingPage
          period={period}
          digest={digest}
          archiveDates={archiveDates}
          selectedDate={selectedDate}
          onChangeDate={setSelectedDate}
          loading={loading}
          loadError={loadError}
          bookmarks={bookmarks}
          onToggleBookmark={toggleBookmark}
          onSelectRepo={setSelectedRepo}
          onNavigate={navigate}
        />
      );
    }

    if (route === '#/saved') {
      return (
        <SavedPage
          digest={digest}
          bookmarks={bookmarks}
          onToggleBookmark={toggleBookmark}
          onSelectRepo={setSelectedRepo}
          onNavigate={navigate}
        />
      );
    }

    if (route === '#/about') return <AboutPage onNavigate={navigate} />;
    if (route === '#/privacy') return <PrivacyPage onNavigate={navigate} />;
    if (route === '#/contact') return <ContactPage onNavigate={navigate} />;

    return (
      <HomePage
        digest={digest}
        loading={loading}
        loadError={loadError}
        onNavigate={navigate}
        onSelectRepo={setSelectedRepo}
      />
    );
  }

  return (
    <>
      <Header
        currentRoute={route}
        user={user}
        bookmarkCount={bookmarks.length}
        onNavigate={navigate}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={() => logout()}
      />

      <main className="container">{renderPage()}</main>

      <div className="container">
        <footer className="site-footer">
          <div>
            <strong>GitHub Pulse</strong> — Tự động tổng hợp Top 20 GitHub mỗi ngày.
          </div>
          <nav className="footer-links" aria-label="Liên kết chân trang">
            <button type="button" className="footer-link" onClick={() => navigate('#/about')}>
              Giới thiệu
            </button>
            <button type="button" className="footer-link" onClick={() => navigate('#/privacy')}>
              Chính sách bảo mật
            </button>
            <button type="button" className="footer-link" onClick={() => navigate('#/contact')}>
              Liên hệ &amp; Đóng góp
            </button>
          </nav>
        </footer>
      </div>

      {authModalOpen && <AuthModal onClose={() => setAuthModalOpen(false)} />}
      {selectedRepo && <RepoDetailModal item={selectedRepo} onClose={() => setSelectedRepo(null)} />}
    </>
  );
}
