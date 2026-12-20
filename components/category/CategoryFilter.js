import Link from "next/link";
import AddCategoryButton from "@/components/category/AddCategoryButton";

const tabClass =
  "rounded-full px-4 py-1.5 text-sm font-medium transition-colors";
const selectedClass = "ring-2 ring-offset-1";

// 선택한 카테고리는 주소(?category=슬러그)에 담는다
export default function CategoryFilter({ categories, selectedId }) {
  return (
    <nav
      aria-label="카테고리"
      className="mb-6 flex flex-wrap items-center gap-2"
    >
      <Link
        href="/dashboard"
        aria-current={selectedId ? undefined : "page"}
        className={`${tabClass} bg-gray-100 text-gray-700 hover:bg-gray-200 ${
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
            href={`/dashboard?${new URLSearchParams({ category: slug })}`}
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
