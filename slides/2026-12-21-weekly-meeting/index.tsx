import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useIsActivePage, useSlidePageNumber } from '@open-slide/core';
import type { DesignSystem, Page, SlideMeta, SlideTransition } from '@open-slide/core';
import curtainStill from './assets/curtain-closed.jpg';

const filmVideo = new URL('./assets/gooldays-premiere.mp4', import.meta.url).href;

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
  title: '2026 / 12 / 21 週會',
  description: '上週完成 InfoCenter 電子報成效分析、CRM 動態欄位修正、聲明書管理、Info 2.0 介面與上傳來源辨識，DBS 錄音檔重複上傳與後端健康檢查修正，CourseOps 申請與案件管理、AI 課程顧問、案件列表設定，Gooldays MV 剪輯指引、手機相簿、行銷片與番外 MV；本週規劃 INFO 過濾站優化與好理家在跨系統資料關聯，DBS 財務健康儀表板與生活課題情境頁優化，Gooldays 剪輯流程持續優化。',
  author: 'Shelly',
  createdAt: '2026-12-20T23:52:45.183Z',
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
@keyframes w1221-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes w1221-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes w1221-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes w1221-pop { 0% { opacity: 0; transform: scale(0.82); } 65% { opacity: 1; transform: scale(1.06); } 100% { opacity: 1; transform: scale(1); } }
@keyframes w1221-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.35; transform: scale(0.8); } }
`;

function MotionStyles() {
  return <style>{motionCss}</style>;
}

function useMotion(name: 'rise' | 'fade' | 'grow' | 'pop', delay = 0, duration = 560): CSSProperties {
  const live = useIsActivePage();
  if (!live) return {};
  return { animation: `w1221-${name} ${duration}ms ${EASE_OUT} ${delay}ms both` };
}

function Footer({ color = c.muted }: { color?: string }) {
  const { current, total } = useSlidePageNumber();
  return (
    <footer style={{
      position: 'absolute', bottom: 52, left: 110, right: 110,
      display: 'flex', justifyContent: 'space-between',
      fontSize: 24, color, ...bold,
    }}>
      <span>2026 / 12 / 21 週會</span>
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
        animation: live ? 'w1221-pulse 1.6s ease-in-out infinite' : 'none',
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
        <div style={{ fontSize: 108, lineHeight: 1.1, letterSpacing: '-0.015em', ...heavy, ...date }}>2026 / 12 / 21</div>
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

/** PR 連結小籤，放在說明下面 */
function Ref({ href, label, color }: { href: string; label: string; color: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" style={{
      display: 'inline-flex', alignItems: 'center', padding: '3px 14px', borderRadius: 999,
      background: '#153F62', color, fontSize: 21, lineHeight: 1.25, textDecoration: 'none', whiteSpace: 'nowrap', ...heavy,
    }}>{label} ↗</a>
  );
}

const githubPr = (repo: string, no: number) => `https://github.com/eGroupAI/${repo}/pull/${no}`;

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

/** 一列一項：完成勾、系統標籤、標題、說明；children 放 PR 連結 */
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
        {children ? <div style={{ marginTop: 8, display: 'flex', gap: 10 }}>{children}</div> : null}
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
  <ListPage name="上週完成 InfoCenter 1" title="上週完成" subtitle="InfoCenter" t={tone.info}>
    <Line order={0} tag="INFO" t={tone.info} title="電子報跨月份成效分析" note="支援跨月份、多期電子報成效分析及 Excel 匯出" />
    <Line order={1} tag="INFO" t={tone.info} title="電子報寄送重試追蹤" note="修正寄送工作重試時追蹤紀錄缺漏問題" />
    <Line order={2} tag="INFO" t={tone.info} title="CRM 動態欄位編輯" note="修正編輯單一欄位時，其他未修改答案及歷程被重寫的問題" />
    <Line order={3} tag="INFO" t={tone.info} title="CRM 多選選項拆分" note="修正多選選項包含頓號時，內容被錯誤拆分的問題" />
    <Line order={4} tag="INFO" t={tone.info} title="聲明書上傳與下架" note="依既有權限管理聲明書上傳及批次下架" />
    <Line order={5} tag="INFO" t={tone.info} title="聲明書下架狀況" note="下架前顯示使用狀況，保留既有分享連結及簽署紀錄" />
  </ListPage>
);

const LastWeekInfo2: Page = () => (
  <ListPage name="上週完成 InfoCenter 2" title="上週完成" subtitle="InfoCenter · Info 2.0 介面優化" t={tone.info}>
    <Line order={0} tag="INFO" t={tone.info} title="匯出欄位群組捲動" note="修正匯出動態欄位群組過多時無法捲動的問題" />
    <Line order={1} tag="INFO" t={tone.info} title="資料內頁辨識度" note="改善資料內頁欄位題目與答案的辨識度" />
    <Line order={2} tag="INFO" t={tone.info} title="成員頭像與按鈕" note="改善事件單位成員頭像及移除按鈕的可讀性" />
    <Line order={3} tag="INFO" t={tone.info} title="個人檔案上傳來源" note="新增分享連結上傳來源紀錄及前端顯示" />
  </ListPage>
);

/*
 * 本週預計的卡片：上方是狀態與系統，接著大標題與規劃內容，右下角是淡色編號。
 * 「本週」是深藍卡，「下一步」是淺色卡；卡內強調色與底色由 --w1221-accent、--w1221-card 傳給標籤與膠囊。
 */
