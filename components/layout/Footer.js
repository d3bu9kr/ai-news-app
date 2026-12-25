// 메인 콘텐츠 아래에 표시하는 저작권 안내 (높이 h-16은 사이드바 하단과 같게 유지한다)
export default function Footer() {
  return (
    <footer className="flex h-16 items-center justify-center border-t border-gray-200 px-6 text-center text-xs text-gray-500 md:px-8 dark:border-gray-800 dark:text-gray-400">
      Copyright 2026 AI 뉴스 수집기. Powered by Claude.
    </footer>
  );
}
