"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

const defaultError = "뉴스를 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.";

function getResultMessage({ saved, failed, failedSources }) {
  const messages = [
    saved > 0
      ? `새 뉴스 ${saved}건을 저장했습니다.`
      : "새로운 뉴스가 없습니다.",
  ];
  if (failed > 0) messages.push(`번역하지 못한 뉴스: ${failed}건`);
  if (failedSources.length > 0) {
    messages.push(`가져오지 못한 사이트: ${failedSources.join(", ")}`);
  }
  return messages.join(" ");
}

export default function FetchNewsButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [message, setMessage] = useState("");
  const pending = loading || refreshing;

  const fetchNews = async () => {
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/news/fetch", { method: "POST" });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error ?? defaultError);
        return;
      }
      setMessage(getResultMessage(data));
      // 서버에서 목록을 다시 불러온다
      startRefresh(() => router.refresh());
    } catch {
      setMessage(defaultError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <p role="status" className="text-sm text-gray-600 dark:text-gray-300">
        {message}
      </p>
      <button
        type="button"
        onClick={fetchNews}
        disabled={pending}
        className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "가져오는 중..." : "뉴스 가져오기"}
      </button>
    </div>
  );
}
