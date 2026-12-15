import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BizHeader, BizFooter } from "../../_chrome/BizChrome";

// お客様ごとの個別提案書の閲覧ページ。/documents/[slug]（お役立ち資料）と同じ仕組みで
// docs/ebooks/<deck>/deck.html → scripts/build-ebook.mjs → public/biz/ebooks/<deck>/index.html
// を iframe で表示するが、こちらは「表に出さない」前提:
//   ・DLフォーム・PDFボタン・お役立ち資料一覧への掲載・sitemap 掲載はしない
//   ・全ページ noindex。URLを知っている先方担当者だけが開く想定
//   ・パンくずも「お役立ち資料」へは繋がず、トップ › ご提案書 のみ
// 新しい提案書を足すときは PROPOSALS に1件追加し、deck を build してから PR。

type Proposal = {
  slug: string; // URL: /proposals/<slug>
  deck: string; // docs/ebooks/<deck> ＝ public/biz/ebooks/<deck>
  title: string;
  client: string;
  description: string;
  contact: string;
  /** 配布用PDF（public/biz/assets/docs/<pdf>.pdf）。指定した提案書だけDLボタンを出す */
  pdf?: string;
  /** パスワード付きの提案書。PDFは public/biz/ebooks/<deck>/<deck>.pdf（認証の内側）に置く */
  protectedPdf?: boolean;
};

const PROPOSALS: Proposal[] = [
  {
    slug: "bell-2610",
    deck: "proposal-bell-2610",
    title: "AI推進担当 マンツーマン研修のご提案",
    client: "ベル様",
    description:
      "【A案：社長向け1枚＋詳細】推進担当3名（大阪営業2名・内勤1名）のマンツーマン研修のご提案書です。1枚目のサマリーで全体をご判断いただき、2枚目以降で研修の中身と進め方、学習時間のイメージ、セキュリティ、助成金を使わない理由、料金（特別価格）、費用対効果、導入の流れをご説明します。",
    contact: "担当：安原",
  },
  {
    slug: "bell-2610-b",
    deck: "proposal-bell-2610-b",
    title: "AI推進担当 マンツーマン研修のご提案",
    client: "ベル様",
    description:
      "【B案：稟議書形式】推進担当3名（大阪営業2名・内勤1名）のマンツーマン研修のご提案書です。目的・背景と課題・施策の内容・比較検討・費用・期待効果・リスクと対策・スケジュールの順に、そのまま社内の稟議にお使いいただける並びでまとめています。",
    contact: "担当：安原",
  },
  {
    slug: "bell-2610-c",
    deck: "proposal-bell-2610-c",
    title: "AI推進担当 マンツーマン研修のご提案",
    client: "ベル様",
    description:
      "推進担当3名（大阪営業2名・内勤1名）のマンツーマン研修のご提案書です。「全社に入れたのに誰も使わない」はなぜ起きるかから始め、解決の考え方、参考事例、貴社でやること、安心して進めるために、助成金を使わない理由、料金と費用対効果、次のステップの順にお読みいただけます。",
    contact: "担当：安原",
    pdf: "proposal-bell-2610-c",
  },
  {
    // パスワード付き（proxy.ts の PROTECTED_PROPOSALS）。deck は --inline で画像を焼き込んで build する
    slug: "renoveru-2611",
    deck: "proposal-renoveru-2611",
    title: "AI業務自動化研修（リーダー・マネージャー向けAI研修）のご提案",
    client: "リノベる様",
    description:
      "営業部長・設計部長が、自部門の数字で3ヵ年計画・戦略を立て、KPI・実行プランまで落とし込めるようになる4ヶ月の研修のご提案書です。事前アンケートから見た現状、プランとコースの内容、営業・設計それぞれの4ヶ月ロードマップと週ごとの学習スケジュール、利用環境とセキュリティ、ご費用、導入の流れをまとめています。",
    contact: "担当者",
    protectedPdf: true,
  },
  {
    // パスワード付き（proxy.ts の PROTECTED_PROPOSALS）。deck は --inline で build する
    slug: "renoveru-2612",
    deck: "proposal-renoveru-2612",
    title: "4ヶ月のAI業務自動化研修のご提案",
    client: "リノベる株式会社様",
    description:
      "営業部門・設計部門の部課長が、貴社でお使いのGemini・ChatGPTで業務の自動化までを4ヶ月で身につける研修のご提案書です。ご提案の要点、ツールの選び方、4つのコース（営業・設計 × Gemini・ChatGPT）、カリキュラム、個人面談の進め方、ご費用と次のステップ、人材開発支援助成金（事業展開等リスキリング支援コース）の活用をまとめています。",
    contact: "担当者",
    protectedPdf: true,
  },
  {
    slug: "tokai-green-works-2612",
    deck: "proposal-tokai-green-works-2612",
    title: "AI業務効率化研修（eラーニング＋個別マンツーマン）のご提案",
    client: "株式会社東海グリーンワークス様",
    description:
      "受講者1名が2ヶ月で、eラーニングで基礎を学び、個別マンツーマンのハンズオンで実際の業務をAIで回る形にする研修のご提案書です。考え方、2ヶ月の流れ、eラーニングとハンズオンの中身、事務所と現場での活用イメージ、ご費用と助成金（人材開発支援助成金）の流れ、費用対効果、導入の流れをまとめています。",
    contact: "担当：塩田",
  },
  {
    // パスワード付き（proxy.ts の PROTECTED_PROPOSALS）。deck は --inline で画像を焼き込んで build する
    slug: "uridoki-2612",
    deck: "proposal-uridoki-2612",
    title: "生成AIパスポート取得に向けたeラーニングプランのご提案",
    client: "ウリドキ株式会社様",
    description:
      "約30名が1月から6ヶ月、全教材見放題のeラーニングで、AIの用語とガバナンスの理解をそろえるご提案書です。eラーニングの全体像、新シラバス対応の生成AIパスポート試験対策講座とレッスン一覧、受験までのスケジュール、ご費用、入社される方のID追加、導入の流れをまとめています。",
    contact: "担当：安原",
    protectedPdf: true,
  },
];