function PlanCard({ t, no, status, system, title, next = false, order, children }: {
  t: Tone; no: string; status: string; system: string; title: ReactNode; next?: boolean; order: number; children: ReactNode;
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
      background: card, color: next ? c.navy : c.paper, '--w1221-accent': accent, '--w1221-card': card, ...rise,
    } as CSSProperties}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 22px', borderRadius: 999, fontSize: 26, lineHeight: 1.2, ...heavy, ...pill }}>
          {next ? null : (
            <span style={{ width: 12, height: 12, borderRadius: 99, background: c.navy, animation: live ? 'w1221-pulse 1.6s ease-in-out infinite' : 'none' }} />
          )}
          {status}{next ? ' →' : ''}
        </span>
        <span style={{ color: accent, fontSize: 26, letterSpacing: '0.12em', ...heavy }}>{system}</span>
      </div>
      <h2 style={{ margin: '34px 0 0', fontSize: 64, lineHeight: 1.15, letterSpacing: '-0.01em', ...heavy }}>{title}</h2>
      <span style={{ width: 96, height: 8, marginTop: 28, borderRadius: 99, background: accent }} />
      <div style={{ position: 'relative', zIndex: 1, marginTop: 40, display: 'grid', gap: 30 }}>{children}</div>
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
      <div style={{ color: 'var(--w1221-accent)', fontSize: 26, letterSpacing: '0.06em', ...heavy }}>{label}</div>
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
      padding: '10px 22px', borderRadius: 14, border: '3px solid var(--w1221-accent)', background: 'var(--w1221-card)',
      fontSize: 33, lineHeight: 1.2, whiteSpace: 'nowrap', ...heavy,
    }}>{label}</span>
  );
}

const planGrid: CSSProperties = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26, height: 620, marginTop: 32 };

const ThisWeekInfo: Page = () => (
  <Frame name="本週預計 INFO 系統優化">
    <Heading title="本週預計" subtitle="INFO 系統優化" accent={tone.info.main} />
    <div style={planGrid}>
      <PlanCard order={0} no="01" t={tone.info} status="本週" system="INFO" title="分享範本過濾站優化">
        <PlanPart label="規劃">
          <PlanText text="多候選人覆核機制" note="避免共用手機或信箱造成客戶資料誤合併" />
        </PlanPart>
      </PlanCard>
      <PlanCard order={1} no="02" next t={tone.info} status="下一步" system="INFO" title={<>好理家在與 Info<br />跨系統資料關聯</>}>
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
    </div>
  </Frame>
);

const LastWeekDbs: Page = () => (
  <ListPage name="上週完成 好理家在／DBS" title="上週完成" subtitle="好理家在／DBS" t={tone.dbs}>
    <Line order={0} tag="DBS" t={tone.dbs} title="錄音檔拖曳上傳" note="修正拖曳錄音檔時重複上傳的問題">
      <Ref href={githubPr('dbs-client', 3143)} label="PR #3143" color={tone.dbs.onNavy} />
    </Line>
    <Line order={1} tag="DBS" t={tone.dbs} title="後端健康檢查" note="調整後端健康檢查機制，避免服務尚未就緒就接收流量">
      <Ref href={githubPr('infocenter-backend', 7834)} label="PR #7834" color={tone.dbs.onNavy} />
    </Line>
  </ListPage>
);

const ThisWeekDbs: Page = () => (
  <Frame name="本週預計 好理家在／DBS">
    <Heading title="本週預計" subtitle="好理家在／DBS" accent={tone.dbs.main} />
    <div style={planGrid}>
      <PlanCard order={0} no="01" t={tone.dbs} status="本週" system="DBS" title="財務健康儀表板優化">
        <PlanPart label="規劃調整">
          <PlanChip label="計分方式" />
          <PlanChip label="初步分數" />
          <PlanChip label="雷達圖" />
          <PlanChip label="動態建議" />
        </PlanPart>
      </PlanCard>
      <PlanCard order={1} no="02" t={tone.dbs} status="本週" system="DBS" title="生活課題情境頁優化">
        <PlanPart label="規劃">
          <PlanChip label="同主題情境文章切換" />
          <PlanChip label="新增免費諮詢入口" />
          <PlanChip label="更新債務相關文案" />
        </PlanPart>
      </PlanCard>
    </div>
  </Frame>
);

const COURSE_TAG = 176;

