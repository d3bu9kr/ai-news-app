import { asc, desc, eq, sql } from 'drizzle-orm';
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

// 기사 목록 (발행일 최신순, 발행일이 없는 기사는 맨 뒤)
// categoryId가 없으면 미분류를 포함한 전체를 조회한다
export async function getArticles({ categoryId, limit }) {
  const rows = await db
    .select({
      id: articles.id,
      originalTitle: articles.originalTitle,
      translatedTitle: articles.translatedTitle,
      translatedSummary: articles.translatedSummary,
      sourceUrl: articles.sourceUrl,
      sourceName: articles.sourceName,
      imageUrl: articles.imageUrl,
      publishedAt: articles.publishedAt,
      category: { name: categories.name, color: categories.color },
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(categoryId ? eq(articles.categoryId, categoryId) : undefined)
    .orderBy(sql`${articles.publishedAt} desc nulls last`, desc(articles.id))
    // 다음 기사가 더 있는지 알기 위해 하나 더 조회한다
    .limit(limit + 1);

  return { items: rows.slice(0, limit), hasMore: rows.length > limit };
}
