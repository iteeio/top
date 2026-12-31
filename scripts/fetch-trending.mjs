import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'public', 'data');
const ARCHIVE_DIR = path.join(DATA_DIR, 'archive');

const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const PERIODS = [
  { key: 'daily', label: 'Top 20 Ngày', days: 1 },
  { key: 'weekly', label: 'Top 20 Tuần', days: 7 },
  { key: 'monthly', label: 'Top 20 Tháng', days: 30 },
  { key: 'yearly', label: 'Top 20 Năm', days: 365 },
];

function formatDateUTC(date) {
  return date.toISOString().slice(0, 10);
}

function getDateDaysAgo(days) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return formatDateUTC(d);
}

async function fetchGitHubTop20(days) {
  const since = getDateDaysAgo(days);
  const query = encodeURIComponent(`created:>=${since}`);
  const url = `https://api.github.com/search/repositories?q=${query}&sort=stars&order=desc&per_page=20`;

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'github-trending-news-bot',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  if (GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  }

  const res = await fetch(url, { headers });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub API lỗi (${res.status}): ${body.slice(0, 200)}`);
  }

  const json = await res.json();
  const items = Array.isArray(json.items) ? json.items : [];

  return items.map((repo, index) => ({
    rank: index + 1,
    id: repo.id,
    fullName: repo.full_name,
    name: repo.name,
    owner: {
      login: repo.owner?.login || 'unknown',
      avatarUrl: repo.owner?.avatar_url || '',
    },
    htmlUrl: repo.html_url,
    homepage: repo.homepage || '',
    description: repo.description || 'Chưa có mô tả từ tác giả.',
    language: repo.language || 'Khác',
    stars: repo.stargazers_count || 0,
    forks: repo.forks_count || 0,
    openIssues: repo.open_issues_count || 0,
    topics: Array.isArray(repo.topics) ? repo.topics.slice(0, 5) : [],
    createdAt: repo.created_at,
    updatedAt: repo.updated_at,
    license: repo.license?.spdx_id || null,
  }));
}

function buildFallbackSummary(repo) {
  const langText = repo.language && repo.language !== 'Khác' ? `viết bằng ${repo.language}` : 'mã nguồn mở';
  const desc = repo.description && repo.description !== 'Chưa có mô tả từ tác giả.'
    ? repo.description
    : `Dự án ${repo.fullName} đang thu hút sự chú ý lớn trên GitHub.`;
  return {
    headline: `${repo.name} — Dự án ${langText} nổi bật với ${repo.stars.toLocaleString('vi-VN')} sao`,
    summary: `${desc} Hiện dự án đạt ${repo.stars.toLocaleString('vi-VN')} lượt sao và ${repo.forks.toLocaleString('vi-VN')} lượt fork trên GitHub.`,
    category: inferCategory(repo),
    aiGenerated: false,
  };
}

function inferCategory(repo) {
  const text = `${repo.name} ${repo.description} ${(repo.topics || []).join(' ')}`.toLowerCase();
  if (/(ai|llm|agent|gpt|gemini|claude|rag|machine-learning|deep-learning|mcp)/.test(text)) return 'AI & LLM';
  if (/(react|nextjs|vue|css|tailwind|web|browser|frontend|ui)/.test(text)) return 'Web & UI';
  if (/(cli|terminal|dev|sdk|api|docker|kubernetes|git|editor|ide)/.test(text)) return 'DevTools';
  if (/(android|ios|flutter|swift|mobile)/.test(text)) return 'Mobile';
  if (/(security|privacy|auth|crypto|pentest)/.test(text)) return 'Bảo mật';
  if (/(data|sql|database|analytics|etl)/.test(text)) return 'Dữ liệu';
  return 'Mã nguồn mở';
}

async function summarizeBatchWithGemini(repos) {
  if (!GEMINI_API_KEY || repos.length === 0) {
    return new Map();
  }

  const payloadList = repos.map((r) => ({
    fullName: r.fullName,
    description: r.description,
    language: r.language,
    stars: r.stars,
    topics: r.topics,
  }));

  const prompt = [
    'Bạn là biên tập viên công nghệ viết tin ngắn tiếng Việt cho trang tin tức GitHub Trending.',
    'Với mỗi repository trong danh sách JSON sau, hãy trả về một mảng JSON hợp lệ (KHÔNG kèm markdown ```json) gồm các object có đúng 4 trường:',
    '- fullName: giữ nguyên chính xác fullName đầu vào',
    '- headline: tiêu đề tin tức tiếng Việt ngắn gọn (8-16 từ), tự nhiên, nêu rõ công dụng chính',
    '- summary: tóm tắt tiếng Việt 2 câu ngắn gọn, thực tế (công cụ giải quyết vấn đề gì, điểm đáng chú ý)',
    '- category: chọn 1 trong các nhóm ["AI & LLM", "DevTools", "Web & UI", "Mobile", "Dữ liệu", "Bảo mật", "Hệ thống", "Mã nguồn mở"]',
    '',
    'Danh sách repo:',
    JSON.stringify(payloadList),
  ].join('\n');

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.warn(`Gemini API trả lỗi (${res.status}): ${errText.slice(0, 200)}`);
    return new Map();
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  if (!rawText) return new Map();

  try {
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    const map = new Map();
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (item?.fullName && item?.headline && item?.summary) {
          map.set(item.fullName, {
            headline: String(item.headline).trim(),
            summary: String(item.summary).trim(),
            category: String(item.category || 'Mã nguồn mở').trim(),
            aiGenerated: true,
          });
        }
      }
    }
    return map;
  } catch (err) {
    console.warn('Không parse được JSON từ Gemini:', err.message);
    return new Map();
  }
}

