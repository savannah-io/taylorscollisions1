/** Only rendered when the JSON lists the business's OWN photos. */
export default function Gallery({ m }) {
  return (
    <section className="bg-white pb-20 sm:pb-28" aria-label={`${m.businessName} photos`}>
      <div className="wrap">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          {m.gallery.map((img, i) => (
            <figure key={img.src} className={`reveal relative overflow-hidden rounded-2xl bg-primary-100 ${i === 0 && m.gallery.length !== 2 ? 'col-span-2 row-span-2' : ''}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt="" width={img.width} height={img.height} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-ink/40 to-transparent" />
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
