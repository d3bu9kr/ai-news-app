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
    <article className="relative flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <DeleteNewsButton articleId={article.id} title={title} />
      {article.imageUrl && <NewsThumbnail imageUrl={article.imageUrl} />}

      <div className="flex flex-1 flex-col gap-3 p-4">
        {/* 썸네일이 없으면 삭제 버튼이 출처를 가리지 않게 오른쪽을 비운다 */}
        <div
          className={`flex items-center justify-between gap-2 ${article.imageUrl ? "" : "pr-7"}`}
        >
          {category ? (
            <span
              className="rounded-full px-2 py-0.5 text-xs font-medium"
              style={{
                backgroundColor: `${category.color}20`,
                color: category.color,
              }}
            >
              {category.name}
            </span>
          ) : (
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
              미분류
            </span>
          )}
          <span className="text-xs text-gray-400">{article.sourceName}</span>
        </div>

        <h2 className="line-clamp-2 text-base font-semibold leading-snug text-gray-900">
          {title}
        </h2>

        {/* flex-1을 p에 직접 주면 늘어난 높이만큼 잘린 줄이 보일 수 있어 감싼다 */}
        <div className="flex-1">
          <p className="line-clamp-3 text-sm leading-relaxed text-gray-600">
            {article.translatedSummary}
          </p>
        </div>

        <div className="flex items-start justify-between gap-2 pt-1">
          {publishedAt ? (
            <time
              dateTime={publishedAt.toISOString()}
              className="text-xs text-gray-400"
            >
              {dateFormatter.format(publishedAt)}
            </time>
          ) : (
            <span className="text-xs text-gray-400">날짜 없음</span>
          )}
          <SaveNewsButton
            articleId={article.id}
            initialSaved={article.savedToNotion}
          >
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 hover:underline"
            >
              원문 보기
            </a>
          </SaveNewsButton>
        </div>
      </div>
    </article>
  );
}
