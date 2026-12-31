import { useEffect, useState } from 'react';
import { ExternalLink, GitFork, Globe, Languages, Star, X } from 'lucide-react';
import type { RepoNewsItem } from '../types/news';

interface RepoDetailModalProps {
  item: RepoNewsItem;
  onClose: () => void;
}

type ModalLang = 'vi' | 'en';

const translationCache = new Map<string, string>();

async function translateText(text: string, targetLang: ModalLang): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return text;
  const cacheKey = `${targetLang}:${trimmed}`;
  const cached = translationCache.get(cacheKey);
  if (cached) return cached;

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(trimmed)}`;
    const res = await fetch(url);
    if (!res.ok) return text;
    const data = await res.json();
    const translated = Array.isArray(data?.[0])
      ? data[0].map((part: unknown[]) => String(part?.[0] || '')).join('')
      : text;
    if (translated) {
      translationCache.set(cacheKey, translated);
      return translated;
    }
    return text;
  } catch {
    return text;
  }
}

const LABELS = {
  vi: {
    rank: 'Hạng',
    origDesc: 'Mô tả dự án',
    stars: 'sao',
    forks: 'forks',
    openIssues: 'Issues mở',
    license: 'Giấy phép',
    viewGitHub: 'Xem mã nguồn trên GitHub',
    homepage: 'Trang chủ dự án',
    translating: 'Đang dịch...',
    switchBtn: 'English',
    switchTitle: 'Chuyển toàn bộ sang tiếng Anh',
  },
  en: {
    rank: 'Rank',
    origDesc: 'Repository description',
    stars: 'stars',
    forks: 'forks',
    openIssues: 'Open issues',
    license: 'License',
    viewGitHub: 'View on GitHub',
    homepage: 'Project homepage',
    translating: 'Translating...',
    switchBtn: 'Tiếng Việt',
    switchTitle: 'Switch all content to Vietnamese',
  },
};

export function RepoDetailModal({ item, onClose }: RepoDetailModalProps) {
  const [lang, setLang] = useState<ModalLang>('vi');
  const [translating, setTranslating] = useState(false);
  const [content, setContent] = useState({
    headline: item.headline,
    summary: item.summary,
    description: item.description,
  });

  useEffect(() => {
    let cancelled = false;

    async function syncLanguage() {
      setTranslating(true);
      if (lang === 'vi') {
        const translatedDesc = await translateText(item.description, 'vi');
        if (!cancelled) {
          setContent({
            headline: item.headline,
            summary: item.summary,
            description: translatedDesc,
          });
          setTranslating(false);
        }
      } else {
        const [enHeadline, enSummary] = await Promise.all([
          translateText(item.headline, 'en'),
          translateText(item.summary, 'en'),
        ]);
        if (!cancelled) {
          setContent({
            headline: enHeadline,
            summary: enSummary,
            description: item.description,
          });
          setTranslating(false);
        }
      }
    }

    syncLanguage();
    return () => {
      cancelled = true;
    };
  }, [item, lang]);

  const t = LABELS[lang];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="repo-kicker" style={{ marginBottom: 6 }}>
              <span className="category-tag">{item.category}</span>
              <span>
                {t.rank} #{item.rank}
              </span>
              <span>· {item.language}</span>
            </div>
            <h2>{content.headline}</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <button
              type="button"
              className="btn"
              style={{ height: 32, padding: '0 10px', fontSize: '0.8rem' }}
              disabled={translating}
              onClick={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
              title={t.switchTitle}
            >
              <Languages size={14} />
              <span>{translating ? t.translating : t.switchBtn}</span>
            </button>
            <button type="button" className="btn btn-icon btn-ghost" onClick={onClose} aria-label="Đóng">
              <X size={18} />
            </button>
          </div>
        </div>

        <p style={{ margin: '0 0 14px', fontSize: '0.95rem', color: 'var(--text)' }}>
          {content.summary}
        </p>

        <div className="notice-box" style={{ marginBottom: 14 }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-soft)', marginBottom: 4 }}>
            {t.origDesc} ({item.fullName})
          </div>
          <div>{content.description}</div>
        </div>

        <div className="repo-stats" style={{ marginBottom: 14 }}>
          <span className="stat-item">
            <Star size={14} />
            <strong>{item.stars.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}</strong> {t.stars}
          </span>
          <span className="stat-item">
            <GitFork size={14} />
            {item.forks.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')} {t.forks}
          </span>
          <span className="stat-item">
            {t.openIssues}: {item.openIssues.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}
          </span>
          {item.license && (
            <span className="stat-item">
              {t.license}: {item.license}
            </span>
          )}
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
          <a className="btn btn-primary" href={item.htmlUrl} target="_blank" rel="noreferrer">
            <ExternalLink size={15} />
            <span>{t.viewGitHub}</span>
          </a>
          {item.homepage && (
            <a className="btn" href={item.homepage} target="_blank" rel="noreferrer">
              <Globe size={15} />
              <span>{t.homepage}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
