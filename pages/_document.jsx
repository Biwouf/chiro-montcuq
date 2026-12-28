import { Html, Head, Main, NextScript } from 'next/document'
export default function Document() {
  return (
    <Html lang="fr">
      <Head>
        <link rel="icon" href="/assets/symbole.svg" />
        <link rel="stylesheet" href="/assets/site.css" />
      </Head>
      <body className="t1" id="haut">
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
