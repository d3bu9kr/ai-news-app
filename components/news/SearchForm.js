import Form from "next/form";
import Link from "next/link";

// 검색어 최대 길이 (page.js에서도 같은 값으로 자른다)
export const KEYWORD_MAX_LENGTH = 100;

// 검색어는 주소(?q=검색어)에 담는다
// 검색 버튼이나 Enter로 제출하며, 선택한 카테고리는 유지하고 페이지는 처음으로 돌아간다
export default function SearchForm({ keyword, categorySlug }) {
  const clearHref = categorySlug
    ? `/dashboard?${new URLSearchParams({ category: categorySlug })}`
    : "/dashboard";

  return (
    // 검색어를 지웠을 때 입력란도 비우도록 검색어가 바뀌면 다시 그린다
    <Form
      key={keyword}
      action="/dashboard"
      role="search"
      className="ml-auto flex items-center gap-2"
    >
      {categorySlug && (
        <input type="hidden" name="category" value={categorySlug} />
      )}
      <input
        type="search"
        name="q"
        defaultValue={keyword}
        maxLength={KEYWORD_MAX_LENGTH}
        placeholder="제목이나 요약에서 검색"
        aria-label="검색어"
        className="w-48 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 sm:w-64 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500"
      />
      <button
        type="submit"
        className="shrink-0 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
      >
        검색
      </button>
      {keyword && (
        <Link
          href={clearHref}
          className="shrink-0 text-sm text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
        >
          검색어 지우기
        </Link>
      )}
    </Form>
  );
}