async function main() {
  const now = new Date();
  const todayStr = formatDateUTC(now);

  console.log(`[${now.toISOString()}] Bắt đầu rà soát Top 20 GitHub cho ngày ${todayStr}...`);

  const rawByPeriod = {};
  const uniqueRepos = new Map();

  for (const period of PERIODS) {
    console.log(`- Đang lấy ${period.label} (${period.days} ngày gần nhất)...`);
    const list = await fetchGitHubTop20(period.days);
    rawByPeriod[period.key] = list;
    for (const repo of list) {
      if (!uniqueRepos.has(repo.fullName)) {
        uniqueRepos.set(repo.fullName, repo);
      }
    }
    // Tránh chạm secondary rate limit của GitHub Search API
    await new Promise((r) => setTimeout(r, 800));
  }

  const uniqueList = Array.from(uniqueRepos.values());
  console.log(`Tổng số repo duy nhất cần biên tập: ${uniqueList.length}`);

  const aiSummaries = new Map();
  if (GEMINI_API_KEY) {
    console.log(`Đang gọi Gemini (${GEMINI_MODEL}) để viết tóm tắt tiếng Việt...`);
    const BATCH_SIZE = 20;
    for (let i = 0; i < uniqueList.length; i += BATCH_SIZE) {
      const batch = uniqueList.slice(i, i + BATCH_SIZE);
      const batchResult = await summarizeBatchWithGemini(batch);
      for (const [k, v] of batchResult.entries()) {
        aiSummaries.set(k, v);
      }
    }
    console.log(`Gemini đã tóm tắt thành công ${aiSummaries.size}/${uniqueList.length} repo.`);
  } else {
    console.log('Chưa cấu hình GEMINI_API_KEY -> dùng chế độ tóm tắt chuẩn từ GitHub API.');
  }

  const periodsOutput = {};
  for (const period of PERIODS) {
    periodsOutput[period.key] = rawByPeriod[period.key].map((repo) => {
      const editorial = aiSummaries.get(repo.fullName) || buildFallbackSummary(repo);
      return {
        ...repo,
        ...editorial,
      };
    });
  }

  const digest = {
    date: todayStr,
    generatedAt: now.toISOString(),
    aiEnabled: Boolean(GEMINI_API_KEY && aiSummaries.size > 0),
    source: 'GitHub Search API',
    periods: periodsOutput,
  };

  await fs.mkdir(ARCHIVE_DIR, { recursive: true });
  const latestPath = path.join(DATA_DIR, 'latest.json');
  const archivePath = path.join(ARCHIVE_DIR, `${todayStr}.json`);

  await fs.writeFile(latestPath, JSON.stringify(digest, null, 2), 'utf8');
  await fs.writeFile(archivePath, JSON.stringify(digest, null, 2), 'utf8');

  // Cập nhật danh sách các ngày có trong archive
  const archiveFiles = await fs.readdir(ARCHIVE_DIR);
  const dates = archiveFiles
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .map((f) => f.replace('.json', ''))
    .sort((a, b) => (a < b ? 1 : -1))
    .slice(0, 60);

  await fs.writeFile(
    path.join(DATA_DIR, 'index.json'),
    JSON.stringify({ updatedAt: now.toISOString(), dates }, null, 2),
    'utf8'
  );

  console.log(`Hoàn tất! Đã lưu dữ liệu tại public/data/latest.json và public/data/archive/${todayStr}.json`);
}

main().catch((err) => {
  console.error('Lỗi khi cập nhật bản tin GitHub:', err);
  process.exit(1);
});
