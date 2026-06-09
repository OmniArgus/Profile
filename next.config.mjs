/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static HTML export — drop the `out/` folder onto any static host
  // (Netlify, Vercel, GitHub Pages, Cloudflare Pages, S3, etc.)
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
