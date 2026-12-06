import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DeckViewer from "./DeckViewer";

// 助成金活用マニュアル（ご契約企業さま専用・全コース共通）。
// ・URL を知っている人だけが開く前提（推測されにくい token をパスに使う）。サイト内リンク・sitemap 掲載なし、全ページ noindex
// ・サイトのナビゲーションは出さない（ヘッダーは中央のロゴのみ、フッターはコピーライトのみ）
// ・書類は public/biz/assets/grant-manual/<token>/、イラストは public/biz/assets/grant-manual/illus/
// ・スライド版は docs/ebooks/grant-manual-<token>/deck.html → `node scripts/build-ebook.mjs grant-manual-<token> --pdf`
// ・コース固有の内容（研修名・研修案内）は載せない。研修案内はコースごとに別途お渡しする

type FileItem = { file: string; name: string; who?: string; note?: string };

const TOKEN = "3vw04wcpg55d";
const UPDATED = "2026年12月6日";
const DECK = `grant-manual-${TOKEN}`;
// スライドの目次（deck.html の各スライドの figcaption と同じ並び）
const SLIDE_LABELS = [
  "表紙", "全体の流れ", "助成額のしくみ", "要件チェック①", "要件チェック②", "計画届のポイント", "計画届の記入",
  "研修期間中", "受講の注意点", "支給申請のポイント", "支給申請の記入", "入金までの流れ", "よくあるNG", "役割分担", "お問い合わせ",
];

const PLAN: FileItem[] = [
  { file: "form1-1.xlsx", name: "様式第1-1号 職業訓練実施計画届", who: "貴社", note: "実施方法は「eラーニング」と「同時双方向型の通信訓練」の両方" },
  { file: "form1-1-example.pdf", name: "様式第1-1号 記載例（厚生労働省）", who: "参考" },
  { file: "form1-3.xlsx", name: "様式第1-3号 事業展開等実施計画", who: "貴社", note: "「DX化」を選び、どの業務をAIでどう変えるかを具体的に" },
  { file: "form3-1.xlsx", name: "様式第3-1号 対象労働者一覧", who: "貴社", note: "ここに書いた人が支給申請でもそのまま対象になります" },
  { file: "form11.xlsx", name: "様式第11号 事前確認書", who: "貴社", note: "事業主ご自身が確認し、お名前を記入" },
];
const CLAIM: FileItem[] = [
  { file: "common1.docx", name: "支給要件確認申立書（共通要領 様式第1号）", who: "貴社" },
  { file: "common1-annex.xls", name: "支払方法・受取人住所届（共通要領 様式第1号 別添）", who: "貴社", note: "初回のみ。助成金の振込先口座を届け出ます" },
  { file: "form4-2.xlsx", name: "様式第4-2号 支給申請書", who: "貴社" },
  { file: "form6-2.xlsx", name: "様式第6-2号 経費助成の内訳", who: "貴社", note: "受講料は税抜の金額で（消費税は対象外）" },
  { file: "form8-1.xlsx", name: "様式第8-1号 OFF-JT実施状況報告書", who: "貴社・受講者・AI棒", note: "オンライン研修の実施状況。受講者さまは自筆で署名" },
  { file: "form8-3.xlsx", name: "様式第8-3号 eラーニング訓練実施結果報告書", who: "受講者・貴社", note: "修了日が研修期間内であることを確認" },
  { file: "form13.xlsx", name: "様式第13号 事業所確認票", who: "貴社", note: "中小企業として申請する場合" },
  { file: "form28.docx", name: "様式第28号 受講料等の価格設定に関する疎明書", who: "貴社", note: "記入内容はAI棒がご案内します" },
];
const REFERENCE: FileItem[] = [
  { file: "00-guide.pdf", name: "申請書類のご案内（はじめにお読みください）" },
  { file: "mhlw-pamphlet.pdf", name: "厚生労働省 事業展開等リスキリング支援コースのご案内（令和8年8月3日版）" },
  { file: "mhlw-guideline.pdf", name: "厚生労働省 支給要領（令和8年8月3日版）" },
  { file: "mhlw-revision.pdf", name: "厚生労働省 改正リーフレット（令和8年8月3日からの変更点）" },
];

