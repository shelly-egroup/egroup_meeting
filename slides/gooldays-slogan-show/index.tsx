import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { useIsActivePage } from '@open-slide/core';
import type { DesignSystem, Page, SlideMeta, SlideTransition } from '@open-slide/core';

export const design: DesignSystem = {
  palette: { bg: '#141b9c', text: '#f1efea', accent: '#ffe45c' },
  fonts: {
    display: '"Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif',
    body: '"Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif',
  },
  typeScale: { hero: 148, body: 36 },
  radius: 22,
};

export const meta: SlideMeta = {
  title: 'Gooldays 標語選秀',
  createdAt: '2026-12-15T02:31:30.778Z',
};

/** 演講者視窗看得到的操作提示，順序與頁面一致 */
export const notes: (string | undefined)[] = [
  '按 → 請第一位候選人進場。',
  '1 歐歐、2 阿古、3 淡淡：轉身溜下來舉 ○ 牌。4 樂樂：從喇叭後面出來舉 ○ 牌（都是再按一次退回）。5 全部 AGREE。6 落選（再按一次取消）。7 這一頁重來。8 天崩地裂的落選。M 靜音。',
  '1 歐歐、2 阿古、3 淡淡：轉身溜下來舉 ○ 牌。4 樂樂：從喇叭後面出來舉 ○ 牌（都是再按一次退回）。5 全部 AGREE。6 落選（再按一次取消）。7 這一頁重來。8 天崩地裂的落選。M 靜音。',
  '1 歐歐、2 阿古、3 淡淡：轉身溜下來舉 ○ 牌。4 樂樂：從喇叭後面出來舉 ○ 牌（都是再按一次退回）。5 全部 AGREE。6 落選（再按一次取消）。7 這一頁重來。8 天崩地裂的落選。M 靜音。',
  '1 歐歐、2 阿古、3 淡淡：轉身溜下來舉 ○ 牌。4 樂樂：從喇叭後面出來舉 ○ 牌（都是再按一次退回）。5 全部 AGREE。6 落選（再按一次取消）。7 這一頁重來。8 天崩地裂的落選。M 靜音。',
  '1 歐歐、2 阿古、3 淡淡：轉身溜下來舉 ○ 牌。4 樂樂：從喇叭後面出來舉 ○ 牌（都是再按一次退回）。5 全部 AGREE。6 落選（再按一次取消）。7 這一頁重來。8 天崩地裂的落選。M 靜音。',
  '依剛剛的按鍵自動整理結果。',
];

const EASE_OUT = 'cubic-bezier(0, 0, 0.2, 1)';
const EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)';

export const transition: SlideTransition = {
  duration: 240,
  exit: { duration: 160, easing: EASE_IN, keyframes: [{ opacity: 1 }, { opacity: 0 }] },
  enter: { duration: 240, delay: 60, easing: EASE_OUT, keyframes: [{ opacity: 0 }, { opacity: 1 }] },
};

const INK = '#111113';
const PAPER = '#f1efea';
const YELLOW = '#ffe45c';
const GOLD = '#e0ae32';
const RED = '#ff4a26';
const RED_DEEP = '#b92a0e';
const BLUE = '#2a37f5';
const NAVY = '#0c1168';
const LAVENDER = '#d9dcff';

const heavy = { fontWeight: 900, fontVariationSettings: '"wght" 900' } as const;

/* —— 評審結果：每位候選人一份，結果頁與舞台頁共用 —— */
/** 依序是歐歐、阿古、淡淡、樂樂；樂樂不坐轉椅，躲在喇叭後面 */
type Seats = [boolean, boolean, boolean, boolean];
/** doom 是天崩地裂版的落選 */
type Ballot = { turned: Seats; out: boolean; doom: boolean };
const NO_VOTE: Ballot = { turned: [false, false, false, false], out: false, doom: false };

let ballots: (Ballot | null)[] = [null, null, null, null, null];
const watchers = new Set<() => void>();

function saveBallot(candidate: number, ballot: Ballot | null) {
  ballots = ballots.map((b, i) => (i === candidate ? ballot : b));
  for (const notify of watchers) notify();
}

function useBallots() {
  return useSyncExternalStore(
    (notify) => {
      watchers.add(notify);
      return () => { watchers.delete(notify); };
    },
    () => ballots,
  );
}

/** 1～4 各控制一位評審（再按一次退回），5 全部同意，6 落選、8 天崩地裂的落選（再按一次取消） */
function judge(now: Ballot, key: string): Ballot {
  if (key === '5') return { ...NO_VOTE, turned: [true, true, true, true] };
  if (key === '6') return { ...NO_VOTE, out: !now.out || now.doom };
  if (key === '8') return { ...NO_VOTE, out: !now.doom, doom: !now.doom };
  const seat = Number(key) - 1;
  return { ...NO_VOTE, turned: now.turned.map((up, i) => (i === seat ? !up : up)) as Seats };
}

/** 這一輪有沒有評出東西來；全部取消等於還沒評 */
const hasVerdict = (ballot: Ballot | null): ballot is Ballot => !!ballot && (ballot.out || ballot.turned.some(Boolean));

/** 有沒有人坐著轉椅在台下；要先等他們退回高台，後面的戲才接得上 */
const anyChairDown = (ballot: Ballot) => ballot.turned.slice(0, 3).some(Boolean);

/* —— 按鍵 —— */
const CUE_CHANNEL = 'gooldays-slogan-show';

/** 用實體鍵位判斷，數字鍵盤與中文輸入法開著時也認得；M 是靜音 */
function cueOf(e: KeyboardEvent): string | null {
  if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return null;
  if (e.target instanceof HTMLElement && e.target.matches('input, textarea, [contenteditable="true"]')) return null;
  const digit = /^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1];
  return digit ?? (e.code === 'KeyM' ? 'm' : null);
}

/** 演講者視窗裡的頁面是靜態預覽，按鍵轉送給投影中的視窗 */
type RelayHost = Window & { __gooldaysShowRelay?: (e: KeyboardEvent) => void };
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  const host = window as RelayHost;
  if (host.__gooldaysShowRelay) host.removeEventListener('keydown', host.__gooldaysShowRelay);
  host.__gooldaysShowRelay = (e) => {
    if (!/\/gooldays-slogan-show\/presenter/.test(window.location.href)) return;
    const cue = cueOf(e);
    if (!cue) return;
    const channel = new BroadcastChannel(CUE_CHANNEL);
    channel.postMessage(cue);
    channel.close();
  };
  host.addEventListener('keydown', host.__gooldaysShowRelay);
}

/** 播放模式的數字鍵是跳頁；舞台頁在擷取階段先接走，數字才會留給導師 */
function useCues(live: boolean, onCue: (cue: string) => void) {
  const latest = useRef(onCue);
  latest.current = onCue;
  useEffect(() => {
    if (!live) return;
    const onKey = (e: KeyboardEvent) => {
      const cue = cueOf(e);
      if (!cue) return;
      e.preventDefault();
      e.stopPropagation();
      latest.current(cue);
    };
    const channel = 'BroadcastChannel' in window ? new BroadcastChannel(CUE_CHANNEL) : null;
    if (channel) channel.onmessage = (e: MessageEvent<string>) => latest.current(e.data);
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      channel?.close();
    };
  }, [live]);
}

/* —— 音效：木琴、鈴鐺和拍手，都是 C 大調的短句，跟著動作響完就停；用 Web Audio 合成，不需要音檔 —— */
/** 音名換成頻率；C5 是 0，往上一個半音加 1 */
const note = (semitone: number) => 523.25 * 2 ** (semitone / 12);
/** 四位評審各是一個音（C、E、G、高音 C），全部同意就湊成和弦 */
const SEAT_NOTES = [0, 4, 7, 12];
const VOLUME = 0.7;
const LOADED_AT = typeof performance === 'undefined' ? 0 : performance.now();

