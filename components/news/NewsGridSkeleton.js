// 카드 목록을 불러오는 동안 보여 주는 자리 표시 (NewsCard와 같은 구조)
export default function NewsGridSkeleton({ count = 9 }) {
  return (
    <div role="status">
      <span className="sr-only">뉴스를 불러오는 중입니다.</span>
      <ul
        aria-hidden="true"
        className="grid animate-pulse grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: count }, (_, index) => (
          <li
            key={index}
            className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
          >
            {/* 메타: 카테고리 + 출처 */}
            <div className="flex items-center justify-between">
              <div className="h-5 w-16 rounded-full bg-gray-200" />
              <div className="h-3 w-20 rounded bg-gray-200" />
            </div>
            {/* 제목 2줄 */}
            <div className="space-y-2">
              <div className="h-4 rounded bg-gray-200" />
              <div className="h-4 w-2/3 rounded bg-gray-200" />
            </div>
            {/* 요약 3줄 */}
            <div className="space-y-2">
              <div className="h-3 rounded bg-gray-100" />
              <div className="h-3 rounded bg-gray-100" />
              <div className="h-3 w-4/5 rounded bg-gray-100" />
            </div>
            {/* 하단: 날짜 + 액션 */}
            <div className="flex items-center justify-between pt-1">
              <div className="h-3 w-20 rounded bg-gray-200" />
              <div className="h-3 w-24 rounded bg-gray-200" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
