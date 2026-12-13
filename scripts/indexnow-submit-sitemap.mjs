/**
 * サイトマップの全 URL を IndexNow（Bing 等）へまとめて送る。
 *
 * 普段のお知らせ更新は microCMS Webhook（app/api/microcms-webhook）から自動で送られる。
 * これは導入直後や、静的ページ・ブログをまとめて直したあとなど、一括で知らせたいとき用。
 *
 * Usage: node scripts/indexnow-submit-sitemap.mjs [--dry-run]
 *   本番に public/{KEY}.txt が出ている状態で実行すること（検索エンジンがキーを確認する）。
 *   bytech.jp/blog・biz.bytech.jp/blog（別リポジトリのブログ）も同じホストなので、
 *   このキーで一緒に送れる。
 */

const KEY = "d8661ea99be37b7d7de4892348f6aae2"; // lib/indexnow.ts の INDEXNOW_KEY と同じ
const SITEMAPS = [
  "https://bytech.jp/sitemap.xml",
  "https://bytech.jp/blog/sitemap.xml",
  "https://biz.bytech.jp/sitemap.xml",
  "https://biz.bytech.jp/blog/sitemap.xml",
  "https://geek.bytech.jp/sitemap.xml",
  "https://geek.bytech.jp/news/sitemap.xml",
];
const dryRun = process.argv.includes("--dry-run");

async function locs(url) {
  const res = await fetch(url);
  if (!res.ok) {
    console.warn(`  ${url} → ${res.status}（スキップ）`);
    return [];
  }
  const xml = await res.text();
  const found = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  // サイトマップインデックスなら子のサイトマップを辿る
  if (/<sitemapindex/i.test(xml)) return (await Promise.all(found.map(locs))).flat();
  return found;
}

const all = [...new Set((await Promise.all(SITEMAPS.map(locs))).flat())];
const byHost = new Map();
for (const u of all) {
  const host = new URL(u).host;
  byHost.set(host, [...(byHost.get(host) ?? []), u]);
}
for (const [host, urlList] of byHost) {
  console.log(`${host}: ${urlList.length} URL`);
  if (dryRun) continue;
  const keyRes = await fetch(`https://${host}/${KEY}.txt`);
  if (!keyRes.ok || (await keyRes.text()).trim() !== KEY) {
    console.error(`  キーファイルが ${host} で読めないので送らない`);
    continue;
  }
  for (let i = 0; i < urlList.length; i += 10000) {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key: KEY,
        keyLocation: `https://${host}/${KEY}.txt`,
        urlList: urlList.slice(i, i + 10000),
      }),
    });
    console.log(`  → ${res.status} ${res.status === 200 || res.status === 202 ? "受理" : await res.text()}`);
  }
}
