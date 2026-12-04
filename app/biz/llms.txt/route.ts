/**
 * biz.bytech.jp/llms.txt — AI（ChatGPT・Perplexity・Gemini 等）向けのサイト概要
 * 仕様: https://llmstxt.org/
 * proxy.ts が biz.bytech.jp のクリーンパスを /biz/* へリライトするので /llms.txt でここに来る。
 *
 * お知らせの件数・新着は microCMS、ブログ（biz.bytech.jp/blog。別リポジトリ bytech-blog）の
 * 記事数・カテゴリ・新着は公開中の sitemap / RSS から毎回数える（lib/site-stats.ts）。
 * AI は数字をそのまま引用するため手書きしない。取れなかった値は文言ごと省く。
 */
import { COURSES } from "../_course/courses";
import { getBlogSummary, getNewsSummary } from "@/lib/site-stats";

export const runtime = "nodejs";
export const revalidate = 86400; // 1日

const SITE = "https://biz.bytech.jp";
// noindex のコース（料金等が未確定）は載せない
const HIDDEN_COURSES = new Set(["leader-manager-training"]);

export async function GET() {
  const [blog, news] = await Promise.all([getBlogSummary(`${SITE}/blog`), getNewsSummary()]);

  const lines: string[] = [
    "# バイテック法人AI研修",
    "",
    "> 業務の自動化を当たり前にする、実務伴走型の法人向けAI研修サービス。ChatGPT・Gemini・Claude・Copilot・Dify などの研修を、企業の業務に合わせて提供します。運営：株式会社AI棒。",
    "",
    "## 主要ページ",
    "",
    `- [トップページ](${SITE}/): サービス概要・研修プラン・導入事例`,
    `- [無料相談](${SITE}/counseling): 研修導入の相談予約`,
    `- [お見積り](${SITE}/estimate): 研修費用の見積り`,
    `- [助成金の活用](${SITE}/grant): 人材開発支援助成金などの活用`,
    `- [よくある質問](${SITE}/faq)`,
    `- [お役立ち資料](${SITE}/documents): サービス概要・事例集などの資料ダウンロード`,
    `- [セミナーアーカイブ](${SITE}/archive)`,
    "",
    "## 研修コース",
    "",
    ...COURSES.filter((c) => !HIDDEN_COURSES.has(c.slug)).map((c) => `- [${c.name}](${SITE}/${c.slug}): ${c.desc}`),
    "",
  ];

  lines.push(
    "## お知らせ",
    "",
    news ? `- [お知らせ一覧](${SITE}/news): 公開中のお知らせ${news.count}件${news.capped ? "以上" : ""}` : `- [お知らせ一覧](${SITE}/news)`,
  );
  if (news && news.latest.length > 0) {
    lines.push(...news.latest.map((n) => `- [${n.title}](${SITE}/news/${encodeURIComponent(n.id)})`));
  }
  lines.push("");

  lines.push(
    "## バイテックBLOG Biz",
    "",
    blog.articles != null && blog.articles > 0
      ? `法人のAI活用・AI研修・DX推進に関する解説記事（公開記事${blog.articles}本）。`
      : "法人のAI活用・AI研修・DX推進に関する解説記事。",
    "",
    `- [ブログトップ](${SITE}/blog/)`,
    `- [記事一覧](${SITE}/blog/articles/)`,
  );
  if (blog.categories.length > 0) {
    lines.push("", "### カテゴリ", "", ...blog.categories.map((c) => `- [${c.label}](${c.url})`));
  }
  if (blog.latest.length > 0) {
    lines.push("", "### 新着記事", "", ...blog.latest.map((a) => `- [${a.title}](${a.url})`));
  }

  lines.push(
    "",
    "## 関連サイト",
    "",
    "- [バイテックAIスクール](https://bytech.jp/): 個人向けのオンライン実践型AIスクール（llms.txt: https://bytech.jp/llms.txt）",
    "- [バイテックGEEK](https://geek.bytech.jp/): Claude Code に特化したAIプログラミングスクール",
    "",
    "## 運営者情報",
    "",
    "- 運営会社: 株式会社AI棒（東京都渋谷区恵比寿西2丁目4番8号ウィンド恵比寿ビル8F）",
    "- お問い合わせ: support@bytech.jp",
    `- [特定商取引法に基づく表記](${SITE}/specified_commercial)`,
    `- [プライバシーポリシー](${SITE}/privacy-policy)`,
    "",
  );

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
