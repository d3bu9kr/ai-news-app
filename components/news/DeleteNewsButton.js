"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

const DEFAULT_ERROR = "삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.";

// 카드 오른쪽 위에 놓이는 기사 삭제 버튼
// 마우스를 쓰는 기기에서는 카드에 올리거나 포커스가 있을 때만 보인다 (터치 기기는 항상 표시)
// 지운 뒤 목록을 다시 불러와 카드를 없애고 빈자리를 다음 기사로 채운다
export default function DeleteNewsButton({ articleId, title }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const [error, setError] = useState("");
  const busy = deleting || refreshing;

  const deleteNews = async () => {
    // 모든 사용자의 목록에서 사라지고 되돌릴 수 없으므로 한 번 더 묻는다
    if (!window.confirm(`'${title}' 뉴스를 삭제할까요?`)) return;

    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`/api/news/${articleId}`, {
        method: "DELETE",
      });
      // 404는 이미 지워진 기사이므로 목록만 갱신한다
      if (!response.ok && response.status !== 404) {
        const data = await response.json().catch(() => ({}));
        setError(data.error ?? DEFAULT_ERROR);
        return;
      }
      // 목록을 다시 받을 때까지 버튼을 비활성화해 둔다
      startTransition(() => router.refresh());
    } catch {
      setError(DEFAULT_ERROR);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="absolute right-2 top-2 z-10 flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={deleteNews}
        disabled={busy}
        title="뉴스 삭제"
        aria-label="뉴스 삭제"
        className={`flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/90 text-gray-500 shadow-sm ring-1 ring-gray-200 transition hover:text-gray-900 dark:bg-gray-800/90 dark:text-gray-400 dark:ring-gray-700 dark:hover:text-gray-100 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed ${
          busy
            ? "opacity-50"
            : "pointer-fine:opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="size-3.5"
        >
          <path d="M5 5l10 10M15 5L5 15" />
        </svg>
      </button>
      <p
        role="status"
        className="max-w-48 rounded-md bg-white px-2 py-1 text-right text-xs text-red-600 shadow-sm ring-1 ring-gray-200 empty:hidden dark:bg-gray-800 dark:text-red-400 dark:ring-gray-700"
      >
        {error}
      </p>
    </div>
  );
}