const sound = (() => {
  let ctx: AudioContext | null = null;
  let out: GainNode | null = null;
  let grain: AudioBuffer | null = null;
  let muted = false;

  function open(): { ctx: AudioContext; out: GainNode } | null {
    // 瀏覽器要先有過一次點擊或按鍵才准出聲
    if (typeof window === 'undefined' || !navigator.userActivation?.hasBeenActive) return null;
    ctx ??= new AudioContext();
    if (!out) {
      out = ctx.createGain();
      out.gain.value = muted ? 0 : VOLUME;
      out.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return { ctx, out };
  }

  function tone(freq: number, wait: number, length: number, level: number, type: OscillatorType = 'triangle', glideTo = freq) {
    const a = open();
    if (!a) return;
    const at = a.ctx.currentTime + wait;
    const osc = a.ctx.createOscillator();
    const env = a.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    osc.frequency.exponentialRampToValueAtTime(glideTo, at + length);
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(level, at + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(env).connect(a.out);
    osc.start(at);
    osc.stop(at + length + 0.02);
  }

  /** 一小段瞬間的雜訊：一下掌聲、一聲雷 */
  function burst(wait: number, length: number, level: number, pitch: number) {
    const a = open();
    if (!a) return;
    if (!grain) {
      grain = a.ctx.createBuffer(1, a.ctx.sampleRate, a.ctx.sampleRate);
      const data = grain.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const at = a.ctx.currentTime + wait;
    const src = a.ctx.createBufferSource();
    const band = a.ctx.createBiquadFilter();
    const env = a.ctx.createGain();
    src.buffer = grain;
    band.type = 'bandpass';
    band.frequency.value = pitch;
    env.gain.setValueAtTime(level, at);
    env.gain.exponentialRampToValueAtTime(0.0001, at + length);
    src.connect(band).connect(env).connect(a.out);
    src.start(at, Math.random() * 0.4, length);
  }

  /** 木琴 */
  function wood(semitone: number, wait: number, level = 0.34) {
    tone(note(semitone), wait, 0.34, level, 'sine');
    tone(note(semitone + 24), wait, 0.07, level * 0.4, 'sine');
  }

  /** 鈴鐺 */
  function bell(semitone: number, wait: number, level = 0.24) {
    tone(note(semitone), wait, 1.1, level, 'sine');
    tone(note(semitone) * 2.76, wait, 0.3, level * 0.3, 'sine');
  }

  const bass = (semitone: number, wait: number) => tone(note(semitone - 24), wait, 0.26, 0.34);

  /** 拍一下手 */
  function clap(wait: number, level = 0.4) {
    for (const late of [0, 0.011, 0.024]) burst(wait + late, 0.07, level, 1500);
  }

  /** 一下雷聲：低音鼓加一小段轟 */
  function thunder(wait: number) {
    tone(72, wait, 0.7, 0.8, 'triangle', 30);
    burst(wait, 0.5, 0.7, 220);
  }

  return {
    toggleMute() {
      muted = !muted;
      if (ctx && out) out.gain.setTargetAtTime(muted ? 0 : VOLUME, ctx.currentTime, 0.02);
      return muted;
    },
    isMuted: () => muted,
    /** 離開這一輪：還沒響完的全部收掉，不拖到下一頁 */
    hush() {
      if (!ctx || !out) return;
      const old = out;
      out = null;
      old.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
      window.setTimeout(() => old.disconnect(), 250);
    },
    /** 開場：三位導師依序轉過來，一人一個音，最後一起打招呼 */
    opening() {
      [0, 4, 7].forEach((n, i) => { wood(n, 0.95 + i * 0.25); bass(0, 0.95 + i * 0.25); });
      for (const n of [4, 7, 12]) bell(n, 1.75);
      bass(0, 1.75);
      clap(1.75);
      clap(1.95);
    },
    /** 蹦蹦滑進來的三個音、起跳往上揚、落地接住牌子 */
    entrance() {
      const jump = (FLIP_AT + FLIP_MS * 0.12) / 1000;
      const land = LAND_MS / 1000;
      [0, 4, 7].forEach((n, i) => wood(n, 0.06 + i * 0.16));
      tone(note(0), jump, 0.5, 0.14, 'sine', note(19));
      for (const n of [4, 7, 12]) bell(n, land);
      bass(0, land);
      clap(land);
      clap(land + 0.2);
    },
    /** 按鈕「叮」，沿軌道溜下來是一串往下的木琴音階，到站響起這一位的音、拍兩下手 */
    ride(seat: number, wait: number, solo = true) {
      const arrive = wait + RIDE_MS / 1000 - 0.15;
      bell(12, wait, 0.16);
      if (solo) [24, 23, 21, 19, 17, 16, 14, 12].forEach((n, i) => wood(n, wait + 0.78 + i * 0.115, 0.22));
      bell(SEAT_NOTES[seat], arrive);
      bell(SEAT_NOTES[seat] + 12, arrive, 0.12);
      bass(0, arrive);
      if (solo) {
        clap(arrive);
        clap(arrive + 0.2);
      }
    },
    /** 樂樂從喇叭後面蹦出來 */
    pop(wait: number) {
      tone(note(0), wait, 0.16, 0.2, 'sine', note(16));
      wood(7, wait + 0.2);
      bell(SEAT_NOTES[3], wait + 0.34);
      clap(wait + 0.34);
    },
    /** 全部同意：一小段凱旋的旋律，跟著拍手，最後大家鼓掌 */
    agree(wait: number) {
      const beat = 0.17;
      const tune: [number, number][] = [[0, 7], [1, 7], [2, 7], [3, 12], [5, 7], [6, 12], [8, 16], [10, 14], [11, 16], [12, 19]];
      for (const [at, n] of tune) {
        wood(n, wait + at * beat, 0.3);
        wood(n - 5 > 0 ? n - 5 : 0, wait + at * beat, 0.16);
      }
      [0, 3, 6, 8, 12].forEach((at) => bass(at === 8 ? 7 : 0, wait + at * beat));
      for (const at of [1, 2, 4, 5, 7, 9, 10]) clap(wait + at * beat, 0.26);
      for (const n of [0, 4, 7, 12, 16, 24]) bell(n, wait + 12 * beat, 0.16);
      for (let i = 0; i < 44; i++) clap(wait + 12 * beat + Math.random() * 1.7, 0.09 + Math.random() * 0.1);
    },
    /** 大叉亮起的「叭」 */
    buzz(wait: number) {
      tone(155, wait, 0.24, 0.16, 'square', 146);
      tone(196, wait, 0.24, 0.1, 'square', 185);
    },
    /** 落選：木琴跌下樓梯，最後「咚」 */
    fall(wait: number) {
      [12, 11, 10, 9, 8, 7].forEach((n, i) => wood(n, wait + i * 0.11, 0.3));
      tone(note(0), wait + 0.74, 0.42, 0.26, 'sine', note(-9));
      bass(0, wait + 1.14);
    },
    /** 地裂一聲雷、掉下去的哨音、大章砸下來再一聲，最後蹦蹦探頭的兩個小音 */
    doom() {
      tone(155, 0, 0.5, 0.2, 'square', 130);
      tone(196, 0, 0.5, 0.12, 'square', 165);
      thunder(DOOM_SPLIT_MS / 1000);
      tone(note(16), DOOM_SPLIT_MS / 1000 + 0.3, 0.95, 0.16, 'sine', note(-20));
      thunder(DOOM_SLAM_MS / 1000);
      wood(7, 3.45);
      wood(12, 3.62);
    },
  };
})();

/* —— gooldays 角色：一對唱片 —— */
type Friend = 'main' | 'oldie' | 'grape' | 'mint' | 'mini';
type Mood = 'calm' | 'happy' | 'sad';
type Look = {
  vinyl: string; groove: string; labels: [string, string]; hole: string;
  r: number; lr: number; cx: [number, number]; cy: number; sag: number; brows: [string, string]; browTone?: string;
};
/** main 歐歐、oldie 阿古、grape 淡淡、mint 樂樂、mini 蹦蹦 */
const LOOKS: Record<Friend, Look> = {
  main: { vinyl: INK, groove: 'rgba(255,255,255,.13)', labels: ['#4b57ff', RED], hole: PAPER, r: 46, lr: 19, cx: [52, 168], cy: 50, sag: 15, brows: ['M-30 -55Q-4 -70 28 -60', 'M-28 -60Q4 -70 30 -55'] },
  oldie: { vinyl: '#6b4226', groove: 'rgba(255,255,255,.2)', labels: ['#f6e7bd', '#f6e7bd'], hole: '#3b2212', r: 44, lr: 18, cx: [54, 166], cy: 52, sag: 15, brows: ['M-30 -60Q-12 -74 8 -70Q22 -67 30 -58', 'M-30 -58Q-22 -67 -8 -70Q12 -74 30 -60'], browTone: '#8f897d' },
  grape: { vinyl: '#7b4dff', groove: 'rgba(255,255,255,.2)', labels: [YELLOW, '#ff9bcb'], hole: INK, r: 46, lr: 19, cx: [52, 168], cy: 50, sag: 3, brows: ['M-28 -60Q0 -62 28 -57', 'M-28 -57Q0 -62 28 -60'] },
  mint: { vinyl: '#1fc98a', groove: 'rgba(17,17,19,.16)', labels: [PAPER, YELLOW], hole: INK, r: 46, lr: 19, cx: [52, 168], cy: 50, sag: 15, brows: ['M-28 -57Q-2 -70 28 -59', 'M-28 -59Q2 -70 28 -57'] },
  mini: { vinyl: INK, groove: 'rgba(255,255,255,.16)', labels: [YELLOW, '#1fc98a'], hole: INK, r: 33, lr: 19, cx: [66, 154], cy: 62, sag: 15, brows: ['M-20 -42Q-2 -52 20 -44', 'M-20 -44Q2 -52 20 -42'] },
};
/** 垂下來的眉毛，照唱片大小縮放 */
const sadBrows = (r: number): [string, string] => [
  `M${-0.6 * r} ${-1.15 * r}Q0 ${-1.33 * r} ${0.6 * r} ${-1.62 * r}`,
  `M${-0.6 * r} ${-1.62 * r}Q0 ${-1.33 * r} ${0.6 * r} ${-1.15 * r}`,
];

/** w 是整對的寬；gaze 是眼珠往哪看（viewBox 的點） */
function Duo({ who, w, gaze = [0, 0], mood = 'calm', style }: {
  who: Friend; w: number; gaze?: [number, number]; mood?: Mood; style?: CSSProperties;
}) {
  const k = LOOKS[who];
  const base = k.cy + k.r;
  const sag = mood === 'sad' ? -14 : mood === 'happy' && who !== 'grape' ? 22 : k.sag;
  const brows = mood === 'sad' ? sadBrows(k.r) : k.brows;
  const drop = who === 'grape' ? 17 : 0;
  const eye = (i: 0 | 1) => (
    <g transform={`translate(${k.cx[i]} ${k.cy})`}>
      <circle r={k.r} fill={k.vinyl} />
      {k.vinyl === INK ? <circle r={k.r - 1} fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="2" /> : null}
      <circle r={k.r * 0.8} fill="none" stroke={k.groove} strokeWidth="1.5" />
      <circle r={k.r * 0.64} fill="none" stroke={k.groove} strokeWidth="1.5" />
      <path d={`M0 ${-k.r * 0.89}A${k.r * 0.89} ${k.r * 0.89} 0 0 1 ${k.r * 0.77} ${-k.r * 0.445}`} fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="3.2" strokeLinecap="round" />
      <g style={{ transform: `translate(${gaze[0]}px, ${gaze[1] + drop}px)`, transition: 'transform 320ms ease-out' }}>
        <g className="gshow-disc">
          <circle r={k.lr} fill={k.labels[i]} />
          <path d={`M0 ${-k.lr}V0L${k.lr * 0.94} ${-k.lr * 0.34}A${k.lr} ${k.lr} 0 0 0 0 ${-k.lr}Z`} fill="rgba(255,255,255,.34)" />
        </g>
        <circle r={who === 'mini' ? 4.6 : 3.8} fill={k.hole} />
      </g>
      {who === 'grape' ? <path d="M-45.6 -6A46 46 0 0 1 45.6 -6Z" fill="#5a33cc" /> : null}
      <path d={brows[i]} fill="none" stroke={k.browTone ?? INK} strokeWidth="9" strokeLinecap="round" />
    </g>
  );
  return (
    <svg viewBox="0 -24 220 130" width={w} height={(w * 130) / 220} aria-hidden="true" style={{ display: 'block', overflow: 'visible', ...style }}>
      {who === 'mint' ? (
        <g fill="none" strokeLinecap="round">
          <path d="M2 48C2 -48 218 -48 218 48" stroke="rgba(255,255,255,.4)" strokeWidth="14" />
          <path d="M2 48C2 -48 218 -48 218 48" stroke={INK} strokeWidth="9" />
        </g>
      ) : null}
      <path d={`M${k.cx[0] + k.r * 0.4} ${base - 6}Q110 ${base - 6 + sag} ${k.cx[1] - k.r * 0.4} ${base - 6}`} fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
      {who === 'mini' ? (
        <g className="gshow-grin">
          <path d={`M${k.cx[0] + k.r * 0.4 + 6} ${base - 8}Q110 ${base + 18} ${k.cx[1] - k.r * 0.4 - 6} ${base - 8}Z`} fill={INK} />
          <ellipse cx="110" cy={base} rx="11" ry="4.5" fill={RED} />
        </g>
      ) : null}
      {eye(0)}
      {eye(1)}
      {who === 'mint' ? (
        <g fill={RED}>
          <rect x="-12" y="26" width="22" height="48" rx="10" fill={INK} stroke="rgba(255,255,255,.4)" strokeWidth="2" />
          <rect x="210" y="26" width="22" height="48" rx="10" fill={INK} stroke="rgba(255,255,255,.4)" strokeWidth="2" />
          <rect x="-7" y="36" width="6" height="28" rx="3" />
          <rect x="221" y="36" width="6" height="28" rx="3" />
        </g>
      ) : null}
      {who === 'oldie' ? (
        <g fill="none" stroke={GOLD} strokeWidth="5" strokeLinecap="round">
          <circle cx="54" cy="52" r="49.5" />
          <circle cx="166" cy="52" r="49.5" />
          <path d="M102 42Q110 34 118 42" />
        </g>
      ) : null}
    </svg>
  );
}

/** 蹦蹦的滑板；座標與 Duo 相同，直接疊在牠腳下 */
function Skateboard({ w, style }: { w: number; style?: CSSProperties }) {
  const wheel = (x: number) => (
    <g transform={`translate(${x} 116.5)`}>
      <g className="gshow-wheel">
        <circle r="8" fill={PAPER} stroke={INK} strokeWidth="3" />
        <path d="M-5 0H5" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      </g>
    </g>
  );
  const deck = 'M-82 92Q-72 101.5 -58 101.5H58Q72 101.5 82 92';
  return (
    <svg viewBox="0 -24 220 130" width={w} height={(w * 130) / 220} aria-hidden="true" style={{ display: 'block', overflow: 'visible', ...style }}>
      <g transform="translate(110 0)">
        <path d="M-58 107H-42L-46.5 116H-53.5ZM42 107H58L53.5 116H46.5Z" fill={INK} />
        {wheel(-50)}
        {wheel(50)}
        <path d={deck} fill="none" stroke={INK} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
        <path d={deck} fill="none" stroke={RED} strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/* —— 立體舞台。單位是畫布的 px；x 從畫面中線起算，y 往下，z 往觀眾 —— */
const DEPTH = 1600;
const HORIZON = 225;
const FLOOR_Y = 960;
const GAUGE = 420;

/** 一條導師軌道：高台（topY、topZ）→ 斜坡 → 舞台地面（endZ）→ 停車點（parkZ）；face 是到站後椅子朝向的角度 */
type Lane = { x: number; topY: number; topZ: number; endZ: number; parkZ: number; face: number };
const LEFT_LANE: Lane = { x: -1010, topY: 440, topZ: -2150, endZ: -1000, parkZ: -700, face: 16 };
/** 中央停在標語牌後方，高台要更高、更遠，溜下來的距離才不會比兩側短 */
const CENTER_LANE: Lane = { x: 0, topY: 310, topZ: -2700, endZ: -1545, parkZ: -1215, face: 0 };
const RIGHT_LANE: Lane = { x: 1010, topY: 440, topZ: -2150, endZ: -1000, parkZ: -700, face: -16 };

const RIDE_MS = 1900;
const RETREAT_MS = 1250;
/** 5 全部同意時，三張轉椅依序出發的間隔 */
const STAGGER_MS = 160;
/** 6 落選時，大叉依序亮起的間隔 */
const STRIKE_GAP_MS = 320;

const deg = (rad: number) => (rad * 180) / Math.PI;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const c = clamp(v); return c * c * (3 - 2 * c); };

/** 座椅在 t（0～1）時的姿勢：先轉身，再沿軌道加速溜下，到地面後煞車滑進停車點 */
function pose(lane: Lane, t: number) {
  // 轉過頭一點再回正
  const k = clamp(t / 0.46);
  const spin = k < 0.8 ? 1.06 * smooth(k / 0.8) : 1.06 - 0.06 * smooth((k - 0.8) / 0.2);
  const away = lane.face < 0 ? -180 : 180;
  const turn = away + (lane.face - away) * spin;
  const s = clamp((t - 0.3) / 0.7);
  const startZ = lane.topZ - 190;
  const z = s < 0.8
    ? startZ + (lane.endZ - startZ) * (s / 0.8) ** 2
    : lane.endZ + (lane.parkZ - lane.endZ) * (1 - (1 - (s - 0.8) / 0.2) ** 2);
  const run = lane.endZ - lane.topZ;
  const y = lane.topY + (FLOOR_Y - lane.topY) * clamp((z - lane.topZ) / run);
  const slope = deg(Math.atan2(FLOOR_Y - lane.topY, run));
  const pitch = slope * smooth((z - lane.topZ + 150) / 300) * (1 - smooth((z - lane.endZ + 150) / 300));
  return {
    cart: `translate3d(${lane.x}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${(-pitch).toFixed(3)}deg)`,
    seat: `translateY(-156px) rotateY(${turn.toFixed(2)}deg)`,
  };
}

/** 把座椅推向目的地；途中改變主意會從當下的位置折返 */
function useRide(lane: Lane, down: boolean, wait: number, live: boolean) {
  const cart = useRef<HTMLDivElement>(null);
  const seat = useRef<HTMLDivElement>(null);
  const at = useRef(down ? 1 : 0);
  useEffect(() => {
    const goal = down ? 1 : 0;
    if (!live || at.current === goal) return;
    const jump = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let begin = 0;
    let from = 0;
    const tick = (now: number) => {
      if (!begin) { begin = now + wait; from = at.current; }
      const step = Math.max(0, now - begin) / (down ? RIDE_MS : RETREAT_MS);
      at.current = jump ? goal : clamp(from + (down ? step : -step));
      const p = pose(lane, at.current);
      if (cart.current) cart.current.style.transform = p.cart;
      if (seat.current) seat.current.style.transform = p.seat;
      if (at.current !== goal) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [lane, down, wait, live]);
  return { cart, seat };
}

const solid: CSSProperties = { position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformStyle: 'preserve-3d' };

/** 方塊；x、y、z 是左、上、後的角 */
function Box({ x, y, z, w, h, d, front, side, top, round = 0, children }: {
  x: number; y: number; z: number; w: number; h: number; d: number;
  front: string; side: string; top: string; round?: number; children?: ReactNode;
}) {
  const face: CSSProperties = { position: 'absolute', top: y, transformOrigin: '0 0' };
  return (
    <>
      <div style={{ ...face, left: x, width: w, height: h, background: side, transform: `translateZ(${z}px)` }} />
      <div style={{ ...face, left: x, width: d, height: h, background: side, transform: `translateZ(${z}px) rotateY(-90deg)` }} />
      <div style={{ ...face, left: x + w, width: d, height: h, background: side, transform: `translateZ(${z}px) rotateY(-90deg)` }} />
      <div style={{ ...face, left: x, width: w, height: d, background: top, transform: `translateZ(${z}px) rotateX(90deg)` }} />
      <div style={{ ...face, left: x, width: w, height: h, background: front, borderRadius: round, transform: `translateZ(${z + d}px)` }}>{children}</div>
    </>
  );
}

const backShape: CSSProperties = { position: 'absolute', left: -225, top: -430, width: 450, height: 430, borderRadius: '150px 150px 24px 24px' };

/** 評審的燈號，裝在一張黑膠上：平常是沒亮的 ✕，落選時亮 ✕，同意時換成跟牌子一樣的白底紅 ○。轉椅裝在椅背，樂樂裝在喇叭上 */
function VerdictLamp({ mark, wait, size = 300, style }: { mark: 'o' | 'x' | null; wait: number; size?: number; style?: CSSProperties }) {
  return (
    <svg viewBox="-150 -150 300 300" width={size} height={size} aria-hidden="true" style={{ position: 'absolute', overflow: 'visible', ...style }}>
      <circle r="140" fill={INK} />
      <g fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="3"><circle r="124" /><circle r="110" /></g>
      <path className="gshow-unlit" d="M-62 -62L62 62M62 -62L-62 62" stroke="#3a3a44" strokeWidth="40" strokeLinecap="round" style={{ opacity: mark === 'o' ? 0 : 1, ...vars({ '--wait': `${wait}ms` }) }} />
      {mark ? (
        <g key={mark} className="gshow-strike" style={vars({ '--wait': `${wait}ms` })}>
          <circle r="132" fill={mark === 'o' ? '#fff3ea' : 'none'} stroke="#fff3ea" strokeWidth="16" />
          {mark === 'o' ? <circle r="74" fill="none" stroke={RED} strokeWidth="46" /> : (
            <>
              <path d="M-66 -66L66 66M66 -66L-66 66" stroke={RED} strokeWidth="64" strokeLinecap="round" />
              <path d="M-66 -66L66 66M66 -66L-66 66" stroke="#fff3ea" strokeWidth="32" strokeLinecap="round" />
            </>
          )}
        </g>
      ) : null}
    </svg>
  );
}

/** 評審牌：○ 要這句、✕ 不要；從下面舉起來 */
function Paddle({ mark, wait }: { mark: 'o' | 'x'; wait: number }) {
  return (
    <div className="gshow-paddle" style={vars({ '--wait': `${wait}ms` })}>
      <svg viewBox="0 0 200 390" width="200" height="390" aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
        <rect x="89" y="180" width="22" height="206" rx="11" fill={GOLD} stroke={INK} strokeWidth="6" />
        <circle cx="100" cy="100" r="95" fill="#fffdf8" stroke={INK} strokeWidth="6" />
        {mark === 'o'
          ? <circle cx="100" cy="100" r="53" fill="none" stroke={RED} strokeWidth="30" />
          : <path d="M57 57L143 143M143 57L57 143" stroke={RED} strokeWidth="32" strokeLinecap="round" />}
      </svg>
    </div>
  );
}

/** 導師座椅：底座走軌道，椅子在底座上轉。plate 是底座前的名牌，hand 是舉牌的那一側 */
function Chair({ who, gaze, plate, hand = 1, lit = false, raiseWait = 0, strike = false, strikeWait = 0, cart, seat, rest, onPress, label }: {
  who: Friend; gaze: [number, number]; plate: ReactNode; hand?: 1 | -1; lit?: boolean; raiseWait?: number; strike?: boolean; strikeWait?: number;
  cart?: RefObject<HTMLDivElement>; seat?: RefObject<HTMLDivElement>; rest: { cart: string; seat: string };
  onPress?: () => void; label?: string;
}) {
  return (
    <div ref={cart} role={onPress ? 'button' : undefined} aria-label={label} onClick={onPress} style={{ ...solid, transform: rest.cart, cursor: onPress ? 'pointer' : undefined }}>
      <div style={{ position: 'absolute', left: -162, top: -54, width: 42, height: 54, borderRadius: 14, background: '#05060f', transform: 'translateZ(166px)' }} />
      <div style={{ position: 'absolute', left: 120, top: -54, width: 42, height: 54, borderRadius: 14, background: '#05060f', transform: 'translateZ(166px)' }} />
      <Box x={-260} y={-156} z={-170} w={520} h={116} d={340} front={lit ? YELLOW : INK} side="#05060f" top="#2b2b33" round={14}>
        <div style={{ width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 14, border: `6px solid ${lit ? INK : 'rgba(241,239,234,.5)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, fontSize: 74, lineHeight: 1, whiteSpace: 'nowrap', color: lit ? INK : PAPER, ...heavy }}>{plate}</div>
      </Box>
      <div ref={seat} className={seat ? undefined : 'gshow-greet'} style={{ ...solid, transform: rest.seat }}>
        {/* 椅背：同一個輪廓疊出厚度，最外層是椅背外殼，最內層是內襯 */}
        <div style={{ ...backShape, background: RED, transform: 'translateZ(-192px) rotateY(180deg)' }}>
          <div style={{ position: 'absolute', inset: 14, borderRadius: '138px 138px 14px 14px', border: '5px solid rgba(255,255,255,.26)' }} />
          <VerdictLamp mark={strike ? 'x' : null} wait={strikeWait} style={{ left: 75, top: 64 }} />
        </div>
        <div style={{ ...backShape, background: RED_DEEP, transform: 'translateZ(-180px)' }} />
        <div style={{ ...backShape, background: RED_DEEP, transform: 'translateZ(-168px)' }} />
        <div style={{ ...backShape, background: RED_DEEP, transform: 'translateZ(-156px)' }} />
        <div style={{ ...backShape, background: RED_DEEP, transform: 'translateZ(-144px)' }} />
        <div style={{ ...backShape, background: RED_DEEP, transform: 'translateZ(-132px)' }} />
        <div style={{ ...backShape, background: RED, transform: 'translateZ(-120px)' }}>
          <div style={{ position: 'absolute', inset: '30px 34px 0', borderRadius: '122px 122px 0 0', background: LAVENDER }} />
        </div>
        <Box x={-168} y={-112} z={-118} w={336} h={112} d={262} front={RED} side={RED_DEEP} top="#b9bff5" />
        <Box x={-232} y={-206} z={-118} w={66} h={206} d={272} front={RED} side={RED_DEEP} top="#ff7a5c" round={16} />
        <Box x={166} y={-206} z={-118} w={66} h={206} d={272} front={RED} side={RED_DEEP} top="#ff7a5c" round={16} />
        <div style={{ position: 'absolute', left: -164, top: -302, transform: 'translateZ(-30px)', backfaceVisibility: 'hidden' }}>
          <div className="gshow-mentor"><Duo who={who} w={328} gaze={gaze} mood={lit ? 'happy' : 'calm'} /></div>
        </div>
        {/* 牌子從扶手後面舉起來 */}
        {lit ? <div style={{ position: 'absolute', left: hand * 199 - 100, top: -530, transform: 'translateZ(20px)' }}><Paddle mark="o" wait={raiseWait} /></div> : null}
      </div>
    </div>
  );
}

/** 軌道的鋪面：兩條鋼軌加枕木；導師出發時整條亮起 */
function Rails({ lit, style }: { lit: boolean; style: CSSProperties }) {
  return (
    <div style={{ position: 'absolute', width: GAUGE, transformOrigin: '0 0', background: lit ? '#ffb300' : '#1f2bd0', transition: 'background 260ms', ...style }}>
      <div style={{ position: 'absolute', inset: '0 26px', background: `repeating-linear-gradient(180deg, ${lit ? '#7a3d00' : '#0a0f5c'} 0 30px, transparent 30px 92px)` }} />
      <div className={lit ? 'gshow-run' : undefined} style={{ position: 'absolute', inset: '0 168px', opacity: lit ? 1 : 0, background: `repeating-linear-gradient(180deg, ${YELLOW} 0 110px, transparent 110px 276px)` }} />
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: 58, width: 26, background: lit ? '#fff7cf' : LAVENDER, boxShadow: '7px 0 0 rgba(5,6,15,.55)' }} />
      <div style={{ position: 'absolute', top: 0, bottom: 0, right: 58, width: 26, background: lit ? '#fff7cf' : LAVENDER, boxShadow: '7px 0 0 rgba(5,6,15,.55)' }} />
    </div>
  );
}

/** 高台、斜坡軌道、地面軌道與終點的擋車器 */
function Track({ lane, lit }: { lane: Lane; lit: boolean }) {
  const run = lane.endZ - lane.topZ;
  const rise = FLOOR_Y - lane.topY;
  const length = Math.hypot(run, rise);
  const left = lane.x - GAUGE / 2;
  // 側牆只有朝向舞台中央的那一面看得到
  const inner = lane.x === 0 ? 0 : -Math.sign(lane.x);
  return (
    <>
      <div style={{ position: 'absolute', left: lane.x - 320, top: lane.topY, width: 640, height: rise, background: NAVY, borderTop: `16px solid ${lit ? YELLOW : BLUE}`, boxSizing: 'border-box', transform: `translateZ(${lane.topZ - 3}px)` }} />
      <div style={{ position: 'absolute', left: lane.x - 320, top: lane.topY, width: 640, height: 420, background: '#1a24b8', transformOrigin: '0 0', transform: `translateZ(${lane.topZ - 423}px) rotateX(90deg)` }} />
      {inner ? (
        <>
          <div style={{ position: 'absolute', left: lane.x + inner * 320, top: lane.topY, width: 420, height: rise, background: '#080c4c', transformOrigin: '0 0', transform: `translateZ(${lane.topZ - 423}px) rotateY(-90deg)` }} />
          <svg viewBox={`0 0 ${run} ${rise}`} width={run} height={rise} aria-hidden="true" style={{ position: 'absolute', left: lane.x + inner * (GAUGE / 2), top: lane.topY, transformOrigin: '0 0', transform: `translateZ(${lane.topZ}px) rotateY(-90deg)` }}>
            <path d={`M0 0L${run} ${rise}H0Z`} fill="#080c4c" />
            <path d={`M${run * 0.25} ${rise * 0.25}V${rise}M${run * 0.5} ${rise * 0.5}V${rise}M${run * 0.75} ${rise * 0.75}V${rise}M0 ${rise}L${run * 0.25} ${rise * 0.25}L${run * 0.5} ${rise}M${run * 0.25} ${rise}L${run * 0.5} ${rise * 0.5}L${run * 0.75} ${rise}`} fill="none" stroke={BLUE} strokeWidth="16" />
          </svg>
        </>
      ) : null}
      <Rails lit={lit} style={{ left, top: lane.topY, height: length, transform: `translateZ(${lane.topZ}px) rotateX(${deg(Math.atan2(run, rise)).toFixed(3)}deg)` }} />
      <Rails lit={lit} style={{ left, top: FLOOR_Y, height: lane.parkZ + 230 - lane.endZ, transform: `translateZ(${lane.endZ}px) rotateX(90deg)` }} />
      <Box x={lane.x - 190} y={FLOOR_Y - 40} z={lane.parkZ + 216} w={380} h={40} d={30} front={`repeating-linear-gradient(115deg, ${YELLOW} 0 36px, ${INK} 36px 72px)`} side={INK} top="#33333b" round={8} />
    </>
  );
}

/**
 * 第四位評審樂樂：不坐轉椅，躲在舞台右邊的喇叭後面偷看。
 * 好就滑出來舉 ○、不好就舉 ✕；天崩地裂時從喇叭上面冒出來，才不會擋到斷掉的標語。
 */
function Backstage({ mark = null, wait = 0, doom = false, plate, onPress }: {
  mark?: 'o' | 'x' | null; wait?: number; doom?: boolean; plate: ReactNode; onPress?: () => void;
}) {
  const lit = mark === 'o';
  return (
    <div className={doom ? 'gshow-ruin' : undefined} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', transformOrigin: '1775px 1080px', ...vars({ '--ruin': 'translateY(34px) rotateZ(7deg)', '--wait': `${DOOM_SPLIT_MS + 300}ms` }) }}>
      <div role={onPress ? 'button' : undefined} aria-label={onPress ? `樂樂${lit ? '退回' : '舉 ○'}` : undefined} onClick={onPress} style={{ pointerEvents: onPress ? 'auto' : undefined, cursor: onPress ? 'pointer' : undefined }}>
        <div className="gshow-pop" style={{ position: 'absolute', left: 1572, top: 908, transform: doom ? 'translate(56px, -160px)' : mark ? 'translateX(-152px) rotate(-4deg)' : 'none', ...vars({ '--wait': `${wait}ms` }) }}>
          {mark ? <div style={{ position: 'absolute', left: 34, top: -330, transform: 'scale(.66)', transformOrigin: '50% 100%' }}><Paddle mark={mark} wait={wait + 220} /></div> : null}
          <div className={mark ? undefined : 'gshow-spy'}>
            <div className="gshow-mentor">
              <Duo who="mint" w={226} gaze={mark ? [-6, -6] : [-11, -3]} mood={mark === 'x' ? 'sad' : lit ? 'happy' : 'calm'} />
            </div>
          </div>
        </div>
        <div style={{ position: 'absolute', left: 1668, top: 838, width: 214, height: 300, boxSizing: 'border-box', borderRadius: 18, background: '#1b1b21', border: `7px solid ${INK}`, boxShadow: 'inset 0 0 0 4px rgba(255,255,255,.16)' }}>
          <div className="gshow-thump" style={{ position: 'absolute', left: 22, top: 10, width: 156, height: 156 }}>
            <VerdictLamp mark={mark} wait={wait} size={156} />
          </div>
          <div style={{ position: 'absolute', left: 14, right: 14, top: 172, height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, borderRadius: 10, background: lit ? YELLOW : INK, border: `3px solid ${lit ? INK : 'rgba(241,239,234,.5)'}`, color: lit ? INK : PAPER, fontSize: 34, lineHeight: 1, whiteSpace: 'nowrap', ...heavy }}>{plate}</div>
        </div>
      </div>
    </div>
  );
}

function World({ children, horizon = HORIZON }: { children: ReactNode; horizon?: number }) {
  return (
    <div style={{ position: 'absolute', inset: 0, perspective: DEPTH, perspectiveOrigin: `960px ${horizon}px` }}>
      <div style={{ ...solid, left: 960 }}>{children}</div>
    </div>
  );
}

/** 一位導師與他的軌道。seatNo 是 0 歐歐、1 阿古、2 淡淡 */
function MentorLane({ lane, seatNo, who, name, gaze, ballot, hadTurned, live, onPress }: {
  lane: Lane; seatNo: 0 | 1 | 2; who: Friend; name: string; gaze: [number, number];
  ballot: Ballot; hadTurned: boolean; live: boolean; onPress: (cue: string) => void;
}) {
  const up = ballot.turned[seatNo];
  const together = ballot.turned.every(Boolean) && !hadTurned;
  const setOff = together ? seatNo * STAGGER_MS : 0;
  const { cart, seat } = useRide(lane, up, setOff, live);
  const [rest] = useState(() => pose(lane, up ? 1 : 0));
  const key = String(seatNo + 1);
  // 以高台的地基為軸歪倒、下沉
  const ruin = [{ lean: -10, sink: 120 }, { lean: 6, sink: 300 }, { lean: 12, sink: 90 }][seatNo];
  return (
    <div className={ballot.doom ? 'gshow-ruin' : undefined} style={{
      ...solid, transformOrigin: `${lane.x}px ${FLOOR_Y}px ${lane.topZ}px`,
      ...vars({ '--ruin': `translateY(${ruin.sink}px) rotateZ(${ruin.lean}deg)`, '--wait': `${DOOM_SPLIT_MS + seatNo * 140}ms` }),
    }}>
      <Track lane={lane} lit={up} />
      <Chair
        who={who} gaze={gaze} lit={up} cart={cart} seat={seat} rest={rest}
        hand={lane.x > 0 ? -1 : 1} raiseWait={setOff + RIDE_MS - 150}
        strike={ballot.out} strikeWait={ballot.doom ? 0 : (hadTurned ? RETREAT_MS : 0) + seatNo * STRIKE_GAP_MS}
        plate={<><span style={{ opacity: 0.6 }}>{key}</span><span>{name}</span></>}
        label={`${name}${up ? '退回高台' : '轉身'}`} onPress={live ? () => onPress(key) : undefined}
      />
    </div>
  );
}

/* —— 畫面動態；只有觀眾正在看的那一份會動，縮圖與匯出停在評審結果的定格 —— */
/** 蹦蹦進場：踩滑板滑進來、途中連人帶板翻一圈，煞不住多滑一點再倒回來 */
const FLIP_MS = 1250;
const FLIP_AT = 430;
/** 翻完落地的時間點；聚光燈這時打亮 */
const LAND_MS = Math.round(FLIP_AT + FLIP_MS * 0.72);
const ENTER_MS = 2150;
/** 進場的最後一個動作（咧嘴笑）也演完的時間點 */
const ENTERED_MS = LAND_MS + 1300;
/** 四位都同意之後多久開始慶祝：有椅子在溜就等最後一張到站，最後一票是樂樂就只等他舉牌 */
const CHEER_AFTER_RIDE_MS = RIDE_MS + STAGGER_MS * 2 - 100;
const CHEER_AFTER_POP_MS = 600;
/** 5 全部同意時，樂樂抓在慶祝前一刻蹦出來 */
const POP_MS = CHEER_AFTER_RIDE_MS - 350;

/** 8 天崩地裂：地面裂開、牌子斷成兩半的時間點，以及大章砸下來的時間點 */
const DOOM_SPLIT_MS = 800;
const DOOM_SLAM_MS = 2500;

/**
 * 蹦蹦的招牌動作：蹲、跳起來翻一圈、落地壓扁、再得意地彈一下；頂著的牌子先拋高，翻完用頭接住。
 * 進場和全員同意各演一次，關鍵影格的名字要不同，瀏覽器才會重新播放。
 */
const trick = (take: 'enter' | 'encore') => `
@keyframes gshow-leap-${take} { 0%, 12% { transform: none; animation-timing-function: cubic-bezier(.2, .8, .4, 1); } 44% { transform: translateY(-150px); animation-timing-function: cubic-bezier(.6, 0, .9, .5); } 72% { transform: none; } 83% { transform: translateY(-20px); } 93%, 100% { transform: none; } }
@keyframes gshow-flip-${take} { 0%, 13% { transform: none; animation-timing-function: cubic-bezier(.35, .15, .55, .9); } 69%, 100% { transform: rotate(360deg); } }
@keyframes gshow-squash-${take} { 0% { transform: none; } 12% { transform: scale(1.18, .76); } 20% { transform: scale(.95, 1.06); } 44%, 69% { transform: none; } 74% { transform: scale(1.2, .76); } 83% { transform: scale(.97, 1.05); } 93% { transform: scale(1.08, .9); } 100% { transform: none; } }
@keyframes gshow-toss-${take} { 0% { transform: none; } 12% { transform: translateY(26px) rotate(1.5deg); } 20% { transform: translateY(-64px) rotate(-3deg); } 28% { transform: translateY(-118px) rotate(-5deg); } 44% { transform: translateY(-140px) rotate(-2deg); } 58% { transform: translateY(-112px) rotate(3deg); } 69% { transform: translateY(-14px) rotate(4deg); } 74% { transform: translateY(28px) rotate(-3deg); } 84% { transform: translateY(-14px) rotate(2deg); } 93% { transform: translateY(11px) rotate(-1deg); } 100% { transform: none; } }
`;

const showCss = `
@keyframes gshow-spin { to { transform: rotate(360deg); } }
@keyframes gshow-run { to { background-position-y: 276px; } }
@keyframes gshow-nod { 0%, 100% { transform: translateY(0) rotate(-2deg); } 50% { transform: translateY(-12px) rotate(2deg); } }
@keyframes gshow-greet { from { transform: translateY(-156px) rotateY(180deg); } }
@keyframes gshow-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
${trick('enter')}${trick('encore')}
@keyframes gshow-walk { 0% { transform: translateX(-1650px); animation-timing-function: cubic-bezier(.22, .61, .36, 1); } 78% { transform: translateX(64px); animation-timing-function: ease-in-out; } 100% { transform: none; } }
@keyframes gshow-grin { 0%, 100% { opacity: 0; } 12%, 88% { opacity: 1; } }
@keyframes gshow-balance { 0%, 100% { transform: none; } 25% { transform: translateX(14px); } 75% { transform: translateX(-14px); } }
@keyframes gshow-sway { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
@keyframes gshow-spy { 0%, 56%, 100% { transform: none; } 8% { transform: translateX(-16px) rotate(-7deg); } 40% { transform: translateX(-10px) rotate(-5deg); } 63%, 74% { transform: translateX(92px); } 82% { transform: translateX(-20px) rotate(-9deg); } }
@keyframes gshow-thump { 0%, 60%, 100% { transform: none; } 12% { transform: scale(1.07); } 30% { transform: scale(.99); } }
@keyframes gshow-joy { 0%, 100% { transform: translateY(0); animation-timing-function: cubic-bezier(.2, .6, .4, 1); } 50% { transform: translateY(-30px); animation-timing-function: cubic-bezier(.6, 0, .8, .4); } }
@keyframes gshow-quake {
  0%, 100% { transform: none; }
  4% { transform: translate(-10px, 6px) rotate(-.3deg); } 9% { transform: translate(12px, -8px) rotate(.4deg); } 14% { transform: translate(-14px, -6px) rotate(-.3deg); }
  20% { transform: translate(18px, 12px) rotate(.6deg); } 25% { transform: translate(-26px, 14px) rotate(-.8deg); } 30% { transform: translate(24px, -18px) rotate(.7deg); } 35% { transform: translate(-22px, -10px) rotate(-.6deg); }
  41% { transform: translate(18px, 14px) rotate(.5deg); } 47% { transform: translate(-14px, 8px) rotate(-.4deg); } 53% { transform: translate(10px, -8px) rotate(.3deg); } 59% { transform: translate(-6px, 4px); }
  64% { transform: none; } 67% { transform: translate(0, 34px); } 71% { transform: translate(6px, -18px) rotate(.3deg); } 76% { transform: translate(-6px, 10px) rotate(-.2deg); } 82% { transform: translate(3px, -5px); }
}
@keyframes gshow-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes gshow-bolt { 0%, 100% { opacity: 0; } 15%, 45% { opacity: 1; } }
@keyframes gshow-crack { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes gshow-gape { 0% { opacity: 0; transform: scaleX(.015); } 2% { opacity: 1; } 60% { transform: scaleX(1.08); } 100% { transform: none; } }
@keyframes gshow-ruin { 0% { transform: none; animation-timing-function: cubic-bezier(.6, 0, .9, .6); } 70% { transform: var(--ruin); } 80% { transform: var(--ruin) translateY(-16px); } 100% { transform: var(--ruin); } }
@keyframes gshow-halve { 0% { transform: none; } 22% { transform: translateY(-46px) rotate(calc(var(--turn) * -.2)); animation-timing-function: cubic-bezier(.5, 0, .9, .6); } 70% { transform: translate(var(--far), var(--low)) rotate(var(--turn)); } 82% { transform: translate(var(--far), calc(var(--low) - 22px)) rotate(calc(var(--turn) * .86)); } 100% { transform: translate(var(--far), var(--low)) rotate(var(--turn)); } }
@keyframes gshow-plunge {
  0%, 18% { transform: none; animation-timing-function: cubic-bezier(.2, .7, .4, 1); } 24% { transform: translateY(-90px) rotate(-14deg); animation-timing-function: cubic-bezier(.5, 0, .9, .6); }
  44%, 72% { transform: translateY(430px) rotate(360deg); animation-timing-function: cubic-bezier(.2, .8, .4, 1); } 80%, 100% { transform: translateY(104px) rotate(360deg); }
}
@keyframes gshow-slam { 0% { opacity: 0; transform: rotate(-7deg) scale(3.4); } 100% { opacity: 1; transform: rotate(-7deg); } }
@keyframes gshow-dark { from { opacity: .6; } to { opacity: 0; } }
@keyframes gshow-beam { 0% { opacity: 0; } 40% { opacity: 1; } 55% { opacity: .4; } 100% { opacity: 1; } }
@keyframes gshow-strike { 0% { opacity: 0; transform: scale(1.7); } 100% { opacity: 1; transform: none; } }
@keyframes gshow-stamp { 0% { opacity: 0; transform: rotate(10deg) scale(2.6); } 70% { opacity: 1; transform: rotate(10deg) scale(.94); } 100% { opacity: 1; transform: rotate(10deg); } }
@keyframes gshow-raise { 0% { opacity: 0; transform: translateY(250px) scale(.3); } 1% { opacity: 1; } 60% { opacity: 1; transform: translateY(-26px) scale(1.06) rotate(7deg); } 100% { opacity: 1; transform: none; } }
@keyframes gshow-wave { 0%, 100% { transform: none; } 30% { transform: rotate(-9deg); } 70% { transform: rotate(9deg); } }
@keyframes gshow-bulbs { 0%, 49% { stroke: #fffbe0; } 50%, 100% { stroke: #ffb300; } }
@keyframes gshow-flash { from { opacity: .9; } to { opacity: 0; } }
.gshow-disc, .gshow-strike { transform-box: fill-box; transform-origin: center; }
.gshow-live .gshow-disc { animation: gshow-spin 6s linear infinite; }
.gshow-live .gshow-run { animation: gshow-run 420ms linear infinite; }
.gshow-live .gshow-mentor { transform-origin: 50% 100%; animation: gshow-nod 1.1s ease-in-out infinite; }
.gshow-live .gshow-greet { animation: gshow-greet 900ms cubic-bezier(.3, 0, .2, 1.15) var(--greet, 0ms) both; }
.gshow-pop { transform-origin: 50% 100%; transition: transform 420ms cubic-bezier(.3, 1.5, .5, 1) var(--wait, 0ms); }
.gshow-live .gshow-spy { animation: gshow-spy 6s ease-in-out infinite; }
.gshow-live .gshow-thump { animation: gshow-thump 960ms ease-out infinite; }
.gshow-live .gshow-rise { animation: gshow-rise 520ms ${EASE_OUT} var(--wait, 0ms) both; }
.gshow-live .gshow-rays { animation: gshow-spin 90s linear infinite; }
.gshow-live .gshow-entering .gshow-walk { animation: gshow-walk ${ENTER_MS}ms both; }
.gshow-flip { transform-origin: 50% 60%; }
.gshow-grin { opacity: 0; }
.gshow-live .gshow-leap { animation: gshow-balance 3.6s ease-in-out ${ENTER_MS + 300}ms infinite; }
.gshow-live .gshow-entering .gshow-leap { animation: gshow-leap-enter ${FLIP_MS}ms ${FLIP_AT}ms, gshow-balance 3.6s ease-in-out ${ENTER_MS + 300}ms infinite; }
.gshow-live .gshow-entering .gshow-flip { animation: gshow-flip-enter ${FLIP_MS}ms ${FLIP_AT}ms; }
.gshow-live .gshow-entering .gshow-squash { animation: gshow-squash-enter ${FLIP_MS}ms ${FLIP_AT}ms; }
.gshow-live .gshow-entering .gshow-toss { animation: gshow-toss-enter ${FLIP_MS}ms ${FLIP_AT}ms; }
.gshow-live .gshow-entering .gshow-grin { animation: gshow-grin 1300ms ${LAND_MS}ms; }
.gshow-live .gshow-entering .gshow-wheel { animation: gshow-spin 260ms linear ${Math.round(ENTER_MS / 260)}; }
.gshow-live .gshow-entering .gshow-dark { animation: gshow-dark 160ms linear ${LAND_MS}ms both; }
.gshow-live .gshow-entering .gshow-beam { animation: gshow-beam 260ms linear ${LAND_MS}ms both; }
.gshow-live .gshow-joy .gshow-leap { animation: gshow-leap-encore ${FLIP_MS}ms var(--cheer), gshow-joy 620ms calc(var(--cheer) + ${FLIP_MS}ms) infinite; }
.gshow-live .gshow-joy .gshow-flip { animation: gshow-flip-encore ${FLIP_MS}ms var(--cheer), gshow-sway 1240ms ease-in-out calc(var(--cheer) + ${FLIP_MS + 310}ms) infinite; }
.gshow-live .gshow-joy .gshow-squash { animation: gshow-squash-encore ${FLIP_MS}ms var(--cheer); }
.gshow-live .gshow-joy .gshow-toss { animation: gshow-toss-encore ${FLIP_MS}ms var(--cheer); }
.gshow-live .gshow-joy .gshow-grin { animation: gshow-rise 200ms calc(var(--cheer) + ${FLIP_MS * 0.7}ms) both; }
.gshow-joy .gshow-grin { opacity: 1; }
.gshow-ruin { transform: var(--ruin); }
.gshow-halve { transform: translate(var(--far), var(--low)) rotate(var(--turn)); }
.gshow-doomed .gshow-flip { transform: translateY(104px); }
.gshow-bolt { opacity: 0; }
.gshow-gape { transform-origin: 960px 0; }
.gshow-live .gshow-quake { animation: gshow-quake 3700ms linear; }
.gshow-live .gshow-fade { animation: gshow-fade 500ms ${EASE_OUT} var(--wait, 0ms) both; }
.gshow-live .gshow-bolt { animation: gshow-bolt 420ms linear var(--wait); }
.gshow-live .gshow-crack { animation: gshow-crack 520ms ${EASE_OUT} var(--wait) both; }
.gshow-live .gshow-gape { animation: gshow-gape 760ms ${EASE_OUT} ${DOOM_SPLIT_MS}ms both; }
.gshow-live .gshow-ruin { animation: gshow-ruin 1300ms var(--wait) both; }
.gshow-live .gshow-halve { animation: gshow-halve 1250ms ${DOOM_SPLIT_MS}ms both; }
.gshow-live .gshow-doomed .gshow-flip { animation: gshow-plunge 4300ms both; }
.gshow-live .gshow-slam { animation: gshow-slam 240ms ${EASE_IN} ${DOOM_SLAM_MS}ms both; }
.gshow-live .gshow-strike { animation: gshow-strike 180ms ${EASE_OUT} var(--wait) both; }
.gshow-paddle { transform-origin: 50% 100%; }
.gshow-live .gshow-paddle { animation: gshow-raise 420ms ${EASE_OUT} var(--wait) both, gshow-wave 900ms ease-in-out calc(var(--wait) + 420ms) infinite; }
.gshow-live .gshow-stamp { animation: gshow-stamp 260ms ${EASE_IN} var(--wait) both; }
.gshow-live .gshow-agree { animation: gshow-rise 200ms ${EASE_OUT} var(--wait) both; }
.gshow-live .gshow-bulbs { animation: gshow-bulbs 500ms linear infinite; }
.gshow-live .gshow-flash { animation: gshow-flash 620ms ${EASE_OUT} var(--wait); }
.gshow-slump { transform-origin: 50% 100%; transition: transform 320ms cubic-bezier(.3, 1.5, .5, 1) var(--wait, 0ms); }
.gshow-unlit { transition: opacity 120ms var(--wait, 0ms); }
.gshow-tone { transition: background 320ms var(--wait, 0ms), fill 320ms var(--wait, 0ms); }
@media (prefers-reduced-motion: reduce) {
  .gshow, .gshow * { animation-duration: 1ms !important; animation-delay: 0ms !important; animation-iteration-count: 1 !important; transition-duration: 1ms !important; }
}
`;

const vars = (v: Record<string, string>) => v as CSSProperties;

/** 頁面外框：藍色大廳、放射光與舞台地面 */
function Hall({ children, floor = 478, interactive = false }: { children: ReactNode; floor?: number; interactive?: boolean }) {
  const live = useIsActivePage();
  return (
    <section data-osd-interactive={interactive ? '' : undefined} className={live ? 'gshow gshow-live' : 'gshow'} style={{
      width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: 'var(--osd-bg)', color: 'var(--osd-text)', fontFamily: 'var(--osd-font-body)', ...heavy,
    }}>
      <style>{showCss}</style>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: floor, overflow: 'hidden' }}>
        <div className="gshow-rays" style={{ position: 'absolute', left: -540, top: floor - 1500, width: 3000, height: 3000, borderRadius: '50%', background: 'repeating-conic-gradient(#1a23b4 0 9deg, transparent 9deg 18deg)' }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: floor, bottom: 0, background: 'linear-gradient(#0d1375, #10179a 60%, #0d1378)', borderTop: '6px solid #0a0f5c', boxSizing: 'border-box' }} />
      {children}
    </section>
  );
}

/* —— 金色彩帶：四位都同意時從天上撒下來 —— */
const CONFETTI = ['#ffe45c', '#e0ae32', '#fff4db', '#ffc93c', '#ffe45c', RED];

function GoldRain({ wait }: { wait: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = canvas.current?.getContext('2d');
    if (!g || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bits = Array.from({ length: 260 }, () => ({
      x: Math.random() * 1920, y: -40 - Math.random() * 1500, w: 10 + Math.random() * 14, h: 18 + Math.random() * 20,
      fall: 300 + Math.random() * 260, sway: 20 + Math.random() * 50, phase: Math.random() * 7, flip: 4 + Math.random() * 7,
      color: CONFETTI[Math.floor(Math.random() * CONFETTI.length)],
    }));
    let frame = 0;
    let begin = 0;
    const draw = (now: number) => {
      begin ||= now;
      const s = Math.max(0, now - begin - wait) / 1000;
      g.clearRect(0, 0, 1920, 1080);
      let falling = false;
      for (const b of bits) {
        const y = b.y + b.fall * s;
        if (y > 1120) continue;
        falling = true;
        if (y < -40) continue;
        g.save();
        g.translate(b.x + Math.sin(s * 2 + b.phase) * b.sway, y);
        g.rotate(Math.sin(s * 1.7 + b.phase) * 0.9);
        g.scale(1, Math.cos(s * b.flip + b.phase));
        g.fillStyle = b.color;
        g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        g.restore();
      }
      if (falling) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [wait]);
  return <canvas ref={canvas} width={1920} height={1080} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, pointerEvents: 'none' }} />;
}

/** 導師離開高台後，牆上亮起的燈泡字；字型要用筆畫不重疊的，燈泡才會只沿著外框排 */
function AgreeSign({ wait }: { wait: number }) {
  const word = { x: 960, y: 240, textAnchor: 'middle', fontSize: 236, letterSpacing: 8 } as const;
  return (
    <svg className="gshow-agree" viewBox="0 0 1920 400" width="1920" height="400" role="img" aria-label="AGREE" style={{ position: 'absolute', left: 0, top: 4, pointerEvents: 'none', fontFamily: '"Arial Black", Arial, sans-serif', ...heavy, ...vars({ '--wait': `${wait}ms` }) }}>
      <text {...word} fill={INK} stroke={INK} strokeWidth="34" strokeLinejoin="round">AGREE</text>
      <text {...word} fill={RED}>AGREE</text>
      <text {...word} className="gshow-bulbs" fill="none" stroke="#fffbe0" strokeWidth="11" strokeLinecap="round" strokeDasharray="0.1 23">AGREE</text>
    </svg>
  );
}

/** 標語牌本體；gray 是落選後褪色的樣子 */
function SloganBoard({ lead, line, gray = false, style }: { lead: string; line: string; gray?: boolean; style?: CSSProperties }) {
  return (
    <div className="gshow-tone" style={{
      minWidth: 900, boxSizing: 'border-box', padding: '14px 60px 18px', borderRadius: 'var(--osd-radius)', border: `9px solid ${INK}`,
      background: gray ? '#b9b6ae' : 'var(--osd-accent)', color: INK, textAlign: 'center', whiteSpace: 'nowrap', boxShadow: `0 14px 0 ${INK}`, ...style,
    }}>
      <div style={{ fontSize: 50, lineHeight: 1.2 }}>{lead}</div>
      <h1 style={{ margin: 0, fontFamily: 'var(--osd-font-display)', fontSize: 88, lineHeight: 1.15, ...heavy }}>{line}</h1>
    </div>
  );
}

/** 天崩：天空轉紅、閃電劈下來 */
function DoomSky() {
  const bolt = (x: number, wait: number, flip = 1) => (
    <g className="gshow-bolt" style={vars({ '--wait': `${wait}ms` })} transform={`translate(${x} -20) scale(${flip} 1)`}>
      <path d="M40 0L-60 210L10 200L-90 420L70 170L0 180L90 0Z" fill="#fff6c9" stroke={YELLOW} strokeWidth="10" strokeLinejoin="round" />
    </g>
  );
  return (
    <div className="gshow-fade" style={{ position: 'absolute', inset: -90, ...vars({ '--wait': '150ms' }) }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 568, overflow: 'hidden', background: '#8d1420' }}>
        <div className="gshow-rays" style={{ position: 'absolute', left: -450, top: -932, width: 3000, height: 3000, borderRadius: '50%', background: 'repeating-conic-gradient(#a91c24 0 9deg, transparent 9deg 18deg)' }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 568, bottom: 0, background: 'linear-gradient(#3d0a1c, #26051a)', borderTop: '6px solid #26051a' }} />
      <svg width="1920" height="1080" aria-hidden="true" style={{ position: 'absolute', left: 90, top: 90, overflow: 'visible' }}>
        {bolt(330, 250)}
        {bolt(1620, DOOM_SPLIT_MS, -1)}
        {bolt(1150, 1500)}
      </svg>
    </div>
  );
}

/** 地裂：從舞台深處一路裂到觀眾腳邊，底下是岩漿；旁邊再爬出幾道裂痕 */
function Chasm() {
  const crack = (d: string, wait: number) => (
    <path className="gshow-crack" d={d} pathLength={1} strokeDasharray="1" fill="none" stroke="#12030c" strokeWidth="13" strokeLinejoin="round" style={vars({ '--wait': `${wait}ms` })} />
  );
  return (
    <svg width="1920" height="1080" aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>
      {crack('M850 720L700 690L610 740L430 700L300 760L90 730L-60 790', 350)}
      {crack('M1080 700L1230 730L1330 680L1500 730L1640 690L1980 760', 420)}
      {crack('M700 900L540 880L420 950L230 920L60 1000', 560)}
      {crack('M1250 910L1400 960L1520 900L1700 970L1960 930', 620)}
      {crack('M960 560L900 470L980 380L920 270L1010 160L950 40L990 -60', 480)}
      <g className="gshow-gape">
        <path d="M960 520L905 600L935 650L820 735L860 800L690 880L730 950L520 1030L540 1180H1400L1370 1040L1210 960L1250 880L1080 810L1110 730L990 655L1015 600Z" fill="#12030c" />
        <path d="M960 590L930 655L952 690L865 760L900 820L760 895L800 965L620 1045L640 1180H1300L1280 1050L1140 970L1175 895L1040 825L1062 755L968 690L985 640Z" fill="#c9270f" />
        <path d="M958 690L930 770L958 830L850 905L885 975L740 1060L760 1180H1180L1160 1065L1050 985L1080 905L995 835L1008 775Z" fill="#ff8a1f" />
        <path d="M955 830L930 915L965 985L860 1075L880 1180H1060L1045 1075L990 990L1003 915Z" fill={YELLOW} />
      </g>
    </svg>
  );
}

const ROCKS = ['#12030c', '#3d0a1c', '#0c1168', '#1a24b8', '#5a1020', '#2b2b33'];

/** 落石；越落越快，落完就停 */
function RockFall() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = canvas.current?.getContext('2d');
    if (!g || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rocks = Array.from({ length: 90 }, () => {
      const r = 10 + Math.random() ** 2 * 62;
      return {
        x: Math.random() * 1920, wait: 0.35 + Math.random() * 2.1, drift: (Math.random() - 0.5) * 160, turn: (Math.random() - 0.5) * 9,
        color: ROCKS[Math.floor(Math.random() * ROCKS.length)], r,
        shape: Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; const k = r * (0.7 + Math.random() * 0.45); return [Math.cos(a) * k, Math.sin(a) * k]; }),
      };
    });
    let frame = 0;
    let begin = 0;
    const draw = (now: number) => {
      begin ||= now;
      const s = (now - begin) / 1000;
      g.clearRect(0, 0, 1920, 1080);
      g.strokeStyle = '#05060f';
      g.lineWidth = 5;
      g.lineJoin = 'round';
      let falling = false;
      for (const k of rocks) {
        const t = s - k.wait;
        const y = -90 + 260 * t + 900 * t * t;
        if (y > 1190) continue;
        falling = true;
        if (t < 0) continue;
        g.save();
        g.translate(k.x + k.drift * t, y);
        g.rotate(k.turn * t);
        g.fillStyle = k.color;
        g.beginPath();
        k.shape.forEach(([x, py], i) => (i ? g.lineTo(x, py) : g.moveTo(x, py)));
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }
      if (falling) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={canvas} width={1920} height={1080} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, pointerEvents: 'none' }} />;
}

/** 最後砸下來的大章，章面也裂了 */
function DoomStamp() {
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 96, display: 'grid', placeItems: 'center', pointerEvents: 'none' }}>
      <div className="gshow-slam" style={{ position: 'relative', padding: '4px 60px 26px', borderRadius: 36, border: `22px solid ${RED}`, background: '#fff6ef', boxShadow: `0 0 0 12px ${INK}, 0 30px 0 12px ${INK}`, color: RED, fontFamily: 'var(--osd-font-display)', fontSize: 300, lineHeight: 1.16, letterSpacing: '0.06em', textIndent: '0.06em', transform: 'rotate(-7deg)' }}>
        落選
        <svg viewBox="0 0 760 420" preserveAspectRatio="none" aria-hidden="true" style={{ position: 'absolute', inset: -24, width: 'calc(100% + 48px)', height: 'calc(100% + 48px)' }}>
          <path d="M470 -6L430 92L488 150L392 236L446 306L372 426" fill="none" stroke={INK} strokeWidth="13" strokeLinejoin="round" />
          <path d="M488 150L590 190L640 170M392 236L300 262L262 244" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

/** 進到這一頁時播一段音效，離開就收掉；沒給 play 就只負責收。簡報剛載入（包含編輯時的自動更新）不播 */
function Jingle({ play }: { play?: () => void }) {
  const live = useIsActivePage();
  useEffect(() => {
    if (!live) return;
    const id = window.setTimeout(() => { if (performance.now() - LOADED_AT > 1500) play?.(); }, 0);
    return () => {
      window.clearTimeout(id);
      sound.hush();
    };
  }, [live, play]);
  return null;
}

const ORDINAL = ['第一位', '第二位', '第三位', '第四位', '第五位'];

/** 比任何一段一次性的戲都長；用來把動畫快轉到演完 */
const AFTER_ALL_MS = 20000;

/**
 * 一輪評審：蹦蹦踩著滑板、頂著標語進場，導師聽到喜歡的就轉身溜下來。
 * 這一頁已經評過的話不重演，直接停在上次的結果；可以接著改，要整個重來按 7。
 */
function Round({ no, lead, line, live, onRestart }: { no: number; lead: string; line: string; live: boolean; onRestart: () => void }) {
  const [saved] = useState(() => (hasVerdict(ballots[no]) ? ballots[no] : null));
  const [show, setShow] = useState({ ballot: saved ?? NO_VOTE, hadTurned: false, pop: 0, cheer: 0 });
  const [entering, setEntering] = useState(!saved);
  // 停在上次的結果、還沒有新動作；彩帶和落石這時不再撒一次
  const [settled, setSettled] = useState(!!saved);
  const root = useRef<HTMLDivElement>(null);
  const [muted, setMuted] = useState(sound.isMuted);
  const { ballot, hadTurned, pop, cheer } = show;
  const now = useRef(saved ?? NO_VOTE);

  useLayoutEffect(() => {
    if (!live || !saved) return;
    // 一次性的動畫快轉到最後一格，循環的（揮牌、燈泡）照常繼續
    for (const motion of root.current?.getAnimations({ subtree: true }) ?? []) motion.currentTime = AFTER_ALL_MS;
  }, [live, saved]);

  useEffect(() => {
    if (!live || !entering) return;
    const id = window.setTimeout(() => setEntering(false), ENTERED_MS);
    return () => window.clearTimeout(id);
  }, [live, entering]);

  const onCue = (cue: string) => {
    if (cue === 'm') { setMuted(sound.toggleMute()); return; }
    if (cue === '7') { saveBallot(no, null); onRestart(); return; }
    if (!/^[1-68]$/.test(cue)) return;
    const before = now.current;
    const after = judge(before, cue);
    const wasUp = anyChairDown(before);
    const rides = after.turned.some((up, i) => i < 3 && up && !before.turned[i]);
    const next = { ballot: after, hadTurned: wasUp, pop: cue === '5' && rides && !before.turned[3] ? POP_MS : 0, cheer: rides ? CHEER_AFTER_RIDE_MS : CHEER_AFTER_POP_MS };
    now.current = after;
    setShow(next);
    setSettled(false);
    saveBallot(no, after);

    after.turned.forEach((up, i) => {
      if (!up || before.turned[i]) return;
      if (i === 3) sound.pop(next.pop / 1000);
      else sound.ride(i, cue === '5' && !wasUp ? (i * STAGGER_MS) / 1000 : 0, cue !== '5' || i === 0);
    });
    if (after.turned.every(Boolean) && !before.turned.every(Boolean)) sound.agree(next.cheer / 1000);
    if (after.doom) {
      sound.doom();
    } else if (after.out) {
      const wait = wasUp ? RETREAT_MS / 1000 : 0;
      for (let i = 0; i < 4; i++) sound.buzz(wait + (i * STRIKE_GAP_MS) / 1000);
      sound.fall(wait + (STRIKE_GAP_MS * 4) / 1000);
    }
  };
  useCues(live, onCue);

  const all = ballot.turned.every(Boolean);
  const some = ballot.turned.some(Boolean);
  const strikeFrom = hadTurned ? RETREAT_MS : 0;
  const outWait = strikeFrom + STRIKE_GAP_MS * 4;
  const side = Number(ballot.turned[2] || ballot.turned[3]) - Number(ballot.turned[0]);
  const gaze: [number, number] = ballot.doom ? [0, -9] : ballot.out ? [0, 9] : side && !all ? [side * 10, -5] : [0, -9];
  const { doom } = ballot;
  const slump = ballot.out && !doom;
  const late = vars({ '--wait': slump ? `${outWait}ms` : '0ms' });
  const lane = { ballot, hadTurned, live, onPress: onCue };

  return (
    <div ref={root} className={`${entering ? 'gshow-entering' : ''} ${doom ? 'gshow-quake' : ''}`} style={{ position: 'absolute', inset: 0 }}>
      <Jingle play={saved ? undefined : sound.entrance} />
      {doom ? <DoomSky /> : null}
      <svg className="gshow-beam" width="1920" height="1080" aria-hidden="true" style={{ position: 'absolute', inset: 0 }}>
        <path d="M-40 -60H60L1340 1080H300Z" fill={LAVENDER} opacity=".1" />
        <path d="M1960 -60H1860L580 1080H1620Z" fill={LAVENDER} opacity=".1" />
      </svg>
      {all ? <AgreeSign wait={cheer} /> : null}
      <World>
        <MentorLane {...lane} lane={LEFT_LANE} seatNo={0} who="main" name="歐歐" gaze={[9, 6]} />
        <MentorLane {...lane} lane={CENTER_LANE} seatNo={1} who="oldie" name="阿古" gaze={[0, 9]} />
        <MentorLane {...lane} lane={RIGHT_LANE} seatNo={2} who="grape" name="淡淡" gaze={[-9, 4]} />
      </World>

      {/* 進場時全場壓暗，翻完落地那一刻聚光燈才打下來 */}
      <div className="gshow-dark" style={{ position: 'absolute', inset: 0, background: '#05073a', opacity: 0, pointerEvents: 'none' }} />
      <svg className="gshow-beam" width="1920" height="1080" aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {doom ? null : (
          <>
            <path className="gshow-tone" d="M593 800H1327L1440 1040H480Z" fill={slump ? '#a3182a' : '#3c49f5'} style={late} />
            <ellipse className="gshow-tone" cx="960" cy="1040" rx="480" ry="34" fill={slump ? '#d13a3a' : '#8891ff'} style={late} />
          </>
        )}
      </svg>
      {doom ? <Chasm /> : null}
      {doom && live && !settled ? <RockFall /> : null}

      <div style={{ position: 'absolute', left: 110, top: 66, pointerEvents: 'none' }}>
        <div style={{ fontSize: 56, lineHeight: 1.15, color: YELLOW }}>{ORDINAL[no]}</div>
        <div style={{ fontSize: 32, lineHeight: 1.4 }}>候選人</div>
      </div>

      <div className={all ? 'gshow-joy' : doom ? 'gshow-doomed' : undefined} style={{ position: 'absolute', left: 0, right: 0, bottom: 28, pointerEvents: 'none', ...vars({ '--cheer': `${cheer}ms` }) }}>
        <div className="gshow-walk">
          <div className="gshow-leap" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div>
              <div className="gshow-toss" style={{ transformOrigin: '50% 100%' }}>
                {doom ? (
                  // 斷成兩半：同一塊牌子沿鋸齒線各裁一半，往裂縫兩側倒
                  <div style={{ position: 'relative' }}>
                    <div className="gshow-halve" style={{ clipPath: 'polygon(-20px -20px, 54% -20px, 47% 24%, 55% 48%, 46% 74%, 52% calc(100% + 30px), -20px calc(100% + 30px))', ...vars({ '--far': '-250px', '--low': '70px', '--turn': '-13deg' }) }}>
                      <SloganBoard lead={lead} line={line} gray />
                    </div>
                    <div className="gshow-halve" aria-hidden="true" style={{ position: 'absolute', inset: 0, clipPath: 'polygon(54% -20px, calc(100% + 20px) -20px, calc(100% + 20px) calc(100% + 30px), 52% calc(100% + 30px), 46% 74%, 55% 48%, 47% 24%)', ...vars({ '--far': '250px', '--low': '96px', '--turn': '11deg' }) }}>
                      <SloganBoard lead={lead} line={line} gray />
                    </div>
                  </div>
                ) : (
                  <div className="gshow-slump" style={{ position: 'relative', transform: slump ? 'translateY(38px) rotate(-5deg)' : 'none', ...late }}>
                    <SloganBoard lead={lead} line={line} gray={slump} style={late} />
                    {slump ? (
                      <div className="gshow-stamp" style={{ position: 'absolute', right: -96, top: -74, padding: '6px 30px 12px', borderRadius: 16, border: `10px solid ${RED}`, background: '#fff6ef', color: RED, fontSize: 92, lineHeight: 1.15, letterSpacing: '0.08em', textIndent: '0.08em', transform: 'rotate(10deg)', ...late }}>落選</div>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
            {/* 往上收掉眉毛上方的留白，牌子才會壓在頭頂上 */}
            <div className="gshow-flip" style={{ position: 'relative', width: 320, height: 226, marginTop: -38 }}>
              <div className="gshow-slump" style={{ transform: slump ? 'scale(1.16, .74)' : 'none', ...late }}>
                <div className="gshow-squash" style={{ transformOrigin: '50% 92%' }}>
                  <Duo who="mini" w={320} gaze={gaze} mood={ballot.out ? 'sad' : some ? 'happy' : 'calm'} />
                </div>
              </div>
              <Skateboard w={320} style={{ position: 'absolute', left: 0, top: 10 }} />
            </div>
          </div>
        </div>
      </div>

      <Backstage
        mark={ballot.turned[3] ? 'o' : ballot.out ? 'x' : null} doom={doom}
        wait={all ? pop : doom ? 250 : slump ? strikeFrom + STRIKE_GAP_MS * 3 : 0}
        plate={<><span style={{ opacity: 0.6 }}>4</span><span>樂樂</span></>} onPress={live ? () => onCue('4') : undefined}
      />
      {doom ? <DoomStamp /> : null}
      {all ? <div className="gshow-flash" style={{ position: 'absolute', inset: 0, background: '#fff4b8', opacity: 0, pointerEvents: 'none', ...vars({ '--wait': `${cheer}ms` }) }} /> : null}
      {all && live && !settled ? <GoldRain wait={cheer} /> : null}
      {muted && live ? <div style={{ position: 'absolute', right: 110, top: 66, fontSize: 28, opacity: 0.75 }}>靜音中（M）</div> : null}
    </div>
  );
}

/** 第一次進來、或按 7，從進場開始；評過的頁面再回來，停在上次的結果。縮圖跟著結果更新 */
function Stage({ no, lead, line }: { no: number; lead: string; line: string }) {
  const live = useIsActivePage();
  const ballot = useBallots()[no];
  const [take, setTake] = useState(0);
  const shown = live ? `live-${take}` : `still-${JSON.stringify(ballot)}`;
  return (
    <Hall interactive>
      <Round key={shown} no={no} lead={lead} line={line} live={live} onRestart={() => setTake((n) => n + 1)} />
    </Hall>
  );
}

/* —— 頁面 —— */
const seated = (x: number, turn: number) => ({
  cart: `translate3d(${x}px, 900px, -380px)`,
  seat: `translateY(-156px) rotateY(${turn}deg)`,
});

const Opening: Page = () => (
  <Hall floor={640}>
    <Jingle play={sound.opening} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 84, textAlign: 'center' }}>
      <div className="gshow-rise" style={{ fontSize: 'var(--osd-size-body)', color: 'var(--osd-accent)', letterSpacing: '0.04em' }}>Gooldays 標語選秀</div>
      <h1 className="gshow-rise" style={{ margin: '14px 0 0', fontFamily: 'var(--osd-font-display)', fontSize: 'var(--osd-size-hero)', lineHeight: 1.15, ...heavy, ...vars({ '--wait': '120ms' }) }}>哪一句，會讓導師轉身？</h1>
    </div>
    <World horizon={420}>
      <div style={{ ...solid, ...vars({ '--greet': '500ms' }) }}><Chair who="main" gaze={[7, 2]} plate="歐歐" rest={seated(-720, 14)} /></div>
      <div style={{ ...solid, ...vars({ '--greet': '750ms' }) }}><Chair who="oldie" gaze={[0, 3]} plate="阿古" rest={seated(0, 0)} /></div>
      <div style={{ ...solid, ...vars({ '--greet': '1000ms' }) }}><Chair who="grape" gaze={[-7, 2]} plate="淡淡" rest={seated(720, -14)} /></div>
    </World>
    <Backstage plate="樂樂" />
    <div className="gshow-rise" style={{ position: 'absolute', left: 0, right: 0, bottom: 84, textAlign: 'center', fontSize: 'var(--osd-size-body)', lineHeight: 1.4, ...vars({ '--wait': '1700ms' }) }}>
      聽到喜歡的，就轉身溜下來
    </div>
  </Hall>
);

const CandidateScenes: Page = () => <Stage no={0} lead="開個相簿，" line="歌頌人生每一幕" />;
const CandidateMelody: Page = () => <Stage no={1} lead="開個相簿，" line="讓這一路有自己的旋律" />;
const CandidateSing: Page = () => <Stage no={2} lead="開個相簿，" line="把那些日子唱回眼前" />;
const CandidateStory: Page = () => <Stage no={3} lead="開個相簿，你們的故事，" line="不該只有音樂詮釋" />;
const CandidatePlay: Page = () => <Stage no={4} lead="開個相簿，" line="給這一路一個播放鍵" />;

/** 結果列上的一位評審：同意的露臉；其餘是一顆 ✕ 燈，跟椅背上的一樣平常不亮，落選才亮紅 */
function Face({ who, up, out }: { who: Friend; up: boolean; out: boolean }) {
  return (
    <div style={{ width: 112, height: 100, display: 'grid', placeItems: 'center', borderRadius: '44px 44px 14px 14px', background: up ? LAVENDER : 'rgba(5,7,58,.55)' }}>
      {up ? <Duo who={who} w={88} mood="happy" /> : (
        <svg viewBox="-30 -30 60 60" width="60" height="60" role="img" aria-label={out ? '✕' : '未表態'}>
          <path d="M-18 -18L18 18M18 -18L-18 18" stroke={out ? RED : 'rgba(241,239,234,.2)'} strokeWidth="13" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}

function ResultRow({ no, text, wait }: { no: number; text: string; wait: number }) {
  const all = useBallots();
  const ballot = all[no] ?? NO_VOTE;
  const score = ballot.turned.filter(Boolean).length;
  const best = Math.max(...all.map((b) => (b ? b.turned.filter(Boolean).length : 0)));
  const wins = score > 0 && score === best;
  const verdict = score === 4 ? 'AGREE' : score > 0 ? `${score} 票` : ballot.doom ? '天崩地裂' : ballot.out ? '落選' : '等待評審';
  return (
    <div className="gshow-rise" style={{ display: 'flex', alignItems: 'center', gap: 32, height: 130, ...vars({ '--wait': `${wait}ms` }) }}>
      <div style={{ width: 890, height: 116, boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '0 34px', borderRadius: 'var(--osd-radius)', border: `7px solid ${INK}`, background: wins ? 'var(--osd-accent)' : ballot.out ? '#b9b6ae' : PAPER, color: INK, fontSize: 42, lineHeight: 1.3, whiteSpace: 'nowrap' }}>{text}</div>
      <div style={{ display: 'flex', gap: 12 }}>
        <Face who="main" up={ballot.turned[0]} out={ballot.out} />
        <Face who="oldie" up={ballot.turned[1]} out={ballot.out} />
        <Face who="grape" up={ballot.turned[2]} out={ballot.out} />
        <Face who="mint" up={ballot.turned[3]} out={ballot.out} />
      </div>
      <div style={{ flex: 1, fontSize: 50, whiteSpace: 'nowrap', color: wins ? YELLOW : ballot.out ? '#ff8a70' : PAPER, opacity: score || ballot.out ? 1 : 0.6 }}>{verdict}</div>
    </div>
  );
}

const Result: Page = () => (
  <Hall floor={1080}>
    <div style={{ position: 'absolute', left: 110, right: 110, top: 84 }}>
      <h2 className="gshow-rise" style={{ margin: 0, fontFamily: 'var(--osd-font-display)', fontSize: 84, lineHeight: 1.2, ...heavy }}>導師選了哪一句？</h2>
      <div style={{ marginTop: 44, display: 'flex', flexDirection: 'column', gap: 26 }}>
        <ResultRow no={0} wait={160} text="開個相簿，歌頌人生每一幕" />
        <ResultRow no={1} wait={260} text="開個相簿，讓這一路有自己的旋律" />
        <ResultRow no={2} wait={360} text="開個相簿，把那些日子唱回眼前" />
        <ResultRow no={3} wait={460} text="開個相簿，你們的故事，不該只有音樂詮釋" />
        <ResultRow no={4} wait={560} text="開個相簿，給這一路一個播放鍵" />
      </div>
    </div>
  </Hall>
);

export default [
  Opening,
  CandidateScenes,
  CandidateMelody,
  CandidateSing,
  CandidateStory,
  CandidatePlay,
  Result,
] satisfies Page[];
