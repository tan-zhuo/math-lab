import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/* ------------------------------------------------------------------ */
/* 沙盒一：最近的那条线，永远只过两个点                                */
/* ------------------------------------------------------------------ */

interface Pt {
  x: number;
  y: number;
}

interface LineInfo {
  a: number;
  b: number;
  c: number; // ax + by + c = 0，整数系数
  on: number[]; // 落在这条线上的点的下标
}

const VW = 400;
const VH = 264;

function gcd2(u: number, v: number): number {
  let a = Math.abs(u);
  let b = Math.abs(v);
  while (b > 0) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

/** 由点集生成所有「至少过两点」的直线（去重），并记录每条线上的点 */
function buildLines(pts: Pt[]): LineInfo[] {
  const map = new Map<string, LineInfo>();
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const p = pts[i]!;
      const q = pts[j]!;
      let a = q.y - p.y;
      let b = p.x - q.x;
      let c = -(a * p.x + b * p.y);
      const g = gcd2(gcd2(a, b), c);
      if (g > 0) {
        a /= g;
        b /= g;
        c /= g;
      }
      if (a < 0 || (a === 0 && b < 0)) {
        a = -a;
        b = -b;
        c = -c;
      }
      const key = `${a}|${b}|${c}`;
      if (map.has(key)) continue;
      const on: number[] = [];
      pts.forEach((r, k) => {
        if (a * r.x + b * r.y + c === 0) on.push(k);
      });
      map.set(key, { a, b, c, on });
    }
  }
  return Array.from(map.values());
}

/** 把无限长的直线裁到画布边框内，得到可画的线段 */
function clipLine(
  a: number,
  b: number,
  c: number
): [number, number, number, number] | null {
  const hits: [number, number][] = [];
  const add = (x: number, y: number) => {
    if (x < -0.01 || x > VW + 0.01 || y < -0.01 || y > VH + 0.01) return;
    if (hits.some((h) => Math.abs(h[0] - x) < 0.01 && Math.abs(h[1] - y) < 0.01))
      return;
    hits.push([x, y]);
  };
  if (b !== 0) {
    add(0, -c / b);
    add(VW, -(a * VW + c) / b);
  }
  if (a !== 0) {
    add(-c / a, 0);
    add(-(b * VH + c) / a, VH);
  }
  if (hits.length < 2) return null;
  return [hits[0]![0], hits[0]![1], hits[1]![0], hits[1]![1]];
}

interface Preset {
  name: string;
  pts: Pt[];
}

const PRESETS: Preset[] = [
  {
    name: "三角形 + 三边中点",
    pts: [
      { x: 60, y: 230 },
      { x: 340, y: 230 },
      { x: 200, y: 50 },
      { x: 200, y: 230 },
      { x: 130, y: 140 },
      { x: 270, y: 140 },
    ],
  },
  {
    name: "正方形 + 中心",
    pts: [
      { x: 110, y: 60 },
      { x: 310, y: 60 },
      { x: 310, y: 220 },
      { x: 110, y: 220 },
      { x: 210, y: 140 },
    ],
  },
  {
    name: "3 × 3 方阵",
    pts: [
      { x: 120, y: 60 },
      { x: 210, y: 60 },
      { x: 300, y: 60 },
      { x: 120, y: 140 },
      { x: 210, y: 140 },
      { x: 300, y: 140 },
      { x: 120, y: 220 },
      { x: 210, y: 220 },
      { x: 300, y: 220 },
    ],
  },
  {
    name: "随手撒的五个点",
    pts: [
      { x: 70, y: 210 },
      { x: 150, y: 60 },
      { x: 250, y: 110 },
      { x: 330, y: 200 },
      { x: 200, y: 240 },
    ],
  },
];

