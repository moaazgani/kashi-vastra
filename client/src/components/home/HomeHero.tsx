import { Link } from 'react-router-dom'
import heroImage from '../../accets/hero.jpg'
import ProductImage from '../product/ProductImage'

interface HomeHeroProps {
  image?: string
}

export default function HomeHero(_props: HomeHeroProps) {
  return (
    <section className="mx-auto grid w-full max-w-[1440px] grid-cols-1 overflow-visible border-y border-[var(--line)] bg-[var(--cream)] lg:h-[560px] lg:grid-cols-2 lg:overflow-hidden">
      <div className="flex flex-col items-center justify-center px-5 py-8 text-center sm:px-10 lg:items-start lg:px-12 lg:py-8 lg:text-left">
        <p className="flex items-center justify-center gap-3 text-sm font-semibold text-[var(--warm)] md:text-base lg:justify-start">
          <span className="h-px w-9 bg-[var(--gold)]" aria-hidden="true" />
          From our family in Varanasi
        </p>
        <h1 className="home-hero-title my-4 text-center text-[clamp(2.1rem,9vw,4.5rem)] leading-[1.05] tracking-[-0.045em] text-[var(--brown)] lg:text-left lg:text-[clamp(2.5rem,5.5vw,5.5rem)]">
          <span className="whitespace-nowrap lg:hidden">Banarasi sarees,</span>
          <span className="hidden lg:block">
            <span className="block whitespace-nowrap">Banarasi</span>
            <span className="block whitespace-nowrap">sarees,</span>
          </span>
          <span className="block whitespace-nowrap italic text-[var(--warm)]">
            woven to keep.
          </span>
        </h1>
        <p className="max-w-[490px] text-base leading-[1.7] text-[var(--muted)]">
          Heirloom weaves, handpicked with love and sent from the city where they were born.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex min-h-[49px] w-fit items-center gap-3 border border-[var(--brown)] bg-[var(--brown)] px-[22px] text-sm font-semibold text-[var(--ivory)] transition-[transform,background,color] duration-200 hover:-translate-y-0.5 hover:border-[var(--warm)] hover:bg-[var(--warm)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[var(--warm)] focus-visible:outline-offset-[3px]"
        >
          Shop collection
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M14 7l5 5-5 5" />
          </svg>
        </Link>
      </div>
      <div className="relative -mx-4 aspect-[5/4] min-h-[250px] w-[calc(100%+2rem)] bg-[var(--cream)] sm:mx-0 sm:min-h-[360px] sm:w-auto lg:aspect-auto lg:h-full lg:min-h-0">
        <ProductImage
          src={heroImage}
          alt="Banarasi saree from the collection"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    </section>
  )
}
