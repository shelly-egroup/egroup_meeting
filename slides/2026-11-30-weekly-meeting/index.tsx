import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useIsActivePage, useSlidePageNumber } from '@open-slide/core';
import type { DesignSystem, Page, SlideMeta, SlideTransition } from '@open-slide/core';
import sandboxPoster from './assets/sandbox-course-platform-poster.jpg';

const sandboxVideo = new URL('./assets/sandbox-course-platform.mp4', import.meta.url).href;

export const design: DesignSystem = {
  palette: { bg: '#F7F2E7', text: '#0A3A67', accent: '#E45F50' },
  fonts: {
    display: '"Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif',
    body: '"Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif',
  },
  typeScale: { hero: 96, body: 36 },
  radius: 18,
};

export const meta: SlideMeta = {
  title: '2026 / 11 / 30 週會',
  description: '上週完成 INFO 重寄驗證信限流、CRM 下載權限與 DBS 介面調整；本週預計 DBS 懶人包優化、語音轉文字接報表；沙盒、輔大 AI Workshop，以及 gooldays 剪片與流程 UI/UX 優化。',
  author: 'Shelly',
  createdAt: '2026-11-30T08:00:00.000Z',
};

const c = {
  muted: '#738291',
  rule: '#D8D3C7',
  navy: '#0A3A67',
  navyLine: '#506F8A',
  paper: '#FFFDF8',
  light: '#C4D8E9',
  teal: '#158B83',
  tealSoft: '#DDEEEA',
  gold: '#D7A443',
  goldDeep: '#9A6810',
  goldBright: '#E8B867',
  goldSoft: '#F4E5B9',
  coral: '#E45F50',
  coralSoft: '#F8DDD6',
};

type Tone = { main: string; deep: string; soft: string; onNavy: string };
const tone = {
  aiops: { main: c.coral, deep: '#B8402F', soft: c.coralSoft, onNavy: '#F2A193' },
  info: { main: c.teal, deep: c.teal, soft: c.tealSoft, onNavy: c.light },
  dbs: { main: c.gold, deep: c.goldDeep, soft: c.goldSoft, onNavy: c.goldBright },
} satisfies Record<string, Tone>;

const heavy = { fontWeight: 900, fontVariationSettings: '"wght" 900' } as const;
const bold = { fontWeight: 850, fontVariationSettings: '"wght" 850' } as const;

const EASE_OUT = 'cubic-bezier(0, 0, 0.2, 1)';
const EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)';

// Page enter: quiet 6px rise. Cover settles with a hair of blur.
export const transition: SlideTransition = {
  duration: 220,
  exit: {
    duration: 140, easing: EASE_IN,
    keyframes: [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-4px)' },
    ],
  },
  enter: {
    duration: 220, delay: 80, easing: EASE_OUT,
    keyframes: [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
  },
};

// In-page motion. Only the instance the audience watches animates;
// thumbnails, overview and print render the settled state.
const motionCss = `
@keyframes w1130-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes w1130-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes w1130-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes w1130-pop { 0% { opacity: 0; transform: scale(0.82); } 65% { opacity: 1; transform: scale(1.06); } 100% { opacity: 1; transform: scale(1); } }
@property --w1130-n { syntax: '<integer>'; inherits: false; initial-value: 0; }
@keyframes w1130-count { from { --w1130-n: var(--w1130-from); } }
.w1130-count::after { content: counter(w1130); }
@keyframes w1130-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.35; transform: scale(0.8); } }
@keyframes w1130-glow { 0% { box-shadow: 0 14px 36px rgba(0, 0, 0, 0.35), 0 0 0 0 rgba(232, 184, 103, 0.55); } 100% { box-shadow: 0 14px 36px rgba(0, 0, 0, 0.35), 0 0 0 22px rgba(232, 184, 103, 0); } }
.w1130-chap { transition: background-color 160ms ease-out; }
.w1130-chap:hover { background-color: rgba(255, 253, 248, 0.62) !important; }
.w1130-play .w1130-play-btn { transition: transform 200ms cubic-bezier(0, 0, 0.2, 1); }
.w1130-play:hover .w1130-play-btn { transform: scale(1.06); }
`;

function MotionStyles() {
  return <style>{motionCss}</style>;
}

function useMotion(name: 'rise' | 'fade' | 'grow' | 'pop', delay = 0, duration = 560): CSSProperties {
  const live = useIsActivePage();
  if (!live) return {};
  return { animation: `w1130-${name} ${duration}ms ${EASE_OUT} ${delay}ms both` };
}

// Counts from `from` to `to` on the CSS animation clock, so it stays in sync with the bar.
function CountUp({ from, to, delay = 0 }: { from: number; to: number; delay?: number }) {
  const live = useIsActivePage();
  const style = {
    '--w1130-from': from,
    '--w1130-n': to,
    counterReset: 'w1130 var(--w1130-n)',
    animation: live ? `w1130-count 1100ms ${EASE_OUT} ${delay}ms both` : 'none',
  } as CSSProperties;
  return <span className="w1130-count" style={style} aria-label={String(to)} />;
}

