"use client";

import Link from "next/link";
import { SignOutButton, UserButton } from "@clerk/nextjs";

export default function Header() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/dashboard" className="text-lg font-bold">
          AI 뉴스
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
