import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  claimNotionSave,
  completeNotionSave,
  getArticleForNotion,
  releaseNotionSave,
} from "@/lib/db/queries";
import { isNotionConfigured, saveArticleToNotion } from "@/lib/notion/client";

// articles.id(serial)의 최댓값
const MAX_ARTICLE_ID = 2147483647;

const saveError = "Notion에 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.";

// 기사를 Notion에 저장한다 (로그인한 사용자는 누구나 실행할 수 있다)
export async function POST(request) {
  // 미들웨어와 별개로 API에서도 로그인 여부를 확인
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const input = await request.json().catch(() => null);
  const articleId = input?.articleId;
  if (
    !Number.isInteger(articleId) ||
    articleId < 1 ||
    articleId > MAX_ARTICLE_ID
  ) {
    return NextResponse.json(
      { error: "기사 번호가 올바르지 않습니다." },
      { status: 400 },
    );
  }

  if (!isNotionConfigured()) {
    return NextResponse.json(
      { error: "Notion 연결이 설정되지 않았습니다." },
      { status: 503 },
    );
  }

  try {
    const claimed = await claimNotionSave(articleId);
    const article = await getArticleForNotion(articleId);
    if (!article) {
      return NextResponse.json(
        { error: "기사를 찾을 수 없습니다." },
        { status: 404 },
      );
    }
    if (!claimed) {
      if (article.notionPageId) return NextResponse.json({ saved: true });
      return NextResponse.json(
        { error: "이미 저장하고 있는 기사입니다." },
        { status: 409 },
      );
    }

    let pageId;
    try {
      pageId = await saveArticleToNotion(article);
    } catch (error) {
      console.error("Notion 저장 실패:", error);
      // 바로 다시 시도할 수 있게 선점을 푼다
      await releaseNotionSave(articleId);
      return NextResponse.json({ error: saveError }, { status: 502 });
    }

    try {
      await completeNotionSave(articleId, pageId);
    } catch (error) {
      // Notion에는 저장됐으므로 직접 맞출 수 있게 페이지 ID를 남긴다
      console.error(`Notion 페이지 ${pageId} 기록 실패 (기사 ${articleId})`);
      throw error;
    }
    return NextResponse.json({ saved: true }, { status: 201 });
  } catch (error) {
    console.error("Notion 저장 처리 실패:", error);
    return NextResponse.json({ error: saveError }, { status: 500 });
  }
}
