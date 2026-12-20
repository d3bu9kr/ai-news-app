"use client";

import Link from "next/link";
import { SignOutButton, UserButton } from "@clerk/nextjs";

// 사이드바가 숨겨지는 모바일에서만 보인다
export default function Header() {
  return (
    <header className="border-b border-gray-200 bg-white md:hidden">
      <div className="flex h-16 items-center justify-between px-6">
        <Link href="/dashboard" className="text-lg font-bold">
          AI 뉴스 수집기
        </Link>
        <div className="flex items-center gap-4">
          <UserButton showName />
          <SignOutButton>
            <button
              type="button"
              className="cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-sm transition-colors hover:bg-gray-100"
            >
              로그아웃
            </button>
          </SignOutButton>
        </div>
      </div>
    </header>
  );
}
