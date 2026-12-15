import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { INDEXNOW_KEY } from './lib/indexnow'

const STATIC_ASSET_RE = /\.(png|jpg|jpeg|gif|svg|webp|avif|ico|woff|woff2|ttf|otf|css|js)$/i

// パスワード付きの個別提案書（Basic認証）。提案書ページと iframe の埋め込みHTMLの両方を守る。
// 画像は埋め込みHTMLに data URI で焼き込み（build-ebook.mjs --inline）、静的アセットとして公開しない。
// sha256 は「ユーザー名:パスワード」のハッシュ。パスワード本体はリポジトリに置かない。
const PROTECTED_PROPOSALS = [
  {
    re: /^\/(?:biz\/)?(?:proposals\/renoveru-2611|ebooks\/proposal-renoveru-2611)(?:\/|$)/,
    sha256: '31f47d8b8d4e109debb87d0014692b5b85bf101879953a6871e1de6d4add4c65',
  },
  {
    re: /^\/(?:biz\/)?(?:proposals\/renoveru-2612|ebooks\/proposal-renoveru-2612)(?:\/|$)/,
    sha256: '8d6d004ace78bd29d91621b4330b600b35da4f0ef130036f9af88269cf74fe61',
  },
  {
    re: /^\/(?:biz\/)?(?:proposals\/uridoki-2612|ebooks\/proposal-uridoki-2612)(?:\/|$)/,
    sha256: 'ca5832356cf55ecc98fefb8297a5b561fc5019e87969441257ec250935a91168',
  },
]

async function sha256Hex(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('')
}

