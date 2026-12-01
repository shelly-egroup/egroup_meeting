import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useIsActivePage, useSlidePageNumber } from '@open-slide/core';
import type { DesignSystem, Page, SlideMeta, SlideTransition } from '@open-slide/core';
import sandboxPoster from './assets/sandbox-course-platform-poster.jpg';
import workGrandma from './assets/work-1.jpg';
import dragonDumb from './assets/dragon-dumb.jpg';
import dragonFierce from './assets/dragon-fierce.jpg';
import meTeammate from './assets/me-teammate.jpg';
import workLake from './assets/work-2.jpg';
import workSelfie from './assets/work-3.jpg';
import workDinner from './assets/work-4.jpg';
import workTrain from './assets/work-7.jpg';
import workRide from './assets/work-8.jpg';

const sandboxVideo = new URL('./assets/sandbox-course-platform.mp4', import.meta.url).href;

const c = {
  paper: '#FFFDF8',
  navy: '#0A3A67',
  navyDeep: '#153F62',
  navyLine: '#506F8A',
  ink: '#17344D',
  muted: '#738291',
  light: '#C4D8E9',
  coral: '#E45F50',
  coralSoft: '#F7DED7',
  teal: '#158B83',
  tealSoft: '#DDEEEA',
  gold: '#D7A443',
  goldBright: '#E8B867',
  goldDeep: '#9A6810',
  goldSoft: '#F3E7C8',
  line: '#D8D3C7',
};

type Tone = { main: string; deep: string; soft: string; onNavy: string };
const tone = {
  info: { main: c.teal, deep: c.teal, soft: c.tealSoft, onNavy: c.light },
  dbs: { main: c.gold, deep: c.goldDeep, soft: c.goldSoft, onNavy: c.goldBright },
} satisfies Record<string, Tone>;

const heavy = { fontWeight: 900, fontVariationSettings: '"wght" 900' } as const;
const bold = { fontWeight: 750, fontVariationSettings: '"wght" 750' } as const;

export const design: DesignSystem = {
  palette: { bg: '#F7F2E7', text: '#0A3A67', accent: '#E45F50' },
  fonts: {
    display: '"Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif',
    body: '"Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif',
  },
  typeScale: { hero: 112, body: 36 },
  radius: 18,
};

export const meta: SlideMeta = {
  title: '2026 / 12 月會報告',
  description: '彙整 11/09–11/30 四次週會。前半是月報：INFO、AIOps、DBS 本月完成、沙盒操作影片；後半是 gooldays：剪片與流程優化、輔大 AI Workshop；最後是 12 月預計。',
  author: 'Shelly',
  createdAt: '2026-12-01T14:43:24.892Z',
};

const EASE_OUT = 'cubic-bezier(0, 0, 0.2, 1)';
const EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)';

// 換頁像攝影機對焦：舊的一場失焦淡出，新的一場從失焦拉回來
export const transition: SlideTransition = {
  duration: 460,
  exit: { duration: 260, easing: EASE_IN, keyframes: [{ opacity: 1, filter: 'blur(0px)', transform: 'scale(1)' }, { opacity: 0, filter: 'blur(10px)', transform: 'scale(1.04)' }] },
  enter: { duration: 460, delay: 140, easing: EASE_OUT, keyframes: [{ opacity: 0, filter: 'blur(14px) brightness(1.5)', transform: 'scale(.96)' }, { opacity: 1, filter: 'blur(0px) brightness(1)', transform: 'scale(1)' }] },
};

// In-page motion. Only the instance the audience watches animates;
// thumbnails, overview and print render the settled state.
const motionCss = `
@keyframes m12-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes m12-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes m12-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes m12-pop { 0% { opacity: 0; transform: scale(0.82); } 65% { opacity: 1; transform: scale(1.06); } 100% { opacity: 1; transform: scale(1); } }
@keyframes m12-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.35; transform: scale(0.8); } }
@keyframes m12-glow { 0% { box-shadow: 0 14px 36px rgba(0, 0, 0, 0.35), 0 0 0 0 rgba(232, 184, 103, 0.55); } 100% { box-shadow: 0 14px 36px rgba(0, 0, 0, 0.35), 0 0 0 22px rgba(232, 184, 103, 0); } }
.m12-chap { transition: background-color 160ms ease-out; }
.m12-chap:hover { background-color: rgba(255, 253, 248, 0.62) !important; }
.m12-play .m12-play-btn { transition: transform 200ms cubic-bezier(0, 0, 0.2, 1); }
.m12-play:hover .m12-play-btn { transform: scale(1.06); }
`;

function MotionStyles() {
  return <style>{motionCss + filmCss}</style>;
}

function useMotion(name: 'rise' | 'fade' | 'grow' | 'pop', delay = 0, duration = 560): CSSProperties {
  const live = useIsActivePage();
  if (!live) return {};
  return { animation: `m12-${name} ${duration}ms ${EASE_OUT} ${delay}ms both` };
}

const base: CSSProperties = {
  width: 1920,
  height: 1080,
  position: 'relative',
  overflow: 'hidden',
  boxSizing: 'border-box',
  background: 'var(--osd-bg)',
  color: c.ink,
  fontFamily: 'var(--osd-font-body)',
};

function PageNo() {
  const { current, total } = useSlidePageNumber();
  return <span>{String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>;
}

function Footer({ color = c.muted }: { color?: string }) {
  return (
    <div style={{ position: 'absolute', left: 126, right: 126, bottom: 54, display: 'flex', justifyContent: 'space-between', color, fontSize: 24, lineHeight: 1, ...heavy }}>
      <span>2026 / 12 月會</span>
      <PageNo />
    </div>
  );
}

function Header({ section, title, note, accent = c.coral }: { section: string; title: string; note?: string; accent?: string }) {
  const titleIn = useMotion('rise', 0, 520);
  return (
    <div style={titleIn}>
      <div style={{ color: accent, fontSize: 32, letterSpacing: '0.1em', ...heavy }}>{section}</div>
      <h1 style={{ margin: '14px 0 0', color: c.navy, fontSize: 66, lineHeight: 1.12, letterSpacing: '-0.015em', ...heavy }}>
        {title}
        {note && <span style={{ marginLeft: 22, color: c.muted, fontSize: 32, letterSpacing: 0, ...bold }}>{note}</span>}
      </h1>
    </div>
  );
}

function Frame({ section, title, note, accent, children }: { section: string; title: string; note?: string; accent?: string; children: ReactNode }) {
  return (
    <section style={{ ...base, padding: '96px 126px 88px' }}>
      <MotionStyles />
      <Header section={section} title={title} note={note} accent={accent} />
      {children}
      <Footer />
    </section>
  );
}



/* —— INFO · AIOps、DBS 本月完成 —— */
/* —— 本月完成：三欄，一欄一組；每一項是「做了什麼」＋「改善了什麼」 —— */
function DoneItem({ title, note, color, delay }: { title: string; note: string; color: string; delay: number }) {
  const rise = useMotion('rise', delay, 480);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr', gap: 14, padding: '20px 0', borderTop: `1px solid ${c.line}`, ...rise }}>
      <span style={{ width: 34, height: 34, marginTop: 4, borderRadius: '50%', background: color, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 20, ...heavy }}>✓</span>
      <div>
        <div style={{ color: c.navy, fontSize: 34, lineHeight: 1.25, ...heavy }}>{title}</div>
        <div style={{ marginTop: 6, color: c.muted, fontSize: 25, lineHeight: 1.4, ...bold }}>{note}</div>
      </div>
    </div>
  );
}

function DoneGroup({ label, color, soft, delay, children }: { label: string; color: string; soft: string; delay: number; children: ReactNode }) {
  const rise = useMotion('rise', delay, 520);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', ...rise }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 22px', borderRadius: 14, background: soft, marginBottom: 6 }}>
        <span style={{ color, fontSize: 30, ...heavy }}>{label}</span>
      </div>
      {children}
    </div>
  );
}

function DoneHead({ system, summary, color }: { system: string; summary: string; color: string }) {
  const rise = useMotion('rise', 0, 520);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', ...rise }}>
      <div>
        <div style={{ color, fontSize: 30, letterSpacing: '0.1em', ...heavy }}>{system}</div>
        <h1 style={{ margin: '10px 0 0', color: c.navy, fontSize: 66, lineHeight: 1.12, ...heavy }}>本月完成</h1>
      </div>
      <div style={{ marginBottom: 10, color: c.muted, fontSize: 30, ...bold }}>{summary}</div>
    </div>
  );
}

const doneGrid: CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 40, marginTop: 40 };

const InfoCompleted: Page = () => (
  <section style={{ ...base, padding: '96px 126px 88px' }}>
    <MotionStyles />
    <DoneHead system="INFO · AIOPS" summary="資料更好管理，BUG 也一併修掉" color={c.teal} />
    <div style={doneGrid}>
      <DoneGroup delay={120} label="CRM 與過濾站" color={c.teal} soft={c.tealSoft}>
        <DoneItem delay={220} color={c.teal} title="客戶欄位歷史匯出" note="全部、單一或選定欄位都能匯出" />
        <DoneItem delay={280} color={c.teal} title="過濾站匯入紀錄" note="每次匯入都留紀錄，可查逐筆內容" />
        <DoneItem delay={340} color={c.teal} title="分享範本封存與還原" note="暫不收件的範本可以先收起來" />
        <DoneItem delay={400} color={c.teal} title="CRM 下載權限調整" note="只有讀取權限也能下載" />
      </DoneGroup>
      <DoneGroup delay={200} label="BUG 修正" color={c.coral} soft={c.coralSoft}>
        <DoneItem delay={300} color={c.coral} title="成員列表標籤篩選" note="套用篩選不再出現 500 錯誤" />
        <DoneItem delay={360} color={c.coral} title="語音轉文字解碼失敗" note="失敗時自動改用 FLAC 重試" />
        <DoneItem delay={420} color={c.coral} title="事件 Excel 匯出" note="支援含毫秒的日期" />
        <DoneItem delay={480} color={c.coral} title="舊匯入紀錄讀取" note="缺統計欄位的舊紀錄也能讀" />
      </DoneGroup>
      <DoneGroup delay={280} label="介面・安全・AIOps" color={c.goldDeep} soft={c.goldSoft}>
        <DoneItem delay={380} color={c.gold} title="CRM 畫面修正" note="客戶欄位與歷史紀錄不再跑版" />
        <DoneItem delay={440} color={c.gold} title="重寄驗證信限流" note="避免驗證信被大量重寄" />
        <DoneItem delay={500} color={c.gold} title="AIOps：篩選依讀取權限" note="會員、個案、事件等一致套用" />
        <DoneItem delay={560} color={c.gold} title="AIOps：個案群組展開" note="保留展開，搜尋命中自動定位" />
      </DoneGroup>
    </div>
    <Footer />
  </section>
);

