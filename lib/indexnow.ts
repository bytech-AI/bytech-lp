/**
 * IndexNow — 更新した URL を Bing などの検索エンジンへすぐ知らせる。
 *
 * ChatGPT の検索は Bing の索引を使うため、お知らせ等を公開・修正したら Bing に早く
 * 取りに来てもらうのが、AI の回答に新しい情報を載せる近道になる。
 * 仕様: https://www.indexnow.org/documentation
 *
 * キーは公開してよい値（public/{KEY}.txt に置き、検索エンジンが所有確認に読む）。
 * bytech.jp / biz.bytech.jp / geek.bytech.jp の3ホストで同じキーファイルを返す
 * （proxy.ts でサブドメインのリライト対象から外している）。
 * 本番以外（プレビュー・ローカル）からは送らない。
 */
import { after } from "next/server";

export const INDEXNOW_KEY = "d8661ea99be37b7d7de4892348f6aae2";

const ENDPOINT = "https://api.indexnow.org/indexnow";
/** 1回で送れる上限 */
const MAX_URLS = 10000;

function isProduction(): boolean {
  return process.env.VERCEL_ENV === "production";
}

/**
 * URL を IndexNow に送る。ホストごとにまとめて送る（1リクエスト1ホストの仕様）。
 * 失敗してもサイトの動作には関係ないので、ログだけ残して握りつぶす。
 */
export async function submitToIndexNow(urls: string[]): Promise<void> {
  const byHost = new Map<string, string[]>();
  for (const raw of urls) {
    try {
      const u = new URL(raw);
      const list = byHost.get(u.host) ?? [];
      if (!list.includes(u.toString())) list.push(u.toString());
      byHost.set(u.host, list);
    } catch {
      // 不正な URL は捨てる
    }
  }

  for (const [host, list] of byHost) {
    for (let i = 0; i < list.length; i += MAX_URLS) {
      const urlList = list.slice(i, i + MAX_URLS);
      try {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body: JSON.stringify({
            host,
            key: INDEXNOW_KEY,
            keyLocation: `https://${host}/${INDEXNOW_KEY}.txt`,
            urlList,
          }),
          signal: AbortSignal.timeout(10_000),
          cache: "no-store",
        });
        // 200 = 受理, 202 = 受理（キー確認待ち）
        console.log("[indexnow]", host, res.status, urlList.length);
      } catch (e) {
        console.warn("[indexnow] failed", host, e instanceof Error ? e.message : e);
      }
    }
  }
}

/**
 * レスポンスを返したあとで IndexNow に送る（API の応答を遅らせない）。
 * 本番以外では何もしない。
 */
export function notifyIndexNow(urls: string[]): void {
  if (!isProduction() || urls.length === 0) return;
  try {
    after(() => submitToIndexNow(urls));
  } catch {
    // after() はリクエスト外では使えない。その場合は送らない（非重要）
  }
}
