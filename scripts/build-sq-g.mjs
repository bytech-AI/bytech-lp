// sq-g.bytech.jp（決済サービス審査用の GEEK LP）を作る。
// GEEK のメインLP（public/geek-static/index.html）をコピーし、料金セクションを 2ヶ月プランだけにする。
// メインLPを更新したら `node scripts/build-sq-g.mjs` で作り直す。
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const SRC = 'public/geek-static/index.html'
const OUT_DIR = 'public/sq-g'
let html = readFileSync(SRC, 'utf8')

function replaceOnce(re, to, label) {
  const m = html.match(re)
  if (!m) throw new Error(`見つからない: ${label}`)
  html = html.replace(re, to)
}

// 検索に出さない（geek.bytech.jp と重複させない）
replaceOnce(/<link rel="canonical"[^>]*>/, '', 'canonical')
replaceOnce(/<meta name="robots" content="[^"]*"/, '<meta name="robots" content="noindex, nofollow"', 'robots')

// 構造化データ（4・6ヶ月プランの価格を含む）は外す
html = html.replace(/<script type="application\/ld\+json"[\s\S]*?<\/script>/g, '')

// 料金セクション: SP用タブ・4ヶ月・6ヶ月のカード・※2 を外し、2ヶ月だけを中央に1枚で出す
replaceOnce(/<div class="g2p-tabs"[\s\S]*?<\/div>\s*(?=<div class="g2p-grid">)/, '', '料金タブ')
replaceOnce(/<article class="g2p-card g2p-card-rec is-active" data-plan="1">[\s\S]*?<\/article>\s*<article class="g2p-card" data-plan="2">[\s\S]*?<\/article>\s*/, '', '4・6ヶ月カード')
replaceOnce('<article class="g2p-card" data-plan="0">', '<article class="g2p-card g2p-card-rec is-active" data-plan="0">', '2ヶ月カード')
replaceOnce(/<br>※2[^<]*<\/p>/, '</p>', '※2')
// キャンペーン表示（通常価格の取り消し線・50,000円OFF）を外し、178,000円を定価として出す
replaceOnce('<p class="g2p-label">料金（一括）<sup>※1</sup></p>', '<p class="g2p-label">料金（一括・税込）<sup>※1</sup></p>', '税込')
replaceOnce(/<p class="g2p-was">[\s\S]*?<\/p><p class="g2p-off">[\s\S]*?<\/p>(?=<p class="g2p-amount g2p-now">178,000)/, '', 'キャンペーン表示')
replaceOnce('</style>\n            <div class="g2p-grid">', '.g2p-grid{grid-template-columns:1fr;max-width:460px;margin-left:auto;margin-right:auto}\n            .g2p-card{display:block}\n            @media (min-width:1100px){\n              .g2p-grid{max-width:1080px}\n              .g2p-card{display:grid;grid-template-columns:1fr 1.15fr 1.1fr;grid-template-rows:1fr auto auto 1fr;column-gap:0;padding:44px 0}\n              .g2p-card>*{padding:0 40px}\n              .g2p-card .g2p-divider{display:none}\n              .g2p-card .g2p-title{grid-column:1;grid-row:2;margin:0}\n              .g2p-card .g2p-section:has(.is-target){grid-column:1;grid-row:3;margin-top:18px}\n              .g2p-card .g2p-section:has(.g2p-now){grid-column:2;grid-row:2;margin:0}\n              .g2p-card .g2p-discount{grid-column:2;grid-row:3;align-self:start;margin:18px 40px 0;padding-left:20px;padding-right:20px;white-space:nowrap}\n              .g2p-card .g2p-features{grid-column:3;grid-row:1/5;align-self:center;border-left:1.5px dashed #cfd7df;margin:0}\n              .g2p-card::before{content:"";grid-column:2;grid-row:1/5;border-left:1.5px dashed #cfd7df}\n            }\n            </style>\n            <div class="g2p-grid">', '料金CSS')

// 期間の表記を 2ヶ月に合わせる
html = html.replaceAll('履修期間 2〜6ヶ月', '履修期間 2ヶ月')
html = html.replaceAll('履修期間：2〜6ヶ月／月額・定額制', '履修期間：2ヶ月')

// よくある質問の料金プランの回答
replaceOnce(
  /目的や学習スタイルに応じて複数のプランをご用意しています。[^<]*/,
  '2ヶ月プランのみです。料金は一括178,000円（税込）で、分割払いもご利用いただけます。\n',
  'FAQ',
)

// このホストにないページへのリンクは geek.bytech.jp へ（規約類は sq-g でも配信する）
for (const p of ['/engineer-course', '/skills', '/record', '/news']) {
  html = html.replace(new RegExp(`href="${p}(?=["/])`, 'g'), `href="https://geek.bytech.jp${p}`)
}

mkdirSync(OUT_DIR, { recursive: true })
writeFileSync(`${OUT_DIR}/index.html`, html)
console.log(`wrote ${OUT_DIR}/index.html (${html.length} bytes)`)