type Faq = { q: string; a: React.ReactNode };
const FAQS: Faq[] = [
  {
    q: "職業能力開発推進者は、書面にしておく必要がありますか？",
    a: (
      <>
        <p>決まった様式で届け出る必要はありません。計画届に付ける「様式第11号 事前確認書」で、推進者を選任していることを事業主ご自身が確認します。</p>
        <p>ただし、審査中や支給後の調査で確認されることがあるため、<b>事業内職業能力開発計画に推進者の氏名を書いておく</b>、社内向けの任命の通知（辞令・社内メールなど）を残しておく、のどちらかをおすすめします。</p>
      </>
    ),
  },
  {
    q: "研修費の振込明細は、銀行の振込明細でいいですか？",
    a: (
      <>
        <p>はい、銀行の振込明細（振込の控え）で大丈夫です。ネットバンキングの場合は、振込完了画面や振込受付結果を印刷・PDFにしたものを使うのが一般的です。</p>
        <p>支給申請では、<b>AI棒の請求書・領収書と、銀行の振込明細の3点</b>をそろえて提出します。振込明細では、払った人（貴社）・振込先（AI棒）・日付・金額が分かることが必要です。</p>
        <p><b>社長や担当者の個人口座から払うと、会社が負担した証明になりません。</b>必ず会社名義の口座から振り込んでください。</p>
      </>
    ),
  },
  {
    q: "「研修期間」とは、いつからいつまでのことですか？",
    a: (
      <>
        <p>計画届（様式第1-1号）に書く「訓練の実施期間」のことで、<b>研修の開始日から終了日まで</b>を指します。2ヶ月のコースなら、たとえば1月26日〜3月25日です。</p>
        <p>オンライン研修・eラーニングとも、この期間のうちに終える必要があります。支給申請の<b>期限</b>（終了日の翌日から2ヶ月以内）は、この終了日から数えます。</p>
        <p>なお、期間の途中ですべて修了した場合は、終了日を待たずに<b>修了した日の翌日から申請できます</b>（詳しくは「支給申請はいつからできますか？」をご覧ください）。</p>
      </>
    ),
  },
  {
    q: "支給申請はいつからできますか？研修期間の終了日まで待つ必要がありますか？",
    a: (
      <>
        <p>待つ必要はありません。eラーニングを含む研修は、<b>研修期間のうちにすべて修了した日の翌日から</b>支給申請できます（支給要領 0803）。たとえば研修期間が1月26日〜3月25日で、3月10日にすべて修了したら、3月11日から申請できます。</p>
        <p>ここでいう「修了」は、<b>eラーニングの全講座の修了と、オンライン研修のすべての回の終了</b>のことです。eラーニングの受講が10時間を超えた時点、ではありません。受講者が複数いる場合は、全員が修了した日の翌日からです。</p>
        <p>一方、<b>申請の期限は研修期間の終了日から数えます</b>（終了日の翌日から2ヶ月以内）。早く修了しても期限は前に動きませんが、書類がそろったら早めに出すと、入金も早くなります。</p>
      </>
    ),
  },
  {
    q: "オンライン研修の「8割以上の出席」とは、どういう意味ですか？",
    a: (
      <>
        <p>計画届に書いたオンライン研修の合計時間のうち、<b>8割以上の時間に実際に出席</b>している必要がある、という意味です。足りないと、その受講者は助成の対象外になります。</p>
        <p>たとえば60分×4回（合計4時間）の場合、8割は3時間12分です。<b>1回休むと3時間（75％）で足りなくなる</b>ため、実質すべての回に出席が必要です。遅刻や早退も出席時間が減るのでご注意ください。欠席しそうなときは、早めに日程の変更をご相談ください。</p>
      </>
    ),
  },
  {
    q: "賃金助成（研修時間の賃金の助成）は出ますか？",
    a: (
      <>
        <p>AI業務効率化研修・AI業務自動化研修は、eラーニングとオンライン研修を組み合わせたハイブリッド型の研修のため、<b>賃金助成は出ません</b>。助成は<b>経費助成（研修費の75％）</b>のみです。</p>
        <p>賃金助成がなくても、<b>研修の時間は勤務時間として扱い、賃金を支払う必要</b>があります（eラーニングを含みます）。</p>
      </>
    ),
  },
  {
    q: "研修を就業時間外や休日に受けてもいいですか？",
    a: (
      <>
        <p>研修は<b>業務として、就業時間内に</b>受けるのが基本です。eラーニングも労働時間として扱われ、研修中の賃金の支払いが必要です。</p>
        <p>やむを得ず時間外に受ける場合も業務として扱い、時間外の賃金（残業代）を支払う必要があります。</p>
      </>
    ),
  },
  {
    q: "出勤簿（タイムカード）は、どの日の分が必要ですか？",
    a: (
      <>
        <p><b>オンライン研修（講師とつなぐ回）を受けた日の出勤簿</b>の写しを、支給申請でご用意いただくことがあります。その日に勤務時間内で受けたことの確認に使われます。</p>
        <p>厚生労働省の提出書類の一覧では、出勤簿について「eラーニングの場合は原則不要」と書かれています。これは<b>eラーニングをした日の出勤簿は、提出しなくてよい</b>という意味です。出勤簿をつけなくてよい、という意味ではありません。</p>
        <p>eラーニングも勤務時間として扱い、その時間の賃金を支払う必要があります。出勤簿は毎日ふだんどおりつけておいてください。</p>
      </>
    ),
  },
  {
    q: "計画届の期限（研修開始の1ヶ月前）を過ぎてしまったら？",
    a: <p>研修開始日を後ろにずらし、計画届の提出から1ヶ月以上あとになるように設定し直せば申請できます。日程の調整はAI棒にご相談ください。</p>,
  },
  {
    q: "受講者が研修の途中で退職・休職したら？",
    a: <p>研修期間中に雇用保険の被保険者でなくなった方は、助成の対象外になります。受講者の変更や日程の変更が必要になることもあるため、分かった時点ですぐAI棒にご連絡ください。</p>,
  },
  {
    q: "申請は社会保険労務士に頼む必要がありますか？",
    a: (
      <p>貴社ご自身で申請できます。書類の書き方はAI棒がご案内します。申請書類の作成・提出の代行は社会保険労務士の業務のため、研修会社は代行できません。代行をご希望の場合は、提携の社会保険労務士をご紹介します（依頼費用は助成の対象外です）。</p>
    ),
  },
  {
    q: "郵送と電子申請、どちらがいいですか？",
    a: <p>どちらでも申請できます。電子申請（雇用関係助成金ポータル）は、事前にGビズIDプライムの取得が必要で、発行までに時間がかかります。郵送の場合は、労働局に届いた日で期限が判断されるため、余裕をもって送ってください。</p>,
  },
  {
    q: "助成金はいつ入金されますか？",
    a: <p>支給申請のあと、労働局の審査を経て「支給決定通知書」が届き、その後に指定の口座へ振り込まれます。審査には数ヶ月かかることがあります。研修費はいったん全額を貴社でお支払いいただく必要があるため、資金繰りもあわせてご検討ください。</p>,
  },
];

// AI棒と貴社の書類のやりとり
type Dir = "us" | "you" | "self";
type Hand = { dir: Dir; text: React.ReactNode };
const HANDOFFS: { phase: string; when: string; items: Hand[] }[] = [
  {
    phase: "お申し込み",
    when: "計画届の前",
    items: [
      { dir: "us", text: "提案書・見積書をお渡しします（支給申請で「説明を受けた資料」として使います）" },
      { dir: "you", text: "申込フォームでお申し込み（受講者・研修開始の希望日など）" },
      { dir: "us", text: "申込控えメール（＝申込書の写し）と、研修のカリキュラム（研修案内）をお送りします" },
    ],
  },
  {
    phase: "計画届",
    when: "研修開始の1ヶ月前まで",
    items: [
      { dir: "self", text: "様式第1-1号・1-3号・3-1号・11号を下書き（研修期間・時間・研修会社の欄はカリキュラムから写します）" },
      { dir: "you", text: "下書きをお送りください。研修期間・時間・受講者が申込内容と合っているか、AI棒が確認します" },
      { dir: "self", text: "労働局へ提出" },
      { dir: "you", text: "受付の控え（受付印の写し・受付番号）と、確定した研修期間をお知らせください。その期間で受講環境を設定します" },
    ],
  },
  {
    phase: "お支払い",
    when: "研修開始の7日前まで",
    items: [
      { dir: "us", text: "請求書をお送りします" },
      { dir: "self", text: "会社名義の口座からお振り込みのうえ、振込明細を保管" },
      { dir: "us", text: "ご入金の確認後、領収書をお送りします" },
    ],
  },
  {
    phase: "研修",
    when: "研修期間中", "受講の注意点",
    items: [
      { dir: "us", text: "eラーニングの進み具合をお知らせします。オンライン研修の実施記録はAI棒で残します" },
      { dir: "self", text: "出勤簿（タイムカード）を毎日つける" },
    ],
  },
  {
    phase: "支給申請",
    when: "修了後〜終了日の翌日から2ヶ月以内",
    items: [
      { dir: "us", text: "修了証・LMSの受講記録・様式第12号（原本を郵送）・様式第8-1号（AI棒の記入欄を記入済み）をお送りします" },
      { dir: "self", text: "様式第8-1号・8-3号に受講者さまの署名と事業主の証明を入れ、様式第4-2号・6-2号などを作成" },
      { dir: "you", text: "提出前に下書きをお送りください。金額・日付が請求書・領収書・振込明細と合っているか、AI棒が確認します" },
      { dir: "self", text: "労働局へ提出" },
      { dir: "you", text: "支給決定通知が届いたら、お知らせください" },
    ],
  },
];
const DIR_LABEL: Record<Dir, string> = { us: "AI棒 → 貴社", you: "貴社 → AI棒", self: "貴社で" };

