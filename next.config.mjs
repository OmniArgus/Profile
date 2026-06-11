/** @type {import('next').NextConfig} */
const nextConfig = {
  // NOTE: This app uses API routes (server-side) for Didit verification, so it
  // can no longer be a pure static export. Deploy it as a normal Next.js app
  // (Vercel runs the API routes as serverless functions automatically).
  reactStrictMode: true,
  images: { unoptimized: true },
};

export default nextConfig;
