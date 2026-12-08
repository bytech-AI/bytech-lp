// 資料ダウンロードLPの共通コンポーネント。/doc-a（3点セット）・/doc-b〜d（個別資料）で共有する。
// フォームは formrun SDK の自前フォーム（class/action/method は formrun 指定のため変更不可）。
// 資料名の隠しフィールドだけページごとに変え、Discord通知でどの資料のDLかを識別する。

type Cover = { src: string; alt: string };

export type DocDownloadPageProps = {
  /** h1 見出し */
  title: string;
  /** 表紙画像（1枚なら中央に大きく、複数なら横並びで中央を少し大きく表示） */
  covers: Cover[];
  /** 表紙下の説明文 */
  desc: string;
  /** 「この資料で分かること」の箇条書き */
  items: string[];
  /** formrun へ送る資料名（隠しフィールド value） */
  docName: string;
  /** 中身チラ見せカルーセル（省略時はカルーセル自体を出さない） */
  carousel?: Cover[];
  /** 表紙エリアをスライド3枚の重ね置きにする（配列順=奥→手前。指定時は covers の代わりに表示） */
  stack?: Cover[];
};

export default function DocDownloadPage({ title, covers, desc, items, docName, carousel, stack }: DocDownloadPageProps) {
  return (
    <>
      {carousel && <link rel="stylesheet" href="/biz/assets/slick/slick.css" />}
      {carousel && <link rel="stylesheet" href="/biz/assets/slick/slick-theme.css" />}
      <style dangerouslySetInnerHTML={{ __html: `
        body {
          font-family: var(--font-noto-jp), sans-serif;
          color: #333;
          background: #f5f7fa url(/biz/assets/img/common/dots.png) repeat;
          margin: 0;
          padding: 0;
        }
        .doc-header-wrap {
          display: flex;
          align-items: center;
          justify-content: space-between;
          max-width: 1100px;
          margin: 0 auto;
          padding: 16px 40px;
        }
        .doc-header__logo img {
          height: 28px;
          filter: brightness(0) saturate(100%) invert(15%) sepia(30%) saturate(1500%) hue-rotate(190deg) brightness(90%);
        }
        .doc-header__nav {
          display: flex;
          gap: 4px;
          align-items: center;
          background: rgba(255, 255, 255, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.7);
          border-radius: 50px;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
          padding: 4px;
        }
        .doc-header__nav a {
          color: #333;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          padding: 12px 20px;
          border-radius: 40px;
          border: 1px solid transparent;
          transition: all 0.3s ease;
          white-space: nowrap;
        }
        .doc-header__nav a.btn-outline:hover {
          background: #f0f2f5;
          border-color: #fff;
          box-shadow: 4px 4px 8px rgba(0,0,0,0.06), -2px -2px 6px rgba(255,255,255,0.8);
        }
        .doc-header__nav a.btn-fill {
          background: linear-gradient(135deg, #1a6fb5, #2a9fd6);
          color: #fff;
          border: none;
          box-shadow: 0 2px 8px rgba(26, 111, 181, 0.3);
        }
        .doc-header__nav a.btn-fill:hover {
          opacity: 0.9;
          box-shadow: 0 4px 12px rgba(26, 111, 181, 0.4);
        }
        .doc-main {
          max-width: 1100px;
          margin: 60px auto;
          padding: 0 20px;
          display: flex;
          gap: 40px;
          align-items: flex-start;
        }
        @media (max-width: 768px) {
          .doc-main {
            flex-direction: column;
            /* align-items:flex-start のままだと子の幅がcontent基準になり、
               slickのslick-track幅に引っ張られてレイアウトが暴走する。
               stretchで子をコンテナ幅に固定して連鎖を断つ。 */
            align-items: stretch;
            margin: 30px auto;
          }
          /* ヘッダー：SPで余白とナビを縮小。トップページ導線はロゴと重複するため非表示。 */
          .doc-header-wrap {
            padding: 12px 16px;
          }
          .doc-header__nav {
            padding: 3px;
          }
          .doc-header__nav a {
            padding: 9px 14px;
            font-size: 12px;
          }
          .doc-header__nav a.btn-outline {
            display: none;
          }
        }
        .doc-content {
          flex: 1;
          min-width: 0;
          overflow: hidden;
        }
        .doc-content__eyebrow {
          color: #2a5a9b;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.08em;
          margin-bottom: 8px;
        }
        .doc-content__title {
          font-size: 28px;
          font-weight: 800;
          margin-bottom: 24px;
          line-height: 1.4;
        }
        /* 表紙エリア：角丸焼き込みの透過webpなので、影はbox-shadowではなく
           アルファ形状に追従するdrop-shadowで付ける（box-shadowだと四角い影が出る） */
        .doc-content__set {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          background: #fff;
          border-radius: 8px;
          padding: 28px 20px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
          margin-bottom: 24px;
        }
        .doc-content__set img {
          width: 29%;
          height: auto;
          filter: drop-shadow(0 8px 16px rgba(20, 40, 80, .26));
        }
        .doc-content__set img:nth-child(2) {
          width: 32%;
          transform: translateY(-6px);
          filter: drop-shadow(0 11px 20px rgba(20, 40, 80, .32));
        }
        /* 単冊ページは1枚を大きく見せる */
        .doc-content__set img:only-child {
          width: 46%;
          transform: none;
        }
        /* スライド3枚の重ね置き（stack指定時）。奥2枚を左右に傾け、手前=表紙スライドを中央に */
        .doc-content__stack {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 11;
          background: #fff;
          border-radius: 8px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
          margin-bottom: 24px;
          overflow: hidden;
        }
        .doc-content__stack img {
          position: absolute;
          width: 62%;
          height: auto;
          border-radius: 6px;
          border: 1px solid #e6ebf2;
          box-shadow: 0 14px 30px rgba(20, 40, 80, .28);
        }
        .doc-content__stack img:nth-child(1) { left: 5%; top: 9%; transform: rotate(-6deg); }
        .doc-content__stack img:nth-child(2) { right: 5%; top: 12%; transform: rotate(5deg); }
        .doc-content__stack img:nth-child(3) {
          left: 50%;
          bottom: 8%;
          transform: translateX(-50%);
          width: 66%;
          box-shadow: 0 18px 38px rgba(20, 40, 80, .34);
        }
        .doc-content__desc {
          font-size: 15px;
          line-height: 1.8;
          margin-bottom: 30px;
        }
        .doc-content__subtitle {
          font-size: 22px;
          font-weight: 800;
          color: #0a7ac2;
          margin-bottom: 20px;
          padding-bottom: 12px;
          border-bottom: 3px dashed #0a7ac2;
        }
        .doc-content__list-wrap {
          background: #fff;
          border-radius: 8px;
          padding: 30px 30px 30px 40px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
          margin-bottom: 30px;
        }
        .doc-content__list {
          list-style: none;
          padding: 0;
          margin: 0;
          counter-reset: item;
        }
        .doc-content__list li {
          font-size: 16px;
          font-weight: 600;
          line-height: 2.2;
          counter-increment: item;
        }
        .doc-content__list li::before {
          content: counter(item) ". ";
          font-weight: 700;
        }
        .doc-content__carousel {
          margin-bottom: 30px;
        }
        .doc-content__carousel img {
          width: 100%;
          height: auto;
          display: block;
          border-radius: 8px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.08);
        }
        /* slick初期化前は最初の1枚だけ表示（巨大画像/8枚スタックのチラつき防止） */
        .doc-carousel:not(.slick-initialized) > div:not(:first-child) {
          display: none;
        }
        .doc-content__carousel .slick-dots {
          bottom: -30px;
        }
        .doc-content__carousel .slick-dots li button:before {
          font-size: 10px;
          color: #1a2e50;
        }
        .doc-content__carousel .slick-prev,
        .doc-content__carousel .slick-next {
          z-index: 2;
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #fff;
          border-radius: 50%;
          box-shadow: 0 4px 14px rgba(26, 46, 80, 0.18);
          transition: box-shadow .2s ease, transform .2s ease;
        }
        .doc-content__carousel .slick-prev { left: 12px; }
        .doc-content__carousel .slick-next { right: 12px; }
        .doc-content__carousel .slick-prev:hover,
        .doc-content__carousel .slick-next:hover {
          background: #fff;
          box-shadow: 0 6px 18px rgba(26, 46, 80, 0.28);
          /* transform:scale は slick の translateY(-50%) 中央寄せを上書きして
             矢印が下にズレ落ちるため指定しない（hoverは box-shadow のみ変化）。 */
        }
        /* slick標準フォントの矢印グリフ(ネイビー円＋切り抜き)をやめ、borderで描く端正なネイビー矢印に */
        .doc-content__carousel .slick-prev:before,
        .doc-content__carousel .slick-next:before {
          content: "";
          display: block;
          width: 11px;
          height: 11px;
          border-top: 2.5px solid #1a2e50;
          border-right: 2.5px solid #1a2e50;
          border-radius: 1.5px;
          opacity: 1;
        }
        .doc-content__carousel .slick-prev:before { transform: translateX(2px) rotate(-135deg); }
        .doc-content__carousel .slick-next:before { transform: translateX(-2px) rotate(45deg); }
        .doc-form {
          width: 100%;
          max-width: 420px;
          box-sizing: border-box;
          flex-shrink: 0;
          background: #fff;
          border-radius: 12px;
          box-shadow: 0 4px 24px rgba(0,0,0,0.1);
          padding: 14px 24px 22px;
          position: sticky;
          top: 30px;
        }
        @media (max-width: 768px) {
          .doc-form {
            max-width: 100%;
            position: static;
          }
        }
        .doc-form__title {
          font-size: 20px;
          font-weight: 800;
          text-align: center;
          margin: 0 0 10px;
        }
        /* formrun SDK 自前フォーム（stock-sun風シンプル・コンパクト） */
        .df-field { margin-bottom: 11px; }
        .df-label { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; font-size: 13px; font-weight: 700; color: #222; margin-bottom: 5px; line-height: 1.4; }
        .df-req { background: #e53935; color: #fff; font-size: 10px; font-weight: 700; padding: 1px 7px; border-radius: 0; letter-spacing: .04em; }
        .df-input, .df-select { width: 100%; padding: 9px 12px; border: 1px solid #d0d5dd; border-radius: 0; font-size: 14px; color: #222; background: #fff; box-sizing: border-box; transition: border-color .2s ease, box-shadow .2s ease; }
        .df-input::placeholder { color: #aab; }
        .df-input:focus, .df-select:focus { outline: none; border-color: #1a6fb5; box-shadow: 0 0 0 3px rgba(26,111,181,0.12); }
        .df-select { appearance: none; -webkit-appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath fill='%23888' d='M6 8L0 0h12z'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 12px center; padding-right: 32px; }
        .df-hint { font-size: 11px; color: #888; margin: -2px 0 6px; }
        .df-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
        .df-opt { display: flex; align-items: center; gap: 8px; border: 1px solid #d0d5dd; border-radius: 0; padding: 8px 10px; font-size: 13px; cursor: pointer; transition: border-color .2s ease, background .2s ease; }
        .df-opt:hover { border-color: #1a6fb5; background: #f5f9fd; }
        .df-opt input { width: 16px; height: 16px; accent-color: #1a6fb5; flex-shrink: 0; }
        .df-error { color: #e53935; font-size: 11px; margin-top: 5px; }
        .df-submit { position: relative; overflow: hidden; width: 82%; max-width: 300px; display: flex; align-items: center; justify-content: space-between; gap: 10px; background: linear-gradient(107deg, #D4215F 0%, #D4215F 73%, #b31c50 73%, #b31c50 100%); color: #fff; font-size: 14px; font-weight: 700; padding: 11px 18px; border: none; border-radius: 0; cursor: pointer; margin: 16px auto 0; }
        .df-submit::before { content: ""; position: absolute; inset: 0; background: #b31c50; transform: scaleX(0); transform-origin: left center; transition: transform .35s ease; z-index: 0; }
        .df-submit:hover::before { transform: scaleX(1); }
        .df-submit__label { position: relative; z-index: 1; line-height: 1; }
        .df-submit__icon { position: relative; z-index: 1; width: 24px; height: 24px; border: 1.5px solid #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .df-submit__icon::before { content: ""; display: block; width: 6px; height: 6px; border-top: 1.5px solid #fff; border-right: 1.5px solid #fff; transform: translateX(-1px) rotate(45deg); }
        .df-consent { font-size: 13px; color: #555; line-height: 1.8; margin: 14px 0 0; }
        .df-consent a { color: #2a5a9b; text-decoration: underline; }
        .df-consent a:hover { opacity: .8; }
        /* ガイド点滅：現在入力すべき項目(.df-active)だけ赤↔グレーでウィンカー点滅。グレー枠は常時ベースにあり残る。入力中(focus)は停止。 */
        .df-field.df-active .df-input,
        .df-field.df-active .df-select,
        .df-field.df-active .df-opt { border-width: 2px; animation: df-blink 1.2s step-end infinite; }
        .df-field.df-active .df-input:focus,
        .df-field.df-active .df-select:focus { animation: none; }
        @keyframes df-blink { 0% { border-color: #e53935; } 50% { border-color: #d0d5dd; } }
        @media (prefers-reduced-motion: reduce) { .df-field.df-active .df-input, .df-field.df-active .df-select, .df-field.df-active .df-opt { animation: none; } }
        .doc-footer {
          background: #1a2e50;
          color: #fff;
          text-align: center;
          padding: 30px 20px;
          font-size: 13px;
        }
        .doc-footer a {
          color: #fff;
          text-decoration: none;
        }
        .doc-footer__logo {
          margin-bottom: 16px;
        }
        .doc-footer__logo img {
          height: 24px;
        }
      ` }} />

      <div className="doc-header-wrap">
        <div className="doc-header__logo">
          <a href="/">
            <img src="/biz/assets/img/wp/グループ-16110.svg" alt="バイテック法人AI研修" />
          </a>
        </div>
        <nav className="doc-header__nav">
          <a href="/" className="btn-outline">トップページ</a>
          <a href="/counseling" className="btn-fill">無料個別相談を予約する</a>
        </nav>
      </div>

      <main className="doc-main">
        <div className="doc-content">
          <p className="doc-content__eyebrow">Download _</p>
          <h1 className="doc-content__title">{title}</h1>
          {stack ? (
            <div className="doc-content__stack">
              {stack.map((c) => (
                <img src={c.src} alt={c.alt} loading="eager" key={c.src} />
              ))}
            </div>
          ) : (
            <div className="doc-content__set">
              {covers.map((c) => (
                <img src={c.src} alt={c.alt} loading="eager" key={c.src} />
              ))}
            </div>
          )}
          <p className="doc-content__desc">{desc}</p>
          <h2 className="doc-content__subtitle">この資料で分かること</h2>
          <div className="doc-content__list-wrap">
            <ol className="doc-content__list">
              {items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ol>
          </div>
          {carousel && (
            <div className="doc-content__carousel">
              <div className="doc-carousel">
                {carousel.map((c) => (
                  <div key={c.src}><img src={c.src} alt={c.alt} /></div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="doc-form">
          <p className="doc-form__title">資料ダウンロードフォーム</p>
          {/* formrun SDK 自前フォーム。class/action/method は formrun 指定のため変更不可。設問は @document-1 に準拠。
              React管理外(dangerouslySetInnerHTML)にして SDK とハイドレーションの競合(点滅)を回避（counselingと同方式）。 */}
          <div dangerouslySetInnerHTML={{ __html: `
          <form class="formrun df-form" action="https://form.biz-mu.com/r/biz-doc" data-formrun-redirect="/thanks-2" method="post">
            <!-- どの資料のDLかをDiscord通知で識別するための隠しフィールド。ページごとに value を変える。
                 ※ formrun 管理画面で「資料名」フィールドを登録しておくこと（未登録だと通知に載らない）。 -->
            <input type="hidden" name="資料名" value="${docName}">
            <div class="df-field">
              <label class="df-label">お名前<span class="df-req">必須</span></label>
              <input class="df-input" type="text" name="お名前" placeholder="山田 太郎" data-formrun-required>
              <div class="df-error" data-formrun-show-if-error="お名前">お名前を入力してください</div>
            </div>
            <div class="df-field">
              <label class="df-label">企業名<span class="df-req">必須</span></label>
              <input class="df-input" type="text" name="企業名" placeholder="会社名" data-formrun-required>
              <div class="df-error" data-formrun-show-if-error="企業名">企業名を入力してください</div>
            </div>
            <div class="df-field">
              <label class="df-label">役職<span class="df-req">必須</span></label>
              <select class="df-select" name="役職" data-formrun-required>
                <option value="" disabled selected>選択してください</option>
                <option>経営者・役員</option>
                <option>部長・課長／マネージャー</option>
                <option>一般社員／スタッフ</option>
                <option>契約・嘱託・派遣</option>
              </select>
              <div class="df-error" data-formrun-show-if-error="役職">役職を選択してください</div>
            </div>
            <div class="df-field">
              <label class="df-label">3ヶ月以内の研修導入を予定していますか？<span class="df-req">必須</span></label>
              <div class="df-opts">
                <label class="df-opt"><input type="radio" name="研修導入予定" value="はい" data-formrun-required> はい</label>
                <label class="df-opt"><input type="radio" name="研修導入予定" value="いいえ"> いいえ</label>
              </div>
              <div class="df-error" data-formrun-show-if-error="研修導入予定">選択してください</div>
            </div>
            <div class="df-field">
              <label class="df-label">電話番号<span class="df-req">必須</span></label>
              <input class="df-input" type="tel" name="電話番号" placeholder="09012345678" data-formrun-required>
              <div class="df-error" data-formrun-show-if-error="電話番号">電話番号を入力してください</div>
            </div>
            <div class="df-field">
              <label class="df-label">メールアドレス<span class="df-req">必須</span></label>
              <input class="df-input" type="text" name="メールアドレス" placeholder="mail@example.com" data-formrun-type="email" data-formrun-required>
              <div class="df-error" data-formrun-show-if-error="メールアドレス">メールアドレスを正しく入力してください</div>
              <div class="df-error df-error--free" style="display:none;">フリーメールはご利用いただけません。会社のメールアドレスをご入力ください。</div>
            </div>
            <div class="df-field">
              <label class="df-label">認知経路<span class="df-req">必須</span></label>
              <p class="df-hint">当社のサービスを何で知りましたか？</p>
              <div class="df-opts">
                <label class="df-opt"><input type="checkbox" name="認知経路" value="企業HP" data-formrun-required> 企業HP</label>
                <label class="df-opt"><input type="checkbox" name="認知経路" value="AIからのオススメ"> AIからのオススメ</label>
                <label class="df-opt"><input type="checkbox" name="認知経路" value="Google検索"> Google検索</label>
                <label class="df-opt"><input type="checkbox" name="認知経路" value="AI HACK"> AI HACK</label>
                <label class="df-opt"><input type="checkbox" name="認知経路" value="プレスリリース"> プレスリリース</label>
                <label class="df-opt"><input type="checkbox" name="認知経路" value="その他"> その他</label>
              </div>
              <div class="df-error" data-formrun-show-if-error="認知経路">1つ以上選択してください</div>
            </div>
            <div class="_formrun_gotcha" aria-hidden="true" style="position:absolute;height:1px;width:1px;overflow:hidden;">
              <input type="text" name="_formrun_gotcha" tabindex="-1" autocomplete="off">
            </div>
            <button class="df-submit" type="submit" data-formrun-error-text="未入力の項目があります" data-formrun-submitting-text="送信中..."><span class="df-submit__label">ダウンロードする</span><span class="df-submit__icon"></span></button>
            <p class="df-consent">フォームの送信をもって<a href="/privacy-policy/" target="_blank" rel="noopener">プライバシーポリシー</a>に同意したものとします。</p>
          </form>
          ` }} />
        </div>
      </main>

      <footer className="doc-footer">
        <div className="doc-footer__logo">
          <a href="/">
            <img src="/biz/assets/img/wp/グループ-16110.svg" alt="バイテック法人AI研修" />
          </a>
        </div>
        <p>&copy; 2025 バイテック法人AI研修 All Rights Reserved.</p>
      </footer>

      {/* 入力ガイド点滅：お名前・企業名の2項目のみ。現在の未入力項目を点滅、入力中は停止、確定(change/Enter)で次へ。 */}
      <script dangerouslySetInnerHTML={{ __html: `(function(){
        function init(){
          var form=document.querySelector('form.formrun');
          if(!form){ return setTimeout(init,120); }
          var all=[].slice.call(form.querySelectorAll('.df-field'));
          var guide=all.slice(0,2); // お名前・企業名まで
          function filled(f){
            var els=f.querySelectorAll('input,select,textarea');
            for(var i=0;i<els.length;i++){var e=els[i];
              if(e.type==='radio'||e.type==='checkbox'){ if(e.checked) return true; }
              else if(e.value && e.value.trim()) return true;
            }
            return false;
          }
          function update(){
            var set=false;
            guide.forEach(function(f){
              if(!set && !filled(f)){ f.classList.add('df-active'); set=true; }
              else f.classList.remove('df-active');
            });
          }
          form.addEventListener('change',update);
          form.addEventListener('keydown',function(e){
            /* IME変換確定のEnter(isComposing / keyCode 229)は無視。文字重複を防ぐ */
            if(e.key==='Enter' && !e.isComposing && e.keyCode!==229){ var t=e.target; if(t.tagName==='INPUT'&&t.type!=='checkbox'&&t.type!=='radio'){ e.preventDefault(); t.blur(); update(); } }
          });
          update();

          /* フリーメール拒否（会社メール限定） */
          var FREE=['gmail.com','googlemail.com','yahoo.co.jp','yahoo.com','ymail.com','hotmail.com','hotmail.co.jp','outlook.com','outlook.jp','outlook.co.jp','live.jp','live.com','msn.com','icloud.com','me.com','mac.com','aol.com','excite.co.jp','nifty.com','so-net.ne.jp','ocn.ne.jp','docomo.ne.jp','ezweb.ne.jp','au.com','softbank.ne.jp','i.softbank.jp','ybb.ne.jp','goo.jp','biglobe.ne.jp','plala.or.jp','dion.ne.jp','hi-ho.ne.jp','infoseek.jp','protonmail.com','proton.me','zoho.com','gmx.com','mail.com','fastmail.com'];
          var email=form.querySelector('[name="メールアドレス"]');
          var freeErr=form.querySelector('.df-error--free');
          function isFree(v){ var m=/@([^@\\s]+)$/.exec((v||'').trim().toLowerCase()); return !!m && FREE.indexOf(m[1])!==-1; }
          function checkFree(){ var bad=email && email.value.indexOf('@')>0 && isFree(email.value); if(freeErr) freeErr.style.display=bad?'block':'none'; return bad; }
          if(email){
            email.addEventListener('blur',checkFree);
            email.addEventListener('input',function(){ if(freeErr && freeErr.style.display==='block') checkFree(); });
            form.addEventListener('submit',function(e){ if(isFree(email.value)){ e.preventDefault(); e.stopImmediatePropagation(); checkFree(); email.focus(); } }, true);
          }
        }
        if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
      })();` }} />
      {/* 必須チェックのフォールバック。formrun.js が広告ブロッカー/社内プロキシ等で読めない環境では
          data-formrun-required が一切効かず、空のままPOSTが通ってしまう(2026-08-18 空レコード発生)。
          SDKの初期化に失敗した時だけネイティブのrequiredを付ける。正常時は何もしないので挙動は不変。 */}
      <script dangerouslySetInnerHTML={{ __html: `(function(){
        function alive(){return !!(window.Formrun&&window.Formrun._formViews&&window.Formrun._formViews.length);}
        function apply(){
          if(alive())return;
          var els=document.querySelectorAll('form.formrun [data-formrun-required]');
          for(var i=0;i<els.length;i++){var el=els[i];
            el.required=true;
            if(el.tagName==='INPUT'&&el.type==='text'&&(el.getAttribute('data-formrun-type')||'').indexOf('email')>-1)el.type='email';
          }
        }
        window.addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='SCRIPT'&&/form\\.biz-mu\\.com\\/js\\/form\\.js/.test(t.src||''))apply();},true);
        if(document.readyState==='complete')apply();else window.addEventListener('load',apply);
      })();` }} />
      {/* 送信成功のDiscord通知。フォームの XHR/fetch が Bizmu (form.biz-mu.com) へ2xxを返した時だけ
          /api/doc-dl-notify へ sendBeacon（→サーバーがDiscordへ転送）。
          formrunの送信自体には一切干渉しない（通知が失敗しても送信は成立する）。 */}
      <script dangerouslySetInnerHTML={{ __html: `(function(){
        var SUBMIT_RE=/form\\.biz-mu\\.com\\/r\\//;
        function notify(){
          try{
            var form=document.querySelector('form.formrun');
            var val=function(n){var e=form&&form.querySelector('[name="'+n+'"]:checked,[name="'+n+'"]');return e?e.value:'';};
            var payload={'資料名':${JSON.stringify(docName)},'お名前':val('お名前'),'企業名':val('企業名'),'役職':val('役職'),'研修導入予定':val('研修導入予定'),'メールアドレス':val('メールアドレス'),'電話番号':val('電話番号'),'ページ':location.pathname};
            if(window.btBizSource)Object.assign(payload,window.btBizSource());
            var body=new Blob([JSON.stringify(payload)],{type:'application/json'});
            if(!(navigator.sendBeacon&&navigator.sendBeacon('/api/doc-dl-notify',body)))
              fetch('/api/doc-dl-notify',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload),keepalive:true}).catch(function(){});
          }catch(e){}
        }
        var open=XMLHttpRequest.prototype.open;
        XMLHttpRequest.prototype.open=function(m,u){this.__frUrl=String(u||'');return open.apply(this,arguments);};
        var send=XMLHttpRequest.prototype.send;
        XMLHttpRequest.prototype.send=function(){var x=this;
          if(SUBMIT_RE.test(x.__frUrl))x.addEventListener('load',function(){if(x.status>=200&&x.status<300)notify();});
          return send.apply(this,arguments);};
        var of=window.fetch;
        if(of)window.fetch=function(input,init){
          var u=typeof input==='string'?input:(input&&input.url)||'';
          var p=of.apply(this,arguments);
          if(SUBMIT_RE.test(u))p.then(function(r){if(r&&r.ok)notify();}).catch(function(){});
          return p;};
      })();` }} />
      {/* formrun SDK（フォームのバリデーション/送信）。以前はルートlayoutで全ページに
          beforeInteractiveで読んでいたが、81KBのサードパーティを高優先度で全ページに
          撒くとCSSの帯域を奪いFCPが遅れるため、フォームのあるページだけ defer で読む。 */}
      <script src="https://form.biz-mu.com/js/form.js" defer />
      {/* jQuery→slick→初期化 を順番にロード（自前で依存順にチェーン）。カルーセルのあるページのみ。 */}
      {carousel && (
        <script dangerouslySetInnerHTML={{ __html: `(function(){
          function load(src, cb){ var s=document.createElement('script'); s.src=src; s.onload=cb; document.body.appendChild(s); }
          load('https://code.jquery.com/jquery-3.7.1.min.js', function(){
            load('/biz/assets/slick/slick.min.js', function(){
              window.jQuery(function(){
                window.jQuery('.doc-carousel').slick({
                  autoplay: false, dots: true, arrows: true,
                  slidesToShow: 1, speed: 400
                });
              });
            });
          });
        })();` }} />
      )}
    </>
  );
}
