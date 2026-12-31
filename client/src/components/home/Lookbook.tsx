const lookbookImages = Object.entries(
  import.meta.glob<string>(
    '../../assets/lookbook/*.{avif,gif,jpeg,jpg,png,webp}',
    { eager: true, import: 'default' },
  ),
).sort(([firstPath], [secondPath]) => firstPath.localeCompare(secondPath))

function getAltText(path: string): string {
  const fileName = path.split(/[\\/]/).pop() ?? ''
  const altText = fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .trim()

  return altText.length > 0 ? altText : 'Lookbook photo'
}

export default function Lookbook() {
  if (lookbookImages.length === 0) {
    return null
  }

  return (
    <section
      aria-label="Lookbook"
      className="mx-auto max-w-[1440px] px-5 pb-14 md:px-10 md:pb-24 lg:px-16"
    >
      <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {lookbookImages.map(([path, image]) => (
          <li key={path} className="overflow-hidden bg-[var(--cream)]">
            <img
              src={image}
              alt={getAltText(path)}
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
