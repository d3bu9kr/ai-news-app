"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";

const menuItems = [{ href: "/dashboard", label: "대시보드" }];

// 태블릿 이상에서만 보인다 (모바일은 Header가 대신한다)
export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-gray-200 bg-white md:flex dark:border-gray-800 dark:bg-gray-900">
      <Link
        href="/dashboard"
        className="flex items-center gap-2 px-6 py-5 text-lg font-bold text-gray-900 dark:text-gray-100"
      >
        <span
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-lg bg-blue-600 text-sm text-white"
        >
          AI
        </span>
        AI 뉴스 수집기
      </Link>

      <nav aria-label="주 메뉴" className="flex-1 px-3">
        {menuItems.map(({ href, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm ${
                active
                  ? "bg-blue-50 font-medium text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
                  : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      {/* 로그아웃은 사용자 버튼의 메뉴에 있다. 높이 h-16은 푸터와 같게 유지한다 */}
      <div className="flex h-16 shrink-0 items-center border-t border-gray-200 px-4 dark:border-gray-800">
        <UserButton showName />
      </div>
    </aside>
  );
}