const getProposal = (slug: string) => PROPOSALS.find((p) => p.slug === slug);

// 未登録slugは404（動的生成しない）。既存ページ同様、静的HTML配信を維持する。
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return PROPOSALS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const proposal = getProposal(slug);
  if (!proposal) return { robots: { index: false, follow: false } };
  return {
    title: `${proposal.client} ${proposal.title}｜バイテック法人AI研修`,
    description: proposal.description,
    // ルートレイアウトの canonical("/") を継承させない
    alternates: { canonical: `/proposals/${proposal.slug}` },
    robots: { index: false, follow: false, nocache: true },
    openGraph: undefined,
  };
}

const PAGE_CSS = `
        .top-header-wrap { position: absolute !important; }
        body { font-family: var(--font-noto-jp), sans-serif; color: #2a2f3a; background: #f4f6f8; margin: 0; padding: 0; }

        .eb-topbar { background: #fff; padding-top: 88px; }
        .eb-breadcrumb { max-width: 1240px; margin: 0 auto; padding: 16px 40px; font-size: 12px; font-weight: 700; color: #8a93a3; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .eb-breadcrumb a { color: #2a5a9b; text-decoration: none; }
        .eb-breadcrumb a:hover { text-decoration: underline; }
        .eb-breadcrumb__sep { color: #c3cad6; }
        .eb-breadcrumb__home { width: 13px; height: 13px; flex: 0 0 auto; background: center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%232a5a9b'%3E%3Cpath d='M12 3 2 12h3v9h6v-6h2v6h6v-9h3z'/%3E%3C/svg%3E"); }

        .eb-wrap { max-width: 1240px; margin: 0 auto; padding: 40px 40px 90px; }
        .eb-card { background: #fff; border-radius: 14px; padding: 76px 96px 90px; }
        .eb-head { max-width: 860px; }
        .eb-client { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 800; color: #2c5c9c; letter-spacing: .08em; margin: 0 0 14px; }
        .eb-client::before { content: ""; width: 22px; height: 3px; background: #2c5c9c; }
        .eb-title { font-family: "Noto Sans JP", "Hiragino Sans", var(--font-noto-jp), sans-serif; font-size: 38px; font-weight: 800; line-height: 1.45; letter-spacing: .01em; margin: 0 0 26px; color: #1a2330; }
        .eb-desc { font-size: 15px; line-height: 2; margin: 0; color: #465060; }
        .eb-meta { font-size: 13px; font-weight: 700; color: #8a93a3; margin: 18px 0 0; }
        .eb-conf { margin: 28px 0 0; padding: 12px 16px; border: 1px solid #e3e8ef; background: #f9fafc; font-size: 12.5px; line-height: 1.8; color: #5a6578; }

        .eb-dl { display: flex; justify-content: center; margin: 40px 0 0; }
        .eb-dl a { display: inline-flex; align-items: center; gap: 14px; background: #fff; border: 1px solid #d7dde6; border-radius: 9999px; padding: 18px 40px; font-size: 16px; font-weight: 800; color: #1a2330; text-decoration: none; box-shadow: 0 1px 2px rgba(26,35,48,.05); transition: border-color .2s ease; }
        .eb-dl a:hover { border-color: #2c5c9c; }
        .eb-dl a:hover .eb-dl__ico { transform: translateY(3px); }
        .eb-dl__ico { width: 20px; height: 20px; flex: 0 0 auto; transition: transform .2s ease; background: center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%232c5c9c' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 3v12'/%3E%3Cpath d='m7 11 5 5 5-5'/%3E%3Cpath d='M4 20h16'/%3E%3C/svg%3E"); }
        .eb-foot__btn { display: inline-flex; align-items: center; justify-content: center; border-radius: 9999px; padding: 16px 34px; font-size: 15px; font-weight: 800; text-decoration: none; background: #2c5c9c; color: #fff; margin-top: 22px; }
        .eb-foot__btn:hover { opacity: .92; }
        .eb-deck { position: relative; margin-top: 56px; width: 100%; overflow: hidden; border: 1px solid #e3e8ef; border-radius: 0; background: #e9edf3; }
        .eb-deck iframe { display: block; width: 1280px; height: 720px; border: 0; transform-origin: top left; }

        .eb-foot { margin-top: 72px; padding-top: 46px; border-top: 1px solid #e6eaf0; text-align: center; }
        .eb-foot__lead { font-size: 18px; font-weight: 800; color: #1a2330; margin: 0 0 10px; }
        .eb-foot__desc { font-size: 14px; line-height: 1.9; color: #465060; margin: 0; }

        @media (max-width: 900px) {
          .eb-topbar { padding-top: 72px; }
          .eb-breadcrumb { padding: 12px 20px; }
          .eb-wrap { padding: 20px 16px 64px; }
          .eb-card { border-radius: 10px; padding: 40px 20px 52px; }
          .eb-title { font-size: 25px; margin-bottom: 18px; }
          .eb-desc { font-size: 14px; line-height: 1.95; }
          .eb-dl { margin-top: 30px; }
          .eb-dl a { width: 100%; justify-content: center; padding: 16px 20px; font-size: 15px; }
          .eb-foot__btn { width: 100%; }
          .eb-deck { margin-top: 36px; }
          .eb-foot { margin-top: 48px; padding-top: 32px; }
        }
`;

