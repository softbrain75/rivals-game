/** @type {import('next').NextConfig} */
const nextConfig = {
  // 실험적 기능 활성화
  experimental: {
    serverActions: true,
  },
  // 이미지 도메인 설정
  images: {
    domains: ['example.com'],
  },
  // 환경 변수 설정
  env: {
    NEXT_PUBLIC_API_URL: 'https://api.example.com',
  }
}

module.exports = nextConfig