const LastWeekCourseOps: Page = () => (
  <ListPage name="上週完成 CourseOps" title="上週完成" subtitle="CourseOps 課程管理系統" t={tone.courseops}>
    <Line order={0} tag="COURSEOPS" tagWidth={COURSE_TAG} titleWidth={400} t={tone.courseops} title="案件管理介面" note="改善完成狀態、進度條、手機案件頁及空狀態設計">
      <Ref href={githubPr('courseops-backend', 43)} label="PR #43" color={tone.courseops.onNavy} />
    </Line>
    <Line order={1} tag="COURSEOPS" tagWidth={COURSE_TAG} titleWidth={400} t={tone.courseops} title="申請網址與提示" note="調整申請網址安全性及操作成功、失敗提示">
      <Ref href={githubPr('courseops-backend', 43)} label="PR #43" color={tone.courseops.onNavy} />
    </Line>
    <Line order={2} tag="COURSEOPS" tagWidth={COURSE_TAG} titleWidth={400} t={tone.courseops} title="AI 課程顧問優化" note="調整對話流程，先釐清申請者需求，再提供初步講綱">
      <Ref href={githubPr('courseops-backend', 44)} label="PR #44" color={tone.courseops.onNavy} />
    </Line>
    <Line order={3} tag="COURSEOPS" tagWidth={COURSE_TAG} titleWidth={400} t={tone.courseops} title="申請書及案件列表" note="調整系統題目辨識機制，支援管理員自訂案件列表欄位、名稱及排序">
      <Ref href={githubPr('courseops-backend', 45)} label="PR #45" color={tone.courseops.onNavy} />
    </Line>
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
@keyframes w1221-in { 0% { opacity: 0; transform: translateY(60px) scale(.7); } 60% { opacity: 1; transform: translateY(-10px) scale(1.05); } 100% { opacity: 1; transform: none; } }
@keyframes w1221-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }
@keyframes w1221-hop { 0%, 50%, 100% { transform: translateY(0) scale(1, 1); } 58% { transform: translateY(4px) scale(1.06, .92); } 72% { transform: translateY(-34px) scale(.96, 1.05); } 86% { transform: translateY(0) scale(1.06, .92); } 93% { transform: translateY(0) scale(1, 1); } }
@keyframes w1221-nod { 0%, 100% { transform: rotate(0) translateY(0); } 25% { transform: rotate(-6deg) translateY(-3px); } 50% { transform: rotate(0) translateY(2px); } 75% { transform: rotate(6deg) translateY(-3px); } }
@keyframes w1221-sway { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
@keyframes w1221-spin { to { transform: rotate(360deg); } }
@keyframes w1221-blink { 0%, 88%, 100% { transform: scaleY(1); } 92% { transform: scaleY(.08); } }
@keyframes w1221-flash { 0%, 70%, 100% { opacity: 0; } 74% { opacity: 1; } 82% { opacity: 0; } }
@keyframes w1221-snap { 0%, 66%, 100% { transform: translateY(0) rotate(0); } 70% { transform: translateY(3px) rotate(-3deg); } 78% { transform: translateY(-2px) rotate(1deg); } }
@keyframes w1221-specs { 0%, 40%, 100% { transform: translateY(0); } 60%, 80% { transform: translateY(9px); } }
@keyframes w1221-bar { 0%, 100% { transform: scaleY(.35); } 50% { transform: scaleY(1); } }
@keyframes w1221-page { 0%, 100% { transform: skewY(0); } 50% { transform: skewY(-3deg); } }
@keyframes w1221-ride {
  0% { transform: translateX(-120px); opacity: 0; }
  6% { opacity: 1; }
  40% { transform: translateX(240px) translateY(0); }
  47% { transform: translateX(330px) translateY(-80px) rotate(-12deg); }
  54% { transform: translateX(420px) translateY(0) rotate(0); }
  88% { opacity: 1; }
  100% { transform: translateX(720px); opacity: 0; }
}
@keyframes w1221-wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
`;

function loop(live: boolean, name: string, ms: number, delay = 0, extra: CSSProperties = {}): CSSProperties {
  return live ? { animation: `w1221-${name} ${ms}ms ease-in-out ${delay}ms infinite`, ...extra } : {};
}

/** 一對唱片角色。w 是整對的寬；gaze 是眼珠往哪看（viewBox 的點）；move 是他平常在幹嘛；hobby 是他手上的東西 */
function Duo({ who, w, gaze = [0, 0], move, delay = 0, rim = false, hobby, blink = false, style }: {
  who: Friend; w: number; gaze?: [number, number]; move?: 'bob' | 'hop' | 'nod' | 'sway'; delay?: number;
  rim?: boolean; hobby?: Hobby; blink?: boolean; style?: CSSProperties;
}) {
  const live = useIsActivePage();
  const k = DUO[who];
  const clip = `w1221-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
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
@keyframes w1221-orbit { from { offset-distance: 0%; } to { offset-distance: 100%; } }
@keyframes w1221-playhead { from { left: 6%; } to { left: 92%; } }
@keyframes w1221-clap { 0%, 62%, 100% { transform: rotate(-26deg); } 70% { transform: rotate(0deg); } 78% { transform: rotate(-26deg); } }
@keyframes w1221-verb { from { color: rgba(26,34,184,.3); font-variation-settings: "wght" 200; transform: rotate(0); } to { color: #2a37f5; font-variation-settings: "wght" 900; transform: rotate(-3deg); } }
@keyframes w1221-zz { 0% { opacity: 0; transform: translate(0, 0) scale(.6); } 25% { opacity: 1; } 100% { opacity: 0; transform: translate(22px, -46px) scale(1.15); } }
@keyframes w1221-reel { to { transform: rotate(360deg); } }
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
      ...(live ? { animation: `w1221-orbit ${LAP_MS}ms linear ${-at * LAP_MS}ms infinite` } : {}),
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
            ...(live ? { animation: 'w1221-playhead 3.6s linear infinite' } : {}),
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
          <g style={live ? { animation: 'w1221-clap 2.4s ease-in-out infinite', transformOrigin: '0 0' } : { transform: 'rotate(-26deg)' }}>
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
    <section style={{ marginTop: gap ? 14 : 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, color, fontSize: 26, letterSpacing: '0.08em', ...heavy }}>
        {label}
        <span style={{ flex: 1, height: 3, borderRadius: 2, background: color, opacity: 0.35 }} />
      </div>
      <div style={{ marginTop: 10, display: 'grid', gap: 10 }}>{children}</div>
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

/** 上週完成的一項：綠色實心勾、標題與已合併的 PR，下面一行說明 */
function GoolDoneRow({ title, note, pr, order }: { title: string; note: string; pr: string; order: number }) {
  const live = useIsActivePage();
  const pop: CSSProperties = live ? { animation: `w1221-pop 460ms ${EASE_OUT} ${900 + order * 160}ms both` } : {};
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '52px 1fr', alignItems: 'start', columnGap: 20 }}>
      <span style={{ width: 52, height: 52, borderRadius: '50%', display: 'grid', placeItems: 'center', background: G_GREEN_DK, boxShadow: '0 6px 14px rgba(15,138,92,.35)', ...pop }}>
        <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">
          <path d="M5 12.5L10 17.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 40, lineHeight: 1.2, color: G_INK, ...heavy }}>
          {title}
          <a href={`https://github.com/eGroupAI/gooldays/pull/${pr}`} target="_blank" rel="noreferrer" style={{ padding: '3px 14px', borderRadius: 999, background: G_BLUE, color: '#fff', fontSize: 21, lineHeight: 1.3, textDecoration: 'none' }}>PR #{pr} ↗</a>
        </div>
        <div style={{ marginTop: 4, fontSize: 25, lineHeight: 1.35, color: 'rgba(17,17,19,.72)', whiteSpace: 'nowrap', ...heavy }}>{note}</div>
      </div>
    </div>
  );
}

