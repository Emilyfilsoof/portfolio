/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The application page for Signifly is gone; old links land on the index.
  async redirects() {
    return [{ source: '/signifly', destination: '/', permanent: false }];
  },
};

export default nextConfig;
