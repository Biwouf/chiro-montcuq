import routes from '../content/routes.json' with { type: 'json' }
export { routes }
export const paths = routes.map(({ slug }) => '/' + slug)
export const domain = 'https://www.chiro-montcuq.fr'
export const pageKey = (index) => routes[index].slug || 'home'
export const telephone = (number) => 'tel:' + number.replace(/\s/g, '')
export const address = (c) => c.street + ', ' + c.postal + ' ' + c.city
export function groups(hours) {
  const byTime = new Map()
  for (const [day, time] of Object.entries(hours)) {
    if (time === 'Fermé') continue
    if (!byTime.has(time)) byTime.set(time, [])
    byTime.get(time).push(day)
  }
  return [...byTime].map(([time, days]) => ({
    days,
    time,
    short: days.map((d, i) => (i ? d.toLowerCase() : d).slice(0, 3)).join(', '),
    long: new Intl.ListFormat('fr').format(days.map((d, i) => (i ? d.toLowerCase() : d))),
  }))
}
export function schema(data, index) {
  const c = data.cabinet,
    p = data[pageKey(index)]
  const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const hour = (value) =>
    value.replace(/^(\d+)h(\d*)$/, (_, h, m) => h.padStart(2, '0') + ':' + (m || '00'))
  const business = {
    '@type': 'LocalBusiness',
    '@id': domain + '/#cabinet',
    name: c.name + ' ' + c.place,
    url: domain + '/',
    telephone: c.phone,
    image: new URL(c.image, domain).href,
    address: {
      '@type': 'PostalAddress',
      streetAddress: c.street,
      postalCode: c.postal,
      addressLocality: c.city,
      addressCountry: 'FR',
    },
    openingHoursSpecification: Object.values(data.hours).flatMap((t, i) => {
      if (t === 'Fermé') return []
      const [a, b] = t.split(' - ')
      return [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: 'https://schema.org/' + weekdays[i],
          opens: hour(a),
          closes: hour(b),
        },
      ]
    }),
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      business,
      {
        '@type': 'WebPage',
        name: p.seo,
        description: p.description,
        url: domain + paths[index],
        inLanguage: 'fr-FR',
        about: { '@id': business['@id'] },
      },
    ],
  }
}
