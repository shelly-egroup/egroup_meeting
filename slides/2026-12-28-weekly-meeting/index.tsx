import { useId, type CSSProperties, type ReactNode } from 'react';
import { useIsActivePage, useSlidePageNumber } from '@open-slide/core';
import type { DesignSystem, Page, SlideMeta, SlideTransition } from '@open-slide/core';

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
  title: '2026 / 12 / 28 週會',
  description: '上週完成 InfoCenter CRM 聲明書管理、跳題編輯、多選欄位修正與 2.0 介面優化，DBS 後台趨勢與轉換分析、財務健康儀表板、生活課題與文章導覽，Gooldays V9 客製 MV 剪輯流程、相簿加送 MV 與聖誕加映信；本週規劃 INFO 好理家在跨系統資料關聯、分享範本內容進事件，Gooldays 剪輯流程持續優化。',
  author: 'Shelly',
  createdAt: '2026-12-27T23:47:35.903Z',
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
  courseops: { main: c.coral, deep: '#B8402F', soft: c.coralSoft, onNavy: '#F2A193' },
  info: { main: c.teal, deep: c.teal, soft: c.tealSoft, onNavy: c.light },
  dbs: { main: c.gold, deep: c.goldDeep, soft: c.goldSoft, onNavy: c.goldBright },
  gooldays: { main: '#4b57ff', deep: '#2a37f5', soft: '#d9dcff', onNavy: '#B4BAFF' },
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
@keyframes w1228-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes w1228-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes w1228-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes w1228-pop { 0% { opacity: 0; transform: scale(0.82); } 65% { opacity: 1; transform: scale(1.06); } 100% { opacity: 1; transform: scale(1); } }
@keyframes w1228-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.35; transform: scale(0.8); } }
`;

function MotionStyles() {
  return <style>{motionCss}</style>;
}

function useMotion(name: 'rise' | 'fade' | 'grow' | 'pop', delay = 0, duration = 560): CSSProperties {
  const live = useIsActivePage();
  if (!live) return {};
  return { animation: `w1228-${name} ${duration}ms ${EASE_OUT} ${delay}ms both` };
}

function Footer({ color = c.muted }: { color?: string }) {
  const { current, total } = useSlidePageNumber();
  return (
    <footer style={{
      position: 'absolute', bottom: 52, left: 110, right: 110,
      display: 'flex', justifyContent: 'space-between',
      fontSize: 24, color, ...bold,
    }}>
      <span>2026 / 12 / 28 週會</span>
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

function Heading({ title, subtitle, accent }: { title: string; subtitle?: string; accent: string }) {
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
      {subtitle ? <p style={{ margin: '7px 0 0', fontSize: 29, color: c.muted, lineHeight: 1.35, ...bold, ...subIn }}>{subtitle}</p> : null}
    </header>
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
        animation: live ? 'w1228-pulse 1.6s ease-in-out infinite' : 'none',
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
  const pop = useMotion('pop', 700, 460);
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 12,
      padding: '10px 26px 10px 12px', borderRadius: 999, background: color, color: c.navy, fontSize: 30, lineHeight: 1, ...heavy, ...pop,
    }}>
      <span style={{ width: 36, height: 36, borderRadius: '50%', display: 'grid', placeItems: 'center', background: c.navy }}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M5 12.5L10 17.5L19 7.5" fill="none" stroke={color} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      已完成
    </span>
  );
}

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
        <div style={{ fontSize: 108, lineHeight: 1.1, letterSpacing: '-0.015em', ...heavy, ...date }}>2026 / 12 / 28</div>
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

function BoardItems({ children }: { children: ReactNode }) {
  return <div style={{ flex: 1, minHeight: 0, display: 'grid', gridAutoRows: 'minmax(0, 1fr)', marginTop: 24 }}>{children}</div>;
}

/** 列首的完成勾 */
function LineMark({ t }: { t: Tone }) {
  return (
    <span style={{ width: 44, height: 44, borderRadius: '50%', display: 'grid', placeItems: 'center', background: t.onNavy }}>
      <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
        <path d="M5 12.5L10 17.5L19 7.5" fill="none" stroke={c.navy} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** 一列一項：完成勾、系統標籤、標題、說明；children 放第二行補充 */
function Line({ tag, title, note, order, t, tagWidth = 96, titleWidth = 460, children }: {
  tag: string; title: string; note: string; order: number; t: Tone; tagWidth?: number; titleWidth?: number; children?: ReactNode;
}) {
  const rise = useMotion('rise', 380 + order * 110);
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: `44px ${tagWidth}px ${titleWidth}px 1fr`, alignItems: 'center', columnGap: 28,
      borderTop: `1px solid ${c.navyLine}`, ...rise,
    }}>
      <LineMark t={t} />
      <span style={{ color: t.onNavy, fontSize: 26, letterSpacing: '0.1em', whiteSpace: 'nowrap', ...heavy }}>{tag}</span>
      <span style={{ fontSize: 44, lineHeight: 1.2, ...heavy }}>{title}</span>
      <div>
        <div style={{ color: c.light, fontSize: 28, lineHeight: 1.35, ...bold }}>{note}</div>
        {children ? <div style={{ marginTop: 8, color: t.onNavy, fontSize: 28, lineHeight: 1.35, ...heavy }}>{children}</div> : null}
      </div>
    </div>
  );
}

function ListPage({ name, title, subtitle, t, children }: {
  name: string; title: string; subtitle: string; t: Tone; children: ReactNode;
}) {
  return (
    <Frame name={name}>
      <Heading title={title} subtitle={subtitle} accent={t.main} />
      <div style={{ display: 'grid', height: 620, marginTop: 32 }}>
        <ProgressBoard tag={title} t={t} done>
          <BoardItems>{children}</BoardItems>
        </ProgressBoard>
      </div>
    </Frame>
  );
}

// 上週完成與本週預計依系統分頁，每個細項各佔一列；Gooldays 在後面的場景頁
const LastWeekInfo: Page = () => (
  <ListPage name="上週完成 InfoCenter" title="上週完成" subtitle="InfoCenter" t={tone.info}>
    <Line order={0} tag="INFO" t={tone.info} title="CRM 聲明書管理" note="依權限管理聲明書，下架前提示使用狀況，保留既有連結及簽署紀錄" />
    <Line order={1} tag="INFO" t={tone.info} title="CRM 跳題編輯" note="僅更新有異動的答案與備註，避免產生多餘修改歷程" />
    <Line order={2} tag="INFO" t={tone.info} title="多選欄位修正" note="修正選項名稱含頓號時，資料被錯誤拆分的問題" />
    <Line order={3} tag="INFO" t={tone.info} title="2.0 介面優化" note="改善匯出分頁捲動、題目與答案辨識度、單位成員頭像及移除按鈕" />
  </ListPage>
);

/*
 * 本週預計的卡片：上方是狀態與系統，接著大標題與規劃內容，右下角是淡色編號。
 * 「本週」是深藍卡，「下一步」是淺色卡；卡內強調色與底色由 --w1228-accent、--w1228-card 傳給標籤與膠囊。
 * 沒有規劃內容的卡只放放大的標題。
 */
function PlanCard({ t, no, status, system, title, next = false, order, children }: {
  t: Tone; no: string; status: string; system: string; title: ReactNode; next?: boolean; order: number; children?: ReactNode;
}) {
  const live = useIsActivePage();
  const rise = useMotion('rise', 160 + order * 140);
  const accent = next ? t.deep : t.onNavy;
  const card = next ? t.soft : c.navy;
  const pill: CSSProperties = next
    ? { border: `3px solid ${accent}`, color: accent }
    : { background: accent, color: c.navy };
  return (
    <article style={{
      position: 'relative', overflow: 'hidden',
      padding: '40px 48px 46px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', borderRadius: 28,
      background: card, color: next ? c.navy : c.paper, '--w1228-accent': accent, '--w1228-card': card, ...rise,
    } as CSSProperties}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 22px', borderRadius: 999, fontSize: 26, lineHeight: 1.2, ...heavy, ...pill }}>
          {next ? null : (
            <span style={{ width: 12, height: 12, borderRadius: 99, background: c.navy, animation: live ? 'w1228-pulse 1.6s ease-in-out infinite' : 'none' }} />
          )}
          {status}{next ? ' →' : ''}
        </span>
        <span style={{ color: accent, fontSize: 26, letterSpacing: '0.12em', ...heavy }}>{system}</span>
      </div>
      <h2 style={{ margin: children ? '34px 0 0' : 'auto 0 0', fontSize: children ? 64 : 104, lineHeight: 1.15, letterSpacing: '-0.01em', ...heavy }}>{title}</h2>
      <span style={{ width: 96, height: 8, margin: children ? '28px 0 0' : '34px 0 auto', borderRadius: 99, background: accent }} />
      {children ? <div style={{ position: 'relative', zIndex: 1, marginTop: 40, display: 'grid', gap: 30 }}>{children}</div> : null}
      <span aria-hidden="true" style={{
        position: 'absolute', right: 34, bottom: -34, color: accent, opacity: next ? 0.22 : 0.16,
        fontSize: 230, lineHeight: 1, letterSpacing: '-0.04em', ...heavy,
      }}>{no}</span>
    </article>
  );
}

/** 卡片裡的一段規劃：小標，下面接內容（文字或膠囊） */
function PlanPart({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div style={{ color: 'var(--w1228-accent)', fontSize: 26, letterSpacing: '0.06em', ...heavy }}>{label}</div>
      <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 14 }}>{children}</div>
    </div>
  );
}

function PlanText({ text, note }: { text: string; note?: string }) {
  return (
    <div style={{ width: '100%' }}>
      <div style={{ fontSize: 42, lineHeight: 1.3, ...heavy }}>{text}</div>
      {note ? <div style={{ marginTop: 8, fontSize: 30, lineHeight: 1.4, opacity: 0.8, ...bold }}>{note}</div> : null}
    </div>
  );
}

function PlanChip({ label }: { label: string }) {
  return (
    <span style={{
      padding: '10px 22px', borderRadius: 14, border: '3px solid var(--w1228-accent)', background: 'var(--w1228-card)',
      fontSize: 33, lineHeight: 1.2, whiteSpace: 'nowrap', ...heavy,
    }}>{label}</span>
  );
}

const planGrid: CSSProperties = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26, height: 620, marginTop: 32 };

const ThisWeekInfo: Page = () => (
  <Frame name="本週預計 INFO 系統優化">
    <Heading title="本週預計" subtitle="INFO 系統優化" accent={tone.info.main} />
    <div style={planGrid}>
      <PlanCard order={0} no="01" t={tone.info} status="本週" system="INFO" title={<>好理家在與 Info<br />跨系統資料關聯</>}>
        <PlanPart label="規劃">
          <PlanText text="會員及範本資料獨立管理" />
        </PlanPart>
        <PlanPart label="依單位及會員授權範圍提供">
          <PlanChip label="查閱" />
          <PlanChip label="關聯" />
          <PlanChip label="撤銷" />
          <PlanChip label="轉介" />
        </PlanPart>
      </PlanCard>
      <PlanCard order={1} no="02" t={tone.info} status="本週" system="INFO" title={<>分享範本內容<br />進事件</>} />
    </div>
  </Frame>
);

const LastWeekDbs: Page = () => (
  <ListPage name="上週完成 好理家在／DBS" title="上週完成" subtitle="好理家在／DBS" t={tone.dbs}>
    <Line order={0} tag="DBS" t={tone.dbs} title="後台趨勢與轉換分析" note="優化查詢效能、增量載入、保留成功圖表及單項失敗重試">
      合成資料測試中，週轉換查詢由 1,154 毫秒降至 374 毫秒
    </Line>
    <Line order={1} tag="DBS" t={tone.dbs} title="財務健康儀表板" note="調整每項 25 分計分機制，新增初步分數、八項雷達圖及個人化改善建議" />
    <Line order={2} tag="DBS" t={tone.dbs} title="生活課題與文章導覽" note="29 個情境直接帶入對應文章，支援同主題切換，新增免費諮詢入口" />
  </ListPage>
);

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
@keyframes w1228-in { 0% { opacity: 0; transform: translateY(60px) scale(.7); } 60% { opacity: 1; transform: translateY(-10px) scale(1.05); } 100% { opacity: 1; transform: none; } }
@keyframes w1228-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }
@keyframes w1228-hop { 0%, 50%, 100% { transform: translateY(0) scale(1, 1); } 58% { transform: translateY(4px) scale(1.06, .92); } 72% { transform: translateY(-34px) scale(.96, 1.05); } 86% { transform: translateY(0) scale(1.06, .92); } 93% { transform: translateY(0) scale(1, 1); } }
@keyframes w1228-nod { 0%, 100% { transform: rotate(0) translateY(0); } 25% { transform: rotate(-6deg) translateY(-3px); } 50% { transform: rotate(0) translateY(2px); } 75% { transform: rotate(6deg) translateY(-3px); } }
@keyframes w1228-sway { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
@keyframes w1228-spin { to { transform: rotate(360deg); } }
@keyframes w1228-blink { 0%, 88%, 100% { transform: scaleY(1); } 92% { transform: scaleY(.08); } }
@keyframes w1228-flash { 0%, 70%, 100% { opacity: 0; } 74% { opacity: 1; } 82% { opacity: 0; } }
@keyframes w1228-snap { 0%, 66%, 100% { transform: translateY(0) rotate(0); } 70% { transform: translateY(3px) rotate(-3deg); } 78% { transform: translateY(-2px) rotate(1deg); } }
@keyframes w1228-specs { 0%, 40%, 100% { transform: translateY(0); } 60%, 80% { transform: translateY(9px); } }
@keyframes w1228-bar { 0%, 100% { transform: scaleY(.35); } 50% { transform: scaleY(1); } }
@keyframes w1228-page { 0%, 100% { transform: skewY(0); } 50% { transform: skewY(-3deg); } }
@keyframes w1228-ride {
  0% { transform: translateX(-120px); opacity: 0; }
  6% { opacity: 1; }
  40% { transform: translateX(240px) translateY(0); }
  47% { transform: translateX(330px) translateY(-80px) rotate(-12deg); }
  54% { transform: translateX(420px) translateY(0) rotate(0); }
  88% { opacity: 1; }
  100% { transform: translateX(720px); opacity: 0; }
}
@keyframes w1228-wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
`;

