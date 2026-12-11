/**
 * llms.txt に載せる実績値・記事情報を、その場で数える。
 *
 * AI は llms.txt の数字をそのまま引用するので、手書きの数字は置かない。
 * 取れなかった値は null / 空配列にして、呼び出し側で文言ごと省く。
 *
 * - ブログ（bytech.jp/blog・biz.bytech.jp/blog）は別リポジトリ（bytech-blog）の配信なので、
 *   公開中の sitemap.xml と RSS（/blog/feed/）を読んで数える。
 * - お知らせ（biz / geek の news）は microCMS の一覧APIから数える。
 */
import { getNews, type NewsSource } from "@/lib/microcms";

const REVALIDATE = 86400; // 1日
// サイトマップ上でブログ記事ではない固定ページ（/blog/{slug}/ の slug）
const BLOG_NON_ARTICLE = new Set(["articles", "supervisors", "category", "form", "privacy", "terms-and-conditions", "media-policy", "search"]);

export type BlogCategory = { slug: string; label: string; url: string };
export type BlogArticle = { title: string; url: string };
export type BlogSummary = {
  /** 公開中の記事数 */
  articles: number | null;
  categories: BlogCategory[];
  latest: BlogArticle[];
};

async function fetchText(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(8_000),
    });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

function decode(s: string) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

/** ブログ（例: https://bytech.jp/blog）の記事数・カテゴリ・新着記事 */
export async function getBlogSummary(blogRoot: string, latestCount = 10): Promise<BlogSummary> {
  const root = blogRoot.replace(/\/$/, "");
  const [sitemap, feed, top] = await Promise.all([
    fetchText(`${root}/sitemap.xml`),
    fetchText(`${root}/feed/`),
    fetchText(`${root}/`),
  ]);

  let articles: number | null = null;
  const categorySlugs: string[] = [];
  if (sitemap) {
    const prefix = `${root}/`;
    const locs = [...sitemap.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
    let count = 0;
    for (const loc of locs) {
      if (!loc.startsWith(prefix)) continue;
      const segs = loc.slice(prefix.length).split("/").filter(Boolean);
      if (segs[0] === "category" && segs[1]) {
        if (!categorySlugs.includes(segs[1])) categorySlugs.push(segs[1]);
      } else if (segs.length === 1 && !BLOG_NON_ARTICLE.has(segs[0])) {
        count++;
      }
    }
    articles = count;
  }

  // カテゴリの表示名はブログトップの「『◯◯』の記事 N本を見る」リンクから拾う。拾えなければ slug のまま
  const labels = new Map<string, string>();
  if (top) {
    const path = new URL(root).pathname; // 例: /blog
    const re = new RegExp(`href="(?:https?://[^"/]+)?${path}/category/([^/"]+)/?"[^>]*>\\s*「([^」<]+)」`, "g");
    for (const m of top.matchAll(re)) labels.set(m[1], decode(m[2]));
  }
  const categories = categorySlugs.map((slug) => ({
    slug,
    label: labels.get(slug) || slug,
    url: `${root}/category/${slug}/`,
  }));

  const latest: BlogArticle[] = [];
  if (feed) {
    for (const item of feed.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const title = item[1].match(/<title>([\s\S]*?)<\/title>/)?.[1];
      const link = item[1].match(/<link>([\s\S]*?)<\/link>/)?.[1];
      if (title && link) latest.push({ title: decode(title), url: decode(link) });
      if (latest.length >= latestCount) break;
    }
  }

  return { articles, categories, latest };
}

/** お知らせ（microCMS）の件数と新着。env 未設定・取得失敗時は null */
export async function getNewsSummary(src?: NewsSource, latestCount = 5) {
  const news = await getNews(100, src);
  if (news.length === 0) return null;
  // 一覧は最大100件まで取る。100件ちょうどなら「100件以上」として扱う
  return { count: news.length, capped: news.length >= 100, latest: news.slice(0, latestCount) };
}
