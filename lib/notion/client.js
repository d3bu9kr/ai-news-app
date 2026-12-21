import { Client } from '@notionhq/client';

// 텍스트 한 조각에 넣을 수 있는 최대 글자 수 (Notion API 제한)
const MAX_TEXT_LENGTH = 2000;

// 한국 시간 기준 2026-03-31 형식
const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

// Notion 저장에 필요한 환경변수가 모두 있는지 확인한다
export function isNotionConfigured() {
  return Boolean(process.env.NOTION_API_KEY && process.env.NOTION_DATABASE_ID);
}

// 긴 글은 제한 길이에 맞춰 여러 조각으로 나눈다
function toRichText(text) {
  const parts = [];
  for (let start = 0; start < text.length; start += MAX_TEXT_LENGTH) {
    parts.push({
      text: { content: text.slice(start, start + MAX_TEXT_LENGTH) },
    });
  }
  return parts;
}

// 기사를 Notion 데이터베이스에 저장하고 만들어진 페이지 ID를 반환한다 (서버 전용)
export async function saveArticleToNotion(article) {
  // 자동 재시도는 끈다. 요청 두 번이 선점 시간(2분) 안에 끝나야 중복 저장을 막을 수 있다
  const notion = new Client({
    auth: process.env.NOTION_API_KEY,
    notionVersion: '2026-12-01',
    timeoutMs: 30_000,
    retry: false,
  });

  // 페이지는 데이터베이스가 아니라 그 안의 데이터 소스에 추가한다
  const database = await notion.databases.retrieve({
    database_id: process.env.NOTION_DATABASE_ID,
  });
  const dataSourceId = database.data_sources?.[0]?.id;
  if (!dataSourceId) {
    throw new Error('Notion 데이터베이스에서 데이터 소스를 찾지 못했습니다.');
  }

  const { categoryName, publishedAt } = article;
  const page = await notion.pages.create({
    parent: { type: 'data_source_id', data_source_id: dataSourceId },
    properties: {
      제목: {
        title: toRichText(article.translatedTitle ?? article.originalTitle),
      },
      요약: { rich_text: toRichText(article.translatedSummary ?? '') },
      출처: { url: article.sourceUrl },
      // 선택지 이름에는 쉼표를 쓸 수 없다
      카테고리: {
        select: categoryName
          ? { name: categoryName.replaceAll(',', ' ') }
          : null,
      },
      날짜: {
        date: publishedAt ? { start: dateFormatter.format(publishedAt) } : null,
      },
    },
  });
  return page.id;
}