function loop(live: boolean, name: string, ms: number, delay = 0, extra: CSSProperties = {}): CSSProperties {
  return live ? { animation: `w1228-${name} ${ms}ms ease-in-out ${delay}ms infinite`, ...extra } : {};
}

/** 一對唱片角色。w 是整對的寬；gaze 是眼珠往哪看（viewBox 的點）；move 是他平常在幹嘛；hobby 是他手上的東西 */
function Duo({ who, w, gaze = [0, 0], move, delay = 0, rim = false, hobby, blink = false, style }: {
  who: Friend; w: number; gaze?: [number, number]; move?: 'bob' | 'hop' | 'nod' | 'sway'; delay?: number;
  rim?: boolean; hobby?: Hobby; blink?: boolean; style?: CSSProperties;
}) {
  const live = useIsActivePage();
  const k = DUO[who];
  const clip = `w1228-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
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
            <path d="M-98 -44C-126 -30 -122 -14 -92 -11" fill="none" stroke={G_INK} strokeWidth="5" strokeLinecap="round" />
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

/* —— gooldays 頁：照 gooldays 首頁「怎麼做」的場景做 —— */
const LAVENDER = '#d9dcff';
const TUB_GREEN = '#35c98b';

const sceneCss = `
@keyframes w1228-orbit { from { offset-distance: 0%; } to { offset-distance: 100%; } }
@keyframes w1228-playhead { from { left: 6%; } to { left: 92%; } }
@keyframes w1228-clap { 0%, 62%, 100% { transform: rotate(-26deg); } 70% { transform: rotate(0deg); } 78% { transform: rotate(-26deg); } }
@keyframes w1228-verb { from { color: rgba(26,34,184,.3); font-variation-settings: "wght" 200; transform: rotate(0); } to { color: #2a37f5; font-variation-settings: "wght" 900; transform: rotate(-3deg); } }
@keyframes w1228-zz { 0% { opacity: 0; transform: translate(0, 0) scale(.6); } 25% { opacity: 1; } 100% { opacity: 0; transform: translate(22px, -46px) scale(1.15); } }
@keyframes w1228-reel { to { transform: rotate(360deg); } }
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
      ...(live ? { animation: `w1228-orbit ${LAP_MS}ms linear ${-at * LAP_MS}ms infinite` } : {}),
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
            ...(live ? { animation: 'w1228-playhead 3.6s linear infinite' } : {}),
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
          <g style={live ? { animation: 'w1228-clap 2.4s ease-in-out infinite', transformOrigin: '0 0' } : { transform: 'rotate(-26deg)' }}>
            <rect x="-6" y="-14" width="112" height="14" rx="4" fill={G_YELLOW} stroke={G_INK} strokeWidth="3" />
            <path d="M20 -11.5L14 -2.5M42 -11.5L36 -2.5M64 -11.5L58 -2.5M86 -11.5L80 -2.5" stroke={G_INK} strokeWidth="7" />
          </g>
        </g>
        <circle cx="10" cy="22" r="5.5" fill={G_YELLOW} stroke={G_INK} strokeWidth="3" />
      </svg>
    </>
  );
}

const G_GREEN_DK = '#0f8a5c';

/** gooldays 的狀態分組：上週完成（綠色實心勾）、本週（藍色進行中）、之後目標（虛線圈＋和火車車廂同色的標籤） */
function StatusGroup({ label, color, gap = false, children }: { label: string; color: string; gap?: boolean; children: ReactNode }) {
  return (
    <section style={{ marginTop: gap ? 34 : 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, color, fontSize: 26, letterSpacing: '0.08em', ...heavy }}>
        {label}
        <span style={{ flex: 1, height: 3, borderRadius: 2, background: color, opacity: 0.35 }} />
      </div>
      <div style={{ marginTop: 14, display: 'grid', gap: 20 }}>{children}</div>
    </section>
  );
}

/** 之後目標：品質、壓力、資安，顏色對應火車上的三節車廂 */
const GOALS: [string, string][] = [['品質', G_INK], ['壓力', G_BLUE], ['資安', TUB_GREEN]];

function GoalRow({ order }: { order: number }) {
  const pop = useMotion('pop', 900 + order * 160, 460);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '52px 1fr', alignItems: 'center', columnGap: 20 }}>
      <span style={{ width: 52, height: 52, borderRadius: '50%', border: `4px dashed rgba(17,17,19,.45)`, boxSizing: 'border-box', ...pop }} />
      <span style={{ display: 'flex', gap: 14 }}>
        {GOALS.map(([label, col]) => (
          <span key={label} style={{ padding: '6px 24px', borderRadius: 12, background: col, color: '#fff', fontSize: 34, lineHeight: 1.2, ...heavy }}>{label}</span>
        ))}
        <span style={{ alignSelf: 'center', marginLeft: 6, fontSize: 30, color: 'rgba(17,17,19,.72)', ...heavy }}>＋ 持續優化</span>
      </span>
    </div>
  );
}

