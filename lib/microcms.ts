export type MicroCmsNews = {
  id: string;
  title: string;
  category?: string | string[] | { name?: string };
  publishedAt?: string;
  revisedAt?: string;
  content?: string;
  body?: string;
  description?: string;
  slug?: string;
  thumbnail?: { url?: string } | string;
  eyecatch?: { url?: string } | string;
};

type MicroCmsResponse = {
  contents?: MicroCmsNews[];
  totalCount?: number;
};

const endpoint = process.env.MICROCMS_NEWS_ENDPOINT || "news";

// お知らせの取得先。biz は bytech-biz サービス、geek.bytech.jp は GEEK 専用のサービス
// （bytech-biz はプランのAPI数上限で geek 用APIを足せないため、サービスごと分けている）
//
// BIZMU_CMS_KEY（GEEK は BIZMU_CMS_GEEK_KEY）があれば、microCMS のかわりに自社の CMS（Bizmu｜CMS）から読む。
// 返る形は同じ。どのプロジェクトを読むかはキーで決まる。キーを消すと microCMS に戻る
export type NewsSource = { base?: string; key?: string; endpoint: string };
const bizmuBase = (process.env.BIZMU_CMS_URL || "https://app.biz-mu.com/api/cms/v1").replace(/\/$/, "");
function cmsSource(bizmuKey: string | undefined, domain: string | undefined, microKey: string | undefined) {
  if (bizmuKey) return { base: bizmuBase, key: bizmuKey };
  return { base: domain && `https://${domain}.microcms.io/api/v1`, key: microKey };
}
const BIZ_CMS = cmsSource(process.env.BIZMU_CMS_KEY, process.env.MICROCMS_SERVICE_DOMAIN, process.env.MICROCMS_API_KEY);
const BIZ_NEWS: NewsSource = { ...BIZ_CMS, endpoint };
export const GEEK_NEWS: NewsSource = {
  ...cmsSource(process.env.BIZMU_CMS_GEEK_KEY, process.env.MICROCMS_GEEK_SERVICE_DOMAIN, process.env.MICROCMS_GEEK_API_KEY),
  endpoint: process.env.MICROCMS_GEEK_NEWS_ENDPOINT || "news",
};
// bytech.jp（バイテックAIスクール）は Bizmu｜CMS の「バイテックBLOG」の news を読む（microCMS には記事がない）
export const SCHOOL_NEWS: NewsSource = { ...cmsSource(process.env.BIZMU_CMS_SCHOOL_KEY, undefined, undefined), endpoint: "news" };
const documentsEndpoint = process.env.MICROCMS_DOCUMENTS_ENDPOINT || "documents";

const demoNews: MicroCmsNews[] = [];

export function newsCategory(news: MicroCmsNews) {
  const category = news.category;
  if (Array.isArray(category)) return category[0] || "ニュース";
  if (typeof category === "string") return category;
  return category?.name || "ニュース";
}

export function newsBody(news: MicroCmsNews) {
  return news.content || news.body || "";
}

export function newsThumbnail(news: MicroCmsNews) {
  const image = news.thumbnail || news.eyecatch;
  return (typeof image === "string" ? image : image?.url) || "/biz/assets/img/common/ogp-v3.jpg";
}

export function newsPath(news: MicroCmsNews) {
  return `/news/${encodeURIComponent(news.id)}`;
}

function newsUrl(src: NewsSource, path: string) {
  return src.base ? `${src.base}/${src.endpoint}${path}` : null;
}

export async function getNews(limit = 100, src: NewsSource = BIZ_NEWS): Promise<MicroCmsNews[]> {
  const url = newsUrl(src, `?limit=${limit}&orders=-publishedAt`);
  if (!url || !src.key) return demoNews;

  try {
    const response = await fetch(url, {
      headers: { "X-MICROCMS-API-KEY": src.key },
      next: { revalidate: 300 },
    });
    if (!response.ok) return demoNews;
    const data = (await response.json()) as MicroCmsResponse;
    return data.contents || demoNews;
  } catch {
    return demoNews;
  }
}

export async function getNewsById(id: string, src: NewsSource = BIZ_NEWS): Promise<MicroCmsNews | null> {
  const url = newsUrl(src, `/${encodeURIComponent(id)}`);
  if (!url || !src.key) return demoNews.find((item) => item.id === id) || null;

  try {
    const response = await fetch(url, {
      headers: { "X-MICROCMS-API-KEY": src.key },
      next: { revalidate: 300 },
    });
    if (!response.ok) return demoNews.find((item) => item.id === id) || null;
    return (await response.json()) as MicroCmsNews;
  } catch {
    return demoNews.find((item) => item.id === id) || null;
  }
}

/* ============================================================
 * お役立ち資料（documents）
 * スキーマ: docs/microcms-documents-schema.md
 * 配布はフォーム経由メール送付のため、ファイル項目は持たず formUrl を保持する。
 * ============================================================ */

export type MicroCmsDocument = {
  id: string;
  title: string;
  eyebrow?: string;
  points?: string; // テキストエリア（改行区切り）
  recos?: string; // ヒーロー用「こんな方におすすめ」（改行区切り）
  category?: string | string[]; // 単一セレクトは配列で返るためどちらも許容
  thumbnail?: { url?: string } | string;
  thumbLabel?: string;
  formUrl?: string;
  isHero?: boolean;
  isPickup?: boolean;
  order?: number;
  publishedAt?: string;
};

// カテゴリ名 → セクション英字ラベル。未定義なら日本語名をそのまま使う。
export const CATEGORY_EN: Record<string, string> = {
  サービス概要: "Service",
  AI活用ノウハウ: "Knowledge",
  研修コース紹介: "Course",
  業種別事例集: "Cases",
  "部門別 Copilot活用アイデア": "Ideas",
  "製品別 活用事例集": "By Product",
  "Copilot導入ガイド": "Guide",
};

export function docCategory(doc: MicroCmsDocument): string {
  const category = doc.category;
  if (Array.isArray(category)) return category[0] || "その他";
  return category || "その他";
}

export function docCategoryEn(name: string): string {
  return CATEGORY_EN[name] || name;
}

// テキストエリアを箇条書き配列に。空行はスキップ。
export function docLines(text?: string): string[] {
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function docThumbnail(doc: MicroCmsDocument): string | null {
  const image = doc.thumbnail;
  const url = typeof image === "string" ? image : image?.url;
  return url || null;
}

export async function getDocuments(limit = 100): Promise<MicroCmsDocument[]> {
  const url = newsUrl({ ...BIZ_CMS, endpoint: documentsEndpoint }, `?limit=${limit}&orders=order`);
  if (!url || !BIZ_CMS.key) return [];

  try {
    const response = await fetch(url, {
      headers: { "X-MICROCMS-API-KEY": BIZ_CMS.key },
      next: { revalidate: 300 },
    });
    if (!response.ok) return [];
    const data = (await response.json()) as { contents?: MicroCmsDocument[] };
    return data.contents || [];
  } catch {
    return [];
  }
}
