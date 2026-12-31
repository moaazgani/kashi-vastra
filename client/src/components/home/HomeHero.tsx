import { Link } from 'react-router-dom'
import ProductImage from '../product/ProductImage'

interface HomeHeroProps {
  image?: string
}

export default function HomeHero({ image }: HomeHeroProps) {
  return (
    <section className="-mx-4 grid overflow-hidden border-y border-[#e9dfcf] bg-[#faf5eb] sm:-mx-6 md:grid-cols-2">
      <div className="flex min-h-[390px] flex-col justify-center px-6 py-12 sm:px-12 md:px-10 lg:min-h-[520px] lg:px-16">
        <p className="flex items-center gap-2 text-sm text-[#244da6]">
          <span className="h-px w-5 bg-[#c38b2b]" aria-hidden="true" />
          Banarasi sarees
        </p>
        <h1 className="mt-4 font-serif text-5xl leading-[0.98] tracking-[-0.045em] text-[#17243c] sm:text-6xl">
          Banarasi
          <br />
          sarees,
          <br />
          <span className="whitespace-nowrap font-serif text-[clamp(2.2rem,4.7vw,3.8rem)] italic text-[#2d55ae]">
            woven to keep.
          </span>
        </h1>
        <p className="mt-5 max-w-md text-sm leading-6 text-[#526078] sm:text-base">
          Discover handwoven sarees that bring timeless craft and thoughtful
          detail to every occasion.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex min-h-11 w-fit items-center gap-3 bg-[#17243c] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#263b60] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d55ae] focus-visible:ring-offset-2"
        >
          Shop collection
          <span aria-hidden="true">→</span>
        </Link>
      </div>
      <div className="relative min-h-[280px] bg-[#e8dfd1] sm:min-h-[400px] md:min-h-[460px] lg:min-h-[520px]">
        {image ? (
          <ProductImage
            src={image}
            alt="Saree from the collection"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center bg-[#e8dfd1] p-8 text-center font-serif text-2xl text-[#526078]"
            role="img"
            aria-label="Saree photo unavailable"
          >
            Explore the collection
          </div>
        )}
      </div>
    </section>
  )
}