function Footer({ color = c.muted }: { color?: string }) {
  const { current, total } = useSlidePageNumber();
  return (
    <footer style={{
      position: 'absolute', bottom: 52, left: 110, right: 110,
      display: 'flex', justifyContent: 'space-between',
      fontSize: 24, color, ...bold,
    }}>
      <span>2026 / 11 / 30 週會</span>
      <span>{String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
    </footer>
  );
}

function Frame({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section data-weekly-page={name} style={{
      width: '100%', height: '100%', position: 'relative',
      boxSizing: 'border-box', padding: '70px 110px 108px',
      background: 'var(--osd-bg)', color: 'var(--osd-text)',
      fontFamily: 'var(--osd-font-body)', fontWeight: 750,
      fontVariationSettings: '"wght" 750',
    }}>
      <MotionStyles />
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        fontSize: 26, ...bold, color: c.muted,
      }}>
        <span>本週工作進度</span>
        <span>Shelly</span>
      </div>
      {children}
      <Footer />
    </section>
  );
}

function Heading({ title, subtitle, accent }: { title: string; subtitle: string; accent: string }) {
  const line = useMotion('grow', 60, 520);
  const titleIn = useMotion('rise', 0, 520);
  const subIn = useMotion('rise', 120, 520);
  return (
    <header style={{ marginTop: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <span style={{ width: 54, height: 7, borderRadius: 99, background: accent, transformOrigin: 'left', ...line }} />
        <span style={{ fontSize: 26, letterSpacing: '0.12em', color: accent, ...heavy }}>WEEKLY REPORT</span>
      </div>
      <h1 style={{
        margin: '10px 0 0', fontFamily: 'var(--osd-font-display)',
        fontSize: 76, lineHeight: 1.08, letterSpacing: '-0.025em', ...heavy, ...titleIn,
      }}>{title}</h1>
      <p style={{ margin: '7px 0 0', fontSize: 29, color: c.muted, lineHeight: 1.35, ...bold, ...subIn }}>{subtitle}</p>
    </header>
  );
}

function DoneBadge({ t, delay }: { t: Tone; delay: number }) {
  const pop = useMotion('pop', delay, 460);
  return (
    <span style={{
      flexShrink: 0, padding: '8px 16px', borderRadius: 999,
      background: t.soft, color: t.deep, fontSize: 22, ...heavy, ...pop,
    }}>✓ 完成</span>
  );
}

function DoneRow({ index, title, note, t, order, height = 118 }: {
  index: string; title: string; note?: string; t: Tone; order: number; height?: number;
}) {
  const delay = 260 + order * 90;
  const rise = useMotion('rise', delay);
  const tall = height >= 160;
  return (
    <article style={{
      height, boxSizing: 'border-box', padding: '0 34px 0 30px',
      display: 'grid', gridTemplateColumns: '68px 1fr auto', alignItems: 'center', gap: 22,
      background: c.paper, border: `1px solid ${c.rule}`, borderRadius: 22,
      borderLeft: `8px solid ${t.main}`, ...rise,
    }}>
      <span style={{ color: t.main, fontSize: 34, ...heavy }}>{index}</span>
      <div>
        <h2 style={{ margin: 0, fontSize: tall ? 46 : 36, lineHeight: 1.2, ...heavy }}>{title}</h2>
        {note && <p style={{ margin: tall ? '12px 0 0' : '7px 0 0', color: c.muted, fontSize: tall ? 27 : 23, lineHeight: 1.35, ...bold }}>{note}</p>}
      </div>
      <DoneBadge t={t} delay={delay + 320} />
    </article>
  );
}

function ProgressBar({ current, target, t }: { current: number; target: number; t: Tone }) {
  const grow = useMotion('grow', 520, 1100);
  return (
    <div style={{ position: 'relative', height: 16, borderRadius: 99, background: 'rgba(10, 58, 103, 0.10)', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, width: `${current}%`, background: t.deep }} />
      <div style={{
        position: 'absolute', top: 0, bottom: 0, left: `${current}%`, width: `${target - current}%`,
        background: `repeating-linear-gradient(135deg, ${t.main} 0 10px, ${t.soft} 10px 18px)`,
        transformOrigin: 'left', ...grow,
      }} />
    </div>
  );
}

function ProgressAside({ current, target, due, t }: { current: number; target: number; due: string; t: Tone }) {
  const rise = useMotion('rise', 220);
  return (
    <aside style={{
      padding: '44px 46px 42px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column',
      background: t.soft, borderRadius: 28, ...rise,
    }}>
      <span style={{ color: t.deep, fontSize: 27, letterSpacing: '0.08em', ...heavy }}>目前</span>
      <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 12 }}>
        <strong style={{ fontSize: 96, lineHeight: 1, ...heavy }}>{current}</strong>
        <span style={{ fontSize: 40, ...heavy }}>%</span>
      </div>
      <div style={{ margin: '34px 0 30px' }}>
        <ProgressBar current={current} target={target} t={t} />
      </div>
      <span style={{ color: t.deep, fontSize: 27, letterSpacing: '0.08em', ...heavy }}>本週預計</span>
      <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 12, color: t.deep }}>
        <strong style={{ fontSize: 96, lineHeight: 1, ...heavy }}><CountUp from={current} to={target} delay={520} /></strong>
        <span style={{ fontSize: 40, ...heavy }}>%</span>
      </div>
      <div style={{
        marginTop: 'auto', paddingTop: 22, borderTop: `2px solid ${t.main}33`,
        display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
      }}>
        <span style={{ color: c.muted, fontSize: 25, ...bold }}>預計完成</span>
        <span style={{ fontSize: 36, ...heavy }}>{due}</span>
      </div>
    </aside>
  );
}

