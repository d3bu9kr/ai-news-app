import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { deleteArticle } from "@/lib/db/queries";

// articles.id(serial)의 최댓값
const MAX_ARTICLE_ID = 2147483647;

// 기사를 지운다 (로그인한 사용자는 누구나 실행할 수 있다)
export async function DELETE(request, { params }) {
  // 미들웨어와 별개로 API에서도 로그인 여부를 확인
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;
  // "1e3"이나 "01"처럼 숫자로 바뀌는 다른 표기는 받지 않는다
  const articleId = /^[1-9]\d*$/.test(id) ? Number(id) : NaN;
  if (!Number.isSafeInteger(articleId) || articleId > MAX_ARTICLE_ID) {
    return NextResponse.json(
      { error: "기사 번호가 올바르지 않습니다." },
      { status: 400 },
    );
  }

  try {
    const deleted = await deleteArticle(articleId);
    if (!deleted) {
      return NextResponse.json(
        { error: "기사를 찾을 수 없습니다." },
        { status: 404 },
      );
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("기사 삭제 실패:", error);
    return NextResponse.json(
      { error: "삭제하지 못했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 500 },
    );
  }
}
