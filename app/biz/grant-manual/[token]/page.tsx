import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BizHeader, BizFooter } from "../../_chrome/BizChrome";

// 助成金活用マニュアル（ご契約企業さま専用）。
// ・URL を知っている人だけが開く前提（推測されにくい token をパスに使う）。サイト内リンク・sitemap 掲載なし、全ページ noindex
// ・ファイルは public/biz/assets/grant-manual/<token>/ に置く（biz ホストでは /assets/grant-manual/<token>/... で配信）
// ・中身は厚労省の公開様式（令和8年8月3日版）と、AI棒の案内・研修案内（コースごと）
// 新しいコースのマニュアルを足すときは MANUALS に1件追加し、token を新しく発行してファイルを置く。

type FileItem = { file: string; name: string; who?: string; note?: string };
type Manual = {
  token: string;
  course: string;
  updated: string;
  files: { plan: FileItem[]; claim: FileItem[]; reference: FileItem[] };
};

const PLAN: FileItem[] = [
  { file: "form1-1.xlsx", name: "様式第1-1号 職業訓練実施計画届", who: "貴社", note: "実施方法は「同時双方向型の通信訓練」と「eラーニング」の両方" },
  { file: "form1-1-example.pdf", name: "様式第1-1号 記載例（厚生労働省）", who: "参考" },
  { file: "form1-3.xlsx", name: "様式第1-3号 事業展開等実施計画", who: "貴社", note: "「DX化」を選び、研修でどの業務をどう効率化するかを具体的に記入" },
  { file: "form3-1.xlsx", name: "様式第3-1号 対象労働者一覧", who: "貴社" },
  { file: "form11.xlsx", name: "様式第11号 事前確認書", who: "貴社", note: "代表者さまのお名前を記入" },
];
const CLAIM: FileItem[] = [
  { file: "common1.docx", name: "支給要件確認申立書（共通要領 様式第1号）", who: "貴社" },
  { file: "common1-annex.xls", name: "支払方法・受取人住所届（共通要領 様式第1号 別添）", who: "貴社", note: "初回のみ" },
  { file: "form4-2.xlsx", name: "様式第4-2号 支給申請書", who: "貴社" },
  { file: "form6-2.xlsx", name: "様式第6-2号 経費助成の内訳", who: "貴社" },
  { file: "form8-1.xlsx", name: "様式第8-1号 OFF-JT実施状況報告書", who: "貴社・受講者・AI棒", note: "オンライン個別研修の実施状況。受講者さまは自筆で署名" },
  { file: "form8-3.xlsx", name: "様式第8-3号 eラーニング訓練実施結果報告書", who: "受講者・貴社" },
  { file: "form13.xlsx", name: "様式第13号 事業所確認票", who: "貴社", note: "中小企業に該当する場合" },
  { file: "form28.docx", name: "様式第28号 受講料等の価格設定に関する疎明書", who: "貴社", note: "署名のみ" },
];

const MANUALS: Manual[] = [
  {
    token: "3vw04wcpg55d",
    course: "AI業務効率化研修｜営業事務・受発注業務コース（Google Gemini版）",
    updated: "2026年12月6日",
    files: {
      plan: PLAN,
      claim: CLAIM,
      reference: [
        { file: "00-guide.pdf", name: "申請書類のご案内（はじめにお読みください）" },
        { file: "course-bo4-gemini.pdf", name: "研修案内（カリキュラム）", note: "計画届に添付する研修のカリキュラムとしてお使いください" },
        { file: "mhlw-pamphlet.pdf", name: "厚生労働省 事業展開等リスキリング支援コースのご案内（令和8年8月3日版）" },
        { file: "mhlw-guideline.pdf", name: "厚生労働省 支給要領（令和8年8月3日版）" },
        { file: "mhlw-revision.pdf", name: "厚生労働省 改正リーフレット（令和8年8月3日からの変更点）" },
      ],
    },
  },
];

const getManual = (token: string) => MANUALS.find((m) => m.token === token);

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return MANUALS.map((m) => ({ token: m.token }));
}

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const m = getManual(token);
  return {
    title: "助成金活用マニュアル｜バイテック法人AI研修",
    alternates: m ? { canonical: `/grant-manual/${m.token}` } : undefined,
    robots: { index: false, follow: false, nocache: true },
  };
}

