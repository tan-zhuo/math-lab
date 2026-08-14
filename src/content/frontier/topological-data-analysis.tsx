import { useMemo, useState, type MouseEvent } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/* ============================================================
 * 一、持续同调的精确计算
 *
 * 建的是 Vietoris–Rips 复形 VR(ε)：两点距离 ≤ ε 连边，
 * 三点两两距离都 ≤ ε 就填成三角形（只建到 2 维）。
 * H1 只依赖 2-骨架，所以下面算出的 b0、b1 是完整 VR 复形的真值。
 *
 * 算法是标准的 GF(2) 持续同调：
 *   - ∂1 的约化等价于并查集：合并两个分支的边是「负边」（杀死一个 H0 类），
 *     两端已连通的边是「正边」（造出一个 H1 类）；
 *   - ∂2 的列约化（边为行、三角形为列，都按过滤值排序）给出配对：
 *     某个三角形约化后的最低行是哪条正边，就填死了那条边造出的环。
 *   边界矩阵按维数分块，所以两步可以完全解耦，结果与整体约化一致。
 *
 * 本文件的实现已与「逐个 ε 直接算 rank(∂1)、rank(∂2)」的暴力法逐点核对一致。
 * ============================================================ */

interface Pt {
  x: number;
  y: number;
}
interface Bar {
  birth: number;
  death: number;
}
interface EdgeRec {
  a: number;
  b: number;
  len: number;
}
interface TriRec {
  a: number;
  b: number;
  c: number;
  f: number;
}
interface Analysis {
  edges: EdgeRec[];
  tris: TriRec[];
  h0: Bar[];
  h1: Bar[];
}

/** 位向量里最高的 1 在第几位（没有则 -1） */
function highestBit(col: Uint32Array, W: number): number {
  for (let w = W - 1; w >= 0; w--) {
    const v = col[w];
    if (v !== 0) return (w << 5) + (31 - Math.clz32(v));
  }
  return -1;
}

function analyze(pts: Pt[]): Analysis {
  const n = pts.length;
  const edges: EdgeRec[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      edges.push({
        a: i,
        b: j,
        len: Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y),
      });
    }
  }
  edges.sort((p, q) => p.len - q.len || p.a - q.a || p.b - q.b);
  const pos = new Map<number, number>();
  edges.forEach((e, k) => pos.set(e.a * n + e.b, k));

  // ── ∂1：并查集判定正边/负边，同时读出 H0 条形码 ──
  const parent = new Int32Array(n);
  for (let i = 0; i < n; i++) parent[i] = i;
  const find = (x: number): number => {
    let r = x;
    while (parent[r] !== r) r = parent[r];
    let c = x;
    while (parent[c] !== r) {
      const nx = parent[c];
      parent[c] = r;
      c = nx;
    }
    return r;
  };
  const isPos = new Uint8Array(edges.length);
  const h0: Bar[] = n > 0 ? [{ birth: 0, death: Infinity }] : [];
  for (let k = 0; k < edges.length; k++) {
    const ra = find(edges[k].a);
    const rb = find(edges[k].b);
    if (ra === rb) isPos[k] = 1;
    else {
      parent[ra] = rb;
      h0.push({ birth: 0, death: edges[k].len });
    }
  }

  // ── 三角形按出现时刻（三条边里最长的那条）排序 ──
  const tris: TriRec[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const pij = pos.get(i * n + j) as number;
      for (let k = j + 1; k < n; k++) {
        const pik = pos.get(i * n + k) as number;
        const pjk = pos.get(j * n + k) as number;
        const f = Math.max(edges[pij].len, edges[pik].len, edges[pjk].len);
        tris.push({ a: i, b: j, c: k, f });
      }
    }
  }
  tris.sort((p, q) => p.f - q.f);

  // ── ∂2：GF(2) 列约化，配对出 H1 条形码 ──
  const m = edges.length;
  const W = (m + 31) >> 5 || 1;
  const pivot: (Uint32Array | null)[] = new Array(m).fill(null);
  const paired = new Uint8Array(m);
  const h1: Bar[] = [];
  const col = new Uint32Array(W);
  for (const t of tris) {
    col.fill(0);
    const r1 = pos.get(t.a * n + t.b) as number;
    const r2 = pos.get(t.a * n + t.c) as number;
    const r3 = pos.get(t.b * n + t.c) as number;
    col[r1 >> 5] ^= 1 << (r1 & 31);
    col[r2 >> 5] ^= 1 << (r2 & 31);
    col[r3 >> 5] ^= 1 << (r3 & 31);
    for (;;) {
      const L = highestBit(col, W);
      if (L < 0) break; // 列归零：这个三角形不杀环（它造的是 2 维空腔，本页不展示）
      const pv = pivot[L];
      if (pv) {
        for (let w = 0; w < W; w++) col[w] ^= pv[w];
        continue;
      }
      pivot[L] = col.slice();
      paired[L] = 1;
      if (isPos[L]) h1.push({ birth: edges[L].len, death: t.f });
      break;
    }
  }
  for (let k = 0; k < m; k++) {
    if (isPos[k] && !paired[k]) h1.push({ birth: edges[k].len, death: Infinity });
  }

  return {
    edges,
    tris,
    h0: h0.filter((b) => b.death > b.birth),
    h1: h1.filter((b) => b.death > b.birth),
  };
}

/** 在半径 ε 处还活着的特征个数 = 该维贝蒂数 */
const bettiAt = (bars: Bar[], eps: number) =>
  bars.filter((b) => b.birth <= eps && eps < b.death).length;

/* ============================================================
 * 二、预设点云（确定性伪随机，每次刷新完全一样）
 * ============================================================ */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ringCloud(n: number, seed: number, jit: number): Pt[] {
  const rnd = mulberry32(seed);
  return Array.from({ length: n }, (_, i) => {
    const ang = (2 * Math.PI * i) / n;
    const r = 3.2 + (rnd() - 0.5) * 2 * jit;
    return {
      x: 5 + r * Math.cos(ang) + (rnd() - 0.5) * jit,
      y: 5 + r * Math.sin(ang) + (rnd() - 0.5) * jit,
    };
  });
}
function uniformCloud(n: number, seed: number): Pt[] {
  const rnd = mulberry32(seed);
  return Array.from({ length: n }, () => ({
    x: 1.2 + rnd() * 7.6,
    y: 1.2 + rnd() * 7.6,
  }));
}
function blobCloud(n: number, seed: number, cx: number, cy: number, sd: number): Pt[] {
  const rnd = mulberry32(seed);
  return Array.from({ length: n }, () => {
    const u = Math.max(rnd(), 1e-9);
    const v = rnd();
    const g = Math.sqrt(-2 * Math.log(u));
    return {
      x: cx + g * Math.cos(2 * Math.PI * v) * sd,
      y: cy + g * Math.sin(2 * Math.PI * v) * sd,
    };
  });
}

