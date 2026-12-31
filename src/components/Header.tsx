import { Bookmark, LogIn, LogOut } from 'lucide-react';
import type { User } from 'firebase/auth';

interface HeaderProps {
  user: User | null;
  bookmarkCount: number;
  showSavedOnly: boolean;
  onToggleSavedOnly: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export function Header({
  user,
  bookmarkCount,
  showSavedOnly,
  onToggleSavedOnly,
  onOpenAuth,
  onLogout,
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand">
          <span className="brand-mark">GP</span>
          <span>GitHub Pulse</span>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className={`btn ${showSavedOnly ? 'bookmark-active' : ''}`}
            onClick={onToggleSavedOnly}
            title="Xem danh sách dự án đã lưu"
          >
            <Bookmark size={15} />
            <span>Đã lưu ({bookmarkCount})</span>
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
                <span>{user.displayName || user.email || 'Tài khoản'}</span>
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
        </div>
      </div>
    </header>
  );
}