/** 上週完成的一項：綠色實心勾、標題，下面是說明 */
function GoolDoneRow({ title, note, order }: { title: string; note: string; order: number }) {
  const live = useIsActivePage();
  const pop: CSSProperties = live ? { animation: `w1228-pop 460ms ${EASE_OUT} ${900 + order * 160}ms both` } : {};
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '52px 1fr', alignItems: 'start', columnGap: 20 }}>
      <span style={{ width: 52, height: 52, borderRadius: '50%', display: 'grid', placeItems: 'center', background: G_GREEN_DK, boxShadow: '0 6px 14px rgba(15,138,92,.35)', ...pop }}>
        <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">
          <path d="M5 12.5L10 17.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <div>
        <div style={{ fontSize: 40, lineHeight: 1.2, color: G_INK, ...heavy }}>{title}</div>
        <div style={{ marginTop: 4, fontSize: 25, lineHeight: 1.35, color: 'rgba(17,17,19,.72)', whiteSpace: 'nowrap', ...heavy }}>{note}</div>
      </div>
    </div>
  );
}

/** 本週的一項：藍色進行中圈、標題、說明與「進行中」標籤；有 href 時標題文字可點開 */
function StatusRow({ title, note, href, order }: { title: string; note: string; href?: string; order: number }) {
  const live = useIsActivePage();
  const pop: CSSProperties = live ? { animation: `w1228-pop 460ms ${EASE_OUT} ${900 + order * 160}ms both` } : {};
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '52px 220px 1fr', alignItems: 'center', columnGap: 20 }}>
      <span style={{ width: 52, height: 52, borderRadius: '50%', display: 'grid', placeItems: 'center', border: `4px solid ${G_BLUE}`, boxSizing: 'border-box', ...pop }}>
        <span style={{ width: 18, height: 18, borderRadius: '50%', background: G_BLUE, animation: live ? 'w1228-pulse 1.6s ease-in-out infinite' : 'none' }} />
      </span>
      <span style={{ fontSize: 42, lineHeight: 1.15, color: G_INK, ...heavy }}>
        {href ? <a href={href} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>{title}</a> : title}
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, lineHeight: 1.35, color: 'rgba(17,17,19,.72)', whiteSpace: 'nowrap', ...heavy }}>
        {note}
        <span style={{ padding: '4px 14px', borderRadius: 999, background: G_BLUE, color: '#fff', fontSize: 20 }}>進行中</span>
      </span>
    </div>
  );
}

