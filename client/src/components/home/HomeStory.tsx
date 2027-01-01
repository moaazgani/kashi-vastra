import loomImage from '../../assets/loom.jpg'
import ProductImage from '../product/ProductImage'

export default function HomeStory() {
  return (
    <section className="relative left-1/2 w-screen -translate-x-1/2 bg-[var(--brown)] text-[var(--ivory)]">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-5 py-14 sm:px-8 sm:py-16 md:px-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-20 lg:px-14 lg:py-20">
        <figure>
          <ProductImage
            src={loomImage}
            alt="Colorful Banarasi silk being woven on a loom"
            className="aspect-[4/5] w-full object-cover"
          />
          <figcaption className="mt-3 flex items-center gap-3 text-sm text-[var(--gold)]">
            <span
              className="h-2 w-2 rotate-45 bg-[var(--gold)]"
              aria-hidden="true"
            />
            Varanasi, India
          </figcaption>
        </figure>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--gold)] sm:text-sm">
            Our story
          </p>
          <h2 className="mt-3 max-w-[640px] font-['Playfair_Display',serif] text-[clamp(2.7rem,5vw,4rem)] leading-[1.1] tracking-[-0.03em] text-[var(--ivory)]">
            A Small Beginning, A Beautiful Vision.
          </h2>
          <div className="mt-7 space-y-4 text-sm leading-7 text-[var(--ivory)] sm:text-base">
            <p>
              Kashi Vastra is a <strong>small startup</strong> built with a{' '}
              <strong>big passion</strong> for the{' '}
              <strong>timeless beauty of Banarasi sarees.</strong>
            </p>
            <p>
              We started with a simple vision: to bring the{' '}
              <strong>elegance and heritage of Banaras</strong> directly to
              your doorstep, without unnecessary middlemen or inflated prices.
            </p>
            <p>
              <strong>As manufacturers</strong>, we aim to make{' '}
              <strong>beautiful, quality-crafted sarees</strong> accessible at{' '}
              <strong>honest manufacturing prices.</strong>
            </p>
            <p>
              Every order means more than just a sale to us. It helps a{' '}
              <strong>growing dream</strong> become a bigger reality.
            </p>
            <p className="font-semibold">
              Thank you for being a part of our journey.{' '}
              <span role="img" aria-label="heart">
                💗
              </span>
            </p>
          </div>
          <p className="mt-7 border-t border-white/20 pt-5 font-['Playfair_Display',serif] text-2xl italic text-[var(--gold)] sm:text-3xl">
            Rooted in Banaras. Growing with you.
          </p>
        </div>
      </div>
    </section>
  )
}
