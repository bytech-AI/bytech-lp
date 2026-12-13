import { GEEK_NEWS, getNews } from "@/lib/microcms";

// geek.bytech.jp/news/sitemap.xml（proxy.ts が /geek-news/sitemap.xml へリライトしている）。
// geek の /sitemap.xml は静的ファイル（public/geek-static/sitemap.xml。/skills 系は
// scripts/build-geek-skills.mjs が書き換える）で、お知らせの個別記事が載っていなかった。
// 記事は microCMS 管理なので、ここで一覧APIから毎回組み立てて別サイトマップとして出す
// （robots.txt の Sitemap: で申告）。

const BASE = "https://geek.bytech.jp";

export const revalidate = 3600;

export async function GET() {
  const news = await getNews(100, GEEK_NEWS);
  const rows = news.map((item) => {
    const lastmod = (item.revisedAt || item.publishedAt || "").slice(0, 10);
    return `  <url><loc>${BASE}/news/${encodeURIComponent(item.id)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}<priority>0.6</priority></url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows.join("\n")}
</urlset>
`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
