import georgetteImage from '../../assets/georgette.jpg'
import organzaImage from '../../assets/oraganza.jpg'
import pureKatanImage from '../../assets/pure.katan.jpg'
import tissueImage from '../../assets/tissue.jpg'
import { reviews } from '../../data/reviews'
import ProductImage from '../product/ProductImage'

const wardrobeImages = [
  { src: pureKatanImage, alt: 'Pure katan saree' },
  { src: georgetteImage, alt: 'Georgette saree' },
  { src: tissueImage, alt: 'Tissue saree' },
  { src: organzaImage, alt: 'Organza saree' },
]

export default function HomeWardrobe() {
  const review = reviews[0]

  return (
    <section className="w-full bg-[#FBF7EF] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-[1080px] border-t border-[#e5d9c8] pt-6">
        <header className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--warm)] sm:text-sm">
              From your wardrobes
            </p>
            <h2 className="treasures-title mt-2 text-[clamp(2.5rem,5vw,3.5rem)] font-medium leading-[1] tracking-tight text-[var(--brown)]">
              Worn with love
            </h2>
          </div>
          <p className="text-sm text-[var(--muted)] sm:mb-1 sm:text-base">
            Real moments from the Kashi Vastra family.
          </p>
        </header>

        <div
          className={`grid gap-5 ${
            review === undefined
              ? ''
              : 'items-stretch lg:grid-cols-[1.3fr_1fr] lg:gap-9'
          }`}
        >
          <ul className="grid grid-cols-2 grid-rows-2 gap-3 sm:gap-4">
            {wardrobeImages.map((image) => (
              <li key={image.alt} className="min-h-0 overflow-hidden">
                <ProductImage
                  src={image.src}
                  alt={image.alt}
                  className="aspect-[5/4] w-full object-cover"
                />
              </li>
            ))}
          </ul>

          {review !== undefined && (
            <figure className="flex min-w-0 flex-col justify-center bg-[var(--ivory)] p-7 sm:p-9 lg:min-h-[480px]">
              <span
                className="mb-6 h-2.5 w-2.5 rotate-45 bg-[var(--warm)]"
                aria-hidden="true"
              />
              <blockquote className="min-w-0 max-w-[36ch] break-words font-['Playfair_Display',serif] text-[clamp(1.375rem,2.2vw,1.625rem)] italic leading-[1.55] text-[var(--brown)] [overflow-wrap:anywhere]">
                “{review.quote}”
              </blockquote>
              <figcaption className="mt-5 break-words text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--warm)] sm:text-xs [overflow-wrap:anywhere]">
                — {review.author}
              </figcaption>
            </figure>
          )}
        </div>
      </div>
    </section>
  )
}
