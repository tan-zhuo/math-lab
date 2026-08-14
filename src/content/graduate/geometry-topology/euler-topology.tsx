import { useMemo, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/* ============================================================
 * 数据：五个正多面体的 Schlegel 图（平面图表示）
 * 约定：faces[0] 永远是「外面」那个面（被摊开的面）。
 * ============================================================ */

type Pt = [number, number];

const deg2rad = (d: number) => (d * Math.PI) / 180;
/** 极坐标转 SVG 坐标（y 轴向下，所以取负让 90° 在正上方） */
const pt = (r: number, aDeg: number): Pt => [
  r * Math.cos(deg2rad(aDeg)),
  -r * Math.sin(deg2rad(aDeg)),
];
const ring = (n: number, r: number, startDeg: number): Pt[] =>
  Array.from({ length: n }, (_, k) => pt(r, startDeg + (360 / n) * k));

interface Solid {
  name: string;
  /** 每面 p 边形，每顶点 q 条棱 */
  pq: [number, number];
  vertices: Pt[];
  edges: [number, number][];
  faces: number[][];
}

function tetrahedron(): Solid {
  const vertices: Pt[] = [...ring(3, 100, 90), [0, 0]];
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 0], [0, 3], [1, 3], [2, 3],
  ];
  const faces: number[][] = [[0, 1, 2], [0, 1, 3], [1, 2, 3], [2, 0, 3]];
  return { name: "正四面体", pq: [3, 3], vertices, edges, faces };
}

function cube(): Solid {
  const vertices: Pt[] = [...ring(4, 100, 45), ...ring(4, 45, 45)];
  const edges: [number, number][] = [];
  for (let k = 0; k < 4; k++) {
    const k1 = (k + 1) % 4;
    edges.push([k, k1], [4 + k, 4 + k1], [k, 4 + k]);
  }
  const faces: number[][] = [[0, 1, 2, 3], [4, 5, 6, 7]];
  for (let k = 0; k < 4; k++) {
    const k1 = (k + 1) % 4;
    faces.push([k, k1, 4 + k1, 4 + k]);
  }
  return { name: "正方体", pq: [4, 3], vertices, edges, faces };
}

function octahedron(): Solid {
  // 外三角 0-2（90°/210°/330°），内三角 3-5（30°/150°/270°）
  const vertices: Pt[] = [...ring(3, 100, 90), ...ring(3, 48, 30)];
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 0],
    [3, 4], [4, 5], [5, 3],
    [0, 3], [0, 4], [1, 4], [1, 5], [2, 5], [2, 3],
  ];
  const faces: number[][] = [
    [0, 1, 2], [3, 4, 5],
    [0, 1, 4], [1, 2, 5], [2, 0, 3],
    [3, 4, 0], [4, 5, 1], [5, 3, 2],
  ];
  return { name: "正八面体", pq: [3, 4], vertices, edges, faces };
}

function dodecahedron(): Solid {
  // 四圈各 5 个顶点：A 0-4，B 5-9，C 10-14，D 15-19
  const vertices: Pt[] = [
    ...ring(5, 100, 90), ...ring(5, 66, 90),
    ...ring(5, 44, 126), ...ring(5, 22, 126),
  ];
  const edges: [number, number][] = [];
  for (let k = 0; k < 5; k++) {
    const k1 = (k + 1) % 5;
    edges.push(
      [k, k1],                       // 外圈
      [k, 5 + k],                    // A-B 径向
      [5 + k, 10 + k],               // B-C
      [5 + k, 10 + (k + 4) % 5],     // B-C(前一个)
      [10 + k, 15 + k],              // C-D 径向
      [15 + k, 15 + k1],             // 内圈
    );
  }
  const faces: number[][] = [[0, 1, 2, 3, 4]];
  for (let k = 0; k < 5; k++) {
    const k1 = (k + 1) % 5;
    faces.push([k, k1, 5 + k1, 10 + k, 5 + k]);
    faces.push([15 + k, 15 + k1, 10 + k1, 5 + k1, 10 + k]);
  }
  faces.push([15, 16, 17, 18, 19]);
  return { name: "正十二面体", pq: [5, 3], vertices, edges, faces };
}

function icosahedron(): Solid {
  // 外三角 A 0-2，六边形圈 H 3-8，内三角 C 9-11
  const vertices: Pt[] = [
    ...ring(3, 100, 90), ...ring(6, 58, 90), ...ring(3, 26, 30),
  ];
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 0],
    [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 3],
    [9, 10], [10, 11], [11, 9],
    [0, 8], [0, 3], [0, 4], [1, 4], [1, 5], [1, 6], [2, 6], [2, 7], [2, 8],
    [9, 7], [9, 8], [9, 3], [10, 3], [10, 4], [10, 5], [11, 5], [11, 6], [11, 7],
  ];
  const faces: number[][] = [
    [0, 1, 2],
    [0, 1, 4], [1, 2, 6], [2, 0, 8],
    [0, 8, 3], [0, 3, 4], [1, 4, 5], [1, 5, 6], [2, 6, 7], [2, 7, 8],
    [9, 7, 8], [9, 8, 3], [10, 3, 4], [10, 4, 5], [11, 5, 6], [11, 6, 7],
    [9, 10, 3], [10, 11, 5], [11, 9, 7],
    [9, 10, 11],
  ];
  return { name: "正二十面体", pq: [3, 5], vertices, edges, faces };
}

