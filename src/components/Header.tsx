import { useState } from 'react';
import { Bookmark, LogIn, LogOut, Menu, X } from 'lucide-react';
import type { User } from 'firebase/auth';

interface HeaderProps {
  currentRoute: string;
  user: User | null;
  bookmarkCount: number;
  onNavigate: (route: string) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

const NAV_ITEMS = [
  { route: '#/', label: 'Trang chủ' },
  { route: '#/top/daily', label: 'Top Ngày' },
  { route: '#/top/weekly', label: 'Top Tuần' },
  { route: '#/top/monthly', label: 'Top Tháng' },
  { route: '#/top/yearly', label: 'Top Năm' },
  { route: '#/about', label: 'Giới thiệu' },
];

export function Header({
  currentRoute,
  user,
  bookmarkCount,
  onNavigate,
  onOpenAuth,
  onLogout,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleNav(route: string) {
    setMobileMenuOpen(false);
    onNavigate(route);
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="header-left">
          <button
            type="button"
            className="brand brand-btn"
            onClick={() => handleNav('#/')}
          >
            <span className="brand-mark">GP</span>
            <span>GitHub Pulse</span>
          </button>

          <nav className="main-nav" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const active =
                item.route === '#/'
                  ? currentRoute === '#/' || currentRoute === ''
                  : currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  className={`nav-link ${active ? 'active' : ''}`}
                  onClick={() => handleNav(item.route)}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className={`btn btn-saved ${currentRoute === '#/saved' ? 'bookmark-active' : ''}`}
            onClick={() => handleNav('#/saved')}
            title="Xem danh sách dự án đã lưu"
          >
            <Bookmark size={15} />
            <span className="saved-label">Đã lưu</span>
            {bookmarkCount > 0 && <span className="saved-badge">{bookmarkCount}</span>}
          </button>

          {user ? (
            <>
              <div className="user-chip" title={user.email || user.displayName || 'Người dùng'}>
                {user.photoURL && (
                  <img
                    className="user-avatar"
                    src={user.photoURL}
                    alt={user.displayName || 'Avatar'}
                    referrerPolicy="no-referrer"
                  />
                )}
                <span className="user-name">
                  {user.displayName || (user.email ? user.email.split('@')[0] : 'Tài khoản')}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-icon"
                onClick={onLogout}
                title="Đăng xuất"
                aria-label="Đăng xuất"
              >
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-primary" onClick={onOpenAuth}>
              <LogIn size={15} />
              <span>Đăng nhập</span>
            </button>
          )}

          <button
            type="button"
            className="btn btn-icon mobile-menu-btn"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav className="mobile-nav" aria-label="Điều hướng di động">
          <div className="container mobile-nav-inner">
            {NAV_ITEMS.map((item) => {
              const active =
                item.route === '#/'
                  ? currentRoute === '#/' || currentRoute === ''
                  : currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  className={`mobile-nav-link ${active ? 'active' : ''}`}
                  onClick={() => handleNav(item.route)}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
