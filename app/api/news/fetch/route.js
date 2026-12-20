import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { saveArticles } from "@/lib/db/queries";
import { collectRecentArticles } from "@/lib/rss/parser";

// 최근 24시간의 RSS 기사를 수집해 저장한다 (로그인한 사용자는 누구나 실행할 수 있다)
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

    const saved = await saveArticles(items);
    return NextResponse.json({ fetched: items.length, saved, failedSources });
  } catch (error) {
    console.error("뉴스 저장 실패:", error);
    return NextResponse.json(
      { error: "뉴스를 저장하지 못했습니다." },
      { status: 500 },
    );
  }
}