// 目次：いま読んでいる項目に色をつける
const TOC_JS = `(function(){
  function onScroll(){
    var links=[].slice.call(document.querySelectorAll('.gm-toc a'));
    var cur=null,curLink=null;
    links.forEach(function(a){
      a.classList.remove('is-on');
      var el=document.getElementById(a.getAttribute('href').slice(1));
      if(el&&el.getBoundingClientRect().top<140&&(!curLink||el.getBoundingClientRect().top>=document.getElementById(cur).getBoundingClientRect().top)){cur=el.id;curLink=a;}
    });
    if(links.length&&window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4){curLink=links[links.length-1];cur=curLink.getAttribute('href').slice(1);}
    if(!curLink)return;
    curLink.classList.add('is-on');
    if(/^step-/.test(cur)){var f=document.querySelector('.gm-toc a[href="#flow"]');if(f)f.classList.add('is-on');}
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('load',onScroll);onScroll();
})();`;

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ token: TOKEN }];
}

export const metadata: Metadata = {
  title: "助成金活用マニュアル｜バイテック法人AI研修",
  alternates: { canonical: `/grant-manual/${TOKEN}` },
  robots: { index: false, follow: false, nocache: true },
};

const CSS = `
  body { background: #f4f6f8; color: #2a2f3a; margin: 0; font-family: var(--font-noto-jp), "Noto Sans JP", sans-serif; }
  .gm-hd { background: #fff; border-bottom: 1px solid #e6eaf0; padding: 18px 16px; display: flex; justify-content: center; }
  .gm-hd img { height: 34px; display: block; }
  .gm-ft { text-align: center; padding: 28px 16px 36px; font-size: 12px; color: #8a93a3; }
  .gm-wrap { max-width: 1280px; margin: 0 auto; padding: 40px 32px 72px; }
  html { scroll-behavior: smooth; }
  [id] { scroll-margin-top: 24px; }

  /* 2カラム（左：目次・ダウンロード／右：本文） */
  .gm-layout { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 28px; align-items: start; margin-top: 28px; }
  .gm-side { position: sticky; top: 24px; display: grid; gap: 16px; max-height: calc(100vh - 48px); overflow-y: auto; }
  .gm-side__box { background: #fff; border-radius: 14px; padding: 22px 18px; }
  .gm-side__h { font-size: 12px; font-weight: 900; letter-spacing: .12em; color: #8a93a3; margin: 0 0 10px 8px; }
  .gm-toc { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }
  .gm-toc a { display: flex; align-items: center; gap: 10px; padding: 9px 10px; border-radius: 8px; font-size: 14px; font-weight: 800; color: #3a4556; text-decoration: none; line-height: 1.4; }
  .gm-toc a:hover { background: #f1f4f8; color: #2c5c9c; }
  .gm-toc a.is-on { background: #eaf1fa; color: #2c5c9c; }
  .gm-toc__n { flex: 0 0 auto; width: 22px; height: 22px; border-radius: 50%; background: #eef1f5; color: #5a6578; font-size: 11px; font-weight: 900; display: flex; align-items: center; justify-content: center; }
  .gm-toc a.is-on .gm-toc__n { background: #2c5c9c; color: #fff; }
  .gm-toc__sub { list-style: none; margin: 2px 0 6px 21px; padding: 0 0 0 12px; border-left: 2px solid #e6eaf0; display: grid; gap: 0; }
  .gm-toc__sub a { font-size: 12.5px; font-weight: 700; color: #6a7484; padding: 6px 8px; gap: 8px; }
  .gm-toc__sub a span { font-size: 10.5px; font-weight: 900; color: #2c5c9c; letter-spacing: .04em; }
  .gm-side__dl { display: grid; gap: 8px; }
  .gm-side__dl a { display: flex; align-items: center; gap: 10px; padding: 11px 14px; border-radius: 10px; font-size: 13px; font-weight: 800; text-decoration: none; line-height: 1.45; }
  .gm-side__dl a small { display: block; font-size: 11px; font-weight: 700; opacity: .8; }
  .gm-side__dl a::before { content: "↓"; flex: 0 0 auto; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 900; }
  .gm-side__dl .is-fill::before { background: rgba(255,255,255,.18); }
  .gm-side__dl .is-line::before { background: #eaf1fa; }
  .gm-side__dl .is-fill { background: #2c5c9c; color: #fff; }
  .gm-side__dl .is-line { background: #fff; color: #2c5c9c; border: 1.5px solid #c9d6e8; }
  .gm-side__dl a:hover { opacity: .9; }
  .gm-side__help { margin: 0; font-size: 12px; line-height: 1.8; color: #6a7484; padding: 0 4px; }
  .gm-side__help b { display: block; font-size: 12.5px; color: #1a2330; }
  .gm-main .gm-card { padding: 44px 48px 48px; }

  .gm-card { background: #fff; border-radius: 14px; padding: 52px 60px 56px; }
  .gm-card + .gm-card { margin-top: 28px; }
  .gm-eyebrow { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 800; color: #2f9e6e; letter-spacing: .08em; margin: 0 0 12px; }
  .gm-eyebrow::before { content: ""; width: 22px; height: 3px; background: #2f9e6e; }
  .gm-hero { display: grid; grid-template-columns: 1fr 260px; gap: 32px; align-items: center; }
  .gm-hero img { width: 100%; mix-blend-mode: multiply; }
  .gm-title { font-size: 34px; font-weight: 900; line-height: 1.4; color: #2c5c9c; margin: 0 0 12px; }
  .gm-sub { font-size: 15px; color: #465060; margin: 0; line-height: 1.85; font-weight: 600; }
  .gm-conf { margin: 22px 0 0; padding: 12px 16px; border: 1px solid #e3e8ef; background: #f9fafc; font-size: 12.5px; line-height: 1.8; color: #5a6578; }
  .gm-btns { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; margin: 30px 0 0; }
  .gm-btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; border-radius: 9999px; padding: 16px 30px; font-size: 15px; font-weight: 800; text-decoration: none; }
  .gm-btn--fill { background: #2c5c9c; color: #fff; }
  .gm-btn--line { background: #fff; color: #2c5c9c; border: 1.5px solid #2c5c9c; }
  .gm-btn:hover { opacity: .9; }
  .gm-h2 { font-size: 22px; font-weight: 900; color: #1a2330; margin: 0 0 6px; }
  .gm-h2-lead { font-size: 14px; color: #5a6578; margin: 0 0 28px; line-height: 1.8; }

  /* ステップ */
  .gm-steps { list-style: none; margin: 0; padding: 0; }
  .gm-step { display: grid; grid-template-columns: 132px 1fr; gap: 28px; position: relative; padding-bottom: 40px; }
  .gm-step:last-child { padding-bottom: 0; }
  .gm-step::before { content: ""; position: absolute; left: 65px; top: 150px; bottom: 6px; width: 3px; background: repeating-linear-gradient(#c9d6e8 0 8px, transparent 8px 14px); }
  .gm-step:last-child::before { display: none; }
  .gm-step__side { text-align: center; position: relative; z-index: 1; }
  .gm-step__ill { width: 132px; height: 132px; border-radius: 50%; background: #eef4fb; border: 4px solid #fff; box-shadow: 0 0 0 2px #8fb0d8; display: flex; align-items: center; justify-content: center; overflow: hidden; }
  .gm-step__ill img { width: 116px; height: 116px; object-fit: contain; mix-blend-mode: multiply; }
  .gm-step__no { display: inline-block; margin-top: -14px; position: relative; font-size: 12px; font-weight: 900; letter-spacing: .1em; color: #fff; background: #2c5c9c; padding: 4px 14px; border-radius: 999px; }
  .gm-step--hl .gm-step__no { background: #c9463d; }
  .gm-step--end .gm-step__no { background: #2f9e6e; }
  .gm-step--hl .gm-step__ill { box-shadow: 0 0 0 2px #e8a29c; }
  .gm-step__body { padding-top: 14px; min-width: 0; }
  .gm-step__head { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
  .gm-step__title { font-size: 21px; font-weight: 900; color: #1a2330; margin: 0; }
  .gm-when { display: inline-block; font-size: 12.5px; font-weight: 800; padding: 4px 12px; border-radius: 999px; background: #fdf3dc; color: #8a5a00; }
  .gm-step--hl .gm-when { background: #fbf0ef; color: #c9463d; }
  .gm-who { font-size: 12.5px; font-weight: 700; color: #6a7484; margin: 6px 0 0; }
  .gm-step__desc { font-size: 14.5px; line-height: 1.9; color: #3e4757; margin: 10px 0 0; }
  .gm-step__desc b { color: #c9463d; }
  .gm-points { list-style: none; padding: 0; margin: 12px 0 0; display: grid; gap: 8px; }
  .gm-points li { font-size: 14px; line-height: 1.75; color: #3e4757; padding: 10px 14px 10px 40px; background: #f6f9fc; border-radius: 8px; position: relative; }
  .gm-points li::before { content: "✓"; position: absolute; left: 14px; top: 10px; color: #2f9e6e; font-weight: 900; }
  .gm-points a { color: #2c5c9c; font-weight: 700; margin-left: 4px; }
  .gm-warn { margin: 14px 0 0; display: flex; gap: 12px; align-items: flex-start; border: 1.5px solid #c9463d; background: #fbf0ef; border-radius: 10px; padding: 14px 16px; font-size: 14px; line-height: 1.8; color: #7a2620; }
  .gm-warn::before { content: "!"; flex: 0 0 auto; width: 24px; height: 24px; border-radius: 50%; background: #c9463d; color: #fff; font-weight: 900; display: flex; align-items: center; justify-content: center; margin-top: 2px; }
  .gm-warn b { color: #c9463d; }
  .gm-sub-h { font-size: 14px; font-weight: 900; color: #2c5c9c; margin: 20px 0 8px; }

  /* ファイル */
  .gm-files { border-top: 1px solid #e6eaf0; }
  .gm-file { display: grid; grid-template-columns: 1fr 130px auto; gap: 12px; align-items: center; padding: 12px 4px; border-bottom: 1px solid #e6eaf0; }
  .gm-file__name { font-size: 14px; font-weight: 700; color: #1a2330; margin: 0; }
  .gm-file__note { display: block; font-size: 12.5px; font-weight: 500; color: #6a7484; margin-top: 2px; }
  .gm-file__who { font-size: 12px; font-weight: 700; color: #3a4556; margin: 0; }
  .gm-file a { justify-self: end; display: inline-flex; align-items: center; gap: 6px; border: 1px solid #d7dde6; border-radius: 9999px; padding: 7px 14px; font-size: 13px; font-weight: 800; color: #2c5c9c; text-decoration: none; white-space: nowrap; background: #fff; }
  .gm-file a:hover { border-color: #2c5c9c; }
  .gm-file__ext { font-size: 11px; color: #8a93a3; font-weight: 700; }
  .gm-ours { margin: 10px 0 0; background: #eaf6f0; border-radius: 8px; padding: 12px 16px; font-size: 13.5px; line-height: 1.85; color: #1f6b4b; }

  /* 書類のやりとり */
  .gm-hand { list-style: none; margin: 0; padding: 0; position: relative; }
  .gm-hand__ph { display: grid; grid-template-columns: 180px 1fr; gap: 24px; position: relative; padding-bottom: 26px; }
  .gm-hand__ph:last-child { padding-bottom: 0; }
  .gm-hand__ph::before { content: ""; position: absolute; left: 15px; top: 34px; bottom: 0; border-left: 2px dashed #cdd6e2; }
  .gm-hand__ph:last-child::before { display: none; }
  .gm-hand__head { display: flex; gap: 12px; align-items: flex-start; }
  .gm-hand__no { flex: 0 0 auto; width: 32px; height: 32px; border-radius: 50%; background: #2c5c9c; color: #fff; font-size: 14px; font-weight: 900; display: flex; align-items: center; justify-content: center; position: relative; z-index: 1; }
  .gm-hand__t { margin: 3px 0 0; font-size: 16px; font-weight: 900; color: #1a2330; }
  .gm-hand__w { margin: 4px 0 0; font-size: 12px; font-weight: 700; color: #6a7484; line-height: 1.5; }
  .gm-hand__items { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
  .gm-hand__it { display: grid; grid-template-columns: 112px 1fr; gap: 14px; align-items: center; padding: 12px 16px; border-radius: 10px; font-size: 14px; line-height: 1.75; color: #2e3746; }
  .gm-hand__it--us { background: #eef4fc; }
  .gm-hand__it--you { background: #fff6e8; }
  .gm-hand__it--self { background: #f5f7fa; }
  .gm-hand__dir { justify-self: start; white-space: nowrap; font-size: 12px; font-weight: 900; padding: 4px 10px; border-radius: 999px; }
  .gm-hand__it--us .gm-hand__dir { background: #2c5c9c; color: #fff; }
  .gm-hand__it--you .gm-hand__dir { background: #d98a1c; color: #fff; }
  .gm-hand__it--self .gm-hand__dir { background: #fff; color: #5a6578; border: 1px solid #d7dde6; }
  .gm-hand-legend { display: flex; flex-wrap: wrap; gap: 8px 18px; margin: -10px 0 26px; font-size: 13px; color: #5a6578; }
  .gm-hand-legend span::before { content: ""; display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
  .gm-hand-legend .l-us::before { background: #2c5c9c; }
  .gm-hand-legend .l-you::before { background: #d98a1c; }
  .gm-hand-legend .l-self::before { background: #fff; border: 1px solid #c4ccd8; }
  .gm-hand-note { margin: 26px 0 0; padding: 16px 20px; background: #eaf6f0; border-radius: 10px; font-size: 14px; line-height: 1.85; color: #2e3746; }
  .gm-hand-note b { color: #1f6b4b; }

  /* よくある質問（アコーディオン） */
  .gm-faq { border-top: 1px solid #e6eaf0; }
  .gm-faq details { border-bottom: 1px solid #e6eaf0; }
  .gm-faq summary { list-style: none; cursor: pointer; display: flex; align-items: center; gap: 14px; padding: 18px 4px; font-size: 15.5px; font-weight: 800; color: #1a2330; line-height: 1.6; }
  .gm-faq summary::-webkit-details-marker { display: none; }
  .gm-faq summary::before { content: "Q"; flex: 0 0 auto; width: 30px; height: 30px; border-radius: 50%; background: #2c5c9c; color: #fff; font-size: 14px; font-weight: 900; display: flex; align-items: center; justify-content: center; }
  .gm-faq summary::after { content: ""; flex: 0 0 auto; margin-left: auto; width: 9px; height: 9px; border-right: 2.5px solid #8a93a3; border-bottom: 2.5px solid #8a93a3; transform: rotate(45deg); transition: transform .2s; }
  .gm-faq details[open] summary::after { transform: rotate(-135deg); }
  .gm-faq summary:hover { color: #2c5c9c; }
  .gm-faq__a { display: flex; gap: 14px; padding: 0 4px 20px; }
  .gm-faq__a::before { content: "A"; flex: 0 0 auto; width: 30px; height: 30px; border-radius: 50%; background: #eaf6f0; color: #1f6b4b; font-size: 14px; font-weight: 900; display: flex; align-items: center; justify-content: center; }
  .gm-faq__a div { min-width: 0; }
  .gm-faq__a p { margin: 0; font-size: 14.5px; line-height: 1.9; color: #3e4757; }
  .gm-faq__a p + p { margin-top: 8px; }
  .gm-faq__a b { color: #c9463d; }

  /* スライド（横送りビューア） */
  .gv-toc { list-style: none; margin: 0 0 14px; padding: 0 0 6px; display: flex; overflow-x: auto; }
  .gv-toc__item { flex: 0 0 auto; }
  .gv-toc__item + .gv-toc__item { margin-left: -6px; }
  .gv-toc__btn { height: 42px; display: flex; align-items: center; white-space: nowrap; padding: 0 26px 0 28px; font-size: 13px; font-weight: 700; border: 0; cursor: pointer; background: #eef1f5; color: #5a6578; font-family: inherit; transition: background .15s; }
  .gv-toc__btn--first { padding-left: 16px; }
  .gv-toc__btn:hover { background: #e1e8f1; color: #1a2330; }
  .gv-toc__btn[data-active="true"] { background: #2c5c9c; color: #fff; }
  .gv-stage { position: relative; overflow: hidden; aspect-ratio: 1280 / 720; border: 1px solid #e3e8ef; border-radius: 6px; box-shadow: 0 1px 4px rgba(26,35,48,.06); background: #fff; }
  .gv-box { position: relative; overflow: hidden; flex: 0 0 auto; }
  .gv-box iframe { position: absolute; left: 0; top: 0; border: 0; transform-origin: top left; display: block; }
  .gv-zone { position: absolute; top: 0; bottom: 0; width: 25%; background: transparent; border: 0; padding: 0; }
  .gv-zone--prev { left: 0; cursor: w-resize; }
  .gv-zone--next { right: 0; cursor: e-resize; }
  .gv-bar { display: flex; align-items: center; gap: 10px; margin-top: 14px; }
  .gv-nav { width: 38px; height: 38px; border-radius: 50%; border: 1px solid #d7dde6; background: #fff; color: #1a2330; display: flex; align-items: center; justify-content: center; cursor: pointer; }
  .gv-nav:hover { background: #f1f4f8; }
  .gv-nav:disabled { opacity: .4; cursor: default; }
  .gv-count { margin: 0; font-size: 14px; font-weight: 700; color: #1a2330; font-variant-numeric: tabular-nums; }
  .gv-count span { padding-left: 12px; font-weight: 500; color: #8a93a3; }
  .gv-fs { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; border-radius: 999px; border: 1px solid #d7dde6; background: #fff; padding: 9px 18px; font-size: 13.5px; font-weight: 800; color: #1a2330; cursor: pointer; font-family: inherit; }
  .gv-fs:hover { background: #f1f4f8; }
  .gv-ico { display: block; flex: 0 0 auto; }
  .gv-ico--prev, .gv-ico--next { width: 10px; height: 10px; border-top: 2.5px solid currentColor; border-left: 2.5px solid currentColor; }
  .gv-ico--prev { transform: translateX(2px) rotate(-45deg); }
  .gv-ico--next { transform: translateX(-2px) rotate(135deg); }
  .gv-ico--max, .gv-ico--min { width: 14px; height: 14px; position: relative; background:
    linear-gradient(currentColor,currentColor) 0 0/5px 2px no-repeat, linear-gradient(currentColor,currentColor) 0 0/2px 5px no-repeat,
    linear-gradient(currentColor,currentColor) 100% 0/5px 2px no-repeat, linear-gradient(currentColor,currentColor) 100% 0/2px 5px no-repeat,
    linear-gradient(currentColor,currentColor) 0 100%/5px 2px no-repeat, linear-gradient(currentColor,currentColor) 0 100%/2px 5px no-repeat,
    linear-gradient(currentColor,currentColor) 100% 100%/5px 2px no-repeat, linear-gradient(currentColor,currentColor) 100% 100%/2px 5px no-repeat; }
  .gv-ico--min { transform: scale(.8); }
  .gv--full { display: flex; flex-direction: column; height: 100vh; background: #000; }
  .gv--css { position: fixed; inset: 0; z-index: 1000; height: 100dvh; }
  .gv--full .gv-stage { flex: 1; aspect-ratio: auto; border: 0; border-radius: 0; box-shadow: none; background: #000; display: flex; align-items: center; justify-content: center; }
  .gv--full .gv-bar { margin: 0; padding: 12px 20px; }
  .gv--full .gv-count { color: #fff; }
  .gv--full .gv-count span { color: rgba(255,255,255,.6); }
  .gm-note { font-size: 12.5px; line-height: 1.9; color: #5a6578; margin: 24px 0 0; }

  @media (max-width: 1000px) {
    .gm-layout { grid-template-columns: minmax(0, 1fr); gap: 0; margin-top: 18px; }
    .gm-side, .gm-side__box, .gm-toc { min-width: 0; }
    .gm-side { position: sticky; top: 0; z-index: 20; max-height: none; overflow: visible; margin: 0 -32px 18px; display: block; }
    .gm-side__box { border-radius: 0; padding: 10px 16px; box-shadow: 0 2px 8px rgba(26,35,48,.08); }
    .gm-side__dl, .gm-side__h, .gm-toc__sub { display: none !important; }
    .gm-toc { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; }
    .gm-toc::-webkit-scrollbar { display: none; }
    .gm-toc a { white-space: nowrap; font-size: 13px; padding: 7px 12px; border: 1px solid #e3e8ef; border-radius: 999px; }
    .gm-toc__n { display: none; }
    [id] { scroll-margin-top: 70px; }
  }
  @media (max-width: 800px) {
    .gm-hd img { height: 28px; }
    .gm-wrap { padding: 20px 14px 48px; }
    .gm-side { margin: 0 -14px 14px; }
    .gm-card { padding: 30px 18px 34px; border-radius: 10px; }
    .gm-card + .gm-card { margin-top: 18px; }
    .gm-main .gm-card { padding: 30px 18px 34px; }
    .gm-hero { grid-template-columns: 1fr; gap: 12px; }
    .gm-hero img { max-width: 220px; margin: 0 auto; }
    .gm-title { font-size: 26px; }
    .gm-btn { width: 100%; padding: 15px 18px; font-size: 14px; }
    .gm-step { grid-template-columns: 76px 1fr; gap: 14px; }
    .gm-step::before { left: 37px; top: 92px; }
    .gm-step__ill { width: 76px; height: 76px; border-width: 3px; }
    .gm-step__ill img { width: 66px; height: 66px; }
    .gm-step__no { font-size: 10px; padding: 3px 8px; letter-spacing: .04em; margin-top: -10px; }
    .gm-step__body { padding-top: 4px; }
    .gm-step__title { font-size: 18px; }
    .gm-file { grid-template-columns: 1fr auto; gap: 6px 10px; }
    .gm-hand__ph { grid-template-columns: 1fr; gap: 12px; }
    .gm-hand__ph::before { display: none; }
    .gm-hand__it { grid-template-columns: 1fr; gap: 6px; padding: 12px 14px; font-size: 13.5px; }
    .gm-faq summary { font-size: 14.5px; gap: 10px; }
    .gm-faq__a { gap: 10px; }
    .gm-faq__a p { font-size: 14px; }
    .gv-toc__btn { height: 36px; font-size: 12px; padding: 0 20px 0 24px; }
    .gv-count span { display: none; }
    .gv-fs { padding: 8px 14px; font-size: 12.5px; }
    .gm-file__name { grid-column: 1 / -1; }
    .gm-file__who { grid-column: 1; white-space: nowrap; }
    .gm-file a { grid-column: 2; }
  }
`;


