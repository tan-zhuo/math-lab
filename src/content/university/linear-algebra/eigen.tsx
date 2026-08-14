import { useEffect, useRef, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/* ── 页面内私有的 2D SVG 工具（与「线性变换」页同款画法） ── */

type Vec = [number, number];
/** 按列存储 [a, b, c, d]：矩阵 [[a, c], [b, d]]，î→(a,b)，ĵ→(c,d) */
type Mat = [number, number, number, number];

const I: Mat = [1, 0, 0, 1];
const S = 36;
const P = (v: Vec): Vec => [v[0] * S, -v[1] * S];
const apply = (m: Mat, v: Vec): Vec => [m[0] * v[0] + m[2] * v[1], m[1] * v[0] + m[3] * v[1]];
const norm = (v: Vec): Vec => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};
const deg2vec = (deg: number): Vec => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];

/** 一张（可被矩阵变形的）网格 */
function Grid({ m = I, faint = false, range = 6 }: { m?: Mat; faint?: boolean; range?: number }) {
  const lines: { p1: Vec; p2: Vec; axis: boolean }[] = [];
  for (let i = -range; i <= range; i++) {
    lines.push({ p1: [i, -range], p2: [i, range], axis: i === 0 });
    lines.push({ p1: [-range, i], p2: [range, i], axis: i === 0 });
  }
  return (
    <g className={faint ? "stroke-zinc-200 dark:stroke-zinc-800" : "stroke-sky-400/40"}>
      {lines.map((l, i) => {
        const a = P(apply(m, l.p1));
        const b = P(apply(m, l.p2));
        return (
          <line
            key={i}
            x1={a[0]}
            y1={a[1]}
            x2={b[0]}
            y2={b[1]}
            strokeWidth={l.axis ? (faint ? 1.6 : 2) : 0.8}
            className={l.axis && faint ? "stroke-zinc-400 dark:stroke-zinc-600" : undefined}
          />
        );
      })}
    </g>
  );
}

function Arrow({
  v,
  color,
  w = 3,
  opacity = 1,
  label,
}: {
  v: Vec;
  color: string;
  w?: number;
  opacity?: number;
  label?: string;
}) {
  const [tx, ty] = P(v);
  const len = Math.hypot(tx, ty);
  if (len < 1e-4) return null;
  const ux = tx / len;
  const uy = ty / len;
  const hs = Math.min(10, len * 0.5);
  const bx = tx - ux * hs;
  const by = ty - uy * hs;
  return (
    <g opacity={opacity}>
      <line x1={0} y1={0} x2={bx} y2={by} stroke={color} strokeWidth={w} />
      <polygon
        points={`${tx},${ty} ${bx - uy * hs * 0.4},${by + ux * hs * 0.4} ${bx + uy * hs * 0.4},${by - ux * hs * 0.4}`}
        fill={color}
      />
      {label && (
        <text x={tx + ux * 14} y={ty + uy * 14 + 4} textAnchor="middle" fill={color} className="text-[11px] font-mono font-bold">
          {label}
        </text>
      )}
    </g>
  );
}

/** 过原点、沿某方向的无限长虚线（用世界坐标长度截断） */
function DirLine({ dir, color, dash = "5 5", w = 1.5, opacity = 0.8, label }: { dir: Vec; color: string; dash?: string; w?: number; opacity?: number; label?: string }) {
  const u = norm(dir);
  const a = P([u[0] * 6.5, u[1] * 6.5]);
  const b = P([-u[0] * 6.5, -u[1] * 6.5]);
  const lp = P([u[0] * 3.9, u[1] * 3.9]);
  return (
    <g opacity={opacity}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} />
      {label && (
        <text x={lp[0]} y={lp[1]} textAnchor="middle" fill={color} className="text-[10px] font-mono">
          {label}
        </text>
      )}
    </g>
  );
}

const playBtn =
  "text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors";