// iframe内のスライド(幅1280px固定)をコンテナ幅にスケールし、高さを実コンテンツに合わせる。
// next/scriptはNext16でinline評価が壊れるためネイティブ<script>（既存ページと同じ回避策）。
const DECK_FIT_JS = `
(function(){
  function fit(){
    var w=document.querySelector('.eb-deck');if(!w)return;
    var f=w.querySelector('iframe');if(!f)return;
    var s=w.clientWidth/1280;
    f.style.transform='scale('+s+')';
    try{
      var d=f.contentDocument;
      var h=d&&d.body?d.body.scrollHeight:0;
      if(h>0){f.style.height=h+'px';w.style.height=(h*s)+'px';}
    }catch(e){}
  }
  var tries=0;
  var t=setInterval(function(){fit();if(++tries>40)clearInterval(t);},250);
  window.addEventListener('resize',fit);
  document.addEventListener('DOMContentLoaded',fit);
  var fr=document.querySelector('.eb-deck iframe');
  if(fr)fr.addEventListener('load',function(){fit();setTimeout(fit,300);setTimeout(fit,1200);});
})();
`;

export default async function ProposalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const proposal = getProposal(slug);
  if (!proposal) {
    notFound();
  }

  // biz ホストはクリーンURLで参照。proxy の汎用リライトで内部の /biz/ebooks/... に解決される。
  const embedSrc = `/ebooks/${proposal.deck}/index.html`;
  // biz ホストはクリーンURLで参照（/biz付きだと301を挟む）。proxy が内部の /biz/assets/... に解決する。
  const pdfHref = proposal.protectedPdf
    ? `/ebooks/${proposal.deck}/${proposal.deck}.pdf`
    : proposal.pdf
      ? `/assets/docs/${proposal.pdf}.pdf`
      : null;
  const pdfName = `${proposal.client}_${proposal.title}.pdf`;

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@800&display=swap"
        rel="stylesheet"
      />
      <style dangerouslySetInnerHTML={{ __html: PAGE_CSS }} />
      <BizHeader />

      <div className="eb-topbar">
        <nav className="eb-breadcrumb" aria-label="パンくず">
          <span className="eb-breadcrumb__home" aria-hidden="true" />
          <a href="/">トップ</a>
          <span className="eb-breadcrumb__sep">&rsaquo;</span>
          <span>ご提案書</span>
        </nav>
      </div>

      <main className="eb-wrap">
        <article className="eb-card">
          <div className="eb-head">
            <p className="eb-client">{proposal.client} 御中</p>
            <h1 className="eb-title">{proposal.title}</h1>
            <p className="eb-desc">{proposal.description}</p>
            <p className="eb-meta">バイテック法人AI研修（株式会社AI棒）　{proposal.contact}</p>
            <p className="eb-conf">
              本ページは {proposal.client} 向けの個別のご提案書です。社外への共有・転載はご遠慮ください。
              内容についてのご質問は、担当までお気軽にお問い合わせください。
            </p>
          </div>

          {pdfHref && (
            <div className="eb-dl">
              <a href={pdfHref} download={pdfName}>
                ダウンロードする(PDF形式)
                <span className="eb-dl__ico" aria-hidden="true" />
              </a>
            </div>
          )}

          <div className="eb-deck">
            <iframe src={embedSrc} title={`${proposal.title} スライド`} scrolling="no" />
          </div>
          <script dangerouslySetInnerHTML={{ __html: DECK_FIT_JS }} />

          <div className="eb-foot">
            <p className="eb-foot__lead">ご不明点は、15分ほどで直接ご説明します</p>
            <p className="eb-foot__desc">
              お電話・オンラインどちらでも結構です。{proposal.contact}（バイテック法人AI研修）
            </p>
            {pdfHref && (
              <a className="eb-foot__btn" href={pdfHref} download={pdfName}>
                ダウンロードする(PDF形式)
              </a>
            )}
          </div>
        </article>
      </main>

      <BizFooter />
    </>
  );
}