function SylvesterSandbox() {
  const [pts, setPts] = useState<Pt[]>(PRESETS[0]!.pts);
  const [onlyOrdinary, setOnlyOrdinary] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const movedRef = useRef(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const lines = useMemo(() => buildLines(pts), [pts]);

  /** 距离最小的（点，直线）配对 —— 极端原理要盯住的那一对 */
  const best = useMemo(() => {
    let bestD = Infinity;
    let bestLine: LineInfo | null = null;
    let bestPt = -1;
    lines.forEach((L) => {
      const norm = Math.hypot(L.a, L.b);
      pts.forEach((p, k) => {
        if (L.on.includes(k)) return;
        const d = Math.abs(L.a * p.x + L.b * p.y + L.c) / norm;
        if (d < bestD - 1e-9) {
          bestD = d;
          bestLine = L;
          bestPt = k;
        }
      });
    });
    if (bestLine === null || bestPt < 0) return null;
    const L: LineInfo = bestLine;
    const p = pts[bestPt]!;
    const t = (L.a * p.x + L.b * p.y + L.c) / (L.a * L.a + L.b * L.b);
    return {
      line: L,
      pt: bestPt,
      d: bestD,
      foot: { x: p.x - L.a * t, y: p.y - L.b * t },
    };
  }, [lines, pts]);

  const ordinaryCount = lines.filter((L) => L.on.length === 2).length;

  const toLocal = (e: ReactPointerEvent) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    if (r.width === 0) return null;
    const s = VW / r.width;
    return { x: (e.clientX - r.left) * s, y: (e.clientY - r.top) * s };
  };
  const snap = (v: number, hi: number) =>
    Math.max(20, Math.min(hi - 20, Math.round(v / 10) * 10));

  const addPoint = (e: ReactPointerEvent) => {
    const loc = toLocal(e);
    if (!loc || pts.length >= 12) return;
    const np = { x: snap(loc.x, VW), y: snap(loc.y, VH) };
    setPts((ps) =>
      ps.some((p) => p.x === np.x && p.y === np.y) ? ps : [...ps, np]
    );
  };

  const onMove = (e: ReactPointerEvent) => {
    if (drag === null) return;
    const loc = toLocal(e);
    if (!loc) return;
    const np = { x: snap(loc.x, VW), y: snap(loc.y, VH) };
    setPts((ps) => {
      const cur = ps[drag]!;
      if (cur.x === np.x && cur.y === np.y) return ps;
      if (ps.some((p, i) => i !== drag && p.x === np.x && p.y === np.y))
        return ps;
      movedRef.current = true;
      return ps.map((p, i) => (i === drag ? np : p));
    });
  };

  const onUp = () => {
    if (drag !== null && !movedRef.current && pts.length > 3) {
      const gone = drag;
      setPts((ps) => ps.filter((_, i) => i !== gone));
    }
    setDrag(null);
  };

  const chipCls = (on: boolean) =>
    `text-xs px-2.5 py-1 rounded-lg border transition-colors ${
      on
        ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-400"
        : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 dark:hover:border-indigo-500"
    }`;

  return (
    <VizPanel
      title="所有连线里，哪一条「最近」？"
      onReset={() => setPts(PRESETS[0]!.pts)}
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                onClick={() => setPts(p.pts)}
                className={chipCls(false)}
              >
                {p.name}
              </button>
            ))}
            <button
              onClick={() => setOnlyOrdinary((v) => !v)}
              className={chipCls(onlyOrdinary)}
            >
              {onlyOrdinary ? "✓ " : ""}只显示「恰过两点」的线
            </button>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            共 <span className="font-mono">{pts.length}</span> 个点，连出{" "}
            <span className="font-mono">{lines.length}</span> 条不同的直线，其中{" "}
            <span className="font-mono text-emerald-600 dark:text-emerald-400">
              {ordinaryCount}
            </span>{" "}
            条恰好只过两个点（绿色），
            <span className="text-pink-600 dark:text-pink-400">粉色</span>
            的线上至少有三个点。
          </p>
          {best ? (
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              黄色标出的是<b>距离最小</b>的那一对：距离{" "}
              <span className="font-mono">{best.d.toFixed(1)}</span>，而这条最近的直线上有{" "}
              <span className="font-mono text-amber-600 dark:text-amber-400">
                {best.line.on.length}
              </span>{" "}
              个点。怎么摆都试试 —— 这个数字永远是 2。
            </p>
          ) : (
            <p className="text-xs text-amber-600 dark:text-amber-400 leading-relaxed">
              现在所有点都挤在一条直线上（或者点太少），根本找不出「点不在线上」的配对。
              这正是定理必须写上「不全共线」的原因。
            </p>
          )}
          <p className="text-xs text-zinc-500">
            空白处点一下加点，拖动圆点可以移动，原地点一下圆点就删掉它（最少留 3 个）。
          </p>
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VW} ${VH}`}
        className="w-full touch-none select-none"
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}
      >
        <rect
          x="0"
          y="0"
          width={VW}
          height={VH}
          className="fill-zinc-50 dark:fill-zinc-950"
          onPointerDown={addPoint}
        />
        {lines.map((L, i) => {
          const seg = clipLine(L.a, L.b, L.c);
          if (!seg) return null;
          const ordinary = L.on.length === 2;
          if (onlyOrdinary && !ordinary) return null;
          return (
            <line
              key={i}
              x1={seg[0]}
              y1={seg[1]}
              x2={seg[2]}
              y2={seg[3]}
              stroke={ordinary ? "#34d399" : "#f472b6"}
              strokeWidth={ordinary ? 1 : 2}
              strokeOpacity={ordinary ? 0.55 : 0.75}
              pointerEvents="none"
            />
          );
        })}
        {best &&
          (() => {
            const seg = clipLine(best.line.a, best.line.b, best.line.c);
            const p = pts[best.pt]!;
            return (
              <g pointerEvents="none">
                {seg && (
                  <line
                    x1={seg[0]}
                    y1={seg[1]}
                    x2={seg[2]}
                    y2={seg[3]}
                    stroke="#facc15"
                    strokeWidth="2.5"
                    strokeOpacity="0.9"
                  />
                )}
                <line
                  x1={p.x}
                  y1={p.y}
                  x2={best.foot.x}
                  y2={best.foot.y}
                  stroke="#facc15"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="9"
                  fill="none"
                  stroke="#facc15"
                  strokeWidth="1.5"
                />
                <text
                  x={(p.x + best.foot.x) / 2 + 8}
                  y={(p.y + best.foot.y) / 2}
                  fontSize="10"
                  fill="#facc15"
                >
                  {best.d.toFixed(1)}
                </text>
              </g>
            );
          })()}
        {pts.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="6"
            className="cursor-pointer"
            fill={best && best.pt === i ? "#facc15" : "#818cf8"}
            stroke={drag === i ? "#facc15" : "transparent"}
            strokeWidth="2"
            onPointerDown={(e) => {
              e.stopPropagation();
              movedRef.current = false;
              setDrag(i);
            }}
          />
        ))}
      </svg>
    </VizPanel>
  );
}

/* ------------------------------------------------------------------ */
/* 分步演示：为什么最近的那条线不可能有三个点                          */
/* ------------------------------------------------------------------ */

const PX = 130;
const PY = 70;
const LY = 190; // 直线 ℓ 的高度
const AX = 50;
const BX = 200;
const CX = 320;
const DIST_P = LY - PY; // P 到 ℓ 的距离 = 120

// B 到直线 PC 的垂足与距离
const dxPC = CX - PX;
const dyPC = LY - PY;
const lenPC = Math.hypot(dxPC, dyPC);
const tB = ((BX - PX) * dxPC + (LY - PY) * dyPC) / (lenPC * lenPC);
const FX = PX + dxPC * tB;
const FY = PY + dyPC * tB;
const DIST_B = Math.hypot(BX - FX, LY - FY);

interface DemoStep {
  label: string;
  text: string;
}

const DEMO_STEPS: DemoStep[] = [
  {
    label: "先把「配对」定义清楚",
    text:
      "取一个点 P 和一条至少过两点的直线 ℓ，要求 P 不在 ℓ 上，量出它们的距离。点是有限个，直线也就是有限条，所以这样的配对只有有限个 —— 有限个正数一定有最小的那个。",
  },
  {
    label: "取极端：距离最小的那一对",
    text:
      "设 (P, ℓ) 就是距离最小的配对，距离 " +
      DIST_P +
      "。请记住这句承诺：整个图里，再也找不出更近的「点—线」配对了。接下来要做的，就是逼它食言。",
  },
  {
    label: "反问：ℓ 上能有第三个点吗",
    text:
      "假设 ℓ 上有三个点 A、B、C。从 P 向 ℓ 作垂线，垂足记作 Q。Q 把 ℓ 分成左右两条闭半线，三个点塞进两条半线，必有两个落在同一条上（抽屉原理）—— 图中是 B 和 C，且 B 夹在 Q 和 C 中间。",
  },
  {
    label: "造出更近的一对",
    text:
      "连接 P 和 C，再量 B 到直线 PC 的距离：只有 " +
      DIST_B.toFixed(1) +
      "，比 " +
      DIST_P +
      " 小。这不是这张图碰巧：直角三角形 PQC 里，Q 到斜边 PC 的距离等于 PQ·QC/PC，而 PC 比 QC 长，所以它一定小于 PQ；B 在线段 QC 上，离 PC 只会更近。",
  },
  {
    label: "矛盾 → ℓ 上只能有两个点",
    text:
      "B 确实不在直线 PC 上（否则 PC 与 ℓ 有 B、C 两个公共点就得重合，P 也要落到 ℓ 上）。于是 (B, PC) 是一个货真价实的配对，距离却更小 —— 和「(P, ℓ) 最小」正面撞车。所以 ℓ 上不可能有第三个点：这条最近的直线，恰好只过两个点。",
  },
];

function MinimalDistanceDemo() {
  const [shown, setShown] = useState(0);
  const done = shown >= DEMO_STEPS.length;
  const cur = shown > 0 ? DEMO_STEPS[shown - 1]! : null;

  return (
    <VizPanel
      title="慢动作：最近的那一对被逼到没退路"
      onReset={() => setShown(0)}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShown((s) => Math.min(s + 1, DEMO_STEPS.length))}
              disabled={done}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                done
                  ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
                  : "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25"
              }`}
            >
              {shown === 0
                ? "▶ 开始演示"
                : done
                  ? "演示完毕"
                  : `下一步 → ${DEMO_STEPS[shown]!.label}`}
            </button>
            {shown > 0 && (
              <span className="text-xs text-zinc-500">
                第 {shown} / {DEMO_STEPS.length} 步：{cur!.label}
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed min-h-[3.5rem]">
            {cur ? cur.text : "点「开始演示」，一步一步看极端元素是怎么被逼出矛盾的。"}
          </p>
        </>
      }
    >
      <svg viewBox="0 0 400 240" className="w-full">
        <rect
          x="0"
          y="0"
          width="400"
          height="240"
          className="fill-zinc-50 dark:fill-zinc-950"
        />
        {/* 直线 ℓ */}
        <line
          x1="20"
          y1={LY}
          x2="380"
          y2={LY}
          stroke={shown >= 2 ? "#facc15" : "#818cf8"}
          strokeWidth={shown >= 2 ? "2.5" : "1.5"}
        />
        <text x="384" y={LY + 4} fontSize="11" fill="#818cf8">
          ℓ
        </text>
        {/* 垂线 PQ */}
        {shown >= 2 && (
          <g>
            <line
              x1={PX}
              y1={PY}
              x2={PX}
              y2={LY}
              stroke="#facc15"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <text x={PX + 8} y={(PY + LY) / 2} fontSize="11" fill="#facc15">
              {DIST_P}
            </text>
          </g>
        )}
        {shown >= 3 && (
          <g>
            <circle cx={PX} cy={LY} r="3" fill="#facc15" />
            <text x={PX - 16} y={LY + 16} fontSize="11" fill="#facc15">
              Q
            </text>
            {/* Q 右侧的闭半线：B、C 都在这一侧 */}
            <line
              x1={PX}
              y1={LY + 9}
              x2={CX + 16}
              y2={LY + 9}
              stroke="#34d399"
              strokeWidth="2"
              strokeOpacity="0.7"
            />
            <text x={(PX + CX) / 2 - 30} y={LY + 24} fontSize="10" fill="#34d399">
              B、C 同在这一侧
            </text>
          </g>
        )}
        {/* 直线 PC 与 B 到它的距离 */}
        {shown >= 4 && (
          <g>
            <line
              x1={PX}
              y1={PY}
              x2={CX}
              y2={LY}
              stroke="#34d399"
              strokeWidth="2.5"
            />
            <line
              x1={BX}
              y1={LY}
              x2={FX}
              y2={FY}
              stroke="#34d399"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <text x={FX + 6} y={FY + 14} fontSize="11" fill="#34d399">
              {DIST_B.toFixed(1)}
            </text>
          </g>
        )}
        {/* 点 */}
        {[
          { x: AX, y: LY, n: "A" },
          { x: BX, y: LY, n: "B" },
          { x: CX, y: LY, n: "C" },
        ].map((q) => (
          <g key={q.n}>
            <circle cx={q.x} cy={q.y} r="6" fill="#818cf8" />
            <text
              x={q.x - 4}
              y={q.y + 22}
              fontSize="11"
              className="fill-zinc-500 dark:fill-zinc-400"
            >
              {shown >= 3 ? q.n : ""}
            </text>
          </g>
        ))}
        <circle cx={PX} cy={PY} r="6.5" fill="#facc15" />
        <text x={PX - 18} y={PY + 4} fontSize="11" fill="#facc15">
          P
        </text>
        {shown >= 5 && (
          <text x="200" y="26" fontSize="12" textAnchor="middle" fill="#f472b6">
            {DIST_B.toFixed(1)} &lt; {DIST_P} —— 与「最小」矛盾
          </text>
        )}
      </svg>
    </VizPanel>
  );
}

