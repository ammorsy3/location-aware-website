/** @type {import('next').NextConfig} */
const nextConfig = {
  // Turbopack is the default bundler in Next.js 16.
  // @n8n/chat ships Vite-compiled CSS with :global() which Turbopack
  // cannot parse. We exclude it from transpilation and inject it via
  // a <link> tag in the layout instead (see app/layout.jsx).
  transpilePackages: [],
};

export default nextConfig;
