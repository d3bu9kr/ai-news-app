import Link from "next/link";
import AddCategoryButton from "@/components/category/AddCategoryButton";

const tabClass =
  "rounded-full px-4 py-1.5 text-sm font-medium transition-colors";
// 다크 모드에서는 ring 사이의 간격을 페이지 배경색으로 칠한다
const selectedClass = "ring-2 ring-offset-1 dark:ring-offset-gray-950";

// 카테고리 탭의 주소 (검색어는 유지한다)
function getHref(slug, keyword) {
  const params = new URLSearchParams();
  if (slug) params.set("category", slug);
  if (keyword) params.set("q", keyword);
  const query = params.toString();
  return query ? `/dashboard?${query}` : "/dashboard";
}

// 선택한 카테고리는 주소(?category=슬러그)에 담는다
export default function CategoryFilter({ categories, selectedId, keyword }) {
  return (
    <nav
      aria-label="카테고리"
      className="flex flex-wrap items-center gap-2"
    >
      <Link
        href={getHref(null, keyword)}
        aria-current={selectedId ? undefined : "page"}
        className={`${tabClass} bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 ${
          selectedId ? "" : `${selectedClass} ring-gray-400`
        }`}
      >
        전체
      </Link>
      {categories.map(({ id, name, slug, color }) => {
        const selected = id === selectedId;
        return (
          <Link
            key={id}
            href={getHref(slug, keyword)}
            aria-current={selected ? "page" : undefined}
            className={`${tabClass} ${selected ? selectedClass : ""}`}
            // 색상은 DB 값이라 Tailwind 클래스로 만들 수 없다 (ring은 글자색을 따른다)
            style={{ backgroundColor: `${color}20`, color }}
          >
            {name}
          </Link>
        );
      })}
      <AddCategoryButton usedColors={categories.map(({ color }) => color)} />
    </nav>
  );
}
