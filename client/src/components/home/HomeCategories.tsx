import { Link } from 'react-router-dom'
import ProductImage from '../product/ProductImage'
import {
  PRODUCT_CATEGORIES,
  type Category,
  type Product,
} from '../../types/product'

interface HomeCategoriesProps {
  products: Product[]
}

const categoryDisplayOrder: Category[] = [
  'Katan Silk',
  'Georgette',
  'Tissue',
  'Kora Organza',
  'Bridal',
]

export default function HomeCategories({ products }: HomeCategoriesProps) {
  const categories = [...PRODUCT_CATEGORIES]
    .sort(
      (first, second) =>
        categoryDisplayOrder.indexOf(first) -
        categoryDisplayOrder.indexOf(second),
    )
    .map((category, index) => ({
      category,
      index,
      image: products.find(
        (product) =>
          product.category === category && product.image !== undefined,
      )?.image,
    }))

  return (
    <section
      id="home-categories"
      className="scroll-mt-24 space-y-6 border-t border-[#e9dfcf] pt-4"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#244da6] sm:text-xs">
            The Banaras edit
          </p>
          <h2 className="mt-1 font-serif text-4xl leading-tight tracking-[-0.03em] text-[#17243c] sm:text-5xl">
            Shop by category
          </h2>
        </div>
        <p className="max-w-xs text-xs leading-5 text-[#526078] sm:mb-1">
          Explore the available categories to find sarees in the collection.
        </p>
      </div>
      <ul className="grid grid-cols-2 items-start gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-6 md:items-end md:gap-x-4">
        {categories.map(({ category, index, image }) => (
          <li
            key={category}
            className={
              index === 0 ? 'col-span-2 md:col-span-2' : 'md:col-span-1'
            }
          >
            <Link
              to={`/shop?category=${encodeURIComponent(category)}`}
              className="group block border-b border-[#e9dfcf] pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d55ae]"
            >
              <ProductImage
                src={image}
                alt={`${category} saree`}
                className={`w-full object-cover ${
                  index === 0 ? 'aspect-[5/4]' : 'aspect-[4/5]'
                }`}
              />
              <span className="mt-2 flex items-center justify-between gap-2">
                <span className="font-serif text-sm text-[#17243c] sm:text-base">
                  {category}
                </span>
                <span
                  className="text-xs text-[#526078] transition-colors group-hover:text-[#244da6]"
                  aria-hidden="true"
                >
                  →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
