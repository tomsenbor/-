import { archivedAiModels } from './src/lib/model-data.mjs';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  trailingSlash: false,
  async redirects() {
    return [
      { source: '/favicon.ico', destination: '/icon.svg', permanent: true },
      { source: '/videos/chatgpt-intro', destination: '/videos/chatgpt-3min-guide', permanent: true },
      ...archivedAiModels
        .filter((model) => model.wasPublished && model.replacementModelSlug)
        .map((model) => ({
          source: `/ai-models/${model.slug}`,
          destination: `/ai-models/${model.replacementModelSlug}`,
          permanent: true
        }))
    ];
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
        {
          key: 'Content-Security-Policy',
          value: "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; media-src 'self' blob:; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com"
        }
      ]
    }];
  }
};

export default nextConfig;