/** 上週完成、沒有細項說明的一項：綠色實心勾＋名稱；有 href 時附 YouTube 連結 */
function GoolDoneItem({ label, href, order }: { label: string; href?: string; order: number }) {
  const live = useIsActivePage();
  const pop: CSSProperties = live ? { animation: `w1221-pop 460ms ${EASE_OUT} ${900 + order * 160}ms both` } : {};
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '52px 1fr', alignItems: 'center', columnGap: 20 }}>
      <span style={{ width: 52, height: 52, borderRadius: '50%', display: 'grid', placeItems: 'center', background: G_GREEN_DK, boxShadow: '0 6px 14px rgba(15,138,92,.35)', ...pop }}>
        <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">
          <path d="M5 12.5L10 17.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 40, lineHeight: 1.2, color: G_INK, ...heavy }}>
        {label}
        {href ? (
          <a href={href} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 14px', borderRadius: 999, background: G_RED, color: '#fff', fontSize: 21, lineHeight: 1.3, textDecoration: 'none' }}>
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 4L20 12L6 20Z" fill="currentColor" /></svg>
            YouTube ↗
          </a>
        ) : null}
      </span>
    </div>
  );
}

/** 本週的一項：藍色進行中圈、標題、說明與「進行中」標籤；有 href 時標題文字可點開 */
function StatusRow({ title, note, href, order }: { title: string; note: string; href?: string; order: number }) {
  const live = useIsActivePage();
  const pop: CSSProperties = live ? { animation: `w1221-pop 460ms ${EASE_OUT} ${900 + order * 160}ms both` } : {};
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '52px 220px 1fr', alignItems: 'center', columnGap: 20 }}>
      <span style={{ width: 52, height: 52, borderRadius: '50%', display: 'grid', placeItems: 'center', border: `4px solid ${G_BLUE}`, boxSizing: 'border-box', ...pop }}>
        <span style={{ width: 18, height: 18, borderRadius: '50%', background: G_BLUE, animation: live ? 'w1221-pulse 1.6s ease-in-out infinite' : 'none' }} />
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
  const verb: CSSProperties = live ? { animation: `w1221-verb 700ms ${EASE_OUT} 260ms both` } : { color: G_BLUE, fontVariationSettings: '"wght" 900', transform: 'rotate(-3deg)' };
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
            <GoolDoneRow order={0} title="客製 MV 剪輯指引優化" note="更新 V9 剪輯指引、繁體中文對照及後台製作說明" pr="884" />
            <GoolDoneRow order={1} title="手機相簿操作優化" note="修正頁籤捲動跳動及場記板填寫後無法重新選擇的問題" pr="578" />
            <GoolDoneItem order={2} label="行銷片" />
            <GoolDoneItem order={3} label="番外 MV" href="https://www.youtube.com/watch?v=MvJgoszfNnI" />
          </StatusGroup>
          <StatusGroup label="本週" color={G_BLUE} gap>
            <StatusRow order={4} title="剪輯流程" note="持續優化" href="https://gooldays-memoryfilm.egroup-task2.chatgpt.site/#album" />
          </StatusGroup>
          <StatusGroup label="之後目標" color="rgba(17,17,19,.6)" gap>
            <GoalRow order={5} />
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

/* —— 放映頁：坐在 gooldays 放映廳裡。按一下，絨布幕往兩側收攏、燈暗下來，鏡頭從座位推進到影片滿版 —— */
/** 影片從黑畫面起頭：布幕拉開到看得見銀幕時才開始播 */
const FILM_START_MS = 450;
const CURTAIN_MS = 1150;
/** 簡報筆與鍵盤的「下一頁」鍵；最後一頁沒有下一頁，按下去等於開演 */
const NEXT_KEYS = ['ArrowRight', 'ArrowDown', 'PageDown', ' '];

/*
 * 鏡頭推進：銀幕在廳裡是 960×540、中心 (960, 406)，推到底剛好是整個畫布。
 * 影片不放在鏡頭層裡，而是自己從 0.5 倍放大到 1 倍；它和 w1221-far 的時間、曲線必須一致，兩者才會貼合。
 * 越靠近觀眾的層（布幕、座椅）放得越大，才有往前走的縱深。
 */
const hallCss = `
.w1221-far, .w1221-near, .w1221-seats, .w1221-film { transition: transform 1500ms cubic-bezier(.6, 0, .16, 1) 700ms, filter 700ms ease-in-out 300ms, border-radius 350ms ease-in 1850ms, color 500ms ease-out 450ms; }
.w1221-far, .w1221-near, .w1221-seats { position: absolute; inset: 0; transform-origin: 960px 406px; }
.w1221-seats { color: rgba(255, 112, 72, .42); }
.w1221-open .w1221-far { transform: translateY(134px) scale(2); filter: brightness(.6); }
.w1221-open .w1221-near { transform: translateY(134px) scale(2.7); filter: brightness(.62); }
.w1221-open .w1221-seats { transform: translateY(420px) scale(3.3); color: rgba(206, 218, 255, .62); }
.w1221-film { transform: translateY(-134px) scale(.5); border-radius: 20px; }
.w1221-open .w1221-film { transform: none; border-radius: 0; }
.w1221-bill { transition: opacity 180ms ease-in, transform 180ms ease-in; }
.w1221-open .w1221-bill { opacity: 0; transform: scale(1.04); }
.w1221-cue { transition: transform 160ms ease-out; }
.w1221-stage:hover .w1221-cue { transform: scale(1.08); }
.w1221-glow { opacity: 0; transition: opacity 350ms ease-out 480ms; }
.w1221-open .w1221-glow { opacity: 1; }
.w1221-half { transition: transform ${CURTAIN_MS}ms cubic-bezier(.5, 0, .2, 1); }
.w1221-open .w1221-half-l { transform: translateX(-102%); }
.w1221-open .w1221-half-r { transform: translateX(102%); }
@media (prefers-reduced-motion: reduce) {
  .w1221-far, .w1221-near, .w1221-seats, .w1221-film, .w1221-half { transition-duration: 1ms; transition-delay: 0s; }
}
`;

