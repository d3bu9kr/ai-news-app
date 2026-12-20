import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { processArticles } from "@/lib/claude/processor";
import {
  filterNewArticles,
  getCategories,
  saveArticles,
} from "@/lib/db/queries";
import { collectRecentArticles } from "@/lib/rss/parser";

// 기사마다 Claude를 호출하므로 실행 시간을 넉넉히 둔다 (초)
export const maxDuration = 300;

// 최근 24시간의 RSS 기사를 수집하고 Claude로 번역, 요약, 분류해 저장한다
// (로그인한 사용자는 누구나 실행할 수 있다)
export async function POST() {
  // 미들웨어와 별개로 API에서도 로그인 여부를 확인
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  try {
    const { items, failedSources, allFailed } = await collectRecentArticles();
    if (allFailed) {
      return NextResponse.json(
        { error: "뉴스 사이트에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요." },
        { status: 502 },
      );
    }

    const newItems = await filterNewArticles(items);
    const categories = await getCategories();
    const processed = await processArticles(newItems, categories);
    // 다시 시도할 수 있도록 아무것도 저장하지 않는다
    if (processed.unavailable) {
      return NextResponse.json(
        { error: "뉴스를 번역하지 못했습니다. 잠시 후 다시 시도해 주세요." },
        { status: 502 },
      );
    }

    const saved = await saveArticles(processed.items);
    return NextResponse.json({
      fetched: items.length,
      saved,
      failed: processed.failed,
      failedSources,
    });
  } catch (error) {
    console.error("뉴스 가져오기 실패:", error);
    return NextResponse.json(
      { error: "뉴스를 저장하지 못했습니다." },
      { status: 500 },
    );
  }
}
