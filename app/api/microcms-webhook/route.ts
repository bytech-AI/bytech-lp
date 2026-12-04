// microCMS の Webhook 受け口。お知らせ（biz / geek の news）を公開・更新・削除したら、
// (1) 該当ページのキャッシュを捨てて最新を出す (2) IndexNow で Bing 等へすぐ知らせる。
// ChatGPT の検索は Bing の索引を使うため、(2) が AI の回答に新しい情報を載せる近道になる。
//
// 設定（人手）: microCMS の各サービス（bytech-biz / GEEK）の news API →
//   API設定 → Webhook → カスタム通知 で
//   URL: https://bytech.jp/api/microcms-webhook
//   シークレット: Vercel の環境変数 MICROCMS_WEBHOOK_SECRET と同じ値
//   通知タイミング: コンテンツの公開・更新・公開終了・削除
// ※ biz.bytech.jp の /api/* は proxy が /biz/api/* へリライトするため、必ず apex(bytech.jp) の URL を登録する。
// env:
//   MICROCMS_WEBHOOK_SECRET … 署名検証用。未設定なら全リクエストを拒否する（なりすまし防止）
import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { notifyIndexNow } from "@/lib/indexnow";

export const runtime = "nodejs";

type WebhookPayload = {
  service?: string;
  api?: string;
  id?: string | null;
  type?: "new" | "edit" | "delete" | string;
};

// サービス（microCMS のサービスID）ごとの公開URL・内部パス
type Target = { origin: string; internal: string; revalidate: string[] };

function resolveTarget(service: string | undefined, api: string | undefined): Target | null {
  if (!service) return null;
  const bizService = process.env.MICROCMS_SERVICE_DOMAIN;
  const geekService = process.env.MICROCMS_GEEK_SERVICE_DOMAIN;
  const bizNews = process.env.MICROCMS_NEWS_ENDPOINT || "news";
  const geekNews = process.env.MICROCMS_GEEK_NEWS_ENDPOINT || "news";
  if (bizService && service === bizService && api === bizNews) {
    return {
      origin: "https://biz.bytech.jp",
      internal: "/biz/news",
      revalidate: ["/biz/news", "/biz/sitemap.xml", "/biz/llms.txt"],
    };
  }
  if (geekService && service === geekService && api === geekNews) {
    return {
      origin: "https://geek.bytech.jp",
      internal: "/geek-news",
      revalidate: ["/geek-news", "/geek-news/sitemap.xml"],
    };
  }
  return null;
}

function verify(raw: string, signature: string | null, secret: string) {
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const secret = process.env.MICROCMS_WEBHOOK_SECRET;
  if (!secret) return new Response("webhook secret not configured", { status: 503 });

  const raw = await request.text();
  if (!verify(raw, request.headers.get("x-microcms-signature"), secret)) {
    return new Response("invalid signature", { status: 401 });
  }

  let payload: WebhookPayload;
  try {
    payload = JSON.parse(raw) as WebhookPayload;
  } catch {
    return new Response("bad request", { status: 400 });
  }

  const target = resolveTarget(payload.service, payload.api);
  if (!target) return Response.json({ ok: true, skipped: true });

  const id = payload.id ? encodeURIComponent(payload.id) : null;
  for (const path of target.revalidate) revalidatePath(path);
  if (id) revalidatePath(`${target.internal}/${id}`);

  // 一覧と記事本体を送る。削除・公開終了でも送る（Bing が 404 を確認して索引から外す）
  const urls = [`${target.origin}/news`];
  if (id) urls.push(`${target.origin}/news/${id}`);
  notifyIndexNow(urls);

  return Response.json({ ok: true, urls });
}
