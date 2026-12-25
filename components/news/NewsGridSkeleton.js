// 카드 목록을 불러오는 동안 보여 주는 자리 표시 (NewsCard와 같은 구조)
export default function NewsGridSkeleton({ count = 9 }) {
  return (
    <div role="status">
      <span className="sr-only">뉴스를 불러오는 중입니다.</span>
      <ul
        aria-hidden="true"
        className="grid animate-pulse grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"
      >
        {Array.from({ length: count }, (_, index) => (
          <li
            key={index}
            className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
          >
            {/* 카테고리 */}
            <div className="h-3 w-20 rounded bg-gray-200 dark:bg-gray-800" />
            {/* 제목 2줄 */}
            <div className="mt-4 space-y-2.5">
              <div className="h-4 rounded bg-gray-200 dark:bg-gray-800" />
              <div className="h-4 w-2/3 rounded bg-gray-200 dark:bg-gray-800" />
            </div>
            {/* 출처 + 날짜 */}
            <div className="mt-4 h-3 w-32 rounded bg-gray-200 dark:bg-gray-800" />
            {/* 요약 5줄 */}
            <div className="mt-5 space-y-3">
              <div className="h-3 rounded bg-gray-100 dark:bg-gray-800/60" />
              <div className="h-3 rounded bg-gray-100 dark:bg-gray-800/60" />
              <div className="h-3 rounded bg-gray-100 dark:bg-gray-800/60" />
              <div className="h-3 rounded bg-gray-100 dark:bg-gray-800/60" />
              <div className="h-3 w-4/5 rounded bg-gray-100 dark:bg-gray-800/60" />
            </div>
            {/* 하단: 원문 보기 + 저장 */}
            <div className="mt-6 flex items-center justify-between">
              <div className="h-3 w-16 rounded bg-gray-200 dark:bg-gray-800" />
              <div className="h-3 w-16 rounded bg-gray-200 dark:bg-gray-800" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
