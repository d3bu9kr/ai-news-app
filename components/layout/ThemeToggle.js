"use client";

import { THEME_STORAGE_KEY } from "@/lib/theme";

// 누를 때마다 다크/라이트 모드를 바꾸는 버튼
// 현재 테마는 <html>의 dark 클래스로만 정하므로 아이콘과 안내 문구도 dark: 변형으로 고른다
// (상태를 따로 두지 않아 서버와 브라우저의 첫 화면이 어긋나지 않는다)
export default function ThemeToggle() {
  const toggleTheme = () => {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
    } catch {
      // 저장소를 쓸 수 없으면 이번 화면에만 적용한다
    }
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
    >
      {/* 숨긴 쪽 문구는 접근성 이름에서도 빠진다 */}
      <span className="sr-only dark:hidden">다크 모드로 전환</span>
      <span className="sr-only hidden dark:inline">라이트 모드로 전환</span>
      {/* 라이트 모드: 달 아이콘 */}
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5 dark:hidden"
      >
        <path d="M16.5 11.5A6.5 6.5 0 0 1 8.5 3.5a6.5 6.5 0 1 0 8 8z" />
      </svg>
      {/* 다크 모드: 해 아이콘 */}
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        className="hidden size-5 dark:block"
      >
        <circle cx="10" cy="10" r="3.25" />
        <path d="M10 2v1.5M10 16.5V18M2 10h1.5M16.5 10H18M4.3 4.3l1.1 1.1M14.6 14.6l1.1 1.1M4.3 15.7l1.1-1.1M14.6 5.4l1.1-1.1" />
      </svg>
    </button>
  );
}
