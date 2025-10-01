/** @type {import('next').NextConfig} */
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

const nextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: __dirname, // Fix workspace root warning
  
  // Experimental features for better performance
  experimental: {
    optimizePackageImports: ['framer-motion', 'zustand'],
    serverActions: {
      allowedOrigins: ["*"],
    },
  },
  
  // Allow dev origins for Replit proxy
  allowedDevOrigins: [
    'bef85dd8-d612-40d9-9dfa-0f633042bf49-00-2un0x2ili4qea.pike.replit.dev',
    '127.0.0.1',
    'localhost'
  ],
  
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Don't resolve 'fs' module on the client to prevent this error on build
      config.resolve.fallback = {
        fs: false,
        path: false,
        crypto: false,
        stream: false,
        https: false,
        http: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
  
  // Security headers
  async headers() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    let supabaseHost = ''
    
    // Safely parse the URL if it's valid
    try {
      if (supabaseUrl && supabaseUrl.startsWith('https://')) {
        supabaseHost = new URL(supabaseUrl).host
      }
    } catch (e) {
      // Ignore invalid URLs
    }
    
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https:",
              "font-src 'self'",
              `connect-src 'self' ${supabaseHost ? `https://${supabaseHost} wss://${supabaseHost}` : ''} https://*.supabase.co wss://*.supabase.co`,
              "frame-src 'self'",
            ].join('; ')
          },
        ],
      },
    ]
  },
}

module.exports = withBundleAnalyzer(nextConfig)