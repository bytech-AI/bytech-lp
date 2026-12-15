import type { NextConfig } from "next";

// bytech.jp 配下に別 Vercel プロジェクトの診断アプリを“同一ドメインで”ぶら下げる。
// 各アプリは basePath (/road-map, /diagnosis) 付きでビルドされ、それぞれの本番
// エイリアスで配信されている。ここではそのパス配下への全リクエスト（HTML/_next/
// アセットすべて）を該当デプロイへ透過プロキシ(rewrite)する。URL は bytech.jp のまま。
//
// 転送先は各プロジェクトの安定した本番エイリアス（origin = scheme + host）。
// プレビューURLの変動を避けるためデプロイ個別URLではなく本番エイリアスを使う。
// 将来 roadmap.bytech.jp 等の専用ドメインを当てたら origin を差し替えるだけ。
// 環境変数で origin ごと上書き可能（本番/検証の向き先変更・ローカル疎通確認に使う。
// 例: ROADMAP_ORIGIN=http://localhost:3210）。
const PROXIED_APPS: { path: string; origin: string }[] = [
  {
    path: "/road-map",
    origin: process.env.ROADMAP_ORIGIN ?? "https://roadmap-ten-kappa.vercel.app",
  },
  {
    path: "/diagnosis",
    origin: process.env.SHINDAN_ORIGIN ?? "https://shindan-ecru.vercel.app",
  },
];

const nextConfig: NextConfig = {
  // NOTE: experimental.inlineCss は検証済みで不採用。render-blocking は消えるが
  // HTML が 36KB→87KB に膨らみ、後続（LCP画像）の発見が遅れて LCP が 5.4s→6.2s と悪化した。
  // 低速回線のボトルネックは CSS の往復ではなく帯域の奪い合いのため。
  // public/ を動的パスで読む箇所（lib/static-html-response.ts の readPublic）があるため、
  // Next のトレースが public/ 配下を丸ごと関数へ同梱してしまう。実行時に読むのは
  // HTML と CSS だけ（いずれも utf8 テキスト）なので、重いバイナリは除外する。
  // 除外しないと関数が 250MB 上限を超えてデプロイが失敗する（2026-09-26 実際に発生）。
  outputFileTracingExcludes: {
    "*": [
      "public/*-static/**",
      "public/**/*.pdf",
      "public/**/*.webp",
      "public/**/*.avif",
      "public/**/*.png",
      "public/**/*.jpg",
      "public/**/*.jpeg",
      "public/**/*.gif",
      "public/**/*.ico",
      "public/**/*.mp4",
      "public/**/*.woff",
      "public/**/*.woff2",
      "public/**/*.ttf",
      "public/**/*.otf",
      "public/**/*.eot",
    ],
  },
  async redirects() {
    return [
      {
        source: "/no-code-training",
        destination: "/dify-training",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    // beforeFiles: bytech-lp 自身のファイル/ルート解決より前に評価させ、確実に
    // 診断アプリ側へ流す。:path* は 0 セグメントにマッチしない実装差があるため、
    // ベアパス(/road-map)用の完全一致ルールも併記する。
    const beforeFiles = PROXIED_APPS.flatMap(({ path, origin }) => [
      { source: path, destination: `${origin}${path}` },
      { source: `${path}/:path*`, destination: `${origin}${path}/:path*` },
    ]);
    return { beforeFiles, afterFiles: [], fallback: [] };
  },
  async headers() {
    // 本番ビルドの静的アセットはファイル名がコンテンツハッシュ付きなので immutable が正しい。
    // dev（Turbopack）ではCSS/JSチャンク名が内容変更で変わらず、immutableだと
    // 編集が一切ブラウザに届かなくなる（要ハードリロード地獄）ため、本番のみ付与する。
    if (process.env.NODE_ENV !== "production") {
      return [];
    }
    return [
      {
        source: "/:path*.:ext(png|jpg|jpeg|gif|svg|webp|ico|woff|woff2|ttf|otf|css|js)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      // パスワード付き提案書（proxy.ts の PROTECTED_PROPOSALS）は CDN に残さない
      {
        source: "/biz/ebooks/proposal-renoveru-2611/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
      {
        source: "/biz/ebooks/proposal-renoveru-2612/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
      {
        source: "/biz/ebooks/proposal-uridoki-2612/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
    ];
  },
  // /blog（WPブログ）は Cloudflare の Origin Rule で WPサーバーへ振り分けるため、
  // Next 側の rewrite は不要（apex が Vercel になると bytech.jp/blog への転送はループするため削除）。
};

export default nextConfig;
