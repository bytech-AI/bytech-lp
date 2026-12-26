# bytech.jp/news（バイテックAIスクールのお知らせ）

実体は `app/news`（route handler で静的HTMLを組み立て、共通ヘッダー/フッターと計測タグは `renderedHtmlResponse` が差し込む）。
biz.bytech.jp・geek.bytech.jp の `/news` は proxy.ts でそれぞれのルートへリライトされるので、ここは apex 専用。

記事は **Bizmu｜CMS の「バイテックBLOG」→「お知らせ」(`news`)**。Bizmu で公開すると最大5分で反映される（revalidate 300）。
キーが無い・取得に失敗したときは「現在公開中のお知らせはありません。」と出る。

## 環境変数（Vercel・ローカルの .env）

| 名前 | 中身 |
| --- | --- |
| `BIZMU_CMS_SCHOOL_KEY` | Bizmu の「バイテックBLOG」のキー（読むだけなら `cms:read`） |

## 項目（biz・GEEK の news と同じ名前）

| ID | 種類 | 備考 |
| --- | --- | --- |
| `title` | テキスト | 必須 |
| `category` | 選択 | 「お知らせ」「メディア掲載」の2つ（タブもこの2つ） |
| `content` | リッチテキスト | 本文 |
| `thumbnail` | 画像 | 任意。未設定ならロゴの枠を出す |
| `description` | テキスト | 任意。meta description に使う |

個別記事はサイトマップ（public/sitemap.xml）に載らない。一覧 `/news` だけ登録している。
