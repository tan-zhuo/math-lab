import { useEffect, useRef, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/* ============================================================
 * D₄ 的代数核心
 * 约定（全文一致）：g·h 表示「先做 h，再做 g」（函数复合，从右往左读）。
 * 元素写成 r^a s^b（先翻转 s^b、再旋转 r^a），r = 顺时针转 90°（屏幕视角），
 * s = 左右镜像（关于竖直中轴）。关系：r⁴ = s² = e，s r = r³ s。
 * ============================================================ */

type El = { a: number; b: number }; // r^a s^b, a∈{0..3}, b∈{0,1}
const E: El = { a: 0, b: 0 };
const EL = (i: number): El => ({ a: i % 4, b: i < 4 ? 0 : 1 });
const idxOf = (e: El) => e.a + e.b * 4;

/** x·y = 先做 y 再做 x。(r^a s^b)(r^c s^d) = r^(a±c) s^(b+d)，b=1 时取负号 */
const mul = (x: El, y: El): El => ({
  a: (((x.b === 0 ? x.a + y.a : x.a - y.a) % 4) + 4) % 4,
  b: (x.b + y.b) % 2,
});
const mulIdx = (i: number, j: number) => idxOf(mul(EL(i), EL(j)));

const NAMES = ["e", "r", "r²", "r³", "s", "rs", "r²s", "r³s"];
const GEO = [
  "恒等（什么都不做）",
  "顺时针旋转 90°",
  "旋转 180°",
  "顺时针旋转 270°",
  "左右镜像（竖直轴）",
  "副对角线镜像（右上—左下）",
  "上下镜像（水平轴）",
  "主对角线镜像（左上—右下）",
];

/* ---------- 2×2 矩阵工具（屏幕坐标，y 向下） ---------- */
type Mat = readonly [number, number, number, number];
const MAT_I: Mat = [1, 0, 0, 1];
const MAT_R: Mat = [0, -1, 1, 0]; // 屏幕上顺时针 90°
const MAT_F: Mat = [-1, 0, 0, 1]; // x → -x，左右镜像

const mm = (m: Mat, n: Mat): Mat => [
  m[0] * n[0] + m[1] * n[2],
  m[0] * n[1] + m[1] * n[3],
  m[2] * n[0] + m[3] * n[2],
  m[2] * n[1] + m[3] * n[3],
];
const mv = (m: Mat, x: number, y: number): [number, number] => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
const rotDeg = (d: number): Mat => {
  const t = (d * Math.PI) / 180;
  return [Math.cos(t), -Math.sin(t), Math.sin(t), Math.cos(t)];
};
const matOf = (el: El): Mat => {
  let m: Mat = MAT_I;
  for (let i = 0; i < el.a; i++) m = mm(MAT_R, m);
  if (el.b === 1) m = mm(m, MAT_F);
  return m;
};

/* ---------- 动画 hook：队列 + rAF，卸载时取消 ---------- */
type Ov = { rot: number; sx: number };

function useAnimatedD4() {
  const [cur, setCur] = useState<El>(E);
  const [ov, setOv] = useState<Ov>({ rot: 0, sx: 1 });
  const curRef = useRef<El>(E);
  const raf = useRef<number | null>(null);
  const queue = useRef<El[]>([]);
  const busy = useRef(false);

  useEffect(
    () => () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    },
    []
  );

  const runNext = () => {
    const g = queue.current.shift();
    if (!g) {
      busy.current = false;
      return;
    }
    busy.current = true;
    const flip = g.b === 1;
    const rotTarget = g.a * 90;
    const flipDur = flip ? 420 : 0;
    const rotDur = g.a > 0 ? 260 + g.a * 160 : 0;
    const total = flipDur + rotDur;

    const finish = () => {
      curRef.current = mul(g, curRef.current);
      setCur(curRef.current);
      setOv({ rot: 0, sx: 1 });
      raf.current = null;
      runNext();
    };
    if (total === 0) {
      finish();
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = now - start;
      if (t < flipDur) {
        setOv({ rot: 0, sx: Math.cos((Math.PI * t) / flipDur) });
        raf.current = requestAnimationFrame(tick);
      } else if (t < total) {
        const p = (t - flipDur) / rotDur;
        const ease = 0.5 - 0.5 * Math.cos(Math.PI * p);
        setOv({ rot: rotTarget * ease, sx: flip ? -1 : 1 });
        raf.current = requestAnimationFrame(tick);
      } else {
        finish();
      }
    };
    raf.current = requestAnimationFrame(tick);
  };

  const apply = (g: El) => {
    queue.current.push(g);
    if (!busy.current) runNext();
  };
  const resetTo = (g: El) => {
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    raf.current = null;
    queue.current = [];
    busy.current = false;
    curRef.current = g;
    setCur(g);
    setOv({ rot: 0, sx: 1 });
  };
  return { cur, ov, apply, resetTo };
}

