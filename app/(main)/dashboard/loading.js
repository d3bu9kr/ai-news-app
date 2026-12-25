import NewsGridSkeleton from "@/components/news/NewsGridSkeleton";

// 대시보드에 처음 들어올 때 제목·카테고리 바·카드 목록 자리를 표시한다
export default function DashboardLoading() {
  return (
    <>
      <div
        aria-hidden="true"
        className="mb-6 flex animate-pulse items-center justify-between gap-3"
      >
        <div className="h-8 w-28 rounded-lg bg-gray-200 dark:bg-gray-800" />
        <div className="h-9 w-28 rounded-lg bg-gray-200 dark:bg-gray-800" />
      </div>
      <div
        aria-hidden="true"
        className="mb-6 h-8 w-full max-w-xl animate-pulse rounded-full bg-gray-200 dark:bg-gray-800"
      />
      <NewsGridSkeleton />
    </>
  );
}