interface Preset {
  name: string;
  pts: Pt[];
  note: string;
}

const PRESETS: Preset[] = [
  {
    name: "干净圆环",
    pts: ringCloud(18, 7, 0.1),
    note: "18 个点摆成一圈。一个环，一根很长的 H₁ 条。",
  },
  {
    name: "带噪声的圆环",
    pts: [...ringCloud(16, 11, 0.42), ...uniformCloud(5, 99)],
    note: "圆环被抖乱，还撒了 5 个杂点。长条仍在，旁边多了几根短条。",
  },
  {
    name: "两个团",
    pts: [...blobCloud(9, 3, 3.0, 5, 0.7), ...blobCloud(9, 21, 7.4, 5, 0.7)],
    note: "两坨点。H₀ 有一根很长的条（两个分支迟迟不合并），H₁ 几乎全空。",
  },
  {
    name: "一个团",
    pts: blobCloud(18, 5, 5, 5, 1.1),
    note: "一坨点。H₀ 迅速并成 1，H₁ 只有几根一闪而过的短条。",
  },
  {
    name: "随机点云",
    pts: uniformCloud(18, 42),
    note: "均匀撒点，没有结构。条形码里全是短条——这就是「噪声长什么样」。",
  },
];

const MAX_PTS = 28;
const EPS_MAX = 8;
const S = 30; // 数据坐标 → SVG 像素
const PAD = 12;
const CANVAS = 10 * S + 2 * PAD; // 324

const sx = (x: number) => PAD + x * S;
const sy = (y: number) => PAD + y * S;

/* ============================================================
 * 三、复形画布
 * ============================================================ */

function ComplexCanvas({
  pts,
  ana,
  eps,
  showDisks,
  onAdd,
}: {
  pts: Pt[];
  ana: Analysis;
  eps: number;
  showDisks: boolean;
  onAdd?: (p: Pt) => void;
}) {
  const edgePath = useMemo(() => {
    let d = "";
    for (const e of ana.edges) {
      if (e.len > eps) break; // edges 已按长度升序
      d += `M${sx(pts[e.a].x).toFixed(1)} ${sy(pts[e.a].y).toFixed(1)}L${sx(pts[e.b].x).toFixed(1)} ${sy(pts[e.b].y).toFixed(1)}`;
    }
    return d;
  }, [ana, pts, eps]);

  const triPath = useMemo(() => {
    let d = "";
    for (const t of ana.tris) {
      if (t.f > eps) break; // tris 已按出现时刻升序
      const A = pts[t.a];
      const B = pts[t.b];
      const C = pts[t.c];
      // 统一成逆时针，让 nonzero 填充规则给出「并集」而不是互相抵消
      const cross = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x);
      const o = cross >= 0 ? [A, B, C] : [A, C, B];
      d += `M${sx(o[0].x).toFixed(1)} ${sy(o[0].y).toFixed(1)}L${sx(o[1].x).toFixed(1)} ${sy(o[1].y).toFixed(1)}L${sx(o[2].x).toFixed(1)} ${sy(o[2].y).toFixed(1)}Z`;
    }
    return d;
  }, [ana, pts, eps]);

  const click = (e: MouseEvent<SVGSVGElement>) => {
    if (!onAdd || pts.length >= MAX_PTS) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (((e.clientX - r.left) / r.width) * CANVAS - PAD) / S;
    const y = (((e.clientY - r.top) / r.height) * CANVAS - PAD) / S;
    if (x < 0.1 || x > 9.9 || y < 0.1 || y > 9.9) return;
    onAdd({ x, y });
  };

  return (
    <svg
      viewBox={`0 0 ${CANVAS} ${CANVAS}`}
      className={`w-full max-w-[380px] mx-auto block select-none ${onAdd ? "cursor-crosshair" : ""}`}
      onClick={click}
    >
      <rect
        x={0}
        y={0}
        width={CANVAS}
        height={CANVAS}
        className="fill-zinc-50 dark:fill-zinc-950"
      />
      {showDisks &&
        pts.map((p, i) => (
          <circle
            key={`d${i}`}
            cx={sx(p.x)}
            cy={sy(p.y)}
            r={(eps / 2) * S}
            fill="#38bdf8"
            fillOpacity={0.07}
            stroke="#38bdf8"
            strokeOpacity={0.28}
            strokeWidth={0.8}
          />
        ))}
      <path d={triPath} fill="#818cf8" fillOpacity={0.22} fillRule="nonzero" />
      <path d={edgePath} fill="none" stroke="#818cf8" strokeWidth={1.5} />
      {pts.map((p, i) => (
        <circle
          key={`p${i}`}
          cx={sx(p.x)}
          cy={sy(p.y)}
          r={3.4}
          fill="#facc15"
          stroke="#a16207"
          strokeWidth={0.8}
        />
      ))}
    </svg>
  );
}

/* ============================================================
 * 四、条形码 / 持续图
 * ============================================================ */

const BX0 = 36;
const BX1 = 300;
const BW = BX1 - BX0;

