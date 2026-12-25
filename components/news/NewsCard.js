import DeleteNewsButton from "@/components/news/DeleteNewsButton";
import NewsThumbnail from "@/components/news/NewsThumbnail";
import SaveNewsButton from "@/components/news/SaveNewsButton";

// 한국 시간 기준 2026-03-31 형식
const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export default function NewsCard({ article }) {
  const { category, publishedAt } = article;
  const title = article.translatedTitle ?? article.originalTitle;

  return (
    // 썸네일은 불러오지 못하면 사라지므로 group-has-[img]로 실제 표시 여부에 맞춘다
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition duration-200 hover:border-gray-300 hover:shadow-lg hover:shadow-gray-900/5 motion-reduce:transition-none dark:border-gray-800 dark:bg-gray-900 dark:hover:border-gray-700 dark:hover:shadow-black/40">
      <DeleteNewsButton articleId={article.id} title={title} />
      {article.imageUrl && <NewsThumbnail imageUrl={article.imageUrl} />}

      <div className="flex flex-1 flex-col p-5 pb-3.5">
        {/* 카테고리 색은 사용자가 정하므로 점에만 쓰고 글자는 늘 읽히는 회색으로 둔다 */}
        <div className="flex items-center gap-2 pr-8 text-xs font-medium text-gray-700 group-has-[img]:pr-0 dark:text-gray-300">
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full bg-gray-400 dark:bg-gray-500"
            style={category ? { backgroundColor: category.color } : undefined}
          />
          <span className="truncate">{category?.name ?? "미분류"}</span>
        </div>

        <h2 className="mt-2.5 line-clamp-3 text-xl font-bold leading-snug group-has-[img]:text-lg tracking-tight break-keep break-words text-gray-900 transition-colors duration-200 group-hover:text-blue-700 motion-reduce:transition-none dark:text-gray-100 dark:group-hover:text-blue-400">
          {/* 링크 영역을 카드 전체로 넓힌다 (저장·삭제 버튼은 z-10으로 그 위에 둔다) */}
          <a
            href={article.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-blue-600 focus-visible:after:ring-inset"
          >
            {title}
            <span className="sr-only"> (새 탭에서 원문 열기)</span>
          </a>
        </h2>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 text-xs text-gray-500 dark:text-gray-400">
          <span className="font-semibold text-gray-700 dark:text-gray-300">
            {article.sourceName}
          </span>
          {publishedAt ? (
            <time dateTime={publishedAt.toISOString()} className="tabular-nums">
              {dateFormatter.format(publishedAt)}
            </time>
          ) : (
            <span>날짜 없음</span>
          )}
        </div>

        {/* flex-1을 p에 직접 주면 늘어난 높이만큼 잘린 줄이 보일 수 있어 감싼다 */}
        <div className="mt-3 flex-1">
          {/* 썸네일이 없는 카드는 그 자리를 더 크고 긴 글로 채운다 */}
          <p className="line-clamp-7 text-base leading-relaxed group-has-[img]:text-[15px] break-keep break-words text-gray-600 group-has-[img]:line-clamp-3 dark:text-gray-300">
            {article.translatedSummary}
          </p>
        </div>

        <div className="mt-4 flex items-start justify-between gap-2">
          {/* 클릭은 제목 링크가 받으므로 화면에만 보이는 안내다 */}
          <span
            aria-hidden="true"
            className="flex shrink-0 items-center gap-1 py-1.5 text-xs font-medium text-blue-600 group-hover:text-blue-700 dark:text-blue-400 dark:group-hover:text-blue-300"
          >
            원문 보기
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
            >
              <path d="M6 14l8-8M7.5 6H14v6.5" />
            </svg>
          </span>
          <SaveNewsButton
            articleId={article.id}
            initialSaved={article.savedToNotion}
          />
        </div>
      </div>
    </article>
  );
}
