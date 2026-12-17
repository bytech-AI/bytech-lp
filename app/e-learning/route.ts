import { staticHtmlResponse } from "@/lib/static-html-response";

export const runtime = "nodejs";
export const dynamic = "force-static";

// AI独学プラン（eラーニング）のLP。公開前の調整中は noindex・サイトマップ未掲載。
// 公開時は public/e-learning-static/index.html の robots メタと public/sitemap.xml を戻す。
export async function GET() {
  return staticHtmlResponse("e-learning-static/index.html");
}