const DbsCompleted: Page = () => (
  <section style={{ ...base, padding: '96px 126px 88px' }}>
    <MotionStyles />
    <DoneHead system="DBS" summary="首頁改版，家系圖與懶人包重做" color={c.goldDeep} />
    <div style={doneGrid}>
      <DoneGroup delay={120} label="首頁與導覽" color={c.goldDeep} soft={c.goldSoft}>
        <DoneItem delay={220} color={c.gold} title="首頁「理線」改版" note="首頁 UI / UX 重新設計" />
        <DoneItem delay={280} color={c.gold} title="首頁輪播優化" note="輪播呈現與切換更順" />
        <DoneItem delay={340} color={c.gold} title="導覽列加「台灣貧窮地圖」" note="從導覽列一鍵進入" />
        <DoneItem delay={400} color={c.gold} title="財務健康儀表板移位" note="移到「開始檢測」，選單一併整理" />
      </DoneGroup>
      <DoneGroup delay={200} label="工具與內容" color={c.teal} soft={c.tealSoft}>
        <DoneItem delay={300} color={c.teal} title="家系圖修正與改版" note="社工慣例排版、標準符號" />
        <DoneItem delay={360} color={c.teal} title="情境懶人包改版" note="資料不足時改為提示，可在結果補齊" />
        <DoneItem delay={420} color={c.teal} title="債務盤點欄位改選填" note="不知道的欄位可以留空" />
        <DoneItem delay={480} color={c.teal} title="問問 AI 網站導引" note="帶使用者到網站對應功能" />
      </DoneGroup>
      <DoneGroup delay={280} label="帳號與體驗" color={c.coral} soft={c.coralSoft}>
        <DoneItem delay={380} color={c.coral} title="已註冊帳號登入問題" note="排除已註冊卻登不進去" />
        <DoneItem delay={440} color={c.coral} title="上傳語音檔拖曳修正" note="手機經 USB 連線也能拖入上傳" />
        <DoneItem delay={500} color={c.coral} title="活動與課程顯示調整" note="非社工直接看一般民眾活動" />
      </DoneGroup>
    </div>
    <Footer />
  </section>
);

/* —— 沙盒：課務管理平台實際操作影片（第十版），右側章節可直接跳到該段 —— */
// 各章節卡在影片中的起點（秒），依影片中 STEP 01–09 章節卡出現的時間。
const CHAPTER_AT = [7.2, 57.75, 146.5, 206.5, 273.75, 360.25, 401, 446.5, 537.75] as const;
const SANDBOX_LENGTH = '10:14';

function clock(sec: number) {
  return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
}

function PlayCover({ onPlay }: { onPlay?: () => void }) {
  const live = useIsActivePage();
  const rise = useMotion('rise', 520, 600);
  return (
    <button type="button" className="m12-play" onClick={onPlay} aria-label="播放課務管理平台實際操作影片" style={{
      position: 'absolute', inset: 0, padding: 0, border: 0, cursor: onPlay ? 'pointer' : 'default',
      background: `url(${sandboxPoster}) center / cover no-repeat #0B1220`,
      color: c.paper, fontFamily: 'inherit', textAlign: 'left',
    }}>
      <span style={{
        position: 'absolute', top: 26, left: 28, display: 'inline-flex', alignItems: 'center', gap: 14,
        padding: '10px 20px', borderRadius: 999, background: 'rgba(255, 253, 248, 0.07)',
        border: '1px solid rgba(255, 253, 248, 0.16)', fontSize: 22, ...heavy,
      }}>
        <span style={{ color: tone.dbs.onNavy, letterSpacing: '0.12em' }}>SANDBOX</span>
        <span style={{ color: c.light }}>素菁沙盒</span>
      </span>
      <span style={{
        position: 'absolute', left: 0, right: 0, bottom: 38,
        display: 'flex', justifyContent: 'center', ...rise,
      }}>
        <span className="m12-play-btn" style={{
          display: 'inline-flex', alignItems: 'center', gap: 18, height: 76, padding: '0 34px 0 10px',
          borderRadius: 999, background: tone.dbs.onNavy, color: c.navy,
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.35)',
          animation: live ? 'm12-glow 2.4s ease-out infinite' : 'none',
        }}>
          <span style={{ width: 56, height: 56, borderRadius: '50%', display: 'grid', placeItems: 'center', background: c.navy }}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" style={{ marginLeft: 4 }}>
              <path d="M5 3.5L20 12L5 20.5Z" fill={tone.dbs.onNavy} stroke={tone.dbs.onNavy} strokeWidth="2" strokeLinejoin="round" />
            </svg>
          </span>
          <span style={{ fontSize: 30, lineHeight: 1, ...heavy }}>播放實際操作影片</span>
          <span style={{ width: 2, height: 26, background: 'rgba(10, 58, 103, 0.28)' }} />
          <span style={{ fontSize: 26, lineHeight: 1, fontVariantNumeric: 'tabular-nums', ...heavy }}>{SANDBOX_LENGTH}</span>
        </span>
      </span>
    </button>
  );
}

function ChapterRow({ n, title, current, onPick }: { n: number; title: string; current: number; onPick: (at: number) => void }) {
  const at = CHAPTER_AT[n - 1];
  const on = current === n - 1;
  const rise = useMotion('rise', 300 + n * 60, 480);
  return (
    <button type="button" className="m12-chap" aria-current={on ? 'step' : undefined}
      onClick={(e) => { e.currentTarget.blur(); onPick(at); }}
      style={{
        display: 'grid', gridTemplateColumns: '48px 1fr auto', alignItems: 'center', gap: 14,
        padding: '0 16px', margin: 0, border: 0, borderRadius: 14, cursor: 'pointer', textAlign: 'left',
        fontFamily: 'inherit', color: c.navy,
        background: on ? c.paper : 'transparent',
        boxShadow: on ? '0 8px 22px rgba(154, 104, 16, 0.18)' : 'none', ...rise,
      }}>
      <span style={{ color: tone.dbs.deep, fontSize: 23, letterSpacing: '0.04em', ...heavy }}>{String(n).padStart(2, '0')}</span>
      <span style={{ fontSize: 28, lineHeight: 1.2, ...heavy }}>{title}</span>
      <span style={{
        color: on ? tone.dbs.deep : c.muted, fontSize: 22, fontVariantNumeric: 'tabular-nums', ...bold,
      }}>{on ? '▶ ' : ''}{clock(at)}</span>
    </button>
  );
}

/* —— gooldays IP：唱片角色（依 gooldays 前端 Cast 元件與 castHobbies 的長相畫成簡報內的 SVG） —— */
type Friend = 'main' | 'mint' | 'pinky' | 'tang' | 'grape' | 'oldie' | 'mini';
type Hobby = 'camera' | 'board' | 'paper' | 'deck';
const G_INK = '#111113';
const G_GOLD = '#e0ae32';
const G_PAPER = '#f1efea';
const G_BLUE = '#2a37f5';
const G_YELLOW = '#ffe45c';
const G_RED = '#ff4a26';

type DuoLook = {
  vinyl: string; groove: string; labels: [string, string]; hole: string;
  r: number; lr: number; cx: [number, number]; cy: number;
  mouth: 'smile' | 'flat' | 'wide'; brows: [string, string]; browTone?: string;
};
const DUO: Record<Friend, DuoLook> = {
  main: { vinyl: G_INK, groove: 'rgba(255,255,255,.13)', labels: ['#4b57ff', G_RED], hole: G_PAPER, r: 46, lr: 19, cx: [52, 168], cy: 50, mouth: 'smile', brows: ['M-30 -55Q-4 -70 28 -60', 'M-28 -60Q4 -70 30 -55'] },
  mint: { vinyl: '#1fc98a', groove: 'rgba(17,17,19,.16)', labels: [G_PAPER, G_YELLOW], hole: G_INK, r: 46, lr: 19, cx: [52, 168], cy: 50, mouth: 'smile', brows: ['M-28 -57Q-2 -70 28 -59', 'M-28 -59Q2 -70 28 -57'] },
  pinky: { vinyl: '#ff9bcb', groove: 'rgba(17,17,19,.14)', labels: ['#2a37f5', G_RED], hole: G_PAPER, r: 46, lr: 19, cx: [52, 168], cy: 50, mouth: 'wide', brows: ['M-26 -62Q0 -72 26 -62', 'M-26 -62Q0 -72 26 -62'] },
  tang: { vinyl: '#ffa55c', groove: 'rgba(17,17,19,.15)', labels: [G_INK, G_INK], hole: G_YELLOW, r: 46, lr: 19, cx: [52, 168], cy: 50, mouth: 'wide', brows: ['M-30 -54Q-6 -72 26 -64', 'M-26 -64Q6 -72 30 -54'] },
  grape: { vinyl: '#7b4dff', groove: 'rgba(255,255,255,.2)', labels: [G_YELLOW, '#ff9bcb'], hole: G_INK, r: 46, lr: 19, cx: [52, 168], cy: 50, mouth: 'flat', brows: ['M-28 -60Q0 -62 28 -57', 'M-28 -57Q0 -62 28 -60'] },
  oldie: { vinyl: '#6b4226', groove: 'rgba(255,255,255,.2)', labels: ['#f6e7bd', '#f6e7bd'], hole: '#3b2212', r: 44, lr: 18, cx: [54, 166], cy: 52, mouth: 'smile', brows: ['M-30 -60Q-12 -74 8 -70Q22 -67 30 -58', 'M-30 -58Q-22 -67 -8 -70Q12 -74 30 -60'], browTone: '#b8b2a6' },
  mini: { vinyl: G_INK, groove: 'rgba(255,255,255,.16)', labels: [G_YELLOW, '#1fc98a'], hole: G_INK, r: 33, lr: 19, cx: [66, 154], cy: 62, mouth: 'smile', brows: ['M-20 -42Q-2 -52 20 -44', 'M-20 -44Q2 -52 20 -42'] },
};

const ipCss = `
@keyframes m12-in { 0% { opacity: 0; transform: translateY(60px) scale(.7); } 60% { opacity: 1; transform: translateY(-10px) scale(1.05); } 100% { opacity: 1; transform: none; } }
@keyframes m12-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }
@keyframes m12-hop { 0%, 50%, 100% { transform: translateY(0) scale(1, 1); } 58% { transform: translateY(4px) scale(1.06, .92); } 72% { transform: translateY(-34px) scale(.96, 1.05); } 86% { transform: translateY(0) scale(1.06, .92); } 93% { transform: translateY(0) scale(1, 1); } }
@keyframes m12-nod { 0%, 100% { transform: rotate(0) translateY(0); } 25% { transform: rotate(-6deg) translateY(-3px); } 50% { transform: rotate(0) translateY(2px); } 75% { transform: rotate(6deg) translateY(-3px); } }
@keyframes m12-sway { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
@keyframes m12-spin { to { transform: rotate(360deg); } }
@keyframes m12-blink { 0%, 88%, 100% { transform: scaleY(1); } 92% { transform: scaleY(.08); } }
@keyframes m12-flash { 0%, 70%, 100% { opacity: 0; } 74% { opacity: 1; } 82% { opacity: 0; } }
@keyframes m12-snap { 0%, 66%, 100% { transform: translateY(0) rotate(0); } 70% { transform: translateY(3px) rotate(-3deg); } 78% { transform: translateY(-2px) rotate(1deg); } }
@keyframes m12-specs { 0%, 40%, 100% { transform: translateY(0); } 60%, 80% { transform: translateY(9px); } }
@keyframes m12-bar { 0%, 100% { transform: scaleY(.35); } 50% { transform: scaleY(1); } }
@keyframes m12-page { 0%, 100% { transform: skewY(0); } 50% { transform: skewY(-3deg); } }
@keyframes m12-ride {
  0% { transform: translateX(-120px); opacity: 0; }
  6% { opacity: 1; }
  40% { transform: translateX(240px) translateY(0); }
  47% { transform: translateX(330px) translateY(-80px) rotate(-12deg); }
  54% { transform: translateX(420px) translateY(0) rotate(0); }
  88% { opacity: 1; }
  100% { transform: translateX(720px); opacity: 0; }
}
@keyframes m12-wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes m12-ride-in { from { transform: translateX(-1508px); } to { transform: none; } }
`;

function loop(live: boolean, name: string, ms: number, delay = 0, extra: CSSProperties = {}): CSSProperties {
  return live ? { animation: `m12-${name} ${ms}ms ease-in-out ${delay}ms infinite`, ...extra } : {};
}

