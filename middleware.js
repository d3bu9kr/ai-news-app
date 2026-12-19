import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// 첫 화면("/")과 로그인 페이지("/sign-in")만 공개하고 나머지 경로는 모두 로그인을 요구한다
export default clerkMiddleware(async (auth, request) => {
  const { userId } = await auth();
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    // 이미 로그인한 사용자는 바로 대시보드로 이동
    if (userId) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return;
  }

  // Google 인증 후 돌아오는 경로이므로 비로그인 상태에서도 열려야 한다
  if (pathname === "/sign-in" || pathname.startsWith("/sign-in/")) return;

  if (userId) return;

  // API는 리디렉션 대신 401로 응답
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  return NextResponse.redirect(new URL("/", request.url));
});

export const config = {
  matcher: [
    // Next.js 내부 파일과 정적 파일은 제외
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // API는 항상 실행
    "/(api|trpc)(.*)",
    // Clerk 내부 경로
    "/__clerk/(.*)",
  ],
};
