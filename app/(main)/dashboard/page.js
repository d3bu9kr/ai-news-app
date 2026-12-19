import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export const metadata = {
  title: "대시보드 | AI 뉴스",
};

export default async function DashboardPage() {
  // 미들웨어와 별개로 페이지에서도 로그인 여부를 확인
  const { userId } = await auth();
  if (!userId) redirect("/");

  return (
    <>
      <h1 className="text-2xl font-bold">대시보드</h1>
      <p className="mt-2 text-gray-600">아직 수집된 뉴스가 없습니다.</p>
    </>
  );
}