/** 一對唱片角色。w 是整對的寬；gaze 是眼珠往哪看（viewBox 的點）；move 是他平常在幹嘛；hobby 是他手上的東西 */
function Duo({ who, w, gaze = [0, 0], move, delay = 0, rim = false, hobby, blink = false, style }: {
  who: Friend; w: number; gaze?: [number, number]; move?: 'bob' | 'hop' | 'nod' | 'sway'; delay?: number;
  rim?: boolean; hobby?: Hobby; blink?: boolean; style?: CSSProperties;
}) {
  const live = useIsActivePage();
  const k = DUO[who];
  const clip = `m12-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const base = k.cy + k.r;
  const sag = k.mouth === 'flat' ? 3 : k.mouth === 'wide' ? 22 : 15;
  const mx0 = k.cx[0] + k.r * 0.4;
  const mx1 = k.cx[1] - k.r * 0.4;
  const my = base - 6;
  const drop = who === 'grape' ? 17 : 0;
  const ms = { bob: 2400, hop: 2300, nod: 900, sway: 1800 };
  const body = move ? loop(live, move, ms[move], delay, { transformBox: 'view-box', transformOrigin: '110px 104px' }) : {};
  const spin = loop(live, 'spin', 6000, 0, { transformBox: 'fill-box', transformOrigin: 'center', animationTimingFunction: 'linear' });
  const lids = blink ? loop(live, 'blink', 4200, delay + 600, { transformBox: 'fill-box', transformOrigin: 'center' }) : {};
  const fill = (s: CSSProperties): CSSProperties => ({ transformBox: 'fill-box', ...s });
  return (
    <svg viewBox="0 -70 220 180" width={w} height={(w * 180) / 220} aria-hidden="true" style={{ display: 'block', overflow: 'visible', ...style }}>
      {hobby === 'board' ? null : <ellipse cx="110" cy="104" rx={who === 'mini' ? 60 : 92} ry="5" fill="rgba(17,17,19,.16)" />}
      <g style={body}>
        {who === 'mint' ? <path d="M2 48C2 -48 218 -48 218 48" fill="none" stroke={G_INK} strokeWidth="9" strokeLinecap="round" /> : null}
        <path d={`M${mx0} ${my}Q110 ${my + sag} ${mx1} ${my}`} fill="none" stroke={G_INK} strokeWidth="4.5" strokeLinecap="round" />
        {k.cx.map((cx, i) => (
          <g key={cx} transform={`translate(${cx} ${k.cy})`}>
            <circle r={k.r} fill={k.vinyl} />
            {rim ? <circle r={k.r - 1} fill="none" stroke="rgba(255,255,255,.28)" strokeWidth="2" /> : null}
            <circle r={k.r * 0.8} fill="none" stroke={k.groove} strokeWidth="1.5" />
            <circle r={k.r * 0.64} fill="none" stroke={k.groove} strokeWidth="1.5" />
            <path d={`M0 ${-k.r * 0.89}A${k.r * 0.89} ${k.r * 0.89} 0 0 1 ${k.r * 0.77} ${-k.r * 0.445}`} fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="3.2" strokeLinecap="round" />
            <g transform={`translate(${gaze[0]} ${gaze[1] + drop})`}>
              <g style={lids}>
                <g style={spin}>
                  <circle r={k.lr} fill={k.labels[i]} />
                  <path d={`M0 ${-k.lr}V0L${k.lr * 0.94} ${-k.lr * 0.34}A${k.lr} ${k.lr} 0 0 0 0 ${-k.lr}Z`} fill="rgba(255,255,255,.34)" />
                </g>
                <circle r={who === 'mini' ? 4.6 : 3.8} fill={k.hole} />
              </g>
            </g>
            {who === 'grape' ? (
              <>
                <clipPath id={`${clip}-${i}`}><circle r={k.r} /></clipPath>
                <g clipPath={`url(#${clip}-${i})`}>
                  <rect x={-k.r} y={-k.r} width={k.r * 2} height={k.r - 6} fill="#5a33cc" />
                </g>
              </>
            ) : null}
            <path d={k.brows[i]} fill="none" stroke={k.browTone ?? G_INK} strokeWidth="9" strokeLinecap="round" />
          </g>
        ))}

        {who === 'mint' ? (
          <>
            <rect x="-12" y="26" width="22" height="48" rx="10" fill={G_INK} />
            <rect x="210" y="26" width="22" height="48" rx="10" fill={G_INK} />
            <rect x="-7" y="36" width="6" height="28" rx="3" fill={G_RED} />
            <rect x="221" y="36" width="6" height="28" rx="3" fill={G_RED} />
          </>
        ) : null}
        {who === 'pinky' ? (
          <g transform="translate(182 -2) rotate(14)">
            <g style={loop(live, 'sway', 700, delay, { transformBox: 'fill-box', transformOrigin: 'center' })}>
              <path d="M0 0L-26 -17Q-32 0 -26 17Z" fill={G_RED} />
              <path d="M0 0L26 -17Q32 0 26 17Z" fill={G_RED} />
              <circle r="7.5" fill={G_YELLOW} />
            </g>
          </g>
        ) : null}
        {who === 'oldie' ? (
          <g fill="none" stroke={G_GOLD} strokeLinecap="round" style={loop(live, 'specs', 5200, delay)}>
            <circle cx="54" cy="52" r="49.5" strokeWidth="5" />
            <circle cx="166" cy="52" r="49.5" strokeWidth="5" />
            <path d="M102 42Q110 34 118 42" strokeWidth="5" />
          </g>
        ) : null}
        {who === 'tang' ? (
          <g transform="translate(46 2) rotate(-16)">
            <g style={loop(live, 'sway', 1100, delay, { transformBox: 'fill-box', transformOrigin: '50% 100%' })}>
              <path d="M-26 0L0 -58L26 0Z" fill={G_INK} />
              <path d="M-17.5 -19L-8.5 -39H8.5L17.5 -19Z" fill={G_YELLOW} />
              <circle cy="-60" r="8" fill={G_RED} />
            </g>
          </g>
        ) : null}

        {hobby === 'camera' ? (
          <g transform="translate(110 73)">
            <g style={loop(live, 'snap', 2600, delay, fill({ transformOrigin: 'center' }))}>
              <rect x="-28" y="-33" width="19" height="14" rx="4" fill={G_YELLOW} stroke={G_INK} strokeWidth="3" />
              <rect x="10" y="-30" width="16" height="11" rx="4" fill={G_RED} stroke={G_INK} strokeWidth="3" />
              <rect x="-36" y="-23" width="72" height="47" rx="10" fill={G_PAPER} stroke={G_INK} strokeWidth="3" />
              <path d="M-36 -8H36" stroke={G_INK} strokeWidth="3" />
              <circle cx="24" cy="-15.5" r="3" fill={G_INK} />
              <circle cy="3" r="17" fill={G_INK} />
              <circle cy="3" r="10.5" fill={G_BLUE} />
              <circle cx="-3.5" cy="-0.5" r="3.4" fill="#fff" />
              <circle cx="-18.5" cy="-26" r="26" fill="rgba(255,255,255,.55)" style={{ opacity: 0, ...loop(live, 'flash', 2600, delay) }} />
              <circle cx="-18.5" cy="-26" r="13" fill="#fff" style={{ opacity: 0, ...loop(live, 'flash', 2600, delay) }} />
            </g>
          </g>
        ) : null}
        {hobby === 'paper' ? (
          <g transform="translate(110 102)">
            <g>
              <path d="M0 -15L-95 -44V47L0 76Z" fill="#f4efe2" stroke={G_INK} strokeWidth="3" strokeLinejoin="round" />
              <path d="M-85.5 -32L-9.5 -8.8V20.3L-85.5 -2.9Z" fill="#bdb8ad" />
              <path d="M-85.5 8L-9.5 31.2M-85.5 19L-9.5 42.2M-85.5 29.9L-9.5 53.1M-85.5 40.8L-38 55.3" fill="none" stroke="#8a857a" strokeWidth="3.4" />
            </g>
            <g style={loop(live, 'page', 3200, delay, { transformBox: 'fill-box', transformOrigin: '0% 50%' })}>
              <path d="M0 -15L95 -44V47L0 76Z" fill="#f4efe2" stroke={G_INK} strokeWidth="3" strokeLinejoin="round" />
              <text transform="translate(9 15) skewY(-17)" fontSize="25" fontWeight="900" fill={G_INK}>好日子</text>
              <path d="M9.5 31.2L85.5 8M9.5 42.2L85.5 19" fill="none" stroke="#8a857a" strokeWidth="3.4" />
              <path d="M9.5 49.4L42.75 39.3V55.7L9.5 65.8Z" fill="#bdb8ad" />
              <path d="M49.4 39.1L85.5 28.1M49.4 50L85.5 39" fill="none" stroke="#8a857a" strokeWidth="3.4" />
            </g>
            <path d="M0 -15V76" stroke={G_INK} strokeWidth="3" strokeLinecap="round" />
          </g>
        ) : null}
        {hobby === 'deck' ? (
          <g transform="translate(110 106)">
            <path d="M-98 -44C-126 -30 -122 -14 -92 -11" fill="none" stroke={G_INK} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M-92 -15H92L104 -3H-104Z" fill="#34343b" stroke={G_INK} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M-104 -3H104V14Q104 20 98 20H-98Q-104 20 -104 14Z" fill={G_INK} />
            <path d="M-100 0H100" stroke="rgba(255,255,255,.16)" strokeWidth="2" />
            <ellipse cx="-62" cy="-9" rx="20" ry="4.6" fill="#4a4a52" />
            <ellipse cx="-62" cy="-9" rx="8" ry="1.9" fill={G_YELLOW} />
            <ellipse cx="62" cy="-9" rx="20" ry="4.6" fill="#4a4a52" />
            <ellipse cx="62" cy="-9" rx="8" ry="1.9" fill={G_RED} />
            <rect x="-22" y="-10.5" width="44" height="3.4" rx="1.7" fill="#17171a" />
            <rect x="-5" y="-13" width="10" height="8" rx="2.5" fill={G_PAPER} stroke={G_INK} strokeWidth="1.5" />
            <circle cx="-78" cy="9" r="5" fill={G_YELLOW} />
            <circle cx="-62" cy="9" r="5" fill={G_PAPER} />
            <path d="M-78 9V5M-62 9L-59 6" stroke={G_INK} strokeWidth="2" strokeLinecap="round" />
            {[50, 60, 70, 80].map((x, i) => (
              <rect key={x} x={x} y="1" width="6" height="14" rx="2" fill={i === 3 ? G_RED : '#1fc98a'}
                style={loop(live, 'bar', 460 + i * 90, i * 110, { transformBox: 'fill-box', transformOrigin: '50% 100%' })} />
            ))}
          </g>
        ) : null}
      </g>
      {hobby === 'board' ? (
        <g transform="translate(110 0)">
          {[-50, 50].map((x) => (
            <g key={x}>
              <path d={`M${x - 8} 107H${x + 8}L${x + 3.5} 116H${x - 3.5}Z`} fill={G_INK} />
              <circle cx={x} cy="116.5" r="8" fill={G_PAPER} stroke={G_INK} strokeWidth="3" />
              <circle cx={x} cy="116.5" r="2.4" fill={G_INK} />
            </g>
          ))}
          <path d="M-82 92Q-72 101.5 -58 101.5H58Q72 101.5 82 92" fill="none" stroke={G_INK} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-82 92Q-72 101.5 -58 101.5H58Q72 101.5 82 92" fill="none" stroke={G_YELLOW} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
    </svg>
  );
}

