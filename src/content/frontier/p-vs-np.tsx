import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

// ══════════════════════════════════════════════════════════
// 沙盒一：旅行商问题的暴力枚举 —— 指数爆炸的实感
// ══════════════════════════════════════════════════════════

interface Pt {
  x: number;
  y: number;
}

/** 9 个城市的初始位置；取前 n 个时也保持分散，画面不会挤成一团 */
const CITY_POOL: Pt[] = [
  { x: 60, y: 70 },
  { x: 380, y: 80 },
  { x: 330, y: 250 },
  { x: 90, y: 240 },
  { x: 220, y: 150 },
  { x: 200, y: 45 },
  { x: 415, y: 170 },
  { x: 140, y: 185 },
  { x: 285, y: 268 },
];
const LABELS = "ABCDEFGHI";
const VB_W = 440;
const VB_H = 300;

function factorial(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}
/** n 个城市的不同回路数：固定起点、去掉正反两个方向 */
const tourCount = (n: number): number => factorial(n - 1) / 2;

function tourLength(order: number[], pts: Pt[]): number {
  let s = 0;
  for (let i = 0; i < order.length; i++) {
    const a = pts[order[i]];
    const b = pts[order[(i + 1) % order.length]];
    s += Math.hypot(a.x - b.x, a.y - b.y);
  }
  return s;
}

/** 字典序下一个排列；已是最后一个则返回 false */
function nextPermutation(a: number[]): boolean {
  let i = a.length - 2;
  while (i >= 0 && a[i] >= a[i + 1]) i--;
  if (i < 0) return false;
  let j = a.length - 1;
  while (a[j] <= a[i]) j--;
  const t = a[i];
  a[i] = a[j];
  a[j] = t;
  for (let l = i + 1, r = a.length - 1; l < r; l++, r--) {
    const u = a[l];
    a[l] = a[r];
    a[r] = u;
  }
  return true;
}

const pathD = (order: number[], pts: Pt[]): string =>
  order.map((k, i) => `${i === 0 ? "M" : "L"}${pts[k].x},${pts[k].y}`).join(" ") + " Z";

function TSPSandbox() {
  const [n, setN] = useState(6);
  const [pts, setPts] = useState<Pt[]>(CITY_POOL);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [checked, setChecked] = useState(0);
  const [bestOrder, setBestOrder] = useState<number[] | null>(null);
  const [bestLen, setBestLen] = useState(Infinity);
  const [curOrder, setCurOrder] = useState<number[] | null>(null);

  const permRef = useRef<number[]>([]);
  const doneRef = useRef(false);
  const statRef = useRef({ checked: 0, bestLen: Infinity, bestOrder: [] as number[] });
  const rafRef = useRef<number | null>(null);
  const dragRef = useRef<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const total = tourCount(n);

  const stop = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setRunning(false);
  };

  const clearSearch = () => {
    stop();
    permRef.current = Array.from({ length: n - 1 }, (_, i) => i + 1);
    doneRef.current = false;
    statRef.current = { checked: 0, bestLen: Infinity, bestOrder: [] };
    setChecked(0);
    setBestOrder(null);
    setBestLen(Infinity);
    setCurOrder(null);
    setFinished(false);
  };

  // 城市数变了就重来
  useEffect(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    permRef.current = Array.from({ length: n - 1 }, (_, i) => i + 1);
    doneRef.current = false;
    statRef.current = { checked: 0, bestLen: Infinity, bestOrder: [] };
    setRunning(false);
    setChecked(0);
    setBestOrder(null);
    setBestLen(Infinity);
    setCurOrder(null);
    setFinished(false);
  }, [n]);

  // 卸载时一定要收掉动画帧
  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    []
  );

  const CHUNK = 100; // 每帧检查的路径条数，固定不变，好让「变慢」被眼睛看见
  const run = () => {
    if (doneRef.current) return;
    const st = statRef.current;
    const perm = permRef.current;
    const active = pts.slice(0, n);
    let processed = 0;
    let last: number[] | null = null;
    while (processed < CHUNK && !doneRef.current) {
      if (perm[0] < perm[perm.length - 1]) {
        const order = [0, ...perm];
        const len = tourLength(order, active);
        if (len < st.bestLen) {
          st.bestLen = len;
          st.bestOrder = order;
        }
        st.checked++;
        processed++;
        last = order;
      }
      if (!nextPermutation(perm)) doneRef.current = true;
    }
    setChecked(st.checked);
    setBestLen(st.bestLen);
    setBestOrder(st.bestOrder.length ? st.bestOrder : null);
    if (last) setCurOrder(last);
    if (doneRef.current) {
      rafRef.current = null;
      setRunning(false);
      setFinished(true);
    } else {
      rafRef.current = requestAnimationFrame(run);
    }
  };

  const start = () => {
    if (running || doneRef.current) return;
    setRunning(true);
    rafRef.current = requestAnimationFrame(run);
  };

  const toSvg = (e: { clientX: number; clientY: number }): Pt | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    return {
      x: Math.min(VB_W - 18, Math.max(18, ((e.clientX - r.left) / r.width) * VB_W)),
      y: Math.min(VB_H - 18, Math.max(18, ((e.clientY - r.top) / r.height) * VB_H)),
    };
  };

  const progress = total > 0 ? Math.min(1, checked / total) : 0;

  return (
    <VizPanel
      title="旅行商问题：拖动城市，然后让机器把所有回路一条条试过来"
      onReset={() => {
        setPts(CITY_POOL);
        setN(6);
        clearSearch();
      }}
      controls={
        <>
          <Slider label="城市数 n" value={n} min={4} max={9} onChange={setN} />
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={running ? stop : start}
              disabled={finished}
              className="px-3 py-1 rounded-lg border border-indigo-400/60 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs hover:bg-indigo-500/20 transition-colors disabled:opacity-40"
            >
              {running ? "■ 暂停" : "▶ 暴力搜索"}
            </button>
            <button
              onClick={clearSearch}
              className="px-3 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              清空进度
            </button>
            <button
              onClick={() => {
                setPts(
                  CITY_POOL.map(() => ({
                    x: 40 + Math.random() * (VB_W - 80),
                    y: 35 + Math.random() * (VB_H - 70),
                  }))
                );
                clearSearch();
              }}
              className="px-3 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              随机重排城市
            </button>
            <span className="text-xs text-zinc-500">也可以直接拖动图里的圆点</span>
          </div>
          <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-indigo-500 transition-[width] duration-100"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <p className="text-sm">
            已检查{" "}
            <span className="font-mono text-indigo-600 dark:text-indigo-400">
              {checked.toLocaleString("en-US")}
            </span>{" "}
            条 / 总共{" "}
            <span className="font-mono">{total.toLocaleString("en-US")}</span> 条
            <span className="text-zinc-500">
              　（<TeX math="(n-1)!/2" />，固定起点、正反算同一条）
            </span>
            {bestLen < Infinity && (
              <>
                　当前最短：
                <span className="font-mono text-amber-600 dark:text-amber-400">
                  {bestLen.toFixed(1)}
                </span>
              </>
            )}
          </p>
          <p className="text-sm">
            {finished ? (
              <span className="text-emerald-600 dark:text-emerald-400">
                ✓ 全部枚举完毕，黄色这条一定是最短的——代价是把 {total.toLocaleString("en-US")}{" "}
                条路都算了一遍。把 n 调到 9 再点一次，感受一下多出来的等待。
              </span>
            ) : (
              <span className="text-zinc-500">
                灰线是正在试的路径，黄线是目前为止最短的。注意：只有全部试完，才敢说黄线是最优解。
              </span>
            )}
          </p>
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        className="w-full touch-none select-none"
        onPointerMove={(e) => {
          const i = dragRef.current;
          if (i === null) return;
          const p = toSvg(e);
          if (!p) return;
          setPts((old) => old.map((q, k) => (k === i ? p : q)));
        }}
        onPointerUp={() => {
          if (dragRef.current !== null) {
            dragRef.current = null;
            clearSearch();
          }
        }}
      >
        {curOrder && (
          <path
            d={pathD(curOrder, pts)}
            fill="none"
            stroke="#818cf8"
            strokeWidth={1.2}
            strokeOpacity={0.55}
          />
        )}
        {bestOrder && (
          <path d={pathD(bestOrder, pts)} fill="none" stroke="#facc15" strokeWidth={3} />
        )}
        {pts.slice(0, n).map((p, i) => (
          <g
            key={i}
            style={{ cursor: "grab" }}
            onPointerDown={(e) => {
              dragRef.current = i;
              svgRef.current?.setPointerCapture(e.pointerId);
            }}
          >
            <circle
              cx={p.x}
              cy={p.y}
              r={13}
              strokeWidth={1.6}
              className="fill-white dark:fill-zinc-800 stroke-zinc-400 dark:stroke-zinc-500"
            />
            <text
              x={p.x}
              y={p.y + 5}
              textAnchor="middle"
              fontSize={13}
              fontFamily="monospace"
              className="fill-zinc-700 dark:fill-zinc-200"
            >
              {LABELS[i]}
            </text>
          </g>
        ))}
      </svg>
    </VizPanel>
  );
}