const CSS = `
  .top-header-wrap { position: absolute !important; }
  body { background: #f4f6f8; color: #2a2f3a; margin: 0; }
  .gm-wrap { max-width: 1040px; margin: 0 auto; padding: 120px 32px 90px; }
  .gm-card { background: #fff; border-radius: 14px; padding: 56px 64px 64px; }
  .gm-eyebrow { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 800; color: #2c5c9c; letter-spacing: .08em; margin: 0 0 12px; }
  .gm-eyebrow::before { content: ""; width: 22px; height: 3px; background: #2c5c9c; }
  .gm-title { font-size: 32px; font-weight: 800; line-height: 1.45; color: #1a2330; margin: 0 0 12px; }
  .gm-sub { font-size: 14px; color: #5a6578; margin: 0; line-height: 1.8; }
  .gm-conf { margin: 22px 0 0; padding: 12px 16px; border: 1px solid #e3e8ef; background: #f9fafc; font-size: 12.5px; line-height: 1.8; color: #5a6578; }
  .gm-all { display: flex; justify-content: center; margin: 32px 0 0; }
  .gm-all a { display: inline-flex; align-items: center; gap: 12px; background: #2c5c9c; color: #fff; border-radius: 9999px; padding: 16px 36px; font-size: 16px; font-weight: 800; text-decoration: none; }
  .gm-all a:hover { opacity: .92; }
  .gm-h2 { font-size: 19px; font-weight: 800; color: #1a2330; margin: 48px 0 14px; padding-left: 12px; border-left: 4px solid #2c5c9c; }
  .gm-flow { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
  .gm-flow div { background: #f3f6fb; border-radius: 8px; padding: 12px 10px; font-size: 12.5px; line-height: 1.6; text-align: center; color: #3a4556; }
  .gm-flow b { display: block; color: #2c5c9c; font-size: 13.5px; margin-bottom: 4px; }
  .gm-warn { margin-top: 12px; border: 1.5px solid #c0392b; border-radius: 8px; padding: 12px 16px; font-size: 13.5px; line-height: 1.8; }
  .gm-warn b { color: #c0392b; }
  .gm-list { list-style: none; padding: 0; margin: 0; font-size: 14px; line-height: 1.9; }
  .gm-list li { padding-left: 18px; position: relative; }
  .gm-list li::before { content: "・"; position: absolute; left: 0; }
  .gm-files { border-top: 1px solid #e6eaf0; }
  .gm-file { display: grid; grid-template-columns: 1fr 150px 130px; gap: 12px; align-items: center; padding: 14px 4px; border-bottom: 1px solid #e6eaf0; }
  .gm-file__name { font-size: 14.5px; font-weight: 700; color: #1a2330; }
  .gm-file__note { display: block; font-size: 12.5px; font-weight: 500; color: #6a7484; margin-top: 2px; }
  .gm-file__who { font-size: 12.5px; font-weight: 700; color: #3a4556; }
  .gm-file a { justify-self: end; display: inline-flex; align-items: center; gap: 6px; border: 1px solid #d7dde6; border-radius: 9999px; padding: 8px 16px; font-size: 13px; font-weight: 800; color: #2c5c9c; text-decoration: none; white-space: nowrap; }
  .gm-file a:hover { border-color: #2c5c9c; }
  .gm-file__ext { font-size: 11px; color: #8a93a3; font-weight: 700; }
  .gm-ours { margin-top: 10px; background: #f3f6fb; border-radius: 8px; padding: 14px 18px; font-size: 13.5px; line-height: 1.9; }
  .gm-foot { margin-top: 48px; padding-top: 24px; border-top: 1px solid #e6eaf0; font-size: 12.5px; line-height: 1.9; color: #5a6578; }
  @media (max-width: 800px) {
    .gm-wrap { padding: 88px 14px 60px; }
    .gm-card { padding: 32px 18px 40px; border-radius: 10px; }
    .gm-title { font-size: 24px; }
    .gm-flow { grid-template-columns: 1fr; }
    .gm-file { grid-template-columns: 1fr auto; }
    .gm-file__who { grid-column: 1; }
    .gm-file a { grid-row: 1 / span 2; grid-column: 2; }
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

export default async function GrantManualPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const m = getManual(token);
  if (!m) notFound();
  const base = `/assets/grant-manual/${m.token}`;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <BizHeader />
      <main className="gm-wrap">
        <article className="gm-card">
          <p className="gm-eyebrow">ご契約企業さま専用</p>
          <h1 className="gm-title">助成金活用マニュアル</h1>
          <p className="gm-sub">
            人材開発支援助成金（事業展開等リスキリング支援コース）の申請に必要な書類と進め方をまとめています。
            <br />
            対象の研修：{m.course}
          </p>
          <p className="gm-conf">
            本ページは、バイテック法人AI研修をご契約いただいた企業さま専用のご案内です。URLの社外への共有はご遠慮ください。
            様式は厚生労働省の公開様式（令和8年8月3日以降に計画届を提出する場合のもの）です。最終更新：{m.updated}
          </p>
          <div className="gm-all">
            <a href={`${base}/all.zip`} download="人材開発支援助成金_申請書類一式（事業展開等リスキリング支援コース）.zip">
              書類一式をまとめてダウンロード（ZIP）
            </a>
          </div>

          <h2 className="gm-h2">申請の流れ</h2>
          <div className="gm-flow">
            <div><b>① 社内の準備</b>職業能力開発推進者の選任・事業内職業能力開発計画の作成</div>
            <div><b>② お申し込み</b>申込控えを計画届に添付</div>
            <div><b>③ 計画届の提出</b>研修開始の1ヶ月前まで</div>
            <div><b>④ 研修（2ヶ月）</b>お支払いは研修開始の7日前まで</div>
            <div><b>⑤ 支給申請</b>研修終了の翌日から2ヶ月以内</div>
          </div>
          <p className="gm-warn">
            <b>計画届を提出する前に研修を始めると、助成の対象外</b>になります。研修開始日は、計画届の提出から1ヶ月以上あとに設定してください。（お申し込み・ご契約は計画届の前で問題ありません）
          </p>

          <h2 className="gm-h2">① 計画届より前に、社内で準備するもの（提出は不要）</h2>
          <ul className="gm-list">
            <li><b>職業能力開発推進者の選任</b>：人事・総務などの部課長等を1名選びます</li>
            <li>
              <b>事業内職業能力開発計画の作成と社員への周知</b>：
              <a href="https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/jinzaikaihatsu/jigyounaikaihatukeikaku.html" target="_blank" rel="noopener">厚生労働省のひな形・作成例</a>
              をご利用ください
            </li>
          </ul>

          <h2 className="gm-h2">③ 計画届で提出する書類</h2>
          <FileRows base={base} items={m.files.plan} />
          <div className="gm-ours">
            <b>AI棒がご用意するもの</b>：研修のカリキュラム（下の「研修案内」）／申込書の写し（お申し込み後に届く控えメールを印刷してご利用ください）
          </div>

          <h2 className="gm-h2">⑤ 支給申請で提出する書類</h2>
          <FileRows base={base} items={m.files.claim} />
          <div className="gm-ours">
            <b>AI棒がご用意するもの</b>：修了証・LMSの受講記録（研修修了後）／請求書・領収書／様式第12号 支給申請承諾書（AI棒が記入してお渡しします）
            <br />
            ※ 雇用契約書または労働条件通知書の写し（受講者さまのもの）もあわせてご提出ください。
          </div>

          <h2 className="gm-h2">参考資料</h2>
          <FileRows base={base} items={m.files.reference} />

          <p className="gm-foot">
            ・電子申請（雇用関係助成金ポータル）もご利用いただけます。電子申請にはGビズIDプライムが必要です。
            <br />
            ・助成の可否・金額は労働局の審査により決まります。書類の書き方はAI棒がご案内します。
            <br />
            お問い合わせ：株式会社AI棒（バイテック法人AI研修）　TEL 03-6821-9089　support@bytech.jp
          </p>
        </article>
      </main>
      <BizFooter />
    </>
  );
}
