import type { Metadata } from "next";
import localFont from "next/font/local";
import "./news/news.css";
import { BIZ_SOURCE_SCRIPT } from "./_lib/sourceScript";

const montserrat = localFont({
  src: [
    {
      path: "../fonts/Montserrat-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/Montserrat-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-montserrat",
  display: "swap",
  // 英字アクセント用途で使用箇所が少ない。preload無効化でLCP優先。
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://biz.bytech.jp"),
  title: "実務伴走型の企業向けAI研修｜バイテック法人AI研修【公式】",
  description:
    "業務の自動化を当たり前にする、実務伴走型の法人向けAI研修｜バイテック法人AI研修",
  robots: { index: true, follow: true },
  icons: {
    icon: "/biz/assets/img/common/favicon.ico",
  },
  openGraph: {
    type: "website",
    url: "https://biz.bytech.jp/",
    siteName: "バイテック法人AI研修",
    title: "実務伴走型の企業向けAI研修｜バイテック法人AI研修【公式】",
    description:
      "業務の自動化を当たり前にする、実務伴走型の法人向けAI研修｜バイテック法人AI研修",
    locale: "ja_JP",
    images: [
      {
        url: "/biz/assets/img/common/ogp-v3.jpg",
        width: 1200,
        height: 695,
        alt: "バイテック法人AI研修｜業務の自動化を当たり前にする実務伴走型AI研修",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "実務伴走型の企業向けAI研修｜バイテック法人AI研修【公式】",
    description:
      "業務の自動化を当たり前にする、実務伴走型の法人向けAI研修｜バイテック法人AI研修",
    images: ["/biz/assets/img/common/ogp-v3.jpg"],
  },
};

// サイト名は「バイテック法人AI研修」。以前は本文・ロゴ・見出しが「バイテックBiz」で
// 書かれていたためそちらを名乗っていたが、表記を全て「バイテック法人AI研修」へ統一した
// のに合わせて戻した（旧称「バイテックBiz」は alternateName に保持）。
// ロゴ画像自体は「Bytech Biz」のままなので、Googleがサイト名を書き換えないか要観測。
// title / og:site_name / WebSite.name の3つが食い違うとGoogleがサイト名を確定できず、
// 親ドメイン bytech.jp の「バイテックAIスクール」が検索結果に出てしまうため、必ず3つを揃えること。
// 会社情報は特商法ページ準拠（株式会社AI棒／港区三田）。親会社は3サイト共通の @id で参照する。
const bizJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://biz.bytech.jp/#organization",
      name: "バイテック法人AI研修",
      alternateName: ["バイテックBiz", "byTech Business"],
      url: "https://biz.bytech.jp/",
      logo: "https://biz.bytech.jp/biz/assets/img/common/hd-logo.svg",
      image: "https://biz.bytech.jp/biz/assets/img/common/ogp-v3.jpg",
      description:
        "業務の自動化を当たり前にする、実務伴走型の法人向けAI研修サービス。",
      parentOrganization: {
        "@type": "Organization",
        "@id": "https://ai-bou.co.jp/#organization",
        name: "株式会社AI棒",
        url: "https://ai-bou.co.jp",
      },
      address: {
        "@type": "PostalAddress",
        postalCode: "108-0073",
        addressRegion: "東京都",
        addressLocality: "港区",
        streetAddress: "三田1丁目3-40-406",
        addressCountry: "JP",
      },
      email: "support@bytech.jp",
      areaServed: "JP",
      inLanguage: "ja",
    },
    {
      "@type": "WebSite",
      "@id": "https://biz.bytech.jp/#website",
      url: "https://biz.bytech.jp/",
      name: "バイテック法人AI研修",
      alternateName: "バイテックBiz",
      publisher: { "@id": "https://biz.bytech.jp/#organization" },
      inLanguage: "ja",
    },
  ],
};

export default function BizLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`biz-root ${montserrat.variable}`}
      // biz全体の基本フォントを Noto Sans JP に統一（子孫は .biz-root *{all:revert} で継承。
      // Montserrat等の明示指定見出しは維持される）。
      style={{
        fontFamily:
          'var(--font-noto-jp), "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif',
      }}
    >
      {/* 構造化データ（WebSite＋Organization）。Google のサイト名・運営者情報の最優先シグナル。 */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(bizJsonLd) }}
      />
      {/* Google Tag Manager (noscript) */}
      <noscript>
        <iframe
          src="https://www.googletagmanager.com/ns.html?id=GTM-KK696RSD"
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
        />
      </noscript>
      {/* End Google Tag Manager (noscript) */}
      {/* Google Tag Manager — ネイティブ<script>（next/scriptはNext16でinline評価が壊れ発火しないため不使用）
          GTM/GAは重く(約400ms)TBTを悪化させるため、初回操作 or アイドル(最大5秒)まで遅延ロード。
          dataLayerは即時に初期化しpushはキューされるので計測は維持される。 */}
      <script dangerouslySetInnerHTML={{ __html: `(function(w,d){
  w.dataLayer=w.dataLayer||[];
  var fired=false;
  function loadGTM(){
    if(fired)return; fired=true;
    (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(w,d,'script','dataLayer','GTM-KK696RSD');
  }
  var evs=['scroll','mousemove','touchstart','keydown','click'];
  evs.forEach(function(e){w.addEventListener(e,loadGTM,{once:true,passive:true});});
  if('requestIdleCallback' in w){w.requestIdleCallback(loadGTM,{timeout:5000});}else{setTimeout(loadGTM,4000);}
})(window,document);` }} />
      {/* End Google Tag Manager */}
      {/* 資料DLの流入元メモ（next/scriptはNext16でinline評価が壊れるためネイティブ<script>） */}
      <script dangerouslySetInnerHTML={{ __html: BIZ_SOURCE_SCRIPT }} />
      {children}
    </div>
  );
}