const SOLIDS: Solid[] = [
  tetrahedron(), cube(), octahedron(), dodecahedron(), icosahedron(),
];

/** 外面那个面的中心点画在图形下方，用绕行的三次贝塞尔虚线连到外圈顶点 */
const OUTER_CENTER: Pt = [0, 148];
function outerFaceCurve(v: Pt): string {
  const av = (Math.atan2(-v[1], v[0]) * 180) / Math.PI;
  let d = ((((av - 270) % 360) + 540) % 360) - 180; // 归一化到 (-180, 180]
  if (d <= -179.9) d = 180;
  const c1 = pt(170, 270 + d / 3);
  const c2 = pt(170, 270 + (2 * d) / 3);
  const f = (n: number) => n.toFixed(1);
  return `M ${f(OUTER_CENTER[0])} ${f(OUTER_CENTER[1])} C ${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(v[0])} ${f(v[1])}`;
}

/* ============================================================
 * 沙盒一：V - E + F 计数器 + 细分
 * ============================================================ */

function CountBox({
  label, now, before, accent,
}: {
  label: string; now: number; before?: number; accent?: boolean;
}) {
  return (
    <div
      className={`flex-1 min-w-[72px] rounded-xl border px-2 py-2 text-center ${
        accent
          ? "border-indigo-400/60 bg-indigo-500/10"
          : "border-zinc-200 dark:border-zinc-800"
      }`}
    >
      <div className="text-xs text-zinc-500 dark:text-zinc-400">{label}</div>
      <div className="font-mono text-lg tabular-nums">
        {before !== undefined && (
          <span className="text-sm text-zinc-400 dark:text-zinc-500 mr-1">
            {before} →
          </span>
        )}
        {now}
      </div>
    </div>
  );
}

function EulerCounterLab() {
  const [idx, setIdx] = useState(1);
  const [sub, setSub] = useState(false);
  const s = SOLIDS[idx];

  const V = s.vertices.length;
  const E = s.edges.length;
  const F = s.faces.length;
  // 细分：每个面（含外面）加中心点，与该面所有顶点相连
  const sV = V + F;
  const sE = 3 * E; // E + sum(面的边数) = E + 2E
  const sF = 2 * E; // sum(面的边数)

  const centroids = useMemo(
    () =>
      s.faces.slice(1).map((f) => {
        let cx = 0, cy = 0;
        for (const vi of f) {
          cx += s.vertices[vi][0];
          cy += s.vertices[vi][1];
        }
        return [cx / f.length, cy / f.length] as Pt;
      }),
    [s],
  );

  const reset = () => { setIdx(1); setSub(false); };

  return (
    <VizPanel
      title="Schlegel 图上数 V、E、F"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            {SOLIDS.map((solid, i) => (
              <button
                key={solid.name}
                onClick={() => { setIdx(i); setSub(false); }}
                className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                  i === idx
                    ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                    : "border-zinc-200 dark:border-zinc-700 hover:border-indigo-400"
                }`}
              >
                {solid.name}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSub(!sub)}
              className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                sub
                  ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "border-zinc-200 dark:border-zinc-700 hover:border-emerald-400"
              }`}
            >
              {sub ? "撤销细分" : "细分：每个面加中心点并三角化"}
            </button>
            <span className="text-xs text-zinc-500">
              当前：{s.name}，每面 {s.pq[0]} 边形，每顶点 {s.pq[1]} 条棱
            </span>
          </div>
        </>
      }
    >
      <div className="p-4">
        <div className="flex gap-2 flex-wrap mb-3">
          <CountBox label="V 顶点" now={sub ? sV : V} before={sub ? V : undefined} />
          <CountBox label="E 棱" now={sub ? sE : E} before={sub ? E : undefined} />
          <CountBox label="F 面" now={sub ? sF : F} before={sub ? F : undefined} />
          <CountBox label="V − E + F" now={2} accent />
        </div>
        <svg viewBox="-178 -145 356 322" className="w-full max-w-md mx-auto block">
          {/* 细分：外面那个面的中心点（画在图外）与它的边界顶点 */}
          {sub && (
            <g>
              {s.faces[0].map((vi) => (
                <path
                  key={vi}
                  d={outerFaceCurve(s.vertices[vi])}
                  fill="none"
                  stroke="#34d399"
                  strokeWidth={1}
                  strokeDasharray="4 4"
                  opacity={0.8}
                />
              ))}
              <circle cx={OUTER_CENTER[0]} cy={OUTER_CENTER[1]} r={3.2} fill="#34d399" />
              <text
                x={0}
                y={166}
                textAnchor="middle"
                fontSize={10}
                className="fill-zinc-500 dark:fill-zinc-400"
              >
                「外面」那个面的中心点（虚线绕到图外与它相连）
              </text>
            </g>
          )}
          {/* 细分：有界面的中心点与辐条 */}
          {sub &&
            centroids.map((c, i) => (
              <g key={i}>
                {s.faces[i + 1].map((vi) => (
                  <line
                    key={vi}
                    x1={c[0]}
                    y1={c[1]}
                    x2={s.vertices[vi][0]}
                    y2={s.vertices[vi][1]}
                    stroke="#34d399"
                    strokeWidth={1}
                    opacity={0.65}
                  />
                ))}
                <circle cx={c[0]} cy={c[1]} r={2.4} fill="#34d399" />
              </g>
            ))}
          {/* 原有的棱与顶点 */}
          {s.edges.map(([a, b], i) => (
            <line
              key={i}
              x1={s.vertices[a][0]}
              y1={s.vertices[a][1]}
              x2={s.vertices[b][0]}
              y2={s.vertices[b][1]}
              stroke="#818cf8"
              strokeWidth={1.7}
            />
          ))}
          {s.vertices.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={3.4} fill="#facc15" stroke="#a16207" strokeWidth={0.7} />
          ))}
        </svg>
        {sub && (
          <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 text-center">
            细分规则下 V′ = V + F，E′ = 3E，F′ = 2E，于是
            V′ − E′ + F′ = (V + F) − 3E + 2E = V − E + F。三个数全变了，差一点没变。
          </p>
        )}
      </div>
    </VizPanel>
  );
}