/* —— 第 5、6 頁：照 gooldays 首頁的兩個場景做（放映廳、怎麼做） —— */
/** 11/25 那份簡報裡我的段落「從呆呆龍到暴龍」從第 37 頁開始 */
const WORKSHOP_URL = 'https://www.egroupai.com/proposals/egroupai/fju-ai-workshop-1125/v/v005#37';
const HALL = '#141b9c';
const LAVENDER = '#d9dcff';
const DRAPE = '#ff4a26';
const DRAPE_DK = '#cf3519';
const DRAPE_HI = '#ff7a57';

const sceneCss = `
@keyframes m12-shut-l { 0%, 38% { transform: translateX(0); } 100% { transform: translateX(-102%); } }
@keyframes m12-shut-r { 0%, 38% { transform: translateX(0); } 100% { transform: translateX(102%); } }
@keyframes m12-swing { 0%, 100% { transform: rotate(4deg); } 50% { transform: rotate(-4deg); } }
@keyframes m12-peek { 0%, 18%, 100% { transform: translateX(0) rotate(0); } 30%, 70% { transform: translateX(-130px) rotate(-6deg); } 76% { transform: translateX(-118px) rotate(-3deg); } }
@keyframes m12-beam { 0%, 100% { opacity: .9; } 47% { opacity: .9; } 50% { opacity: .55; } 53% { opacity: .85; } }
@keyframes m12-orbit { from { offset-distance: 0%; } to { offset-distance: 100%; } }
@keyframes m12-slide-out { from { transform: translateX(0); } to { transform: translateX(280px); } }
@keyframes m12-toss { from { opacity: 0; transform: translate(-260px, -140px) rotate(-60deg) scale(.7); } to { opacity: 1; transform: rotate(var(--r)); } }
@keyframes m12-karaoke { from { background-size: 0% 100%; } 35% { background-size: 100% 100%; } 100% { background-size: 100% 100%; } }
@keyframes m12-toss-in { from { opacity: 0; transform: translate(-240px, -150px) rotate(-38deg) scale(.55); } 70% { opacity: 1; } to { opacity: 1; transform: none; } }
@keyframes m12-train { 0% { transform: translateX(-970px); } 12%, 20% { transform: translateX(-440px); } 32%, 40% { transform: translateX(-20px); } 52%, 60% { transform: translateX(400px); } 72%, 100% { transform: translateX(820px); } }
@keyframes m12-playhead { from { left: 6%; } to { left: 92%; } }
@keyframes m12-clap { 0%, 62%, 100% { transform: rotate(-26deg); } 70% { transform: rotate(0deg); } 78% { transform: rotate(-26deg); } }
@keyframes m12-verb { from { color: rgba(26,34,184,.3); font-variation-settings: "wght" 200; transform: rotate(0); } to { color: #2a37f5; font-variation-settings: "wght" 900; transform: rotate(-3deg); } }
@keyframes m12-zz { 0% { opacity: 0; transform: translate(0, 0) scale(.6); } 25% { opacity: 1; } 100% { opacity: 0; transform: translate(22px, -46px) scale(1.15); } }
@keyframes m12-reel { to { transform: rotate(360deg); } }
`;

/** 場景頁的外框：底色與頁尾（頁尾疊在最上層，不被場景蓋住） */
function Scene({ name, scene, bg, ink, children }: { name: string; scene: string; bg: string; ink: string; children: ReactNode }) {
  return (
    <section data-monthly-page={name} style={{
      width: '100%', height: '100%', position: 'relative', overflow: 'hidden', boxSizing: 'border-box',
      background: bg, color: ink, fontFamily: 'var(--osd-font-body)', fontWeight: 750, fontVariationSettings: '"wght" 750',
    }}>
      <MotionStyles />
      <style>{ipCss + sceneCss}</style>
      {children}
      <Viewfinder scene={scene} name={name} dark={ink !== G_INK} />
      <div style={{ position: 'absolute', inset: 0, zIndex: 20, pointerEvents: 'none' }}>
        <Footer color={ink === G_INK ? 'rgba(17,17,19,.62)' : 'rgba(255,255,255,.75)'} />
      </div>
    </section>
  );
}

/* —— 放映廳的東西（gooldays HallDrapes 的畫法） —— */
function Valance() {
  return (
    <svg viewBox="0 0 1920 66" width="1920" height="66" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, zIndex: 6 }}>
      <defs>
        <pattern id="m12-valance" width="210" height="80" patternUnits="userSpaceOnUse" x="-45">
          <path d="M0 0H210V8Q105 72 0 8Z" fill={DRAPE} />
          <path d="M28 0H52Q64 26 84 41Q48 32 28 0ZM182 0H158Q146 26 126 41Q162 32 182 0Z" fill={DRAPE_HI} />
          <path d="M96 0H114L109 33Q105 37 101 33Z" fill={DRAPE_DK} />
          <path d="M0 8Q105 72 210 8" fill="none" stroke={G_YELLOW} strokeWidth="5" />
          <path d="M-7 0H7L5 22Q0 31 -5 22ZM203 0H217L215 22Q210 31 205 22Z" fill={G_YELLOW} />
        </pattern>
      </defs>
      <rect width="1920" height="66" fill="url(#m12-valance)" />
    </svg>
  );
}

function Curtain({ side }: { side: 'l' | 'r' }) {
  return (
    <svg viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true" style={{
      position: 'absolute', top: 0, [side === 'l' ? 'left' : 'right']: 0, width: 340, height: 1080, zIndex: 5,
      transform: side === 'r' ? 'scaleX(-1)' : undefined,
    }}>
      <path d="M0 0H100C100 72 92 142 41 188C53 226 59 262 57 300H0Z" fill={DRAPE} />
      <path d="M16 0C16 82 24 150 37 187L41 188C30 150 28 82 28 0Z" fill={DRAPE_DK} />
      <path d="M46 0C48 82 46 150 40 188C55 150 61 82 59 0Z" fill={DRAPE_DK} />
      <path d="M75 0C77 70 67 140 41 188C77 144 89 70 87 0Z" fill={DRAPE_DK} />
      <path d="M9 196C13 230 15 266 13 300H21C23 266 21 230 18 196Z" fill={DRAPE_DK} />
      <path d="M30 195C37 230 41 266 39 300H47C49 266 44 230 38 193Z" fill={DRAPE_DK} />
      <path d="M4 0C4 84 10 150 22 184L26 185C16 150 10 84 10 0Z" fill={DRAPE_HI} />
      <path d="M64 0C66 78 58 146 41 187C64 146 71 78 69 0Z" fill={DRAPE_HI} />
      <path d="M23 196C28 230 31 266 29 300H33C35 266 31 230 27 195Z" fill={DRAPE_HI} />
      <path d="M0 293H57.4L57 300H0Z" fill={G_YELLOW} />
      <path d="M0 177C14 184 28 187 43 181L45 194C30 201 14 198 0 191Z" fill={G_YELLOW} />
    </svg>
  );
}

/** 拉開前整片蓋住的布幕：進場時往兩邊拉開 */
function Shutters() {
  const live = useIsActivePage();
  if (!live) return null;
  const panel = (side: 'l' | 'r'): CSSProperties => ({
    position: 'absolute', top: 0, bottom: 0, width: '50.5%', [side === 'l' ? 'left' : 'right']: 0, zIndex: 8,
    background: `repeating-linear-gradient(90deg, ${DRAPE} 0 46px, ${DRAPE_DK} 46px 58px, ${DRAPE} 58px 96px, ${DRAPE_HI} 96px 104px)`,
    borderBottom: `22px solid ${G_YELLOW}`,
    animation: `m12-shut-${side} 1700ms cubic-bezier(.6,0,.2,1) both`,
  });
  return (<><div style={panel('l')} /><div style={panel('r')} /></>);
}

/** 銀幕上的一張龍頭照片（白框、微斜） */
function DragonCard({ src, left, top, tilt }: { src: string; left: number; top: number; tilt: number }) {
  return (
    <div style={{ position: 'absolute', left, top, width: 210, padding: 9, background: '#fffdf7', borderRadius: 4, transform: `rotate(${tilt}deg)`, boxShadow: '0 18px 36px rgba(0,0,0,.45)' }}>
      <img src={src} alt="" style={{ display: 'block', width: '100%', height: 240, objectFit: 'cover' }} />
    </div>
  );
}

/** 銀幕上放的是 11/25 那份簡報裡我的段落：從呆呆龍到暴龍 */
function Screen() {
  const live = useIsActivePage();
  const corner = (pos: CSSProperties, rot: number): ReactNode => (
    <span style={{ position: 'absolute', width: 34, height: 34, borderTop: '3px solid rgba(255,255,255,.55)', borderLeft: '3px solid rgba(255,255,255,.55)', transform: `rotate(${rot}deg)`, ...pos }} />
  );
  return (
    <div style={{
      position: 'absolute', left: 480, top: 136, width: 960, height: 540, zIndex: 2, borderRadius: 16, overflow: 'hidden',
      background: 'radial-gradient(90% 80% at 50% 38%, #1f2547 0%, #0b0e1f 72%)',
      boxShadow: '0 0 0 10px #0d1270, 0 34px 90px rgba(0,0,0,.45)',
      color: '#fff', textAlign: 'center',
    }}>
      {corner({ left: 26, top: 26 }, 0)}
      {corner({ right: 26, top: 26 }, 90)}
      {corner({ right: 26, bottom: 26 }, 180)}
      {corner({ left: 26, bottom: 26 }, 270)}
      <div style={{ position: 'absolute', left: 70, top: 34, display: 'flex', alignItems: 'center', gap: 10, fontSize: 18, letterSpacing: '0.14em', opacity: 0.8, ...heavy }}>
        <span style={{ width: 11, height: 11, borderRadius: 99, background: G_RED, ...(live ? { animation: 'm12-pulse 1.4s ease-in-out infinite' } : {}) }} />
        REC　Gooldays
      </div>
      <div style={{ position: 'absolute', right: 70, top: 34, fontSize: 18, letterSpacing: '0.1em', opacity: 0.6, ...heavy }}>11 / 25</div>
      {/* 我那一段的標題卡：從呆呆龍到暴龍 */}
      <DragonCard src={dragonDumb} left={62} top={118} tilt={-6} />
      <DragonCard src={dragonFierce} left={690} top={104} tilt={5} />
      <div style={{ position: 'absolute', left: 290, width: 380, top: 78, textAlign: 'center' }}>
        <div style={{ fontSize: 34, lineHeight: 1.2, opacity: 0.9, ...heavy }}>從</div>
        <div style={{ fontSize: 100, lineHeight: 1.08, textShadow: '0 4px 24px rgba(0,0,0,.5)', ...heavy }}>呆呆龍</div>
        <div style={{ fontSize: 34, lineHeight: 1.2, opacity: 0.9, ...heavy }}>到</div>
        <div style={{ display: 'inline-block', marginTop: 4, padding: '0 22px', background: G_YELLOW, color: G_INK, fontSize: 100, lineHeight: 1.12, ...heavy }}>暴龍</div>
      </div>
      {/* 我的照片：跟 11/25 那一頁一樣，晚一點貼到標題正中間 */}
      <div style={{ position: 'absolute', left: 360, top: 96, width: 240, padding: '10px 10px 0', background: '#fffdf7', borderRadius: 4, transform: 'rotate(-3deg)', boxShadow: '0 22px 44px rgba(0,0,0,.55)', zIndex: 2, ...(live ? { animation: 'm12-in 620ms cubic-bezier(.3,1.4,.5,1) 2200ms both' } : {}) }}>
        <img src={meTeammate} alt="" style={{ display: 'block', width: '100%', height: 170, objectFit: 'cover', objectPosition: '50% 30%' }} />
        <div style={{ padding: '7px 0 9px', color: G_INK, fontSize: 15, textAlign: 'center', ...heavy }}>4+1 碩士畢業・上班第 4 個月</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center' }}>
      <a href={WORKSHOP_URL} target="_blank" rel="noreferrer" style={{
        display: 'inline-flex', alignItems: 'center', gap: 14, padding: '10px 24px',
        background: '#ffe600', color: G_INK, borderRadius: 6, textDecoration: 'none', fontSize: 26, ...heavy,
      }}>
        <span style={{ width: 40, height: 40, borderRadius: 99, background: G_RED, display: 'grid', placeItems: 'center', color: '#fff', fontSize: 18 }}>▶</span>
        看我的段落 ↗
      </a>
      </div>
    </div>
  );
}

