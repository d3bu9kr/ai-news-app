import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import CategoryFilter from "@/components/category/CategoryFilter";
import FetchNewsButton from "@/components/news/FetchNewsButton";
import NewsGrid from "@/components/news/NewsGrid";
import NewsGridSkeleton from "@/components/news/NewsGridSkeleton";
import Pagination from "@/components/news/Pagination";
import SearchForm, { KEYWORD_MAX_LENGTH } from "@/components/news/SearchForm";
import { getArticleCount, getArticles, getCategories } from "@/lib/db/queries";

export const metadata = {
  title: "대시보드 | AI 뉴스 수집기",
};

// 한 페이지에 보여 줄 카드 수
const PAGE_SIZE = 9;

// 잘못된 값은 첫 페이지로 처리한다
function parsePage(value) {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

// 앞뒤 공백을 빼고 최대 길이로 자른다 (값이 여러 개면 첫 번째만 쓴다)
function parseKeyword(value) {
  const keyword = Array.isArray(value) ? value[0] : value;
  return (keyword ?? "").trim().slice(0, KEYWORD_MAX_LENGTH);
}

export default async function DashboardPage({ searchParams }) {
  // 미들웨어와 별개로 페이지에서도 로그인 여부를 확인
  const { userId } = await auth();
  if (!userId) redirect("/");

  const params = await searchParams;

  const [categories, totalCount] = await Promise.all([
    getCategories(),
    getArticleCount(),
  ]);
  // 없는 카테고리를 지정하면 전체를 보여 준다
  const selected = categories.find(({ slug }) => slug === params.category);
  const keyword = parseKeyword(params.q);

  const page = parsePage(params.page);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">대시보드</h1>
          {/* 필터와 관계없이 DB에 저장된 뉴스 전체 개수 */}
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            총 {totalCount.toLocaleString("ko-KR")}개의 뉴스
          </span>
        </div>
        <FetchNewsButton />
      </div>
      {/* 카테고리 목록과 같은 줄의 오른쪽 끝에 검색창을 둔다 (좁으면 다음 줄로 내려간다) */}
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-3">
        <CategoryFilter
          categories={categories}
          selectedId={selected?.id}
          keyword={keyword}
        />
        <SearchForm keyword={keyword} categorySlug={selected?.slug} />
      </div>

      {/* 필터나 페이지가 바뀌면 key가 달라져 목록 자리에 스켈레톤을 다시 보여 준다 */}
      <Suspense
        key={`${selected?.slug ?? ""}|${keyword}|${page}`}
        fallback={<NewsGridSkeleton count={PAGE_SIZE} />}
      >
        <NewsList category={selected} keyword={keyword} page={page} />
      </Suspense>
    </>
  );
}

// 카드 목록, 빈 상태, 페이지 번호 (기사를 불러오는 동안은 Suspense가 스켈레톤을 보여 준다)
async function NewsList({ category, keyword, page: requestedPage }) {
  const { items, page, totalPages } = await getArticles({
    categoryId: category?.id,
    keyword,
    page: requestedPage,
    pageSize: PAGE_SIZE,
  });

  return (
    <>
      {items.length > 0 ? (
        <NewsGrid articles={items} />
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div aria-hidden="true" className="mb-4 text-5xl text-gray-300 dark:text-gray-600">
            📭
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {keyword
              ? `'${keyword}'에 대한 검색 결과가 없습니다.`
              : category
                ? "이 카테고리에는 아직 뉴스가 없습니다."
                : "아직 수집된 뉴스가 없습니다."}
          </p>
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        categorySlug={category?.slug}
        keyword={keyword}
      />
    </>
  );
}
