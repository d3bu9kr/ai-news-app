"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MAX_NAME,
  MAX_SLUG,
  parseCategory,
  pickCategoryColor,
} from "@/lib/category";

const defaultError =
  "카테고리를 추가하지 못했습니다. 잠시 후 다시 시도해 주세요.";
const emptyForm = { name: "", slug: "", color: "" };

const labelClass = "mb-1 block text-sm font-medium text-gray-900 dark:text-gray-100";
const inputClass =
  "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500";

export default function AddCategoryButton({ usedColors }) {
  const router = useRouter();
  const dialogRef = useRef(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const open = () => {
    setForm({ ...emptyForm, color: pickCategoryColor(usedColors) });
    setError("");
    dialogRef.current.showModal();
  };
  const close = () => dialogRef.current.close();

  const handleChange = ({ target }) =>
    setForm((prev) => ({ ...prev, [target.name]: target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;

    const { category, error: inputError } = parseCategory(form);
    if (inputError) {
      setError(inputError);
      return;
    }

    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(category),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? defaultError);
        return;
      }
      close();
      // 서버에서 카테고리 목록을 다시 불러온다
      router.refresh();
    } catch {
      setError(defaultError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="flex cursor-pointer items-center gap-1 rounded-full border border-dashed border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-400 transition-colors hover:border-blue-400 hover:text-blue-600 dark:border-gray-600 dark:text-gray-500 dark:hover:border-blue-400 dark:hover:text-blue-400"
      >
        <span aria-hidden="true">+</span>
        카테고리 추가
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="add-category-title"
        // 저장하는 동안에는 Esc로 닫지 않는다
        onCancel={(event) => saving && event.preventDefault()}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-6 shadow-xl backdrop:bg-black/40 dark:bg-gray-900 dark:ring-1 dark:ring-gray-800 dark:backdrop:bg-black/60"
      >
        <h2
          id="add-category-title"
          className="mb-4 text-base font-semibold text-gray-900 dark:text-gray-100"
        >
          카테고리 추가
        </h2>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <div>
            <label htmlFor="category-name" className={labelClass}>
              이름
            </label>
            <input
              id="category-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              maxLength={MAX_NAME}
              placeholder="의료AI"
              autoComplete="off"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="category-slug" className={labelClass}>
              슬러그
            </label>
            <input
              id="category-slug"
              name="slug"
              value={form.slug}
              onChange={handleChange}
              maxLength={MAX_SLUG}
              placeholder="medical"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-describedby="category-slug-hint"
              className={inputClass}
            />
            <p id="category-slug-hint" className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              주소에 쓰는 이름입니다. 영문 소문자, 숫자, 하이픈(-)만 쓸 수
              있습니다.
            </p>
          </div>

          <div>
            <p className={labelClass}>색상</p>
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-5 rounded border border-gray-200 dark:border-gray-700"
                style={{ backgroundColor: form.color }}
              />
              <span className="font-mono text-sm text-gray-600 dark:text-gray-300">
                {form.color}
              </span>
              <span className="text-xs text-gray-400 dark:text-gray-500">자동 지정</span>
            </div>
          </div>

          <p role="alert" className="text-sm text-red-600 empty:hidden dark:text-red-400">
            {error}
          </p>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={close}
              disabled={saving}
              className="cursor-pointer rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "저장 중..." : "저장"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