/* ------------------------------------------------------------------ */
/* 沙盒二：无穷递降的阶梯（√2 是无理数）                               */
/* ------------------------------------------------------------------ */

const RATIO = Math.SQRT2 - 1; // ≈ 0.4142
const SUBS = "₀₁₂₃₄₅₆₇₈₉";
const sub = (n: number) => (n < 10 ? SUBS[n]! : String(n));

const BAR_X = 66;
const BAR_W = 236;
const ROW_H = 30;

function DescentLadder() {
  const [q0, setQ0] = useState(24);
  const [chain, setChain] = useState<number[]>([24]);
  const [auto, setAuto] = useState(false);
  const [grow, setGrow] = useState(1);
  const rafRef = useRef<number | null>(null);

  const last = chain[chain.length - 1]!;
  const busted = last < 1;

  const step = () => {
    setChain((c) => {
      const l = c[c.length - 1]!;
      return l < 1 ? c : [...c, l * RATIO];
    });
    setGrow(0);
  };

  // 新一级台阶「长出来」的动画
  const grown = grow >= 1;
  useEffect(() => {
    if (grown) return;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = (now - prev) / 1000;
      prev = now;
      setGrow((g) => Math.min(1, g + dt * 3.5));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [grown]);

  // 自动连续下降
  useEffect(() => {
    if (!auto) return;
    if (busted) {
      setAuto(false);
      return;
    }
    const id = window.setTimeout(step, 560);
    return () => window.clearTimeout(id);
  }, [auto, busted, chain]);

  const reset = (v: number) => {
    setAuto(false);
    setQ0(v);
    setChain([v]);
    setGrow(1);
  };

  const floorX = BAR_X + (BAR_W * 1) / q0;
  const height = 52 + chain.length * ROW_H;

  return (
    <VizPanel
      title="无穷递降：一脚踩空的阶梯"
      onReset={() => reset(24)}
      controls={
        <>
          <Slider
            label="起点分母 q₀"
            value={q0}
            min={6}
            max={80}
            step={1}
            onChange={reset}
          />
          <div className="flex flex-wrap gap-2">
            <button
              onClick={step}
              disabled={busted}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                busted
                  ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
                  : "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25"
              }`}
            >
              再降一级 ↓
            </button>
            <button
              onClick={() => setAuto((v) => !v)}
              disabled={busted}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                busted
                  ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
                  : "bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700"
              }`}
            >
              {auto ? "暂停" : "▶ 一路降到底"}
            </button>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {busted ? (
              <>
                第 {chain.length - 1} 步就掉到 1 以下了：
                <span className="font-mono">{last.toFixed(3)}</span> 号称是个正整数，
                可它比 1 还小 —— 荒谬。所以最开头那个「
                <TeX math="\sqrt{2}=p/q" />」根本不存在。
              </>
            ) : (
              <>
                每降一级，分母都乘上 <TeX math="\sqrt{2}-1 \approx 0.4142" />
                ，而它们全都必须是正整数。你觉得这架阶梯能撑几级？
              </>
            )}
          </p>
        </>
      }
    >
      <svg viewBox={`0 0 400 ${height}`} className="w-full">
        <rect
          x="0"
          y="0"
          width="400"
          height={height}
          className="fill-zinc-50 dark:fill-zinc-950"
        />
        {/* 正整数的地板：1 */}
        <line
          x1={floorX}
          y1="14"
          x2={floorX}
          y2={height - 12}
          stroke="#f472b6"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <text x={floorX + 4} y="12" fontSize="10" fill="#f472b6">
          1 = 正整数的地板
        </text>
        {chain.map((q, i) => {
          const y = 30 + i * ROW_H;
          const isLast = i === chain.length - 1;
          const w = Math.max(
            1.5,
            ((BAR_W * q) / q0) * (isLast && chain.length > 1 ? grow : 1)
          );
          const below = q < 1;
          const col = below ? "#f472b6" : isLast ? "#facc15" : "#818cf8";
          return (
            <g key={i} opacity={isLast && chain.length > 1 ? 0.35 + 0.65 * grow : 1}>
              <text
                x="8"
                y={y + 4}
                fontSize="11"
                className="fill-zinc-500 dark:fill-zinc-400"
              >
                q{sub(i)}
              </text>
              <rect
                x={BAR_X}
                y={y - 7}
                width={w}
                height="13"
                rx="2.5"
                fill={col}
                fillOpacity="0.8"
              />
              <text x={BAR_X + w + 8} y={y + 4} fontSize="11" fill={col}>
                {q >= 10 ? q.toFixed(2) : q.toFixed(3)}
                {below ? "  ← 比 1 还小的「正整数」" : ""}
              </text>
            </g>
          );
        })}
      </svg>
    </VizPanel>
  );
}

