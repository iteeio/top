import { useState } from 'react';
import { X, Github } from 'lucide-react';
import { isFirebaseConfigured, loginWithGitHub, loginWithGoogle } from '../lib/firebase';

interface AuthModalProps {
  onClose: () => void;
}

export function AuthModal({ onClose }: AuthModalProps) {
  const [loading, setLoading] = useState<'google' | 'github' | null>(null);
  const [error, setError] = useState<string>('');

  async function handleLogin(provider: 'google' | 'github') {
    setError('');
    setLoading(provider);
    try {
      if (provider === 'google') {
        await loginWithGoogle();
      } else {
        await loginWithGitHub();
      }
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Đăng nhập thất bại. Vui lòng thử lại.';
      setError(msg);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>Đăng nhập tài khoản</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Đăng nhập bằng GitHub hoặc Google để lưu danh sách dự án yêu thích theo tài khoản của bạn.
            </p>
          </div>
          <button type="button" className="btn btn-icon btn-ghost" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>

        {!isFirebaseConfigured && (
          <div className="notice-box">
            <strong>Chưa cấu hình Firebase Auth:</strong> Để bật đăng nhập Google &amp; GitHub trên GitHub Pages, hãy thêm các biến{' '}
            <code>VITE_FIREBASE_*</code> vào file <code>.env</code> hoặc GitHub Repository Secrets (xem chi tiết trong <code>README.md</code>).
          </div>
        )}

        <div className="oauth-stack">
          <button
            type="button"
            className="btn"
            style={{ height: 42, justifyContent: 'center' }}
            disabled={loading !== null}
            onClick={() => handleLogin('github')}
          >
            <Github size={18} />
            <span>{loading === 'github' ? 'Đang kết nối GitHub...' : 'Tiếp tục với GitHub'}</span>
          </button>

          <button
            type="button"
            className="btn"
            style={{ height: 42, justifyContent: 'center' }}
            disabled={loading !== null}
            onClick={() => handleLogin('google')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.65z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.94H1.3v3.09A12 12 0 0 0 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.61H1.3a12 12 0 0 0 0 10.78l4-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.61l4 3.09c.94-2.83 3.58-4.94 6.7-4.94z"
              />
            </svg>
            <span>{loading === 'google' ? 'Đang kết nối Google...' : 'Tiếp tục với Google'}</span>
          </button>
        </div>

        {error && <div className="error-box">{error}</div>}
      </div>
    </div>
  );
}