/* ============================================================
 * 沙盒二：柯尼斯堡七桥 + 一笔画判定器
 * ============================================================ */

interface WalkVert { x: number; y: number; label: string; cap: string; tx: number; anchor: "start" | "end" }
interface WalkEdge { a: number; b: number; bow: number }
interface WalkGraph {
  name: string;
  verts: WalkVert[];
  edges: WalkEdge[];
  stuckNote: string;
  intro: string;
}

const GRAPHS: WalkGraph[] = [
  {
    name: "柯尼斯堡七桥",
    intro: "4 块陆地、7 座桥。先点一个圆点作起点，再依次点相邻的边过桥。",
    stuckNote: "卡住了。这不是路线选得不好——下面的度数分析会说明：这张图怎么走都会卡住。点「重置」可以再试。",
    verts: [
      { x: 185, y: 44, label: "A", cap: "北岸", tx: 24, anchor: "start" },
      { x: 185, y: 208, label: "B", cap: "南岸", tx: 24, anchor: "start" },
      { x: 92, y: 126, label: "C", cap: "岛", tx: -24, anchor: "end" },
      { x: 300, y: 126, label: "D", cap: "东区", tx: 24, anchor: "start" },
    ],
    edges: [
      { a: 0, b: 2, bow: 26 },
      { a: 0, b: 2, bow: -26 },
      { a: 1, b: 2, bow: 26 },
      { a: 1, b: 2, bow: -26 },
      { a: 0, b: 3, bow: 0 },
      { a: 1, b: 3, bow: 0 },
      { a: 2, b: 3, bow: 0 },
    ],
  },
  {
    name: "开口信封",
    intro: "对照组：这张图可以一笔画。想想该从哪个点出发。",
    stuckNote: "卡住了。提示：恰有两个奇度点（下面两个角，度都是 3），一笔画必须从其中一个出发、在另一个结束。",
    verts: [
      { x: 115, y: 210, label: "P", cap: "左下", tx: -24, anchor: "end" },
      { x: 255, y: 210, label: "Q", cap: "右下", tx: 24, anchor: "start" },
      { x: 115, y: 110, label: "R", cap: "左上", tx: -24, anchor: "end" },
      { x: 255, y: 110, label: "S", cap: "右上", tx: 24, anchor: "start" },
      { x: 185, y: 40, label: "T", cap: "顶点", tx: 26, anchor: "start" },
    ],
    edges: [
      { a: 0, b: 1, bow: 0 },
      { a: 0, b: 2, bow: 0 },
      { a: 1, b: 3, bow: 0 },
      { a: 2, b: 3, bow: 0 },
      { a: 0, b: 3, bow: 0 },
      { a: 1, b: 2, bow: 0 },
      { a: 2, b: 4, bow: 0 },
      { a: 3, b: 4, bow: 0 },
    ],
  },
];

function edgeGeom(g: WalkGraph, e: WalkEdge) {
  const A = g.verts[e.a];
  const B = g.verts[e.b];
  const mx = (A.x + B.x) / 2;
  const my = (A.y + B.y) / 2;
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  return {
    d: `M ${A.x} ${A.y} Q ${mx + nx * e.bow} ${my + ny * e.bow} ${B.x} ${B.y}`,
    lx: mx + (nx * e.bow) / 2,
    ly: my + (ny * e.bow) / 2,
  };
}

