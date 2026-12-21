"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const defaultError = "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.";

function getLabel(saved, saving) {
  if (saved) return "저장됨";
  return saving ? "저장 중..." : "뉴스 저장";
}

// 기사를 Notion에 저장하는 버튼 (children은 버튼 왼쪽에 놓인다)
export default function SaveNewsButton({ articleId, initialSaved, children }) {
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
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        {children}
        <button
          type="button"
          onClick={saveNews}
          disabled={saved || saving}
          title={saved ? "Notion에 저장된 뉴스" : "Notion에 저장"}
          className="cursor-pointer text-xs text-gray-600 transition-colors hover:text-gray-900 disabled:cursor-not-allowed disabled:text-gray-400"
        >
          {getLabel(saved, saving)}
        </button>
      </div>
      <p role="status" className="text-right text-xs text-red-600 empty:hidden">
        {error}
      </p>
    </div>
  );
}