function LiveChip({ color }: { color: string }) {
  const live = useIsActivePage();
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 12,
      padding: '10px 20px', borderRadius: 999, background: '#153F62', color: c.light, fontSize: 25, ...heavy,
    }}>
      <span style={{
        width: 12, height: 12, borderRadius: 99, background: color,
        animation: live ? 'w1130-pulse 1.6s ease-in-out infinite' : 'none',
      }} />
      進行中
    </span>
  );
}

function BoardLink({ href, color, text }: { href: string; color: string; text?: string }) {
  const rise = useMotion('rise', 420);
  const label = text ?? href.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return (
    <a href={href} target="_blank" rel="noreferrer" style={{
      alignSelf: 'flex-start', marginTop: 34,
      padding: '14px 28px', borderRadius: 999, background: '#153F62',
      color, fontSize: 32, lineHeight: 1.2, textDecoration: 'none', ...heavy, ...rise,
    }}>
      {label} ↗
    </a>
  );
}

function ProgressBoard({ tag, title, t, done = false, link, linkText, children }: { tag: string; title?: string; t: Tone; done?: boolean; link?: string; linkText?: string; children?: ReactNode }) {
  const rise = useMotion('rise', 160);
  return (
    <article style={{
      padding: '40px 54px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column',
      background: c.navy, color: c.paper, borderRadius: 28, ...rise,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: t.onNavy, fontSize: 27, letterSpacing: '0.12em', ...heavy }}>{tag}</span>
        {done ? <DoneChip color={t.onNavy} /> : <LiveChip color={t.onNavy} />}
      </div>
      {title ? (<h2 style={{
        margin: children ? '22px 0 0' : 'auto 0 0',
        fontSize: children ? 64 : 104, lineHeight: 1.12, letterSpacing: '-0.01em', ...heavy,
      }}>{title}</h2>) : null}
      {children ?? <div style={{ width: 96, height: 8, marginTop: 30, borderRadius: 99, background: t.onNavy }} />}
      {link ? <BoardLink href={link} color={t.onNavy} text={linkText} /> : null}
    </article>
  );
}

function DoneChip({ color }: { color: string }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 10,
      padding: '10px 20px', borderRadius: 999, background: '#153F62', color: c.paper, fontSize: 25, ...heavy,
    }}>
      <span style={{ color }}>✓</span>
      完成
    </span>
  );
}

function BoardItems({ children }: { children: ReactNode }) {
  return <div style={{ flex: 1, minHeight: 0, display: 'grid', gridAutoRows: 'minmax(0, 1fr)', marginTop: 24 }}>{children}</div>;
}

function BoardItem({ title, note, order, compact = false }: { title: string; note?: string; order: number; compact?: boolean }) {
  const rise = useMotion('rise', 380 + order * 140);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', borderTop: `1px solid ${c.navyLine}`, ...rise }}>
      <div style={{ fontSize: compact ? 48 : 56, lineHeight: 1.25, ...heavy }}>{title}</div>
      {note ? <div style={{ marginTop: 10, color: c.light, fontSize: compact ? 28 : 32, lineHeight: 1.35, ...bold }}>{note}</div> : null}
    </div>
  );
}

function DoneAside({ t, when = '上週' }: { t: Tone; when?: string }) {
  const rise = useMotion('rise', 220);
  const grow = useMotion('grow', 520, 1100);
  const pop = useMotion('pop', 1500, 460);
  return (
    <aside style={{
      padding: '44px 46px 42px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column',
      background: t.soft, borderRadius: 28, ...rise,
    }}>
      <span style={{ color: t.deep, fontSize: 27, letterSpacing: '0.08em', ...heavy }}>目前</span>
      <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 12, color: t.deep }}>
        <strong style={{ fontSize: 96, lineHeight: 1, ...heavy }}><CountUp from={0} to={100} delay={520} /></strong>
        <span style={{ fontSize: 40, ...heavy }}>%</span>
      </div>
      <div style={{ position: 'relative', height: 16, margin: '34px 0 30px', borderRadius: 99, background: 'rgba(10, 58, 103, 0.10)', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: t.deep, transformOrigin: 'left', ...grow }} />
      </div>
      <span style={{ color: t.deep, fontSize: 27, letterSpacing: '0.08em', ...heavy }}>狀態</span>
      <div style={{ marginTop: 8, color: t.deep, fontSize: 92, lineHeight: 1.05, transformOrigin: 'left center', ...heavy, ...pop }}>✓ 完成</div>
      <div style={{
        marginTop: 'auto', paddingTop: 22, borderTop: `2px solid ${t.main}33`,
        display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
      }}>
        <span style={{ color: c.muted, fontSize: 25, ...bold }}>完成時間</span>
        <span style={{ fontSize: 36, ...heavy }}>{when}</span>
      </div>
    </aside>
  );
}

const progressGrid: CSSProperties = {
  display: 'grid', gridTemplateColumns: '1.32fr 0.68fr',
  height: 620, gap: 26, marginTop: 32,
};

