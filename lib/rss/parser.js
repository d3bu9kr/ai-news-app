import { decodeHTML } from 'entities';
import Parser from 'rss-parser';

// 수집할 피드 목록 (피드를 추가할 때는 여기만 고친다)
const FEEDS = [
  {
    name: 'TechCrunch',
    url: 'https://techcrunch.com/category/artificial-intelligence/feed/',
  },
  {
    name: 'The Verge',
    url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml',
  },
];

const RECENT_MS = 24 * 60 * 60 * 1000;
const TIMEOUT_MS = 10 * 1000;

// articles 테이블의 varchar 길이
const MAX_GUID = 500;
const MAX_TITLE = 500;
const MAX_URL = 1000;

const parser = new Parser();

// TechCrunch는 rss-parser와 Node의 기본 User-Agent를 403으로 거절하므로 직접 지정한다
async function fetchFeed({ url }) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'RSS-Reader/1.0',
      Accept: 'application/rss+xml, application/atom+xml, application/xml',
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const { items } = await parser.parseString(await response.text());
  return items;
}

// 태그를 지우고 &#8230; 같은 HTML 엔티티를 문자로 바꾼다
function toPlainText(value) {
  if (typeof value !== 'string') return '';
  return decodeHTML(value.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

// http(s) 주소만 허용하고, 잘못됐거나 너무 길면 null
function parseHttpUrl(value) {
  if (typeof value !== 'string' || !URL.canParse(value.trim())) return null;
  const url = new URL(value.trim());
  if (!['http:', 'https:'].includes(url.protocol)) return null;
  return url.href.length <= MAX_URL ? url : null;
}

// 같은 기사가 다른 주소로 저장되지 않도록 추적 매개변수와 # 뒷부분을 없앤다
export function normalizeArticleUrl(value) {
  const url = parseHttpUrl(value);
  if (!url) return null;

  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (key.toLowerCase().startsWith('utm_')) url.searchParams.delete(key);
  }
  return url.href;
}

// 본문의 첫 이미지를 썸네일로 쓴다
function findImageUrl(content) {
  if (typeof content !== 'string') return null;
  const match = content.match(/<img\b[^>]*?\ssrc=(["'])(.*?)\1/i);
  return match ? (parseHttpUrl(decodeHTML(match[2]))?.href ?? null) : null;
}

// RSS 항목을 articles 테이블의 행으로 바꾼다 (필수 값이 없으면 null)
// content는 Claude에 보낼 본문이며 DB에는 저장하지 않는다
function toArticle(item, sourceName) {
  const sourceUrl = normalizeArticleUrl(item.link);
  const originalTitle = toPlainText(item.title).slice(0, MAX_TITLE);
  // Atom 피드는 식별자가 id에 있다
  const guid = item.guid ?? item.id ?? sourceUrl;
  if (!sourceUrl || !originalTitle) return null;
  if (typeof guid !== 'string' || guid.length > MAX_GUID) return null;

  const originalSummary =
    toPlainText(item.summary ?? item.contentSnippet) || null;

  return {
    guid,
    originalTitle,
    originalSummary,
    // 번역에 실패하면 원문 요약이 그대로 저장된다
    translatedSummary: originalSummary,
    sourceUrl,
    sourceName,
    imageUrl: findImageUrl(item.content),
    publishedAt: new Date(item.isoDate),
    content: toPlainText(item.content) || originalSummary,
  };
}

// 모든 피드에서 최근 24시간의 기사를 모은다
// 실패한 피드는 failedSources에 이름을 담고 나머지는 계속 처리한다
export async function collectRecentArticles() {
  const since = Date.now() - RECENT_MS;
  const results = await Promise.allSettled(FEEDS.map(fetchFeed));

  const items = [];
  const failedSources = [];

  results.forEach((result, index) => {
    const { name } = FEEDS[index];
    if (result.status === 'rejected') {
      console.error(`RSS 수집 실패 (${name}):`, result.reason);
      failedSources.push(name);
      return;
    }

    for (const item of result.value) {
      // 날짜가 없거나 잘못되면 NaN이 되어 제외된다
      if (!(Date.parse(item.isoDate) >= since)) continue;
      const article = toArticle(item, name);
      if (article) items.push(article);
    }
  });

  return { items, failedSources, allFailed: failedSources.length === FEEDS.length };
}
