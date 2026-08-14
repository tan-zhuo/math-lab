import { useMemo, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/* ================= 数论基础数据（模块级算一次） ================= */

const MAX_N = 100000;

/** 埃拉托色尼筛：composite[n] = 1 表示 n 是合数 */
const COMPOSITE = (() => {
  const c = new Uint8Array(MAX_N + 1);
  c[0] = 1;
  c[1] = 1;
  for (let i = 2; i * i <= MAX_N; i++) {
    if (c[i]) continue;
    for (let j = i * i; j <= MAX_N; j += i) c[j] = 1;
  }
  return c;
})();

const PRIMES = (() => {
  const r: number[] = [];
  for (let n = 2; n <= MAX_N; n++) if (!COMPOSITE[n]) r.push(n);
  return r;
})();

/** PI_TABLE[n] = π(n)，即不超过 n 的素数个数 */
const PI_TABLE = (() => {
  const t = new Int32Array(MAX_N + 1);
  let c = 0;
  for (let n = 0; n <= MAX_N; n++) {
    if (n >= 2 && !COMPOSITE[n]) c++;
    t[n] = c;
  }
  return t;
})();

/**
 * 对数积分 Li(x) = ∫₂ˣ dt/ln t，在每个单位区间上用 Simpson 法累加。
 * 起点附近 1/ln t 变化快，多分几段。
 */
const LI_TABLE = (() => {
  const f = (u: number) => 1 / Math.log(u);
  const t = new Float64Array(MAX_N + 1);
  let acc = 0;
  for (let n = 2; n < MAX_N; n++) {
    const m = n < 16 ? 8 : 2;
    const h = 1 / m;
    let s = f(n) + f(n + 1);
    for (let i = 1; i < m; i++) s += (i % 2 === 1 ? 4 : 2) * f(n + i * h);
    acc += (s * h) / 3;
    t[n + 1] = acc;
  }
  return t;
})();

function piOf(x: number): number {
  const n = Math.max(0, Math.min(MAX_N, Math.floor(x)));
  return PI_TABLE[n];
}

function LiOf(x: number): number {
  if (x <= 2) return 0;
  const n = Math.min(MAX_N - 1, Math.floor(x));
  const frac = Math.min(1, x - n);
  return LI_TABLE[n] + frac * (LI_TABLE[n + 1] - LI_TABLE[n]);
}

/** x / ln x */
function xOverLog(x: number): number {
  return x <= 1 ? 0 : x / Math.log(x);
}

const fmt = (n: number, d = 0) =>
  n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

/** 滑块用的紧凑格式：100 / 3.2k / 100k */
const compact = (v: number) => {
  const x = Math.round(Math.pow(10, v));
  if (x >= 10000) return `${Math.round(x / 1000)}k`;
  if (x >= 1000) return `${(x / 1000).toFixed(1)}k`;
  return String(x);
};

/* ================= 沙盒一：π(x) 与两条逼近曲线 ================= */

function CountingSandbox() {
  const [expo, setExpo] = useState(2.7); // x = 10^expo
  const [showXlog, setShowXlog] = useState(true);
  const [showLi, setShowLi] = useState(true);
  const X = Math.round(Math.pow(10, expo));

  const reset = () => {
    setExpo(2.7);
    setShowXlog(true);
    setShowLi(true);
  };

  const W = 540;
  const H = 300;
  const padL = 52;
  const padR = 14;
  const padT = 16;
  const padB = 28;

  const piX = piOf(X);
  const liX = LiOf(X);
  const rawX = xOverLog(X);
  const yMax = Math.max(piX, liX) * 1.08 + 1;

  const sx = (x: number) => padL + (x / X) * (W - padL - padR);
  const sy = (y: number) => H - padB - (y / yMax) * (H - padT - padB);

  const { stairs, curveLog, curveLi } = useMemo(() => {
    // π(x) 的阶梯：素数不多时逐个画台阶，多了就采样（此时台阶本来也看不见）
    const st: string[] = [];
    const primeCount = piOf(X);
    if (primeCount <= 900) {
      let c = 0;
      st.push(`${padL},${(H - padB).toFixed(1)}`);
      for (const p of PRIMES) {
        if (p > X) break;
        st.push(`${sx(p).toFixed(1)},${sy(c).toFixed(1)}`);
        c++;
        st.push(`${sx(p).toFixed(1)},${sy(c).toFixed(1)}`);
      }
      st.push(`${sx(X).toFixed(1)},${sy(c).toFixed(1)}`);
    } else {
      for (let i = 0; i <= 600; i++) {
        const x = 2 + ((X - 2) * i) / 600;
        st.push(`${sx(x).toFixed(1)},${sy(piOf(x)).toFixed(1)}`);
      }
    }
    const cl: string[] = [];
    const cli: string[] = [];
    for (let i = 0; i <= 300; i++) {
      const x = 2 + ((X - 2) * i) / 300;
      cl.push(`${sx(x).toFixed(1)},${sy(xOverLog(x)).toFixed(1)}`);
      cli.push(`${sx(x).toFixed(1)},${sy(LiOf(x)).toFixed(1)}`);
    }
    return { stairs: st.join(" "), curveLog: cl.join(" "), curveLi: cli.join(" ") };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [X]);

  const errLog = ((rawX - piX) / piX) * 100;
  const errLi = ((liX - piX) / piX) * 100;

  const toggle = (on: boolean, set: (b: boolean) => void, color: string, label: string) => (
    <button
      onClick={() => set(!on)}
      className="text-xs px-3 py-1.5 rounded-lg border transition-colors"
      style={
        on
          ? { color, borderColor: color, backgroundColor: `${color}22` }
          : { color: "#a1a1aa", borderColor: "#71717a55" }
      }
    >
      {on ? "✓ " : ""}
      {label}
    </button>
  );

  return (
    <VizPanel
      title="拖动上限 x：单个素数蹦得毫无规律，计数曲线却贴着光滑曲线走"
      onReset={reset}
      controls={
        <>
          <Slider label="上限 x" value={expo} min={2} max={5} step={0.01} onChange={setExpo} format={compact} />
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-zinc-600 dark:text-zinc-400 w-24 shrink-0">对照曲线</span>
            {toggle(showXlog, setShowXlog, "#facc15", "x / ln x")}
            {toggle(showLi, setShowLi, "#34d399", "Li(x)")}
          </div>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full select-none">
        {/* 网格与坐标轴 */}
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <g key={f}>
            <line
              x1={padL}
              y1={sy(f * yMax)}
              x2={W - padR}
              y2={sy(f * yMax)}
              className="stroke-zinc-200 dark:stroke-zinc-800"
              strokeWidth={1}
            />
            <text x={padL - 6} y={sy(f * yMax) + 3.5} fontSize="9" textAnchor="end" className="fill-zinc-500">
              {fmt(Math.round(f * yMax))}
            </text>
          </g>
        ))}
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} />
        <text x={W - padR} y={H - 8} fontSize="10" textAnchor="end" className="fill-zinc-500">
          x = {fmt(X)}
        </text>
        <text x={padL} y={H - 8} fontSize="10" className="fill-zinc-500">
          0
        </text>

        {showXlog && <polyline points={curveLog} fill="none" stroke="#facc15" strokeWidth={2} opacity={0.9} />}
        {showLi && <polyline points={curveLi} fill="none" stroke="#34d399" strokeWidth={2} opacity={0.9} />}
        <polyline points={stairs} fill="none" stroke="#818cf8" strokeWidth={2} strokeLinejoin="miter" />

        {/* 图例 */}
        <text x={padL + 6} y={padT + 4} fontSize="11" fill="#818cf8" fontWeight="bold">
          π(x) 实际素数个数
        </text>
        {showXlog && (
          <text x={padL + 6} y={padT + 19} fontSize="11" fill="#facc15">
            x / ln x
          </text>
        )}
        {showLi && (
          <text x={padL + 6} y={padT + 34} fontSize="11" fill="#34d399">
            Li(x) = ∫₂ˣ dt / ln t
          </text>
        )}
      </svg>
      <div className="px-4 pb-3 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 text-sm">
        <div>
          <div className="text-xs text-zinc-500">π(x) 真值</div>
          <div className="font-mono font-bold text-indigo-500">{fmt(piX)}</div>
        </div>
        <div>
          <div className="text-xs text-zinc-500">x / ln x</div>
          <div className="font-mono" style={{ color: "#eab308" }}>
            {fmt(rawX, 1)}
          </div>
        </div>
        <div>
          <div className="text-xs text-zinc-500">Li(x)</div>
          <div className="font-mono" style={{ color: "#10b981" }}>
            {fmt(liX, 1)}
          </div>
        </div>
        <div>
          <div className="text-xs text-zinc-500">相对误差</div>
          <div className="font-mono text-xs leading-5">
            <span style={{ color: "#eab308" }}>{errLog.toFixed(2)}%</span>
            {" / "}
            <span style={{ color: "#10b981" }}>{errLi.toFixed(3)}%</span>
          </div>
        </div>
      </div>
    </VizPanel>
  );
}

