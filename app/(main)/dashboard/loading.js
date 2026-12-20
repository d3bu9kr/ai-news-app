// 목록을 불러오는 동안 보여 주는 카드 모양의 자리 표시
export default function DashboardLoading() {
  return (
    <div role="status">
      <span className="sr-only">뉴스를 불러오는 중입니다.</span>
      <div aria-hidden="true" className="animate-pulse">
        <div className="h-8 w-28 rounded-lg bg-gray-200" />
        <div className="mt-6 h-8 w-full max-w-xl rounded-full bg-gray-200" />
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white"
            >
              <div className="space-y-3 p-4">
                <div className="h-6 w-24 rounded-full bg-gray-200" />
                <div className="h-5 rounded bg-gray-200" />
                <div className="h-16 rounded bg-gray-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
