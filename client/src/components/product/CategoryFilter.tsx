import { PRODUCT_CATEGORIES, type Category } from '../../types/product'

type SelectedCategory = Category | 'All'

interface CategoryFilterProps {
  selectedCategory: SelectedCategory
  onCategoryChange: (category: SelectedCategory) => void
}

const categoryOptions: SelectedCategory[] = ['All', ...PRODUCT_CATEGORIES]

export default function CategoryFilter({
  selectedCategory,
  onCategoryChange,
}: CategoryFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filter by category"
      className="flex flex-wrap gap-2"
    >
      {categoryOptions.map((category) => {
        const isSelected = category === selectedCategory

        return (
          <button
            key={category}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onCategoryChange(category)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94651f] ${
              isSelected
                ? 'border-[#94651f] bg-[#94651f] text-white'
                : 'border-[#f2e1ba] bg-[#fffaf0] text-[#94651f] hover:bg-[#f2e1ba]'
            }`}
          >
            {category}
          </button>
        )
      })}
    </div>
  )
}