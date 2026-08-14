import { useMemo, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/* ================================================================== */
/* 公共小工具                                                          */
/* ================================================================== */

const CELL = 34;
const SIDE = 8 * CELL;

const rowOf = (idx: number) => Math.floor(idx / 8);
const colOf = (idx: number) => idx % 8;
const at = (r: number, c: number) => r * 8 + c;

const btn = (on: boolean) =>
  `text-xs px-3 py-1.5 rounded-lg border transition-colors ${
    on
      ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-400"
      : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 dark:hover:border-indigo-500"
  }`;

/* ================================================================== */
/* 沙盒一：残缺棋盘 + 多米诺                                            */
/* ================================================================== */

/** 黑格判定：行列坐标之和为偶数。整块棋盘 32 黑 32 白。 */
const isDark = (idx: number) => (rowOf(idx) + colOf(idx)) % 2 === 0;

type Domino = [number, number];

interface Preset {
  label: string;
  cells: number[];
  note: string;
}

const PRESETS: Preset[] = [
  { label: "完整棋盘", cells: [], note: "64 格，32 黑 32 白。" },
  {
    label: "去掉对角两格",
    cells: [at(0, 0), at(7, 7)],
    note: "左上和右下 —— 棋盘对角线上的两个角，颜色是一样的。",
  },
  {
    label: "去掉同色两格",
    cells: [at(3, 2), at(4, 5)],
    note: "随手挑的两个同色格，和挖角落是一回事。",
  },
  {
    label: "去掉异色两格",
    cells: [at(3, 2), at(4, 4)],
    note: "一黑一白。计数这一关过了 —— 而且这种情况总能铺满。",
  },
  {
    label: "数量相等却铺不满",
    cells: [at(0, 1), at(1, 0), at(4, 4), at(6, 6)],
    note: "黑白各去两个，数量还是相等 —— 但左上角被孤立了。",
  },
];

const SEARCH_CAP = 12_000_000;

interface SearchResult {
  found: boolean;
  aborted: boolean;
  steps: number;
  tiling: Domino[];
}

/** 老实的回溯搜索：总是填最左上的空格，试向右 / 向下摆一块骨牌。 */
function searchTiling(occupied: boolean[]): SearchResult {
  const occ = occupied.slice();
  const out: Domino[] = [];
  let steps = 0;
  let aborted = false;

  const rec = (): boolean => {
    if (steps++ > SEARCH_CAP) {
      aborted = true;
      return false;
    }
    let idx = -1;
    for (let k = 0; k < 64; k++) {
      if (!occ[k]) {
        idx = k;
        break;
      }
    }
    if (idx < 0) return true;
    const r = rowOf(idx);
    const c = colOf(idx);
    if (c < 7 && !occ[idx + 1]) {
      occ[idx] = true;
      occ[idx + 1] = true;
      out.push([idx, idx + 1]);
      if (rec()) return true;
      out.pop();
      occ[idx] = false;
      occ[idx + 1] = false;
      if (aborted) return false;
    }
    if (r < 7 && !occ[idx + 8]) {
      occ[idx] = true;
      occ[idx + 8] = true;
      out.push([idx, idx + 8]);
      if (rec()) return true;
      out.pop();
      occ[idx] = false;
      occ[idx + 8] = false;
      if (aborted) return false;
    }
    return false;
  };

  const found = rec();
  return { found, aborted, steps, tiling: found ? out : [] };
}

function MutilatedBoard() {
  const [removed, setRemoved] = useState<number[]>([at(0, 0), at(7, 7)]);
  const [dominoes, setDominoes] = useState<Domino[]>([]);
  const [colored, setColored] = useState(false);
  const [mode, setMode] = useState<"remove" | "place">("place");
  const [sel, setSel] = useState<number | null>(null);
  const [search, setSearch] = useState<SearchResult | null>(null);
  const [presetNote, setPresetNote] = useState(PRESETS[1]!.note);

  const covered = useMemo(() => {
    const s = new Set<number>();
    for (const d of dominoes) {
      s.add(d[0]);
      s.add(d[1]);
    }
    return s;
  }, [dominoes]);

  const removedSet = useMemo(() => new Set(removed), [removed]);

  const { darkLeft, lightLeft } = useMemo(() => {
    let d = 0;
    let l = 0;
    for (let k = 0; k < 64; k++) {
      if (removedSet.has(k)) continue;
      if (isDark(k)) d++;
      else l++;
    }
    return { darkLeft: d, lightLeft: l };
  }, [removedSet]);

  const left = 64 - removed.length - covered.size;

  const applyPreset = (p: Preset) => {
    setRemoved(p.cells);
    setDominoes([]);
    setSel(null);
    setSearch(null);
    setPresetNote(p.note);
  };

  const reset = () => applyPreset(PRESETS[1]!);

  const clickCell = (idx: number) => {
    setSearch(null);
    const onIt = dominoes.findIndex((d) => d[0] === idx || d[1] === idx);
    if (onIt >= 0) {
      setDominoes((ds) => ds.filter((_, i) => i !== onIt));
      setSel(null);
      return;
    }
    if (mode === "remove") {
      setSel(null);
      setRemoved((rs) =>
        rs.includes(idx) ? rs.filter((x) => x !== idx) : [...rs, idx]
      );
      setPresetNote("你自己挖的洞。打开染色，看看黑白还相不相等。");
      return;
    }
    if (removedSet.has(idx)) return;
    if (sel === null || sel === idx) {
      setSel(sel === idx ? null : idx);
      return;
    }
    const near =
      (rowOf(sel) === rowOf(idx) && Math.abs(colOf(sel) - colOf(idx)) === 1) ||
      (colOf(sel) === colOf(idx) && Math.abs(rowOf(sel) - rowOf(idx)) === 1);
    if (near) {
      const d: Domino = [Math.min(sel, idx), Math.max(sel, idx)];
      setDominoes((ds) => [...ds, d]);
      setSel(null);
    } else {
      setSel(idx);
    }
  };

  const runSearch = () => {
    const occ = new Array<boolean>(64).fill(false);
    for (const r of removed) occ[r] = true;
    for (const k of covered) occ[k] = true;
    const res = searchTiling(occ);
    setSearch(res);
    if (res.found) setDominoes((ds) => [...ds, ...res.tiling]);
  };

  const gap = Math.abs(darkLeft - lightLeft);

  return (
    <VizPanel
      title="残缺棋盘：能用 1×2 的多米诺铺满吗"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p.label} onClick={() => applyPreset(p)} className={btn(false)}>
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setMode("place")} className={btn(mode === "place")}>
              {mode === "place" ? "✓ " : ""}摆骨牌（点两个相邻格）
            </button>
            <button onClick={() => setMode("remove")} className={btn(mode === "remove")}>
              {mode === "remove" ? "✓ " : ""}挖洞（点格子去掉它）
            </button>
            <button
              onClick={() => setColored((v) => !v)}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                colored
                  ? "border-amber-500 bg-amber-500/20 text-amber-700 dark:text-amber-400"
                  : "border-amber-400/60 hover:bg-amber-500/10 text-amber-700 dark:text-amber-400"
              }`}
            >
              {colored ? "关掉染色" : "打开染色（开灯）"}
            </button>
            <button
              onClick={runSearch}
              className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
            >
              ▶ 让计算机穷举（可能卡一下）
            </button>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            剩 <span className="font-mono">{left}</span> 格没盖，已摆{" "}
            <span className="font-mono">{dominoes.length}</span> 块骨牌。{presetNote}
          </p>
          {search && (
            <p
              className={`text-xs leading-relaxed ${
                search.found
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-zinc-600 dark:text-zinc-400"
              }`}
            >
              {search.found
                ? `✓ 穷举成功：回溯 ${search.steps.toLocaleString()} 步找到一种铺法。`
                : search.aborted
                  ? `搜索了 ${search.steps.toLocaleString()} 步还没搜完，先停下了 —— 硬搜是很贵的。`
                  : `✗ 穷举了 ${search.steps.toLocaleString()} 步，把所有摆法试了个遍，一种也没有。`}
            </p>
          )}
          {colored && (
            <div
              className={`rounded-xl border px-3 py-2 text-xs leading-relaxed ${
                darkLeft === lightLeft
                  ? "border-emerald-400/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "border-rose-400/60 bg-rose-500/10 text-rose-700 dark:text-rose-400"
              }`}
            >
              深色格 <span className="font-mono">{darkLeft}</span> 个，浅色格{" "}
              <span className="font-mono">{lightLeft}</span> 个。
              {darkLeft === lightLeft
                ? "两边相等 —— 计数这一关过了。注意：这只说明「没被一句话否掉」，不等于一定铺得满。"
                : `每块骨牌都横竖各占一格相邻的格子，而相邻格必定一深一浅，所以一块骨牌恰好盖住一深一浅。要铺满，深浅必须一样多。现在差了 ${gap} 个 —— 不管你怎么摆，都不可能。`}
            </div>
          )}
        </>
      }
    >
      <div className="p-4 flex justify-center">
        <svg viewBox={`-2 -2 ${SIDE + 4} ${SIDE + 4}`} className="w-full max-w-xs">
          {Array.from({ length: 64 }, (_, k) => {
            const x = colOf(k) * CELL;
            const y = rowOf(k) * CELL;
            const gone = removedSet.has(k);
            if (gone) {
              return (
                <g key={k}>
                  <rect
                    x={x}
                    y={y}
                    width={CELL}
                    height={CELL}
                    className="fill-zinc-100 dark:fill-zinc-950 stroke-zinc-300 dark:stroke-zinc-800"
                    strokeWidth="1"
                    onClick={() => clickCell(k)}
                    style={{ cursor: "pointer" }}
                  />
                  <line
                    x1={x + 10}
                    y1={y + 10}
                    x2={x + CELL - 10}
                    y2={y + CELL - 10}
                    stroke="#a1a1aa"
                    strokeWidth="1.5"
                    pointerEvents="none"
                  />
                  <line
                    x1={x + CELL - 10}
                    y1={y + 10}
                    x2={x + 10}
                    y2={y + CELL - 10}
                    stroke="#a1a1aa"
                    strokeWidth="1.5"
                    pointerEvents="none"
                  />
                </g>
              );
            }
            const fill = colored ? (isDark(k) ? "#818cf8" : "#c7d2fe") : undefined;
            return (
              <rect
                key={k}
                x={x}
                y={y}
                width={CELL}
                height={CELL}
                fill={fill}
                className={`stroke-zinc-300 dark:stroke-zinc-700 ${
                  colored ? "" : "fill-zinc-200 dark:fill-zinc-800 hover:fill-zinc-300 dark:hover:fill-zinc-700"
                }`}
                strokeWidth="1"
                onClick={() => clickCell(k)}
                style={{ cursor: "pointer" }}
              />
            );
          })}
          {/* 已摆的骨牌：半透明，好让底下的颜色透出来 */}
          {dominoes.map((d, i) => {
            const a = d[0];
            const b = d[1];
            const horiz = b - a === 1;
            return (
              <rect
                key={i}
                x={colOf(a) * CELL + 3}
                y={rowOf(a) * CELL + 3}
                width={(horiz ? 2 * CELL : CELL) - 6}
                height={(horiz ? CELL : 2 * CELL) - 6}
                rx="6"
                fill="#facc15"
                fillOpacity="0.3"
                stroke="#facc15"
                strokeWidth="2.5"
                onClick={() => clickCell(a)}
                style={{ cursor: "pointer" }}
              />
            );
          })}
          {sel !== null && !covered.has(sel) && !removedSet.has(sel) && (
            <rect
              x={colOf(sel) * CELL + 3}
              y={rowOf(sel) * CELL + 3}
              width={CELL - 6}
              height={CELL - 6}
              rx="5"
              fill="none"
              stroke="#f472b6"
              strokeWidth="2.5"
              pointerEvents="none"
            />
          )}
        </svg>
      </div>
    </VizPanel>
  );
}

/* ================================================================== */
/* 沙盒二：三色染色 —— 1×3 直条 + 一个空格                              */
/* ================================================================== */

/** 基础铺法：空格在 (2,2)（0 起点），21 块 1×3 直条。由回溯搜索算出。 */
const BASE_TROMINOES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 14, 22],
  [7, 15, 23],
  [8, 9, 10],
  [11, 12, 13],
  [16, 24, 32],
  [17, 25, 33],
  [19, 20, 21],
  [26, 27, 28],
  [29, 30, 31],
  [34, 35, 36],
  [37, 38, 39],
  [40, 41, 42],
  [43, 44, 45],
  [46, 54, 62],
  [47, 55, 63],
  [48, 49, 50],
  [51, 52, 53],
  [56, 57, 58],
  [59, 60, 61],
];

/** 顺时针转 90 度：(r,c) -> (c, 7-r)。直条转完还是直条。 */
const rot90 = (idx: number) => colOf(idx) * 8 + (7 - rowOf(idx));

const LEGAL_HOLES: Record<number, number> = {
  [at(2, 2)]: 0,
  [at(2, 5)]: 1,
  [at(5, 5)]: 2,
  [at(5, 2)]: 3,
};

function tilingForHole(hole: number): number[][] | null {
  const turns = LEGAL_HOLES[hole];
  if (turns === undefined) return null;
  let ps = BASE_TROMINOES.map((p) => p.slice());
  for (let t = 0; t < turns; t++) ps = ps.map((p) => p.map(rot90));
  return ps.map((p) => p.slice().sort((a, b) => a - b));
}

const TRI = ["#f472b6", "#facc15", "#34d399"];
const TRI_NAME = ["粉", "黄", "绿"];

const colSum = (idx: number) => (rowOf(idx) + colOf(idx)) % 3;
const colDiff = (idx: number) => ((rowOf(idx) - colOf(idx)) % 3 + 3) % 3;

type Scheme = "none" | "sum" | "diff" | "both";

function TrominoBoard() {
  const [hole, setHole] = useState(at(3, 3));
  const [scheme, setScheme] = useState<Scheme>("none");
  const [showTiling, setShowTiling] = useState(false);

  const counts = useMemo(() => {
    const s = [0, 0, 0];
    const d = [0, 0, 0];
    for (let k = 0; k < 64; k++) {
      s[colSum(k)] = (s[colSum(k)] ?? 0) + 1;
      d[colDiff(k)] = (d[colDiff(k)] ?? 0) + 1;
    }
    return { s, d };
  }, []);

  const active = scheme === "diff" ? counts.d : counts.s;
  const colorOf = scheme === "diff" ? colDiff : colSum;

  const remain = active.map((n, i) => n - (colorOf(hole) === i ? 1 : 0));
  const ok = remain.every((n) => n === 21);
  const legal = LEGAL_HOLES[hole] !== undefined;
  const tiling = showTiling ? tilingForHole(hole) : null;

  const reset = () => {
    setHole(at(3, 3));
    setScheme("none");
    setShowTiling(false);
  };

  const bothOk = (k: number) =>
    colSum(k) === colSum(at(2, 2)) && colDiff(k) === colDiff(at(2, 2));

  return (
    <VizPanel
      title="21 块 1×3 直条 + 1 个空格：空格能放哪"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setScheme("none")} className={btn(scheme === "none")}>
              不染色
            </button>
            <button onClick={() => setScheme("sum")} className={btn(scheme === "sum")}>
              三色：行+列 除以 3 的余数
            </button>
            <button onClick={() => setScheme("diff")} className={btn(scheme === "diff")}>
              三色：行−列 除以 3 的余数
            </button>
            <button onClick={() => setScheme("both")} className={btn(scheme === "both")}>
              两种染法叠加
            </button>
            <button
              onClick={() => setShowTiling((v) => !v)}
              disabled={!legal}
              className={
                legal
                  ? "text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
                  : "text-xs px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
              }
            >
              {showTiling ? "收起铺法" : "显示一种真实铺法"}
            </button>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            点任意格子当那个空格。当前空格在第 {rowOf(hole) + 1} 行第 {colOf(hole) + 1} 列。
          </p>
          {scheme === "none" && (
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              纯色棋盘上什么门道也看不出来。黑白两色在这里也没用 —— 一根 1×3 的直条盖 3 格，
              黑白格数一定是 2 比 1 或 1 比 2，随摆法变，根本不是个不变量。颜色数得跟骨牌长度走：
              换三色试试。
            </p>
          )}
          {(scheme === "sum" || scheme === "diff") && (
            <>
              <div className="flex flex-wrap gap-2 text-xs">
                {active.map((n, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 rounded-lg font-mono"
                    style={{ background: `${TRI[i]}33`, color: TRI[i] }}
                  >
                    {TRI_NAME[i]} {n} → 去掉空格后 {remain[i]}
                  </span>
                ))}
              </div>
              <p
                className={`text-xs leading-relaxed ${
                  ok
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-rose-700 dark:text-rose-400"
                }`}
              >
                {ok
                  ? "21 块直条各盖每色一个，共需每色 21 个 —— 正好对上。这一关过了。"
                  : "每根 1×3 直条不管横放竖放，都恰好盖住三种颜色各一个，所以 21 块要盖掉每色各 21 个。现在三色剩下的个数不是 21、21、21 —— 对不上，铺不了。"}
              </p>
            </>
          )}
          {scheme === "both" && (
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              两种斜条纹方向相反。第一种把空格限制在一条斜线族上，第二种限制在另一条上，
              两个条件同时满足的只剩<b>高亮的 4 格</b>（第 3、6 行与第 3、6 列的交点）。
              {legal
                ? "当前空格正在其中 —— 而且真的铺得出来，按上面的按钮看一种铺法。"
                : "当前空格不在其中，所以一定铺不满。"}
            </p>
          )}
        </>
      }
    >
      <div className="p-4 flex justify-center">
        <svg viewBox={`-2 -2 ${SIDE + 4} ${SIDE + 4}`} className="w-full max-w-xs">
          {Array.from({ length: 64 }, (_, k) => {
            const x = colOf(k) * CELL;
            const y = rowOf(k) * CELL;
            const isHole = k === hole;
            let fill: string | undefined;
            let opacity = 1;
            if (scheme === "sum") fill = TRI[colSum(k)];
            else if (scheme === "diff") fill = TRI[colDiff(k)];
            else if (scheme === "both") {
              fill = bothOk(k) ? "#34d399" : "#818cf8";
              opacity = bothOk(k) ? 1 : 0.25;
            }
            return (
              <g key={k}>
                <rect
                  x={x}
                  y={y}
                  width={CELL}
                  height={CELL}
                  fill={fill}
                  fillOpacity={opacity}
                  className={`stroke-zinc-300 dark:stroke-zinc-700 ${
                    fill ? "" : "fill-zinc-200 dark:fill-zinc-800 hover:fill-zinc-300 dark:hover:fill-zinc-700"
                  }`}
                  strokeWidth="1"
                  onClick={() => {
                    setHole(k);
                    setShowTiling(false);
                  }}
                  style={{ cursor: "pointer" }}
                />
                {isHole && (
                  <>
                    <rect
                      x={x + 1}
                      y={y + 1}
                      width={CELL - 2}
                      height={CELL - 2}
                      className="fill-zinc-100 dark:fill-zinc-950"
                      pointerEvents="none"
                    />
                    <rect
                      x={x + 3}
                      y={y + 3}
                      width={CELL - 6}
                      height={CELL - 6}
                      rx="5"
                      fill="none"
                      stroke="#f472b6"
                      strokeWidth="2.5"
                      pointerEvents="none"
                    />
                  </>
                )}
              </g>
            );
          })}
          {tiling?.map((p, i) => {
            const a = p[0] ?? 0;
            const horiz = (p[1] ?? 0) - a === 1;
            return (
              <rect
                key={i}
                x={colOf(a) * CELL + 3}
                y={rowOf(a) * CELL + 3}
                width={(horiz ? 3 * CELL : CELL) - 6}
                height={(horiz ? CELL : 3 * CELL) - 6}
                rx="6"
                fill="#818cf8"
                fillOpacity="0.25"
                stroke="#818cf8"
                strokeWidth="2.5"
                pointerEvents="none"
              />
            );
          })}
        </svg>
      </div>
    </VizPanel>
  );
}

/* ================================================================== */
/* 小图：10×10 的四色斜条纹（竞赛题 2 用）                              */
/* ================================================================== */

const QUAD = ["#818cf8", "#f472b6", "#facc15", "#34d399"];

const TEN_COUNTS = (() => {
  const c = [0, 0, 0, 0];
  for (let r = 0; r < 10; r++) {
    for (let j = 0; j < 10; j++) {
      const k = (r + j) % 4;
      c[k] = (c[k] ?? 0) + 1;
    }
  }
  return c;
})();

function TenByTen() {
  const S = 22;
  return (
    <div className="my-3">
      <svg viewBox={`-1 -1 ${10 * S + 2} ${10 * S + 2}`} className="w-full max-w-[240px]">
        {Array.from({ length: 100 }, (_, k) => {
          const r = Math.floor(k / 10);
          const c = k % 10;
          return (
            <rect
              key={k}
              x={c * S}
              y={r * S}
              width={S}
              height={S}
              fill={QUAD[(r + c) % 4]}
              className="stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth="0.8"
            />
          );
        })}
      </svg>
      <div className="flex flex-wrap gap-2 mt-2 text-xs">
        {TEN_COUNTS.map((n, i) => (
          <span
            key={i}
            className="px-2 py-1 rounded-lg font-mono"
            style={{ background: `${QUAD[i]}33`, color: QUAD[i] }}
          >
            余数 {i} 色：{n} 格
          </span>
        ))}
      </div>
    </div>
  );
}

/* ================================================================== */

export default function ColoringArgument() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          有一类题，读完题你的第一反应是「那我试试」：8×8 的棋盘去掉两个角，
          用 1×2 的多米诺骨牌能不能铺满？于是你开始摆，摆到最后总差一点，
          换个顺序再摆，还是差一点。摆了半小时你心里已经确信「不行」，
          可你说不出<b>为什么不行</b> —— 万一是你没找到那种巧妙的摆法呢？
        </p>
        <p>
          「试不出来」和「不可能」之间，隔着一整个证明。
          染色论证就是跨过去的那座桥：给格子涂上颜色，让每块骨牌无论怎么放，
          在颜色上都留下<b>同样的印记</b>；于是这个印记成了一个不变量，
          而残缺棋盘的颜色账本一开始就对不上。它是上一页「不变量」思想在格子世界里的化身 ——
          只不过这次的不变量不是数，是颜色。
        </p>
      </Section>

      <Section title="核心沙盒：残缺棋盘">
        <p>
          下面这块棋盘默认已经去掉了左上和右下两个角，剩 62 格。
          31 块 1×2 的骨牌正好 62 格，数目分毫不差。你先别看颜色 ——
          现在棋盘是纯色的，就像真的在桌上摆木块。点两个相邻的格子放一块骨牌，
          点已放的骨牌把它拿掉。
        </p>
        <MutilatedBoard />
        <p className="text-sm text-zinc-500">
          试试：先在纯色状态下老实摆几分钟，你会一次次卡在最后两格 ——
          它们总是隔得老远。再按「让计算机穷举」，看它要回溯多少步才敢下结论。
          然后<b>打开染色</b>。开灯那一瞬间，答案自己跳出来：黑白格数不等，而每块骨牌必吃一黑一白。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          整件事只有一句话：<b>棋盘上任何两个相邻的格子，颜色必定不同</b>。
          因为相邻意味着行号或列号变了 1，<TeX math="(i+j)" /> 的奇偶性就翻了个面。
          所以一块 1×2 的骨牌不管横放竖放、放在哪里，都<b>恰好盖住一黑一白</b>。
        </p>
        <p>
          于是 31 块骨牌盖住的必然是 31 黑 + 31 白。这是骨牌自己带来的、
          与摆法完全无关的<b>不变量</b>。而棋盘对角线上的两个角同色 —— 去掉它们，
          剩下的是 30 黑 32 白。账本对不上，一行字就结了案，
          比穷举九百多万步痛快得多。
        </p>
        <p>
          注意染色的作用方向：它<b>只会否定</b>。黑白相等只是能铺满的<b>必要条件</b>。
          沙盒里那个「数量相等却铺不满」的预设就是活生生的反例：黑白各去两个，
          账面 30 比 30 完全平衡，但左上角那格的两个邻居都没了，它被孤立在角上，
          谁也够不着它。染色查不出这种毛病 —— 它只管颜色，不管连通。
        </p>
      </Section>

      <Section title="动手操作：颜色不止两种">
        <p>
          换一种骨牌，黑白两色立刻失灵。1×3 的直条盖 3 个格子，
          黑白比要么 2 比 1 要么 1 比 2，随摆法乱变，压根不是不变量。
          这时候要问自己一个问题：<b>什么样的染色，能让这种骨牌无论怎么放都盖住同样的颜色组合？</b>
        </p>
        <p>
          答案顺着骨牌的形状就出来了：直条一次吃掉一行（或一列）里连续的 3 格，
          那就让颜色沿着行和列都<b>每走一格换一次、3 个一循环</b> ——
          也就是按 <TeX math="(i+j) \bmod 3" /> 涂成斜条纹。这样横放的直条依次踩到
          <TeX math="\;r,\,r{+}1,\,r{+}2\;" /> 三个余数，竖放也一样，
          <b>每种颜色恰好各一个</b>。不变量回来了。
        </p>
        <p>
          题目是这个经典问题：8×8 一共 64 格，不是 3 的倍数，所以直条铺不满。
          那就允许留<b>一个 1×1 的空格</b>，用 21 块直条 + 1 格。空格能放在哪儿？
        </p>
        <TrominoBoard />
        <p className="text-sm text-zinc-500">
          试试：先点「三色：行+列」，把空格挪到各处，看哪些位置能让三色剩下的个数都是 21；
          再点「行−列」那种斜条纹（斜的方向反过来了），会发现它筛出的是另一族位置。
          最后按「两种染法叠加」—— 两个筛子一起用，全棋盘只剩 4 个格子活了下来。
          它们真的可行：按「显示一种真实铺法」。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="1×3 直条那题里，为什么非得用两种染色？只用「行+列 mod 3」这一种，不是已经把空格限制在 22 个格子里了吗？"
          hint="第一种染色排除掉了 42 个位置，但剩下的 22 个里，真正可行的只有 4 个。缺的信息在哪个方向上？"
        >
          因为一种染色只能抓住一个方向的规律。<TeX math="(i+j)\bmod 3" /> 的等值线是一族斜线（从右上到左下），
          它只能告诉你空格必须落在这族斜线中的某一条上；至于空格在这条斜线上滑到哪儿，它一无所知。
          <br />
          换成 <TeX math="(i-j)\bmod 3" />，等值线是<b>方向相反</b>的另一族斜线，同样对直条成立
          （直条依然三色各一个），于是又得到一个独立的限制。两族斜线一交叉，就把位置钉死在了交点上：
          <TeX math="i+j\equiv c_1" /> 且 <TeX math="i-j\equiv c_2" />，两式相加减得到 <TeX math="i" /> 和{" "}
          <TeX math="j" /> 各自的余数都被确定，只剩第 3、6 行与第 3、6 列相交的 4 个格子。
          <br />
          这是染色论证里非常典型的一招：<b>一个染色不够，就再找一个和它「独立」的染色</b>，
          像用两把方向不同的尺子同时量。
        </Reveal>
        <Reveal
          question="染色论证做完，得到「黑白格数相等」，能不能就此宣布「可以铺满」？"
          hint="回想沙盒里那个「数量相等却铺不满」的预设，左上角发生了什么？"
        >
          不能。染色给的是<b>必要条件</b>：如果能铺满，那么颜色账必须平。反过来不成立。
          沙盒里去掉 (1,2)、(2,1)、(5,5)、(7,7) 四格（各去两黑两白），黑白都剩 30 个，
          账面完美，可是左上角那一格的上下左右邻居全没了，它被孤立，任何骨牌都盖不住它 ——
          铺不满。
          <br />
          所以这两件事是两种活：<b>证明「不可能」</b>，找一个不变量说明账对不上就够了；
          <b>证明「可以」</b>，必须真的把铺法拿出来（或者给出一个通用的构造办法）。
          顺带一提，对 8×8 棋盘只去掉<b>两个异色格</b>的情形，结论确实是「总能铺满」——
          但这是一条需要单独证明的定理（Gomory 的经典构造：沿棋盘走一条经过全部 64 格的封闭回路，
          去掉两个异色格后回路断成两段，每段长度都是偶数，沿段依次两两配对即可），
          绝不是「黑白相等」这四个字自动送你的。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「染色就是黑白两色，最多也就再加个斜着涂」">
          颜色数必须<b>跟着骨牌的形状走</b>，目标只有一个：让骨牌无论怎么摆，
          在颜色上都留下固定的印记。
          <br />
          1×2 的骨牌盖两个相邻格，黑白交替（<TeX math="(i+j)\bmod 2" />）就让它必吃一黑一白；
          1×3 的直条盖三个连续格，要用 <TeX math="(i+j)\bmod 3" /> 的三色斜条纹；
          1×4 的直条就要 <TeX math="(i+j)\bmod 4" /> 的四色斜条纹。规律是：
          <b><TeX math="1\times n" /> 的直条配 <TeX math="n" /> 色斜条纹</b>。
          <br />
          而且染色未必是「条纹」。对 2×2 的方块骨牌，管用的是「每隔一行整行涂色」；
          有些题的染色长得像棋盘上撒的一把点，甚至给格子标数字当权重（比如给第{" "}
          <TeX math="(i,j)" /> 格标 <TeX math="x^i y^j" />）也是同一个思路的延伸。
          染色方案是<b>为这道题量身设计</b>的，不是查表查来的。
        </Misconception>
        <Misconception wrong="「染色算完账平了，就说明能铺满」">
          染色是一台<b>只会说「不」的机器</b>。它能一秒钟否掉一个铺法，但永远说不出「可以」。
          <br />
          最干净的反例：8×8 棋盘去掉 (1,2) 和 (2,1) 两个浅色格，再去掉 (5,5)、(7,7) 两个深色格。
          深浅各剩 30 个，任何黑白计数都挑不出毛病 —— 但 (1,1) 这一格的两个邻居都被挖掉了，
          它孤零零地待在角上，一块骨牌也接不上，因此绝对铺不满。
          <br />
          再举个更极端的：把棋盘切成两半，左边 4 列、右边 4 列，中间断开（想象两块不相连的板子），
          各自黑白相等，可如果两半各是奇数格，照样谁也铺不满自己。
          所以，<b>要证明「不可能」，用染色；要证明「可以」，请交出铺法</b>。
          这是两种完全不同的工作，别指望一个工具两头通吃。
        </Misconception>
      </Section>

      <Section title="竞赛题精讲">
        <p className="font-medium text-zinc-800 dark:text-zinc-200">
          题 1（残缺棋盘，经典中的经典）
        </p>
        <p>
          把 8×8 的棋盘去掉左上角和右下角两个格子，剩下 62 格。
          证明：不能用 31 块 1×2 的多米诺骨牌把它铺满（骨牌不重叠、不出界、正好盖满）。
        </p>
        <Reveal
          question="题 1 切入点：62 = 31 × 2，数目完全对得上，凭什么说不行？该怎么染色？"
          hint="骨牌盖的是两个相邻格。想一个染色，让「相邻」这件事在颜色上体现出来。"
        >
          数目对得上，只说明最粗的那道关卡没拦住它。要找出真正的障碍，得找一个<b>与摆法无关的量</b>。
          <br />
          用最自然的国际象棋染色：给格 <TeX math="(i,j)" /> 涂色，<TeX math="(i+j)" /> 为偶数涂黑，
          为奇数涂白。关键性质是<b>相邻的两格必定异色</b> —— 因为相邻就意味着 <TeX math="i" /> 或{" "}
          <TeX math="j" /> 变了 1，<TeX math="(i+j)" /> 的奇偶性翻面。
          <br />
          于是每块骨牌恰好盖住一黑一白，这个「1 黑 1 白」就是不变量。
          接下来只要数一数被挖掉的两个角是什么颜色。
        </Reveal>
        <Reveal
          question="题 1 完整解答"
          hint="先算整块棋盘的黑白格数，再算两个角的颜色，最后把骨牌覆盖的黑白数加起来对比。"
        >
          <b>染色。</b>把格子按行列编号 <TeX math="i,j \in \{1,\dots,8\}" />，
          当 <TeX math="i+j" /> 为偶数时涂黑，为奇数时涂白。8×8 棋盘上黑白格各 32 个。
          <br />
          <b>骨牌的不变量。</b>任一块 1×2 骨牌盖住两个相邻格；相邻格的 <TeX math="i+j" />{" "}
          相差 1，奇偶性相反，所以这两格必定一黑一白。因此<b>每块骨牌恰好盖住 1 个黑格和 1 个白格</b>。
          若 31 块骨牌能铺满，它们盖住的黑格总数是 <TeX math="31" />，白格总数也是 <TeX math="31" />。
          <br />
          <b>数被挖掉的格子。</b>左上角是 <TeX math="(1,1)" />，<TeX math="1+1=2" /> 为偶数，是黑格；
          右下角是 <TeX math="(8,8)" />，<TeX math="8+8=16" /> 为偶数，也是黑格。
          两个角同色！所以剩下的 62 格里，黑格 <TeX math="32-2=30" /> 个，白格 <TeX math="32" /> 个。
          <br />
          <b>矛盾。</b>铺满要求黑格恰好 31 个，实际只有 30 个；<TeX math="30 \ne 31" />。
          （等价地说：<TeX math="30 \ne 32" />，黑白不等就已经不可能。）所以这 62 格<b>无法</b>用 31
          块多米诺骨牌铺满。<TeX math="\blacksquare" />
          <br />
          <b>一句话复盘。</b>棋盘对角线上的两个角同色，这是全题唯一的要害。
          如果挖掉的是相邻的两格（必然异色），剩下的 62 格就一定铺得满了 —— 结论会完全翻转。
        </Reveal>

        <p className="font-medium text-zinc-800 dark:text-zinc-200 mt-8">题 2（10×10 与 1×4）</p>
        <p>
          证明：10×10 的方格棋盘不能用 25 块 <TeX math="1\times 4" /> 的直条铺满
          （直条可以横放也可以竖放，不重叠、不出界）。注意 <TeX math="25 \times 4 = 100" />，
          格数依然是严丝合缝的。
        </p>
        <Reveal
          question="题 2 切入点：这次骨牌是 1×4，黑白染色显然不够用了。该怎么设计染色方案？"
          hint="想想上面 1×3 用三色斜条纹的道理。骨牌吃掉的是一行或一列里连续的 4 格 —— 怎么涂能让它每种颜色恰好吃一个？"
        >
          设计染色的原则永远是同一句：<b>让骨牌无论怎么放，盖住的颜色组合都固定不变</b>。
          <br />
          1×4 的直条一次吃掉同一行（或同一列）里<b>连续的 4 格</b>。想让它每色恰好吃一个，
          就得让颜色沿着行方向每走一格换一次、4 个一循环，沿着列方向也是如此 —— 于是想到{" "}
          <TeX math="4" /> 种颜色，按 <TeX math="(i+j) \bmod 4" /> 涂，画出来是<b>斜条纹</b>。
          <br />
          为什么斜着排就对了？因为横放时行号 <TeX math="i" /> 固定、列号 <TeX math="j" /> 连着变 4 次，
          <TeX math="(i+j)" /> 依次取 4 个连续整数，模 4 恰好跑遍 <TeX math="0,1,2,3" />；
          竖放时列号固定、行号连着变，同理。所以<b>不论横竖、不论位置，每块直条都恰好盖住四色各一个</b>。
          <br />
          有了这个不变量，剩下的就是数各色格子有多少个 —— 只要四种颜色的格数不全相等，就立刻矛盾。
          （顺带说，为什么 10×10 会不平？因为 10 不是 4 的倍数，斜条纹在边界处「断得不整齐」，
          各色数量必然出现零头。）
        </Reveal>
        <Reveal
          question="题 2 完整解答"
          hint="按 (i+j) mod 4 数出四种颜色各有多少格。行号模 4 的分布是 3、3、2、2 个，做个卷积就出来了。"
        >
          <b>染色。</b>行列编号取 <TeX math="i,j \in \{0,1,\dots,9\}" />，
          给格 <TeX math="(i,j)" /> 涂上第 <TeX math="(i+j) \bmod 4" /> 号颜色。下图就是这个染色：
          <TenByTen />
          <b>骨牌的不变量。</b>一块横放的 <TeX math="1\times4" /> 直条占{" "}
          <TeX math="(i,j),(i,j{+}1),(i,j{+}2),(i,j{+}3)" />，它们的{" "}
          <TeX math="(i+j) \bmod 4" /> 是 4 个连续整数的余数，正好取遍{" "}
          <TeX math="0,1,2,3" /> 各一次；竖放同理。所以<b>每块直条恰好盖住四种颜色各 1 格</b>。
          若 25 块能铺满，则每种颜色被盖住的格数都恰好是 <TeX math="25" />。
          <br />
          <b>数每种颜色的格数。</b>在 <TeX math="0..9" /> 中，模 4 余 0 的有{" "}
          <TeX math="0,4,8" />（3 个），余 1 的有 <TeX math="1,5,9" />（3 个），
          余 2 的有 <TeX math="2,6" />（2 个），余 3 的有 <TeX math="3,7" />（2 个）。
          记 <TeX math="a_0=3,\;a_1=3,\;a_2=2,\;a_3=2" />，则第 <TeX math="r" /> 色的格数是{" "}
          <TeX math="N_r=\sum_{k} a_k\,a_{r-k}" />（下标模 4）。算出来：
          <TeX
            block
            math="N_0=25,\quad N_1=26,\quad N_2=25,\quad N_3=24,\qquad \sum N_r=100."
          />
          <b>矛盾。</b>铺满要求每色恰好 25 格，但余数 3 的那种颜色只有 <TeX math="24" /> 格
          （余数 1 的那种则有 <TeX math="26" /> 格）。<TeX math="24 \ne 25" />，矛盾。所以 10×10 棋盘<b>不能</b>用 25 块{" "}
          <TeX math="1\times4" /> 的直条铺满。<TeX math="\blacksquare" />
          <br />
          <b>复盘：染色方案是怎么想出来的。</b>三步。第一步问「骨牌形状是什么」——{" "}
          <TeX math="1\times4" /> 的直条，吃连续 4 格。第二步问「什么染色能让它的战利品固定」——
          颜色沿两个方向都以 4 为周期递增，即 <TeX math="(i+j)\bmod 4" />。
          第三步才是算账。整个过程里，<b>颜色数 = 骨牌长度</b>不是巧合，是被第二步逼出来的。
          <br />
          <b>对照一下：</b>同样的染色用在 <TeX math="8\times8" /> 上会得到四色各 16 格，账是平的 ——
          事实上 8×8 确实能用 16 块 <TeX math="1\times4" /> 直条铺满（每行横着放两块即可）。
          可见矛盾来自 <TeX math="10" /> 不是 <TeX math="4" /> 的倍数，不是来自「1×4 很难放」。
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question="8×8 棋盘去掉任意两个格子，剩 62 格。下面哪句话是对的？"
          options={[
            {
              text: "只要去掉的两格颜色不同，就一定能用 31 块骨牌铺满",
              correct: true,
              explain:
                "对，但要小心：这不是「黑白相等」自动推出来的，而是一条需要证明的定理（Gomory）。证法是沿棋盘构造一条经过全部 64 格的封闭回路，去掉两个异色格后回路断成两段，两段长度都是偶数，各自沿路两两配对即可。染色只负责否定，构造才负责肯定。",
            },
            {
              text: "只要去掉的两格颜色相同，就一定能铺满",
              correct: false,
              explain:
                "正好反了。同色两格去掉后是 30 比 32，而每块骨牌必吃一黑一白，账根本对不上，一定铺不满。",
            },
            {
              text: "去掉哪两格都能铺满，因为 62 = 31 × 2",
              correct: false,
              explain:
                "格数对得上只是最低门槛。挖掉对角两个同色角就是现成的反例：数目分毫不差，却一块也剩不下地铺不满。",
            },
            {
              text: "去掉哪两格都铺不满",
              correct: false,
              explain:
                "太悲观了。去掉相邻的两格（必定异色），剩下部分是能铺满的 —— 沙盒里的「去掉异色两格」预设按穷举就能找到一种铺法。",
            },
          ]}
        />
        <Quiz
          question="要证明 6×6 的棋盘不能用 1×5 的直条铺满，第一步最该做什么？"
          options={[
            {
              text: "把棋盘染成黑白两色，数黑白格数",
              correct: false,
              explain:
                "黑白两色对 1×5 没用：一根 1×5 直条盖 3 黑 2 白或 2 黑 3 白，随位置变化，不是不变量。颜色数要跟着骨牌长度走。",
            },
            {
              text: "先看格数：36 不是 5 的倍数，直接就结束了",
              correct: true,
              explain:
                "对。染色是好工具，但用之前先做最便宜的检查：36 除以 5 除不尽，5 的倍数根本凑不出 36，一句话就完了。做题的顺序永远是先数格数、再看奇偶、最后才请染色出场。",
            },
            {
              text: "按 (i+j) mod 5 涂成五色斜条纹，数各色格数",
              correct: false,
              explain:
                "思路本身是对的（1×n 配 n 色斜条纹），但这道题用不着 —— 格数这一关就已经把它拦下了。杀鸡不必用牛刀。",
            },
            {
              text: "试着摆一摆，摆不出来就说明不行",
              correct: false,
              explain:
                "摆不出来只能说明「你没摆出来」，永远证明不了「不可能」。这正是整页要跨过去的那道坎。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          染色是「不变量」在格子世界里最具体的样子：你没法直接给棋盘上的局面配一个数，
          但你能配一个<b>颜色账本</b>，而骨牌对账本的改动是固定的。
          往后你会看到同一副骨架不断换皮：数论题里给整数按模 <TeX math="n" /> 的余数分类，
          就是给数轴染色（下一站的「同余」正是这件事）；图论里给顶点染色判断能否二分，
          用的还是「相邻必异色」这一条；再往上，代数拓扑给空间配上不变量来区分它们，
          思路依然是「找一个操作动不了的东西」。
          学会问那句话 —— <b>「什么东西在这里是不变的？」</b> —— 你就拿到了整个奥数组合题的总钥匙。
        </p>
      </Section>
    </>
  );
}