function BridgeWalkLab() {
  const [gi, setGi] = useState(0);
  const g = GRAPHS[gi];
  const [order, setOrder] = useState<(number | null)[]>(() =>
    GRAPHS[0].edges.map(() => null),
  );
  const [cur, setCur] = useState<number | null>(null);
  const [start, setStart] = useState<number | null>(null);
  const [msg, setMsg] = useState("先点一个圆点选择起点。");

  const degrees = useMemo(() => {
    const d = g.verts.map(() => 0);
    for (const e of g.edges) { d[e.a]++; d[e.b]++; }
    return d;
  }, [g]);
  const oddVerts = degrees
    .map((d, i) => (d % 2 === 1 ? g.verts[i].label : null))
    .filter((x): x is string => x !== null);
  const walkedCount = order.filter((o) => o !== null).length;

  const resetWalk = (graphIdx: number) => {
    setOrder(GRAPHS[graphIdx].edges.map(() => null));
    setCur(null);
    setStart(null);
    setMsg("先点一个圆点选择起点。");
  };

  const clickVertex = (i: number) => {
    if (walkedCount > 0) return; // 已经上路，起点不能改，重置后再换
    setStart(i);
    setCur(i);
    setMsg(`从 ${g.verts[i].label}（${g.verts[i].cap}）出发。点与它相连的边开始走。`);
  };

  const clickEdge = (i: number) => {
    const e = g.edges[i];
    if (order[i] !== null) { setMsg("这条边已经走过了，每条边只能走一次。"); return; }
    if (cur === null) { setMsg("先点一个圆点选择起点。"); return; }
    if (e.a !== cur && e.b !== cur) {
      setMsg("只能走与当前位置（黄色圆点）相连的边。");
      return;
    }
    const next = e.a === cur ? e.b : e.a;
    const newOrder = order.slice();
    newOrder[i] = walkedCount + 1;
    setOrder(newOrder);
    setCur(next);
    if (newOrder.every((o) => o !== null)) {
      setMsg(`成功！${g.edges.length} 条边一笔走完——这是一条欧拉路径。注意你的起点和终点正是两个奇度点。`);
      return;
    }
    const stuck = g.edges.every(
      (ed, j) => newOrder[j] !== null || (ed.a !== next && ed.b !== next),
    );
    setMsg(stuck ? g.stuckNote : "");
  };

  return (
    <VizPanel
      title="一笔画判定器：每条边恰走一次"
      onReset={() => resetWalk(gi)}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            {GRAPHS.map((gr, i) => (
              <button
                key={gr.name}
                onClick={() => { setGi(i); resetWalk(i); }}
                className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                  i === gi
                    ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                    : "border-zinc-200 dark:border-zinc-700 hover:border-indigo-400"
                }`}
              >
                {gr.name}
              </button>
            ))}
            <span className="text-xs text-zinc-500 ml-auto font-mono">
              已走 {walkedCount} / {g.edges.length} 条
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {g.intro} 奇度顶点：{oddVerts.length} 个
            {oddVerts.length > 0 ? `（${oddVerts.join("、")}）` : ""}。
            判据：连通图存在一笔画路线 ⇔ 奇度顶点恰有 0 或 2 个。
          </p>
        </>
      }
    >
      <div className="p-2">
        <svg viewBox="0 0 380 250" className="w-full max-w-lg mx-auto block select-none">
          {g.edges.map((e, i) => {
            const geo = edgeGeom(g, e);
            const walked = order[i] !== null;
            const candidate =
              !walked && cur !== null && (e.a === cur || e.b === cur);
            return (
              <g key={i} className="cursor-pointer" onClick={() => clickEdge(i)}>
                <path
                  d={geo.d}
                  fill="none"
                  className={
                    walked
                      ? "stroke-emerald-500"
                      : candidate
                        ? "stroke-indigo-400"
                        : "stroke-zinc-400 dark:stroke-zinc-600"
                  }
                  strokeWidth={walked ? 3.2 : candidate ? 2.6 : 1.8}
                  strokeDasharray={candidate ? "6 3" : undefined}
                />
                {/* 加宽的透明命中区 */}
                <path d={geo.d} fill="none" stroke="transparent" strokeWidth={16} />
                {walked && (
                  <g>
                    <circle cx={geo.lx} cy={geo.ly} r={8} fill="#34d399" />
                    <text
                      x={geo.lx}
                      y={geo.ly + 3.5}
                      textAnchor="middle"
                      fontSize={10}
                      fontWeight={700}
                      fill="#064e3b"
                    >
                      {order[i]}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
          {g.verts.map((v, i) => {
            const isCur = cur === i;
            const odd = degrees[i] % 2 === 1;
            return (
              <g key={i} className="cursor-pointer" onClick={() => clickVertex(i)}>
                {start === i && (
                  <circle cx={v.x} cy={v.y} r={18} fill="none" strokeDasharray="3 3" className="stroke-yellow-500" />
                )}
                <circle
                  cx={v.x}
                  cy={v.y}
                  r={14}
                  className={
                    isCur
                      ? "fill-yellow-400 stroke-yellow-600"
                      : "fill-zinc-200 dark:fill-zinc-700 stroke-zinc-400 dark:stroke-zinc-500 hover:fill-zinc-300 dark:hover:fill-zinc-600"
                  }
                  strokeWidth={1.5}
                />
                <text
                  x={v.x}
                  y={v.y + 4.5}
                  textAnchor="middle"
                  fontSize={13}
                  fontWeight={700}
                  className={isCur ? "fill-zinc-900" : "fill-zinc-700 dark:fill-zinc-200"}
                  style={{ pointerEvents: "none" }}
                >
                  {v.label}
                </text>
                <text
                  x={v.x + v.tx}
                  y={v.y - 2}
                  textAnchor={v.anchor}
                  fontSize={10}
                  className="fill-zinc-500 dark:fill-zinc-400"
                >
                  {v.cap}
                </text>
                <text
                  x={v.x + v.tx}
                  y={v.y + 10}
                  textAnchor={v.anchor}
                  fontSize={10}
                  fontWeight={600}
                  className={odd ? "fill-rose-500" : "fill-sky-500"}
                >
                  度 {degrees[i]}{odd ? "（奇）" : "（偶）"}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="px-3 pb-1 text-sm min-h-10 text-zinc-600 dark:text-zinc-300">{msg}</p>
      </div>
    </VizPanel>
  );
}

/* ============================================================
 * 静态示意：亏格与欧拉示性数
 * ============================================================ */

function GenusStrip() {
  const stroke = { fill: "none", strokeWidth: 2.4 } as const;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4 text-center">
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3">
        <svg viewBox="0 0 140 100" className="w-full max-w-[170px] mx-auto">
          <circle cx={70} cy={50} r={38} className="stroke-indigo-400" {...stroke} />
          <ellipse cx={70} cy={50} rx={38} ry={11} className="stroke-indigo-400/50" strokeDasharray="4 3" fill="none" strokeWidth={1.4} />
        </svg>
        <div className="text-sm mt-1">球面：<TeX math="g=0,\ \chi=2" /></div>
      </div>
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3">
        <svg viewBox="0 0 140 100" className="w-full max-w-[170px] mx-auto">
          <ellipse cx={70} cy={50} rx={46} ry={34} className="stroke-pink-400" {...stroke} />
          <ellipse cx={70} cy={50} rx={15} ry={9} className="stroke-pink-400" {...stroke} />
        </svg>
        <div className="text-sm mt-1">环面：<TeX math="g=1,\ \chi=0" /></div>
      </div>
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3">
        <svg viewBox="0 0 140 100" className="w-full max-w-[170px] mx-auto">
          <rect x={8} y={22} width={124} height={56} rx={28} className="stroke-emerald-400" {...stroke} />
          <ellipse cx={45} cy={50} rx={13} ry={8} className="stroke-emerald-400" {...stroke} />
          <ellipse cx={95} cy={50} rx={13} ry={8} className="stroke-emerald-400" {...stroke} />
        </svg>
        <div className="text-sm mt-1">双环面：<TeX math="g=2,\ \chi=-2" /></div>
      </div>
    </div>
  );
}

/* ============================================================
 * 正文
 * ============================================================ */

export default function EulerTopology() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          几何学量长度、角度、曲率；但有一类性质对这些全都不敏感——把立方体的角磨圆、把球面捏成土豆，
          「有几个洞」「怎么连在一起」纹丝不动。研究这类<b>在连续变形下不变的性质</b>，就是拓扑学。
          问题是：变形有无穷多种，怎么可能对「所有变形」都说得上话？
        </p>
        <p>
          答案是找<b>不变量</b>：一个数，只要两个形状能互相变过去，它就必须相等。
          欧拉在 1750 年的信里报告了第一个这样的数：任何凸多面体的顶点数 V、棱数 E、面数 F 满足{" "}
          <TeX math="V-E+F=2" />。这个看似小学奥数的等式，是整个代数拓扑的起点——
          它第一次表明：<b>组合计数可以探测形状的整体结构</b>。
        </p>
      </Section>

      <Section title="核心沙盒：V − E + F 计数器">
        <p>
          下面把五个正多面体压平成 <b>Schlegel 图</b>：在多面体表面挖掉一个面，
          把剩下的表面摊开在平面上。这一步本身就是拓扑操作——摊开只是连续变形，
          顶点、棱、面的关联关系一点没变。唯一要记住的账：<b>被挖掉的那个面变成了图形「外面」的无界区域</b>，
          数 F 时要把它算上。
        </p>
        <EulerCounterLab />
        <p className="text-sm text-zinc-500">
          试试：切换五个多面体，V、E、F 各不相同，但 V − E + F 永远是 2。再点「细分」——
          正二十面体的棱从 30 条暴涨到 90 条，可那个差还是 2。这就是「不变量」三个字的手感：
          它不依赖你怎么把曲面切成小块，只依赖曲面本身。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          拓扑里的「相同」叫<b>同胚</b>：存在双向连续的一一对应。直观口诀是
          <b>「橡皮泥变形：随便拉伸压扁，但不许撕开、不许粘合」</b>。
          立方体、四面体、土豆、球面互相都同胚；甜甜圈和咖啡杯同胚（杯柄的洞对应甜甜圈的洞）；
          但球面和甜甜圈不同胚——要变过去必须打洞或粘合。
        </p>
        <p>
          怎么<b>证明</b>不同胚？不能逐一排除无穷多种变形，只能拿不变量说话。
          细分实验给出了关键机制：<TeX math="V-E+F" /> 不依赖于你选哪个多面体、怎么加密网格——
          任何两个画在同一曲面上的「地图」都可以过渡到公共加细，而每一步细分都不改变这个交错和。
          所以它根本不是多面体的属性，而是<b>背后那张曲面的属性</b>，记作欧拉示性数{" "}
          <TeX math="\chi" />。同胚的曲面 <TeX math="\chi" /> 必然相等。
        </p>
        <p>
          对闭的可定向曲面，形状由「洞的个数」——<b>亏格</b> <TeX math="g" />——决定，而
          <TeX math="\ \chi = 2-2g" />：
        </p>
        <GenusStrip />
        <p>
          于是「球面与环面不同胚」这个看似要检查无穷多种变形的命题，被一次减法终结：
          <TeX math="2 \neq 0" />。这就是代数拓扑的基本套路——把「形状问题」翻译成「代数问题」。
        </p>
      </Section>

      <Section title="动手操作：柯尼斯堡七桥">
        <p>
          与欧拉公式同源的另一颗种子：柯尼斯堡城的普雷格尔河上有 7 座桥，
          市民想找一条<b>每座桥恰好过一次</b>的散步路线。欧拉 1736 年的解法开创了图论——
          他先做了一步彻底的拓扑抽象：陆地缩成点，桥缩成线，河的宽窄、桥的长短全部无关。
        </p>
        <BridgeWalkLab />
        <p className="text-sm text-zinc-500">
          试试：在七桥图上多试几个起点，感受一下「怎么走都差一口气」；
          然后切到「开口信封」，从一个度为 3 的角出发，把 8 条边一笔走完。
        </p>
        <p>
          判据的证明只有一句话：一笔画经过中间某点时，必然「进一条边、出一条边」成对消耗，
          所以<b>除起点和终点外，每个顶点的度数必须是偶数</b>。奇度点至多容纳 2 个（起点与终点）。
          七桥图的 4 个顶点度数是 3、3、5、3——4 个奇度点，无解。这是历史上第一次
          <b>用不变量证明「不存在」</b>：不是没找到路线,而是路线在数学上不可能存在。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="Schlegel 图里为什么必须把「外面」的无界区域也算作一个面？不算行不行？"
          hint="想想压平之前它是什么。球面去掉一个点（或一个开面）之后同胚于什么？"
        >
          压平的过程是：在球面（多面体表面）上挖掉一个面的内部，剩下的带边曲面同胚于平面上的圆盘，
          于是整张地图摊在了平面上——<b>被挖掉的那个面正好变成无界区域</b>。
          不算它，你数的就不是球面上的地图而是圆盘上的地图，公式会变成{" "}
          <TeX math="V-E+F=1" />（圆盘的欧拉示性数是 1）。两种说法都对，但对象不同：
          「多面体的 F」天然包含所有面，所以平面图版本的欧拉公式必须把无界面计入，2 才守恒。
        </Reveal>
        <Reveal
          question="在环面（甜甜圈表面）上画一张地图，V − E + F 会是多少？能构造一个具体例子算一算吗？"
          hint="把环面看成一个正方形，左右两边粘起来、上下两边粘起来。在正方形上画 m 行 n 列的方格网。"
        >
          答案是 <TeX math="0" />，与 <TeX math="\chi=2-2g" /> 在 <TeX math="g=1" /> 时一致。
          具体算：在粘合正方形上画 <TeX math="m\times n" /> 方格网。粘合之后每行每列首尾相接，
          于是 <TeX math="V=mn" />（每个格点恰一次）、<TeX math="E=2mn" />（横棱 mn 条 + 竖棱 mn 条）、
          <TeX math="F=mn" />（每个小方格），交错和 <TeX math="mn-2mn+mn=0" />。
          注意这同时说明「<TeX math="V-E+F=2" />」不是逻辑恒等式——它是<b>球面</b>的专属性质，
          换一张曲面，这个数就换成那张曲面自己的 <TeX math="\chi" />。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「拓扑不变量能区分一切形状：χ 相同就是同一个形状」">
          方向反了。不变量给出的是<b>必要条件</b>：同胚 ⇒ <TeX math="\chi" /> 相等；
          逆命题一般不成立。反例：环面与克莱因瓶的 <TeX math="\chi" /> 都是 0，
          但一个可定向、一个不可定向，绝不同胚。更极端的：一个点和一个圆盘的{" "}
          <TeX math="\chi" /> 都是 1，连维数都不同。闭可定向曲面恰好被 <TeX math="\chi" />{" "}
          完全分类是个幸运的特例；一般情形下，不变量相等只说明「还没被区分开」，
          于是拓扑学家不断制造更强的不变量——同调群、基本群、示性类——层层加密的「指纹」。
        </Misconception>
        <Misconception wrong="「七桥问题走不通，只是还没找对路线，多试试总能成」">
          不可能成，这是<b>硬障碍</b>而非运气。任何一条走完全部 7 座桥的路线，
          都会让每个中间顶点的度数被「进出成对」地消耗成偶数，奇度顶点只能当起点或终点，至多 2 个。
          而七桥图有 4 个奇度顶点（度数 3、3、5、3）——不管你聪明到什么程度、尝试多少万次，
          都改变不了这四个奇数。这正是不变量论证的威力：把「搜索所有路线」这种无穷任务，
          压缩成一次数奇偶。上面的沙盒里你每次卡住，本质上都是在同一堵墙上撞。
        </Misconception>
      </Section>

      <Section title="研究生难题精讲">
        <p>
          两道经典证明题，都只用一件武器：<TeX math="V-E+F=2" />。先自己想思路，再逐层展开。
        </p>

        <p className="font-medium">
          题 1（正多面体的分类）设 <TeX math="P" /> 是凸正多面体：每个面都是正{" "}
          <TeX math="p" /> 边形，每个顶点恰有 <TeX math="q" /> 条棱相交（
          <TeX math="p,q\ge 3" />）。证明 <TeX math="(p,q)" /> 恰有五组可能，
          从而正多面体恰有五种组合类型。
        </p>
        <Reveal
          question="证明思路是什么？"
          hint="V、E、F 三个量不独立：试着用「数对子」（double counting）把它们都用 E 表示，再塞进欧拉公式。"
        >
          <p>
            两次双重计数：数「(面, 该面上的棱)」对子，每面贡献 <TeX math="p" /> 条、
            每条棱恰属于 2 个面，得 <TeX math="pF=2E" />；数「(顶点, 过它的棱)」对子，
            每顶点贡献 <TeX math="q" /> 条、每条棱有 2 个端点，得 <TeX math="qV=2E" />。
            于是 V 和 F 都能用 E 表示，代入欧拉公式后 E 也被 <TeX math="(p,q)" /> 锁死，
            剩下的只是一个关于 <TeX math="1/p+1/q" /> 的不等式枚举。
          </p>
        </Reveal>
        <Reveal question="完整证明" hint="代入后除以 2E，观察 1/p + 1/q 必须严格大于 1/2。">
          <p>
            由 <TeX math="pF=2E,\ qV=2E" /> 得 <TeX math="V=\tfrac{2E}{q},\ F=\tfrac{2E}{p}" />。
            凸多面体表面同胚于球面，欧拉公式成立：
          </p>
          <TeX block math="\frac{2E}{q}-E+\frac{2E}{p}=2 \;\Longrightarrow\; \frac{1}{p}+\frac{1}{q}=\frac{1}{2}+\frac{1}{E}" />
          <p>
            （两边除以 <TeX math="2E" /> 并整理。）因为 <TeX math="E\ge 1" />，右边严格大于{" "}
            <TeX math="\tfrac12" />，所以 <TeX math="\tfrac1p+\tfrac1q>\tfrac12" />。
            若 <TeX math="p\ge 4" /> 且 <TeX math="q\ge 4" />，则{" "}
            <TeX math="\tfrac1p+\tfrac1q\le\tfrac12" />，矛盾——故 <TeX math="p,q" /> 中至少一个等于 3。
          </p>
          <p>
            若 <TeX math="p=3" />：<TeX math="\tfrac1q>\tfrac12-\tfrac13=\tfrac16" />，即{" "}
            <TeX math="q<6" />，故 <TeX math="q\in\{3,4,5\}" />。对称地，若 <TeX math="q=3" /> 则{" "}
            <TeX math="p\in\{3,4,5\}" />。合并得五组解，且每组解的{" "}
            <TeX math="E" /> 由 <TeX math="\tfrac1E=\tfrac1p+\tfrac1q-\tfrac12" /> 唯一确定，
            V、F 随之确定：
          </p>
          <div className="overflow-x-auto">
            <table className="text-sm my-2 min-w-full border-collapse">
              <thead>
                <tr className="border-b border-zinc-300 dark:border-zinc-700 text-zinc-500">
                  <th className="py-1 pr-4 text-left font-medium">(p, q)</th>
                  <th className="py-1 pr-4 text-left font-medium">E</th>
                  <th className="py-1 pr-4 text-left font-medium">V</th>
                  <th className="py-1 pr-4 text-left font-medium">F</th>
                  <th className="py-1 text-left font-medium">名称</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                <tr><td className="py-1 pr-4">(3, 3)</td><td className="pr-4">6</td><td className="pr-4">4</td><td className="pr-4">4</td><td className="font-sans">正四面体</td></tr>
                <tr><td className="py-1 pr-4">(4, 3)</td><td className="pr-4">12</td><td className="pr-4">8</td><td className="pr-4">6</td><td className="font-sans">正方体</td></tr>
                <tr><td className="py-1 pr-4">(3, 4)</td><td className="pr-4">12</td><td className="pr-4">6</td><td className="pr-4">8</td><td className="font-sans">正八面体</td></tr>
                <tr><td className="py-1 pr-4">(5, 3)</td><td className="pr-4">30</td><td className="pr-4">20</td><td className="pr-4">12</td><td className="font-sans">正十二面体</td></tr>
                <tr><td className="py-1 pr-4">(3, 5)</td><td className="pr-4">30</td><td className="pr-4">12</td><td className="pr-4">20</td><td className="font-sans">正二十面体</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            以上证明了<b>至多</b>五种；五种都<b>确实存在</b>由具体构造给出（五个正多面体自古已知）。
            证毕。值得回味：这个论证完全没用到「正」的度量含义（等边、等角），
            只用了组合正则性——欧拉公式看不见长度和角度，却仍然把答案钉死在 5。
          </p>
        </Reveal>

        <p className="font-medium mt-6">
          题 2（<TeX math="K_5" /> 的非平面性）完全图 <TeX math="K_5" />（5 个顶点、两两相连、
          共 <TeX math="\binom52=10" /> 条边）不能画在平面上使得边互不相交。
        </p>
        <Reveal
          question="证明思路是什么？"
          hint="反证：假设画出来了，平面被分成若干面，欧拉公式给出面数；再问每个面至少几条边围成？"
        >
          <p>
            反证法。若 <TeX math="K_5" /> 有平面画法，它就是一个连通平面图，欧拉公式定出面数{" "}
            <TeX math="F" />。另一方面，简单图的每个面至少被 3 条边围住，而每条边至多贡献给 2 个面——
            这给出 E 与 F 之间的不等式，与欧拉公式联立就得到平面图的边数上界{" "}
            <TeX math="E\le 3V-6" />。<TeX math="K_5" /> 的边数超过这个上界，矛盾。
          </p>
        </Reveal>
        <Reveal question="完整证明" hint="先严格推出 E ≤ 3V − 6：对所有面的「边界长度」求和。">
          <p>
            <b>第一步：平面图的边数上界。</b>设 <TeX math="G" /> 是连通简单平面图，
            <TeX math="V\ge 3" />，取定一个平面画法，由欧拉公式 <TeX math="V-E+F=2" />
            （F 计入无界面）。对每个面 <TeX math="f" />，记 <TeX math="\deg(f)" />{" "}
            为沿其边界行走经过的边数（一条边两侧是同一个面时计两次）。逐边看：每条边恰好被两个面共享
            （或被同一面从两侧使用，同样计两次），故
          </p>
          <TeX block math="\sum_{f}\deg(f)=2E" />
          <p>
            简单图无重边、无自环且 <TeX math="V\ge3" />，每个面的边界至少含 3 条边，即{" "}
            <TeX math="\deg(f)\ge 3" />，于是 <TeX math="2E\ge 3F" />，即{" "}
            <TeX math="F\le\tfrac{2}{3}E" />。代入欧拉公式：
          </p>
          <TeX block math="2=V-E+F\le V-E+\tfrac{2}{3}E=V-\tfrac{E}{3}\;\Longrightarrow\; E\le 3V-6" />
          <p>
            <b>第二步：对 <TeX math="K_5" /> 打脸。</b>
            <TeX math="K_5" /> 连通、简单，<TeX math="V=5,\ E=10" />，但{" "}
            <TeX math="3V-6=9<10" />。矛盾，故 <TeX math="K_5" /> 无平面画法。证毕。
          </p>
          <p>
            <b>顺带：<TeX math="K_{3,3}" /> 同理不可平面。</b>它有 <TeX math="V=6,\ E=9" />，
            满足 <TeX math="E\le 3V-6=12" />，第一招失效。但 <TeX math="K_{3,3}" /> 是二部图，
            没有奇圈，特别地没有三角形，于是每个面的边界至少 4 条边：
            <TeX math="2E\ge 4F" />，代入欧拉公式得 <TeX math="E\le 2V-4=8" />，而{" "}
            <TeX math="9>8" />，矛盾。
          </p>
          <p>
            这两个图不是随便挑的反面教材：<b>Kuratowski 定理</b>（1930，此处只陈述不证）断言——
            一个图可平面画出，当且仅当它不包含 <TeX math="K_5" /> 或 <TeX math="K_{3,3}" />{" "}
            的细分（把边替换成路径得到的图）作为子图。也就是说，平面性的<b>全部</b>障碍就这两个。
            一条 1750 年的多面体计数公式，最终给出了平面性的完整刻画，这是拓扑式思维的标准剧本。
          </p>
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              现代足球（截角二十面体）表面由 12 个正五边形和 20 个正六边形拼成。它有多少条棱？
            </>
          }
          options={[
            {
              text: "180",
              correct: false,
              explain: (
                <>
                  <TeX math="12\times5+20\times6=180" /> 数的是「(面, 棱) 对子」——
                  每条棱被两个面共享，被你数了两遍。要除以 2。
                </>
              ),
            },
            {
              text: "90",
              correct: true,
              explain: (
                <>
                  <TeX math="E=\tfrac{12\times5+20\times6}{2}=90" />。可以用欧拉公式验收：
                  每个顶点恰在 3 个面相遇处，<TeX math="V=\tfrac{180}{3}=60" />，
                  而 <TeX math="F=32" />，果然 <TeX math="60-90+32=2" />。
                </>
              ),
            },
            {
              text: "60",
              correct: false,
              explain: (
                <>
                  60 是顶点数 V（<TeX math="180/3" />，每顶点属于 3 个面），不是棱数。
                  棱数是 <TeX math="180/2=90" />。
                </>
              ),
            },
          ]}
        />
        <Quiz
          question="一个连通图有 6 个顶点，度数分别为 2、2、3、3、4、4。它能一笔画吗？"
          options={[
            {
              text: "能，而且起点终点可以随便选",
              correct: false,
              explain:
                "起终点随便选（即存在从任一点出发的欧拉回路）要求奇度点为 0 个。这里有 2 个奇度点（两个度 3 的顶点），路线的两端被它们锁死。",
            },
            {
              text: "能，但必须从一个度为 3 的顶点出发，在另一个度为 3 的顶点结束",
              correct: true,
              explain:
                "奇度点恰有 2 个（两个度 3 的顶点），且图连通，由欧拉判据（Euler–Hierholzer 定理）存在欧拉路径；中间顶点必须偶度进出成对，所以两个奇度点只能当端点。",
            },
            {
              text: "不能，奇度点太多了",
              correct: false,
              explain:
                "数一下：2、2、4、4 是偶数，奇度点只有两个 3。判据要求奇度点恰为 0 或 2 个——这里恰好是 2，可以一笔画。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          欧拉示性数是一根引线，两头都通向深处。往代数方向，<TeX math="\chi" />{" "}
          被推广为同调群的交错和 <TeX math="\chi=\sum_i(-1)^i\,b_i" />（<TeX math="b_i" />{" "}
          是 Betti 数），「数顶点棱面」升级成「数各维洞」，这是同调论的入口。
          往几何方向，Gauss–Bonnet 定理给出{" "}
          <TeX math="\int_S K\,\mathrm{d}A=2\pi\chi(S)" />：把曲面上每一点的高斯曲率全部加起来，
          局部弯曲信息竟然只记得拓扑——这条「局部几何积分 = 全局拓扑量」的等式，
          是示性类与指标定理（Chern、Atiyah–Singer）整个纲领的雏形。
          下一步：把「不撕不粘」正式化为同胚与同伦，去见基本群。
        </p>
      </Section>
    </>
  );
}