const presetBtn =
  "text-xs px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors";

/* ── 沙盒一：转动 v，猎捕特征方向 ────────────────── */

const A: Mat = [2, 1, 1, 2]; // [[2,1],[1,2]]，特征方向 ±45°，特征值 3 和 1

function HuntSandbox() {
  const [theta, setTheta] = useState(20);
  const reset = () => setTheta(20);

  const v = deg2vec(theta);
  const w = apply(A, v);
  const dot = v[0] * w[0] + v[1] * w[1];
  const cross = v[0] * w[1] - v[1] * w[0];
  /** Av 相对 v 转过的角度（带符号），共线时为 0 */
  const dev = (Math.atan2(cross, dot) * 180) / Math.PI;
  const found = Math.abs(dev) < 0.5;
  const lambda = dot; // |v| = 1 时，共线情况下 Av = (v·Av) v
  /** 这枚矩阵能造成的最大偏转约 30°，用它做「共线程度」进度条 */
  const closeness = Math.max(0, 1 - Math.abs(dev) / 30);

  return (
    <VizPanel
      title="固定矩阵 A = [[2,1],[1,2]]：转动 v，找不被扭转的方向"
      onReset={reset}
      controls={
        <>
          <Slider label="v 的角度 θ" value={theta} min={0} max={180} step={1} onChange={setTheta} format={(x) => `${x.toFixed(0)}°`} />
          <div className="flex items-center gap-3">
            <span className="text-xs text-zinc-500 w-24 shrink-0">共线程度</span>
            <div className="flex-1 h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${found ? "bg-emerald-400" : "bg-indigo-400"}`}
                style={{ width: `${(closeness * 100).toFixed(1)}%` }}
              />
            </div>
            <span className="w-16 shrink-0 text-right font-mono text-xs tabular-nums">{Math.abs(dev).toFixed(1)}°</span>
          </div>
          {found ? (
            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
              🎯 找到了！Av 与 v 共线：Av ≈ {lambda.toFixed(1)}·v —— v 是特征向量，特征值 λ = {lambda.toFixed(1)}
            </p>
          ) : (
            <p className="text-sm text-zinc-500">
              Av 偏离 v 的方向 {Math.abs(dev).toFixed(1)}°{Math.abs(dev) > 20 ? " —— 扭得很厉害，继续找" : "，接近了……"}
            </p>
          )}
        </>
      }
    >
      <svg viewBox="-234 -166 468 332" className="w-full select-none">
        <Grid faint />
        <Grid m={A} />
        <DirLine dir={v} color={found ? "#34d399" : "#f472b6"} opacity={found ? 0.9 : 0.35} />
        <Arrow v={w} color="#facc15" label="Av" />
        <Arrow v={v} color="#f472b6" label="v" />
      </svg>
    </VizPanel>
  );
}

/* ── 沙盒二：矩阵动物园 + 反复施加 A（幂迭代） ────── */

const R30 = Math.PI / 6;
const ZOO: { name: string; m: Mat; eigen: { deg: number; label: string }[]; dom: number | null }[] = [
  { name: "对称 [[2,1],[1,2]]", m: [2, 1, 1, 2], eigen: [{ deg: 45, label: "λ=3" }, { deg: 135, label: "λ=1" }], dom: 45 },
  { name: "剪切 [[1,1],[0,1]]", m: [1, 0, 1, 1], eigen: [{ deg: 0, label: "λ=1" }], dom: 0 },
  { name: "旋转 30°", m: [Math.cos(R30), Math.sin(R30), -Math.sin(R30), Math.cos(R30)], eigen: [], dom: null },
];

const V0: Vec = norm([0.94, -0.34]);