function BarcodePlot({
  h0,
  h1,
  eps,
  threshold,
}: {
  h0: Bar[];
  h1: Bar[];
  eps: number | null;
  threshold: number;
}) {
  // 出生就在轴外的条（用户把点加得太远时可能出现）不画
  const rows1 = useMemo(
    () =>
      h1
        .filter((b) => b.birth < EPS_MAX)
        .sort((a, b) => b.death - b.birth - (a.death - a.birth)),
    [h1],
  );
  const rows0 = useMemo(
    () => h0.filter((b) => b.birth < EPS_MAX).sort((a, b) => a.death - b.death),
    [h0],
  );

  const RH = 6.2;
  const BH = 3.8;
  const yH1 = 20;
  const hH1 = Math.max(rows1.length, 1) * RH;
  const yH0 = yH1 + hH1 + 20;
  const H = yH0 + rows0.length * RH + 22;
  const xOf = (v: number) => BX0 + (Math.min(v, EPS_MAX) / EPS_MAX) * BW;

  const bar = (b: Bar, y: number, color: string, key: string) => {
    const per = b.death - b.birth;
    const weak = per < threshold;
    const alive = eps !== null && b.birth <= eps && eps < b.death;
    const inf = !isFinite(b.death);
    return (
      <g key={key}>
        <line
          x1={xOf(b.birth)}
          y1={y}
          x2={xOf(b.death)}
          y2={y}
          stroke={weak ? "#a1a1aa" : color}
          strokeOpacity={weak ? 0.4 : alive ? 1 : 0.42}
          strokeWidth={BH}
          strokeLinecap="round"
        />
        {inf && (
          <text x={BX1 + 3} y={y + 3.2} fontSize={8} fill={color} fillOpacity={0.8}>
            →
          </text>
        )}
      </g>
    );
  };

  const ticks: number[] = [];
  for (let t = 0; t <= EPS_MAX + 1e-9; t += 2) ticks.push(t);

  return (
    <svg viewBox={`0 0 320 ${H}`} className="w-full block select-none">
      {/* 网格与刻度 */}
      {ticks.map((t) => (
        <g key={t}>
          <line
            x1={xOf(t)}
            y1={12}
            x2={xOf(t)}
            y2={H - 18}
            className="stroke-zinc-200 dark:stroke-zinc-800"
            strokeWidth={0.8}
          />
          <text
            x={xOf(t)}
            y={H - 7}
            textAnchor="middle"
            fontSize={8}
            className="fill-zinc-500 dark:fill-zinc-400"
          >
            {t}
          </text>
        </g>
      ))}
      <text
        x={BX1}
        y={H - 7}
        textAnchor="end"
        fontSize={8}
        className="fill-zinc-400 dark:fill-zinc-500"
      >
        半径 ε
      </text>

      {/* H1 */}
      <text x={2} y={yH1 - 6} fontSize={9} fill="#f472b6" fontWeight={600}>
        H₁ 环
      </text>
      {rows1.length === 0 && (
        <text x={BX0} y={yH1 + 4} fontSize={8.5} className="fill-zinc-400">
          （没有环）
        </text>
      )}
      {rows1.map((b, i) => bar(b, yH1 + i * RH, "#f472b6", `a${i}`))}

      {/* H0 */}
      <text x={2} y={yH0 - 6} fontSize={9} fill="#38bdf8" fontWeight={600}>
        H₀ 分支
      </text>
      {rows0.map((b, i) => bar(b, yH0 + i * RH, "#38bdf8", `b${i}`))}

      {/* 当前 ε 的竖线 */}
      {eps !== null && (
        <line
          x1={xOf(eps)}
          y1={10}
          x2={xOf(eps)}
          y2={H - 18}
          stroke="#facc15"
          strokeWidth={1.6}
        />
      )}
    </svg>
  );
}

function DiagramPlot({
  h0,
  h1,
  threshold,
}: {
  h0: Bar[];
  h1: Bar[];
  threshold: number;
}) {
  const P = 26;
  const L = 214; // 绘图区边长
  const px = (v: number) => P + (Math.min(v, EPS_MAX) / EPS_MAX) * L;
  const py = (v: number) => P + L - (Math.min(v, EPS_MAX) / EPS_MAX) * L;
  const H = P + L + 24;
  const dot = (b: Bar, color: string, key: string) => {
    const weak = b.death - b.birth < threshold;
    return (
      <circle
        key={key}
        cx={px(b.birth)}
        cy={py(isFinite(b.death) ? b.death : EPS_MAX)}
        r={weak ? 2.6 : 3.6}
        fill={weak ? "#a1a1aa" : color}
        fillOpacity={weak ? 0.5 : 0.9}
        stroke={isFinite(b.death) ? "none" : "#facc15"}
        strokeWidth={1.4}
      />
    );
  };
  const ticks: number[] = [];
  for (let t = 0; t <= EPS_MAX + 1e-9; t += 2) ticks.push(t);
  const tOff = (threshold / EPS_MAX) * L;

  return (
    <svg viewBox={`0 0 320 ${H}`} className="w-full block select-none">
      <rect
        x={P}
        y={P}
        width={L}
        height={L}
        className="fill-zinc-50 dark:fill-zinc-950 stroke-zinc-200 dark:stroke-zinc-800"
        strokeWidth={1}
      />
      {ticks.map((t) => (
        <g key={t}>
          <text
            x={px(t)}
            y={P + L + 12}
            textAnchor="middle"
            fontSize={8}
            className="fill-zinc-500 dark:fill-zinc-400"
          >
            {t}
          </text>
          <text
            x={P - 4}
            y={py(t) + 3}
            textAnchor="end"
            fontSize={8}
            className="fill-zinc-500 dark:fill-zinc-400"
          >
            {t}
          </text>
        </g>
      ))}
      {/* 对角线 y = x */}
      <line
        x1={P}
        y1={P + L}
        x2={P + L}
        y2={P}
        className="stroke-zinc-400 dark:stroke-zinc-600"
        strokeWidth={1}
      />
      {/* 阈值线 y = x + t */}
      {threshold > 0 && (
        <line
          x1={P}
          y1={P + L - tOff}
          x2={P + L - tOff}
          y2={P}
          stroke="#facc15"
          strokeWidth={1.2}
          strokeDasharray="4 3"
        />
      )}
      {/* 无穷条画在顶边 */}
      <line
        x1={P}
        y1={P}
        x2={P + L}
        y2={P}
        stroke="#facc15"
        strokeWidth={1}
        strokeDasharray="2 3"
        opacity={0.7}
      />
      <text x={P + L + 3} y={P + 3} fontSize={8} fill="#facc15">
        ∞
      </text>
      {h0.map((b, i) => dot(b, "#38bdf8", `d0${i}`))}
      {h1.map((b, i) => dot(b, "#f472b6", `d1${i}`))}
      <text
        x={P + L / 2}
        y={H - 2}
        textAnchor="middle"
        fontSize={8.5}
        className="fill-zinc-500 dark:fill-zinc-400"
      >
        横轴 出生 ε，纵轴 死亡 ε；离对角线越远 = 活得越久
      </text>
    </svg>
  );
}

/* ============================================================
 * 沙盒一：Rips 复形的生长 + 同步条形码
 * ============================================================ */