const Cover: Page = () => {
  const eyebrow = useMotion('fade', 0, 600);
  const line = useMotion('grow', 120, 600);
  const date = useMotion('rise', 140, 640);
  const title = useMotion('rise', 280, 640);
  const name = useMotion('rise', 440, 640);
  return (
    <section data-weekly-page="封面" style={{
      width: '100%', height: '100%', position: 'relative', boxSizing: 'border-box',
      display: 'grid', placeItems: 'center', padding: 110,
      background: 'var(--osd-bg)', color: 'var(--osd-text)',
      fontFamily: 'var(--osd-font-display)',
    }}>
      <MotionStyles />
      <div style={{ position: 'absolute', top: 96, left: 110, display: 'flex', alignItems: 'center', gap: 18, ...eyebrow }}>
        <span style={{ width: 56, height: 7, borderRadius: 99, background: 'var(--osd-accent)', transformOrigin: 'left', ...line }} />
        <span style={{ fontSize: 28, letterSpacing: '0.1em', color: c.muted, ...heavy }}>WEEKLY REPORT</span>
      </div>
      <div data-content style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 108, lineHeight: 1.1, letterSpacing: '-0.015em', ...heavy, ...date }}>2026 / 11 / 30</div>
        <h1 style={{ fontSize: 150, lineHeight: 1.1, letterSpacing: '-0.02em', margin: '26px 0 0', ...heavy, ...title }}>週會報告</h1>
        <div style={{ marginTop: 42, fontSize: 32, lineHeight: 1.2, letterSpacing: '0.12em', color: '#456882', ...heavy, ...name }}>Shelly</div>
      </div>
      <Footer />
    </section>
  );
};

Cover.transition = {
  duration: 280,
  exit: {
    duration: 160, easing: EASE_IN,
    keyframes: [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-6px)' },
    ],
  },
  enter: {
    duration: 280, delay: 100, easing: EASE_OUT,
    keyframes: [
      { opacity: 0, transform: 'translateY(12px)', filter: 'blur(4px)' },
      { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' },
    ],
  },
};

function DoneLine({ tag, title, note, order, t }: { tag: string; title: string; note?: string; order: number; t: Tone }) {
  const rise = useMotion('rise', 380 + order * 120);
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '120px 1fr 600px', alignItems: 'center', gap: 36,
      borderTop: `1px solid ${c.navyLine}`, ...rise,
    }}>
      <span style={{ color: t.onNavy, fontSize: 26, letterSpacing: '0.1em', ...heavy }}>{tag}</span>
      <span style={{ fontSize: 44, lineHeight: 1.2, ...heavy }}>{title}</span>
      <span style={{ color: c.light, fontSize: 27, lineHeight: 1.35, ...bold }}>{note}</span>
    </div>
  );
}

const LastWeek: Page = () => (
  <Frame name="上週完成">
    <Heading title="上週完成" subtitle="INFO · DBS" accent={tone.info.main} />
    <div style={{ display: 'grid', height: 620, marginTop: 32 }}>
      <ProgressBoard tag="上週完成" t={tone.info} done>
        <BoardItems>
          <DoneLine order={0} tag="INFO" t={tone.info} title="重寄驗證信限流" note="限制重寄頻率，避免驗證信被大量重寄" />
          <DoneLine order={1} tag="INFO" t={tone.info} title="CRM 下載權限判定調整" note="只有讀取權限也能下載" />
          <DoneLine order={2} tag="DBS" t={tone.dbs} title="問問 AI 網站導引" note="問問 AI 可引導使用者到網站對應功能" />
          <DoneLine order={3} tag="DBS" t={tone.dbs} title="首頁輪播優化" note="首頁輪播呈現與切換體驗優化" />
          <DoneLine order={4} tag="DBS" t={tone.dbs} title="導覽列新增「台灣貧窮地圖」" note="公開導覽列新增頂層連結" />
          <DoneLine order={5} tag="DBS" t={tone.dbs} title="財務健康儀表板移位" note="移到「開始檢測」，財務工具選單一併整理" />
          <DoneLine order={6} tag="DBS" t={tone.dbs} title="活動與課程顯示調整" note="沒有社工身分時，直接看一般民眾活動" />
        </BoardItems>
      </ProgressBoard>
    </div>
  </Frame>
);

function PlanLine({ tag, title, note, order, t }: { tag: string; title: string; note?: string; order: number; t: Tone }) {
  const rise = useMotion('rise', 380 + order * 140);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', borderTop: `1px solid ${c.navyLine}`, ...rise }}>
      <span style={{ color: t.onNavy, fontSize: 26, letterSpacing: '0.1em', ...heavy }}>{tag}</span>
      <div style={{ marginTop: 8, fontSize: 54, lineHeight: 1.2, ...heavy }}>{title}</div>
      {note ? <div style={{ marginTop: 8, color: c.light, fontSize: 30, lineHeight: 1.35, ...bold }}>{note}</div> : null}
    </div>
  );
}