async function guardProposal(request: NextRequest, pathname: string) {
  const target = PROTECTED_PROPOSALS.find((p) => p.re.test(pathname))
  if (!target) return null
  const auth = request.headers.get('authorization') || ''
  if (auth.startsWith('Basic ')) {
    let decoded = ''
    try {
      decoded = new TextDecoder().decode(Uint8Array.from(atob(auth.slice(6)), (c) => c.charCodeAt(0)))
    } catch {}
    if (decoded && (await sha256Hex(decoded)) === target.sha256) return 'ok' as const
  }
  return new NextResponse('パスワードが必要です', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="proposal", charset="UTF-8"',
      'Cache-Control': 'no-store',
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}

export async function proxy(request: NextRequest) {
  let hostname = (request.headers.get('host') || '').toLowerCase()
  const pathname = request.nextUrl.pathname

  const guard = await guardProposal(request, pathname)
  if (guard && guard !== 'ok') return guard

  // IndexNow のキーファイル（public/{KEY}.txt）。検索エンジンは送信したURLと同じホストの
  // ルートに置いたキーを読みに来るため、biz / geek でもリライト・リダイレクトせず素通しする。
  if (pathname === `/${INDEXNOW_KEY}.txt`) {
    return NextResponse.next()
  }

  // [LOCAL-ONLY 一時対応・コミットしないこと] localhost を biz.bytech.jp として扱いプレビュー
  if (hostname.startsWith('localhost') || hostname.startsWith('127.0.0.1')) {
    hostname = 'geek.bytech.jp'
  }

  // 検索評価を canonical と同じ非 www に集約する。
  // これまでは bytech.jp / www.bytech.jp の双方が 200 を返していた。
  if (hostname === 'www.bytech.jp') {
    return NextResponse.redirect(
      new URL(`${request.nextUrl.pathname}${request.nextUrl.search}`, 'https://bytech.jp'),
      308,
    )
  }

  // biz は biz.bytech.jp（サブドメイン）で独立配信。クリーンURL（/counseling 等）を
  // 内部の /biz/* へリライトして返す。/biz/assets は絶対パスなので素通し。
  if (hostname === 'biz.bytech.jp') {
    // biz 専用 favicon（.ico は STATIC_ASSET_RE に含まれるため、素通し判定より前に処理）。
    // apex の /favicon.ico が露出しないよう biz ロゴへリライト。
    if (pathname === '/favicon.ico') {
      return NextResponse.rewrite(new URL('/biz/assets/img/common/favicon.ico', request.url))
    }
    // 静的アセット（/biz/assets/... 含む）は素通し
    if (STATIC_ASSET_RE.test(pathname)) {
      return NextResponse.next()
    }
    // /blog（WPメディア）は Cloudflare 側で WP へ振り分け済み。念のため素通し。
    if (pathname === '/blog' || pathname.startsWith('/blog/')) {
      return NextResponse.next()
    }
    // biz 専用 robots / sitemap（ホスト別）
    if (pathname === '/robots.txt') {
      return NextResponse.rewrite(new URL('/biz/robots.txt', request.url))
    }
    if (pathname === '/sitemap.xml') {
      return NextResponse.rewrite(new URL('/biz/sitemap.xml', request.url))
    }
    // biz 専用サンクス（静的HTML）。counseling(→/thanks) / 資料DL(→/thanks-2) /
    // セミナーアーカイブ視聴申込(→/thanks-3)。
    // public/biz/thanks* の index.html を明示リライト（拡張子なしのため /biz/* 既定
    // リライトでは解決しない）。
    if (pathname === '/thanks' || pathname === '/thanks/') {
      return NextResponse.rewrite(new URL('/biz/thanks/index.html', request.url))
    }
    if (pathname === '/thanks-2' || pathname === '/thanks-2/') {
      return NextResponse.rewrite(new URL('/biz/thanks-2/index.html', request.url))
    }
    if (pathname === '/thanks-3' || pathname === '/thanks-3/') {
      return NextResponse.rewrite(new URL('/biz/thanks-3/index.html', request.url))
    }
    // 旧 /biz プレフィックス付きURLはクリーンURLへ 301（重複コンテンツ回避）
    if (pathname === '/biz' || pathname === '/biz/') {
      return NextResponse.redirect(new URL(`/${request.nextUrl.search}`, request.url), 301)
    }
    if (pathname.startsWith('/biz/')) {
      const stripped = pathname.replace(/^\/biz/, '') || '/'
      return NextResponse.redirect(new URL(`${stripped}${request.nextUrl.search}`, request.url), 301)
    }
    // クリーンパス → 内部 /biz/* へリライト（URLは綺麗なまま）
    return NextResponse.rewrite(new URL(`/biz${pathname}`, request.url))
  }

  if (hostname === 'lp.bytech.jp') {
    const normalizedPath = pathname.replace(/\/+$/, '') || '/'
    if (normalizedPath === '/thanks' || normalizedPath === '/thnks') {
      return NextResponse.rewrite(new URL('/lp/thanks/index.html', request.url))
    }
    if (pathname === '/lp' || pathname.startsWith('/lp/')) {
      return NextResponse.next()
    }
    let newPath = `/lp${pathname}`
    if (newPath.endsWith('/')) {
      newPath += 'index.html'
    } else if (!/\.[a-z0-9]+$/i.test(newPath)) {
      newPath += '/index.html'
    }
    return NextResponse.rewrite(new URL(newPath, request.url))
  }

  // ac は ac.bytech.jp（旧 WordPress の LP。2026-12 に移設）。lp と同じ LP を public/ac/* に持ち
  // （GTM=KF62KMJQ・予約 source=GEN【AC】・AI HACK のクーポン帯/成果通知は外した）、全パスを /ac/* へリライト。
  if (hostname === 'ac.bytech.jp') {
    const normalizedPath = pathname.replace(/\/+$/, '') || '/'
    if (normalizedPath === '/thanks' || normalizedPath === '/thnks') {
      return NextResponse.rewrite(new URL('/ac/thanks/index.html', request.url))
    }
    if (pathname === '/ac' || pathname.startsWith('/ac/')) {
      return NextResponse.next()
    }
    let newPath = `/ac${pathname}`
    if (newPath.endsWith('/')) {
      newPath += 'index.html'
    } else if (!/\.[a-z0-9]+$/i.test(newPath)) {
      newPath += '/index.html'
    }
    return NextResponse.rewrite(new URL(newPath, request.url))
  }

  // lp2 は lp2.bytech.jp（ASP・もしも経由の広告LP）。lp と同一コンテンツを
  // public/lp2/* に持ち（GTM=NGDNZD36・予約source=GEN【ASP_もしも】CP無し・
  // もしも/レントラックスのクリック計測タグ入り）、全パスを /lp2/* へリライト。
  // 旧WPの完了ページは /thanks-1 だったため、既存流入向けに /thanks-1 も thanks に割当。
  if (hostname === 'lp2.bytech.jp') {
    const normalizedPath = pathname.replace(/\/+$/, '') || '/'
    if (normalizedPath === '/thanks' || normalizedPath === '/thanks-1' || normalizedPath === '/thnks') {
      return NextResponse.rewrite(new URL('/lp2/thanks/index.html', request.url))
    }
    if (pathname === '/lp2' || pathname.startsWith('/lp2/')) {
      return NextResponse.next()
    }
    let newPath = `/lp2${pathname}`
    if (newPath.endsWith('/')) {
      newPath += 'index.html'
    } else if (!/\.[a-z0-9]+$/i.test(newPath)) {
      newPath += '/index.html'
    }
    return NextResponse.rewrite(new URL(newPath, request.url))
  }

  // lp4 は lp4.bytech.jp（ASP流入の広告LP）。旧WordPressから移設した静的LPを
  // public/lp4/* に丸ごと持ち、全パスを /lp4/* へリライトして返す。
  // ページ内のアセット参照が相対パス（wp-content/...）なので、アセットも含めて
  // 一律にプレフィックスを付ける必要がある（素通しにすると /wp-content/... が404）。
  // 予約カレンダーの source は 'AIカレッジ【GEN_ASP】'、LINEは b-college-asp。
  if (hostname === 'lp4.bytech.jp') {
    const normalizedPath = pathname.replace(/\/+$/, '') || '/'
    if (normalizedPath === '/thanks' || normalizedPath === '/thnks') {
      return NextResponse.rewrite(new URL('/lp4/thanks/index.html', request.url))
    }
    if (pathname === '/lp4' || pathname.startsWith('/lp4/')) {
      return NextResponse.next()
    }
    let newPath = `/lp4${pathname}`
    if (newPath.endsWith('/')) {
      newPath += 'index.html'
    } else if (!/\.[a-z0-9]+$/i.test(newPath)) {
      newPath += '/index.html'
    }
    return NextResponse.rewrite(new URL(newPath, request.url))
  }

  // sq-g は sq-g.bytech.jp（決済サービス審査用の GEEK LP。料金は2ヶ月プランのみ）。
  // public/sq-g/index.html は scripts/build-sq-g.mjs で GEEK のメインLPから作る。
  // アセット・予約カレンダー・規約類は GEEK のものをそのまま使う。
  if (hostname === 'sq-g.bytech.jp') {
    const normalizedPath = pathname.replace(/\/+$/, '') || '/'
    if (normalizedPath === '/') {
      const res = NextResponse.rewrite(new URL('/sq-g/index.html', request.url))
      res.headers.set('X-Robots-Tag', 'noindex, nofollow')
      return res
    }
    if (pathname === '/favicon.ico') {
      return NextResponse.rewrite(new URL('/geek-static/files/favicon.ico', request.url))
    }
    if (pathname === '/api/slots') {
      return NextResponse.rewrite(new URL('/api/slots-geek', request.url))
    }
    const sqgLegal: Record<string, string> = {
      '/privacy-policy': '/geek-privacy-policy-static/index.html',
      '/membership-terms': '/geek-membership-terms-static/index.html',
      '/specified_commercial': '/geek-specified_commercial-static/index.html',
    }
    if (sqgLegal[normalizedPath]) {
      return NextResponse.rewrite(new URL(sqgLegal[normalizedPath], request.url))
    }
    const SQG_ASSET_PREFIXES = ['/sq-g/', '/geek-static/', '/geek-assets/', '/bytech/', '/files/', '/img/', '/_next/']
    if (SQG_ASSET_PREFIXES.some((p) => pathname.startsWith(p))) {
      return NextResponse.next()
    }
    return NextResponse.redirect(new URL('/', request.url), 301)
  }

  // GEEK は geek.bytech.jp（サブドメイン）で独立配信。
  // geek.bytech.jp/ → 内部の /geek（geek-static/index.html）を返す。アセットは絶対パスなので素通し。
  if (hostname === 'geek.bytech.jp') {
    if (pathname === '/') {
      return NextResponse.rewrite(new URL('/geek', request.url))
    }
    const normalizedPath = pathname.replace(/\/+$/, '') || '/'
    // geek 専用 favicon（ルート /favicon.ico の404を解消。geek の緑ロゴを配信）
    if (pathname === '/favicon.ico') {
      return NextResponse.rewrite(new URL('/geek-static/files/favicon.ico', request.url))
    }
    // geek 専用 robots / sitemap（ホスト別）
    if (pathname === '/robots.txt') {
      return NextResponse.rewrite(new URL('/geek-static/robots.txt', request.url))
    }
    if (pathname === '/sitemap.xml') {
      return NextResponse.rewrite(new URL('/geek-static/sitemap.xml', request.url))
    }
    if (pathname === '/llms.txt') {
      return NextResponse.rewrite(new URL('/geek-static/llms.txt', request.url))
    }
    // お知らせ記事のサイトマップ（microCMS から毎回組み立てる。固定ページは /sitemap.xml 側）
    if (pathname === '/news/sitemap.xml') {
      return NextResponse.rewrite(new URL('/geek-news/sitemap.xml', request.url))
    }
    if (normalizedPath === '/thanks') {
      return NextResponse.rewrite(new URL('/geek-static/thanks.html', request.url))
    }
    // 予約枠API。GAS直叩きはTTFBが3〜4秒かかるため、キャッシュ済みの
    // Route Handler(lp_type=geek)へリライトして返す。
    if (normalizedPath === '/api/slots') {
      return NextResponse.rewrite(new URL('/api/slots-geek', request.url))
    }
    // Claude Code エンジニアコースのLP（静的HTMLではなく Next のルート）
    if (normalizedPath === '/engineer-course') {
      return NextResponse.rewrite(new URL('/geek-course', request.url))
    }
    // お知らせ（microCMS の geek-news。Next のルート app/geek-news）
    if (normalizedPath === '/news') {
      return NextResponse.rewrite(new URL('/geek-news', request.url))
    }
    const geekNewsMatch = /^\/news\/([A-Za-z0-9_-]+)$/.exec(normalizedPath)
    if (geekNewsMatch) {
      return NextResponse.rewrite(new URL(`/geek-news/${geekNewsMatch[1]}`, request.url))
    }
    const geekLegal: Record<string, string> = {
      '/privacy-policy': '/geek-privacy-policy-static/index.html',
      '/membership-terms': '/geek-membership-terms-static/index.html',
      '/specified_commercial': '/geek-specified_commercial-static/index.html',
      // Claude Code実録（note記事の一覧ページ）
      '/record': '/geek-record-static/index.html',
      // おすすめSkills 一覧（個別ページは下の SKILL_SLUGS で捌く）
      '/skills': '/geek-skills-static/index.html',
      // バイテックGEEKとは（LLMO向けの概要ページ）
      '/about': '/geek-about-static/index.html',
    }
    // clean URL → 実体ファイルへ内部リライト（URLは綺麗なまま）
    if (geekLegal[normalizedPath]) {
      return NextResponse.rewrite(new URL(geekLegal[normalizedPath], request.url))
    }
    // おすすめSkills の個別ページ。scripts/geek-skills.data.mjs に追加したらここにも slug を足す。
    const SKILL_SLUGS = ['frontend-design', 'grill-me', 'microsoft-foundry']
    const skillMatch = /^\/skills\/([a-z0-9-]+)$/.exec(normalizedPath)
    if (skillMatch) {
      if (SKILL_SLUGS.includes(skillMatch[1])) {
        return NextResponse.rewrite(new URL(`/geek-skills-static/${skillMatch[1]}.html`, request.url))
      }
      return NextResponse.redirect(new URL('/skills', request.url), 301)
    }
    // 直アクセスされた実体URL（/geek-skills-static/<slug>.html）は clean URL へ 301
    const skillUgly = /^\/geek-skills-static\/([a-z0-9-]+)\.html$/.exec(pathname)
    if (skillUgly) {
      const slug = skillUgly[1]
      return NextResponse.redirect(
        new URL(slug === 'index' ? '/skills' : `/skills/${slug}`, request.url),
        301,
      )
    }
    // 直アクセスされた実体URL（.../geek-*-static/index.html）は clean URL へ 301
    const uglyToClean: Record<string, string> = {
      '/geek-privacy-policy-static/index.html': '/privacy-policy',
      '/geek-membership-terms-static/index.html': '/membership-terms',
      '/geek-specified_commercial-static/index.html': '/specified_commercial',
      '/geek-record-static/index.html': '/record',
      '/geek-skills-static/index.html': '/skills',
      '/geek-about-static/index.html': '/about',
    }
    if (uglyToClean[pathname]) {
      return NextResponse.redirect(new URL(uglyToClean[pathname], request.url), 301)
    }
    // ここまでで一致しないパスは geek 専用ページとして存在しない。
    // geek.bytech.jp は bytech.jp と同じ Next アプリで配信しているため、
    // ここを素通し(next())にすると apex の全ページ（/chatgpt-master 等）が
    // geek サブドメインでも露出し重複コンテンツになる。default-deny にして防ぐ。
    // 素通しは geek ページ自身のリソースのみ:
    //   - 拡張子付きアセット（STATIC_ASSET_RE）
    //   - geek 専用アセットディレクトリ（下記プレフィックス）
    // geek に新ページを追加する場合は上の clean URL 群に明示登録すること。
    const GEEK_ASSET_PREFIXES = ['/geek-static/', '/geek-assets/', '/files/', '/img/']
    if (
      STATIC_ASSET_RE.test(pathname) ||
      GEEK_ASSET_PREFIXES.some((prefix) => pathname.startsWith(prefix))
    ) {
      return NextResponse.next()
    }
    // 未登録パスは geek トップへ 301。重複コンテンツを避けつつ評価を geek トップに集約。
    return NextResponse.redirect(new URL('/', request.url), 301)
  }

  // apex / その他ホストからは geek のページを公開しない（サブドメインへ移行済みのため404）。
  if (
    pathname === '/geek' ||
    pathname === '/geek/' ||
    pathname === '/geek-course' ||
    pathname === '/geek-course/' ||
    pathname === '/geek-news' ||
    pathname.startsWith('/geek-news/')
  ) {
    return new NextResponse(null, { status: 404 })
  }

  // /biz は biz.bytech.jp（サブドメイン）へ移行済み。apex の旧URLは 301 で集約し
  // SEO評価を新サブドメインへ引き継ぐ（アセットは対象外＝素通し）。
  if ((pathname === '/biz' || pathname.startsWith('/biz/')) && !STATIC_ASSET_RE.test(pathname)) {
    const stripped = pathname.replace(/^\/biz/, '') || '/'
    return NextResponse.redirect(
      new URL(`https://biz.bytech.jp${stripped}${request.nextUrl.search}`),
      301,
    )
  }

  // /bytech は廃止し / に統合（静的HTML化）。ロゴ/サブページの旧 /bytech リンク救済のため恒久リダイレクト。
  // /bytech/course 等のサブページは対象外（厳密一致のみ）。
  if (pathname === '/bytech' || pathname === '/bytech/') {
    return NextResponse.redirect(new URL('/', request.url), 308)
  }

  // bytech.jp はルートの静的ホーム(app/route.ts)をそのまま返す
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
}
