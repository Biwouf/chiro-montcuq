const indexable = process.env.INDEX_SITE === 'true' && process.env.VERCEL_ENV === 'production'
export default {
  poweredByHeader: false,
  async rewrites() {
    return [{ source: '/contact', destination: '/api/contact' }]
  },
  devIndicators: false,
  async headers() {
    const headers = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
    ]
    return [
      { source: '/:path*', headers },
      {
        source: indexable ? '/admin/:path*' : '/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
    ]
  },
}