/** 放映機：歐歐坐上去，兩張唱片就是片盤（gooldays 放映廳那一台的意思） */
function Projector() {
  const live = useIsActivePage();
  return (
    <div style={{ position: 'absolute', left: 236, top: 716, width: 260, height: 250, zIndex: 7 }}>
      <div style={{
        position: 'absolute', left: 150, top: -160, width: 760, height: 330, transformOrigin: '0% 100%',
        clipPath: 'polygon(0% 100%, 100% 0%, 100% 30%)',
        background: 'linear-gradient(60deg, rgba(255,244,200,.5), rgba(255,244,200,0) 85%)',
        ...(live ? { animation: 'm12-beam 3.2s steps(1, end) infinite' } : {}),
      }} />
      <svg viewBox="0 0 260 150" width="260" height="150" style={{ position: 'absolute', left: 0, top: 100, overflow: 'visible' }}>
        <rect x="14" y="22" width="200" height="100" rx="16" fill={G_PAPER} stroke={G_INK} strokeWidth="5" />
        <rect x="14" y="22" width="200" height="22" rx="10" fill={G_YELLOW} stroke={G_INK} strokeWidth="5" />
        <circle cx="60" cy="84" r="9" fill={G_RED} stroke={G_INK} strokeWidth="4" />
        <circle cx="90" cy="84" r="9" fill={G_PAPER} stroke={G_INK} strokeWidth="4" />
        <path d="M214 56L248 44V92L214 82Z" fill={G_INK} />
        <circle cx="250" cy="68" r="12" fill="#cfd4ff" stroke={G_INK} strokeWidth="4" />
        <rect x="40" y="122" width="22" height="20" rx="4" fill={G_INK} />
        <rect x="166" y="122" width="22" height="20" rx="4" fill={G_INK} />
      </svg>
      <div style={{ position: 'absolute', left: 4, top: -16 }}>
        <Duo who="main" w={220} gaze={[9, -6]} blink move="bob" />
      </div>
    </div>
  );
}

/** 樂樂用兩張唱片夾著布幕的拉繩掛著，整條像鐘擺一樣晃 */
function CordRider() {
  const live = useIsActivePage();
  return (
    <div style={{
      position: 'absolute', left: 168, top: 40, width: 200, height: 560, zIndex: 7, transformOrigin: '100px 0',
      ...(live ? { animation: 'm12-swing 2.8s ease-in-out infinite' } : {}),
    }}>
      <span style={{ position: 'absolute', left: 97, top: 0, width: 6, height: 520, borderRadius: 3, background: G_YELLOW }} />
      <span style={{ position: 'absolute', left: 84, top: 508, width: 32, height: 52, borderRadius: '8px 8px 16px 16px', background: G_YELLOW, boxShadow: 'inset 0 -10px 0 rgba(17,17,19,.18)' }} />
      <div style={{ position: 'absolute', left: 0, top: 300 }}>
        <Duo who="mint" w={200} gaze={[9, 3]} blink delay={300} />
      </div>
    </div>
  );
}

const Workshop: Page = () => {
  const live = useIsActivePage();
  const title = useMotion('rise', 1100, 600);
  const chips = useMotion('rise', 1250, 600);
  return (
    <Scene name="輔大放映廳" scene="02" bg={HALL} ink="#fff">
      <Screen />
      {/* 阿古躲在右邊布幕後面，時不時探出頭看銀幕 */}
      <div style={{ position: 'absolute', left: 1660, top: 380, zIndex: 4, ...(live ? { animation: 'm12-peek 5.6s ease-in-out 1.6s infinite' } : { transform: 'translateX(-130px) rotate(-6deg)' }) }}>
        <Duo who="oldie" w={230} gaze={[-9, -2]} />
      </div>
      <Curtain side="l" />
      <Curtain side="r" />
      <Valance />
      <CordRider />
      <Projector />

      <div style={{ position: 'absolute', left: 520, width: 940, top: 716, zIndex: 7, textAlign: 'center' }}>
        <h1 style={{ margin: 0, fontFamily: 'var(--osd-font-display)', fontSize: 74, lineHeight: 1.1, whiteSpace: 'nowrap', color: G_PAPER, ...heavy, ...title }}>輔大大學部 AI Workshop</h1>
        <div style={{ marginTop: 22, display: 'flex', justifyContent: 'center', gap: 16, fontSize: 28, ...chips }}>
          <span style={{ padding: '8px 22px', borderRadius: 999, border: '2px solid rgba(241,239,234,.6)', color: G_PAPER, ...heavy }}>Gooldays</span>
          <span style={{ padding: '8px 22px', borderRadius: 999, border: '2px solid rgba(241,239,234,.6)', color: G_PAPER, ...heavy }}>11 / 25</span>
          <span style={{ padding: '8px 22px', borderRadius: 999, background: G_YELLOW, color: G_INK, ...heavy }}>✓ 完成</span>
        </div>
      </div>

      {/* 咔咔在台下，舉著相機拍台上 */}
      <div style={{ position: 'absolute', left: 1470, top: 800, zIndex: 7 }}>
        <Duo who="pinky" w={250} gaze={[-9, -8]} hobby="camera" move="bob" />
      </div>
      <Shutters />
    </Scene>
  );
};

/* —— 怎麼做那一段的東西：大圓盤、雲霄飛車、剪輯時間軸、場記板 —— */
function Wheel({ cx, cy, r, label }: { cx: number; cy: number; r: number; label: string }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={G_INK} />
      <circle cx={cx} cy={cy} r={r * 0.74} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={r * 0.07} />
      <circle cx={cx} cy={cy} r={r * 0.44} fill={label} />
      <circle cx={cx} cy={cy} r={r * 0.1} fill={G_PAPER} />
    </g>
  );
}

/* —— 沙盒：課務管理平台實際操作影片（沿用 11/30 週會的影片），右側章節可直接跳到該段 —— */
const Sandbox: Page = () => {
  const live = useIsActivePage();
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [current, setCurrent] = useState(-1);
  const board = useMotion('rise', 160);
  const aside = useMotion('rise', 240);

  useEffect(() => {
    if (!live) {
      setStarted(false);
      setCurrent(-1);
    }
  }, [live]);

  const play = (at?: number) => {
    const v = video.current;
    if (!v) return;
    if (at !== undefined) {
      v.currentTime = at;
      setCurrent(CHAPTER_AT.findIndex((x) => x === at));
    }
    setStarted(true);
    void v.play().catch(() => undefined);
  };

  const track = (sec: number) => {
    let i = -1;
    CHAPTER_AT.forEach((at, k) => { if (sec >= at - 0.05) i = k; });
    setCurrent((prev) => (prev === i ? prev : i));
  };

  return (
    <Frame section="沙盒" title="素菁沙盒" note="課務管理平台 · 實際操作" accent={c.goldDeep}>
      <div style={{ display: 'grid', gridTemplateColumns: '1080px 1fr', gridTemplateRows: '660px', gap: 26, height: 660, marginTop: 44 }}>
        <article style={{
          padding: 12, boxSizing: 'border-box', background: c.navy, borderRadius: 28,
          boxShadow: '0 24px 60px rgba(10, 58, 103, 0.22)', ...board,
        }}>
          <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 18, overflow: 'hidden', background: '#0B1220' }}>
            {live ? (
              <video
                ref={video}
                src={sandboxVideo}
                poster={sandboxPoster}
                controls={started}
                playsInline
                preload="metadata"
                onPlay={() => setStarted(true)}
                onEnded={() => setStarted(false)}
                onTimeUpdate={(e) => track(e.currentTarget.currentTime)}
                style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain', background: '#0B1220' }}
              >
                您的瀏覽器不支援影片播放。
              </video>
            ) : null}
            {started ? null : <PlayCover onPlay={live ? () => play() : undefined} />}
          </div>
        </article>
        <aside style={{
          padding: '28px 26px 26px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column',
          background: tone.dbs.soft, borderRadius: 28, ...aside,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '0 16px' }}>
            <span style={{ color: tone.dbs.deep, fontSize: 26, letterSpacing: '0.08em', ...heavy }}>章節</span>
            <span style={{ color: c.muted, fontSize: 22, ...bold }}>點一下跳到該段</span>
          </div>
          <div style={{ flex: 1, minHeight: 0, marginTop: 12, display: 'grid', gridTemplateRows: 'repeat(9, minmax(0, 1fr))', gap: 2 }}>
            <ChapterRow n={1} title="跟課程顧問聊需求" current={current} onPick={play} />
            <ChapterRow n={2} title="初步講綱" current={current} onPick={play} />
            <ChapterRow n={3} title="申請書與送出" current={current} onPick={play} />
            <ChapterRow n={4} title="規劃師審核、送到 Info" current={current} onPick={play} />
            <ChapterRow n={5} title="派課" current={current} onPick={play} />
            <ChapterRow n={6} title="講師接課" current={current} onPick={play} />
            <ChapterRow n={7} title="詳細講綱" current={current} onPick={play} />
            <ChapterRow n={8} title="教材審核" current={current} onPick={play} />
            <ChapterRow n={9} title="成員管理" current={current} onPick={play} />
          </div>
        </aside>
      </div>
    </Frame>
  );
};

/* ================================================================
 * 電影感：每一頁都是一場戲（SCENE），有取景框、REC、跑動的時間碼。
 * gooldays 那一段的換頁照 gooldays 官網四種換頁的意思做（唱片轉開、雙色接縫、布幕、場記板、電視開機），
 * 但做得更大：轉場本身是 SlideTransition（新頁用 clip-path／位移蓋進來），蓋進來之後由頁面上的那一層接著演完。
 * ================================================================ */
