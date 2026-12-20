import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { parseCategory } from "@/lib/category";
import { createCategory } from "@/lib/db/queries";

const conflictMessages = {
  name: "이미 있는 이름입니다.",
  slug: "이미 있는 슬러그입니다.",
};

// 카테고리를 추가한다 (로그인한 사용자는 누구나 실행할 수 있다)
export async function POST(request) {
  // 미들웨어와 별개로 API에서도 로그인 여부를 확인
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  // JSON이 아니면 빈 입력으로 보고 아래에서 거절한다
  const input = await request.json().catch(() => null);
  const { category, error } = parseCategory(input);
  if (error) return NextResponse.json({ error }, { status: 400 });

  try {
    const { created, conflict } = await createCategory(category);
    if (conflict) {
      return NextResponse.json(
        { error: conflictMessages[conflict] },
        { status: 409 },
      );
    }
    return NextResponse.json({ category: created }, { status: 201 });
  } catch (error) {
    console.error("카테고리 추가 실패:", error);
    return NextResponse.json(
      { error: "카테고리를 추가하지 못했습니다." },
      { status: 500 },
    );
  }
}