/* ================= 沙盒二 (a)：乌拉姆螺旋 ================= */

/** 把 1..n² 螺旋排布，返回每个整数的格点坐标 */
function spiralPoints(side: number): Int16Array {
  const total = side * side;
  const out = new Int16Array(total * 2);
  const half = (side - 1) / 2;
  let x = half;
  let y = half;
  const dirs = [
    [1, 0],
    [0, -1],
    [-1, 0],
    [0, 1],
  ];
  let d = 0;
  let len = 1;
  let done = 0;
  let turns = 0;
  for (let k = 0; k < total; k++) {
    out[2 * k] = x;
    out[2 * k + 1] = y;
    const dir = dirs[d];
    x += dir[0];
    y += dir[1];
    done++;
    if (done === len) {
      done = 0;
      d = (d + 1) % 4;
      turns++;
      if (turns % 2 === 0) len++;
    }
  }
  return out;
}

function UlamSpiral() {
  const [side, setSide] = useState(51);
  const [showPoly, setShowPoly] = useState(false);
  const reset = () => {
    setSide(51);
    setShowPoly(false);
  };

  const { cells, polyCells, count } = useMemo(() => {
    const pts = spiralPoints(side);
    const total = side * side;
    const c: { x: number; y: number }[] = [];
    for (let k = 1; k <= total; k++) {
      if (!COMPOSITE[k]) c.push({ x: pts[2 * (k - 1)], y: pts[2 * (k - 1) + 1] });
    }
    // 欧拉多项式 n² + n + 41 落在螺旋上的位置
    const pc: { x: number; y: number; prime: boolean }[] = [];
    for (let n = 0; ; n++) {
      const v = n * n + n + 41;
      if (v > total) break;
      pc.push({ x: pts[2 * (v - 1)], y: pts[2 * (v - 1) + 1], prime: !COMPOSITE[v] });
    }
    return { cells: c, polyCells: pc, count: c.length };
  }, [side]);

  return (
    <VizPanel
      title="乌拉姆螺旋：把整数绕成螺旋，只点亮素数"
      onReset={reset}
      controls={
        <>
          <Slider
            label="网格边长"
            value={side}
            min={21}
            max={101}
            step={2}
            onChange={setSide}
            format={(v) => `${v}×${v}`}
          />
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-zinc-600 dark:text-zinc-400 w-24 shrink-0">高亮</span>
            <button
              onClick={() => setShowPoly(!showPoly)}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                showPoly
                  ? "border-pink-400 bg-pink-500/15 text-pink-600 dark:text-pink-300 font-medium"
                  : "border-zinc-300 dark:border-zinc-700 text-zinc-500 hover:border-pink-400"
              }`}
            >
              {showPoly ? "✓ " : ""}n² + n + 41 的轨迹
            </button>
            <span className="text-xs text-zinc-500 ml-auto font-mono">
              1 … {fmt(side * side)}，素数 {fmt(count)} 个
            </span>
          </div>
        </>
      }
    >
      <div className="px-4 py-3">
        <svg viewBox={`0 0 ${side} ${side}`} className="w-full select-none" style={{ maxHeight: 420 }}>
          <rect x={0} y={0} width={side} height={side} className="fill-zinc-100 dark:fill-zinc-950" />
          {cells.map((p, i) => (
            <rect key={i} x={p.x + 0.08} y={p.y + 0.08} width={0.84} height={0.84} fill="#818cf8" />
          ))}
          {showPoly &&
            polyCells.map((p, i) => (
              <rect
                key={`q${i}`}
                x={p.x + 0.08}
                y={p.y + 0.08}
                width={0.84}
                height={0.84}
                fill={p.prime ? "#f472b6" : "none"}
                stroke="#f472b6"
                strokeWidth={0.14}
                opacity={p.prime ? 1 : 0.55}
              />
            ))}
        </svg>
      </div>
    </VizPanel>
  );
}

/* ================= 沙盒二 (b)：素数间隔柱状图 ================= */

function GapHistogram() {
  const [expo, setExpo] = useState(4);
  const limit = Math.round(Math.pow(10, expo));
  const reset = () => setExpo(4);

  const { bars, twins, lastTwin, champion, maxGap, totalGaps } = useMemo(() => {
    const counts = new Map<number, number>();
    let tw = 0;
    let last: [number, number] = [3, 5];
    let mg = 0;
    let n = 0;
    for (let i = 1; i < PRIMES.length; i++) {
      const p = PRIMES[i];
      if (p > limit) break;
      const g = p - PRIMES[i - 1];
      counts.set(g, (counts.get(g) ?? 0) + 1);
      n++;
      if (g > mg) mg = g;
      if (g === 2) {
        tw++;
        last = [PRIMES[i - 1], p];
      }
    }
    const shown = [1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30];
    let rest = 0;
    counts.forEach((v, k) => {
      if (!shown.includes(k)) rest += v;
    });
    const b = shown.map((g) => ({ gap: g, n: counts.get(g) ?? 0 }));
    b.push({ gap: -1, n: rest }); // -1 代表「更大」
    let champ = 2;
    let best = 0;
    counts.forEach((v, k) => {
      if (v > best) {
        best = v;
        champ = k;
      }
    });
    return { bars: b, twins: tw, lastTwin: last, champion: champ, maxGap: mg, totalGaps: n };
  }, [limit]);

  const W = 540;
  const H = 210;
  const padB = 30;
  const padT = 14;
  const maxCount = Math.max(1, ...bars.map((b) => b.n));
  const bw = (W - 20) / bars.length;

  return (
    <VizPanel
      title="相邻素数之差的分布：间隔 2 一次次回来，可没人能证明它永不停止"
      onReset={reset}
      controls={
        <Slider label="统计到 x =" value={expo} min={3} max={5} step={0.02} onChange={setExpo} format={compact} />
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full select-none">
        {bars.map((b, i) => {
          const h = (b.n / maxCount) * (H - padT - padB);
          const isTwin = b.gap === 2;
          return (
            <g key={b.gap}>
              <rect
                x={10 + i * bw + bw * 0.14}
                y={H - padB - h}
                width={bw * 0.72}
                height={Math.max(h, 0.6)}
                rx={2}
                fill={isTwin ? "#f472b6" : "#818cf8"}
                opacity={isTwin ? 1 : 0.75}
              />
              <text
                x={10 + i * bw + bw / 2}
                y={H - padB + 12}
                fontSize="9"
                textAnchor="middle"
                className={isTwin ? "fill-pink-500" : "fill-zinc-500"}
                fontWeight={isTwin ? "bold" : "normal"}
              >
                {b.gap === -1 ? ">30" : b.gap}
              </text>
              {b.n > 0 && h > 14 && (
                <text
                  x={10 + i * bw + bw / 2}
                  y={H - padB - h - 3}
                  fontSize="8"
                  textAnchor="middle"
                  className="fill-zinc-500"
                >
                  {b.n}
                </text>
              )}
            </g>
          );
        })}
        <line x1={10} y1={H - padB} x2={W - 10} y2={H - padB} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} />
        <text x={W - 10} y={H - 6} fontSize="10" textAnchor="end" className="fill-zinc-500">
          横轴 = 间隔大小，共 {fmt(totalGaps)} 个间隔
        </text>
        <text x={12} y={padT} fontSize="11" fill="#f472b6" fontWeight="bold">
          间隔 2 = 孪生素数
        </text>
      </svg>
      <div className="px-4 pb-3 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 text-sm">
        <div>
          <div className="text-xs text-zinc-500">孪生素数对数</div>
          <div className="font-mono font-bold text-pink-500">{fmt(twins)}</div>
        </div>
        <div>
          <div className="text-xs text-zinc-500">最后一对孪生</div>
          <div className="font-mono text-xs leading-5">
            {fmt(lastTwin[0])}, {fmt(lastTwin[1])}
          </div>
        </div>
        <div>
          <div className="text-xs text-zinc-500">最常见的间隔</div>
          <div className="font-mono font-bold text-indigo-500">{champion}</div>
        </div>
        <div>
          <div className="text-xs text-zinc-500">出现过的最大间隔</div>
          <div className="font-mono">{maxGap}</div>
        </div>
      </div>
    </VizPanel>
  );
}

/* ================= 沙盒三：误差项 π(x) − Li(x) 的振荡 ================= */

function ErrorOscillation() {
  const [expo, setExpo] = useState(5);
  const [scaleMode, setScaleMode] = useState<"auto" | "envelope">("auto");
  const X = Math.round(Math.pow(10, expo));
  const reset = () => {
    setExpo(5);
    setScaleMode("auto");
  };

  const W = 540;
  const H = 250;
  const padL = 54;
  const padR = 14;
  const padY = 18;

  const { pts, minE, maxE } = useMemo(() => {
    const arr: { x: number; e: number }[] = [];
    let lo = 0;
    let hi = 0;
    for (let i = 0; i <= 600; i++) {
      const x = 10 + ((X - 10) * i) / 600;
      const e = piOf(x) - LiOf(x);
      arr.push({ x, e });
      if (e < lo) lo = e;
      if (e > hi) hi = e;
    }
    return { pts: arr, minE: lo, maxE: hi };
  }, [X]);

  const envelope = Math.sqrt(X) * Math.log(X);
  const span =
    scaleMode === "envelope"
      ? envelope * 1.1
      : Math.max(Math.abs(minE), Math.abs(maxE), 1) * 1.25;

  const sx = (x: number) => padL + (x / X) * (W - padL - padR);
  const sy = (e: number) => H / 2 - (e / span) * (H / 2 - padY);
  const line = pts.map((p) => `${sx(p.x).toFixed(1)},${sy(p.e).toFixed(1)}`).join(" ");

  const envPts = (sign: number) => {
    const out: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = 10 + ((X - 10) * i) / 120;
      out.push(`${sx(x).toFixed(1)},${sy(sign * Math.sqrt(x) * Math.log(x)).toFixed(1)}`);
    }
    return out.join(" ");
  };

  const endErr = piOf(X) - LiOf(X);

  return (
    <VizPanel
      title="误差项 π(x) − Li(x)：它上下抖，黎曼猜想说它抖不出 √x·ln x 的笼子"
      onReset={reset}
      controls={
        <>
          <Slider label="上限 x" value={expo} min={3} max={5} step={0.01} onChange={setExpo} format={compact} />
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-zinc-600 dark:text-zinc-400 w-24 shrink-0">纵轴刻度</span>
            {(
              [
                ["auto", "放大看振荡"],
                ["envelope", "按 √x·ln x 笼子缩放"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setScaleMode(k)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                  scaleMode === k
                    ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-medium"
                    : "border-zinc-300 dark:border-zinc-700 text-zinc-500 hover:border-indigo-400"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full select-none">
        <line x1={padL} y1={H / 2} x2={W - padR} y2={H / 2} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} />
        <text x={padL - 6} y={H / 2 + 3.5} fontSize="9" textAnchor="end" className="fill-zinc-500">
          0
        </text>
        <text x={padL - 6} y={sy(span * 0.85) + 3.5} fontSize="9" textAnchor="end" className="fill-zinc-500">
          +{fmt(span * 0.85, 0)}
        </text>
        <text x={padL - 6} y={sy(-span * 0.85) + 3.5} fontSize="9" textAnchor="end" className="fill-zinc-500">
          −{fmt(span * 0.85, 0)}
        </text>
        {/* √x·ln x 的笼子 */}
        <polyline points={envPts(1)} fill="none" stroke="#34d399" strokeWidth={1.5} strokeDasharray="5 4" opacity={0.85} />
        <polyline points={envPts(-1)} fill="none" stroke="#34d399" strokeWidth={1.5} strokeDasharray="5 4" opacity={0.85} />
        <polyline points={line} fill="none" stroke="#f472b6" strokeWidth={1.8} />
        <text x={padL + 6} y={16} fontSize="11" fill="#34d399">
          ± √x · ln x
        </text>
        <text x={padL + 6} y={H - 8} fontSize="11" fill="#f472b6">
          π(x) − Li(x)
        </text>
        <text x={W - padR} y={H - 8} fontSize="10" textAnchor="end" className="fill-zinc-500">
          x = {fmt(X)}
        </text>
      </svg>
      <div className="px-4 pb-3 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-sm">
        <div>
          <div className="text-xs text-zinc-500">x 处的误差 π(x) − Li(x)</div>
          <div className="font-mono font-bold text-pink-500">{fmt(endErr, 1)}</div>
        </div>
        <div>
          <div className="text-xs text-zinc-500">笼子高度 √x·ln x</div>
          <div className="font-mono" style={{ color: "#10b981" }}>
            {fmt(envelope, 0)}
          </div>
        </div>
        <div>
          <div className="text-xs text-zinc-500">误差占笼子的比例</div>
          <div className="font-mono">{((Math.abs(endErr) / envelope) * 100).toFixed(2)}%</div>
        </div>
      </div>
    </VizPanel>
  );
}

/* ================= 页面正文 ================= */

export default function PrimeRiemann() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          素数是乘法的原子：每个大于 1 的整数都能唯一地拆成素数的乘积。可这些原子出现在数轴上的位置，
          看起来毫无道理——2、3、5、7 挤在一起，接着 89 和 97 之间空了一大段，
          没有公式能让你「按顺序生成下一个素数」。两千多年来，人们试着找规律，找到的全是零碎的技巧。
        </p>
        <p>
          转折点是换一个问题：<b>别问「第 n 个素数是几」，改问「不超过 x 的素数有多少个」</b>。
          这个计数函数记作 <TeX math="\pi(x)" />。单看每一步它跳得毫无章法，
          可把整条曲线拉远了看，它惊人地光滑，而且贴着一条你在中学就见过的函数走。
          这条「个体随机、整体有序」的裂缝，撬开了整个解析数论；
          而那条最精确的规律到底有多精确，就是黎曼猜想——1859 年提出，至今没人证明。
        </p>
      </Section>

      <Section title="核心沙盒：数一数，规律就冒出来了">
        <p>
          蓝色阶梯是真实的 <TeX math="\pi(x)" />（每遇到一个素数就抬高一级，用埃拉托色尼筛法现场算出来）；
          黄色是 <TeX math="x/\ln x" />；绿色是对数积分{" "}
          <TeX math="\mathrm{Li}(x) = \int_2^x \frac{dt}{\ln t}" />。
        </p>
        <CountingSandbox />
        <p className="text-sm text-zinc-500">
          试试：先把 x 拖到 100 附近，阶梯清晰可见——台阶宽窄毫无规律，这就是「单个素数不可预测」。
          然后一路拖到 100k，阶梯糊成一条线，而它和绿色曲线几乎重合。
          注意右下角的相对误差：<TeX math="x/\ln x" /> 一直差着百分之几，
          <TeX math="\mathrm{Li}(x)" /> 却稳定在千分之几以内，两者不是一个量级的准。
        </p>
        <p>
          这就是<b>素数定理</b>（1896 年由 Hadamard 与 de la Vallée Poussin 各自独立证明，是定理不是猜想）：
        </p>
        <TeX block math="\lim_{x\to\infty} \frac{\pi(x)}{x/\ln x} = 1, \qquad \text{也写作}\quad \pi(x) \sim \frac{x}{\ln x}." />
        <p>
          翻译成人话：<b>在 x 附近，一个数是素数的「概率」大约是 <TeX math="1/\ln x" /></b>。
          十亿附近，每 21 个数里大约有 1 个素数。素数确实越来越稀，但稀得非常有规律。
        </p>
      </Section>

      <Section title="关键直觉：为什么是 1/ln x，为什么 Li 更准">
        <p>
          先说 <TeX math="1/\ln x" /> 从哪来。把「n 是素数」看成一串独立的筛选：n 不被 2 整除的比例是{" "}
          <TeX math="1-\tfrac12" />，不被 3 整除是 <TeX math="1-\tfrac13" />……
          筛到 <TeX math="\sqrt{n}" /> 为止。Mertens 定理告诉我们这些因子乘起来约等于{" "}
          <TeX math="\frac{2e^{-\gamma}}{\ln n}" />，量级正是 <TeX math="1/\ln n" />。
          （这个「独立」的假设并不严格成立，所以常数会差一点——严格证明要走 zeta 函数那条路。）
        </p>
        <p>
          再说 <TeX math="\mathrm{Li}" /> 为什么更准。既然 t 附近的素数密度是{" "}
          <TeX math="1/\ln t" />，那把密度从 2 积到 x，得到的就该是素数个数：这正是{" "}
          <TeX math="\mathrm{Li}(x)=\int_2^x \frac{dt}{\ln t}" />。
          而 <TeX math="x/\ln x" /> 相当于粗暴地假设「整段 <TeX math="[0,x]" /> 上密度都等于末端的{" "}
          <TeX math="1/\ln x" />」——前半段的密度明明更高，当然会低估。
          分部积分给出渐近展开：
        </p>
        <TeX block math="\mathrm{Li}(x) = \frac{x}{\ln x} + \frac{x}{\ln^2 x} + \frac{2x}{\ln^3 x} + \cdots" />
        <p>
          在 <TeX math="x = 10^5" /> 处对账：<TeX math="x/\ln x = 8686" />，加第二项得 9440，
          再加第三项得 9571，而真值 <TeX math="\pi(10^5)=9592" />。
          <TeX math="x/\ln x" /> 漏掉的那 900 多个素数，绝大部分就藏在第二项 <TeX math="x/\ln^2 x" /> 里。
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-zinc-300 dark:border-zinc-700 text-zinc-500">
                <th className="text-left py-2 pr-4 font-medium">x</th>
                <th className="text-right py-2 pr-4 font-medium">π(x)</th>
                <th className="text-right py-2 pr-4 font-medium">x / ln x（误差）</th>
                <th className="text-right py-2 font-medium">Li(x)（误差）</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 font-mono tabular-nums">
              <tr>
                <td className="py-2 pr-4">10³</td>
                <td className="py-2 pr-4 text-right">168</td>
                <td className="py-2 pr-4 text-right">145（−13.8%）</td>
                <td className="py-2 text-right">176.6（+5.1%）</td>
              </tr>
              <tr>
                <td className="py-2 pr-4">10⁵</td>
                <td className="py-2 pr-4 text-right">9 592</td>
                <td className="py-2 pr-4 text-right">8 686（−9.4%）</td>
                <td className="py-2 text-right">9 628.8（+0.38%）</td>
              </tr>
              <tr>
                <td className="py-2 pr-4">10⁷</td>
                <td className="py-2 pr-4 text-right">664 579</td>
                <td className="py-2 pr-4 text-right">620 421（−6.6%）</td>
                <td className="py-2 text-right">664 917.4（+0.051%）</td>
              </tr>
              <tr>
                <td className="py-2 pr-4">10⁸</td>
                <td className="py-2 pr-4 text-right">5 761 455</td>
                <td className="py-2 pr-4 text-right">5 428 681（−5.8%）</td>
                <td className="py-2 text-right">5 762 208.3（+0.013%）</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-zinc-500">
          注意两列误差的走向完全不同：<TeX math="x/\ln x" /> 的相对误差慢得像蜗牛地缩小（它大约按{" "}
          <TeX math="1/\ln x" /> 减小），而 <TeX math="\mathrm{Li}(x)" /> 的误差断崖式下降。
          「误差到底掉得多快」，正是黎曼猜想要回答的问题。
        </p>
      </Section>

      <Section title="动手操作：杂乱的那一面">
        <p>
          计数曲线那么服帖，容易让人忘了素数本身有多不听话。下面两个玩具从两个方向提醒你这件事。
        </p>
        <p>
          <b>其一，乌拉姆螺旋。</b>1963 年，物理学家 Ulam 在一场无聊的报告上随手把整数绕成螺旋，
          再把素数涂黑，结果跳出了一堆<b>斜线条纹</b>——素数并没有均匀地撒在格子里。
          斜线不是幻觉：螺旋上的每一条斜线对应一个二次多项式{" "}
          <TeX math="4n^2+bn+c" /> 之类的取值序列，有些多项式格外能生产素数。
          打开高亮，看欧拉 1772 年发现的 <TeX math="n^2+n+41" />：它对{" "}
          <TeX math="n=0,1,\dots,39" /> 连出 40 个素数（到 <TeX math="n=40" /> 时得{" "}
          <TeX math="41^2" />，破功了）。
        </p>
        <UlamSpiral />
        <p className="text-sm text-zinc-500">
          试试：拖动网格边长，斜线条纹在任何尺度上都在（不是小样本的巧合）。
          再打开 n²+n+41 高亮，粉色格子串成一条漂亮的射线；实心 = 该值确实是素数，空心框 = 是合数。
          为什么这类多项式特别高产？简单说是它的判别式让它<b>躲开了很多小素数的整除</b>——
          这背后是二次域的类数，Rabinowitz 定理把它和虚二次域 <TeX math="\mathbb{Q}(\sqrt{-163})" />{" "}
          的类数为 1 直接挂上钩。至于「有没有某个多项式能生产无穷多素数」，
          对一次多项式已由 Dirichlet 解决，对二次多项式（比如 <TeX math="n^2+1" /> 是不是有无穷多素数）
          <b>至今是猜想</b>。
        </p>
        <p>
          <b>其二，素数间隔。</b>把相邻素数一个个减一减，看这些差值的分布：
        </p>
        <GapHistogram />
        <p className="text-sm text-zinc-500">
          试试：把统计上限从 1k 拖到 100k。间隔的平均值必然随 x 增大而变大（素数变稀了），
          可柱子 2 从来没有消失过——到 10 万以内还有 1224 对孪生素数。
          留意「最常见的间隔」这个读数：小范围里是 2 或 4，很快就被 6 抢走冠军
          （据 Odlyzko 等人基于启发式与数值给出的预测，6 会一直当冠军到大约{" "}
          <TeX math="1.7\times 10^{35}" />），
          因为 6 的倍数附近同时避开了 2 和 3 的整除。
        </p>
        <p>
          <b>孪生素数猜想</b>：相差为 2 的素数对有无穷多个。这是<b>猜想，不是定理</b>，
          已经悬了一百多年。最接近的突破来自 2013 年张益唐：他证明了存在某个有限的{" "}
          <TeX math="N" />（他当时给出 <TeX math="N < 7\times 10^7" />），
          使得间隔小于 <TeX math="N" /> 的素数对有无穷多个。
          经 Maynard 和 Polymath 合作改进，这个界已降到 246——离 2 只差一步，
          但那一步是所有已知方法都跨不过去的。
        </p>
      </Section>

      <Section title="黎曼猜想说的到底是什么">
        <p>
          素数定理只说 <TeX math="\pi(x)" /> 和 <TeX math="\mathrm{Li}(x)" /> 的比值趋于 1，
          没说它们差多少。把差额单独画出来，就是下面这条粉线。
        </p>
        <ErrorOscillation />
        <p className="text-sm text-zinc-500">
          试试：默认「放大看振荡」，你会看到误差像股价一样上下起伏，还一路往负方向漂
          （在这个范围里 <TeX math="\pi(x)" /> 始终小于 <TeX math="\mathrm{Li}(x)" />）。
          再切到「按 √x·ln x 笼子缩放」——粉线立刻被压成中间细细的一条：
          在 10 万以内，误差只用掉了笼子高度的约百分之一。
        </p>
        <p>黎曼猜想有一个完全等价的初等说法（Koch 1901 年证明的等价性）：</p>
        <TeX block math="\big|\pi(x) - \mathrm{Li}(x)\big| \;\le\; C\sqrt{x}\,\ln x \quad \text{对某个常数 } C \text{ 与一切 } x \ge 2." />
        <p>
          一句话：<b>素数分布得尽可能均匀，误差只有「随机涨落」那么大，不存在反常的聚集或空洞</b>。
          <TeX math="\sqrt{x}" /> 正是 x 次独立抛硬币累计偏差的量级——猜想在说，
          素数在「平方根级别的随机性」之外没有别的阴谋。
        </p>
        <p>三件必须分清的事实：</p>
        <ul className="list-disc pl-6 space-y-1.5 text-sm">
          <li>
            <b>已证明的：</b>误差<b>确实会变号</b>。Littlewood 在 1914 年证明{" "}
            <TeX math="\pi(x) - \mathrm{Li}(x)" /> 有无穷多次正负交替——尽管人类算过的所有 x
            里它都是负的。这是「大量数据也可能骗人」的头号案例。
          </li>
          <li>
            <b>已证明的：</b>误差被 <TeX math="x" /> 除以任意次对数幂压住（这就是素数定理的定量版），
            但这比 <TeX math="\sqrt{x}\ln x" /> 弱得离谱。
          </li>
          <li>
            <b>没证明的：</b><TeX math="\sqrt{x}\,\ln x" /> 这个笼子本身。它就是黎曼猜想，
            2000 年被克雷研究所列为七个千禧年难题之一，悬赏一百万美元，至今空悬。
          </li>
        </ul>
        <p>
          为什么这么多人在乎？因为它是一堵承重墙。数千篇论文的定理写着「假设黎曼猜想成立，则……」，
          一旦证明，它们同时转正；一旦证伪，它们同时塌方。具体一点：
          素性测试与素数生成算法的<b>确定性</b>版本（如 Miller–Rabin）依赖广义黎曼猜想来给出复杂度保证，
          这直接关系到密码学工程；zeta 零点的间距统计与随机矩阵理论（GUE）的特征值统计惊人吻合，
          Montgomery–Dyson 的对关联猜想把数论和量子混沌接在了一起；
          Hilbert–Pólya 的设想更大胆——也许存在某个量子系统，它的能级恰好就是那些零点。
          这些都还是猜想，但它们指向同一个方向：素数的分布，可能是某个我们还没看见的物理系统的谱。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="素数会不会「用完」？我能造出连续 100 个都不是素数的一段整数吗？"
          hint="想想 101! + 2 能被 2 整除，101! + 3 能被 3 整除……"
        >
          <p>
            两件事都成立，而且互不矛盾。任意长的「素数荒漠」确实存在，构造极其简单：取{" "}
            <TeX math="N = 101!" />，那么
          </p>
          <TeX block math="N+2,\; N+3,\; \dots,\; N+101" />
          <p>
            这 100 个连续整数中，<TeX math="N+k" /> 一定被 <TeX math="k" /> 整除（因为{" "}
            <TeX math="k \mid N" /> 且 <TeX math="k \mid k" />），且商大于 1，所以全是合数。
            把 101 换成任意大的数，就能造出任意长的荒漠。
          </p>
          <p>
            但荒漠再长也只是有限长，而素数有<b>无穷多个</b>（欧几里得，见下一节）。
            这两句话的关系，就像「沙漠可以很大」和「地球上有无穷多口井」——
            前者说局部可以很空，后者说全局永不枯竭。素数定理进一步给出定量的调和：
            密度 <TeX math="1/\ln x" /> 趋于 0，但趋于 0 得极慢，慢到{" "}
            <TeX math="\sum_p 1/p" /> 依然发散。
          </p>
        </Reveal>
        <Reveal
          question="沙盒里误差 π(x) − Li(x) 一直是负的。这算不算「Li(x) 总是高估」的证据？如果我算到 10 的 20 次方还是负的呢？"
          hint="回忆 Littlewood 1914 年的结果，以及 Skewes 数这个名字。"
        >
          <p>
            不算证据，而且这正是数论里最著名的「数值直觉翻车」案例。
            Littlewood 在 1914 年<b>证明</b>了 <TeX math="\pi(x)-\mathrm{Li}(x)" /> 变号无穷多次——
            也就是说 <TeX math="\pi(x) > \mathrm{Li}(x)" /> 一定会发生，而且发生无穷多次。
            但他的证明是纯存在性的，没给出任何一个具体的 x。
          </p>
          <p>
            后来 Skewes 给出了第一个上界，那个数大得离谱（早期版本形如{" "}
            <TeX math="10^{10^{10^{34}}}" />）；经过几十年改进，如今知道第一次变号发生在{" "}
            <TeX math="10^{316}" /> 附近之前的某处，而人类实际验证过的范围远远够不着那里。
            所以「算到 10 的 20 次方都是负的」不但不是证据，反而是提醒：
            <b>在数论里，10²⁰ 是个小数字</b>。这也解释了为什么「已经验证了前十万亿个 zeta 零点」
            对黎曼猜想来说仍然什么都不是。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「素数越往后越稀疏，所以总有一天会用完」">
          稀疏和有限是两回事。素数密度确实趋于 0（<TeX math="\pi(x)/x \approx 1/\ln x \to 0" />），
          但欧几里得早在两千多年前就证明了素数有无穷多个。
          具体感受一下「稀疏但用不完」：在 <TeX math="10^{12}" /> 附近，
          每 1000 个连续整数里平均仍有 <TeX math="1000/\ln(10^{12}) \approx 36" /> 个素数；
          到 <TeX math="10^{100}" /> 附近，每 1000 个里还有大约 4 个。密度掉得极慢，
          慢到 <TeX math="\sum_p \frac1p = \frac12+\frac13+\frac15+\frac17+\cdots" /> 仍然发散
          （欧拉证明，而 <TeX math="\sum 1/n^2" /> 是收敛的——所以素数比平方数「密」得多）。
          目前已知的最大素数是梅森素数 <TeX math="2^{136279841}-1" />（2024 年 GIMPS 项目发现，
          超过 4100 万位），但这只是「我们算到哪儿了」，不是「素数到哪儿为止」。
        </Misconception>
        <Misconception wrong="「黎曼猜想早就被证明了 / 它只是个还没补全的技术细节」">
          它至今<b>没有被证明</b>，也没有被证伪。它是克雷研究所 2000 年设立的七个千禧年难题之一
          （七题中目前只有庞加莱猜想被解决），一百万美元奖金还在那里挂着。
          常见的混淆有三种，都要分清：<br />
          （1）<b>素数定理</b> <TeX math="\pi(x)\sim x/\ln x" /> 是 1896 年就证明了的定理，
          它相当于「zeta 在直线 <TeX math="\mathrm{Re}\,s=1" /> 上没有零点」——比黎曼猜想弱得多。<br />
          （2）<b>数值验证</b>：前 10<sup>13</sup> 个非平凡零点都被算出来落在临界线上，
          但无穷多个零点里查了有限个，一个反例都可能藏在天文数字之外（见上面 Littlewood 的教训）。<br />
          （3）<b>部分结果</b>：已证明临界带内有无穷多个零点落在临界线上（Hardy 1914），
          且落在线上的比例至少是 40% 左右（Conrey 等）。这些都很强，但离「全部」还有本质差距。<br />
          每隔几年就会有人宣布证明，至今没有一份经受住同行审查。
          在写任何以它为前提的东西时，规范的写法是明确标注「假设 RH」。
        </Misconception>
      </Section>

      <Section title="深入一层">
        <p>
          两个话题：一个是两千年前就完成的、干净得像谜语的证明；
          一个是把素数问题整体搬进分析学的那座桥。每个话题先给直觉，再给骨架。
        </p>

        <p className="font-medium">话题一：欧几里得——素数有无穷多个</p>
        <Reveal
          question="话题一 · 直觉：如果素数只有有限个 p₁, …, pₙ，把它们全乘起来再加 1，为什么就出事了？"
          hint="P = p₁p₂…pₙ + 1 除以名单上任何一个 pᵢ，余数是几？"
        >
          <p>
            关键就在那个「+1」。<TeX math="P = p_1p_2\cdots p_n + 1" /> 里，
            乘积部分被名单上每个 <TeX math="p_i" /> 整除得干干净净，所以 P 除以任何一个{" "}
            <TeX math="p_i" /> 都<b>余 1</b>，一个都除不尽。
          </p>
          <p>
            可另一方面，任何大于 1 的整数都必须有素因子（算术基本定理）。
            于是 P 的素因子既存在，又不在名单上——名单不可能是完整的。
            这个论证的漂亮之处在于它是「可执行」的：给我任何一份有限的素数名单，
            我都能当场造出一个新素数来打脸。
          </p>
        </Reveal>
        <Reveal
          question="话题一 · 严格陈述与骨架：完整写出证明，并回答——它能告诉我们素数有多密吗？"
          hint="留意一个常见的口误：P 本身不一定是素数。再想想这个证明给出的 pₙ 上界有多糟糕。"
        >
          <p>
            <b>定理（欧几里得，约公元前 300 年）</b>：素数有无穷多个。
          </p>
          <p>
            <b>证明。</b>反设素数只有有限个，全部列出为{" "}
            <TeX math="p_1, p_2, \dots, p_n" />。令
          </p>
          <TeX block math="P = p_1 p_2 \cdots p_n + 1." />
          <p>
            显然 <TeX math="P > 1" />，故由算术基本定理，P 有一个素因子 q。
            若 <TeX math="q = p_i" /> 对某个 i 成立，则 q 同时整除 <TeX math="P" /> 和{" "}
            <TeX math="p_1\cdots p_n" />，于是 q 整除二者之差{" "}
            <TeX math="P - p_1\cdots p_n = 1" />，与 <TeX math="q \ge 2" /> 矛盾。
            所以 q 不在名单里，与「名单包含全部素数」矛盾。<TeX math="\blacksquare" />
          </p>
          <p>
            <b>一个常见口误要纠正</b>：这个证明<b>没有</b>断言 P 是素数。
            反例现成：<TeX math="2\cdot3\cdot5\cdot7\cdot11\cdot13+1 = 30031 = 59 \times 509" />，
            是合数——但它的素因子 59 和 509 确实都不在名单里，结论照样成立。
          </p>
          <p>
            <b>为什么它说不出「有多密」。</b>把证明改造成构造：从{" "}
            <TeX math="p_1=2" /> 出发，反复取「乘积加一」的最小素因子，得到{" "}
            <TeX math="p_{n+1} \le p_1\cdots p_n + 1" />。由归纳可得
          </p>
          <TeX block math="p_n \le 2^{2^{\,n-1}} \quad\Longrightarrow\quad \pi(x) \;\ge\; \log_2 \log_2 x." />
          <p>
            拿 <TeX math="x = 10^{5}" /> 试试：这个下界只给出约 4 个素数，而真值是 9592。
            <TeX math="\log\log x" /> 和 <TeX math="x/\ln x" /> 是天上地下的差距。
            原因很本质：欧几里得的论证是<b>纯代数的、逐个的</b>——它只保证「还有下一个」，
            对「下一个在哪儿」毫无控制。要谈密度，必须换一套能整体估量的工具，
            也就是把离散的素数塞进连续的分析里。那正是话题二。
          </p>
        </Reveal>

        <p className="font-medium mt-6">话题二：欧拉乘积——从算术到分析的那座桥</p>
        <Reveal
          question="话题二 · 直觉：为什么 Σ 1/nˢ 会等于一个只跟素数有关的乘积 Π (1 − p^(−s))^(−1)？"
          hint="每个因子 (1 − p^(−s))^(−1) 展开成几何级数是 1 + p^(−s) + p^(−2s) + …。把这些括号乘开，会得到什么？"
        >
          <p>
            把每个因子按几何级数展开（<TeX math="\mathrm{Re}\,s > 1" /> 时{" "}
            <TeX math="|p^{-s}| < 1" />，展开合法）：
          </p>
          <TeX block math="\frac{1}{1-p^{-s}} = 1 + \frac{1}{p^{s}} + \frac{1}{p^{2s}} + \frac{1}{p^{3s}} + \cdots" />
          <p>
            现在想象把所有素数的这些括号乘在一起。乘开的时候，你要从每个括号里挑一项：
            从 2 的括号里挑 <TeX math="2^{-a_2 s}" />，从 3 的括号里挑{" "}
            <TeX math="3^{-a_3 s}" />，…，只有有限个指数非零。
            挑法乘起来得到 <TeX math="(2^{a_2}3^{a_3}5^{a_5}\cdots)^{-s} = n^{-s}" />。
          </p>
          <p>
            <b>算术基本定理正好说：每个 n 有且只有一种挑法</b>。
            所以乘开之后，每个 <TeX math="1/n^s" /> 不多不少恰好出现一次，加起来就是{" "}
            <TeX math="\sum_n 1/n^s" />。一句话：<b>这个恒等式就是唯一分解定理的「生成函数版本」</b>。
            左边是关于所有整数的连续可导的解析对象，右边是关于素数的乘积——
            于是研究 zeta 函数的解析性质，就等于间接研究素数。
          </p>
        </Reveal>
        <Reveal
          question="话题二 · 严格陈述与骨架：怎么把「乘开」说清楚？黎曼是怎么从 ζ 走到素数计数的？黎曼猜想的准确表述是什么？"
          hint="先对 p ≤ N 的有限乘积做，再让 N 趋于无穷；估计漏掉的尾项。"
        >
          <p>
            <b>定理（欧拉乘积，1737）</b>：对 <TeX math="\mathrm{Re}\,s > 1" />，
          </p>
          <TeX block math="\zeta(s) = \sum_{n=1}^{\infty} \frac{1}{n^{s}} = \prod_{p\ \text{素数}} \left(1 - \frac{1}{p^{s}}\right)^{-1}." />
          <p>
            <b>证明骨架。</b>取实部 <TeX math="\sigma = \mathrm{Re}\,s > 1" />，此时{" "}
            <TeX math="\sum 1/n^{\sigma}" /> 绝对收敛，允许任意重排。
            对有限乘积（只取 <TeX math="p \le N" />）逐项展开：
          </p>
          <TeX block math="\prod_{p\le N}\left(1-p^{-s}\right)^{-1} = \prod_{p \le N}\left(\sum_{a=0}^{\infty} p^{-as}\right) = \sum_{n \in A_N} \frac{1}{n^{s}}," />
          <p>
            其中 <TeX math="A_N" /> 是「全部素因子都不超过 N」的整数集合——
            等号成立正是因为算术基本定理保证了「每个这样的 n 恰好被数一次」（存在性给出 ⊇，唯一性给出无重复）。
            于是差额满足
          </p>
          <TeX block math="\left|\zeta(s) - \prod_{p\le N}(1-p^{-s})^{-1}\right| \le \sum_{n > N} \frac{1}{n^{\sigma}} \xrightarrow[N\to\infty]{} 0," />
          <p>
            因为不在 <TeX math="A_N" /> 里的 n 必含一个大于 N 的素因子，从而 <TeX math="n > N" />。
            令 <TeX math="N\to\infty" /> 即得。<TeX math="\blacksquare" />
          </p>
          <p>
            <b>顺手的收获。</b>令 <TeX math="s \to 1^{+}" />：左边{" "}
            <TeX math="\zeta(s)\to\infty" />（调和级数发散），所以右边的乘积也必须发散——
            如果素数只有有限个，右边是个有限的数，不可能发散。这是欧拉版的「素数无穷多」证明，
            而且它比欧几里得多说了一句：取对数可得 <TeX math="\sum_p 1/p" /> <b>发散</b>，
            这已经是一句关于密度的话了（对比：<TeX math="\sum 1/n^2" /> 收敛）。
          </p>
          <p>
            <b>黎曼那一步（1859，八页纸）。</b>他把 <TeX math="\zeta(s)" /> 解析延拓到整个复平面
            （只在 <TeX math="s=1" /> 有一个简单极点），发现函数方程把{" "}
            <TeX math="s" /> 与 <TeX math="1-s" /> 联系起来，并给出<b>显式公式</b>，
            形如
          </p>
          <TeX block math="\psi(x) = x - \sum_{\rho} \frac{x^{\rho}}{\rho} - \ln(2\pi) - \tfrac12\ln\!\left(1-x^{-2}\right)," />
          <p>
            其中 <TeX math="\psi" /> 是与 <TeX math="\pi(x)" /> 等价的计数函数，
            求和跑遍 <TeX math="\zeta" /> 的<b>非平凡零点</b> <TeX math="\rho" />。
            这个公式的意思惊人地具体：<b>每个零点都是素数分布里的一个「谐波」</b>，
            主项 x 给出素数定理，而误差项的大小由零点的实部决定——
            一个实部为 <TeX math="\theta" /> 的零点，贡献量级为 <TeX math="x^{\theta}" /> 的振荡。
          </p>
          <p>
            <b>黎曼猜想（至今未被证明）</b>：<TeX math="\zeta(s)" /> 的全部非平凡零点
            （即位于临界带 <TeX math="0 < \mathrm{Re}\,s < 1" /> 内的零点）都满足
          </p>
          <TeX block math="\mathrm{Re}\,\rho = \tfrac12." />
          <p>
            （另有一列<b>平凡零点</b> <TeX math="s = -2,-4,-6,\dots" />，由函数方程直接看出，不在讨论之列。）
            把 <TeX math="\theta = 1/2" /> 代进显式公式，误差项就是{" "}
            <TeX math="O(\sqrt{x}\,\ln^2 x)" /> 的量级，转译到 <TeX math="\pi" /> 上正是前面那个{" "}
            <TeX math="|\pi(x)-\mathrm{Li}(x)| \le C\sqrt{x}\ln x" />。
            反过来这个误差界也蕴含 RH——两者<b>等价</b>。
            所以「误差项那个笼子」和「零点排在一条直线上」，说的是同一件事的两面。
          </p>
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              素数定理写作 <TeX math="\pi(x) \sim x/\ln x" />。它准确的含义是：
            </>
          }
          options={[
            {
              text: (
                <>
                  差值趋于 0：<TeX math="\pi(x) - x/\ln x \to 0" />
                </>
              ),
              correct: false,
              explain:
                "恰恰相反，差值是发散的。看沙盒的读数：x = 10⁵ 时差值已经有 900 多，x = 10⁸ 时差到 33 万。~ 说的从来不是差值小，而是比值趋于 1。",
            },
            {
              text: (
                <>
                  比值趋于 1：<TeX math="\pi(x)\big/(x/\ln x) \to 1" />
                </>
              ),
              correct: true,
              explain:
                "对。渐近等价管的是相对误差趋于 0，绝对误差可以要多大有多大。也正因为 ~ 这么宽松，素数定理并不能推出黎曼猜想——后者管的是绝对误差被 √x·ln x 卡死。",
            },
            {
              text: "对足够大的 x，两者精确相等",
              correct: false,
              explain:
                "π(x) 是整数值的阶梯函数，x/ln x 是无理数值的光滑函数，除了偶然相交，不可能持续相等。沙盒里把 x 拖大，两条线的竖直差距一直在扩大。",
            },
          ]}
        />
        <Quiz
          question={<>关于黎曼猜想，下面哪句话是准确的？</>}
          options={[
            {
              text: (
                <>
                  它断言 <TeX math="\zeta(s)" /> 没有任何零点
                </>
              ),
              correct: false,
              explain:
                "ζ 有很多零点。首先有一列平凡零点 s = −2, −4, −6, …；临界带内也已被证明有无穷多个非平凡零点（Hardy 1914），头几个是 1/2 ± 14.13i 等等。猜想说的是它们的位置，不是它们不存在。",
            },
            {
              text: (
                <>
                  它断言全部非平凡零点的实部都是 <TeX math="1/2" />，目前仍未被证明
                </>
              ),
              correct: true,
              explain:
                "这就是准确表述。等价地：|π(x) − Li(x)| ≤ C√x·ln x。它是七个千禧年难题之一，2000 年设立，至今空悬——写论文时若要用它，必须显式写明「假设 RH」。",
            },
            {
              text: "计算机已验证前 10¹³ 个零点都在临界线上，所以它已经是定理了",
              correct: false,
              explain:
                "验证是真的，结论是假的。有限次验证证不了无穷多个零点。Littlewood 的教训就在眼前：π(x) − Li(x) 在人类算过的全部范围里都是负的，却已被证明会变号无穷多次，第一次变号可能要等到 10³¹⁶ 附近。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          往回看，这一页用到的全部前置只有两样：对数（<TeX math="1/\ln x" /> 这个密度）和同余
          （筛法与「除以 p 余几」）。往前看，路分成三岔。
          <b>密码学</b>那一岔最实用：RSA 的安全性建立在「大素数好找、乘积难分解」上，
          而「好找」靠的正是素数定理——1024 位的随机数里约每 710 个有一个素数，所以随机试几百次就能撞上。
          <b>解析数论</b>那一岔最深：把 zeta 换成 Dirichlet L 函数，同样的故事讲的是等差数列里的素数
          （Dirichlet 定理、切比雪夫偏差）；广义黎曼猜想管的就是这一大家子。
          <b>随机矩阵与量子混沌</b>那一岔最出人意料：零点的间距统计和大随机厄米矩阵的特征值间距吻合到小数点后好几位，
          仿佛素数背后真的坐着一个我们尚未认出的物理系统。
          三条路都还没走到头，而它们的交叉口上立着同一块牌子：证明黎曼猜想。
        </p>
      </Section>
    </>
  );
}
