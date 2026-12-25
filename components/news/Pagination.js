import Link from "next/link";

// 현재 페이지의 앞뒤로 보여 줄 페이지 수
const SIBLING_COUNT = 2;

const itemClass =
  "flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm transition-colors";
const linkClass = `${itemClass} border-gray-200 bg-white text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800`;
const currentClass = `${itemClass} border-blue-600 bg-blue-600 font-medium text-white`;
const disabledClass = `${itemClass} cursor-not-allowed border-gray-200 bg-white text-gray-400 opacity-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-500`;

// 첫 페이지, 현재 페이지 주변, 마지막 페이지의 번호를 만든다
// 번호가 이어지지 않는 자리는 null로 표시한다
function getPageItems(page, totalPages) {
  const start = Math.max(1, page - SIBLING_COUNT);
  const end = Math.min(totalPages, page + SIBLING_COUNT);
  const items = [];

  if (start > 1) items.push(1);
  if (start > 2) items.push(null);
  for (let number = start; number <= end; number += 1) items.push(number);
  if (end < totalPages - 1) items.push(null);
  if (end < totalPages) items.push(totalPages);
  return items;
}

// 처음/이전/다음/끝 버튼
function MoveButton({ href, disabled, children }) {
  if (disabled) {
    return (
      <span aria-disabled="true" className={disabledClass}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} className={linkClass}>
      {children}
    </Link>
  );
}

// 현재 페이지는 주소(?page=번호)에 담고, 선택한 카테고리와 검색어는 유지한다
export default function Pagination({ page, totalPages, categorySlug, keyword }) {
  if (totalPages <= 1) return null;

  const isFirst = page === 1;
  const isLast = page === totalPages;

  const getHref = (number) => {
    const params = new URLSearchParams();
    if (categorySlug) params.set("category", categorySlug);
    if (keyword) params.set("q", keyword);
    if (number > 1) params.set("page", number);
    const query = params.toString();
    return query ? `/dashboard?${query}` : "/dashboard";
  };

  return (
    <nav
      aria-label="페이지"
      className="mt-6 flex flex-wrap items-center justify-center gap-2"
    >
      <MoveButton href={getHref(1)} disabled={isFirst}>
        처음
      </MoveButton>
      <MoveButton href={getHref(page - 1)} disabled={isFirst}>
        이전
      </MoveButton>

      {getPageItems(page, totalPages).map((number, index) =>
        number === null ? (
          <span
            key={`gap-${index}`}
            aria-hidden="true"
            className="text-sm text-gray-400 dark:text-gray-500"
          >
            ...
          </span>
        ) : (
          <Link
            key={number}
            href={getHref(number)}
            aria-label={`${number}페이지`}
            aria-current={number === page ? "page" : undefined}
            className={number === page ? currentClass : linkClass}
          >
            {number}
          </Link>
        ),
      )}

      <MoveButton href={getHref(page + 1)} disabled={isLast}>
        다음
      </MoveButton>
      <MoveButton href={getHref(totalPages)} disabled={isLast}>
        끝
      </MoveButton>
    </nav>
  );
}
