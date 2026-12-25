"use client";

import Link from "next/link";
import { SignOutButton, UserButton } from "@clerk/nextjs";
import ThemeToggle from "@/components/layout/ThemeToggle";

// 메인 콘텐츠 맨 위의 헤더. 오른쪽 위에 테마 전환 버튼을 둔다
// 로고와 사용자 메뉴는 사이드바가 숨겨지는 모바일에서만 보인다
export default function Header() {
  return (
    <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div className="flex h-16 items-center justify-between gap-4 px-6 md:justify-end md:px-8">
        <Link
          href="/dashboard"
          className="text-lg font-bold text-gray-900 md:hidden dark:text-gray-100"
        >
          AI 뉴스 수집기
        </Link>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <div className="flex items-center gap-4 md:hidden">
            <UserButton showName />
            <SignOutButton>
              <button
                type="button"
                className="cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-900 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:text-gray-100 dark:hover:bg-gray-800"
              >
                로그아웃
              </button>
            </SignOutButton>
          </div>
        </div>
      </div>
    </header>
  );
}
