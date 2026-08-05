import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        // Dynamic room images may be hosted on Cloudinary
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        // Retain until database room records no longer reference Unsplash.
        // A source-code search alone is insufficient — room.imageUrl values
        // stored in the database may still use these hostnames even after
        // all static frontend references are removed.
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "plus.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
