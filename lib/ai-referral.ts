// ChatGPT・Perplexity 等の AI 経由の訪問を見分けるスクリプト（LLMO の効果測定用）。
//
// 到着時に document.referrer のホスト名と utm_source から AI の種類を判定し、
//   - sessionStorage に保持（サイト内を回遊しても同じセッションでは AI 経由のまま）
//   - 初回着地で dataLayer に {event:'ai_referral', ai_source, ai_landing} を push
//   - 以降の全ページで dataLayer に {ai_source} を push（GTM のデータレイヤー変数 ai_source が
//     同じページの予約・フォーム送信等のCVイベントにも乗る）
//   - window.btAiSource に入れる。AI から着地したそのページでは window.btAiArrival にも入れる
//     （biz の流入元メモ＝資料DL・トライアル申込の Discord 通知の「流入元」に使う）
// ai_source: chatgpt / perplexity / gemini / copilot / claude / deepseek / grok / other
//
// 静的HTML（lib/static-html-response.ts）・Next のページ（app/layout.tsx）・biz トップ
// （app/biz/route.ts は BIZ_SOURCE_SCRIPT 経由）の全てに入れる。二重実行しても1回分しか動かない。
// ※テンプレートリテラル内なので正規表現の \. は \\. と書く。
export const AI_REFERRAL_SCRIPT = `(function(w){
  if(w.__btAiRef)return;w.__btAiRef=1;
  var KEY='bt_ai_src',AI=null,first=false;
  try{AI=sessionStorage.getItem(KEY)}catch(e){}
  if(!AI){
    var h='',q='';
    try{h=document.referrer?new URL(document.referrer).hostname.toLowerCase():''}catch(e){}
    try{q=(new URLSearchParams(location.search).get('utm_source')||'').toLowerCase()}catch(e){}
    var ends=function(s){return h===s||h.slice(-s.length-1)==='.'+s};
    AI=(ends('chatgpt.com')||ends('openai.com')||/^(chatgpt(\\.com)?|openai)$/.test(q))?'chatgpt'
      :(ends('perplexity.ai')||/^perplexity(\\.ai)?$/.test(q))?'perplexity'
      :(h==='gemini.google.com'||h==='bard.google.com'||/^gemini(\\.google\\.com)?$/.test(q))?'gemini'
      :(h==='copilot.microsoft.com'||h==='copilot.cloud.microsoft'||/^copilot(\\.microsoft\\.com)?$/.test(q))?'copilot'
      :(ends('claude.ai')||/^claude(\\.ai)?$/.test(q))?'claude'
      :(ends('deepseek.com')||/^deepseek$/.test(q))?'deepseek'
      :(ends('grok.com')||/^grok$/.test(q))?'grok'
      :(ends('genspark.ai')||ends('felo.ai')||ends('you.com')||ends('phind.com')||ends('kagi.com'))?'other'
      :null;
    if(AI){first=true;try{sessionStorage.setItem(KEY,AI)}catch(e){}}
  }
  w.btAiSource=AI;w.btAiArrival=first?AI:null;
  if(AI){
    var dl=w.dataLayer=w.dataLayer||[];
    dl.push({ai_source:AI});
    if(first)dl.push({event:'ai_referral',ai_source:AI,ai_landing:location.pathname});
  }
})(window);`;