/* ---------- 正方形可视化（角标 1234 + 定向标记 + 固定对称轴） ---------- */
const CORNER_COLORS = ["#818cf8", "#f472b6", "#facc15", "#34d399"];

function SquareViz({ cur, ov, size, axes = true }: { cur: El; ov: Ov; size: number; axes?: boolean }) {
  const c = size / 2;
  const h = size * 0.27;
  const M = mm(mm(rotDeg(ov.rot), [ov.sx, 0, 0, 1] as const), matOf(cur));
  const base: [number, number][] = [
    [-h, -h],
    [h, -h],
    [h, h],
    [-h, h],
  ];
  const pts = base.map(([x, y]) => {
    const [px, py] = mv(M, x, y);
    return [px + c, py + c];
  });
  const labs = base.map(([x, y]) => {
    const [px, py] = mv(M, x * 1.36, y * 1.36);
    return [px + c, py + c];
  });
  // 定向标记：角 1 内侧的小三角，翻转后一眼可辨
  const tri = (
    [
      [-h + 6, -h + 6],
      [-h + 6 + h * 0.55, -h + 6],
      [-h + 6, -h + 6 + h * 0.55],
    ] as [number, number][]
  ).map(([x, y]) => {
    const [px, py] = mv(M, x, y);
    return [px + c, py + c];
  });
  const L = h * 1.55;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full" style={{ maxWidth: size * 1.15 }}>
      {axes && (
        <g className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} strokeDasharray="3 4">
          <line x1={c} y1={c - L} x2={c} y2={c + L} />
          <line x1={c - L} y1={c} x2={c + L} y2={c} />
          <line x1={c - L * 0.72} y1={c - L * 0.72} x2={c + L * 0.72} y2={c + L * 0.72} />
          <line x1={c + L * 0.72} y1={c - L * 0.72} x2={c - L * 0.72} y2={c + L * 0.72} />
        </g>
      )}
      {axes && (
        <g className="fill-zinc-400 dark:fill-zinc-600" fontSize={10} fontFamily="monospace">
          <text x={c + 4} y={c - L + 2}>s</text>
          <text x={c + L - 16} y={c - 4}>r²s</text>
          <text x={c + L * 0.72 + 2} y={c - L * 0.72 + 2}>rs</text>
          <text x={c + L * 0.72 + 2} y={c + L * 0.72 + 4}>r³s</text>
        </g>
      )}
      {/* 底片：初始位置的虚线轮廓 */}
      <rect
        x={c - h}
        y={c - h}
        width={2 * h}
        height={2 * h}
        fill="none"
        className="stroke-zinc-300 dark:stroke-zinc-600"
        strokeWidth={1.2}
        strokeDasharray="5 4"
      />
      <polygon
        points={pts.map((p) => p.join(",")).join(" ")}
        fill="#818cf8"
        opacity={0.32}
        stroke="#6366f1"
        strokeWidth={2}
      />
      <polygon points={tri.map((p) => p.join(",")).join(" ")} fill="#f472b6" opacity={0.85} />
      {labs.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={9.5} fill={CORNER_COLORS[i]} />
          <text x={x} y={y + 3.5} textAnchor="middle" fontSize={11} fontWeight={700} fill="#1f2937">
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ---------- 沙盒一：施加操作，追踪等效元素 ---------- */
function D4Sandbox() {
  const { cur, ov, apply, resetTo } = useAnimatedD4();
  const [history, setHistory] = useState<number[]>([]);

  const click = (i: number) => {
    apply(EL(i));
    setHistory((hs) => [...hs, i]);
  };
  const reset = () => {
    resetTo(E);
    setHistory([]);
  };
  const total = history.reduce((t, i) => mul(EL(i), t), E);
  const word = history.length > 0 ? [...history].reverse().map((i) => NAMES[i]).join("·") : "";

  const btn = (i: number, cap: string) => (
    <button
      key={i}
      onClick={() => click(i)}
      className="px-2 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 hover:bg-indigo-500/10 transition-colors text-center"
    >
      <div className="font-mono font-bold text-sm text-indigo-600 dark:text-indigo-400">{NAMES[i]}</div>
      <div className="text-[10px] text-zinc-500 leading-tight">{cap}</div>
    </button>
  );

  return (
    <VizPanel title="点击操作按钮，正方形随之变换（虚线是初始位置的底片）" onReset={reset}>
      <div className="flex flex-col sm:flex-row">
        <div className="flex-1 p-3 flex items-center justify-center">
          <SquareViz cur={cur} ov={ov} size={270} />
        </div>
        <div className="sm:w-60 shrink-0 border-t sm:border-t-0 sm:border-l border-zinc-200 dark:border-zinc-800 p-4 space-y-3 text-sm">
          <div>
            <div className="text-xs text-zinc-500 mb-1">已做操作（按时间顺序）</div>
            {history.length === 0 ? (
              <div className="text-zinc-400 dark:text-zinc-600 text-xs">还没有操作，点下面的按钮</div>
            ) : (
              <div className="font-mono text-xs flex flex-wrap gap-1 items-center">
                {history.map((i, k) => (
                  <span key={k} className="flex items-center gap-1">
                    {k > 0 && <span className="text-zinc-400">→</span>}
                    <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800">{NAMES[i]}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
          {history.length > 0 && (
            <div>
              <div className="text-xs text-zinc-500 mb-1">写成乘积（从右往左做）</div>
              <div className="font-mono text-sm">
                {word} = <span className="font-bold text-indigo-600 dark:text-indigo-400">{NAMES[idxOf(total)]}</span>
              </div>
            </div>
          )}
          <div className="rounded-lg bg-zinc-100 dark:bg-zinc-800 px-3 py-2">
            <div className="text-xs text-zinc-500">等效于单一元素</div>
            <div className="font-mono font-bold text-lg text-indigo-600 dark:text-indigo-400">{NAMES[idxOf(total)]}</div>
            <div className="text-xs text-zinc-500">{GEO[idxOf(total)]}</div>
          </div>
        </div>
      </div>
      <div className="px-4 py-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
        <div className="grid grid-cols-4 gap-2">
          {btn(0, "不动")}
          {btn(1, "转 90°")}
          {btn(2, "转 180°")}
          {btn(3, "转 270°")}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {btn(4, "左右翻")}
          {btn(5, "副对角翻")}
          {btn(6, "上下翻")}
          {btn(7, "主对角翻")}
        </div>
      </div>
    </VizPanel>
  );
}

/* ---------- 沙盒二：凯莱表 + 找子群（拉格朗日染色） ---------- */
const COSET_COLORS = ["#818cf8", "#f472b6", "#facc15", "#34d399", "#38bdf8", "#fb923c", "#a78bfa", "#f87171"];

function cosetsOf(H: number[]): number[][] {
  const seen = new Array<boolean>(8).fill(false);
  const out: number[][] = [];
  for (let g = 0; g < 8; g++) {
    if (seen[g]) continue;
    const cs = [...new Set(H.map((h) => mulIdx(g, h)))].sort((x, y) => x - y);
    cs.forEach((i) => (seen[i] = true));
    out.push(cs);
  }
  return out;
}

function CayleySandbox() {
  const [mode, setMode] = useState<"table" | "subgroup">("table");
  const [sel, setSel] = useState<{ r: number; c: number } | null>(null);
  const [chosen, setChosen] = useState<boolean[]>([true, false, false, false, false, false, false, false]);
  const mini = useAnimatedD4();

  const reset = () => {
    setSel(null);
    setChosen([true, false, false, false, false, false, false, false]);
    mini.resetTo(E);
  };
  const switchMode = (m: "table" | "subgroup") => {
    setMode(m);
    setSel(null);
    mini.resetTo(E);
  };
  const clickCell = (r: number, c: number) => {
    setSel({ r, c });
    mini.resetTo(E);
    mini.apply(EL(c)); // 先做列
    mini.apply(EL(r)); // 再做行
  };
  const toggle = (i: number) => setChosen((ch) => ch.map((v, k) => (k === i ? !v : v)));

  const S = chosen.flatMap((v, i) => (v ? [i] : []));
  let viol: [number, number] | null = null;
  outer: for (const a of S)
    for (const b of S)
      if (!chosen[mulIdx(a, b)]) {
        viol = [a, b];
        break outer;
      }
  const isSub = S.length > 0 && viol === null;
  const cosets = isSub ? cosetsOf(S) : null;
  const cosetIdx = new Array<number>(8).fill(-1);
  if (cosets) cosets.forEach((cs, k) => cs.forEach((i) => (cosetIdx[i] = k)));
  const order = cosets ? cosets.flat() : [0, 1, 2, 3, 4, 5, 6, 7];

  const cellBg = (i: number, alpha: string) =>
    cosets && cosetIdx[i] >= 0 ? { backgroundColor: COSET_COLORS[cosetIdx[i]] + alpha } : undefined;

  const preset = (ids: number[], label: string) => (
    <button
      key={label}
      onClick={() => setChosen(chosen.map((_, i) => ids.includes(i)))}
      className="text-xs px-2 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 font-mono transition-colors"
    >
      {label}
    </button>
  );

  return (
    <VizPanel title="D₄ 的凯莱表：格子 = 行·列（约定：先做列，再做行）" onReset={reset}>
      <div className="flex flex-col md:flex-row">
        <div className="flex-1 p-3 overflow-x-auto">
          <table className="border-collapse font-mono text-xs mx-auto">
            <thead>
              <tr>
                <th className="w-10 h-8 text-zinc-400">·</th>
                {order.map((c) => (
                  <th
                    key={c}
                    style={mode === "subgroup" ? cellBg(c, "66") : undefined}
                    className={`w-10 h-8 border border-zinc-200 dark:border-zinc-800 font-bold ${
                      mode === "table" && sel?.c === c
                        ? "bg-indigo-500/25"
                        : mode === "subgroup" && !cosets && chosen[c]
                          ? "bg-indigo-500/25"
                          : ""
                    }`}
                  >
                    {NAMES[c]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {order.map((r) => (
                <tr key={r}>
                  <th
                    style={mode === "subgroup" ? cellBg(r, "66") : undefined}
                    className={`w-10 h-8 border border-zinc-200 dark:border-zinc-800 font-bold ${
                      mode === "table" && sel?.r === r
                        ? "bg-indigo-500/25"
                        : mode === "subgroup" && !cosets && chosen[r]
                          ? "bg-indigo-500/25"
                          : ""
                    }`}
                  >
                    {NAMES[r]}
                  </th>
                  {order.map((c) => {
                    const p = mulIdx(r, c);
                    const hot = mode === "table" && sel?.r === r && sel?.c === c;
                    return (
                      <td
                        key={c}
                        onClick={() => mode === "table" && clickCell(r, c)}
                        style={mode === "subgroup" ? cellBg(p, "2e") : undefined}
                        className={`w-10 h-8 text-center border border-zinc-200 dark:border-zinc-800 transition-colors ${
                          mode === "table" ? "cursor-pointer hover:bg-indigo-500/15" : ""
                        } ${hot ? "bg-indigo-500/30 font-bold ring-2 ring-indigo-500 ring-inset" : ""} ${
                          mode === "table" && (sel?.r === r || sel?.c === c) && !hot ? "bg-indigo-500/10" : ""
                        }`}
                      >
                        {NAMES[p]}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="md:w-64 shrink-0 border-t md:border-t-0 md:border-l border-zinc-200 dark:border-zinc-800 p-4 text-sm space-y-3">
          {mode === "table" ? (
            <>
              <div className="text-xs text-zinc-500">
                点表中任意格子，右边的小正方形会演示合成：先做列元素，再做行元素。
              </div>
              <SquareViz cur={mini.cur} ov={mini.ov} size={150} axes={false} />
              {sel ? (
                <div className="font-mono text-xs rounded-lg bg-zinc-100 dark:bg-zinc-800 px-3 py-2">
                  {NAMES[sel.r]}·{NAMES[sel.c]}（先 {NAMES[sel.c]}，后 {NAMES[sel.r]}）={" "}
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">{NAMES[mulIdx(sel.r, sel.c)]}</span>
                </div>
              ) : (
                <div className="text-xs text-zinc-400 dark:text-zinc-600">还没选格子</div>
              )}
            </>
          ) : (
            <>
              <div className="text-xs text-zinc-500">点选一组元素，自动检查它是不是子群：</div>
              <div className="flex flex-wrap gap-1.5">
                {NAMES.map((n, i) => (
                  <button
                    key={i}
                    onClick={() => toggle(i)}
                    style={chosen[i] && cosets ? { backgroundColor: COSET_COLORS[cosetIdx[i]] + "55" } : undefined}
                    className={`px-2 py-1 rounded-lg border font-mono text-xs transition-colors ${
                      chosen[i]
                        ? "border-indigo-400 " + (cosets ? "" : "bg-indigo-500/20")
                        : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              {S.length === 0 ? (
                <div className="text-xs text-zinc-500">空集不是子群，至少选一个元素。</div>
              ) : viol ? (
                <div className="text-xs rounded-lg bg-rose-500/10 text-rose-700 dark:text-rose-400 px-3 py-2 font-mono">
                  不封闭：{NAMES[viol[0]]}·{NAMES[viol[1]]} = {NAMES[mulIdx(viol[0], viol[1])]} 不在所选集合里
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-xs rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-3 py-2">
                    ✓ 封闭，是子群。|H| = {S.length} 整除 |G| = 8，恰好 8 = {S.length} × {8 / S.length}
                    （{8 / S.length} 个陪集，见染色）。
                  </div>
                  <div className="space-y-1">
                    {cosets!.map((cs, k) => (
                      <div
                        key={k}
                        className="flex items-center gap-1.5 font-mono text-xs rounded px-2 py-1"
                        style={{ backgroundColor: COSET_COLORS[k] + "2e" }}
                      >
                        <span className="text-zinc-500">{NAMES[cs[0]] === "e" ? "H" : NAMES[Math.min(...cs)] + "H"} =</span>
                        <span>{"{" + cs.map((i) => NAMES[i]).join(", ") + "}"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="pt-1 space-y-1.5">
                <div className="text-xs text-zinc-500">快速尝试：</div>
                <div className="flex flex-wrap gap-1.5">
                  {preset([0, 2], "{e, r²}")}
                  {preset([0, 1, 2, 3], "{e, r, r², r³}")}
                  {preset([0, 4], "{e, s}")}
                  {preset([0, 2, 4, 6], "{e, r², s, r²s}")}
                  {preset([0, 1], "{e, r}（会失败）")}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="px-4 py-3 border-t border-zinc-200 dark:border-zinc-800 flex gap-2">
        {(["table", "subgroup"] as const).map((m) => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
              mode === m
                ? "border-indigo-400 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400"
            }`}
          >
            {m === "table" ? "查表模式" : "找子群模式"}
          </button>
        ))}
      </div>
    </VizPanel>
  );
}

/* ============================================================ */

export default function GroupSymmetry() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          「对称」这个词到处都在用：晶体的对称、方程的对称、物理定律的对称。但要把它变成能计算、能证明的东西，
          得先回答一个问题：<b>一个对象的「全部对称」是什么样的结构？</b>伽罗瓦盯着多项式方程的根的对称，
          发现了答案——它们构成一个封闭的运算系统。五次方程没有求根公式这件事，最终就是在这个系统里算出来的。
        </p>
        <p>
          群的官样定义（集合 + 满足四条公理的二元运算）常让人摸不着头脑。这一页换一条路：
          先拿一个正方形，把它的<b>所有对称操作</b>列成清单，亲手玩透，再回头看公理——你会发现每条公理都只是在
          陈述一个显而易见的物理事实。这个玩具群叫<b>二面体群</b> <TeX math="D_4" />，只有 8 个元素，
          却足以展示群论的几乎所有核心现象。
        </p>
      </Section>

      <Section title="核心沙盒：D₄，正方形的全部对称">
        <p>
          正方形有 8 个对称操作：4 个旋转 <TeX math="e, r, r^2, r^3" />（<TeX math="r" /> = 顺时针转 90°）和 4
          个反射 <TeX math="s, rs, r^2s, r^3s" />（<TeX math="s" /> = 左右镜像，其余是另外三条轴的镜像）。
          四个角标 1、2、3、4 帮你追踪每个操作到底干了什么。<b>本页约定</b>：乘积 <TeX math="gh" /> 表示
          <b>先做 <TeX math="h" />，再做 <TeX math="g" /></b>（像函数复合 <TeX math="g\circ h" /> 一样从右往左读），
          所以 <TeX math="rs" /> 是「先翻转、再旋转」。
        </p>
        <D4Sandbox />
        <p className="text-sm text-zinc-500">
          试试：先转 90°（点 r），再横翻（点 s）——面板告诉你这等效于哪个反射？重置后反过来，先 s 再 r 呢？
          两次落在<b>不同的</b>反射上：<TeX math="sr = r^3s" /> 而 <TeX math="rs \ne r^3 s" />。
          你刚刚亲手验证了 <TeX math="D_4" /> <b>不是交换群</b>。再试试连点 4 次 r，或连点 2 次任何反射，会回到 e。
        </p>
      </Section>

      <Section title="关键直觉：公理只是物理事实的转写">
        <p>群的四条公理，逐条对应你刚才在沙盒里经历的事：</p>
        <p>
          <b>封闭性</b>——两个对称操作接连做完，正方形仍严丝合缝地落在原轮廓上，所以合成结果必然还是清单里的
          8 个操作之一（面板里「等效于单一元素」从不失败）。<b>结合律</b>——一串动作无论怎么加括号，
          做出来都是同一串动作，<TeX math="(gh)k = g(hk)" /> 根本不需要验证。<b>单位元</b>——「什么都不做」也是一种对称，
          就是 <TeX math="e" />。<b>逆元</b>——每个操作都能撤销：转 90° 的撤销是转 270°（<TeX math="r^{-1}=r^3" />），
          每个反射自己撤销自己（<TeX math="s^2=e" />）。注意清单里<b>没有</b>交换律——它不是公理，而且经常不成立。
        </p>
        <p>
          再盯着角标看：<TeX math="r" /> 让角标沿 1→2→3→4→1 轮转，正是置换 <TeX math="(1\,2\,3\,4)" />；
          <TeX math="s" /> 交换 1、2 并交换 3、4，是 <TeX math="(1\,2)(3\,4)" />。<TeX math="D_4" /> 的每个元素
          都对应 <TeX math="S_4" /> 里一个置换，而且乘法完全对应——这就是<b>同构</b>：
          <TeX math="D_4" /> 与 <TeX math="S_4" /> 中由这两个置换生成的 8 阶子群是<b>换了名字的同一个群</b>。
          「同构的群视为相同」是群论的基本立场：群论只关心乘法结构，不关心元素叫什么。
        </p>
      </Section>

      <Section title="动手操作：凯莱表与子群">
        <p>
          8×8 的<b>凯莱表</b>装下了 <TeX math="D_4" /> 的全部信息。查表模式下点任意格子，小正方形会现场演示
          「先做列、再做行」的合成。然后切到<b>找子群模式</b>：点选一组元素，程序自动检查封闭性——封闭的子集
          就是<b>子群</b>（有限群里封闭自动给出单位元和逆元）。找到子群后，8 个元素会按<b>陪集</b>染色分块：
          同色一块恰好 <TeX math="|H|" /> 个元素，块数 × 块大小 = 8。
        </p>
        <CayleySandbox />
        <p className="text-sm text-zinc-500">
          试试：{"{e, r²}"}、{"{e, s}"}、{"{e, r, r², r³}"} 都是子群，而 {"{e, r}"} 会封闭性失败（r·r = r²
          跑出去了）。注意你找到的子群阶数只可能是 1、2、4、8——全是 8 的因数。这不是巧合，
          是<b>拉格朗日定理</b>，下面「难题精讲」会完整证明，而证明的主角正是这里的彩色分块。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="凯莱表的每一行都是 8 个元素各出现一次（像数独）。为什么任何群的凯莱表都必然如此？"
          hint="第 g 行是映射 x ↦ g·x。如果 g·x = g·y，两边左乘 g⁻¹ 会发生什么？"
        >
          左乘 <TeX math="g" /> 是单射：<TeX math="gx = gy" /> 两边左乘 <TeX math="g^{-1}" /> 得{" "}
          <TeX math="x = y" />（消去律）。有限集合到自身的单射必是双射，所以每行是全体元素的一个排列，列同理。
          这个「数独性质」说明：群里的每个元素乘上去都是可逆的重排——凯莱定理「每个群都同构于某个置换群的子群」
          的证明就藏在这句话里。
        </Reveal>
        <Reveal
          question="D₄ 里哪些元素与所有元素都交换（即群的中心 Z(D₄)）？"
          hint="在沙盒里比较 r²·s 与 s·r²；再比较 r·s 与 s·r。转 180° 有什么特别之处？"
        >
          <TeX math="Z(D_4) = \{e, r^2\}" />。验证：<TeX math="sr^2 = r^{-2}s = r^2s" />，所以{" "}
          <TeX math="r^2" /> 与 <TeX math="s" /> 交换，与所有旋转当然也交换。而 <TeX math="sr = r^3s \ne rs" />，
          所以 <TeX math="r" /> 不在中心；任一反射也不在（比如 <TeX math="s\cdot rs = r^3" /> 但{" "}
          <TeX math="rs\cdot s = r" />）。几何直觉：转 180° 是「中心对称」，它不区分任何方向，
          所以跟谁都商量得来；转 90° 有明确的旋转指向，被镜像一照就反向了。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「群运算都满足交换律」">
          刚才你在沙盒里亲手做过反例：先转 90° 再左右翻是 <TeX math="sr = r^3s" />（主对角线反射），
          先翻再转是 <TeX math="rs" />（副对角线反射），两者不相等。满足交换律的群叫<b>阿贝尔群</b>，
          是需要单独声明的特殊性质。矩阵乘法、置换复合、魔方转动——数学和现实里大量的群都不交换，
          而且非交换性往往正是有趣之处（量子力学的不确定性原理本质上就是两个操作不交换）。
        </Misconception>
        <Misconception wrong="「子群就是子集：从群里随便挑几个元素就行」">
          子群必须自身成群：对乘法封闭、含单位元、含逆元。反例就在找子群模式里：{"{e, r}"} 不行，因为{" "}
          <TeX math="r\cdot r = r^2" /> 不在里面——转 90° 做两次就跑出了这个集合。更强的限制来自拉格朗日定理：
          子群的阶必须整除群的阶，所以 <TeX math="D_4" /> 里任何 3 个、5 个、6 个、7 个元素的子集
          <b>连封闭的机会都没有</b>，根本不用逐一检查。
        </Misconception>
      </Section>

      <Section title="研究生难题精讲">
        <p>两道经典证明题。先自己想思路，再逐步展开——两道题的「实验版本」你都已经在沙盒里做过了。</p>

        <p className="font-medium">
          题 1（拉格朗日定理）：设 <TeX math="G" /> 是有限群，<TeX math="H \le G" /> 是子群。证明{" "}
          <TeX math="|H|" /> 整除 <TeX math="|G|" />。进而证明：素数阶群必为循环群。
        </p>
        <Reveal
          question="题 1 的思路是什么？"
          hint="回看找子群模式的染色：8 个元素被切成大小相同的彩色块。要证的其实是「切块」总能做到。"
        >
          把 <TeX math="G" /> 切成若干块，使得每块的大小都恰好是 <TeX math="|H|" />，且块与块互不重叠、
          合起来盖住整个 <TeX math="G" />。这些块就是<b>左陪集</b> <TeX math="gH = \{gh : h \in H\}" />。
          要证两件事：(1) 每个陪集与 <TeX math="H" /> 等势（大小都是 <TeX math="|H|" />）；
          (2) 两个陪集要么完全重合，要么完全不相交。两件事都到手后，
          <TeX math="|G| = \text{陪集个数} \times |H|" />，整除立得。
        </Reveal>
        <Reveal question="题 1 的完整证明" hint="等势用「左乘 g 是双射」；不交并用「有一个公共点就全体重合」。">
          <p>
            <b>第一步：每个陪集大小都是 <TeX math="|H|" />。</b>考虑映射{" "}
            <TeX math="\varphi: H \to gH,\ \varphi(h) = gh" />。它按定义是满射；它也是单射，因为{" "}
            <TeX math="gh_1 = gh_2" /> 两边左乘 <TeX math="g^{-1}" /> 得 <TeX math="h_1 = h_2" />。
            故 <TeX math="\varphi" /> 是双射，<TeX math="|gH| = |H|" />。
          </p>
          <p>
            <b>第二步：陪集盖住全部。</b>任取 <TeX math="g \in G" />，因 <TeX math="e \in H" />，有{" "}
            <TeX math="g = ge \in gH" />。
          </p>
          <p>
            <b>第三步：两个陪集要么相等要么不相交。</b>设 <TeX math="x \in g_1H \cap g_2H" />，即{" "}
            <TeX math="x = g_1h_1 = g_2h_2" />。则 <TeX math="g_1 = g_2h_2h_1^{-1}" />，于是对任意{" "}
            <TeX math="h \in H" />：<TeX math="g_1h = g_2(h_2h_1^{-1}h) \in g_2H" />（括号里是 <TeX math="H" />{" "}
            中元素的乘积，由封闭性仍在 <TeX math="H" /> 中），得 <TeX math="g_1H \subseteq g_2H" />；
            对称地 <TeX math="g_2H \subseteq g_1H" />，故二者相等。
          </p>
          <p>
            于是 <TeX math="G" /> 是若干个两两不交、各含 <TeX math="|H|" /> 个元素的陪集之并：
            记陪集个数为 <TeX math="[G:H]" />，则 <TeX block math="|G| = [G:H]\cdot|H|," /> 所以{" "}
            <TeX math="|H|" /> 整除 <TeX math="|G|" />。∎
          </p>
          <p>
            <b>推论。</b>设 <TeX math="|G| = p" /> 为素数，取任一 <TeX math="x \ne e" />。循环子群{" "}
            <TeX math="\langle x \rangle \le G" /> 的阶整除 <TeX math="p" />，而它至少含{" "}
            <TeX math="e, x" /> 两个元素，故其阶只能是 <TeX math="p" />，即{" "}
            <TeX math="\langle x \rangle = G" />：<TeX math="G" /> 由任一非单位元生成，是循环群{" "}
            <TeX math="\mathbb{Z}_p" />。∎ 顺带一提：这说明素数阶群没有任何非平凡子群——结构被阶数一锤定音。
          </p>
        </Reveal>

        <p className="font-medium">
          题 2（4 阶群的分类）：证明在同构意义下，4 阶群只有两种——循环群 <TeX math="\mathbb{Z}_4" />{" "}
          与克莱因四元群 <TeX math="V_4" />。
        </p>
        <Reveal
          question="题 2 的思路是什么？"
          hint="每个元素生成一个循环子群，它的阶要整除 4。按「有没有 4 阶元」分两种情况。"
        >
          由拉格朗日定理，元素 <TeX math="x" /> 的阶（即 <TeX math="|\langle x \rangle|" />）整除 4，
          只能是 1、2、4。分两种情况：<b>若存在 4 阶元</b>，它一个人就生成整个群，得{" "}
          <TeX math="\mathbb{Z}_4" />；<b>若不存在</b>，则所有非单位元都是 2 阶，即人人满足{" "}
          <TeX math="x^2 = e" />——这个条件强到把整张乘法表逼得只剩一种填法，正是 <TeX math="V_4" />。
        </Reveal>
        <Reveal question="题 2 的完整证明" hint="无 4 阶元时，考察 ab 能等于谁：逐一排除 e、a、b。">
          <p>
            设 <TeX math="|G| = 4" />。每个元素的阶整除 4（<TeX math="\langle x\rangle" /> 是子群，用题 1），
            故阶属于 <TeX math="\{1, 2, 4\}" />，且只有 <TeX math="e" /> 的阶是 1。
          </p>
          <p>
            <b>情形一：存在 4 阶元 <TeX math="x" />。</b>则{" "}
            <TeX math="\langle x \rangle = \{e, x, x^2, x^3\}" /> 已有 4 个元素，等于{" "}
            <TeX math="G" />。映射 <TeX math="x^k \mapsto k \bmod 4" /> 把乘法变成加法，是到{" "}
            <TeX math="\mathbb{Z}_4" /> 的同构。
          </p>
          <p>
            <b>情形二：无 4 阶元。</b>则所有非单位元均为 2 阶：对一切 <TeX math="g" /> 有{" "}
            <TeX math="g^2 = e" />，即 <TeX math="g^{-1} = g" />。写{" "}
            <TeX math="G = \{e, a, b, c\}" />（互不相同）。考察乘积 <TeX math="ab" />：
          </p>
          <p>
            ▶ <TeX math="ab \ne e" />：否则 <TeX math="b = a^{-1} = a" />，与 <TeX math="a \ne b" /> 矛盾。
            <br />▶ <TeX math="ab \ne a" />：否则左乘 <TeX math="a^{-1}" /> 得 <TeX math="b = e" />，矛盾。
            <br />▶ <TeX math="ab \ne b" />：否则右乘 <TeX math="b^{-1}" /> 得 <TeX math="a = e" />，矛盾。
          </p>
          <p>
            四个元素只剩一个可能：<TeX math="ab = c" />。同样的论证对任何两个不同的非单位元都成立：
            <TeX math="ba = c,\ bc = cb = a,\ ca = ac = b" />，再加上 <TeX math="a^2 = b^2 = c^2 = e" />{" "}
            与单位元所在的行列，整张凯莱表被<b>唯一确定</b>——「任意两个不同非单位元相乘等于第三个」。
            这正是克莱因四元群 <TeX math="V_4" />，且顺带证明了它交换。任何无 4 阶元的 4 阶群都同构于它。
          </p>
          <p>
            两种情形不同构：<TeX math="\mathbb{Z}_4" /> 有 4 阶元而 <TeX math="V_4" /> 没有，元素的阶在同构下保持。∎
            最后一个彩蛋：<TeX math="V_4" /> 就藏在你玩过的沙盒里——到找子群模式点{" "}
            {"{e, r², s, r²s}"}，它封闭、人人平方为 <TeX math="e" />，是 <TeX math="D_4" /> 内的一个克莱因四元群。
          </p>
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              在 <TeX math="D_4" /> 中（本页约定 <TeX math="gh" /> = 先做 <TeX math="h" /> 再做{" "}
              <TeX math="g" />），乘积 <TeX math="sr" /> 等于哪个元素？
            </>
          }
          options={[
            {
              text: <TeX math="rs" />,
              correct: false,
              explain: "这相当于默认了交换律。先转再翻与先翻再转落在不同的反射上——回沙盒亲手做一遍就能看到角标停在不同位置。",
            },
            {
              text: <TeX math="r^3s" />,
              correct: true,
              explain: "对。用二面体关系 sr = r⁻¹s = r³s：镜像会把旋转的方向反过来。几何上它是主对角线（左上—右下）的反射。",
            },
            {
              text: <TeX math="r^2" />,
              correct: false,
              explain: "不可能。s 反转定向、r 保持定向，复合后定向被反转，结果必是反射，不可能是旋转。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              <TeX math="\mathbb{Z}_4" /> 与 <TeX math="V_4" /> 都是 4 阶交换群，它们同构吗？
            </>
          }
          options={[
            {
              text: "同构，因为元素个数相同且都交换",
              correct: false,
              explain: "阶数相同、都交换只是必要条件。同构要求存在保乘法的双射，而它必须保持每个元素的阶——这里恰恰保不住。",
            },
            {
              text: "不同构：ℤ₄ 有 4 阶元，V₄ 的非单位元全是 2 阶",
              correct: true,
              explain: "对。同构把 k 阶元送到 k 阶元。ℤ₄ 中 1 的阶是 4，而 V₄ 里人人平方为 e，没有 4 阶元，故不可能同构——这正是题 2 分类里两种情形的分水岭。",
            },
            {
              text: "不同构，因为 V₄ 不是交换群",
              correct: false,
              explain: "结论碰巧对，理由错了：V₄ 是交换群（题 2 的证明顺带证出了这一点）。真正的区别在元素的阶。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          从这一页出发有三条大路。其一，陪集分解里「哪些子群的左右陪集一致」引出<b>正规子群与商群</b>，
          进而是同态基本定理——群论的中枢。其二，<TeX math="D_4" /> 作用在角标上的想法一般化为<b>群作用</b>，
          轨道—稳定化子定理把拉格朗日定理升级成计数利器（伯恩赛德引理数项链、数魔方状态）。其三，
          「角标追踪」的同构 <TeX math="D_4 \hookrightarrow S_4" /> 一般化为凯莱定理，再往深处走就是
          <b>表示论</b>：让群作用在向量空间上，用线性代数解剖群。而伽罗瓦当年的那条路——方程根的对称群——
          会在域扩张与伽罗瓦理论中重逢：可解与不可解，全写在群的结构里。
        </p>
      </Section>
    </>
  );
}
