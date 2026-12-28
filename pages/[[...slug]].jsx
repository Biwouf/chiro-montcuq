import Head from 'next/head'
import Site from '../components/Site'
import { domain, pageKey, paths, routes, schema } from '../lib/site'
import { published } from '../lib/store'
import { enabled } from '../lib/mail'
export function getStaticPaths() {
  return { paths, fallback: false }
}
export async function getStaticProps({ params }) {
  const index = routes.findIndex((r) => r.slug === (params.slug?.join('/') || ''))
  if (index < 0) return { notFound: true }
  const data = await published()
  return { props: { data, index, mail: enabled }, revalidate: 3600 }
}
export default function Page({ data, index, mail }) {
  const p = data[pageKey(index)],
    url = domain + paths[index]
  return (
    <>
      <Head>
        <title>{p.seo}</title>
        <meta name="description" content={p.description} />
        <link rel="canonical" href={url} />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={p.seo} />
        <meta property="og:description" content={p.description} />
        <meta property="og:image" content={new URL(data.cabinet.image, domain).href} />
        <meta property="og:type" content="website" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema(data, index)).replace(/</g, '\\u003c'),
          }}
        />
      </Head>
      <Site data={data} index={index} mail={mail} />
    </>
  )
}
