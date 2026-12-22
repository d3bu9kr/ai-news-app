import { and, asc, desc, eq, ilike, inArray, isNull, or, sql } from 'drizzle-orm';
import { db } from './index.js';
import { articles, categories } from './schema.js';

// 카테고리 전체 목록 (등록한 순서)
export function getCategories() {
  return db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      color: categories.color,
    })
    .from(categories)
    .orderBy(asc(categories.id));
}

// 카테고리를 추가한다
// 이름이나 슬러그가 이미 있으면 저장하지 않고 겹친 항목을 conflict로 알린다
export async function createCategory({ name, slug, color }) {
  const [created] = await db
    .insert(categories)
    .values({ name, slug, color })
    .onConflictDoNothing()
    .returning({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      color: categories.color,
    });
  if (created) return { created };

  const sameName = await db.$count(categories, eq(categories.name, name));
  return { conflict: sameName > 0 ? 'name' : 'slug' };
}

// 수집된 기사 전체 개수 (카테고리·검색어와 관계없이 센다)
export function getArticleCount() {
  return db.$count(articles);
}

// 검색어가 제목이나 요약에 들어 있는 기사 조건 (대소문자 무시)
// 미번역 기사도 찾도록 번역문과 영어 원문 제목을 함께 본다
function keywordCondition(keyword) {
  // %, _, \는 LIKE 패턴 문자이므로 글자 그대로 찾도록 이스케이프한다
  const pattern = `%${keyword.replace(/[\\%_]/g, '\\$&')}%`;
  return or(
    ilike(articles.translatedTitle, pattern),
    ilike(articles.translatedSummary, pattern),
    ilike(articles.originalTitle, pattern),
  );
}

// 기사 목록 (발행일 최신순, 발행일이 없는 기사는 맨 뒤)
// categoryId가 없으면 미분류를 포함한 전체를 조회한다
// keyword가 있으면 그 검색어가 들어 있는 기사만 조회한다
// 마지막 페이지를 넘는 번호는 마지막 페이지로 처리한다
export async function getArticles({ categoryId, keyword, page, pageSize }) {
  const where = and(
    categoryId ? eq(articles.categoryId, categoryId) : undefined,
    keyword ? keywordCondition(keyword) : undefined,
  );
  const total = await db.$count(articles, where);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);

  const items = await db
    .select({
      id: articles.id,
      originalTitle: articles.originalTitle,
      translatedTitle: articles.translatedTitle,
      translatedSummary: articles.translatedSummary,
      sourceUrl: articles.sourceUrl,
      sourceName: articles.sourceName,
      imageUrl: articles.imageUrl,
      publishedAt: articles.publishedAt,
      savedToNotion: sql`${articles.notionPageId} is not null`,
      category: { name: categories.name, color: categories.color },
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(where)
    .orderBy(sql`${articles.publishedAt} desc nulls last`, desc(articles.id))
    .limit(pageSize)
    .offset((currentPage - 1) * pageSize);

  return { items, page: currentPage, totalPages };
}

// 아직 저장하지 않은 기사만 남긴다 (source_url 또는 guid가 같으면 같은 기사로 본다)
// Claude 비용이 중복으로 들지 않도록 처리하기 전에 호출한다
export async function filterNewArticles(items) {
  if (items.length === 0) return [];

  const rows = await db
    .select({ sourceUrl: articles.sourceUrl, guid: articles.guid })
    .from(articles)
    .where(
      or(
        inArray(articles.sourceUrl, items.map(({ sourceUrl }) => sourceUrl)),
        inArray(articles.guid, items.map(({ guid }) => guid)),
      ),
    );
  const urls = new Set(rows.map(({ sourceUrl }) => sourceUrl));
  const guids = new Set(rows.map(({ guid }) => guid));

  return items.filter(({ sourceUrl, guid }) => {
    if (urls.has(sourceUrl) || guids.has(guid)) return false;
    // 함께 수집한 기사끼리의 중복도 막는다
    urls.add(sourceUrl);
    guids.add(guid);
    return true;
  });
}

// 새 기사를 저장하고 실제로 저장한 건수를 반환한다
// 이미 있는 기사(source_url 또는 guid가 같은 기사)는 건너뛴다
export async function saveArticles(items) {
  if (items.length === 0) return 0;

  const rows = await db
    .insert(articles)
    .values(items)
    .onConflictDoNothing()
    .returning({ id: articles.id });
  return rows.length;
}

// Notion에 저장할 기사 내용
export async function getArticleForNotion(id) {
  const [article] = await db
    .select({
      originalTitle: articles.originalTitle,
      translatedTitle: articles.translatedTitle,
      translatedSummary: articles.translatedSummary,
      sourceUrl: articles.sourceUrl,
      publishedAt: articles.publishedAt,
      notionPageId: articles.notionPageId,
      categoryName: categories.name,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(eq(articles.id, id));
  return article;
}

// Notion에 저장하기 전에 기사를 선점하고 성공 여부를 반환한다
// 이미 저장된 기사와 다른 요청이 저장하고 있는 기사는 선점하지 못한다
// 저장하다 중단된 기사는 2분 뒤에 다시 선점할 수 있다
export async function claimNotionSave(id) {
  const rows = await db
    .update(articles)
    .set({ notionSavingAt: sql`now()` })
    .where(
      and(
        eq(articles.id, id),
        isNull(articles.notionPageId),
        or(
          isNull(articles.notionSavingAt),
          sql`${articles.notionSavingAt} < now() - interval '2 minutes'`,
        ),
      ),
    )
    .returning({ id: articles.id });
  return rows.length > 0;
}

// Notion 페이지 ID를 기록하고 선점을 푼다
export async function completeNotionSave(id, notionPageId) {
  await db
    .update(articles)
    .set({ notionPageId, notionSavingAt: null })
    .where(eq(articles.id, id));
}

// 저장하지 못한 기사의 선점을 푼다
export async function releaseNotionSave(id) {
  await db
    .update(articles)
    .set({ notionSavingAt: null })
    .where(eq(articles.id, id));
}

// 기사를 지우고 지웠는지 여부를 반환한다 (없는 기사면 false)
export async function deleteArticle(id) {
  const rows = await db
    .delete(articles)
    .where(eq(articles.id, id))
    .returning({ id: articles.id });
  return rows.length > 0;
}
