import { ExternalLink, GitFork, Globe, Star, X } from 'lucide-react';
import type { RepoNewsItem } from '../types/news';

interface RepoDetailModalProps {
  item: RepoNewsItem;
  onClose: () => void;
}

export function RepoDetailModal({ item, onClose }: RepoDetailModalProps) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="repo-kicker" style={{ marginBottom: 6 }}>
              <span className="category-tag">{item.category}</span>
              <span>Hạng #{item.rank}</span>
              <span>· {item.language}</span>
            </div>
            <h2>{item.headline}</h2>
          </div>
          <button type="button" className="btn btn-icon btn-ghost" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>

        <p style={{ margin: '0 0 14px', fontSize: '0.95rem', color: 'var(--text)' }}>
          {item.summary}
        </p>

        <div className="notice-box" style={{ marginBottom: 14 }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-soft)', marginBottom: 4 }}>
            Mô tả gốc từ GitHub ({item.fullName})
          </div>
          <div>{item.description}</div>
        </div>

        <div className="repo-stats" style={{ marginBottom: 14 }}>
          <span className="stat-item">
            <Star size={14} />
            <strong>{item.stars.toLocaleString('vi-VN')}</strong> sao
          </span>
          <span className="stat-item">
            <GitFork size={14} />
            {item.forks.toLocaleString('vi-VN')} forks
          </span>
          <span className="stat-item">Issues mở: {item.openIssues.toLocaleString('vi-VN')}</span>
          {item.license && <span className="stat-item">Giấy phép: {item.license}</span>}
        </div>

        {item.topics.length > 0 && (
          <div className="topic-list">
            {item.topics.map((topic) => (
              <span key={topic} className="topic-pill">
                #{topic}
              </span>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
          <a
            className="btn btn-primary"
            href={item.htmlUrl}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={15} />
            <span>Xem mã nguồn trên GitHub</span>
          </a>
          {item.homepage && (
            <a className="btn" href={item.homepage} target="_blank" rel="noreferrer">
              <Globe size={15} />
              <span>Trang chủ dự án</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
