import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import CategoryFilter from "@/components/category/CategoryFilter";
import FetchNewsButton from "@/components/news/FetchNewsButton";
import NewsGrid from "@/components/news/NewsGrid";
import Pagination from "@/components/news/Pagination";
import { getArticles, getCategories } from "@/lib/db/queries";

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

export default async function DashboardPage({ searchParams }) {
  // 미들웨어와 별개로 페이지에서도 로그인 여부를 확인
  const { userId } = await auth();
  if (!userId) redirect("/");

  const params = await searchParams;

  const categories = await getCategories();
  // 없는 카테고리를 지정하면 전체를 보여 준다
  const selected = categories.find(({ slug }) => slug === params.category);

  const { items, page, totalPages } = await getArticles({
    categoryId: selected?.id,
    page: parsePage(params.page),
    pageSize: PAGE_SIZE,
  });

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">대시보드</h1>
        <FetchNewsButton />
      </div>
      <CategoryFilter categories={categories} selectedId={selected?.id} />

      {items.length > 0 ? (
        <NewsGrid articles={items} />
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div aria-hidden="true" className="mb-4 text-5xl text-gray-300">
            📭
          </div>
          <p className="text-sm text-gray-500">
            {selected
              ? "이 카테고리에는 아직 뉴스가 없습니다."
              : "아직 수집된 뉴스가 없습니다."}
          </p>
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        categorySlug={selected?.slug}
      />
    </>
  );
}
