const defaultApiUrl =
  "https://landen-plexiform-brittly.ngrok-free.dev/Project/wp-json/wp/v2";
const configuredApiUrl =
  process.env.NEXT_PUBLIC_WORDPRESS_API_URL || defaultApiUrl;

function toRemotePattern(urlString) {
  try {
    const url = new URL(urlString);
    return {
      protocol: url.protocol.replace(":", ""),
      hostname: url.hostname,
    };
  } catch {
    return null;
  }
}

const remotePatterns = [
  toRemotePattern(configuredApiUrl),
  { protocol: "http", hostname: "localhost" },
].filter(Boolean);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns,
  },
};

module.exports = nextConfig;