// ══════════════════════════════════════════════════════════
// 对照：多项式代价曲线 vs 枚举代价曲线
// ══════════════════════════════════════════════════════════

function GrowthChart() {
  const [maxN, setMaxN] = useState(9);
  const X0 = 46;
  const X1 = 420;
  const Y0 = 218;
  const Y1 = 28;
  const yMax = maxN * maxN; // 纵轴刻度就按 n² 的最大值定，好让多项式曲线撑满画面
  const xs = useCallback(
    (n: number) => X0 + ((n - 2) / (maxN - 2)) * (X1 - X0),
    [maxN]
  );
  const ys = useCallback(
    (v: number) => Y0 - (v / yMax) * (Y0 - Y1),
    [yMax]
  );

  const polyLine = useMemo(() => {
    const p: string[] = [];
    for (let n = 2; n <= maxN; n++) p.push(`${n === 2 ? "M" : "L"}${xs(n)},${ys(n * n)}`);
    return p.join(" ");
  }, [maxN, xs, ys]);

  const expLine = useMemo(() => {
    const p: string[] = [];
    for (let n = 3; n <= maxN; n++) p.push(`${n === 3 ? "M" : "L"}${xs(n)},${ys(tourCount(n))}`);
    return p.join(" ");
  }, [maxN, xs, ys]);

  // 枚举曲线冲出画面的那一刻
  let outAt = maxN;
  for (let n = 3; n <= maxN; n++) {
    if (tourCount(n) > yMax) {
      outAt = n;
      break;
    }
  }

  return (
    <VizPanel
      title="同一张图上：n² 和 (n−1)!/2"
      onReset={() => setMaxN(9)}
      controls={
        <>
          <Slider label="横轴最大 n" value={maxN} min={6} max={13} onChange={setMaxN} />
          <p className="text-sm">
            纵轴刻度是 <TeX math="n^2" /> 在 <TeX math={`n=${maxN}`} /> 处的值 ={" "}
            <span className="font-mono">{(maxN * maxN).toLocaleString("en-US")}</span>；
            同一位置枚举要检查{" "}
            <span className="font-mono text-rose-600 dark:text-rose-400">
              {tourCount(maxN).toLocaleString("en-US")}
            </span>{" "}
            条。
            <span className="text-zinc-500">
              　不管你把刻度放大到多少，红线都会在几步之内冲出画面顶端——这不是画得夸张，是它本来的样子。
            </span>
          </p>
        </>
      }
    >
      <svg viewBox="0 0 440 250" className="w-full">
        <defs>
          <clipPath id="pnp-growth-clip">
            <rect x={X0 - 2} y={Y1 - 8} width={X1 - X0 + 12} height={Y0 - Y1 + 10} />
          </clipPath>
        </defs>
        <line x1={X0} y1={Y0} x2={X1 + 10} y2={Y0} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.4} />
        <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 8} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.4} />
        <g clipPath="url(#pnp-growth-clip)">
          <path d={polyLine} fill="none" stroke="#34d399" strokeWidth={2.6} />
          <path d={expLine} fill="none" stroke="#fb7185" strokeWidth={2.6} />
        </g>
        {[2, ...Array.from({ length: maxN - 2 }, (_, i) => i + 3)].map((n) => (
          <text key={n} x={xs(n)} y={Y0 + 16} textAnchor="middle" fontSize={10} className="fill-zinc-500">
            {n}
          </text>
        ))}
        <text x={(X0 + X1) / 2} y={Y0 + 34} textAnchor="middle" fontSize={11} className="fill-zinc-500">
          规模 n（城市数）
        </text>
        <text x={X0 + 6} y={Y1 - 12} fontSize={11} className="fill-zinc-500">
          代价（要做多少次基本运算）
        </text>
        <text x={xs(maxN) - 4} y={ys(maxN * maxN) - 8} textAnchor="end" fontSize={11} fill="#34d399">
          n²（排序、最短路：多项式）
        </text>
        <text x={X0 + 8} y={Y1 + 12} fontSize={11} fill="#fb7185">
          ↑ (n−1)!/2 在 n={outAt} 处就冲出画面顶端
        </text>
      </svg>
    </VizPanel>
  );
}

