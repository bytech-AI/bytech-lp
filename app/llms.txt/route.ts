/**
 * bytech.jp/llms.txt — AI（ChatGPT・Perplexity・Gemini 等）向けのサイト概要
 * 仕様: https://llmstxt.org/
 *
 * 件数・カテゴリ・新着記事はブログ（bytech.jp/blog。別リポジトリ bytech-blog）の
 * sitemap / RSS から毎回数える（lib/site-stats.ts）。AI は数字をそのまま引用するため手書きしない。
 * 取れなかった値は文言ごと省く。
 * ※ biz.bytech.jp は app/biz/llms.txt、geek.bytech.jp は public/geek-static/llms.txt（proxy.ts でホスト別に出し分け）。
 */
import { getBlogSummary } from "@/lib/site-stats";

export const runtime = "nodejs";
export const revalidate = 86400; // 1日

const SITE = "https://bytech.jp";

const COURSES: [string, string, string][] = [
  ["ChatGPTマスターコース", "/chatgpt-master", "ChatGPTの基本操作・プロンプト設計から、メール・資料作成、Zapier・MCP連携などの実務応用まで"],
  ["Geminiマスターコース", "/gemini-master", "Gmail・スプレッドシート・スライドなど Google サービスと連携した Gemini の活用"],
  ["Claudeマスターコース", "/claude-master", "長文処理、Excel・PowerPoint連携、Cowork・Agent Skills・Claude Code による業務自動化"],
  ["Copilotマスターコース", "/copilot-master", "Microsoft 365 の Copilot で文書・資料作成、データ整理を効率化"],
  ["Difyマスターコース", "/dify-master", "Dify で申請フロー・顧客管理・レポート自動化などの簡易システムを構築"],
  ["NotebookLMマスターコース", "/notebooklm-master", "社内資料を読み込ませ、質問に答えるボットを構築"],
  ["ビジネスワーカーコース", "/business-worker", "議事録・リサーチ・報告書・資料作成など職種横断の AI 活用"],
  ["AIウェブライターコース", "/ai-writer", "キーワード選定・構成案・下書き・推敲まで AI ライティングの実践"],
  ["AI画像クリエイターコース", "/ai-image-creator", "バナー・サムネイル・SNS用画像を画像生成AIで制作"],
  ["AI動画クリエイターコース", "/ai-movie-creator", "画像・プロンプトからの動画生成"],
  ["生成AIパスポート試験対策コース", "/generative-ai-passport", "生成AIパスポート試験の出題範囲に沿った対策"],
];

export async function GET() {
  const blog = await getBlogSummary(`${SITE}/blog`);

  const lines: string[] = [];
  lines.push(
    "# バイテックAIスクール",
    "",
    "> 生成AIの活用スキルを学べる、個人向けのオンライン実践型AIスクール。ChatGPT・Gemini・Claude・Copilot・Dify などの使い方を、業務効率化・キャリアアップ・副業など目的に合わせて学べます。運営：株式会社AI棒。",
    "",
    "## 主要ページ",
    "",
    `- [トップページ](${SITE}/): スクールの特徴・コース・料金・受講生の声`,
    `- [料金プラン](${SITE}/plan): 料金・プランの詳細`,
    `- [サポート詳細](${SITE}/support): 受講中のサポート内容`,
    `- [受講生インタビュー](${SITE}/interview): 受講生の体験談`,
    `- [無料カウンセリング](${SITE}/counseling): 受講前の無料相談の予約`,
    "",
    "## コース",
    "",
    ...COURSES.map(([name, path, desc]) => `- [${name}](${SITE}${path}): ${desc}`),
    "",
  );

  // ブログ（取れた部分だけ載せる）
  const blogIntro =
    blog.articles != null && blog.articles > 0
      ? `バイテックAIスクールが運営する個人向けAIメディア。生成AIの使い方、AIスキルの学び方、転職・副業への活かし方を解説しています（公開記事${blog.articles}本）。`
      : "バイテックAIスクールが運営する個人向けAIメディア。生成AIの使い方、AIスキルの学び方、転職・副業への活かし方を解説しています。";
  lines.push("## バイテックBLOG", "", blogIntro, "", `- [ブログトップ](${SITE}/blog/)`, `- [記事一覧](${SITE}/blog/articles/)`, `- [監修者一覧](${SITE}/blog/supervisors/)`);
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
    "- [バイテック法人AI研修](https://biz.bytech.jp/): 企業向けの実務伴走型AI研修（llms.txt: https://biz.bytech.jp/llms.txt）",
    "- [バイテックGEEK](https://geek.bytech.jp/): Claude Code に特化したAIプログラミングスクール（llms.txt: https://geek.bytech.jp/llms.txt）",
    "",
    "## 運営者情報",
    "",
    `- 運営会社: 株式会社AI棒`,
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
