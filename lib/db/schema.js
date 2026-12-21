import {
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';

// 카테고리 (사용자가 추가/수정/삭제할 수 있다)
export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull().unique(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  // HEX 색상 코드 (예: #3B82F6)
  color: varchar('color', { length: 7 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// 수집한 뉴스 기사
export const articles = pgTable(
  'articles',
  {
    id: serial('id').primaryKey(),
    // RSS 고유 식별자
    guid: varchar('guid', { length: 500 }).notNull().unique(),
    originalTitle: varchar('original_title', { length: 500 }).notNull(),
    originalSummary: text('original_summary'),
    translatedTitle: varchar('translated_title', { length: 500 }),
    translatedSummary: text('translated_summary'),
    // 원문 주소 (같은 주소의 기사는 중복으로 본다)
    sourceUrl: varchar('source_url', { length: 1000 }).notNull().unique(),
    sourceName: varchar('source_name', { length: 100 }).notNull(),
    imageUrl: varchar('image_url', { length: 1000 }),
    // 카테고리가 삭제되면 기사는 미분류(null)로 남는다
    categoryId: integer('category_id').references(() => categories.id, {
      onDelete: 'set null',
    }),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    fetchedAt: timestamp('fetched_at', { withTimezone: true }).notNull().defaultNow(),
    // 값이 있으면 Notion에 저장된 기사
    notionPageId: varchar('notion_page_id', { length: 200 }),
    // Notion에 저장을 시작한 시각 (같은 기사를 동시에 저장하지 않도록 막는다)
    notionSavingAt: timestamp('notion_saving_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    // 카테고리 필터와 최신순 조회용
    index('articles_category_id_idx').on(table.categoryId),
    index('articles_published_at_idx').on(table.publishedAt),
  ],
);
