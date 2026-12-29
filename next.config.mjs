/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The application page for Signifly is gone; old links land on the index.
  async redirects() {
    return [
      { source: '/signifly', destination: '/', permanent: false },
      // The CV link already shared in applications keeps opening the current CV.
      { source: '/cv/EmilyFilsoof_CV_2026_EN.pdf', destination: '/cv/EmilyFilsoof_CV_2027_EN.pdf', permanent: false },
    ];
  },
};

export default nextConfig;