function PowerSandbox() {
  const [pi, setPi] = useState(0);
  const [vec, setVec] = useState<Vec>(V0);
  const [trail, setTrail] = useState<Vec[]>([]);
  const [steps, setSteps] = useState(0);
  const [running, setRunning] = useState(false);
  const raf = useRef(0);
  const vecRef = useRef<Vec>(V0);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const setV = (v: Vec) => {
    vecRef.current = v;
    setVec(v);
  };
  const stop = () => {
    cancelAnimationFrame(raf.current);
    setRunning(false);
  };
  const clearHistory = () => {
    setTrail([]);
    setSteps(0);
  };

  /** 反复做「乘 A → 归一化」，每步 500ms 平滑插值，最多 maxSteps 步 */
  const run = (maxSteps: number) => {
    cancelAnimationFrame(raf.current);
    setRunning(true);
    const m = ZOO[pi].m;
    let done = 0;
    let from = vecRef.current;
    let to = norm(apply(m, from));
    let t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 500);
      const e = p * p * (3 - 2 * p);
      setV(norm([from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e]));
      if (p >= 1) {
        done++;
        setSteps((s) => s + 1);
        const prev = from;
        setTrail((tr) => [...tr.slice(-6), prev]);
        if (done >= maxSteps) {
          setRunning(false);
          return;
        }
        from = to;
        to = norm(apply(m, from));
        t0 = now;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const randomize = () => {
    stop();
    const a = Math.random() * Math.PI * 2;
    setV([Math.cos(a), Math.sin(a)]);
    clearHistory();
  };
  const pick = (i: number) => {
    stop();
    setPi(i);
    clearHistory();
  };
  const reset = () => {
    stop();
    setPi(0);
    setV(V0);
    clearHistory();
  };

  const zoo = ZOO[pi];
  const ang = (Math.atan2(vec[1], vec[0]) * 180) / Math.PI;
  let toDom: number | null = null;
  if (zoo.dom !== null) {
    let d = Math.abs((((ang - zoo.dom) % 180) + 180) % 180);
    if (d > 90) d = 180 - d;
    toDom = d;
  }

  return (
    <VizPanel
      title="换矩阵观察特征方向，再反复施加 A 看向量往哪贴"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            {ZOO.map((z, i) => (
              <button key={z.name} onClick={() => pick(i)} className={`${presetBtn} ${i === pi ? "ring-1 ring-indigo-400" : ""}`}>
                {z.name}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => (running ? stop() : run(30))} className={playBtn}>
              {running ? "⏸ 暂停" : "▶ 反复施加 A"}
            </button>
            <button onClick={() => !running && run(1)} className={presetBtn}>
              施加一次 ×A
            </button>
            <button onClick={randomize} className={presetBtn}>
              🎲 随机初始向量
            </button>
          </div>
          <p className="text-xs font-mono text-zinc-500">
            已施加 A 共 {steps} 次
            {toDom !== null
              ? `　|　与主特征方向夹角 ${toDom.toFixed(1)}°${steps > 3 && toDom < 1 ? "　✅ 贴上了" : ""}`
              : "　|　没有实特征方向 —— 它永远在转圈"}
          </p>
        </>
      }
    >
      <svg viewBox="-234 -166 468 332" className="w-full select-none">
        <Grid faint />
        <Grid m={zoo.m} />
        {zoo.eigen.map((e) => (
          <DirLine key={e.deg} dir={deg2vec(e.deg)} color="#34d399" label={e.label} />
        ))}
        {trail.map((t, i) => (
          <Arrow key={i} v={[t[0] * 2.2, t[1] * 2.2]} color="#38bdf8" w={1.5} opacity={0.12 + (0.5 * (i + 1)) / trail.length} />
        ))}
        <Arrow v={[vec[0] * 2.2, vec[1] * 2.2]} color="#facc15" w={3.5} label="v" />
      </svg>
    </VizPanel>
  );
}

/* ── 页面正文 ─────────────────────────────────────── */

export default function Eigen() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          上一页你看到：一个矩阵会把整张网格搅动起来——几乎每个向量都被拉长、压短，
          还被<b>扭到别的方向</b>。乱局之中有没有「定海神针」？
          有的：某些特殊方向上的向量，被 A 作用后<b>只伸缩、不转向</b>，
          它们叫<b>特征向量</b>，伸缩的倍数叫<b>特征值</b>：<TeX math="A\vec{v} = \lambda\vec{v}" />。
        </p>
        <p>
          抓住这些方向，就抓住了变换的骨架——在特征方向上看，再复杂的矩阵也只是几次「纯拉伸」。
          这正是矩阵对角化、PCA、PageRank、微分方程稳定性分析的共同起点。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：猎捕不转向的方向">
        <p>
          固定矩阵 <TeX math="A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}" />
          。粉色的 v 是一个单位向量，黄色的 Av 是它被 A 作用后的样子。
          拖动滑块转动 v，<b>注意看两支箭什么时候排成一条线</b>——「共线程度」条会告诉你有多接近。
        </p>
        <HuntSandbox />
        <p className="text-sm text-zinc-500">
          试试：慢慢从 0° 扫到 180°。你会在两个角度上触发「找到了」——一次 Av 是 v 的 3 倍长，
          一次和 v 一样长。再注意：v 转过 45° 附近时，Av「抢先」冲向 45°；过了 45° 它又落在后面——
          特征方向就像水流中的分水岭。
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          <TeX math="A\vec{v} = \lambda\vec{v}" /> 读出来就是一句话：
          <b>对 v 而言，矩阵 A 退化成了一个普通数字 λ</b>。
          矩阵有无穷多种花样，但在自己的特征方向上，它只会做小学生都会的乘法。
          刚才那枚矩阵在 45° 方向上是「×3」，在 135° 方向上是「×1」——
          知道了这两件事，整个变换就重建出来了：任何向量都可以拆到这两个方向上分头处理。
        </p>
        <p>
          还要注意：特征向量说的其实是<b>方向（一整条过原点的直线）</b>。
          v 是特征向量，那 2v、-v 也都是——它们躺在同一条线上，被 A 作用后这条线整体映回自己。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：矩阵动物园与幂迭代">
        <p>
          不是每个矩阵都这么慷慨。切换下面三枚矩阵，绿色虚线标出它们的特征方向：
          对称矩阵有<b>两条互相垂直</b>的；剪切矩阵只剩<b>一条</b>（x 轴）；
          旋转矩阵<b>一条也没有</b>——每个方向都被转走了。
          再按「▶ 反复施加 A」：把向量反复乘 A 并归一化，看它去哪。
        </p>
        <PowerSandbox />
        <p className="text-sm text-zinc-500">
          试试：在对称矩阵下随机几次初始向量再播放——几乎总是贴向 λ=3 的方向，因为每乘一次 A，
          「×3 的成分」就比「×1 的成分」多占一分便宜，反复施加后赢家通吃。
          这个「反复乘 A 找主特征方向」的把戏叫幂迭代：Google 的 PageRank 排名和 PCA 找数据主方向，
          本质上都是它。再切到旋转矩阵播放：转圈永不收敛——没有实特征方向可贴。
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="剪切矩阵 [[1,1],[0,1]] 为什么只有一条特征方向？其他方向差在哪？"
          hint="剪切把每条水平线沿自身滑动。x 轴上的向量动了吗？一个斜向上的向量呢？"
        >
          x 轴上的向量在剪切下<b>纹丝不动</b>（λ=1），所以 x 轴是特征方向。
          而任何带 y 分量的向量 (x, y)，被剪切成 (x+y, y)——y 没变、x 变了，
          方向必然向 x 轴<b>倾倒一点</b>，但永远倒不平（y 分量还在），所以永远回不到自己的方向。
          于是特征方向只有一条。这也是幂迭代在剪切下收敛特别慢的原因：每一步只倒一点点。
        </Reveal>
        <Reveal
          question="如果 Av = -2v（特征值是负数），画面上 v 和 Av 长什么样？v 还算特征向量吗？"
          hint="「共线」不要求同向。"
        >
          Av 和 v 在<b>同一条直线上，但指向相反</b>，长度是 2 倍。v 仍然是货真价实的特征向量：
          它所在的那条直线被 A 映回了自己，只是「拉伸 2 倍再掉头」。
          记住判据是<b>共线</b>（不转出那条线），不是同向——负特征值就是「伸缩 + 翻面」。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「特征向量是被变换后完全不动的向量，长度也不变」">
          不动的要求太苛刻了。特征向量只承诺<b>不转向</b>，长度随便变：
          沙盒里 45° 方向的向量被拉长到 3 倍，依然是特征向量（λ=3）。
          只有 λ=1 的特征向量才真的原地不动——比如剪切矩阵下 x 轴上的向量。
          「不动」是特例，「共线」才是定义。
        </Misconception>
        <Misconception wrong="「每个矩阵都有实特征向量，找就完了」">
          反例就在沙盒里：旋转 30° 的矩阵把<b>每一个</b>方向都转走 30°，
          没有任何方向被映回自己——幂迭代永远转圈。它的特征值是一对复数
          （<TeX math="\cos 30° \pm i \sin 30°" />），在实平面上没有对应的箭。
          2×2 实矩阵可能有 2 条、1 条或 0 条实特征方向，三种情况你都见过了。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              某矩阵 A 有一个特征值 <TeX math="\lambda = 0" />，对应特征向量 v。这意味着什么？
            </>
          }
          options={[
            {
              text: "Av = 0：整条 v 方向被压扁进原点，且 det(A) = 0",
              correct: true,
              explain:
                "Av = 0·v = 0，v 方向上的一切都被拍进原点——空间被压掉了一个维度，面积缩放比（行列式）必为 0。反过来 det(A)=0 也保证存在这样的方向。",
            },
            {
              text: "v 是零向量",
              correct: false,
              explain: "定义里特征向量必须非零（零向量对任何 λ 都「成立」，没有信息量）。是 Av 等于零，不是 v 等于零。",
            },
            {
              text: "A 是零矩阵",
              correct: false,
              explain: "不必。比如投影矩阵 [[1,0],[0,0]]：y 方向的特征值是 0，但 x 方向的特征值是 1，矩阵本身远不是零。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              对角矩阵 <TeX math="\begin{bmatrix} 3 & 0 \\ 0 & 2 \end{bmatrix}" /> 的特征向量在哪些方向？
            </>
          }
          options={[
            {
              text: "x 轴方向（λ=3）和 y 轴方向（λ=2）",
              correct: true,
              explain: "对角矩阵就是「沿坐标轴分别拉伸」：(1,0)→(3,0)，(0,1)→(0,2)，两条轴都只伸缩不转向。对角矩阵 = 特征方向恰好摆在坐标轴上的矩阵——这就是「对角化」想制造的局面。",
            },
            {
              text: "45° 方向，因为 3 和 2 的「平均」在中间",
              correct: false,
              explain: "试一下就露馅：(1,1)→(3,2)，方向从 45° 转到了约 33.7°，被扭转了，不是特征向量。",
            },
            {
              text: "没有实特征方向",
              correct: false,
              explain: "别把它和旋转搞混。对角矩阵不转任何东西，两条坐标轴都是现成的特征方向。",
            },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          你已经握住了变换的骨架：在特征方向上，矩阵只是数字。下一步自然是把这件事用足——
          <b>换到以特征向量为基的坐标系里，矩阵就变成对角矩阵</b>，这就是对角化；
          算 <TeX math="A^{100}" /> 从此只是把特征值各自 100 次方。
          往应用走，「反复施加 A 贴向主方向」会长成 PageRank 与 PCA；
          往理论走，行列式（所有特征值之积）和迹（之和）会把前面学的概念串成一张网。
        </p>
      </Section>
    </>
  );
}