const filmCss = `
@property --m12-hole { syntax: '<length>'; inherits: false; initial-value: 0px; }
@keyframes m12-rec { 0%, 100% { opacity: 1; } 50% { opacity: .15; } }
@keyframes m12-burns { from { transform: scale(1.14) translate(1.2%, 1.4%); } to { transform: scale(1.02) translate(0, 0); } }
@keyframes m12-hole { from { --m12-hole: 80px; } to { --m12-hole: 1500px; } }
@keyframes m12-discspin { from { transform: rotate(0deg); } to { transform: rotate(600deg); } }
@keyframes m12-gone { to { opacity: 0; visibility: hidden; } }
@keyframes m12-out { to { opacity: 0; } }
@keyframes m12-roll-in { from { transform: translateX(-1300px) rotate(-40deg); } to { transform: none; } }
@keyframes m12-roll-out { from { transform: none; } to { transform: translateX(1500px) rotate(20deg); } }
@keyframes m12-split-up { to { transform: translateY(-101%); } }
@keyframes m12-split-down { to { transform: translateY(101%); } }
@keyframes m12-skate { from { transform: translateX(-320px); } to { transform: translateX(2200px); } }
@keyframes m12-plane { 0% { transform: translate(0, 0) rotate(-6deg); opacity: 0; } 12% { opacity: 1; } 100% { transform: translate(1500px, -300px) rotate(-16deg); opacity: 1; } }
@keyframes m12-flash { 0%, 100% { opacity: 0; } 25% { opacity: 1; } }
@keyframes m12-drop-out { to { transform: translateY(118%) rotate(5deg); } }
@keyframes m12-scan-out { from { opacity: .9; } to { opacity: 0; } }
@keyframes m12-sweep { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes m12-num { 0% { opacity: 0; transform: scale(1.5); } 14% { opacity: 1; transform: scale(1); } 86% { opacity: 1; } 100% { opacity: 0; } }
@keyframes m12-grain { 0% { transform: translate(0, 0); } 25% { transform: translate(-3%, 2%); } 50% { transform: translate(2%, -3%); } 75% { transform: translate(-2%, 3%); } 100% { transform: translate(0, 0); } }
@keyframes m12-leak { 0%, 100% { opacity: 0; transform: translateX(-12%); } 50% { opacity: .5; transform: translateX(12%); } }
@keyframes m12-light { 0% { color: rgba(42, 55, 245, .16); transform: scale(.92); } 60% { color: #2a37f5; transform: scale(1.08); } 100% { color: #2a37f5; transform: scale(1); } }
@keyframes m12-ring { 0% { box-shadow: 0 0 0 0 rgba(42, 55, 245, .45); } 100% { box-shadow: 0 0 0 44px rgba(42, 55, 245, 0); } }
@keyframes m12-orbit { from { offset-distance: 0%; } to { offset-distance: 100%; } }
@keyframes m12-slide-out { from { transform: translateX(0); } to { transform: translateX(230px); } }
@keyframes m12-toss { from { opacity: 0; transform: translate(-260px, -140px) rotate(-60deg) scale(.7); } to { opacity: 1; transform: rotate(var(--r)); } }
@keyframes m12-karaoke { from { background-size: 0% 100%; } 35% { background-size: 100% 100%; } 100% { background-size: 100% 100%; } }
@keyframes m12-toss-in { from { opacity: 0; transform: translate(-240px, -150px) rotate(-38deg) scale(.55); } 70% { opacity: 1; } to { opacity: 1; transform: none; } }
@keyframes m12-train { 0% { transform: translateX(-970px); } 12%, 20% { transform: translateX(-440px); } 32%, 40% { transform: translateX(-20px); } 52%, 60% { transform: translateX(400px); } 72%, 100% { transform: translateX(820px); } }
@keyframes m12-static { 0% { background-position: 0 0, 0 0; } 100% { background-position: 37px 61px, 0 9px; } }
@keyframes m12-tune { 0% { opacity: 1; } 100% { opacity: 0; } }
`;

const MONO = 'ui-monospace, "Cascadia Mono", Consolas, monospace';
const pad2 = (n: number) => String(n).padStart(2, '0');

/** 時間碼：這一場戲開始之後一格一格往上跳（24 格一秒）；縮圖裡停在這一場的開頭 */
function Timecode({ scene }: { scene: number }) {
  const live = useIsActivePage();
  const [frames, setFrames] = useState(0);
  useEffect(() => {
    if (!live) { setFrames(0); return; }
    const t0 = performance.now();
    const id = window.setInterval(() => setFrames(Math.floor((performance.now() - t0) / (1000 / 24))), 1000 / 24);
    return () => window.clearInterval(id);
  }, [live]);
  const total = frames + scene * 24 * 60 + 7 * 24;
  return <span>{pad2(Math.floor(total / 86400) % 24)}:{pad2(Math.floor(total / 1440) % 60)}:{pad2(Math.floor(total / 24) % 60)}:{pad2(total % 24)}</span>;
}

function Corner({ pos, color }: { pos: CSSProperties; color: string }) {
  return <span style={{ position: 'absolute', width: 54, height: 54, borderColor: color, borderStyle: 'solid', borderWidth: 0, ...pos }} />;
}

/** 取景框：四個角、REC、這一場的名字、時間碼 */
function Viewfinder({ scene, name, dark = false }: { scene: string; name: string; dark?: boolean }) {
  const live = useIsActivePage();
  const color = dark ? 'rgba(255,255,255,.78)' : 'rgba(17,17,19,.42)';
  const text = dark ? 'rgba(255,255,255,.9)' : 'rgba(17,17,19,.58)';
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 45, pointerEvents: 'none', fontFamily: MONO }}>
      <Corner color={color} pos={{ left: 34, top: 30, borderLeftWidth: 3, borderTopWidth: 3 }} />
      <Corner color={color} pos={{ right: 34, top: 30, borderRightWidth: 3, borderTopWidth: 3 }} />
      <Corner color={color} pos={{ left: 34, bottom: 30, borderLeftWidth: 3, borderBottomWidth: 3 }} />
      <Corner color={color} pos={{ right: 34, bottom: 30, borderRightWidth: 3, borderBottomWidth: 3 }} />
      <div style={{ position: 'absolute', left: 104, top: 40, display: 'flex', alignItems: 'center', gap: 16, color: text, fontSize: 19, letterSpacing: '0.14em', ...heavy }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9, color: '#ff4a26' }}>
          <span style={{ width: 12, height: 12, borderRadius: 99, background: '#ff4a26', animation: live ? 'm12-rec 1.2s steps(1) infinite' : undefined }} />REC
        </span>
        <span>SCENE {scene} ・ {name}</span>
      </div>
      <div style={{ position: 'absolute', right: 104, top: 40, color: text, fontSize: 19, letterSpacing: '0.1em', fontVariantNumeric: 'tabular-nums', ...heavy }}>
        <Timecode scene={Number(scene)} />
      </div>
    </div>
  );
}

/* —— 轉場：新頁怎麼蓋進來（舊頁原地不動，等新頁蓋滿） —— */
const hold = (ms: number) => ({ duration: ms, easing: 'linear', keyframes: [{ opacity: 1 }, { opacity: 1 }] });