const ext = (f: string) => f.split(".").pop()?.toUpperCase();

function FileRows({ base, items }: { base: string; items: FileItem[] }) {
  return (
    <div className="gm-files">
      {items.map((it) => (
        <div className="gm-file" key={it.file}>
          <p className="gm-file__name">
            {it.name}
            {it.note && <span className="gm-file__note">{it.note}</span>}
          </p>
          <p className="gm-file__who">{it.who ? `ご記入：${it.who}` : ""}</p>
          <a href={`${base}/${it.file}`} download={`${it.name}.${it.file.split(".").pop()}`}>
            ダウンロード <span className="gm-file__ext">{ext(it.file)}</span>
          </a>
        </div>
      ))}
    </div>
  );
}

type Step = { tone?: "hl" | "end"; title: string; when: string; who: string; body: React.ReactNode };

export default async function GrantManualPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (token !== TOKEN) notFound();
  const base = `/assets/grant-manual/${TOKEN}`;
  // 画像(.jpg等)は proxy で素通しされ /biz への書き換えが効かないため、/biz/ 起点の絶対パスで参照する
  const ill = "/biz/assets/grant-manual/illus";
  const pdfHref = `/assets/docs/${DECK}.pdf`;

  const steps: Step[] = [
    {
      title: "社内の準備",
      when: "計画届より前に",
      who: "担当：貴社",
      body: (
        <>
          <p className="gm-step__desc">計画届を出す前に、社内で次の準備を済ませておきます（提出は不要です）。</p>
          <ul className="gm-points">
            <li><b>職業能力開発推進者の選任</b>：人事・総務などの部課長等を1名選びます。</li>
            <li>
              <b>事業内職業能力開発計画の作成と社員への周知</b>：労働組合等（なければ社員の代表）の意見を聴いて作成します。
              <a href="https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/jinzaikaihatsu/jigyounaikaihatukeikaku.html" target="_blank" rel="noopener">厚生労働省のひな形・作成例</a>
            </li>
            <li>労働保険料の納付状況、出勤簿・賃金台帳・受講者の労働条件通知書がそろっているかも確認しておきましょう。</li>
          </ul>
        </>
      ),
    },
    {
      title: "お申し込み・ご契約",
      when: "計画届の前でOK",
      who: "担当：貴社・AI棒",
      body: (
        <p className="gm-step__desc">
          研修のお申し込み後に届く控えメールは、「申込書の写し」として計画届に添付します。研修のカリキュラム（研修案内）はAI棒からお渡しします。
        </p>
      ),
    },
    {
      tone: "hl",
      title: "計画届の提出",
      when: "研修開始の6ヶ月前〜1ヶ月前",
      who: "担当：貴社",
      body: (
        <>
          <p className="gm-step__desc">計画届には、受講者・研修の内容と時間・<b>研修期間（研修の開始日〜終了日）</b>などを書きます。事業所を管轄する労働局へ、郵送・窓口・電子申請で提出します。郵送は労働局に<b>届いた日</b>で判断されます（12月29日〜1月3日は閉庁）。</p>
          <p className="gm-warn">
            <span><b>計画届を提出する前に研修を始めると、助成の対象外</b>になります。研修開始日は、計画届の提出から1ヶ月以上あとに設定してください。</span>
          </p>
          <p className="gm-sub-h">計画届で提出する書類</p>
          <FileRows base={base} items={PLAN} />
          <p className="gm-ours"><b>AI棒がご用意するもの</b>：研修のカリキュラム（研修案内）／申込書の写し（控えメール）</p>
        </>
      ),
    },
    {
      title: "研修",
      when: "お支払いは研修開始の7日前まで",
      who: "担当：受講者・AI棒",
      body: (
        <ul className="gm-points">
          <li>研修は<b>業務として就業時間内</b>に受けます。eラーニングも労働時間で、研修中の賃金の支払いが必要です。</li>
          <li><b>オンライン研修は、計画届に書いた時間の8割以上に出席</b>することが条件です。たとえば60分×4回（合計4時間）なら、1回休むだけで3時間（75％）になり対象外になるため、<b>実質すべての回への出席</b>が必要です。遅刻・早退も出席時間が減ります。</li>
          <li><b>eラーニングは、研修期間のうちにすべての講座を修了</b>することが条件です。研修期間とは、計画届に書く研修の開始日から終了日まで（例：2ヶ月コースなら1月26日〜3月25日）を指します。終了日を過ぎてから修了しても対象外です。</li>
          <li><b>出勤簿（タイムカード）</b>：研修の日も、ふだんどおり出勤・退勤の記録を残してください。研修を勤務時間内に受けたことの確認に使います。</li>
          <li><b>研修費の振込明細</b>：AI棒へ研修費（受講料）を振り込んだときの銀行の振込明細（ネットバンキングなら振込完了画面の印刷）を保管してください。会社が研修費を全額払ったことの証明として、支給申請で使います。<b>会社名義の口座から</b>振り込んでください。</li>
          <li>受講者の退職・休職や日程の変更が分かったら、すぐAI棒にご連絡ください（変更届が必要になることがあります）。</li>
        </ul>
      ),
    },
    {
      title: "支給申請",
      when: "研修終了の翌日から2ヶ月以内",
      who: "担当：貴社（AI棒が証明書類を発行）",
      body: (
        <>
          <p className="gm-step__desc">研修期間の途中ですべて修了した場合は、<b>修了した日の翌日から</b>申請できます。期限は研修期間の終了日の翌日から2ヶ月以内で、1日でも過ぎると受け取れません。受講者・研修期間・研修時間は計画届と同じ内容にします。</p>
          <p className="gm-sub-h">支給申請で提出する書類</p>
          <FileRows base={base} items={CLAIM} />
          <p className="gm-ours">
            <b>AI棒がご用意するもの</b>：修了証・LMSの受講記録／請求書・領収書／様式第12号 支給申請承諾書
            <br />
            このほか、受講者の雇用契約書（労働条件通知書）・出勤簿・賃金台帳の写しをご用意ください。
          </p>
        </>
      ),
    },
    {
      tone: "end",
      title: "審査・入金",
      when: "数ヶ月かかることも",
      who: "担当：労働局",
      body: (
        <ul className="gm-points">
          <li>労働局の審査のあと「支給決定通知書」が届き、届け出た口座に助成金が振り込まれます。</li>
          <li>審査中に追加資料の提出や確認の連絡が来ることがあります。すぐに対応しましょう。</li>
          <li>提出した書類は、支給決定日の翌日から<b>5年間保存</b>が必要です。</li>
        </ul>
      ),
    },
  ];

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <header className="gm-hd">
        <img src="/biz/assets/img/common/hd-logo-dark.svg" alt="バイテック法人AI研修" />
      </header>
      <main className="gm-wrap">
        <article className="gm-card gm-hero-card">
          <div className="gm-hero">
            <div>
              <p className="gm-eyebrow">ご契約企業さま専用</p>
              <h1 className="gm-title">助成金活用マニュアル</h1>
              <p className="gm-sub">
                人材開発支援助成金（事業展開等リスキリング支援コース）の進め方と、申請に必要な書類をまとめています。
              </p>
            </div>
            <img src={`${ill}/cover.jpg`} alt="" />
          </div>
          <p className="gm-conf">
            本ページは、バイテック法人AI研修をご契約いただいた企業さま専用のご案内です。URLの社外への共有はご遠慮ください。
            様式は厚生労働省の公開様式（令和8年8月3日以降に計画届を提出する場合のもの）です。最終更新：{UPDATED}
          </p>
          <div className="gm-btns">
            <a className="gm-btn gm-btn--fill" href={`${base}/all.zip`} download="人材開発支援助成金_申請書類一式（事業展開等リスキリング支援コース）.zip">
              書類一式をまとめてダウンロード（ZIP）
            </a>
            <a className="gm-btn gm-btn--line" href={pdfHref} download="助成金活用マニュアル.pdf">
              マニュアル（スライド）をダウンロード（PDF）
            </a>
          </div>
        </article>

        <div className="gm-layout">
        <aside className="gm-side">
          <nav className="gm-side__box" aria-label="目次">
            <p className="gm-side__h">目次</p>
            <ol className="gm-toc">
              <li>
                <a href="#flow"><span className="gm-toc__n">1</span>申請の流れ</a>
                <ol className="gm-toc__sub">
                  {steps.map((s, i) => (
                    <li key={s.title}><a href={`#step-${i + 1}`}><span>STEP{i + 1}</span>{s.title}</a></li>
                  ))}
                </ol>
              </li>
              <li><a href="#hand"><span className="gm-toc__n">2</span>AI棒との書類のやりとり</a></li>
              <li><a href="#faq"><span className="gm-toc__n">3</span>よくあるご質問</a></li>
              <li><a href="#slides"><span className="gm-toc__n">4</span>マニュアル（スライド）</a></li>
              <li><a href="#ref"><span className="gm-toc__n">5</span>参考資料</a></li>
            </ol>
          </nav>
          <div className="gm-side__box gm-side__dl">
            <p className="gm-side__h" style={{ marginBottom: 4 }}>ダウンロード</p>
            <a className="is-fill" href={`${base}/all.zip`} download="人材開発支援助成金_申請書類一式（事業展開等リスキリング支援コース）.zip">
              <span>書類一式<small>ZIP・18ファイル</small></span>
            </a>
            <a className="is-line" href={pdfHref} download="助成金活用マニュアル.pdf">
              <span>マニュアル<small>PDF・スライド15枚</small></span>
            </a>
            <p className="gm-side__help"><b>ご不明な点は</b>AI棒の担当営業までご連絡ください。</p>
          </div>
        </aside>

        <div className="gm-main">
        <section className="gm-card" id="flow">
          <h2 className="gm-h2">申請の流れ</h2>
          <p className="gm-h2-lead">6つのステップで進みます。各ステップで必要な書類は、その場でダウンロードできます。</p>
          <ol className="gm-steps">
            {steps.map((s, i) => (
              <li className={`gm-step${s.tone ? ` gm-step--${s.tone}` : ""}`} key={s.title} id={`step-${i + 1}`}>
                <div className="gm-step__side">
                  <div className="gm-step__ill">
                    <img src={`${ill}/step-${i + 1}.jpg`} alt="" loading="lazy" />
                  </div>
                  <span className="gm-step__no">STEP {i + 1}</span>
                </div>
                <div className="gm-step__body">
                  <div className="gm-step__head">
                    <h3 className="gm-step__title">{s.title}</h3>
                    <span className="gm-when">{s.when}</span>
                  </div>
                  <p className="gm-who">{s.who}</p>
                  {s.body}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="gm-card" id="hand">
          <h2 className="gm-h2">AI棒との書類のやりとり</h2>
          <p className="gm-h2-lead">AI棒が発行する書類を先にお渡しし、貴社の様式は提出前にAI棒が確認します。</p>
          <p className="gm-hand-legend"><span className="l-us">AI棒からお送りするもの</span><span className="l-you">貴社からお送りいただくもの</span><span className="l-self">貴社で行うこと</span></p>
          <ol className="gm-hand">
            {HANDOFFS.map((ph, i) => (
              <li key={ph.phase} className="gm-hand__ph">
                <div className="gm-hand__head">
                  <span className="gm-hand__no">{i + 1}</span>
                  <div>
                    <p className="gm-hand__t">{ph.phase}</p>
                    <p className="gm-hand__w">{ph.when}</p>
                  </div>
                </div>
                <ul className="gm-hand__items">
                  {ph.items.map((it, j) => (
                    <li key={j} className={`gm-hand__it gm-hand__it--${it.dir}`}>
                      <span className="gm-hand__dir">{DIR_LABEL[it.dir]}</span>
                      <span>{it.text}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <p className="gm-hand-note">
            <b>AI棒とのやりとりは、基本的にメール（PDF）で進められます。</b>例外は様式第12号（支給申請承諾書）です。AI棒が記入・押印して労働局に出す書類のため、郵送や窓口で提出する場合は、AI棒から<b>原本を郵送</b>します（電子申請の場合はPDFで足ります）。<br />受講者さまの署名が入る様式第8-1号・8-3号は、AI棒の記入欄を埋めたものをお送りします。署名のあとは貴社で労働局へ提出・保管いただくため、<b>AI棒へ送り返していただく必要はありません</b>。
            <br />やりとりの窓口：AI棒の担当営業（件名に「計画届の確認」など、内容と貴社名をお入れください）
          </p>
        </section>

        <section className="gm-card" id="faq">
          <h2 className="gm-h2">よくあるご質問</h2>
          <p className="gm-h2-lead">申請を進めるなかで、よくいただくご質問です。</p>
          <div className="gm-faq">
            {FAQS.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <div className="gm-faq__a"><div>{f.a}</div></div>
              </details>
            ))}
          </div>
        </section>

        <section className="gm-card" id="slides">
          <h2 className="gm-h2">助成金活用マニュアル（スライド）</h2>
          <p className="gm-h2-lead">要件のチェックリスト、計画届・支給申請の注意点、書式ごとの記入ポイント、入金までの流れをまとめています。</p>
          <DeckViewer src={`/ebooks/${DECK}/index.html`} labels={SLIDE_LABELS} />
          <div className="gm-btns">
            <a className="gm-btn gm-btn--line" href={pdfHref} download="助成金活用マニュアル.pdf">
              スライドをダウンロード（PDF）
            </a>
          </div>
        </section>

        <section className="gm-card" id="ref">
          <h2 className="gm-h2">参考資料</h2>
          <p className="gm-h2-lead">厚生労働省の資料と、書類一覧のまとめです。</p>
          <FileRows base={base} items={REFERENCE} />
          <p className="gm-note">
            ・電子申請（雇用関係助成金ポータル）もご利用いただけます。電子申請にはGビズIDプライムが必要です。
            <br />
            お問い合わせ：株式会社AI棒（バイテック法人AI研修）　TEL 03-6821-9089　customer-success@bytech.jp
          </p>
        </section>
        </div>
        </div>
      </main>
      <script dangerouslySetInnerHTML={{ __html: TOC_JS }} />
      <footer className="gm-ft">© 2025 株式会社AI棒</footer>
    </>
  );
}