/** 絨布幕與上緣短幔的片段著色器：uOpen 0 是闔上、1 是收在兩側；布以外的地方透明，只留布的影子 */
const VELVET_FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uOpen;
uniform float uTime;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

// 布幕內緣：上緣先被拉走，下襬慢半拍
float edgeAt(float y) {
  float v = y / 1080.0;
  float q = clamp(uOpen * 1.26 - 0.26 * v * v, 0.0, 1.0);
  q = q * q * (3.0 - 2.0 * q);
  float sway = sin(v * 3.0 + uTime * 0.7) * 2.5 * (1.0 - q) * v;
  return mix(961.0, 176.0 + 46.0 * v * v, q) + sway;
}

// 布褶高度；x 由外側量到中間。布收得越窄，褶越深
float fold(float x, float y, out float ridge) {
  float e = edgeAt(y);
  float u = x / e;
  float v = y / 1080.0;
  float tight = 1.0 - e / 961.0;
  float ph = u * 10.5 + 0.55 * noise(vec2(u * 5.0, 1.7)) + 0.16 * noise(vec2(u * 9.0, v * 2.2 + uTime * 0.05)) * (0.4 + v);
  float a = 6.2831853 * ph;
  ridge = 0.72 * sin(a) + 0.22 * sin(2.0 * a + 1.1 + 1.5 * noise(vec2(u * 4.0, v * 1.3))) + 0.08 * sin(3.0 * a + 0.6);
  return ridge * mix(21.0, 30.0, tight);
}