/** 布幕：兩邊往中間拉上（接著布幕再拉開） */
const CURTAIN_IN: SlideTransition = {
  duration: 480,
  exit: hold(480),
  enter: { duration: 480, easing: 'cubic-bezier(.7,0,.3,1)', keyframes: [{ clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)' }] },
};
/* —— 封面 —— */
const Cover: Page = () => {
  const line = useMotion('fade', 260, 600);
  const date = useMotion('rise', 140, 640);
  const title = useMotion('rise', 280, 640);
  const name = useMotion('rise', 440, 640);
  return (
    <section style={{ ...base, display: 'grid', placeItems: 'center' }}>
      <MotionStyles />
      <div style={{ position: 'absolute', left: 126, top: 96, display: 'flex', alignItems: 'center', gap: 16, ...line }}>
        <span style={{ width: 56, height: 7, borderRadius: 99, background: c.coral }} />
        <span style={{ color: c.muted, fontSize: 32, letterSpacing: '0.1em', ...heavy }}>MONTHLY REPORT</span>
      </div>
      <div style={{ textAlign: 'center' }}>
        <div style={{ color: c.navy, fontSize: 120, lineHeight: 1, letterSpacing: '-0.015em', ...heavy, ...date }}>2026 / 12</div>
        <h1 style={{ margin: '28px 0 0', color: c.navy, fontSize: 152, lineHeight: 1.06, letterSpacing: '-0.02em', ...heavy, ...title }}>月會報告</h1>
        <div style={{ marginTop: 38, color: '#456882', fontSize: 32, letterSpacing: '0.18em', ...heavy, ...name }}>Shelly</div>
      </div>
      <Footer />
    </section>
  );
};

Cover.transition = {
  duration: 280,
  exit: { duration: 160, easing: EASE_IN, keyframes: [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-6px)' }] },
  enter: { duration: 280, delay: 100, easing: EASE_OUT, keyframes: [{ opacity: 0, transform: 'translateY(12px)', filter: 'blur(4px)' }, { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' }] },
};

/* —— gooldays 進度：剪片與流程 UI / UX 優化（沿用 11/30 週會那一頁） —— */
/** 一節車廂（gooldays HillTrain 的 Car）：tag 寫在車斗上，nose 是火車頭 */
function Car({ tub, label, tag, nose }: { tub: string; label: string; tag?: string; nose?: boolean }) {
  return (
    <svg viewBox="0 0 140 100" width="150" height="107" style={{ position: 'absolute', left: 0, bottom: 0, overflow: 'visible' }}>
      <rect x="-11" y="74" width="20" height="5.5" rx="2.75" fill={G_INK} />
      {nose ? (
        <>
          <path d="M118 44H132C150 44 162 58 162 72V78H118Z" fill={tub} />
          <path d="M132 50C142 50 150 56 153 64" stroke="rgba(255,255,255,0.4)" strokeWidth="5" strokeLinecap="round" fill="none" />
          <circle cx="150" cy="68" r="7" fill={G_YELLOW} stroke={G_INK} strokeWidth="3" />
        </>
      ) : null}
      <rect x="9" y="44" width="122" height="34" rx="11" fill={tub} />
      <rect x="9" y="44" width="122" height="10" rx="5" fill="rgba(255,255,255,0.3)" />
      {tag ? <text x="70" y="72" textAnchor="middle" fontSize="19" fontWeight="900" fill={G_PAPER} style={{ fontVariationSettings: '"wght" 900' }}>{tag}</text> : null}
      <rect x="5" y="72" width="130" height="8" rx="4" fill={G_INK} />
      <Wheel cx={36} cy={86} r={13.5} label={label} />
      <Wheel cx={104} cy={86} r={13.5} label={label} />
    </svg>
  );
}

const TRACK = { cx: 1330, cy: 545, r: 330 };
const TRACK_PATH = `path("M ${TRACK.cx - TRACK.r} ${TRACK.cy} A ${TRACK.r} ${TRACK.r} 0 1 1 ${TRACK.cx + TRACK.r} ${TRACK.cy} A ${TRACK.r} ${TRACK.r} 0 1 1 ${TRACK.cx - TRACK.r} ${TRACK.cy}")`;
const LAP_MS = 24000;
/** 車頭一開始在圈上的位置：0 是圓的最左邊，往上順時針跑；每跑四分之一圈，中間就換下一步 */
const RIDE_FRONT = 0.002;

/** 沿著圓盤外圈跑的一節：at 是一開始在圈上的位置（0～1），anchor 是哪一點踩在線上 */
function OnTrack({ at, w, h, anchor = '50% 100%', children }: { at: number; w: number; h: number; anchor?: string; children: ReactNode }) {
  const live = useIsActivePage();
  // 位置換回 0～1：車頭在圈的起點附近時，後面幾節是負的；負的延遲會變成正的，那幾節開動前會全部擠在起點
  const a = ((at % 1) + 1) % 1;
  return (
    <div style={{
      position: 'absolute', left: 0, top: 0, width: w, height: h, zIndex: 4,
      offsetPath: TRACK_PATH, offsetAnchor: anchor, offsetRotate: 'auto', offsetDistance: `${a * 100}%`,
      ...(live ? { animation: `m12-orbit ${LAP_MS}ms linear ${-a * LAP_MS}ms infinite` } : {}),
    } as CSSProperties}>{children}</div>
  );
}

function Rider({ children }: { children: ReactNode }) {
  return <div style={{ position: 'absolute', left: 10, top: 0 }}>{children}</div>;
}

/** 品質、壓力、資安：做成三張車票，顏色和圖示對應火車上那三節車廂 */
const TICKETS: { label: string; no: string; color: string; tilt: number; icon: ReactNode }[] = [
  {
    label: '品質', no: '第 1 節', color: G_INK, tilt: -3,
    icon: (
      <>
        <path d="M20 4L24.5 8.5H31.5V15.5L36 20L31.5 24.5V31.5H24.5L20 36L15.5 31.5H8.5V24.5L4 20L8.5 15.5V8.5H15.5Z" fill={G_YELLOW} />
        <path d="M13.5 20.5L18 25L27 15.5" fill="none" stroke={G_INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  {
    label: '壓力', no: '第 2 節', color: G_BLUE, tilt: 2,
    icon: (
      <>
        <path d="M6 28A14 14 0 0 1 34 28" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <path d="M20 28L28 17" stroke={G_YELLOW} strokeWidth="4" strokeLinecap="round" />
        <circle cx="20" cy="28" r="3.5" fill="#fff" />
      </>
    ),
  },
  {
    label: '資安', no: '第 3 節', color: '#35c98b', tilt: -1.5,
    icon: (
      <>
        <path d="M12 18V13A8 8 0 0 1 28 13V18" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <rect x="8" y="17" width="24" height="18" rx="5" fill="#fff" />
        <circle cx="20" cy="25" r="3" fill={'#35c98b'} />
        <path d="M20 26V30" stroke={'#35c98b'} strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
];

function Ticket({ label, no, color, tilt, icon, order }: { label: string; no: string; color: string; tilt: number; icon: ReactNode; order: number }) {
  const live = useIsActivePage();
  const pop: CSSProperties = live ? { animation: `m12-in 640ms cubic-bezier(.3,1.4,.5,1) ${820 + order * 130}ms both` } : {};
  return (
    <div style={{ transform: `rotate(${tilt}deg)` }}>
      <div style={{
        display: 'flex', alignItems: 'stretch', height: 92, borderRadius: 14, overflow: 'hidden',
        background: '#fffdf7', border: `3px solid ${G_INK}`, boxShadow: `5px 6px 0 ${G_INK}`, ...pop,
      }}>
        <span style={{ width: 70, display: 'grid', placeItems: 'center', background: color, borderRight: `3px dashed ${G_INK}` }}>
          <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">{icon}</svg>
        </span>
        <span style={{ padding: '0 26px 0 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <span style={{ fontSize: 15, letterSpacing: '0.14em', color: 'rgba(17,17,19,.5)', ...heavy }}>{no}</span>
          <span style={{ fontSize: 40, lineHeight: 1.1, color: G_INK, ...heavy }}>{label}</span>
        </span>
      </div>
    </div>
  );
}

/* —— 中間那張唱片跟著列車演「丟 → 說 → 聽 → 看」：車頭每跑四分之一圈（6 秒）換下一步，一直循環。
 *     拿同一支真的作品從頭走一次（官網上的〈阿母的窗〉：故事與歌詞照頻道公開的說明，畫面是那支 MV 的畫格）。
 *     外框是同一張卡片，只換卡片裡的內容，換步驟的時候不跳。 —— */
function StepChip({ verb, on }: { verb: string; on: boolean }) {
  return (
    <span style={{
      position: 'relative', width: 60, height: 60, borderRadius: '50%', boxSizing: 'border-box', display: 'grid', placeItems: 'center',
      border: `4px solid ${G_INK}`, background: on ? G_BLUE : '#fffdf7', color: on ? '#fff' : G_BLUE, fontSize: 30,
      boxShadow: on ? `3px 4px 0 ${G_INK}` : 'none', transform: on ? 'translateY(-4px) scale(1.12)' : 'none', transition: 'all 280ms cubic-bezier(.3,1.4,.5,1)', ...heavy,
    }}>
      {verb}
      <span style={{ position: 'absolute', right: -9, top: -9, width: 24, height: 24, borderRadius: '50%', background: '#1fa87a', border: `2px solid ${G_INK}`, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 13 }}>✓</span>
    </span>
  );
}

/** 丟：這一家人丟進相簿的照片 */
function ExPhoto({ src, delay }: { src: string; delay: number }) {
  const live = useIsActivePage();
  return <span style={{ borderRadius: 8, background: `url(${src}) center / cover`, border: `3px solid ${G_INK}`, boxShadow: '0 8px 16px rgba(17,17,19,.2)', ...(live ? { animation: `m12-toss-in 760ms cubic-bezier(.2,.9,.3,1.12) ${delay}ms both` } : {}) }} />;
}

/** 聽：歌詞的一段（段落＋那一段的第一句） */
function ExLyric({ part, text, hot = false }: { part: string; text: string; hot?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <span style={{ flexShrink: 0, width: 58, padding: '3px 0', borderRadius: 6, background: hot ? G_RED : 'rgba(17,17,19,.1)', color: hot ? '#fff' : 'rgba(17,17,19,.6)', fontSize: 17, textAlign: 'center', ...heavy }}>{part}</span>
      <span style={{ fontSize: 28, lineHeight: 1.3, color: G_INK, padding: '0 6px', background: hot ? G_YELLOW : 'transparent', borderRadius: 6, ...heavy }}>{text}</span>
    </div>
  );
}

/** 聽：詞看過之後做成的歌——播放鍵、音波、片長 */
function SongBar() {
  const live = useIsActivePage();
  const enter: CSSProperties = live ? { animation: `m12-rise 520ms ${EASE_OUT} 1400ms both` } : {};
  return (
    <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 12, padding: '8px 14px', borderRadius: 12, background: G_INK, color: '#fff', ...enter }}>
      <span style={{ width: 34, height: 34, flexShrink: 0, borderRadius: '50%', background: G_RED, display: 'grid', placeItems: 'center', fontSize: 14 }}>▶</span>
      <span style={{ flexShrink: 0, fontSize: 18, ...heavy }}>做成歌</span>
      <span style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 3, height: 30 }}>
        <SongWave d={0} /><SongWave d={90} /><SongWave d={180} /><SongWave d={270} /><SongWave d={60} /><SongWave d={150} /><SongWave d={240} /><SongWave d={30} />
        <SongWave d={120} /><SongWave d={210} /><SongWave d={300} /><SongWave d={45} /><SongWave d={135} /><SongWave d={225} /><SongWave d={15} /><SongWave d={105} />
      </span>
      <span style={{ flexShrink: 0, fontFamily: MONO, fontSize: 16, opacity: 0.8, ...heavy }}>4:17</span>
    </div>
  );
}

function SongWave({ d }: { d: number }) {
  const live = useIsActivePage();
  return <i style={{ flex: 1, height: '100%', borderRadius: 2, background: G_YELLOW, transformOrigin: '50% 50%', ...(live ? { animation: `m12-bar ${480 + (d % 5) * 60}ms ease-in-out ${d}ms infinite` } : { transform: 'scaleY(.5)' }) }} />;
}

/** 看：時間軸上的一段片子 */
function ExClip({ src, w }: { src: string; w: number }) {
  return <span style={{ width: w, flexShrink: 0, height: '100%', borderRadius: 4, border: `2px solid ${G_INK}`, background: `url(${src}) center / cover` }} />;
}

function ExampleCard({ k }: { k: number }) {
  const live = useIsActivePage();
  const swap: CSSProperties = live ? { animation: `m12-rise 420ms ${EASE_OUT} both` } : {};
  return (
    <div style={{ position: 'absolute', left: TRACK.cx - 236, top: TRACK.cy - 178, width: 472, height: 322, zIndex: 3, boxSizing: 'border-box', padding: '14px 18px 18px', borderRadius: 18, background: '#fffdf7', border: `4px solid ${G_INK}`, boxShadow: `7px 8px 0 ${G_INK}` }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '2px dashed rgba(17,17,19,.2)' }}>
        <span style={{ fontSize: 26, color: G_INK, ...heavy }}><span style={{ color: 'rgba(17,17,19,.5)', fontSize: 18, marginRight: 8 }}>範例</span>阿母的窗</span>
        <span style={{ fontFamily: MONO, fontSize: 16, letterSpacing: '0.08em', color: 'rgba(17,17,19,.5)', ...heavy }}>寫給媽媽的台語歌 ・ 4:17</span>
      </div>
      <div key={k} style={{ position: 'absolute', left: 18, right: 18, top: 64, bottom: 18, ...swap }}>
        {k === 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 12, height: '100%' }}>
            <ExPhoto delay={150} src={workRide} />
            <ExPhoto delay={650} src={workLake} />
            <ExPhoto delay={1150} src={workSelfie} />
            <ExPhoto delay={1650} src={workDinner} />
          </div>
        ) : null}
        {k === 1 ? (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <p style={{ margin: 0, fontSize: 28, lineHeight: 1.5, color: G_INK, ...heavy }}>
              <span style={{ color: G_BLUE, fontSize: 40, lineHeight: 0, marginRight: 4 }}>“</span>一群子女帶著九十歲的阿母搭高鐵出門，走過半個台灣——這一次，換她做主角。
            </p>
            <span style={{ marginTop: 'auto', height: 72, borderRadius: 8, border: `3px solid ${G_INK}`, background: `url(${workTrain}) center / cover` }} />
          </div>
        ) : null}
        {k === 2 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, height: '100%' }}>
            <ExLyric part="主歌" text="南港車頭 人來人去" />
            <ExLyric part="副歌" text="阿母的窗 日頭照入來" hot />
            <ExLyric part="主歌" text="日月潭的水 閃閃照" />
            <SongBar />
          </div>
        ) : null}
        {k === 3 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, height: '100%' }}>
            <div style={{ position: 'relative', flex: 1, borderRadius: 8, border: `3px solid ${G_INK}`, background: `url(${workGrandma}) center 30% / cover` }}>
              <span style={{ position: 'absolute', left: 8, top: 8, padding: '2px 10px', borderRadius: 6, background: G_RED, color: '#fff', fontFamily: MONO, fontSize: 14, letterSpacing: '0.1em', ...heavy }}>● 剪成 MV</span>
            </div>
            <div style={{ position: 'relative', display: 'grid', gap: 5 }}>
              <div style={{ display: 'flex', gap: 4, height: 40 }}>
                <ExClip src={workRide} w={84} /><ExClip src={workTrain} w={70} /><ExClip src={workLake} w={92} /><ExClip src={workSelfie} w={78} /><ExClip src={workDinner} w={96} />
              </div>
              <div style={{ height: 16, borderRadius: 4, background: 'repeating-linear-gradient(90deg, #35c98b 0 3px, transparent 3px 6px)' }} />
              <span style={{ position: 'absolute', top: -5, bottom: -5, width: 4, marginLeft: -2, borderRadius: 2, background: G_RED, left: '30%', ...(live ? { animation: 'm12-playhead 3.6s linear infinite' } : {}) }} />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

const STEP_NOTES: [string, string][] = [
  ['丟：大家放照片', '本月：相簿上傳、照片邀請'],
  ['說：說出故事', '本月：說故事頁加上引導'],
  ['聽：先看詞，再做歌', '本月：寫詞＋自動作曲'],
  ['看：剪成 MV', '本月：剪片排程、成品頁'],
];

function CenterStage() {
  const live = useIsActivePage();
  const [k, setK] = useState(3);
  useEffect(() => {
    if (!live) { setK(3); return; }
    const t0 = performance.now();
    const tick = () => setK(Math.floor((RIDE_FRONT + (performance.now() - t0) / LAP_MS) * 4) % 4);
    tick();
    const id = window.setInterval(tick, 150);
    return () => window.clearInterval(id);
  }, [live]);
  const note = STEP_NOTES[k];
  return (
    <>
      <div style={{ position: 'absolute', left: TRACK.cx - 138, top: TRACK.cy - 252, width: 276, display: 'flex', justifyContent: 'space-between', zIndex: 4 }}>
        <StepChip verb="丟" on={k === 0} />
        <StepChip verb="說" on={k === 1} />
        <StepChip verb="聽" on={k === 2} />
        <StepChip verb="看" on={k === 3} />
      </div>
      <ExampleCard k={k} />
      <div key={`n${k}`} style={{ position: 'absolute', left: TRACK.cx - 200, width: 400, top: TRACK.cy + 160, textAlign: 'center', zIndex: 4, ...(live ? { animation: `m12-rise 420ms ${EASE_OUT} both` } : {}) }}>
        <div style={{ fontSize: 34, lineHeight: 1.2, color: G_INK, ...heavy }}>{note[0]}</div>
        <div style={{ marginTop: 4, fontSize: 23, color: 'rgba(17,17,19,.66)', ...heavy }}>{note[1]}</div>
      </div>
    </>
  );
}

const Gooldays: Page = () => {
  const live = useIsActivePage();
  const kicker = useMotion('rise', 0, 520);
  const title = useMotion('rise', 520, 600);
  const body = useMotion('rise', 680, 600);
  const disc = useMotion('pop', 200, 700);
  const verb: CSSProperties = live ? { animation: `m12-verb 700ms ${EASE_OUT} 260ms both` } : { color: G_BLUE, fontVariationSettings: '"wght" 900', transform: 'rotate(-3deg)' };
  const step = 0.085;
  return (
    <Scene name="gooldays 進度" scene="01" bg={LAVENDER} ink={G_INK}>
      <div style={{ position: 'absolute', left: 110, top: 176, zIndex: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 24, letterSpacing: '0.12em', ...heavy, ...kicker }}>
          <span style={{ opacity: 0.55 }}>GOOLDAYS ・ 丟說聽看四步都接上了</span>
          <a href="https://dev.gooldays.com/" target="_blank" rel="noreferrer" style={{ color: G_BLUE, textDecoration: 'none', letterSpacing: 0 }}>dev.gooldays.com ↗</a>
        </div>
        <p aria-hidden="true" style={{
          margin: '6px 0 0 -14px', fontFamily: 'var(--osd-font-display)', fontSize: 330, lineHeight: 0.98,
          transformOrigin: '0% 80%', fontWeight: 900, ...verb,
        }}>剪</p>
        <h1 style={{ margin: '10px 0 0', fontSize: 76, lineHeight: 1.16, ...heavy, ...title }}>
          剪片與流程<br />UI / UX 優化
        </h1>
        <div style={{ marginTop: 34, display: 'flex', gap: 18, ...body }}>
          {TICKETS.map((t, i) => <Ticket key={t.label} order={i} {...t} />)}
        </div>
      </div>

      {/* 大圓盤（一張黃色的唱片）＋上面的剪輯台 */}
      <div style={{
        position: 'absolute', left: TRACK.cx - 290, top: TRACK.cy - 290, width: 580, height: 580, borderRadius: '50%', zIndex: 1,
        background: `repeating-radial-gradient(circle, transparent 0 22px, rgba(17,17,19,.045) 22px 24px), ${G_YELLOW}`, ...disc,
      }} />
      <CenterStage />

      {/* 線：火車踩著它繞 */}
      <svg width="1920" height="1080" style={{ position: 'absolute', left: 0, top: 0, zIndex: 2, pointerEvents: 'none' }} aria-hidden="true">
        <circle cx={TRACK.cx} cy={TRACK.cy} r={TRACK.r} fill="none" stroke={G_INK} strokeWidth="6" />
      </svg>

      {/* 雲霄飛車：淡淡開車；品質、壓力、資安三節載著歐歐、阿古（在睡）、樂樂（戴耳機）；蹦蹦踩滑板追在最後 */}
      <OnTrack at={RIDE_FRONT} w={176} h={150}>
        <Car tub={G_RED} label={G_YELLOW} nose />
        <Rider><Duo who="grape" w={130} gaze={[8, 2]} blink rim /></Rider>
      </OnTrack>
      <OnTrack at={RIDE_FRONT - step} w={150} h={150}>
        <Car tub={G_INK} label={G_YELLOW} tag="品質" />
        <Rider><Duo who="main" w={130} gaze={[7, -2]} blink rim /></Rider>
      </OnTrack>
      <OnTrack at={RIDE_FRONT - step * 2} w={150} h={150}>
        <Car tub={G_BLUE} label={G_PAPER} tag="壓力" />
        <Rider>
          <Duo who="oldie" w={130} gaze={[0, 4]} />
          <span style={{ position: 'absolute', left: 106, top: 4, fontSize: 26, color: G_INK, ...heavy, ...(live ? { animation: 'm12-zz 2.2s ease-out infinite' } : { opacity: 0.7 }) }}>z</span>
        </Rider>
      </OnTrack>
      <OnTrack at={RIDE_FRONT - step * 3} w={150} h={150}>
        <Car tub={'#35c98b'} label={G_RED} tag="資安" />
        <Rider><Duo who="mint" w={130} gaze={[6, 0]} move="nod" blink /></Rider>
      </OnTrack>
      <OnTrack at={RIDE_FRONT - step * 4.1} w={130} h={115} anchor="50% 104%">
        <Duo who="mini" w={130} gaze={[8, -2]} hobby="board" blink rim />
      </OnTrack>

    </Scene>
  );
};


/* —— 12 月預計：gooldays 的世界是唱片，所以下個月要做的事就是新唱片的曲目表（官網上樂樂的介紹也是唱片封底的曲目表）。
 *     左邊唱片從封套滑出來在轉；右邊五首曲目＝五項預計：重點是「主打」（正在播），每首標系統。 —— */
function EqBar({ ms, delay, still }: { ms: number; delay: number; still: number }) {
  const live = useIsActivePage();
  return <i style={{ width: 9, height: 40, borderRadius: 3, background: G_RED, transformOrigin: '50% 100%', ...(live ? { animation: `m12-bar ${ms}ms ease-in-out ${delay}ms infinite` } : { transform: `scaleY(${still})` }) }} />;
}

function Track({ no, title, note, sys, color, tag, playing = false, delay }: { no: string; title: string; note: string; sys: string; color: string; tag?: '主打'; playing?: boolean; delay: number }) {
  const rise = useMotion('rise', delay, 480);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '76px 1fr auto', alignItems: 'center', gap: 20, padding: '20px 0', borderTop: '2px dashed rgba(17,17,19,.22)', ...rise }}>
      {playing ? (
        <span style={{ display: 'flex', alignItems: 'flex-end', gap: 5, height: 40 }} aria-label="正在播">
          <EqBar ms={520} delay={0} still={0.6} />
          <EqBar ms={610} delay={120} still={0.9} />
          <EqBar ms={470} delay={240} still={0.5} />
          <EqBar ms={560} delay={60} still={0.75} />
        </span>
      ) : (
        <span style={{ fontFamily: MONO, fontSize: 34, color: 'rgba(17,17,19,.4)', ...heavy }}>{no}</span>
      )}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 44, lineHeight: 1.15, color: G_INK, ...heavy }}>{title}</span>
          <span style={{ padding: '3px 12px', borderRadius: 8, background: color, color: '#fff', fontSize: 20, ...heavy }}>{sys}</span>
        </div>
        <div style={{ marginTop: 6, fontSize: 25, color: 'rgba(17,17,19,.62)', ...bold }}>{note}</div>
      </div>
      {tag === '主打' ? (
        <span style={{ padding: '8px 18px', borderRadius: 999, background: G_RED, color: '#fff', border: `3px solid ${G_INK}`, fontSize: 24, boxShadow: `3px 4px 0 ${G_INK}`, ...heavy }}>★ 主打</span>
      ) : <span />}
    </div>
  );
}