/* ------------------------------------------------------------------ */

export default function ExtremalPrinciple() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          竞赛题最难受的不是算不动，而是<b>不知道从哪儿下手</b>：
          「平面上有 100 个点……」「有 n 个人围成一圈……」——
          对象一大堆，个个长得差不多，你盯着谁都不出结果。
        </p>
        <p>
          极端原理给的建议只有一句：<b>别看普通的，去看最极端的那一个。</b>
          最大的、最小的、最靠边的、最先发生的。原因很实在：极端元素<b>没有退路</b>。
          「最小的那个」意味着「不存在更小的」—— 这是一句强得吓人的话。
          你只要能从它身上再造出一个更小的，整件事就当场崩塌。
          普通元素身上没有这种承诺，所以问不出东西；极端元素身上有，所以它开口说话。
        </p>
      </Section>

      <Section title="核心沙盒：最近的那条线">
        <p>
          先看一个漂亮得不像话的例子。平面上撒一把点（别全撒在一条直线上），
          把任意两点都连成直线。有些直线上串了三个甚至更多的点，
          有些直线<b>恰好只穿过两个点</b> —— 后者叫「普通直线」。
          问题是：普通直线一定存在吗？
        </p>
        <p>
          下面这个沙盒把所有连线都画了出来：
          <span className="text-emerald-600 dark:text-emerald-400">绿色</span>是恰过两点的，
          <span className="text-pink-600 dark:text-pink-400">粉色</span>是过了三点以上的。
          同时它还标出了<b>距离最小</b>的那一对「点与不过它的直线」（黄色）。
        </p>
        <SylvesterSandbox />
        <p className="text-sm text-zinc-500">
          试试：切到「3 × 3 方阵」，粉色的线一大片；再随便拖动一个点。
          不管怎么摆，盯住黄色那一对 —— 那条<b>最近的</b>直线上永远只有两个点。
          这不是巧合，是被逼的。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          为什么「最近」就逼得它只能过两个点？把最小性当成一句<b>承诺</b>来读：
          「全图上下，没有比我更近的点线配对了。」
          现在假设这条最近的直线 ℓ 上挤了三个点。三个点、一个垂足、两侧 ——
          抽屉原理立刻告诉你有两个点在同一侧。而只要有两个点排在同一侧，
          你就能拿离得远的那个点跟 P 连一条新线，离得近的那个点到这条新线的距离，
          必然比原来还小。承诺被当场打破。
        </p>
        <MinimalDistanceDemo />
        <p className="text-sm text-zinc-500">
          试试：一步步点下去。注意第 2 步那句「再也找不出更近的了」——
          后面所有力气都花在打这一句话的脸上。
        </p>
        <p>
          这就是极端原理的完整套路：<b>取极端 → 用题目条件在极端元素上榨出一个构造 →
          构造出的东西比极端还极端 → 矛盾</b>。
          选哪个量取极端，是这类题唯一需要动脑的地方。
        </p>
      </Section>

      <Section title="动手操作：无穷递降的阶梯">
        <p>
          极端原理的另一副面孔叫<b>最小反例法</b>，也叫无穷递降。
          它专治「证明某种东西不存在」：先假装它存在，
          在所有反例里挑<b>最小</b>的那个，然后想办法从它身上再造出一个更小的反例。
          正整数不可能一路往下降个没完 —— 于是反例根本不存在。
        </p>
        <p>
          拿 <TeX math="\sqrt{2}" /> 开刀。反设 <TeX math="\sqrt{2}=p/q" />，
          <TeX math="p,q" /> 都是正整数。注意 <TeX math="1<\sqrt{2}<2" />，
          所以 <TeX math="q<p<2q" />。现在做一次代换：
        </p>
        <TeX
          block
          math="p' = 2q - p,\qquad q' = p - q"
        />
        <p>
          两个都是<b>正整数</b>（<TeX math="p<2q" /> 保证 <TeX math="p'>0" />，
          <TeX math="p>q" /> 保证 <TeX math="q'>0" />），而且
        </p>
        <TeX
          block
          math="\frac{p'}{q'} = \frac{2q-p}{p-q} = \frac{2q-\sqrt2\,q}{\sqrt2\,q-q} = \frac{2-\sqrt2}{\sqrt2-1} = \sqrt2"
        />
        <p>
          新的一对还是 <TeX math="\sqrt{2}" />，但分母缩水成了{" "}
          <TeX math="q' = (\sqrt2-1)\,q \approx 0.414\,q" />。
          再来一次，再来一次…… 分母乘的比例是<b>锁死</b>的。
        </p>
        <DescentLadder />
        <p className="text-sm text-zinc-500">
          试试：把起点分母拉到 80，再按「一路降到底」。
          分母从八十多路降到 1 以下只要七八步 —— 而它们每一个都本该是正整数。
          阶梯下面根本没有地板，说明这架阶梯压根不该存在。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="西尔维斯特那道题里，为什么要取「距离最小」的一对？取「距离最大」的一对不行吗？"
          hint="矛盾是怎么造出来的？你手里的构造，是把东西变大了还是变小了？"
        >
          因为我们手里的构造是<b>把距离变小</b>的：从一对配对出发，能造出一对更近的。
          这种构造只能砸「最小」的场子 —— 最小的那个承诺「不存在更小的」，
          你一造出更小的，它就完蛋。
          <br />
          如果取「最大」，那它的承诺是「不存在更大的」，
          而你根本没有把距离变大的手段，构造出来的东西比它小，完全不违规，一点矛盾也出不来。
          <br />
          所以选极端量有个铁律：<b>极端的方向，必须和你能构造的方向相反</b>。
          能往小里造，就取最小；能往大里造（比如「取顶点最多的那个多边形，还能再加一个顶点」），就取最大。
        </Reveal>
        <Reveal
          question="无穷递降和数学归纳法，是两种不同的工具，还是同一件事？"
          hint="两者都只在正整数上好使。它们各自依赖正整数的哪条性质？"
        >
          是同一件事的正反两面，靠的都是正整数的<b>良序性</b>：任何非空的正整数集合都有最小元。
          <br />
          归纳法从下往上铺台阶：1 成立，且 k 成立能推出 k+1 成立，于是全体成立。
          递降从上往下砸：假设有反例，取最小的那个，再造出更小的，砸空。
          事实上「最小反例法」就是强归纳法的反面写法 ——
          「所有 n 都成立」不成立的话，反例集合非空，就有最小元，而最小反例总能被拆成更小的反例。
          <br />
          关键在于这条性质<b>只有正整数（以及任何良序集）才有</b>。
          正有理数就没有：任何正有理数 r 都有更小的 r/2，
          所以「取最小的有理数反例」是一句无效的话，这类证明必须先想办法把问题搬到整数上去。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「极端原理就是找最大值」">
          「最大」只是极端里的一种。这一页两道核心例子取的都是<b>最小</b>：
          西尔维斯特取的是最小的点线距离，递降取的是最小的分母。
          常用的极端量还有：最左边的点、最先出现的项、度数最大的顶点、面积最小的三角形、
          绝对值最小的非零解……
          <br />
          更要命的是<b>选错方向就完全推不动</b>。同一道西尔维斯特问题，
          如果你取「距离<b>最大</b>的点线配对」，反设给你的三点构型只能造出更近的配对，
          而更近完全不违反「最大」，卡死在那里，一步都走不了。
          先看清自己手里的构造是往大走还是往小走，再决定取哪个极端。
        </Misconception>
        <Misconception wrong="「取最大（最小）的那个元素，总是能取到」">
          只有<b>有限非空集合</b>，或者正整数这样的<b>良序集</b>，才保证取得到。
          具体反例：全体正实数没有最小元（任何 <TeX math="x>0" /> 都有更小的{" "}
          <TeX math="x/2" />，而 0 不在集合里）；开区间 <TeX math="(0,1)" /> 没有最大元；
          「所有大于 <TeX math="\sqrt2" /> 的有理数」既没有最小元，
          连「最接近 <TeX math="\sqrt2" />」的那个也不存在。
          <br />
          所以写证明时，「取最小的那个」这句话后面必须跟一句交代：
          它是<b>有限个</b>东西里的最小（比如有限个点连出有限条直线，配对只有有限个），
          或者它是一个<b>正整数</b>（比如 <TeX math="x^2+y^2+z^2" /> 或者分母 q）。
          这句交代不是凑字数，它才是整个证明的地基 —— 少了它，
          你会写出「取最小的正实数反例」这种自带漏洞的句子。
        </Misconception>
      </Section>

      <Section title="竞赛题精讲">
        <p className="font-medium">
          题 1（西尔维斯特-加莱定理）：平面上给定有限个点，它们<b>不全在同一条直线上</b>。
          求证：一定存在一条直线，恰好经过其中两个点。
        </p>
        <Reveal
          question="切入点：这题该盯住哪个极端对象？"
          hint="要找的是「直线」，但直线本身没有大小可比。有没有什么正的数量，是可以比大小的？"
        >
          直觉上会去找「点最少的直线」，但这条路不好走。真正管用的极端量藏在配对里：
          <b>点 P 到不经过它的直线 ℓ 的距离</b>。
          <br />
          先确认这样的配对确实存在：因为点不全共线，随便连两点成 ℓ，
          总有第三个点不在 ℓ 上。再确认<b>有限</b>：有限个点只能连出有限条直线，
          配对自然有限，所以正距离的最小值一定取得到。
          <br />
          取到最小的那一对 <TeX math="(P,\ell)" />，然后去证：ℓ 上不可能有三个点。
          手里的武器是「能造出更近的配对」，而最小性正好承受不了这一击。
        </Reveal>
        <Reveal
          question="完整解答"
          hint="垂足 Q 把 ℓ 分成两条闭半线，三个点两条半线 —— 抽屉原理登场。"
        >
          设点集为 <TeX math="S" />（有限、不全共线）。考虑全体配对{" "}
          <TeX math="(P,\ell)" />：<TeX math="P\in S" />，ℓ 是过 <TeX math="S" />{" "}
          中至少两点的直线，且 <TeX math="P\notin\ell" />。
          <br />
          <b>第一步（极端元素存在）。</b>由于 <TeX math="S" /> 不全共线，
          这样的配对至少有一个；<TeX math="S" /> 有限 ⇒ 直线有限 ⇒ 配对有限。
          于是可以取到使距离 <TeX math="d(P,\ell)" /> 最小的一对，记作{" "}
          <TeX math="(P,\ell)" />，记 <TeX math="d=d(P,\ell)>0" />。
          <br />
          <b>第二步（反设 ℓ 上有三点）。</b>设 <TeX math="A,B,C\in S" /> 都在 ℓ 上。
          设 <TeX math="Q" /> 是 <TeX math="P" /> 在 ℓ 上的垂足（<TeX math="Q" />{" "}
          未必属于 <TeX math="S" />）。<TeX math="Q" /> 把 ℓ 分成两条<b>闭</b>半线，
          三个点分进两条，必有两点落在同一条闭半线上；记为 <TeX math="B,C" />，
          且 <TeX math="QB\le QC" />，<TeX math="B\ne C" />。
          <br />
          <b>第三步（造出更近的配对）。</b>考虑点 <TeX math="B" /> 与直线{" "}
          <TeX math="PC" />。
          <br />
          (i) <TeX math="B\notin PC" />：否则直线 <TeX math="PC" /> 与 ℓ 有{" "}
          <TeX math="B,C" /> 两个不同公共点，必然重合，从而 <TeX math="P\in\ell" />，矛盾。
          <br />
          (ii) 由 <TeX math="QB\le QC" /> 且同侧知 <TeX math="B" /> 在线段{" "}
          <TeX math="QC" /> 上；又 <TeX math="Q\ne C" />（否则 <TeX math="B=Q=C" />）。
          点到直线 <TeX math="PC" /> 的距离沿线段 <TeX math="QC" /> 线性变化、
          在 <TeX math="C" /> 处为 0，故 <TeX math="d(B,PC)\le d(Q,PC)" />。
          而三角形 <TeX math="PQC" /> 在 <TeX math="Q" /> 处是直角，用两种方式算面积：
          <TeX block math="\tfrac12\,PQ\cdot QC=\tfrac12\,PC\cdot d(Q,PC)\;\Longrightarrow\; d(Q,PC)=\frac{PQ\cdot QC}{PC}" />
          由 <TeX math="PC^2=PQ^2+QC^2>QC^2" /> 得 <TeX math="PC>QC" />，所以{" "}
          <TeX math="d(Q,PC)<PQ=d" />。合起来{" "}
          <TeX math="d(B,PC)\le d(Q,PC)<d" />。
          <br />
          <b>第四步（矛盾）。</b>于是 <TeX math="(B,PC)" /> 是一个合法配对，
          距离却严格小于 <TeX math="d" />，与 <TeX math="(P,\ell)" /> 的最小性矛盾。
          所以 ℓ 上不可能有三个点。ℓ 上至少有两个点，于是<b>恰好两个</b>。证毕。
          <br />
          顺带一提：「不全共线」这个条件缺不得 —— 所有点排在一条直线上时，
          结论显然是假的，而证明的第一步（配对存在）也当场失效。
        </Reveal>

        <p className="font-medium mt-8">
          题 2（无穷递降）：求证方程 <TeX math="x^2+y^2=3z^2" /> 的整数解只有{" "}
          <TeX math="x=y=z=0" />。
        </p>
        <Reveal
          question="切入点：先做什么，再取哪个极端？"
          hint="等式右边有个 3。平方数除以 3 的余数只可能是几？"
        >
          两步走。<b>先模 3</b>：平方数模 3 只能是 0 或 1（
          <TeX math="0^2\equiv0,\;1^2\equiv1,\;2^2\equiv4\equiv1" />）。
          要让 <TeX math="x^2+y^2\equiv0\pmod 3" />，
          在 0+0、0+1、1+0、1+1 这四种组合里只有 <TeX math="0+0" /> 行得通，
          所以 <TeX math="3\mid x" /> 且 <TeX math="3\mid y" />。顺下去还能得到{" "}
          <TeX math="3\mid z" />。
          <br />
          <b>再取极端</b>：三个数全是 3 的倍数，说明每个非零解都能整体除以 3
          变成一个更小的非零解 —— 这正是无穷递降的形状。
          于是在所有非零解里取 <TeX math="x^2+y^2+z^2" /> <b>最小</b>的那个
          （它是正整数，非空正整数集必有最小元），再把它除以 3，就没退路了。
        </Reveal>
        <Reveal
          question="完整解答"
          hint="除以 3 之后，x²+y²+z² 变成了原来的几分之一？"
        >
          反设存在<b>非零</b>整数解。对每个非零解定义{" "}
          <TeX math="N=x^2+y^2+z^2" />，它是正整数。全体非零解的 <TeX math="N" />{" "}
          构成一个非空正整数集合，由良序性可取到最小的那个，设它由{" "}
          <TeX math="(x,y,z)" /> 达到。
          <br />
          <b>第一步。</b>模 3 看：平方数模 3 只能是 0 或 1，
          而 <TeX math="x^2+y^2=3z^2\equiv0\pmod 3" />，
          四种余数组合 <TeX math="(0,0),(0,1),(1,0),(1,1)" /> 对应的和是{" "}
          <TeX math="0,1,1,2" />，只有第一种是 0。故 <TeX math="3\mid x" /> 且{" "}
          <TeX math="3\mid y" />。
          <br />
          <b>第二步。</b>写 <TeX math="x=3u,\;y=3v" />，代入得{" "}
          <TeX math="9u^2+9v^2=3z^2" />，即 <TeX math="3(u^2+v^2)=z^2" />。
          于是 <TeX math="3\mid z^2" />；因为 3 是素数，所以{" "}
          <TeX math="3\mid z" />，写 <TeX math="z=3w" />。
          <br />
          <b>第三步。</b>代回：<TeX math="3(u^2+v^2)=9w^2" />，即{" "}
          <TeX block math="u^2+v^2=3w^2" />
          所以 <TeX math="(u,v,w)=(x/3,\,y/3,\,z/3)" /> 也是这个方程的整数解，
          而且仍然非零（<TeX math="(x,y,z)" /> 非零，除以 3 不会把它变成全零）。
          <br />
          <b>第四步（矛盾）。</b>它的 <TeX math="N" /> 值是{" "}
          <TeX math="u^2+v^2+w^2=\dfrac{x^2+y^2+z^2}{9}=\dfrac{N}{9}<N" />，
          比最小的还小 —— 与 <TeX math="N" /> 的最小性矛盾。
          <br />
          所以非零解不存在，方程只有 <TeX math="x=y=z=0" />。证毕。
          <br />
          <b>为什么必须先模 3。</b>光靠「取最小」什么也做不成：
          真正干活的是模 3 的结论「三个数同时被 3 整除」，
          它把一个解变成了一个规模只有九分之一的解。
          极端原理只是把这台缩小机器<b>指向了一个不能再缩的对象</b>。
          这也是所有递降题的分工：一半在算术，一半在极端。
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question="下面哪一句「取极端」是站得住脚的？"
          options={[
            {
              text: "在所有正实数中，取最小的那一个",
              correct: false,
              explain:
                "取不到。任何正实数 x 都有更小的正实数 x/2，而 0 不属于这个集合，所以它根本没有最小元。这种句子一写出来，整个证明就废了。",
            },
            {
              text: "平面上给定有限个点，在它们连出的所有线段中，取最长的那一条",
              correct: true,
              explain:
                "站得住。有限个点只能连出有限条线段，有限个正数一定有最大值（可能不唯一，取任意一条即可）。「有限」是这句话的通行证。",
            },
            {
              text: "在所有大于 √2 的有理数中，取最小的那一个",
              correct: false,
              explain:
                "取不到。√2 是无理数，任何大于它的有理数和它之间还塞得下别的有理数，所以永远没有「最小的那个」。有理数集合不是良序的。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              证明 <TeX math="x^2+y^2=3z^2" /> 只有零解时，我们「在所有非零解里取{" "}
              <TeX math="x^2+y^2+z^2" /> 最小的那个」。这一步凭什么合法？
            </>
          }
          options={[
            {
              text: "因为这个方程的解本来就只有有限个",
              correct: false,
              explain:
                "这正是要证的东西的一部分，不能拿来当理由（而且一般的丢番图方程解可以有无穷多个，比如 x²+y²=z² 就有无穷多组）。循环论证。",
            },
            {
              text: "因为 x²+y²+z² 是正整数，而任何非空的正整数集合都有最小元",
              correct: true,
              explain:
                "对。这就是良序性，也是所有无穷递降的地基。注意关键动作是把「解」这种不好比较的对象，翻译成 x²+y²+z² 这个正整数 —— 有了正整数，才有资格说「最小」。",
            },
            {
              text: "因为可以从 1 开始往上枚举，总会碰到第一个解",
              correct: false,
              explain:
                "枚举得到的是一个过程，不是一个已经存在的对象；而且如果一个解也没有，枚举永远不停。证明里我们需要的是「最小元存在」这个现成的事实，它由良序性直接给出，不依赖任何搜索过程。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          「证明的方法」教了反证法和归纳法，这一页教的是<b>在哪儿动手</b>——
          极端原理正是反证法的最佳搭档：反设提供条件，极端元素提供矛盾的落点。
          它和前面几页也是一伙的：不变量告诉你「什么不会变」，
          染色论证告诉你「怎么把对象分类」，极端原理告诉你「先看谁」。
          往后走，同余会给递降提供弹药（就像题 2 里的模 3），
          而费马当年正是用无穷递降证明了 <TeX math="x^4+y^4=z^4" /> 没有正整数解 ——
          那是通往费马大定理的第一块砖。真正的竞赛题里，这三样常常在同一道题里轮流上场。
        </p>
      </Section>
    </>
  );
}
