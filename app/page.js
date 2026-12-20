import LoginModal from "@/components/auth/LoginModal";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-4xl font-bold">AI 뉴스 수집기</h1>
      <p className="text-gray-600">
        해외 AI 뉴스를 한국어 요약으로 빠르게 확인하세요.
      </p>
      <LoginModal />
    </main>
  );
}