const ThisWeek: Page = () => (
  <Frame name="本週預計">
    <Heading title="本週預計" subtitle="DBS｜12 / 04" accent={tone.dbs.main} />
    <div style={progressGrid}>
      <ProgressBoard tag="本週預計" t={tone.dbs}>
        <BoardItems>
          <PlanLine order={0} tag="DBS" t={tone.dbs} title="懶人包優化" note="未提及也能檢測，並提升使用體驗" />
          <PlanLine order={1} tag="DBS" t={tone.dbs} title="語音轉文字串接報表" note="語音轉成文字後，可直接接著產出報表" />
        </BoardItems>
      </ProgressBoard>
      <ProgressAside current={0} target={100} due="12 / 04" t={tone.dbs} />
    </div>
  </Frame>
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
    <button type="button" className="w1130-play" onClick={onPlay} aria-label="播放課務管理平台實際操作影片" style={{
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
        <span className="w1130-play-btn" style={{
          display: 'inline-flex', alignItems: 'center', gap: 18, height: 76, padding: '0 34px 0 10px',
          borderRadius: 999, background: tone.dbs.onNavy, color: c.navy,
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.35)',
          animation: live ? 'w1130-glow 2.4s ease-out infinite' : 'none',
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
    <button type="button" className="w1130-chap" aria-current={on ? 'step' : undefined}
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

function SandboxProgress() {
  const rise = useMotion('rise', 220);
  const t = tone.dbs;
  return (
    <div style={{ position: 'absolute', top: 168, right: 110, width: 590, ...rise }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', color: t.deep, fontSize: 24, letterSpacing: '0.08em', ...heavy }}>
        <span>目前</span>
        <span>本週預計</span>
      </div>
      <div style={{ marginTop: 2, display: 'flex', alignItems: 'center', gap: 24 }}>
        <span style={{ fontSize: 64, lineHeight: 1.1, ...heavy }}>95<span style={{ fontSize: 32 }}>%</span></span>
        <div style={{ flex: 1 }}><ProgressBar current={95} target={100} t={t} /></div>
        <span style={{ color: t.deep, fontSize: 64, lineHeight: 1.1, ...heavy }}><CountUp from={95} to={100} delay={520} /><span style={{ fontSize: 32 }}>%</span></span>
      </div>
    </div>
  );
}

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
    <Frame name="沙盒進度">
      <Heading title="沙盒" subtitle="預計完成｜11 月底" accent={tone.dbs.main} />
      <SandboxProgress />
      <div style={{ ...progressGrid, gridTemplateColumns: '1084px 1fr' }}>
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
          padding: '28px 30px 26px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column',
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
@keyframes w1130-in { 0% { opacity: 0; transform: translateY(60px) scale(.7); } 60% { opacity: 1; transform: translateY(-10px) scale(1.05); } 100% { opacity: 1; transform: none; } }
@keyframes w1130-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }
@keyframes w1130-hop { 0%, 50%, 100% { transform: translateY(0) scale(1, 1); } 58% { transform: translateY(4px) scale(1.06, .92); } 72% { transform: translateY(-34px) scale(.96, 1.05); } 86% { transform: translateY(0) scale(1.06, .92); } 93% { transform: translateY(0) scale(1, 1); } }
@keyframes w1130-nod { 0%, 100% { transform: rotate(0) translateY(0); } 25% { transform: rotate(-6deg) translateY(-3px); } 50% { transform: rotate(0) translateY(2px); } 75% { transform: rotate(6deg) translateY(-3px); } }
@keyframes w1130-sway { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
@keyframes w1130-spin { to { transform: rotate(360deg); } }
@keyframes w1130-blink { 0%, 88%, 100% { transform: scaleY(1); } 92% { transform: scaleY(.08); } }
@keyframes w1130-flash { 0%, 70%, 100% { opacity: 0; } 74% { opacity: 1; } 82% { opacity: 0; } }
@keyframes w1130-snap { 0%, 66%, 100% { transform: translateY(0) rotate(0); } 70% { transform: translateY(3px) rotate(-3deg); } 78% { transform: translateY(-2px) rotate(1deg); } }
@keyframes w1130-specs { 0%, 40%, 100% { transform: translateY(0); } 60%, 80% { transform: translateY(9px); } }
@keyframes w1130-bar { 0%, 100% { transform: scaleY(.35); } 50% { transform: scaleY(1); } }
@keyframes w1130-page { 0%, 100% { transform: skewY(0); } 50% { transform: skewY(-3deg); } }
@keyframes w1130-ride {
  0% { transform: translateX(-120px); opacity: 0; }
  6% { opacity: 1; }
  40% { transform: translateX(240px) translateY(0); }
  47% { transform: translateX(330px) translateY(-80px) rotate(-12deg); }
  54% { transform: translateX(420px) translateY(0) rotate(0); }
  88% { opacity: 1; }
  100% { transform: translateX(720px); opacity: 0; }
}
@keyframes w1130-wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
`;

function loop(live: boolean, name: string, ms: number, delay = 0, extra: CSSProperties = {}): CSSProperties {
  return live ? { animation: `w1130-${name} ${ms}ms ease-in-out ${delay}ms infinite`, ...extra } : {};
}

/** 一對唱片角色。w 是整對的寬；gaze 是眼珠往哪看（viewBox 的點）；move 是他平常在幹嘛；hobby 是他手上的東西 */
function Duo({ who, w, gaze = [0, 0], move, delay = 0, rim = false, hobby, blink = false, style }: {
  who: Friend; w: number; gaze?: [number, number]; move?: 'bob' | 'hop' | 'nod' | 'sway'; delay?: number;
  rim?: boolean; hobby?: Hobby; blink?: boolean; style?: CSSProperties;
}) {
  const live = useIsActivePage();
  const k = DUO[who];
  const clip = `w1130-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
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
const WORKSHOP_URL = 'https://www.egroupai.com/proposals/egroupai/fju-ai-workshop-1125/v/v005';
const HALL = '#141b9c';
const LAVENDER = '#d9dcff';
const DRAPE = '#ff4a26';
const DRAPE_DK = '#cf3519';
const DRAPE_HI = '#ff7a57';
const TUB_GREEN = '#35c98b';

const sceneCss = `
@keyframes w1130-shut-l { 0%, 20% { transform: translateX(0); } 100% { transform: translateX(-102%); } }
@keyframes w1130-shut-r { 0%, 20% { transform: translateX(0); } 100% { transform: translateX(102%); } }
@keyframes w1130-swing { 0%, 100% { transform: rotate(4deg); } 50% { transform: rotate(-4deg); } }
@keyframes w1130-peek { 0%, 18%, 100% { transform: translateX(0) rotate(0); } 30%, 70% { transform: translateX(-130px) rotate(-6deg); } 76% { transform: translateX(-118px) rotate(-3deg); } }
@keyframes w1130-beam { 0%, 100% { opacity: .9; } 47% { opacity: .9; } 50% { opacity: .55; } 53% { opacity: .85; } }
@keyframes w1130-orbit { from { offset-distance: 0%; } to { offset-distance: 100%; } }
@keyframes w1130-playhead { from { left: 6%; } to { left: 92%; } }
@keyframes w1130-clap { 0%, 62%, 100% { transform: rotate(-26deg); } 70% { transform: rotate(0deg); } 78% { transform: rotate(-26deg); } }
@keyframes w1130-verb { from { color: rgba(26,34,184,.3); font-variation-settings: "wght" 200; transform: rotate(0); } to { color: #2a37f5; font-variation-settings: "wght" 900; transform: rotate(-3deg); } }
@keyframes w1130-zz { 0% { opacity: 0; transform: translate(0, 0) scale(.6); } 25% { opacity: 1; } 100% { opacity: 0; transform: translate(22px, -46px) scale(1.15); } }
@keyframes w1130-reel { to { transform: rotate(360deg); } }
`;

/** 場景頁的外框：底色、頁首、頁尾（頁首頁尾疊在最上層，不被場景蓋住） */
function Scene({ name, bg, ink, children }: { name: string; bg: string; ink: string; children: ReactNode }) {
  return (
    <section data-weekly-page={name} style={{
      width: '100%', height: '100%', position: 'relative', overflow: 'hidden', boxSizing: 'border-box',
      background: bg, color: ink, fontFamily: 'var(--osd-font-body)', fontWeight: 750, fontVariationSettings: '"wght" 750',
    }}>
      <MotionStyles />
      <style>{ipCss + sceneCss}</style>
      {children}
      <div style={{
        position: 'absolute', top: 70, left: 110, right: 110, zIndex: 20,
        display: 'flex', justifyContent: 'space-between', fontSize: 26, opacity: 0.75, ...bold,
      }}>
        <span>本週工作進度</span>
        <span>Shelly</span>
      </div>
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
        <pattern id="w1130-valance" width="210" height="80" patternUnits="userSpaceOnUse" x="-45">
          <path d="M0 0H210V8Q105 72 0 8Z" fill={DRAPE} />
          <path d="M28 0H52Q64 26 84 41Q48 32 28 0ZM182 0H158Q146 26 126 41Q162 32 182 0Z" fill={DRAPE_HI} />
          <path d="M96 0H114L109 33Q105 37 101 33Z" fill={DRAPE_DK} />
          <path d="M0 8Q105 72 210 8" fill="none" stroke={G_YELLOW} strokeWidth="5" />
          <path d="M-7 0H7L5 22Q0 31 -5 22ZM203 0H217L215 22Q210 31 205 22Z" fill={G_YELLOW} />
        </pattern>
      </defs>
      <rect width="1920" height="66" fill="url(#w1130-valance)" />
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
    animation: `w1130-shut-${side} 1300ms cubic-bezier(.6,0,.2,1) both`,
  });
  return (<><div style={panel('l')} /><div style={panel('r')} /></>);
}

/** 銀幕上放的是那一場簡報的開場（11/25 的第一頁） */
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
        <span style={{ width: 11, height: 11, borderRadius: 99, background: G_RED, ...(live ? { animation: 'w1130-pulse 1.4s ease-in-out infinite' } : {}) }} />
        REC　AI SANDBOX
      </div>
      <div style={{ position: 'absolute', right: 70, top: 34, fontSize: 18, letterSpacing: '0.1em', opacity: 0.6, ...heavy }}>11 / 25</div>
      <div style={{ marginTop: 96 }}>
        <span style={{ display: 'inline-block', padding: '6px 18px', borderRadius: 999, border: '2px solid #d7a443', color: '#f4d38a', fontSize: 22, ...heavy }}>穿越短劇《重生之 AI 開局》</span>
      </div>
      <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, fontSize: 92, lineHeight: 1, ...heavy }}>
        <span style={{ color: '#6fe9ff', textShadow: '0 0 24px rgba(111,233,255,.75)' }}>2026</span>
        <span style={{ width: 150, height: 4, background: 'linear-gradient(90deg, #6fe9ff, #ff6b8b)', borderRadius: 4 }} />
        <span style={{ color: '#ff6b8b', textShadow: '0 0 24px rgba(255,107,139,.75)' }}>2009</span>
      </div>
      <div style={{ marginTop: 18, fontSize: 56, lineHeight: 1.2, ...heavy }}>AI 世代，你的開局</div>
      <a href={WORKSHOP_URL} target="_blank" rel="noreferrer" style={{
        display: 'inline-flex', alignItems: 'center', gap: 18, marginTop: 30, padding: '16px 30px',
        background: '#ffe600', color: G_INK, borderRadius: 6, textDecoration: 'none', fontSize: 32, ...heavy,
      }}>
        <span style={{ width: 54, height: 54, borderRadius: 99, background: G_RED, display: 'grid', placeItems: 'center', color: '#fff', fontSize: 24 }}>▶</span>
        看這場簡報 ↗
      </a>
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
        ...(live ? { animation: 'w1130-beam 3.2s steps(1, end) infinite' } : {}),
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
      ...(live ? { animation: 'w1130-swing 2.8s ease-in-out infinite' } : {}),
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
    <Scene name="輔大 AI Workshop" bg={HALL} ink="#fff">
      <Screen />
      {/* 阿古躲在右邊布幕後面，時不時探出頭看銀幕 */}
      <div style={{ position: 'absolute', left: 1660, top: 380, zIndex: 4, ...(live ? { animation: 'w1130-peek 5.6s ease-in-out 1.6s infinite' } : { transform: 'translateX(-130px) rotate(-6deg)' }) }}>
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
          <span style={{ padding: '8px 22px', borderRadius: 999, border: '2px solid rgba(241,239,234,.6)', color: G_PAPER, ...heavy }}>AI SANDBOX</span>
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

const TRACK = { cx: 1330, cy: 575, r: 300 };
const TRACK_PATH = `path("M ${TRACK.cx - TRACK.r} ${TRACK.cy} A ${TRACK.r} ${TRACK.r} 0 1 1 ${TRACK.cx + TRACK.r} ${TRACK.cy} A ${TRACK.r} ${TRACK.r} 0 1 1 ${TRACK.cx - TRACK.r} ${TRACK.cy}")`;
const LAP_MS = 26000;

/** 沿著圓盤外圈跑的一節：at 是一開始在圈上的位置（0～1），anchor 是哪一點踩在線上 */
function OnTrack({ at, w, h, anchor = '50% 100%', children }: { at: number; w: number; h: number; anchor?: string; children: ReactNode }) {
  const live = useIsActivePage();
  return (
    <div style={{
      position: 'absolute', left: 0, top: 0, width: w, height: h, zIndex: 4,
      offsetPath: TRACK_PATH, offsetAnchor: anchor, offsetRotate: 'auto', offsetDistance: `${at * 100}%`,
      ...(live ? { animation: `w1130-orbit ${LAP_MS}ms linear ${-at * LAP_MS}ms infinite` } : {}),
    } as CSSProperties}>{children}</div>
  );
}

function Rider({ children }: { children: ReactNode }) {
  return <div style={{ position: 'absolute', left: 10, top: 0 }}>{children}</div>;
}

/** 剪片：圓盤上的剪輯時間軸，播放頭一直往右走；旁邊一塊會拍的場記板 */
function EditDesk() {
  const live = useIsActivePage();
  const rows: [number, number, string][][] = [
    [[0, 26, G_BLUE], [28, 22, '#ff9bcb'], [52, 30, G_BLUE], [84, 16, '#7b4dff']],
    [[0, 18, G_RED], [20, 34, '#ffa55c'], [56, 26, G_RED], [84, 16, '#ffa55c']],
    [[0, 44, TUB_GREEN], [46, 54, TUB_GREEN]],
  ];
  return (
    <>
      <div style={{
        position: 'absolute', left: TRACK.cx - 215, top: TRACK.cy - 40, width: 430, zIndex: 3,
        padding: '18px 20px 22px', boxSizing: 'border-box', background: '#fffdf7', borderRadius: 16,
        boxShadow: '0 16px 0 -6px rgba(17,17,19,.14), 0 22px 40px rgba(17,17,19,.16)', transform: 'rotate(-4deg)', color: G_INK,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 18, ...heavy }}>
          <span style={{ letterSpacing: '0.08em', opacity: 0.6 }}>剪片時間軸</span>
          <span style={{ padding: '3px 12px', borderRadius: 6, background: G_YELLOW }}>UI / UX</span>
        </div>
        <div style={{ position: 'relative', marginTop: 14, display: 'grid', gap: 9 }}>
          {rows.map((row, i) => (
            <div key={i} style={{ position: 'relative', height: 30, borderRadius: 6, background: 'rgba(17,17,19,.06)' }}>
              {row.map(([x, wd, col]) => (
                <span key={x} style={{ position: 'absolute', left: `${x}%`, width: `${wd}%`, top: 3, bottom: 3, borderRadius: 5, background: col }} />
              ))}
            </div>
          ))}
          <span style={{
            position: 'absolute', top: -8, bottom: -8, width: 4, marginLeft: -2, borderRadius: 2, background: G_INK, left: '38%',
            ...(live ? { animation: 'w1130-playhead 3.6s linear infinite' } : {}),
          }}>
            <span style={{ position: 'absolute', top: -10, left: -7, width: 18, height: 12, borderRadius: 3, background: G_RED }} />
          </span>
        </div>
      </div>
      <svg viewBox="0 0 120 86" width="200" height="143" style={{ position: 'absolute', left: TRACK.cx - 170, top: TRACK.cy - 210, zIndex: 3, transform: 'rotate(8deg)', overflow: 'visible' }}>
        <rect x="4" y="34" width="112" height="48" rx="6" fill="#fffdf7" stroke={G_INK} strokeWidth="3" />
        <text x="14" y="58" fontSize="13" fontWeight="900" fill={G_INK}>剪片</text>
        <path d="M14 70H62" stroke={G_INK} strokeWidth="4" strokeLinecap="round" opacity="0.45" />
        <circle cx="96" cy="59" r="9" fill={G_RED} stroke={G_INK} strokeWidth="3" />
        <rect x="4" y="22" width="112" height="14" rx="4" fill={G_YELLOW} stroke={G_INK} strokeWidth="3" />
        <path d="M30 24.5L24 33.5M52 24.5L46 33.5M74 24.5L68 33.5M96 24.5L90 33.5" stroke={G_INK} strokeWidth="7" />
        <g transform="translate(10 22)">
          <g style={live ? { animation: 'w1130-clap 2.4s ease-in-out infinite', transformOrigin: '0 0' } : { transform: 'rotate(-26deg)' }}>
            <rect x="-6" y="-14" width="112" height="14" rx="4" fill={G_YELLOW} stroke={G_INK} strokeWidth="3" />
            <path d="M20 -11.5L14 -2.5M42 -11.5L36 -2.5M64 -11.5L58 -2.5M86 -11.5L80 -2.5" stroke={G_INK} strokeWidth="7" />
          </g>
        </g>
        <circle cx="10" cy="22" r="5.5" fill={G_YELLOW} stroke={G_INK} strokeWidth="3" />
      </svg>
    </>
  );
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
    label: '資安', no: '第 3 節', color: TUB_GREEN, tilt: -1.5,
    icon: (
      <>
        <path d="M12 18V13A8 8 0 0 1 28 13V18" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <rect x="8" y="17" width="24" height="18" rx="5" fill="#fff" />
        <circle cx="20" cy="25" r="3" fill={TUB_GREEN} />
        <path d="M20 26V30" stroke={TUB_GREEN} strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
];

function Ticket({ label, no, color, tilt, icon, order }: { label: string; no: string; color: string; tilt: number; icon: ReactNode; order: number }) {
  const live = useIsActivePage();
  const pop: CSSProperties = live ? { animation: `w1130-in 640ms cubic-bezier(.3,1.4,.5,1) ${820 + order * 130}ms both` } : {};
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

const Gooldays: Page = () => {
  const live = useIsActivePage();
  const kicker = useMotion('rise', 0, 520);
  const title = useMotion('rise', 520, 600);
  const body = useMotion('rise', 680, 600);
  const disc = useMotion('pop', 200, 700);
  const verb: CSSProperties = live ? { animation: `w1130-verb 700ms ${EASE_OUT} 260ms both` } : { color: G_BLUE, fontVariationSettings: '"wght" 900', transform: 'rotate(-3deg)' };
  const step = 1 / 13;
  return (
    <Scene name="gooldays 進度" bg={LAVENDER} ink={G_INK}>
      <div style={{ position: 'absolute', left: 110, top: 176, zIndex: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 24, letterSpacing: '0.12em', ...heavy, ...kicker }}>
          <span style={{ opacity: 0.55 }}>GOOLDAYS ・ 本週</span>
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
        position: 'absolute', left: TRACK.cx - 250, top: TRACK.cy - 250, width: 500, height: 500, borderRadius: '50%', zIndex: 1,
        background: `repeating-radial-gradient(circle, transparent 0 22px, rgba(17,17,19,.045) 22px 24px), ${G_YELLOW}`, ...disc,
      }} />
      <EditDesk />

      {/* 線：火車踩著它繞 */}
      <svg width="1920" height="1080" style={{ position: 'absolute', left: 0, top: 0, zIndex: 2, pointerEvents: 'none' }} aria-hidden="true">
        <circle cx={TRACK.cx} cy={TRACK.cy} r={TRACK.r} fill="none" stroke={G_INK} strokeWidth="6" />
      </svg>

      {/* 雲霄飛車：淡淡開車；品質、壓力、資安三節載著歐歐、阿古（在睡）、樂樂（戴耳機）；蹦蹦踩滑板追在最後 */}
      <OnTrack at={0.36} w={176} h={150}>
        <Car tub={G_RED} label={G_YELLOW} nose />
        <Rider><Duo who="grape" w={130} gaze={[8, 2]} blink rim /></Rider>
      </OnTrack>
      <OnTrack at={0.36 - step} w={150} h={150}>
        <Car tub={G_INK} label={G_YELLOW} tag="品質" />
        <Rider><Duo who="main" w={130} gaze={[7, -2]} blink rim /></Rider>
      </OnTrack>
      <OnTrack at={0.36 - step * 2} w={150} h={150}>
        <Car tub={G_BLUE} label={G_PAPER} tag="壓力" />
        <Rider>
          <Duo who="oldie" w={130} gaze={[0, 4]} />
          <span style={{ position: 'absolute', left: 106, top: 4, fontSize: 26, color: G_INK, ...heavy, ...(live ? { animation: 'w1130-zz 2.2s ease-out infinite' } : { opacity: 0.7 }) }}>z</span>
        </Rider>
      </OnTrack>
      <OnTrack at={0.36 - step * 3} w={150} h={150}>
        <Car tub={TUB_GREEN} label={G_RED} tag="資安" />
        <Rider><Duo who="mint" w={130} gaze={[6, 0]} move="nod" blink /></Rider>
      </OnTrack>
      <OnTrack at={0.36 - step * 4.1} w={130} h={115} anchor="50% 104%">
        <Duo who="mini" w={130} gaze={[8, -2]} hobby="board" blink rim />
      </OnTrack>
    </Scene>
  );
};

export default [
  Cover,
  LastWeek,
  ThisWeek,
  Sandbox,
  Workshop,
  Gooldays,
] satisfies Page[];
