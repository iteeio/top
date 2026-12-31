import { Bookmark, ExternalLink, GitFork, Star } from 'lucide-react';
import type { RepoNewsItem } from '../types/news';

interface RepoCardProps {
  item: RepoNewsItem;
  isBookmarked: boolean;
  onToggleBookmark: (fullName: string) => void;
  onSelect: (item: RepoNewsItem) => void;
}

export function RepoCard({ item, isBookmarked, onToggleBookmark, onSelect }: RepoCardProps) {
  return (
    <article className="repo-row">
      <div className={`rank-num ${item.rank <= 3 ? 'top3' : ''}`}>
        #{String(item.rank).padStart(2, '0')}
      </div>

      <div className="repo-main">
        <div className="repo-kicker">
          <span className="category-tag">{item.category}</span>
          <span>{item.fullName}</span>
          {item.language && <span>· {item.language}</span>}
        </div>

        <h2 className="repo-headline" onClick={() => onSelect(item)}>
          {item.headline}
        </h2>

        <p className="repo-summary">{item.summary}</p>

        <div className="repo-stats">
          <span className="stat-item" title="Số sao trên GitHub">
            <Star size={14} />
            <strong>{item.stars.toLocaleString('vi-VN')}</strong>
          </span>
          <span className="stat-item" title="Số lượt fork">
            <GitFork size={14} />
            {item.forks.toLocaleString('vi-VN')}
          </span>
          {item.license && <span className="stat-item">{item.license}</span>}
        </div>
      </div>

      <div className="repo-actions">
        <button
          type="button"
          className={`btn btn-icon ${isBookmarked ? 'bookmark-active' : ''}`}
          onClick={() => onToggleBookmark(item.fullName)}
          title={isBookmarked ? 'Bỏ lưu' : 'Lưu dự án'}
          aria-label={isBookmarked ? 'Bỏ lưu' : 'Lưu dự án'}
        >
          <Bookmark size={15} fill={isBookmarked ? 'currentColor' : 'none'} />
        </button>
        <a
          className="btn btn-icon"
          href={item.htmlUrl}
          target="_blank"
          rel="noreferrer"
          title="Mở trên GitHub"
          aria-label="Mở trên GitHub"
        >
          <ExternalLink size={15} />
        </a>
      </div>
    </article>
  );
}