/** 唱片封套＋從封套滑出來、正在轉的唱片 */
function Record() {
  const live = useIsActivePage();
  const slide: CSSProperties = live ? { animation: `m12-slide-out 1100ms ${EASE_OUT} 300ms both` } : { transform: 'translateX(280px)' };
  const spin: CSSProperties = live ? { animation: 'm12-spin 4.5s linear 1.3s infinite' } : {};
  const sleeve = useMotion('rise', 100, 600);
  return (
    <div style={{ position: 'absolute', left: 126, top: 300, width: 500, height: 500, zIndex: 3 }}>
      <div style={{ position: 'absolute', left: 10, top: 10, width: 480, height: 480, ...slide }}>
        <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: '50%', background: `radial-gradient(circle, ${G_YELLOW} 0 86px, ${G_INK} 87px 92px, transparent 93px), repeating-radial-gradient(circle, #1b1b1f 0 3px, #111113 3px 7px)`, boxShadow: '0 20px 40px rgba(17,17,19,.25)', ...spin }}>
          <span style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', color: G_INK, fontSize: 30, lineHeight: 1.1, ...heavy }}>12 月<br /><small style={{ fontSize: 16, letterSpacing: '0.14em' }}>SIDE B</small></span>
        </div>
      </div>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 10, background: G_BLUE, border: `5px solid ${G_INK}`, boxShadow: `10px 12px 0 ${G_INK}`, overflow: 'hidden', color: '#fff', ...sleeve }}>
        <span style={{ position: 'absolute', left: 34, top: 30, fontFamily: MONO, fontSize: 22, letterSpacing: '0.2em', opacity: 0.85, ...heavy }}>GOOLDAYS ・ DEC. 2026</span>
        <span style={{ position: 'absolute', left: 26, bottom: -40, fontSize: 300, lineHeight: 1, letterSpacing: '-0.04em', ...heavy }}>12</span>
        <span style={{ position: 'absolute', right: 30, top: 80, padding: '6px 14px', borderRadius: 8, background: G_YELLOW, color: G_INK, fontSize: 22, transform: 'rotate(6deg)', ...heavy }}>5 TRACKS</span>
      </div>
    </div>
  );
}

const NextMonth: Page = () => {
  const kicker = useMotion('rise', 0, 520);
  const title = useMotion('rise', 120, 560);
  return (
    <Scene name="12 月預計" scene="03" bg={G_PAPER} ink={G_INK}>
      <div style={{ position: 'absolute', left: 126, top: 112, zIndex: 6 }}>
        <div style={{ fontSize: 26, letterSpacing: '0.12em', opacity: 0.6, ...heavy, ...kicker }}>NEXT ・ 下個月的曲目</div>
        <h1 style={{ margin: '8px 0 0', fontSize: 84, lineHeight: 1.1, ...heavy, ...title }}>12 月預計</h1>
      </div>
      <Record />
      <div style={{ position: 'absolute', left: 600, top: 812, zIndex: 4 }}>
        <Duo who="mint" w={170} gaze={[2, -10]} move="nod" blink />
      </div>
      <div style={{ position: 'absolute', left: 930, right: 126, top: 150, zIndex: 5 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: 12, fontFamily: MONO, fontSize: 22, letterSpacing: '0.16em', color: 'rgba(17,17,19,.55)', ...heavy }}>
          <span>SIDE B ・ 5 TRACKS</span>
          <span>12 / 2026</span>
        </div>
        <Track delay={500} playing no="01" title="剪片與流程優化" sys="gooldays" color={G_BLUE} note="品質、壓力、資安三方面一起把關" tag="主打" />
        <Track delay={600} no="02" title="使用者路徑追蹤" sys="DBS" color="#e8741f" note="記錄瀏覽路徑，作為優化依據" />
        <Track delay={700} no="03" title="首頁引導" sys="DBS" color="#e8741f" note="從首頁帶使用者找到要用的功能" />
        <Track delay={800} no="04" title="語音轉文字串接報表" sys="DBS" color="#e8741f" note="轉成文字後直接產出報表" />
        <Track delay={900} no="05" title="電子報分析報表" sys="INFO" color="#14a37f" note="從近 30 天改為可看一年各月" />
      </div>
    </Scene>
  );
};

Workshop.transition = CURTAIN_IN;

export default [
  Cover,
  InfoCompleted,
  DbsCompleted,
  Sandbox,
  Gooldays,
  Workshop,
  NextMonth,
] satisfies Page[];