vec3 gold(float shade) { return mix(vec3(0.22, 0.085, 0.012), vec3(1.0, 0.64, 0.17), shade); }

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) * (1920.0 / uRes.x);
  float side = p.x < 960.0 ? 1.0 : -1.0;
  float x = p.x < 960.0 ? p.x : 1920.0 - p.x;
  float y = p.y;
  float e = edgeAt(y);
  vec3 col = vec3(0.0);
  float alpha = 0.0;

  // 聚光：開演前打在正中間
  vec2 sp = (p - vec2(960.0, 500.0)) / vec2(980.0, 660.0);
  float spot = mix(0.10, 1.0, exp(-1.9 * dot(sp, sp)));

  if (x < e) {
    float r, r1, r2, r3;
    float h = fold(x, y, r);
    float dx = (fold(x + 1.5, y, r1) - fold(x - 1.5, y, r2)) / 3.0;
    float dy = (fold(x, y + 6.0, r3) - h) / 6.0;
    vec3 n = normalize(vec3(-dx, -dy, 1.0));
    vec3 l = normalize(vec3((960.0 - x) / 1500.0 + 0.18, -0.42, 0.86));
    float diff = max(dot(n, l), 0.0);
    float ao = mix(0.16, 1.0, smoothstep(-0.95, 0.55, r));
    float sheen = pow(1.0 - n.z, 2.2) * smoothstep(-0.5, 0.6, r);
    float nap = 0.93 + 0.14 * noise(vec2(x * 0.55, y * 0.06)) * noise(vec2(x * 0.08, y * 0.012));
    vec3 base = vec3(0.60, 0.024, 0.012);
    col = base * (0.10 + 1.25 * diff * diff) * ao * nap;
    col += vec3(1.0, 0.20, 0.07) * sheen * 0.34 * ao;

    // 內緣的金色滾邊
    float trim = e - x;
    float w = mix(6.0, 11.0, smoothstep(0.0, 0.25, uOpen));
    if (trim < w) {
      float k = trim / w;
      float braid = 0.5 + 0.5 * sin((y + trim * 1.4) * 0.55);
      col = gold((0.30 + 0.70 * sin(k * 3.1416)) * (0.62 + 0.38 * braid)) * 0.9;
    } else {
      col *= mix(0.45, 1.0, smoothstep(w, w + 26.0, trim));
    }
    col *= mix(1.0, 0.35, smoothstep(820.0, 1080.0, y) * 0.5);
    col *= spot * 1.5;
    alpha = 1.0;
  } else {
    // 布幕落在廳內的影子
    alpha = 0.62 * exp(-(x - e) / 46.0) * smoothstep(0.0, 0.12, uOpen);
  }

  // 上緣短幔：一道道弧形垂褶
  float sw = 240.0;
  float s = fract(p.x / sw) * 2.0 - 1.0;
  float drop = 62.0 + 58.0 * (1.0 - s * s);
  if (y < drop) {
    float d = y / drop;
    float wave = d * 4.2 + 0.25 * noise(vec2(p.x * 0.02, 3.0));
    float f = sin(wave * 6.2831853);
    float g = cos(wave * 6.2831853);
    float lit = clamp(0.52 + 0.50 * g, 0.0, 1.0) * mix(0.35, 1.0, smoothstep(-1.0, 0.5, f));
    float pleat = mix(0.30, 1.0, smoothstep(0.0, 0.30, 1.0 - abs(s)));
    vec3 c = vec3(0.56, 0.022, 0.012) * (0.08 + 1.05 * lit) * pleat + vec3(1.0, 0.16, 0.08) * 0.10 * pow(lit, 3.0) * pleat;
    float b = drop - y;
    if (b < 20.0) c = b < 13.0 ? gold(0.28 + 0.45 * pow(0.5 + 0.5 * sin(p.x * 1.1), 1.5)) : gold(0.55 + 0.4 * sin((b - 13.0) / 7.0 * 3.1416));
    float vs = mix(0.28, 1.0, exp(-1.5 * sp.x * sp.x));
    col = c * vs * 0.95 * mix(0.55, 1.0, d);
    alpha = 1.0;
  } else {
    float sh = 0.68 * exp(-(y - drop) / 34.0);
    col *= 1.0 - sh;
    alpha = max(alpha, sh * 0.9);
  }

  col = col / (1.0 + 0.22 * col);
  col = pow(col, vec3(1.0 / 2.2));
  gl_FragColor = vec4(col * step(0.999, alpha), alpha);
}
`;

const VELVET_VERT = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }';

/** 建立畫布幕的函式；瀏覽器不支援 WebGL 時回傳 null */
function velvetPainter(canvas: HTMLCanvasElement): ((open: number, time: number) => void) | null {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, VELVET_VERT], [gl.FRAGMENT_SHADER, VELVET_FRAG]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(gl.getUniformLocation(program, 'uRes'), canvas.width, canvas.height);
  const uOpen = gl.getUniformLocation(program, 'uOpen');
  const uTime = gl.getUniformLocation(program, 'uTime');
  return (open, time) => {
    gl.uniform1f(uOpen, open);
    gl.uniform1f(uTime, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/** 布幕的靜態圖：縮圖與匯出用；沒有 WebGL 時分成左右兩半滑開 */
function VelvetStill() {
  const half: CSSProperties = { position: 'absolute', top: 0, width: 960, height: 1080, backgroundImage: `url(${curtainStill})`, backgroundSize: '1920px 1080px' };
  return (
    <>
      <div className="w1221-half w1221-half-l" style={{ ...half, left: 0 }} />
      <div className="w1221-half w1221-half-r" style={{ ...half, left: 960, backgroundPosition: '-960px 0' }} />
    </>
  );
}

/** 會動的絨布幕：闔著時布面微微起伏，開演時往兩側收攏 */
function Velvet({ open }: { open: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const openedAt = useRef<number | null>(null);
  const [supported, setSupported] = useState(true);

  useEffect(() => { openedAt.current = open ? performance.now() : null; }, [open]);

  useEffect(() => {
    const paint = canvas.current && velvetPainter(canvas.current);
    if (!paint) { setSupported(false); return; }
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = -Infinity;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const since = openedAt.current === null ? null : now - openedAt.current;
      // 闔著時起伏很慢，一秒畫 20 格就夠
      if (since === null && now - last < 50) return;
      last = now;
      const k = since === null ? 0 : calm ? 1 : Math.min(1, Math.max(0, since / CURTAIN_MS));
      paint(1 - (1 - k) ** 1.5, calm ? 0 : now / 1000);
      // 收好之後不再重畫，把效能留給鏡頭推進
      if (k === 1) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!supported) return <VelvetStill />;
  return <canvas ref={canvas} width={1920} height={1080} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: 1920, height: 1080 }} />;
}

/** 前排椅背；輪廓光用 currentColor，闔幕時是布幕的暖光，開演後是銀幕的白光 */
function Seat({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M0 300V92Q0 26 66 20Q150 10 234 20Q300 26 300 92V300Z" fill="#16060c" />
      <path d="M26 300V108Q26 58 76 52Q150 43 224 52Q274 58 274 108V300Z" fill="#1f080e" />
      <path d="M3 120V92Q3 29 66 23Q150 13 234 23Q297 29 297 92V120" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

/** 坐在前排的 gooldays 角色背影：兩張唱片的剪影，靠頭上的東西認得出是誰 */
function Viewer({ x, who }: { x: number; who: 'main' | 'mint' | 'pinky' }) {
  const rim = { fill: 'none', stroke: 'currentColor', strokeWidth: 5, strokeLinecap: 'round' } as const;
  return (
    <g transform={`translate(${x} -52)`}>
      {who === 'mint' ? <path d="M4 60C4 -44 216 -44 216 60" fill="none" stroke="#0c0509" strokeWidth="13" /> : null}
      {who === 'mint' ? <path d="M4 52C8 -50 212 -50 216 52" {...rim} /> : null}
      <circle cx="54" cy="62" r="50" fill="#0c0509" />
      <circle cx="166" cy="62" r="50" fill="#0c0509" />
      <path d="M8 46A49 49 0 0 1 100 46M120 46A49 49 0 0 1 212 46" {...rim} />
      {who === 'pinky' ? (
        <g transform="translate(184 6) rotate(14)">
          <path d="M0 0L-30 -20Q-37 0 -30 20ZM0 0L30 -20Q37 0 30 20Z" fill="#0c0509" />
          <path d="M-3 -2L-30 -20Q-35 -10 -35 0M3 -2L30 -20Q35 -10 35 0" {...rim} />
        </g>
      ) : null}
    </g>
  );
}

/** 前排座位；離鏡頭近，所以微微失焦 */
function FrontRow() {
  return (
    <svg viewBox="0 0 1920 300" width="1920" height="300" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 924, overflow: 'visible', filter: 'blur(2.5px)' }}>
      <Viewer x={350} who="mint" />
      <Viewer x={668} who="main" />
      <Viewer x={1304} who="pinky" />
      <Seat x={-326} />
      <Seat x={-8} />
      <Seat x={310} />
      <Seat x={628} />
      <Seat x={946} />
      <Seat x={1264} />
      <Seat x={1582} />
      <Seat x={1900} />
    </svg>
  );
}

/** gooldays 字標的字母外框（Geist 800，1em = 100，基線在 y = 0） */
const WORDMARK_LETTERS = 'M33.1 1.6Q22.8 1.6 15.4 -3.1Q8 -7.8 4 -16.1Q0 -24.4 0 -35.4Q0 -46.1 4.1 -54.5Q8.2 -62.9 15.8 -67.8Q23.5 -72.6 34.3 -72.6Q43.8 -72.6 50.2 -69.5Q56.7 -66.5 60.7 -60.8Q64.6 -55.1 66.2 -47.2L48.2 -46.4Q47.2 -52.1 44 -55.2Q40.8 -58.4 34.5 -58.4Q29 -58.4 25.3 -55.4Q21.6 -52.4 19.7 -47.3Q17.9 -42.1 17.9 -35.4Q17.9 -28.7 19.7 -23.5Q21.5 -18.4 25.2 -15.5Q29 -12.6 34.8 -12.6Q39 -12.6 42 -14.2Q45.1 -15.8 46.9 -18.6Q48.7 -21.5 49.1 -25.2H34.4V-37.3H66.4V0H56L55.1 -14.8L57.1 -14.2Q56.1 -9.5 52.8 -5.9Q49.4 -2.4 44.3 -0.4Q39.3 1.6 33.1 1.6ZM244.2 0Q237.1 0 233 -3.6Q229 -7.2 229 -15.3V-71H246.2V-17.2Q246.2 -14.6 247.4 -13.5Q248.6 -12.4 250.9 -12.4H254.1V0ZM274.5 1.2Q267.8 1.2 262.9 -2.2Q258 -5.7 255.3 -12Q252.7 -18.3 252.7 -26.9Q252.7 -35.5 255.4 -41.8Q258.1 -48.1 263 -51.6Q267.9 -55 274.5 -55Q280.4 -55 284.5 -52.6Q288.5 -50.3 290.7 -46.1V-71H307.9V0H291.2L290.9 -7.8Q288.7 -3.5 284.4 -1.2Q280.1 1.2 274.5 1.2ZM280.5 -11.5Q283.8 -11.5 286 -13.2Q288.3 -14.9 289.5 -18.3Q290.7 -21.7 290.7 -26.9Q290.7 -32.1 289.5 -35.5Q288.3 -38.9 286 -40.6Q283.8 -42.3 280.5 -42.3Q275.9 -42.3 273.1 -38.2Q270.4 -34 270.4 -26.9Q270.4 -20 273.1 -15.7Q275.9 -11.5 280.5 -11.5ZM330.1 1.2Q321.6 1.2 316.2 -2.7Q310.9 -6.6 310.9 -13.5Q310.9 -20.6 315.5 -24.5Q320.1 -28.4 328.9 -30.2L345.6 -33.6Q345.6 -38.3 343.5 -40.7Q341.4 -43.2 337.6 -43.2Q333.8 -43.2 331.7 -41.4Q329.6 -39.5 328.9 -36.1L311.8 -36.7Q313.4 -46 320 -50.5Q326.7 -55 337.6 -55Q350.2 -55 356.5 -49.3Q362.8 -43.6 362.8 -32.3V-15.3Q362.8 -12.8 363.6 -12Q364.4 -11.2 365.9 -11.2H367.2V0Q366.4 0.3 364.6 0.5Q362.8 0.7 361.1 0.7Q358.1 0.7 355.1 -0.4Q352.2 -1.4 350.3 -4.2Q348.5 -6.9 348.5 -12.1L349.8 -10.8Q348.8 -7.2 346.2 -4.5Q343.7 -1.7 339.6 -0.3Q335.6 1.2 330.1 1.2ZM334.5 -10Q337.8 -10 340.2 -11.3Q342.7 -12.6 344.1 -15.1Q345.6 -17.6 345.6 -21.3V-23.5L335.1 -21.1Q332 -20.4 330.3 -19Q328.6 -17.5 328.6 -15.1Q328.6 -12.7 330 -11.4Q331.5 -10 334.5 -10ZM373.1 15V2.6H380.6Q383 2.6 384.2 1.8Q385.4 1.1 386.1 -0.8L387.1 -3.2H382.6L363.9 -53.8H381.2L392.3 -19.4L402.7 -53.8H420.1L399.8 4.5Q397.8 10.2 394.3 12.6Q390.7 15 384.4 15ZM445.8 1.2Q436.8 1.2 431 -1.1Q425.3 -3.5 422.4 -7.6Q419.5 -11.7 419.1 -16.9L436.4 -17.5Q437.1 -13.9 439.3 -12.1Q441.5 -10.3 445.9 -10.3Q449.5 -10.3 451.3 -11.5Q453.1 -12.7 453.1 -15Q453.1 -16.5 452.4 -17.5Q451.6 -18.5 449.5 -19.3Q447.4 -20.1 443.3 -20.8Q434.5 -22.2 429.5 -24.3Q424.6 -26.3 422.6 -29.5Q420.5 -32.7 420.5 -37.5Q420.5 -45.4 426.8 -50.2Q433 -55 445.7 -55Q454.1 -55 459.5 -52.6Q464.9 -50.2 467.7 -45.9Q470.5 -41.7 470.8 -36.1L453.7 -35.5Q453.7 -38 452.7 -39.8Q451.8 -41.6 450 -42.5Q448.2 -43.5 445.5 -43.5Q442.1 -43.5 440.2 -42Q438.2 -40.6 438.2 -38.1Q438.2 -36.4 439 -35.2Q439.8 -34.1 441.8 -33.4Q443.8 -32.7 447.1 -32.2Q455.8 -31.1 461 -28.9Q466.2 -26.8 468.5 -23.4Q470.8 -20.1 470.8 -15.3Q470.8 -7.3 464.2 -3Q457.6 1.2 445.8 1.2Z';

/** 字標裡的一隻唱片眼睛；造型與配色同 Duo 的歐歐 */
function WordmarkEye({ cx, label, brow }: { cx: number; label: string; brow: string }) {
  return (
    <g transform={`translate(${cx} -20.9) scale(0.678)`}>
      <circle r="46" fill={G_INK} />
      <circle r="36.8" fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="1.5" />
      <circle r="29.4" fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="1.5" />
      <path d="M0 -41A41 41 0 0 1 35.4 -20.5" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="3.2" strokeLinecap="round" />
      <circle r="19" fill={label} />
      <path d="M0 -19V0L17.9 -6.5A19 19 0 0 0 0 -19Z" fill="rgba(255,255,255,.34)" />
      <circle r="3.8" fill={G_PAPER} />
      <path d={brow} fill="none" stroke={G_INK} strokeWidth="9" strokeLinecap="round" />
    </g>
  );
}

/** gooldays 字標：字母用米白，歐歐全黑；唱片的大小、位置與間距照片尾的字標 */
function Wordmark({ width }: { width: number }) {
  return (
    <svg viewBox="0 -75 470.8 92" width={width} height={(width * 92) / 470.8} role="img" aria-label="Gooldays" style={{ position: 'relative', display: 'block', overflow: 'visible' }}>
      <path d="M118.2 6.1Q144.7 16.9 171.2 6.1" fill="none" stroke={G_INK} strokeWidth="3.1" strokeLinecap="round" />
      <path d={WORDMARK_LETTERS} fill="#fff4db" style={{ filter: 'drop-shadow(0 1px 4px rgba(20, 0, 0, .55))' }} />
      <WordmarkEye cx={105.1} label="#4b57ff" brow="M-30 -55Q-2 -71 29 -60" />
      <WordmarkEye cx={184.3} label={G_RED} brow="M-29 -60Q2 -71 30 -55" />
    </svg>
  );
}

const Premiere: Page = () => {
  const live = useIsActivePage();
  const video = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (live) return;
    setOpen(false);
    setFull(false);
    setPaused(false);
  }, [live]);

  useEffect(() => {
    if (!live || open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || !NEXT_KEYS.includes(e.key)) return;
      if (e.target instanceof HTMLElement && e.target.matches('input, textarea, [contenteditable="true"]')) return;
      setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [live, open]);

  useEffect(() => {
    if (!live || !open) return;
    // 瀏覽器擋下自動播放時，改露出播放控制列
    const id = window.setTimeout(() => { video.current?.play().catch(() => setPaused(true)); }, FILM_START_MS);
    return () => window.clearTimeout(id);
  }, [live, open]);

  return (
    <section data-weekly-page="放映" data-osd-interactive className={open ? 'w1221-stage w1221-open' : 'w1221-stage'} style={{
      width: '100%', height: '100%', position: 'relative', overflow: 'hidden', background: '#05060f', color: '#fff4dc',
      fontFamily: 'var(--osd-font-body)', fontWeight: 750, fontVariationSettings: '"wght" 750',
    }}>
      <style>{hallCss}</style>
      {live && !full ? (
        <div className="w1221-far">
          <div style={{ position: 'absolute', inset: '-200px -300px', background: 'radial-gradient(ellipse 1200px 800px at 50% 41%, #1b2068, #0c0f38 58%, #05060f)' }} />
          <div className="w1221-glow" style={{ position: 'absolute', left: 60, top: -220, width: 1800, height: 1250, background: 'radial-gradient(ellipse at center, rgba(255, 250, 236, .9) 30%, rgba(176, 190, 255, .34) 50%, rgba(176, 190, 255, 0) 70%)' }} />
          <div style={{ position: 'absolute', left: 480, top: 136, width: 960, height: 540, borderRadius: 10, background: '#000', boxShadow: '0 0 0 8px #05060f' }} />
        </div>
      ) : null}
      {live ? (
        // 播放中點畫面暫停；暫停時露出控制列，由控制列接手；播完停在片尾，再點一次重播
        <video
          ref={video}
          className="w1221-film"
          src={filmVideo}
          controls={paused}
          playsInline
          preload="auto"
          onClick={(e) => {
            const v = e.currentTarget;
            if (v.ended) void v.play();
            else if (!v.paused) v.pause();
          }}
          onPlay={() => setPaused(false)}
          onPause={(e) => setPaused(!e.currentTarget.ended)}
          onTransitionEnd={(e) => { if (open && e.propertyName === 'transform') setFull(true); }}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', background: '#000' }}
        />
      ) : null}
      {full ? null : (
        <>
          <div className="w1221-near">{live ? <Velvet open={open} /> : <VelvetStill />}</div>
          <div className="w1221-seats"><FrontRow /></div>
          <div className="w1221-bill" style={{ position: 'absolute', left: 0, right: 0, top: 168, display: 'flex', flexDirection: 'column', alignItems: 'center', pointerEvents: 'none' }}>
            {/* 打在字標後面布上的光：布褶暗處提亮，全黑的歐歐才看得清楚 */}
            <div aria-hidden="true" style={{ position: 'absolute', left: 380, top: -74, width: 1160, height: 290, mixBlendMode: 'screen', background: 'radial-gradient(closest-side, rgba(232, 52, 28, .74), rgba(232, 52, 28, .62) 42%, rgba(232, 52, 28, .22) 74%, rgba(232, 52, 28, 0))' }} />
            <Wordmark width={600} />
            <h1 style={{ margin: '22px 0 0', fontFamily: 'var(--osd-font-display)', fontSize: 208, lineHeight: 1.15, letterSpacing: '0.08em', textIndent: '0.08em', textShadow: '0 6px 34px rgba(20, 0, 0, .85)', ...heavy }}>首發主片</h1>
            <span className="w1221-cue" style={{ marginTop: 40, width: 108, height: 108, boxSizing: 'border-box', borderRadius: '50%', display: 'grid', placeItems: 'center', border: '4px solid #f3cf86', background: '#2a0507', boxShadow: '0 10px 40px rgba(20, 0, 0, .6)' }}>
              <svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true" style={{ marginLeft: 7 }}>
                <path d="M5 3.5L20 12L5 20.5Z" fill="#f3cf86" stroke="#f3cf86" strokeWidth="2" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        </>
      )}
      {live && !open ? (
        <button type="button" aria-label="拉開布幕，播放《首發主片》" onClick={() => setOpen(true)} style={{
          position: 'absolute', inset: 0, width: '100%', height: '100%', padding: 0, border: 0, background: 'none', cursor: 'pointer',
        }} />
      ) : null}
    </section>
  );
};

export default [
  Cover,
  LastWeekInfo,
  LastWeekInfo2,
  ThisWeekInfo,
  LastWeekDbs,
  ThisWeekDbs,
  LastWeekCourseOps,
  Gooldays,
  Premiere,
] satisfies Page[];