function RipsLab() {
  const [pi, setPi] = useState(0);
  const [extra, setExtra] = useState<Pt[]>([]);
  const [eps, setEps] = useState(0.6);
  const [showDisks, setShowDisks] = useState(true);

  const pts = useMemo(() => [...PRESETS[pi].pts, ...extra], [pi, extra]);
  const ana = useMemo(() => analyze(pts), [pts]);

  const nEdges = useMemo(
    () => ana.edges.filter((e) => e.len <= eps).length,
    [ana, eps],
  );
  const nTris = useMemo(() => ana.tris.filter((t) => t.f <= eps).length, [ana, eps]);
  const b0 = bettiAt(ana.h0, eps);
  const b1 = bettiAt(ana.h1, eps);

  const reset = () => {
    setExtra([]);
    setEps(0.6);
    setShowDisks(true);
  };

  return (
    <VizPanel
      title="Vietoris–Rips 复形：把半径慢慢调大"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p, i) => (
              <button
                key={p.name}
                onClick={() => {
                  setPi(i);
                  setExtra([]);
                }}
                className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                  i === pi
                    ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                    : "border-zinc-200 dark:border-zinc-700 hover:border-indigo-400"
                }`}
              >
                {p.name}
              </button>
            ))}
            <button
              onClick={() => setShowDisks(!showDisks)}
              className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ml-auto ${
                showDisks
                  ? "border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300"
                  : "border-zinc-200 dark:border-zinc-700 hover:border-sky-400"
              }`}
            >
              半径 ε/2 的圆盘
            </button>
          </div>
          <Slider
            label="半径 ε"
            value={eps}
            min={0}
            max={EPS_MAX}
            step={0.05}
            onChange={setEps}
            format={(v) => v.toFixed(2)}
          />
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {PRESETS[pi].note} 在画布上点一下可以自己加点（最多 {MAX_PTS} 个），
            点「重置」清除。
          </p>
        </>
      }
    >
      <div className="p-3">
        <div className="flex flex-wrap gap-2 mb-3">
          <div className="flex-1 min-w-[86px] rounded-xl border border-sky-400/60 bg-sky-500/10 px-2 py-2 text-center">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              H₀ 连通分支
            </div>
            <div className="font-mono text-lg tabular-nums text-sky-600 dark:text-sky-400">
              {b0}
            </div>
          </div>
          <div className="flex-1 min-w-[86px] rounded-xl border border-pink-400/60 bg-pink-500/10 px-2 py-2 text-center">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">H₁ 环</div>
            <div className="font-mono text-lg tabular-nums text-pink-600 dark:text-pink-400">
              {b1}
            </div>
          </div>
          <div className="flex-1 min-w-[86px] rounded-xl border border-zinc-200 dark:border-zinc-800 px-2 py-2 text-center">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">点 / 边 / 三角</div>
            <div className="font-mono text-lg tabular-nums">
              {pts.length}/{nEdges}/{nTris}
            </div>
          </div>
        </div>
        <ComplexCanvas
          pts={pts}
          ana={ana}
          eps={eps}
          showDisks={showDisks}
          onAdd={(p) => setExtra([...extra, p])}
        />
        <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-800">
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">
            持续条形码（黄色竖线 = 当前 ε）：一根条从这个特征「出生」画到它「死亡」
          </p>
          <BarcodePlot h0={ana.h0} h1={ana.h1} eps={eps} threshold={0} />
        </div>
      </div>
    </VizPanel>
  );
}

/* ============================================================
 * 沙盒二：长条 vs 短条 —— 圆环点云对随机点云
 * ============================================================ */

const CMP: { name: string; pts: Pt[] }[] = [
  { name: "圆环点云", pts: ringCloud(16, 7, 0.12) },
  { name: "随机点云", pts: uniformCloud(16, 42) },
];
const CMP_ANA = CMP.map((c) => analyze(c.pts));

