import type { NextConfig } from "next";

/** 백엔드가 주는 이미지 URL 허용 — API 서버 + IMAGE_BASE_URLS(S3 등) */
const remotePatterns = [process.env.API_BASE_URL, ...(process.env.IMAGE_BASE_URLS ?? "").split(",")]
  .map((url) => url?.trim())
  .filter((url): url is string => !!url)
  .map((url) => {
    const { protocol, hostname, port } = new URL(url);
    return { protocol: protocol.replace(":", "") as "http" | "https", hostname, port };
  });

const nextConfig: NextConfig = {
  /**
   * 정적 export → Cloudflare Pages (out/ 폴더를 그대로 올림)
   * - 서버가 없어서 빌드할 때 백엔드 데이터를 받아 HTML로 굳힘. 관리자 수정은 다시 빌드해야 반영됨 (Pages Deploy Hook)
   * - API 라우트(POST)·이미지 최적화 서버 없음
   */
  output: "export",
  images: { remotePatterns, unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
