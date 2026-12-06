"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// スライドを1枚ずつ横に送って見せる（lms_bytech の components/slides/slide-viewer.tsx と同じ操作感）。
// ・上に目次（矢印の形）、下に前後ボタン・枚数・全画面ボタン
// ・←→キー・スペース・画面の左右1/4のクリックで送る
// ・スライドの実体は build-ebook.mjs が書き出した埋め込みHTML（全スライドが縦に並ぶ）。
//   iframe の中に CSS を差し込み、表示中の1枚だけを出す
// ・iPhone など要素の全画面に対応しないブラウザでは、画面いっぱいに広げる表示で代わりにする

const W = 1280;
const H = 720;
const CHEVRON_FIRST = "polygon(0 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 0 100%)";
const CHEVRON = "polygon(0 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 0 100%, 14px 50%)";

const FRAME_CSS = `
  html, body { overflow: hidden !important; }
  body { padding: 0 !important; margin: 0 !important; background: #fff !important; }
  .note { display: none !important; }
  .deck { display: block !important; gap: 0 !important; }
  /* display:none だとページ番号（CSSカウンター）が進まないので、画面外へ逃がして隠す */
  .deck { position: relative !important; }
  .slide-shell { position: absolute !important; left: -20000px !important; top: 0 !important; margin: 0 !important; }
  .slide-shell.gv-on { position: relative !important; left: 0 !important; }
`;

export default function DeckViewer({ src, labels }: { src: string; labels: string[] }) {
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(0);
  const [full, setFull] = useState<"off" | "native" | "css">("off");
  const [ready, setReady] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const tocRef = useRef<HTMLOListElement>(null);
  const n = labels.length;

  const go = useCallback((i: number) => setIndex(Math.min(n - 1, Math.max(0, i))), [n]);

  // iframe の中で、表示中のスライドだけを出す
  useEffect(() => {
    const doc = frameRef.current?.contentDocument;
    if (!ready || !doc) return;
    doc.querySelectorAll(".slide-shell").forEach((el, i) => el.classList.toggle("gv-on", i === index));
  }, [index, ready]);

  const onLoad = () => {
    const doc = frameRef.current?.contentDocument;
    if (!doc) return;
    if (!doc.getElementById("gv-style")) {
      const st = doc.createElement("style");
      st.id = "gv-style";
      st.textContent = FRAME_CSS;
      doc.head.appendChild(st);
    }
    // iframe にフォーカスがあるときもキーで送れるように
    doc.addEventListener("keydown", (e) => window.dispatchEvent(new KeyboardEvent("keydown", { key: e.key })));
    setReady(true);
  };

  // iframe が React の準備より先に読み込み終わっていた場合（onLoad を取りこぼす）にも対応する
  useEffect(() => {
    const doc = frameRef.current?.contentDocument;
    if (doc && doc.readyState === "complete" && doc.querySelector(".slide-shell")) onLoad();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 枠の幅（全画面のときは画面の幅と高さ）に合わせて縮める
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setScale(full === "off" ? width / W : Math.min(width / W, height / H));
    });
    ro.observe(stage);
    return () => ro.disconnect();
  }, [full]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        setIndex((i) => Math.min(n - 1, i + 1));
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        setIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "Escape") {
        setFull((f) => (f === "css" ? "off" : f));
      }
    };
    const onFs = () => setFull(document.fullscreenElement ? "native" : "off");
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFs);
    };
  }, [n]);

  // 画面いっぱい表示（css）のときは、後ろのページがスクロールしないように
  useEffect(() => {
    document.body.style.overflow = full === "css" ? "hidden" : "";
  }, [full]);

  // 目次は、見ているスライドが見える位置まで横に送る
  useEffect(() => {
    const toc = tocRef.current;
    const active = toc?.querySelector<HTMLElement>("[data-active=true]");
    if (!toc || !active) return;
    const left = active.offsetLeft - toc.offsetLeft;
    if (left < toc.scrollLeft || left + active.offsetWidth > toc.scrollLeft + toc.clientWidth) {
      toc.scrollTo({ left: left - 40, behavior: "smooth" });
    }
  }, [index]);

  const toggleFull = () => {
    if (full === "native") void document.exitFullscreen();
    else if (full === "css") setFull("off");
    else if (wrapRef.current?.requestFullscreen && document.fullscreenEnabled) void wrapRef.current.requestFullscreen();
    else setFull("css");
  };

  const isFull = full !== "off";

  return (
    <div ref={wrapRef} className={`gv${isFull ? " gv--full" : ""}${full === "css" ? " gv--css" : ""}`}>
      {!isFull && (
        <ol ref={tocRef} className="gv-toc">
          {labels.map((label, i) => (
            <li key={label} className="gv-toc__item">
              <button
                type="button"
                onClick={() => go(i)}
                data-active={i === index}
                style={{ clipPath: i === 0 ? CHEVRON_FIRST : CHEVRON }}
                className={`gv-toc__btn${i === 0 ? " gv-toc__btn--first" : ""}`}
              >
                {label}
              </button>
            </li>
          ))}
        </ol>
      )}

      <div ref={stageRef} className="gv-stage">
        <div className="gv-box" style={{ width: W * scale, height: H * scale }}>
          <iframe
            ref={frameRef}
            src={src}
            title="助成金活用マニュアル スライド"
            scrolling="no"
            onLoad={onLoad}
            style={{ width: W, height: H, transform: `scale(${scale})`, visibility: ready && scale ? "visible" : "hidden" }}
          />
          <button type="button" aria-label="前のスライド" className="gv-zone gv-zone--prev" onClick={() => go(index - 1)} />
          <button type="button" aria-label="次のスライド" className="gv-zone gv-zone--next" onClick={() => go(index + 1)} />
        </div>
      </div>

      <div className="gv-bar">
        <button type="button" className="gv-nav" onClick={() => go(index - 1)} disabled={index === 0} aria-label="前のスライド">
          <span className="gv-ico gv-ico--prev" aria-hidden="true" />
        </button>
        <button type="button" className="gv-nav" onClick={() => go(index + 1)} disabled={index === n - 1} aria-label="次のスライド">
          <span className="gv-ico gv-ico--next" aria-hidden="true" />
        </button>
        <p className="gv-count">
          {index + 1} / {n}
          <span>{labels[index]}</span>
        </p>
        <button type="button" className="gv-fs" onClick={toggleFull}>
          <span className={`gv-ico ${isFull ? "gv-ico--min" : "gv-ico--max"}`} aria-hidden="true" />
          {isFull ? "全画面を終える" : "全画面で見る"}
        </button>
      </div>
    </div>
  );
}