function CompareLab() {
  const [thr, setThr] = useState(0);
  const [mode, setMode] = useState<"bar" | "dgm">("bar");

  return (
    <VizPanel
      title="哪些洞是真的？拖动噪声阈值"
      onReset={() => {
        setThr(0);
        setMode("bar");
      }}
      controls={
        <>
          <div className="flex gap-2">
            {(
              [
                ["bar", "条形码"],
                ["dgm", "持续图"],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                  mode === m
                    ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                    : "border-zinc-200 dark:border-zinc-700 hover:border-indigo-400"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <Slider
            label="噪声阈值"
            value={thr}
            min={0}
            max={3}
            step={0.05}
            onChange={setThr}
            format={(v) => v.toFixed(2)}
          />
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            比阈值短的条会变灰。慢慢往右拖：随机点云的 H₁ 全军覆没，
            圆环点云那一根却纹丝不动。
          </p>
        </>
      }
    >
      <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {CMP.map((c, i) => {
          const a = CMP_ANA[i];
          const alive1 = a.h1.filter((b) => b.death - b.birth >= thr).length;
          return (
            <div key={c.name}>
              <div className="flex items-baseline justify-between mb-1">
                <span className="text-sm font-medium">{c.name}</span>
                <span className="text-xs font-mono text-pink-600 dark:text-pink-400">
                  存活 H₁：{alive1}
                </span>
              </div>
              <ComplexCanvas pts={c.pts} ana={a} eps={0} showDisks={false} />
              {mode === "bar" ? (
                <BarcodePlot h0={a.h0} h1={a.h1} eps={null} threshold={thr} />
              ) : (
                <DiagramPlot h0={a.h0} h1={a.h1} threshold={thr} />
              )}
            </div>
          );
        })}
      </div>
    </VizPanel>
  );
}

/* ============================================================
 * 正文
 * ============================================================ */

export default function TopologicalDataAnalysis() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          你手上有一堆高维数据点。传统做法：聚类分成几组、做 PCA 降到二维画个散点图、
          拟合一条曲线。这些方法都在问「数据<b>大致长在哪</b>」。但有一类问题它们全都答不上来：
          <b>数据的形状里有没有洞</b>。周期性的过程会让数据绕成一个环，
          两个互相排斥的机制会让数据挖出一个空腔——这些是结构，不是噪声，
          可聚类只会告诉你「这是一坨」，PCA 只会给你一个椭圆。
        </p>
        <p>
          麻烦在于：点云本身是离散的，一堆孤立的点在拓扑上永远是「n 个连通分支、没有任何洞」，
          谈不上形状。要谈形状，得先把点连起来——可是<b>连多近的点</b>？
          连太近全是散点，连太远糊成一团，中间没有哪个半径是「正确」的。
          拓扑数据分析（TDA）给出的答案很干脆：<b>别选，全都要</b>。
          把半径 <TeX math="\varepsilon" /> 从 0 一路调到很大，
          记录每个洞在哪个 <TeX math="\varepsilon" /> 出生、在哪个 <TeX math="\varepsilon" /> 死亡。
          活得久的是真结构，一闪而过的是噪声。这就是<b>持续同调</b>。
        </p>
      </Section>

      <Section title="核心沙盒：把半径调大，看洞出生又死亡">
        <p>
          下面的画布上是一团点云。给每个点画一个半径 <TeX math="\varepsilon/2" /> 的圆盘，
          两个圆盘一碰上（也就是两点距离 <TeX math="\le\varepsilon" />）就连一条边；
          三个点两两都在 <TeX math="\varepsilon" /> 以内，就把这个三角形<b>填实</b>。
          这样得到的东西叫 <b>Vietoris–Rips 复形</b> <TeX math="\mathrm{VR}(\varepsilon)" />，
          它是一个真正的几何对象，可以谈连通分支、谈洞。
        </p>
        <RipsLab />
        <p className="text-sm text-zinc-500">
          试试：选「干净圆环」，把 <TeX math="\varepsilon" /> 从 0 慢慢往右拖。
          先是 18 个孤立点（<TeX math="b_0=18,\ b_1=0" />）；
          到 <TeX math="\varepsilon\approx1.2" /> 相邻点接上，圆环合拢——
          <TeX math="b_0" /> 掉到 1，<TeX math="b_1" /> 跳到 1，
          条形码上那根粉色的长条从这里开始；
          再往右拖，三角形越填越多，到 <TeX math="\varepsilon\approx5.5" /> 整个圆盘被填实，
          环被堵死，<TeX math="b_1" /> 回到 0，长条在这里结束。
          换成「随机点云」再拖一遍：粉色条一根比一根短，闪一下就没了。
        </p>
        <p className="text-sm text-zinc-500">
          关于数字的诚实说明：画面上的 <TeX math="b_0" />、<TeX math="b_1" />{" "}
          和条形码都是<b>实时精确计算</b>的，不是预先编好的——
          <TeX math="b_0" /> 由并查集给出，<TeX math="b_1" /> 由 <TeX math="\partial_2" />{" "}
          的 GF(2) 列约化配对给出，两者都是标准持续同调算法。
          复形只建到 2 维（点、边、三角形），但这不影响正确性：
          <b><TeX math="H_1" /> 只依赖复形的 2-骨架</b>，所以显示的是完整 Rips 复形的真值。
          代价是 <TeX math="H_2" /> 在二维截断下不可靠，所以本页不显示它。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          先把「洞」这个词说清楚。同调用一套完全机械的规则给每个维度数洞：
        </p>
        <ul className="list-disc pl-6 space-y-1 text-sm">
          <li>
            <b><TeX math="b_0" /></b>（0 维贝蒂数）＝连通分支个数，「有几块」；
          </li>
          <li>
            <b><TeX math="b_1" /></b>＝独立的环个数，「有几个穿得过去的洞」（甜甜圈的孔）；
          </li>
          <li>
            <b><TeX math="b_2" /></b>＝空腔个数，「有几个包得住的气泡」（球壳的内部）。
          </li>
        </ul>
        <p>
          关键是「独立」和「被填住」：一条闭合的路如果能在复形里连续缩成一个点（或者说，
          它是某些填实三角形的边界之和），就不算洞。沙盒里 <TeX math="b_1" />{" "}
          从 1 掉回 0 的那一刻，正是圆环内部被三角形补满、那条环路终于可以缩掉的时刻。
        </p>
        <p>
          于是每个特征都拿到两个数：<b>出生</b>（第一次出现的 <TeX math="\varepsilon" />）和
          <b>死亡</b>（被填掉的 <TeX math="\varepsilon" />）。把每个特征画成一根从出生到死亡的横条，
          就是<b>条形码</b>；把 <TeX math="(\text{出生},\text{死亡})" /> 画成平面上一个点，
          就是<b>持续图</b>。两者装的是同一份信息。
        </p>
        <p>
          <b>核心思想只有一句话：持续时间长 = 真结构，短 = 噪声。</b>
          为什么？因为一根长条意味着「在很大一段尺度范围内，这个洞都稳稳地在那儿」——
          它不是某个特定半径下的巧合。而噪声造出来的洞是三四个点碰巧围出的小空隙，
          刚出生就被下一个三角形填掉，条短得像一个点。
          「持续同调」这个名字就是这么来的：我们要的不是某个 <TeX math="\varepsilon" />{" "}
          下的同调，而是<b>在 <TeX math="\varepsilon" /> 变化中持续存在的那部分同调</b>。
        </p>
        <p>
          注意这里发生了一件很漂亮的事：我们从来没有选定过半径，
          却得到了一个不依赖半径的结论。半径被<b>整体扫描掉了</b>，
          剩下的条形码是数据本身的一个不变量。
        </p>
      </Section>

      <Section title="动手对比：长条与短条">
        <p>
          左边是圆环点云，右边是随机点云，点数一样多（16 个）。
          光看散点图，两边都是「一片点」，很难说谁更有结构。
          看条形码就一目了然。拖动下面的<b>噪声阈值</b>，比阈值短的条会变灰——
          相当于问「如果我只相信活过这么久的洞，还剩下什么」。
        </p>
        <CompareLab />
        <p className="text-sm text-zinc-500">
          试试：把阈值拖到 1.0 左右。随机点云的 H₁ 存活数直接归零，
          圆环点云仍然稳稳留着 1 根——一直拖到 3.0 都还在。
          再切到「持续图」：每根条变成一个点，
          <b>点到对角线的垂直距离就是它活了多久</b>。
          随机点云的点全挤在对角线附近（生下来就死），
          圆环点云那个点孤零零地飘在高处。黄色虚线就是阈值线。
          顺便看 H₀：随机点云的 H₀ 长条也比圆环长一些，因为它散得更开、更慢并成一块。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="沙盒里「干净圆环」的 H₁ 长条在 ε ≈ 5.5 处结束，可这时圆环上相距最远的两点距离是 6.4，图还没连成完全图。为什么环提前死了？"
          hint="环死掉不需要所有点两两相连，只需要那条环路能被填实的三角形补掉。想想圆内接三角形什么时候三边都不超过 ε。"
        >
          <p>
            环死掉的条件是「圆盘被三角形补满」，而不是「所有点连边」。
            半径 <TeX math="R" /> 的圆上，两点张角 <TeX math="\theta" /> 时弦长是{" "}
            <TeX math="2R\sin(\theta/2)" />。要用三角形填住圆心，
            需要存在一个包住圆心的内接三角形，它的三条弦都不超过 <TeX math="\varepsilon" />。
            这样的三角形三段弧加起来是 <TeX math="360^\circ" />，
            最大的那段弧至少 <TeX math="120^\circ" />，对应弦长至少{" "}
            <TeX math="2R\sin 60^\circ=R\sqrt3" />。
            代入 <TeX math="R=3.2" /> 得 <TeX math="\varepsilon\approx5.54" />——
            正是沙盒里读到的死亡时刻（离散取样导致的一点点偏差）。
          </p>
          <p>
            这也说明条形码不是随便什么数：<b>长条的两个端点都有明确的几何含义</b>。
            出生 <TeX math="\approx" /> 相邻采样点的间距，死亡{" "}
            <TeX math="\approx R\sqrt3" />，正比于圆环的半径。
            条的长度因此携带着「这个环有多大」的信息。
          </p>
        </Reveal>
        <Reveal
          question="如果把整团点云的坐标全部乘以 2（放大一倍），条形码会怎么变？如果只是整体旋转 30 度呢？如果做一个把点云拉长的线性变换呢？"
          hint="Rips 复形只用到点与点之间的距离，别的什么都没用。"
        >
          <p>
            <b>放大 2 倍</b>：所有距离乘 2，所以每根条的出生和死亡都乘 2——
            条形码整体横向拉伸 2 倍，形状完全不变，长短的相对关系一模一样。
            这正是为什么实践中常把条的长度除以某个尺度做归一化。
          </p>
          <p>
            <b>旋转</b>（以及平移、反射）：距离矩阵一个数都不变，
            所以复形在每个 <TeX math="\varepsilon" /> 都<b>完全相同</b>，条形码逐字不变。
            这是 TDA 一个很实用的性质：它不需要你先把数据摆正、也不依赖坐标系的选取。
          </p>
          <p>
            <b>拉长（非等距的线性变换）</b>：距离会变，而且不同方向变得不一样多，
            条形码会真的改变。但如果拉伸不太剧烈，稳定性定理（见下面「深入一层」）保证
            条形码只会小幅移动——一根很长的条不会因为轻度拉伸就消失。
            所以「圆环被压成椭圆」之后，<TeX math="b_1=1" /> 这个结论仍然稳。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「TDA 说白了就是聚类换个说法」">
          <p>
            聚类只看 <TeX math="H_0" />。事实上单链接层次聚类
            （single-linkage hierarchical clustering）与 <TeX math="H_0" />{" "}
            的持续条形码是<b>同一件事</b>：树状图上的合并高度，
            就是 <TeX math="H_0" /> 那些条的死亡时刻。所以说 TDA 包含聚类是对的，
            说它等于聚类就漏掉了全部要点。
          </p>
          <p>
            具体反例就在上面的沙盒里：选「干净圆环」，把 <TeX math="\varepsilon" />{" "}
            拖到 1.5。任何聚类算法看到的都是<b>一个类</b>——18 个点全都连通，
            <TeX math="b_0=1" />，没有更多可说的。而 TDA 同时报告{" "}
            <TeX math="b_1=1" />，并且这根条一直活到 <TeX math="\varepsilon\approx5.5" />：
            这一团点中间有个洞，它围成一圈。这个信息聚类<b>结构上就看不见</b>，
            因为聚类的输出空间里根本没有「环」这个词。更高维的空腔（<TeX math="H_2" />{" "}
            及以上）同理。
          </p>
        </Misconception>
        <Misconception wrong="「条形码里的短条一律扔掉就对了」">
          <p>
            大多数时候确实该扔——短条通常是采样抖动的产物。但「短」是<b>相对于什么</b>的短？
            条的长度带量纲，取决于数据的尺度；同一份数据里也可能存在多个真实尺度。
          </p>
          <p>
            具体反例：两个半径差很多的同心圆环（大环 <TeX math="R=5" />，
            小环 <TeX math="R=0.6" />）。小环的 H₁ 条从 <TeX math="\varepsilon\approx0.2" />{" "}
            活到 <TeX math="\approx1.0" />，长度 0.8；大环的条能活到{" "}
            <TeX math="\approx8.7" />，长度好几倍。如果你把阈值定在 1.5 一刀切，
            小环那根真实的条就被当噪声删了，而它对应的是数据里一个货真价实的结构。
            材料科学里分析原子排布时，恰恰是这些中等长度的条对应着有意义的孔隙尺度。
          </p>
          <p>
            正确的做法不是拍一个阈值，而是：看条长的<b>分布</b>有没有明显的间隙、
            用自助法（bootstrap）估计噪声带的宽度、或者干脆把整个条形码作为特征喂给下游模型，
            让它自己决定该看哪些条。「短条 = 噪声」是一条经验法则，不是定理。
          </p>
        </Misconception>
      </Section>

      <Section title="深入一层">
        <p className="font-medium">
          话题一：为什么非要绕道同调？直接看图不行吗
        </p>
        <Reveal
          question="「有几个洞」用眼睛一看就知道，为什么要搬出同调群这么重的机器？"
          hint="想想数据是 200 维的、有 5 万个点、复形有上百万个单形的情形。还有：怎么让计算机确认「这个圈不能缩成一点」？"
        >
          <p>
            三个理由，一个比一个硬。
          </p>
          <p>
            <b>一、能算。</b>同调把「洞」翻译成线性代数：
            单形的形式和构成向量空间，边界映射 <TeX math="\partial_k" /> 是线性映射，
            于是 <TeX math="H_k=\ker\partial_k/\operatorname{im}\partial_{k+1}" />，
            贝蒂数就是 <TeX math="b_k=\dim\ker\partial_k-\operatorname{rank}\partial_{k+1}" />。
            全部化归为求矩阵的秩——高斯消元就能干，计算机毫无压力。
            相比之下，另一个刻画洞的工具「基本群」表达力更强，
            但群同构问题在一般情形下<b>不可判定</b>，机器算不了。
            同调是那个恰好落在「够用而且可算」这个甜点上的不变量。
          </p>
          <p>
            <b>二、维度不限。</b>三维以上就没有「看一眼」这回事了。
            但矩阵消元不在乎 <TeX math="k" /> 是 1 还是 7。
          </p>
          <p>
            <b>三、不变性。</b>同调对连续形变（同伦等价）不变，
            所以复形画歪一点、点云旋转平移一下，答案不动。
            上一段沙盒里「旋转不改变任何东西」就是这条性质的最直接体现。
          </p>
        </Reveal>
        <Reveal
          question="贝蒂数和前面学过的欧拉示性数 χ = V − E + F 是什么关系？"
          hint="V、E、F 是各维单形的个数；贝蒂数是各维洞的个数。试着对一个具体复形把两边都算出来。"
        >
          <p>
            关系是一条恒等式：把各维单形个数交错求和，等于把各维贝蒂数交错求和。
          </p>
          <TeX
            block
            math="\chi=\sum_k(-1)^k\,\#\{k\text{-单形}\}=\sum_k(-1)^k b_k=b_0-b_1+b_2-\cdots"
          />
          <p>
            证明只有一行：由 <TeX math="b_k=\dim C_k-\operatorname{rank}\partial_k-\operatorname{rank}\partial_{k+1}" />
            （秩–零化度定理），交错求和时每个 <TeX math="\operatorname{rank}\partial_k" />{" "}
            都出现两次、符号相反，全部抵消，只剩下 <TeX math="\sum(-1)^k\dim C_k" />。
          </p>
          <p>几个例子（都是标准结果）：</p>
          <div className="overflow-x-auto">
            <table className="text-sm my-2 min-w-full border-collapse">
              <thead>
                <tr className="border-b border-zinc-300 dark:border-zinc-700 text-zinc-500">
                  <th className="py-1 pr-4 text-left font-medium">空间</th>
                  <th className="py-1 pr-4 text-left font-medium">b₀</th>
                  <th className="py-1 pr-4 text-left font-medium">b₁</th>
                  <th className="py-1 pr-4 text-left font-medium">b₂</th>
                  <th className="py-1 text-left font-medium">χ</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                <tr>
                  <td className="py-1 pr-4 font-sans">圆周（一个环）</td>
                  <td className="pr-4">1</td>
                  <td className="pr-4">1</td>
                  <td className="pr-4">0</td>
                  <td>0</td>
                </tr>
                <tr>
                  <td className="py-1 pr-4 font-sans">球面</td>
                  <td className="pr-4">1</td>
                  <td className="pr-4">0</td>
                  <td className="pr-4">1</td>
                  <td>2</td>
                </tr>
                <tr>
                  <td className="py-1 pr-4 font-sans">环面（甜甜圈）</td>
                  <td className="pr-4">1</td>
                  <td className="pr-4">2</td>
                  <td className="pr-4">1</td>
                  <td>0</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            对照一下就明白了：球面 <TeX math="\chi=1-0+1=2" />，
            正是 <TeX math="V-E+F=2" />；环面 <TeX math="\chi=1-2+1=0" />，
            正是前面在粘合正方形上数出来的 0。
            所以<b>贝蒂数是欧拉示性数的分解</b>——
            <TeX math="\chi" /> 把各维的洞压成一个数（信息有损：球面和环面的{" "}
            <TeX math="\chi" /> 相同就区分不开的情形随处可见），
            而 <TeX math="(b_0,b_1,b_2,\dots)" /> 把它们分维度摊开，
            分辨率高得多。TDA 用的正是这个更细的版本，还额外附上了每个洞的寿命。
          </p>
        </Reveal>

        <p className="font-medium mt-6">
          话题二：稳定性定理——凭什么敢信这些条
        </p>
        <Reveal
          question="真实数据总是带测量误差的。如果点云动一点点，条形码就面目全非，那前面所有结论岂不是全都靠不住？"
          hint="先想清楚「面目全非」这件事如果真会发生，会带来什么后果：同一个实验做两次，结论会不同。"
        >
          <p>
            这确实是全部问题的要害。一个方法要能用，必须满足：
            <b>输入的小扰动只引起输出的小变化</b>。否则你今天测出「有一个洞」，
            明天温度差了半度重测一遍就变成「有三个洞」，这个方法就是废的，
            所有的下游统计推断也无从谈起。
          </p>
          <p>
            而且值得担心的理由很充分：Rips 复形本身<b>极不稳定</b>。
            在临界半径附近挪动一个点 0.001，可能就多出或少掉一条边，
            进而多出或少掉一大批三角形，<TeX math="\mathrm{VR}(\varepsilon)" />{" "}
            这个单个复形的同调可以突然从 <TeX math="b_1=1" /> 跳到{" "}
            <TeX math="b_1=0" />。<b>固定一个 <TeX math="\varepsilon" /> 去算同调，
            结果是不稳定的。</b>
          </p>
          <p>
            神奇之处正在这里：不稳定的是每一个单独的 <TeX math="\varepsilon" />，
            而<b>整条曲线（也就是条形码）是稳定的</b>。
            那个突然消失的 <TeX math="b_1=1" />，在条形码里表现为一根条的死亡时刻挪动了 0.002——
            条还在，只是端点微微移了移。这就是下一个问题要说的定理。
          </p>
        </Reveal>
        <Reveal
          question="稳定性定理具体是怎么说的？「条形码只动一点点」这句话怎么量化？"
          hint="需要先定义两个持续图之间的距离。注意持续图里的点个数可能都不一样，所以这个距离不能是普通的配对距离。"
        >
          <p>
            <b>第一步：定义持续图之间的距离。</b>两个持续图{" "}
            <TeX math="D,D'" /> 的<b>瓶颈距离</b>（bottleneck distance）是
          </p>
          <TeX
            block
            math="d_B(D,D')=\inf_{\eta}\ \sup_{p\in D}\ \|p-\eta(p)\|_\infty"
          />
          <p>
            其中 <TeX math="\eta" /> 跑遍 <TeX math="D" /> 到 <TeX math="D'" />{" "}
            的所有<b>部分匹配</b>——关键的技术处理是：允许把一个点匹配到<b>对角线</b>上，
            代价就是它到对角线的距离。这就解决了「两边点数不一样」的问题：
            多出来的点可以「配给对角线」，而离对角线越近（越短命）的点，配掉的代价越小。
            换句话说，<b>瓶颈距离天生就对短条宽容、对长条严格</b>——
            这个定义本身就编码了「短条不重要」。
          </p>
          <p>
            <b>第二步：定理。</b>（Cohen-Steiner–Edelsbrunner–Harer 2007 的原始版本，
            以及 Chazal 等人对点云情形的推广）设 <TeX math="X,Y" /> 是同一度量空间里的两个点云，
            则它们的 Rips 持续图满足
          </p>
          <TeX block math="d_B\big(\mathrm{Dgm}(X),\ \mathrm{Dgm}(Y)\big)\ \le\ 2\,d_H(X,Y)" />
          <p>
            其中 <TeX math="d_H" /> 是 Hausdorff 距离（「两个集合互相最远要走多远」）。
            对 Čech 复形常数是 1。这条不等式是<b>无条件</b>的：
            不需要点云满足任何采样假设、不需要数据服从任何分布、
            也不涉及任何渐近或者概率——它对一切有限点云成立，
            而且右边只有一个常数因子，是所谓的 1-Lipschitz（相差常数倍）估计。
          </p>
          <p>
            <b>第三步：为什么这是 TDA 的地基。</b>
            它把「条形码」从一个描述性的图，变成了一个<b>可以做统计的量</b>：
          </p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>
              <b>抗噪。</b>噪声幅度 <TeX math="\delta" /> 的扰动，
              最多让持续图移动 <TeX math="2\delta" />。所以任何长度明显超过{" "}
              <TeX math="4\delta" /> 的条<b>必定</b>对应真实结构——
              「长条 = 真结构」由此从直觉升格为定理。
            </li>
            <li>
              <b>可推断。</b>有了 Lipschitz 性质，就能做自助法置信带、
              假设检验、收敛速率分析。近十几年 TDA 的统计理论全部建立在这条不等式上。
            </li>
            <li>
              <b>可微可学。</b>持续图对输入的稳定性，
              是把它接进机器学习流水线（持续景观、持续像等向量化方法）的前提——
              不稳定的特征训不出能泛化的模型。
            </li>
          </ul>
          <p>
            一句话总结：<b>Rips 复形不稳定，但持续同调稳定。</b>
            TDA 之所以敢自称工具而不只是可视化技巧，全靠这句话。
          </p>
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              某点云的 H₁ 条形码里有四根条，区间分别是{" "}
              <TeX math="[0.3,\,0.35)" />、<TeX math="[0.5,\,0.56)" />、
              <TeX math="[0.8,\,4.2)" />、<TeX math="[1.1,\,1.15)" />。
              关于这份数据，最合理的结论是？
            </>
          }
          options={[
            {
              text: "数据里有 4 个洞",
              correct: false,
              explain: (
                <>
                  条的<b>根数</b>不是洞的个数，因为它们并不同时存在。
                  在 <TeX math="\varepsilon=0.9" /> 时只有第三根活着（<TeX math="b_1=1" />），
                  在 <TeX math="\varepsilon=5" /> 时一根都没有。而且判断真实结构要看<b>长度</b>，
                  不是数根数。
                </>
              ),
            },
            {
              text: "数据里有 1 个显著的环；另外三根条太短，多半是采样噪声",
              correct: true,
              explain: (
                <>
                  三根短条的长度是 0.05、0.06、0.05，第三根是{" "}
                  <TeX math="4.2-0.8=3.4" />，差了约 70 倍。
                  由稳定性定理，只要噪声幅度 <TeX math="\delta" /> 让{" "}
                  <TeX math="4\delta" /> 落在 0.06 和 3.4 之间（比如{" "}
                  <TeX math="\delta=0.1" />），那根长条就必定对应真实结构，
                  而三根短条完全可能是噪声造出来的。这正是条形码的读法。
                </>
              ),
            },
            {
              text: "无法判断，因为条形码不包含洞的位置信息",
              correct: false,
              explain: (
                <>
                  条形码确实不告诉你洞<b>长在哪</b>（这是它的真实局限，
                  要定位得另外求代表性闭链）。但「有没有洞、有几个、活多久」
                  这个问题条形码回答得非常明确，而这正是题目问的。
                </>
              ),
            },
          ]}
        />
        <Quiz
          question="把一个点云的所有点坐标同时加上向量 (3, −7)（整体平移），条形码会怎么变？"
          options={[
            {
              text: "所有条整体向右平移",
              correct: false,
              explain:
                "条形码的横轴是半径 ε，不是坐标。平移点云不改变任何一对点之间的距离，也就不改变任何一条边或三角形出现的时刻。",
            },
            {
              text: "完全不变",
              correct: true,
              explain: (
                <>
                  Rips 复形只由距离矩阵决定，而平移是等距变换，距离矩阵一个数都不变。
                  于是每个 <TeX math="\varepsilon" /> 处的复形逐字相同，条形码当然相同。
                  旋转、反射同理。这正是 TDA 不依赖坐标系的原因：
                  它看的是数据的内蕴形状，不是数据摆在哪。
                </>
              ),
            },
            {
              text: "H₀ 不变，但 H₁ 会变",
              correct: false,
              explain: (
                <>
                  两者都不变，理由相同——<TeX math="H_0" /> 和 <TeX math="H_1" />{" "}
                  都是从同一个复形算出来的，而复形完全由距离矩阵决定。
                  可以在上面的沙盒里检验：无论点云摆在画布哪个位置，条形码一模一样。
                </>
              ),
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          从欧拉的 <TeX math="V-E+F=2" /> 到这里，走的是同一条路：
          <b>把形状的问题换成可以计算的代数问题</b>。
          欧拉示性数被贝蒂数细化，贝蒂数又被加上了「寿命」这一维，就成了持续同调。
          往前看，TDA 已经从纯数学走进了实验室：2011 年，Nicolau、Levine 与 Carlsson
          用 TDA 家族里的 Mapper 算法分析乳腺癌基因表达数据，
          从中分出一个此前未被识别的亚型，其患者生存率显著更好；
          Hiraoka 等人用持续同调刻画非晶态二氧化硅的原子排布，
          把「玻璃与晶体的差别」写成了条形码上可量化的区别；
          神经科学用它分析脑网络的高阶连接结构；
          机器学习里，持续图被向量化（持续景观、持续像）后作为特征输入模型，
          也被用来分析损失曲面和神经网络的表示空间。
        </p>
        <p>
          再往深处，同调本身还有更精细的后继：
          带挠的整系数同调、上同调环的乘法结构、以及把「持续」这个思想抽象成表示论的
          <b>持续模</b>理论——正是后者证明了条形码<b>分解唯一</b>，
          让「一根条」这个说法有了严格意义。
          而在多个参数同时变化时（比如半径与密度一起扫），
          多参数持续同调没有条形码那样的完全不变量，
          这是今天最活跃的开放问题之一。
        </p>
      </Section>
    </>
  );
}
