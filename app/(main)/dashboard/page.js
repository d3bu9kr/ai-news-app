import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import CategoryFilter from "@/components/category/CategoryFilter";
import NewsGrid from "@/components/news/NewsGrid";
import { getArticles, getCategories } from "@/lib/db/queries";

export const metadata = {
  title: "대시보드 | AI 뉴스 수집기",
};

const PAGE_SIZE = 12;
const MAX_PAGE = 100;

// 잘못된 값은 첫 페이지로 처리한다
function parsePage(value) {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? Math.min(page, MAX_PAGE) : 1;
}

export default async function DashboardPage({ searchParams }) {
  // 미들웨어와 별개로 페이지에서도 로그인 여부를 확인
  const { userId } = await auth();
  if (!userId) redirect("/");

  const params = await searchParams;
  const page = parsePage(params.page);

  const categories = await getCategories();
  // 없는 카테고리를 지정하면 전체를 보여 준다
  const selected = categories.find(({ slug }) => slug === params.category);

  // '더 보기'를 누를 때마다 처음부터 page개 분량까지 이어서 보여 준다
  const { items, hasMore } = await getArticles({
    categoryId: selected?.id,
    limit: page * PAGE_SIZE,
  });

  const moreParams = new URLSearchParams({ page: page + 1 });
  if (selected) moreParams.set("category", selected.slug);

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">대시보드</h1>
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

      {hasMore && page < MAX_PAGE && (
        <div className="mt-6 text-center">
          <Link
            href={`/dashboard?${moreParams}`}
            scroll={false}
            className="inline-block rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
          >
            더 보기
          </Link>
        </div>
      )}
    </>
  );
}
