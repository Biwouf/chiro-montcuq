export function getServerSideProps({ res }) {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  const index = process.env.INDEX_SITE === 'true' && process.env.VERCEL_ENV === 'production'
  res.end(
    'User-agent: *\n' +
      (index
        ? 'Disallow: /admin\nDisallow: /api/\nSitemap: https://www.chiro-montcuq.fr/sitemap.xml\n'
        : 'Disallow: /\n'),
  )
  return { props: {} }
}
export default function Robots() {
  return null
}
