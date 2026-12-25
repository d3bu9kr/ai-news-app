"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";

export default function DashboardError({ reset }) {
  const router = useRouter();

  // 서버에서 데이터를 다시 가져온 뒤 오류 화면을 닫는다
  const retry = () => {
    startTransition(() => {
      router.refresh();
      reset();
    });
  };

  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center py-20 text-center"
    >
      <p className="text-sm text-gray-500 dark:text-gray-400">뉴스를 불러오지 못했습니다.</p>
      <button
        type="button"
        onClick={retry}
        className="mt-4 cursor-pointer rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
      >
        다시 시도
      </button>
    </div>
  );
}
