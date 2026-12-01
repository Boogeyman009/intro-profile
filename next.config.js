/** @type {import('next').NextConfig} */
const securityHeaders = [
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000",
  },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  allowedDevOrigins: ["myresume.tudlabs.com", "127.0.0.1", "localhost"],

  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },

  async rewrites() {
    return [
      { source: "/profile-photo.png", destination: "/api/photo" },
      { source: "/profile-photo.jpg", destination: "/api/photo" },
      { source: "/profile-photo.webp", destination: "/api/photo" },
    ];
  },
};

module.exports = nextConfig;