/** 增长对照表（静态） */
function GrowthTable() {
  const rows: [string, string, string][] = [
    ["5", "12", "25"],
    ["8", "2,520", "64"],
    ["10", "181,440", "100"],
    ["12", "19,958,400", "144"],
    ["15", "约 4.4 × 10^10", "225"],
    ["20", "约 6.1 × 10^16", "400"],
    ["30", "约 4.4 × 10^30", "900"],
    ["60", "约 7 × 10^79", "3,600"],
  ];
  return (
    <div className="my-4 overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="text-zinc-500">
            <th className="text-left py-1.5 px-2 border-b border-zinc-200 dark:border-zinc-800">城市数 n</th>
            <th className="text-left py-1.5 px-2 border-b border-zinc-200 dark:border-zinc-800">
              要检查的回路数 (n−1)!/2
            </th>
            <th className="text-left py-1.5 px-2 border-b border-zinc-200 dark:border-zinc-800">
              对比：n² 次
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              <td className="py-1.5 px-2 border-b border-zinc-100 dark:border-zinc-900 font-mono">{r[0]}</td>
              <td className="py-1.5 px-2 border-b border-zinc-100 dark:border-zinc-900 font-mono text-rose-600 dark:text-rose-400">
                {r[1]}
              </td>
              <td className="py-1.5 px-2 border-b border-zinc-100 dark:border-zinc-900 font-mono text-emerald-600 dark:text-emerald-400">
                {r[2]}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-zinc-500 mt-2">
        参照：可观测宇宙的原子总数大约是 10 的 80 次方。n=60 的回路数已经和它同一个量级——
        哪怕每个原子都是一台每秒算一万亿条的计算机，也数不完。
      </p>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// 沙盒二：4×4 数独 —— 验证 vs 求解的不对称
// ══════════════════════════════════════════════════════════

const SUD_SOL = [4, 3, 2, 1, 1, 2, 4, 3, 3, 4, 1, 2, 2, 1, 3, 4];
const SUD_CLUES = [7, 9, 11, 12, 14];

/** 12 个必须全部成立的约束组：4 行 + 4 列 + 4 宫 */
const GROUPS: { name: string; cells: number[] }[] = [
  ...[0, 1, 2, 3].map((r) => ({ name: `第 ${r + 1} 行`, cells: [0, 1, 2, 3].map((c) => r * 4 + c) })),
  ...[0, 1, 2, 3].map((c) => ({ name: `第 ${c + 1} 列`, cells: [0, 1, 2, 3].map((r) => r * 4 + c) })),
  ...[0, 1, 2, 3].map((b) => {
    const br = Math.floor(b / 2) * 2;
    const bc = (b % 2) * 2;
    return {
      name: `第 ${b + 1} 宫`,
      cells: [br * 4 + bc, br * 4 + bc + 1, (br + 1) * 4 + bc, (br + 1) * 4 + bc + 1],
    };
  }),
];

function fits(g: number[], i: number, v: number): boolean {
  const r = Math.floor(i / 4);
  const c = i % 4;
  for (let k = 0; k < 4; k++) {
    if (k !== c && g[r * 4 + k] === v) return false;
    if (k !== r && g[k * 4 + c] === v) return false;
  }
  const br = Math.floor(r / 2) * 2;
  const bc = Math.floor(c / 2) * 2;
  for (let a = 0; a < 2; a++) {
    for (let b = 0; b < 2; b++) {
      const j = (br + a) * 4 + bc + b;
      if (j !== i && g[j] === v) return false;
    }
  }
  return true;
}

function Grid4({
  values,
  clues,
  highlight,
  tone,
  cursor,
}: {
  values: number[];
  clues: number[];
  highlight?: number[];
  tone?: "ok" | "bad" | "look";
  cursor?: number;
}) {
  const S = 46;
  const O = 4;
  const fillOf = (i: number) => {
    if (highlight?.includes(i)) {
      if (tone === "bad") return "#fb7185";
      if (tone === "ok") return "#34d399";
      return "#38bdf8";
    }
    return "transparent";
  };
  return (
    <svg viewBox="0 0 196 196" className="w-full max-w-[220px] mx-auto">
      {values.map((v, i) => {
        const r = Math.floor(i / 4);
        const c = i % 4;
        return (
          <g key={i}>
            <rect
              x={O + c * S}
              y={O + r * S}
              width={S}
              height={S}
              fill={fillOf(i)}
              fillOpacity={0.25}
              className="stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth={1}
            />
            {cursor === i && (
              <rect
                x={O + c * S + 2}
                y={O + r * S + 2}
                width={S - 4}
                height={S - 4}
                fill="none"
                stroke="#facc15"
                strokeWidth={2.5}
              />
            )}
            {v > 0 && (
              <text
                x={O + c * S + S / 2}
                y={O + r * S + S / 2 + 7}
                textAnchor="middle"
                fontSize={20}
                fontFamily="monospace"
                className={
                  clues.includes(i)
                    ? "fill-zinc-900 dark:fill-zinc-100 font-bold"
                    : "fill-indigo-500 dark:fill-indigo-400"
                }
              >
                {v}
              </text>
            )}
          </g>
        );
      })}
      {/* 宫的粗分隔线 */}
      {[0, 2, 4].map((k) => (
        <g key={k}>
          <line
            x1={O + k * S}
            y1={O}
            x2={O + k * S}
            y2={O + 4 * S}
            className="stroke-zinc-500"
            strokeWidth={2.2}
          />
          <line
            x1={O}
            y1={O + k * S}
            x2={O + 4 * S}
            y2={O + k * S}
            className="stroke-zinc-500"
            strokeWidth={2.2}
          />
        </g>
      ))}
      <line x1={O + 4 * S} y1={O} x2={O + 4 * S} y2={O + 4 * S} className="stroke-zinc-500" strokeWidth={2.2} />
      <line x1={O} y1={O + 4 * S} x2={O + 4 * S} y2={O + 4 * S} className="stroke-zinc-500" strokeWidth={2.2} />
    </svg>
  );
}

const MAX_STEPS = 3000;

function SudokuSandbox() {
  // 左：验证一份现成的解
  const [vStep, setVStep] = useState(0); // 已检查完的组数
  const [vRun, setVRun] = useState(false);

  // 右：从线索出发回溯搜索
  const emptyCells = useMemo(() => {
    const e: number[] = [];
    for (let i = 0; i < 16; i++) if (!SUD_CLUES.includes(i)) e.push(i);
    return e;
  }, []);
  const initGrid = useMemo(() => {
    const g = Array<number>(16).fill(0);
    for (const i of SUD_CLUES) g[i] = SUD_SOL[i];
    return g;
  }, []);

  const [grid, setGrid] = useState<number[]>(initGrid);
  const [tries, setTries] = useState(0);
  const [backs, setBacks] = useState(0);
  const [cursor, setCursor] = useState<number | undefined>(undefined);
  const [lastOk, setLastOk] = useState<boolean | null>(null);
  const [sRun, setSRun] = useState(false);
  const [solved, setSolved] = useState(false);

  const stateRef = useRef({
    grid: initGrid.slice(),
    tried: Array<number>(emptyCells.length).fill(0),
    pos: 0,
    tries: 0,
    backs: 0,
    done: false,
  });

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    []
  );

  const stopAll = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setVRun(false);
    setSRun(false);
  };

  const resetAll = () => {
    stopAll();
    vRef.current = 0;
    setVStep(0);
    stateRef.current = {
      grid: initGrid.slice(),
      tried: Array<number>(emptyCells.length).fill(0),
      pos: 0,
      tries: 0,
      backs: 0,
      done: false,
    };
    setGrid(initGrid.slice());
    setTries(0);
    setBacks(0);
    setCursor(undefined);
    setLastOk(null);
    setSolved(false);
  };

  // ── 验证动画：一组一组地看 ──
  const vRef = useRef(0);
  const verifyLoop = (t: number) => {
    if (t - lastTimeRef.current > 160) {
      lastTimeRef.current = t;
      vRef.current = Math.min(GROUPS.length, vRef.current + 1);
      setVStep(vRef.current);
      if (vRef.current >= GROUPS.length) {
        rafRef.current = null;
        setVRun(false);
        return;
      }
    }
    rafRef.current = requestAnimationFrame(verifyLoop);
  };

  const startVerify = () => {
    stopAll();
    vRef.current = 0;
    setVStep(0);
    lastTimeRef.current = 0;
    setVRun(true);
    rafRef.current = requestAnimationFrame(verifyLoop);
  };

  // ── 搜索动画：一步一试 ──
  const searchStep = () => {
    const st = stateRef.current;
    if (st.done) return;
    if (st.pos >= emptyCells.length) {
      st.done = true;
      setSolved(true);
      return;
    }
    const cell = emptyCells[st.pos];
    const v = st.tried[st.pos] + 1;
    if (v > 4) {
      // 这一格四个数都试遍了：退回上一格
      st.tried[st.pos] = 0;
      st.pos--;
      st.backs++;
      if (st.pos < 0) {
        st.done = true;
        return;
      }
      st.grid[emptyCells[st.pos]] = 0;
      setCursor(emptyCells[st.pos]);
      setLastOk(false);
      setBacks(st.backs);
      setGrid(st.grid.slice());
      return;
    }
    st.tried[st.pos] = v;
    st.tries++;
    const ok = fits(st.grid, cell, v);
    setCursor(cell);
    setLastOk(ok);
    setTries(st.tries);
    if (ok) {
      st.grid[cell] = v;
      st.pos++;
      if (st.pos >= emptyCells.length) {
        st.done = true;
        setSolved(true);
      } else {
        st.tried[st.pos] = 0;
      }
    }
    setGrid(st.grid.slice());
    if (st.tries > MAX_STEPS) st.done = true;
  };

  const searchLoop = (t: number) => {
    if (t - lastTimeRef.current > 14) {
      lastTimeRef.current = t;
      searchStep();
      if (stateRef.current.done) {
        rafRef.current = null;
        setSRun(false);
        return;
      }
    }
    rafRef.current = requestAnimationFrame(searchLoop);
  };

  const startSearch = () => {
    stopAll();
    lastTimeRef.current = 0;
    if (stateRef.current.done) return;
    setSRun(true);
    rafRef.current = requestAnimationFrame(searchLoop);
  };

  const curGroup = vStep > 0 && vStep <= GROUPS.length ? GROUPS[vStep - 1] : null;
  const verifyDone = vStep >= GROUPS.length;

  return (
    <VizPanel
      title="同一个 4×4 数独：左边验证一份现成的答案，右边从线索开始找答案"
      onReset={resetAll}
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={vRun ? stopAll : startVerify}
              className="px-3 py-1 rounded-lg border border-emerald-400/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs hover:bg-emerald-500/20 transition-colors"
            >
              {vRun ? "■ 停" : "▶ 验证这份答案"}
            </button>
            <button
              onClick={sRun ? stopAll : startSearch}
              disabled={solved}
              className="px-3 py-1 rounded-lg border border-indigo-400/60 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs hover:bg-indigo-500/20 transition-colors disabled:opacity-40"
            >
              {sRun ? "■ 停" : "▶ 从线索搜索"}
            </button>
            <button
              onClick={() => {
                stopAll();
                searchStep();
                setSRun(false);
              }}
              disabled={solved}
              className="px-3 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-40"
            >
              搜索单步
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/5 px-3 py-2">
              <p className="text-xs text-zinc-500">验证：读格子的次数</p>
              <p className="text-2xl font-mono text-emerald-600 dark:text-emerald-400">
                {vStep * 4}
              </p>
              <p className="text-xs text-zinc-500">
                {curGroup ? `正在看 ${curGroup.name}` : "12 组约束 × 每组 4 格 = 48 次读取"}
                {verifyDone && " ✓ 12 组全部通过，这份答案合法"}
              </p>
            </div>
            <div className="rounded-xl border border-indigo-400/40 bg-indigo-500/5 px-3 py-2">
              <p className="text-xs text-zinc-500">搜索：试填的次数（含回退）</p>
              <p className="text-2xl font-mono text-indigo-600 dark:text-indigo-400">
                {tries}
                <span className="text-sm text-zinc-500"> 次试填 / {backs} 次回退</span>
              </p>
              <p className="text-xs text-zinc-500">
                {solved
                  ? "✓ 找到了，而且和左边那份一模一样（这个谜题的解唯一）"
                  : lastOk === null
                    ? "回溯搜索：逐格试 1~4，撞墙就退回去改上一格"
                    : lastOk
                      ? "这个数暂时放得下，往下一格走"
                      : "冲突，换一个数；四个都不行就退回上一格"}
              </p>
            </div>
          </div>
          <p className="text-sm text-zinc-500">
            两个读数一比就是 NP 的定义在说的事：<b>答案摆在面前时，检查便宜得离谱</b>；
            要自己找出来，就得在可能性里翻来覆去。而且这已经是聪明的回溯了——
            不带任何剪枝地枚举 11 个空格，要试 <TeX math="4^{11} = 4\,194\,304" /> 种填法。
          </p>
        </>
      }
    >
      <div className="grid sm:grid-cols-2 gap-4 px-4 py-4">
        <div>
          <p className="text-xs text-zinc-500 text-center mb-1">一份填好的答案（验证它）</p>
          <Grid4
            values={SUD_SOL}
            clues={SUD_CLUES}
            highlight={curGroup ? curGroup.cells : []}
            tone="look"
          />
        </div>
        <div>
          <p className="text-xs text-zinc-500 text-center mb-1">只给 5 个线索（求解它）</p>
          <Grid4
            values={grid}
            clues={SUD_CLUES}
            highlight={cursor !== undefined ? [cursor] : []}
            tone={lastOk === false ? "bad" : "ok"}
            cursor={cursor}
          />
        </div>
      </div>
    </VizPanel>
  );
}

