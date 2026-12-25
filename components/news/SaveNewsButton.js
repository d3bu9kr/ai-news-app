"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const defaultError = "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.";

function getLabel(saved, saving) {
  if (saved) return "저장됨";
  return saving ? "저장 중..." : "뉴스 저장";
}

// 기사를 Notion에 저장하는 버튼
export default function SaveNewsButton({ articleId, initialSaved }) {
  const router = useRouter();
  const [savedNow, setSavedNow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const saved = initialSaved || savedNow;

  const saveNews = async () => {
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/notion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? defaultError);
        return;
      }
      setSavedNow(true);
      // 다른 페이지에 다녀와도 저장 상태가 유지되도록 목록을 갱신한다
      router.refresh();
    } catch {
      setError(defaultError);
    } finally {
      setSaving(false);
    }
  };

  return (
    // 카드 전체를 덮는 원문 링크보다 위에 둔다
    <div className="relative z-10 flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={saveNews}
        disabled={saved || saving}
        title={saved ? "Notion에 저장된 뉴스" : "Notion에 저장"}
        className="-mr-2 flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-default disabled:bg-transparent disabled:text-gray-500 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-gray-100 dark:disabled:bg-transparent dark:disabled:text-gray-400"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
          className="size-3.5"
        >
          <path d="M5.5 3.5h9v13L10 13l-4.5 3.5z" />
        </svg>
        {getLabel(saved, saving)}
      </button>
      <p role="status" className="text-right text-xs text-red-600 empty:hidden dark:text-red-400">
        {error}
      </p>
    </div>
  );
}
