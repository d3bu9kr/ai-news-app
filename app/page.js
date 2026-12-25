import LoginModal from "@/components/auth/LoginModal";
import ThemeToggle from "@/components/layout/ThemeToggle";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      {/* 로그인 전 화면에는 헤더가 없어 오른쪽 위에 따로 둔다 */}
      <div className="fixed right-4 top-4">
        <ThemeToggle />
      </div>
      <h1 className="text-4xl font-bold">AI 뉴스 수집기</h1>
      <p className="text-gray-600 dark:text-gray-300">
        해외 AI 뉴스를 한국어 요약으로 빠르게 확인하세요.
      </p>
      <LoginModal />
    </main>
  );
}