// ══════════════════════════════════════════════════════════
// 归约示意：三染色 → SAT（静态图）
// ══════════════════════════════════════════════════════════

function ReductionPicture() {
  const V: { x: number; y: number; name: string }[] = [
    { x: 60, y: 40, name: "1" },
    { x: 150, y: 40, name: "2" },
    { x: 105, y: 120, name: "3" },
    { x: 105, y: 195, name: "4" },
  ];
  const E: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 0],
    [2, 3],
  ];
  return (
    <div className="my-5 grid sm:grid-cols-[auto_1fr] gap-4 items-center rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4">
      <div className="mx-auto">
        <svg viewBox="0 0 210 230" className="w-40">
          {E.map(([a, b], k) => (
            <line
              key={k}
              x1={V[a].x}
              y1={V[a].y}
              x2={V[b].x}
              y2={V[b].y}
              className="stroke-zinc-400 dark:stroke-zinc-500"
              strokeWidth={2}
            />
          ))}
          {V.map((v, i) => (
            <g key={i}>
              <circle
                cx={v.x}
                cy={v.y}
                r={16}
                strokeWidth={1.8}
                className="fill-white dark:fill-zinc-800 stroke-zinc-400 dark:stroke-zinc-500"
              />
              <text
                x={v.x}
                y={v.y + 5}
                textAnchor="middle"
                fontSize={14}
                fontFamily="monospace"
                className="fill-zinc-700 dark:fill-zinc-200"
              >
                {v.name}
              </text>
            </g>
          ))}
          <text x={105} y={222} textAnchor="middle" fontSize={11} className="fill-zinc-500">
            能用 3 种颜色染吗？
          </text>
        </svg>
      </div>
      <div className="text-sm space-y-1.5">
        <p className="text-zinc-500 text-xs">
          → 机械改写成 12 个布尔变量 <TeX math="x_{v,c}" />（点 v 是否染成颜色 c）和 28 条子句：
        </p>
        <p>
          每点至少一色（4 条）：<TeX math="(x_{1,R} \lor x_{1,G} \lor x_{1,B})" /> …
        </p>
        <p>
          每点至多一色（12 条）：<TeX math="(\lnot x_{1,R} \lor \lnot x_{1,G})" /> …
        </p>
        <p>
          每边两端不同色（12 条）：<TeX math="(\lnot x_{1,R} \lor \lnot x_{2,R})" />，
          <TeX math="(\lnot x_{1,G} \lor \lnot x_{2,G})" /> …
        </p>
        <p className="text-zinc-500 text-xs pt-1">
          这个公式可满足 ⟺ 原图可三染色。改写本身只花了正比于「点数 + 边数」的时间——
          于是任何能快速解 SAT 的算法，顺带就快速解了三染色。
        </p>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════

export default function PvsNP() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          1956 年 3 月，哥德尔给病重的冯·诺伊曼写了一封信。他问了一个当时没人问过的问题：
          要判断一个命题有没有长度为 <TeX math="n" /> 的证明，机器需要多少步？
          如果只要 <TeX math="n" /> 步或 <TeX math="n^2" /> 步，
          那么「<b>数学家的创造性劳动就可以完全交给机器</b>」。
          这封信被埋没了二十多年，今天被认为是 P vs NP 问题的第一次提出。
        </p>
        <p>
          在此之前，数理逻辑关心的是「<b>能不能算</b>」——图灵已经证明停机问题永远算不出来。
          哥德尔的问题换了一个维度：那些原则上能算的东西，<b>要算多久</b>？
          1971 年库克、1973 年列文各自独立地把这个问题变成了精确的数学命题，
          1972 年卡普一口气证明了 21 个看起来八竿子打不着的问题
          （排课、装箱、旅行商、图染色……）其实是<b>同一个问题换了身衣服</b>。
          从那一刻起，「难」不再是一句抱怨，而成了可以被证明的数学性质。
        </p>
      </Section>

      <Section title="核心沙盒：把所有可能性试一遍是什么感觉">
        <p>
          旅行商问题（TSP）：给定几座城市，找一条经过每座城市恰好一次再回到起点的<b>最短</b>回路。
          最笨也最可靠的办法是把所有回路都算一遍。固定起点、正反方向算作同一条，
          共有 <TeX math="(n-1)!/2" /> 条。
        </p>
        <TSPSandbox />
        <p className="text-sm text-zinc-500">
          试试：先用 n=5 点「暴力搜索」——一眨眼就完事。再调到 n=7，还是很快。
          然后是 8、9。每加一座城市，要检查的路径数就乘上大约 n 倍，
          等待时间跟着翻好几倍。这里才 9 座城市。
        </p>
        <p>
          注意一件容易忽略的事：<b>黄线在很早的时候就已经是最优解了</b>，
          可机器不知道。它必须把剩下的每一条都算完，才敢下结论。
          「找到」很可能不难，难的是「<b>确定没有更好的了</b>」。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          复杂性理论做的第一件、也是最关键的一件事，是在所有算法代价里划一条线：
          <b>多项式</b>（<TeX math="n, n\log n, n^2, n^3, \dots" />）算「快」，
          <b>指数或阶乘</b>（<TeX math="2^n, n!" />）算「慢」。
        </p>
        <GrowthChart />
        <p className="text-sm text-zinc-500">
          试试：把横轴推到 13。绿线（<TeX math="n^2" />，比如排序、Dijkstra 最短路）
          乖乖贴着底部爬；红线（枚举）在 n=8 左右就撞穿天花板，之后再没回来过。
        </p>
        <GrowthTable />
        <p>
          这条线为什么划在「多项式」上？三个理由。第一，多项式对加法、乘法、复合都封闭——
          一个多项式算法里套另一个多项式算法，还是多项式，理论才好用。
          第二，它<b>不挑机器</b>：图灵机、随机存取机、你的笔记本，互相模拟的代价都是多项式，
          所以「多项式时间可解」是问题本身的性质，不是某台机器的性质。
          第三，经验上，自然问题一旦找到多项式算法，指数通常都很小（<TeX math="n^2" />、
          <TeX math="n^3" />），很少出现 <TeX math="n^{100}" /> 这种理论上「快」、实际上没法用的怪物。
        </p>
        <p>
          划完这条线，才谈得上问那个真正的问题：<b>凡是答案容易检查的问题，答案是不是也容易找到？</b>
        </p>
      </Section>

      <Section title="动手操作：验证 vs 求解">
        <p>
          4×4 数独：填 1 到 4，每行、每列、每个 2×2 宫都不许重复。
          左边给你一份填好的答案，右边只给 5 个线索。同一个谜题，两件不同的事。
        </p>
        <SudokuSandbox />
        <p className="text-sm text-zinc-500">
          试试：先点「验证这份答案」，看它稳定地走完 12 组约束、48 次读取就结束。
          再点「从线索搜索」，看那些红色的冲突和一次次回退——想看清每一步的话，用「搜索单步」。
        </p>
        <p>
          这就是 NP 这个类在说的事：<b>存在一个短的「证书」，拿着它就能快速验证答案是对的</b>。
          数独的证书就是填好的盘面；旅行商判定问题（「有没有长度不超过 k 的回路？」）的证书
          就是那条回路。验证便宜到几乎不用想——难的一直是<b>从零把证书找出来</b>。
        </p>
        <p>
          P vs NP 问的就是：这个「验证便宜、寻找昂贵」的落差，
          是<b>世界的客观事实</b>，还是只是我们暂时不够聪明？
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="有人给你一条旅行商路线，说「这是最短的」。你能像验证数独那样，快速核对他没骗你吗？"
          hint="核对「这条路长 372」很容易。可他声称的是「没有比它更短的」。"
        >
          能快速核对的只有<b>长度</b>：把 n 条边加起来，几步就完事。
          但「最短」是一个<b>全称命题</b>——它说的是「其余 <TeX math="(n-1)!/2 - 1" /> 条路都不比它短」。
          目前没人知道这种断言有没有短证书。
          <br />
          所以复杂性理论谈 NP 时，总是把优化问题改写成<b>判定问题</b>：
          「存在长度 <TeX math="\le k" /> 的回路吗？」——回答「是」时证书很自然（就是那条路），
          它是 NP 完全的。而「这条是最优」这类断言同时要求「不存在更短的」，
          天然落在 NP 的<b>对偶面</b>（co-NP 那一侧）。
          顺带一提，NP 与 co-NP 是否相等，同样是未解之谜。
        </Reveal>
        <Reveal
          question="计算机明年快 1000 倍。对一个 2ⁿ 的算法和一个 n² 的算法，能处理的规模各自能涨多少？"
          hint="先问：要让 2ⁿ 变成原来的 1000 倍，n 要加多少？"
        >
          <TeX math="n^2" /> 的算法：能处理的规模乘以 <TeX math="\sqrt{1000} \approx 31.6" /> 倍。
          原来能算 1000 个数据，现在能算 3 万个。硬件进步<b>成比例地</b>放大了能力。
          <br />
          <TeX math="2^n" /> 的算法：因为 <TeX math="2^{10} = 1024 \approx 1000" />，
          规模只能<b>加 10</b>。原来能算 50 个变量，现在能算 60 个。再快 1000 倍，也就 70 个。
          <br />
          这就是指数难度最扎心的地方：面对指数增长，硬件进步<b>只能做加法，做不了乘法</b>。
          摩尔定律跑了半个世纪，给指数算法送去的礼物不过是「多几十个变量」。
          真正能改变局面的只有算法本身——这也正是 P vs NP 为什么如此要紧。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「NP 就是 non-polynomial，非多项式的意思」">
          NP 是 <b>Nondeterministic Polynomial</b>（非确定性多项式时间）的缩写，
          指的是「给定证书后能在多项式时间内<b>验证</b>」，跟「不是多项式」毫无关系。
          <br />
          最直接的反例：排序、最短路、判断一个数是不是素数（2002 年 AKS 算法），
          这些都在 P 里；而 <b>P 是 NP 的子集</b>——既然能直接算出答案，
          验证时把证书扔掉重算一遍就行，验证当然也是多项式的。
          所以排序这类问题<b>既在 P 里也在 NP 里</b>。
          如果 NP 真是「非多项式」，那 P 和 NP 就该毫无交集，
          而事实恰恰相反：<TeX math="\mathrm{P} \subseteq \mathrm{NP}" /> 是显然成立的，
          悬而未决的是反过来那一半。
        </Misconception>
        <Misconception wrong="「几十年了都没人找到快速算法，这不就说明它不存在吗」">
          「没找到」和「不存在」之间隔着一整个证明，而这正是这个问题至今没解决的原因。
          历史上被打脸的例子不少：<b>线性规划</b>常用的单纯形法最坏情况是指数的，
          很多人一度觉得它就是难的，直到 1979 年哈奇扬用椭球法给出了多项式算法；
          <b>素性判定</b>被研究了两千年，2002 年才等到 AKS 的多项式算法；
          图同构在 2015 年被巴拜从「毫无进展」推进到拟多项式时间。
          <br />
          反方向更难：要证明 P ≠ NP，你得对<b>所有可能的算法</b>——包括还没被人类想到的那些——
          证明它们统统做不到。目前人类能给 SAT 证明的时间下界弱到近乎平凡，
          距离「指数下界」远得看不见边。找不到，是证据；不是证明。
        </Misconception>
      </Section>

      <Section title="深入一层">
        <p className="font-medium text-zinc-800 dark:text-zinc-200">
          话题一：P、NP、NP 完全、NP 难，到底谁是谁
        </p>
        <Reveal
          question="用「找钥匙」和「验钥匙」打比方，P 和 NP 分别在描述哪件事？"
          hint="钥匙插进锁孔转一下，一秒就知道对不对。可要是钥匙掉进了一整箱钥匙里呢？"
        >
          <b>验钥匙</b>：有人递给你一把钥匙，你插进锁孔转一下——一秒钟就知道对不对。
          这是 <b>NP</b>：只要有人把答案（证书）给你，检查非常快。
          <br />
          <b>找钥匙</b>：一箱一千把钥匙，没人告诉你是哪把，只能一把把试。
          这是我们目前对付很多 NP 问题的方式：搜索。
          <b>P</b> 则是另一种境况——你不用试，看一眼锁的形状就能直接把钥匙<b>算出来</b>。
          <br />
          三句话概括：<br />
          · <b>P</b> = 能在多项式时间内<b>求解</b>的（判定）问题。<br />
          · <b>NP</b> = 答案为「是」时存在一个多项式长度的证书，能在多项式时间内<b>验证</b>的问题。<br />
          · <TeX math="\mathrm{P} \subseteq \mathrm{NP}" /> 显然成立（能自己算出来的，当然能验证）；
          <TeX math="\mathrm{NP} \subseteq \mathrm{P}" /> 是否成立——<b>没人知道</b>。
          <br />
          注意「验证快」只保证了「是」这一侧。要证明「这个数独<b>无解</b>」，
          证书是什么？没人知道。这不对称正是 NP 与 co-NP 的分野。
        </Reveal>
        <Reveal
          question="库克-列文定理说「SAT 是 NP 完全的」，这句话严格说来是什么意思？为什么它是这门学科的起点？"
          hint="关键词是「多项式时间归约」：把问题 A 的实例改写成问题 B 的实例。"
        >
          先把三个词说清楚：
          <br />
          · <b>多项式归约</b> <TeX math="A \le_p B" />：存在一个多项式时间的改写函数 f，
          使得 x 是 A 的「是」实例 ⟺ f(x) 是 B 的「是」实例。直觉上就是「A 不比 B 难」。
          <br />
          · <b>NP 难</b>（NP-hard）：NP 中<b>每一个</b>问题都能多项式归约到它。它至少和整个 NP 一样难，
          但<b>它自己不一定在 NP 里</b>——停机问题就是 NP 难却不可判定的，连 NP 都进不去。
          <br />
          · <b>NP 完全</b>（NP-complete）= 在 NP 里 <b>且</b> NP 难。它是整个 NP 类的「最难代表」。
          <br />
          库克（1971）与列文（1973）各自独立证明：<b>布尔可满足性问题 SAT 是 NP 完全的</b>。
          证明思路极漂亮：任何 NP 问题都对应一台非确定性图灵机在 <TeX math="p(n)" /> 步内接受输入，
          把这台机器的整个计算过程画成一张 <TeX math="p(n) \times p(n)" /> 的<b>格局表格</b>
          （每格记录纸带符号、机器状态），再用布尔变量描述每一格的内容，
          用子句要求「初始行合法、每一步转移合法、最后接受」。
          于是「机器存在一条接受路径」⟺「这个布尔公式可满足」。公式大小是 n 的多项式。
          <br />
          有了第一块多米诺骨牌，剩下的只需要归约：卡普 1972 年从 SAT 推出 21 个 NP 完全问题，
          今天名单上有几千个。它们<b>一荣俱荣、一损俱损</b>——任何一个有了多项式算法，
          P = NP 立刻成立，全部一起变简单。
          <br />
          还有个精细结论：拉德纳定理指出，若 P ≠ NP，那么必然存在<b>既不在 P 里、也不是 NP 完全</b>的
          「中间」问题。整数分解和图同构就常被怀疑是这类角色。
        </Reveal>
        <p className="text-sm text-zinc-500">
          归约长什么样？拿三染色改写成 SAT 看一眼——纯机械翻译，没有任何灵机一动：
        </p>
        <ReductionPicture />

        <p className="font-medium text-zinc-800 dark:text-zinc-200 pt-2">
          话题二：如果 P = NP，以及为什么我们证不出 P ≠ NP
        </p>
        <Reveal
          question="假设明天早上有人贴出一个 SAT 的多项式算法，世界会变成什么样？"
          hint="想想：哪些东西的安全性，正建立在「验证容易、求解困难」这个落差上？"
        >
          <b>密码学基本全线崩溃。</b>RSA、椭圆曲线、几乎所有公钥体系的安全性都依赖
          「单向函数」存在——正着算容易、反着算难。而 P = NP 意味着单向函数<b>根本不存在</b>：
          任何「验证容易」的东西都能被快速反解。密钥、签名、区块链的工作量证明一起失效。
          唯一幸存的是一次一密这类<b>信息论安全</b>的方案，因为它们的安全性不依赖计算难度。
          <br />
          <b>数学会变得很奇怪。</b>「这个命题有没有不超过 100 万符号的证明？」
          是一个 NP 问题（给定证明，逐行检查即可）。P = NP 意味着可以<b>快速搜索出证明</b>，
          哥德尔那封信里的设想成真：只要一个定理有人类长度的证明，机器就能把它找出来。
          <br />
          <b>大量优化问题一夜变简单。</b>排班、布线、装箱、蛋白质折叠的能量最小化、
          物流路径……工业界一半的难题都是 NP 完全的伪装。
          <br />
          <b>但要泼一盆冷水。</b>证明可能是<b>非构造性</b>的（证出算法存在却给不出算法）；
          就算给得出，如果它是 <TeX math="n^{100}" /> 或者常数大得离谱，
          实际上仍然什么都跑不动。P = NP 是深刻的数学事实，不自动等于「明天就能用」。
        </Reveal>
        <Reveal
          question="几乎所有专家都相信 P ≠ NP，为什么半个世纪了还证不出来？障碍具体卡在哪里？"
          hint="已知的证明技术，被人证明了「原理上不可能奏效」。"
        >
          共识确实很强：面向复杂性理论学者的多次问卷里，绝大多数人押 P ≠ NP。
          理由很朴素——几千个 NP 完全问题，被几代最聪明的人围攻了五十年，
          没有一个被攻破；而只要攻破一个，全部就都倒了。
          <br />
          但已知的证明手法被证明是行不通的，这些叫<b>障碍</b>：
          <br />
          · <b>相对化障碍</b>（贝克-吉尔-索洛维，1975）：存在神谕 A 使 <TeX math="\mathrm{P}^A = \mathrm{NP}^A" />，
          又存在神谕 B 使 <TeX math="\mathrm{P}^B \ne \mathrm{NP}^B" />。
          所以任何「加上神谕照样成立」的证法（对角线法就是典型）不可能分开 P 和 NP。
          <br />
          · <b>自然证明障碍</b>（拉兹博罗夫-鲁迪奇，1994）：如果存在足够强的伪随机函数
          （这是密码学界普遍相信的），那么一大类「自然的」电路下界证法，原理上无法证明 P ≠ NP。
          <br />
          · 后来又添了<b>代数化障碍</b>（阿伦森-维格森，2008），把前两条合起来堵住了更多路。
          <br />
          换句话说：我们不仅没证出来，还知道现有的三大类工具都不够用——
          需要一种全新的数学。
          <br />
          最后是身份说明：P vs NP 是<b>克雷数学研究所 2000 年设立的七个千禧年难题之一</b>，
          悬赏一百万美元。七题里目前只有庞加莱猜想被解决（佩雷尔曼，且他拒绝了奖金）。
          <b>P vs NP 至今没有解决</b>——它既没被证明，也没被否证。
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question="下面哪一条是今天已经被严格证明了的？"
          options={[
            {
              text: "P ≠ NP（只是证明太长，没人写完整）",
              correct: false,
              explain:
                "没有。P vs NP 至今完全未解：既没有人证明 P ≠ NP，也没有人证明 P = NP。它是七个千禧年难题之一，悬赏一百万美元。绝大多数专家相信 P ≠ NP，但「相信」不是「证明」。",
            },
            {
              text: "P ⊆ NP",
              correct: true,
              explain:
                "对，而且几乎是定义的直接推论：一个问题若能在多项式时间内直接求出答案，那么给你任何证书，你都可以把证书扔掉、自己重算一遍来完成验证——验证当然也是多项式的。悬而未决的只有反方向 NP ⊆ P。",
            },
            {
              text: "已经证明了 NP 中某个问题必须花指数时间",
              correct: false,
              explain:
                "没有。要是证出来了，那就等于证明了 P ≠ NP。（确实有问题被证明不在 P 里，比如广义国际象棋这类 EXPTIME 完全问题，靠的是时间层级定理——但它们不在 NP 里，帮不上忙。）",
            },
          ]}
        />
        <Quiz
          question="假设你发明了一个算法，能在 O(n³) 时间内解 SAT。下面哪个推论是对的？"
          options={[
            {
              text: "只有 SAT 变简单了，旅行商、图染色这些问题不受影响",
              correct: false,
              explain:
                "恰恰相反。库克-列文定理说 SAT 是 NP 完全的：NP 中每个问题都能在多项式时间内改写成 SAT 实例。所以你的算法配上那个改写步骤（也是多项式的），就顺手解了整个 NP。这正是「一荣俱荣」的含义。",
            },
            {
              text: "NP 中所有问题都有了多项式算法，即 P = NP",
              correct: true,
              explain:
                "对。任取 NP 中的问题 A，按定义存在多项式时间的归约 f 把 A 的实例变成 SAT 实例；先跑 f，再跑你的 O(n³) 算法，总时间仍是多项式。于是 NP ⊆ P，结合显然的 P ⊆ NP 得 P = NP，一百万美元到手。",
            },
            {
              text: "连停机问题也能解了",
              correct: false,
              explain:
                "不能。停机问题是不可判定的——图灵已经证明任何算法都解不了它，跟快慢无关。它是 NP 难的（NP 中的问题都能归约到它），但不在 NP 里，所以不是 NP 完全的。这正是「NP 难」和「NP 完全」必须分开说的原因。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          这个「验证容易、寻找困难」的落差不是麻烦，反而是现代世界的地基：
          下一站<b>公钥密码</b>就是把这道落差直接变成产品——大数相乘容易、分解困难，
          你每一次刷卡的安全都押在它身上（顺带一提，整数分解并<b>不</b>是已知的 NP 完全问题，
          它被怀疑正躺在 P 和 NP 完全之间的那片中间地带）。
          往回看，<b>纠错码</b>里「一般线性码的译码是 NP 难的」这条结论，
          撑起了抗量子的 McEliece 密码系统。
          往前看，人类学会了与难度共处：近似算法（欧氏 TSP 有多项式时间近似方案）、
          启发式求解器（工业级 SAT 求解器能处理上百万变量的实例，Concorde 精确求解过上万座城市的 TSP）、
          以及把难度当资源用的密码学。至于量子计算——它能让因数分解变快（肖尔算法），
          但普遍认为<b>解决不了</b> NP 完全问题，格罗弗搜索也只给出平方级的加速。
          在那道悬案被解开之前，「难」依然是我们最可靠的建筑材料之一。
        </p>
      </Section>
    </>
  );
}