const Gooldays: Page = () => {
  const live = useIsActivePage();
  const kicker = useMotion('rise', 0, 520);
  const body = useMotion('rise', 520, 600);
  const disc = useMotion('pop', 200, 700);
  const verb: CSSProperties = live ? { animation: `w1228-verb 700ms ${EASE_OUT} 260ms both` } : { color: G_BLUE, fontVariationSettings: '"wght" 900', transform: 'rotate(-3deg)' };
  const step = 1 / 13;
  return (
    <Scene name="gooldays 進度" bg={LAVENDER} ink={G_INK}>
      <div style={{ position: 'absolute', left: 110, top: 140, zIndex: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 24, letterSpacing: '0.12em', ...heavy, ...kicker }}>
          <span style={{ opacity: 0.55 }}>GOOLDAYS</span>
          <a href="https://dev.gooldays.com/" target="_blank" rel="noreferrer" style={{ color: G_BLUE, textDecoration: 'none', letterSpacing: 0 }}>dev.gooldays.com ↗</a>
        </div>
        <p aria-hidden="true" style={{
          margin: '4px 0 0 -10px', fontFamily: 'var(--osd-font-display)', fontSize: 150, lineHeight: 0.98,
          transformOrigin: '0% 80%', fontWeight: 900, ...verb,
        }}>剪</p>
        <div style={{ marginTop: 12, ...body }}>
          <StatusGroup label="上週完成" color={G_GREEN_DK}>
            <GoolDoneRow order={0} title="V9 客製 MV 剪輯流程" note="整併剪輯指引、完整視聽並重新驗收，同步測試及正式環境" />
            <GoolDoneRow order={1} title="相簿加送 MV 與聖誕加映信" note="多次加送 MV、逐支管理歌詞音檔，新增聖誕信件與影片連結" />
          </StatusGroup>
          <StatusGroup label="本週" color={G_BLUE} gap>
            <StatusRow order={2} title="剪輯流程" note="持續優化" href="https://gooldays-memoryfilm.egroup-task2.chatgpt.site/#album" />
          </StatusGroup>
          <StatusGroup label="之後目標" color="rgba(17,17,19,.6)" gap>
            <GoalRow order={3} />
          </StatusGroup>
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

      {/* 雲霄飛車：淡淡開車；品質、壓力、資安（之後目標，對應左邊三個標籤）載著歐歐、阿古、樂樂（戴耳機）；蹦蹦踩滑板追在最後 */}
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
        <Rider><Duo who="oldie" w={130} gaze={[7, 0]} blink /></Rider>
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
  LastWeekInfo,
  ThisWeekInfo,
  LastWeekDbs,
  Gooldays,
] satisfies Page[];
