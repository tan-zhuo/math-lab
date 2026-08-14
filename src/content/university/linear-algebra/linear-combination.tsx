import { useMemo, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/* ── 页面内私有的 2D SVG 工具 ─────────────────────── */

type Vec = [number, number];

const S = 36; // 每单位像素
const P = (v: Vec): Vec => [v[0] * S, -v[1] * S]; // 数学坐标 → SVG 坐标（y 翻转）
const add = (u: Vec, v: Vec): Vec => [u[0] + v[0], u[1] + v[1]];
const mul = (v: Vec, k: number): Vec => [v[0] * k, v[1] * k];

/** 浅色细网格 + 坐标轴 */
function BaseGrid({ range = 6 }: { range?: number }) {
  const lines: { p1: Vec; p2: Vec; axis: boolean }[] = [];
  for (let i = -range; i <= range; i++) {
    lines.push({ p1: [i, -range], p2: [i, range], axis: i === 0 });
    lines.push({ p1: [-range, i], p2: [range, i], axis: i === 0 });
  }
  return (
    <g className="stroke-zinc-200 dark:stroke-zinc-800">
      {lines.map((l, i) => {
        const a = P(l.p1);
        const b = P(l.p2);
        return (
          <line
            key={i}
            x1={a[0]}
            y1={a[1]}
            x2={b[0]}
            y2={b[1]}
            strokeWidth={l.axis ? 1.8 : 0.8}
            className={l.axis ? "stroke-zinc-400 dark:stroke-zinc-600" : undefined}
          />
        );
      })}
    </g>
  );
}

/** 带箭头的向量 */
function Arrow({
  v,
  o = [0, 0],
  color,
  w = 2.5,
  opacity = 1,
  dash,
  label,
}: {
  v: Vec;
  o?: Vec;
  color: string;
  w?: number;
  opacity?: number;
  dash?: string;
  label?: string;
}) {
  const [ox, oy] = P(o);
  const [tx, ty] = P(add(o, v));
  const dx = tx - ox;
  const dy = ty - oy;
  const len = Math.hypot(dx, dy);
  if (len < 1e-4) return null;
  const ux = dx / len;
  const uy = dy / len;
  const hs = Math.min(10, len * 0.5);
  const bx = tx - ux * hs;
  const by = ty - uy * hs;
  return (
    <g opacity={opacity}>
      <line x1={ox} y1={oy} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeDasharray={dash} />
      <polygon
        points={`${tx},${ty} ${bx - uy * hs * 0.4},${by + ux * hs * 0.4} ${bx + uy * hs * 0.4},${by - ux * hs * 0.4}`}
        fill={color}
      />
      {label && (
        <text x={tx + ux * 12} y={ty + uy * 12 + 4} textAnchor="middle" fill={color} className="text-[11px] font-mono font-bold">
          {label}
        </text>
      )}
    </g>
  );
}

/* ── 沙盒一：线性组合 av + bw ─────────────────────── */

function ComboSandbox() {
  const [vx, setVx] = useState(2);
  const [vy, setVy] = useState(0.5);
  const [wx, setWx] = useState(0.5);
  const [wy, setWy] = useState(1.5);
  const [a, setA] = useState(1.2);
  const [b, setB] = useState(1);
  const reset = () => {
    setVx(2); setVy(0.5); setWx(0.5); setWy(1.5); setA(1.2); setB(1);
  };

  const v: Vec = [vx, vy];
  const w: Vec = [wx, wy];
  const av = mul(v, a);
  const bw = mul(w, b);
  const sum = add(av, bw);
  const [pAv, pBw, pSum] = [P(av), P(bw), P(sum)];

  return (
    <VizPanel
      title="调 v、w 的分量和系数 a、b，看 av + bw 落在哪"
      onReset={reset}
      controls={
        <>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
            <Slider label="v 的 x" value={vx} min={-3} max={3} step={0.1} onChange={setVx} format={(x) => x.toFixed(1)} />
            <Slider label="v 的 y" value={vy} min={-3} max={3} step={0.1} onChange={setVy} format={(x) => x.toFixed(1)} />
            <Slider label="w 的 x" value={wx} min={-3} max={3} step={0.1} onChange={setWx} format={(x) => x.toFixed(1)} />
            <Slider label="w 的 y" value={wy} min={-3} max={3} step={0.1} onChange={setWy} format={(x) => x.toFixed(1)} />
            <Slider label="系数 a" value={a} min={-2.5} max={2.5} step={0.1} onChange={setA} format={(x) => x.toFixed(1)} />
            <Slider label="系数 b" value={b} min={-2.5} max={2.5} step={0.1} onChange={setB} format={(x) => x.toFixed(1)} />
          </div>
          <p className="text-xs font-mono text-zinc-500 pt-1">
            {a.toFixed(1)}·v + {b.toFixed(1)}·w = ({sum[0].toFixed(2)}, {sum[1].toFixed(2)})
          </p>
        </>
      }
    >
      <svg viewBox="-234 -166 468 332" className="w-full select-none">
        <BaseGrid />
        {/* 平行四边形 */}
        <polygon
          points={`0,0 ${pAv[0]},${pAv[1]} ${pSum[0]},${pSum[1]} ${pBw[0]},${pBw[1]}`}
          className="fill-amber-400/10 stroke-amber-400/40"
          strokeWidth={1}
        />
        {/* 原向量（细） */}
        <Arrow v={v} color="#818cf8" w={1.8} opacity={0.55} label="v" />
        <Arrow v={w} color="#f472b6" w={1.8} opacity={0.55} label="w" />
        {/* 伸缩后的 av、bw（半透明）与首尾相接的虚线 */}
        <Arrow v={av} color="#818cf8" w={3} opacity={0.5} label="av" />
        <Arrow v={bw} color="#f472b6" w={3} opacity={0.5} label="bw" />
        <Arrow v={bw} o={av} color="#f472b6" w={1.5} opacity={0.35} dash="4 4" />
        {/* 结果（实色） */}
        <Arrow v={sum} color="#facc15" w={3.5} label="av+bw" />
      </svg>
    </VizPanel>
  );
}

/* ── 沙盒二：张成空间 —— 撒点看可达范围 ───────────── */

function SpanSandbox() {
  const [vx, setVx] = useState(2);
  const [vy, setVy] = useState(1);
  const [wx, setWx] = useState(-1);
  const [wy, setWy] = useState(1.5);
  const [showCloud, setShowCloud] = useState(false);
  const reset = () => {
    setVx(2); setVy(1); setWx(-1); setWy(1.5); setShowCloud(false);
  };
  const makeCollinear = () => {
    setWx(-vx * 0.75);
    setWy(-vy * 0.75);
    setShowCloud(true);
  };

  const cross = vx * wy - vy * wx; // 共线判据
  const collinear = Math.abs(cross) < 0.08;

  // a、b 取遍网格值，撒出几百个 av + bw 的点
  const cloud = useMemo(() => {
    if (!showCloud) return [];
    const pts: Vec[] = [];
    for (let a = -4; a <= 4.001; a += 0.5) {
      for (let b = -4; b <= 4.001; b += 0.5) {
        pts.push(P([a * vx + b * wx, a * vy + b * wy]));
      }
    }
    return pts;
  }, [showCloud, vx, vy, wx, wy]);

  return (
    <VizPanel
      title="张成空间：av + bw 一共能到达哪些点？"
      onReset={reset}
      controls={
        <>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
            <Slider label="v 的 x" value={vx} min={-3} max={3} step={0.1} onChange={setVx} format={(x) => x.toFixed(1)} />
            <Slider label="v 的 y" value={vy} min={-3} max={3} step={0.1} onChange={setVy} format={(x) => x.toFixed(1)} />
            <Slider label="w 的 x" value={wx} min={-3} max={3} step={0.1} onChange={setWx} format={(x) => x.toFixed(1)} />
            <Slider label="w 的 y" value={wy} min={-3} max={3} step={0.1} onChange={setWy} format={(x) => x.toFixed(1)} />
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => setShowCloud((s) => !s)}
              className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
            >
              {showCloud ? "隐藏点云" : "✨ 撒点：显示张成"}
            </button>
            <button
              onClick={makeCollinear}
              className="text-xs px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            >
              把 w 变成 v 的倍数（共线）
            </button>
          </div>
          {showCloud && (
            <p className={`text-xs pt-1 ${collinear ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
              {collinear
                ? "点云塌缩成一条直线！v 和 w 线性相关，张成从整个平面退化成一条线。"
                : "点云铺满整个平面 —— v 和 w 线性无关，它们张成整个 ℝ²。"}
            </p>
          )}
        </>
      }
    >
      <svg viewBox="-234 -166 468 332" className="w-full select-none">
        <BaseGrid />
        {cloud.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={2} fill="#38bdf8" opacity={0.45} />
        ))}
        <Arrow v={[vx, vy]} color="#818cf8" w={3} label="v" />
        <Arrow v={[wx, wy]} color="#f472b6" w={3} label="w" />
      </svg>
    </VizPanel>
  );
}

/* ── 页面正文 ─────────────────────────────────────── */

export default function LinearCombination() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          上一页我们学会了向量的两种基本操作：<b>伸缩</b>（数乘）和<b>相加</b>。
          把它们合在一起用，就得到线性代数里出镜率最高的动作——
          <b>线性组合</b>：<TeX math="a\vec{v} + b\vec{w}" />。
        </p>
        <p>
          随之而来一个关键问题：给定几支箭，通过伸缩和相加，
          <b>到底能到达空间里的哪些地方？</b>能到达的全部地点，
          就叫这几支箭的「张成空间」（span）。它划定了这组向量的活动范围。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：伸缩再相加">
        <p>
          下面有两支箭 v（蓝紫）和 w（粉），系数 a、b 分别把它们伸缩成 av、bw（半透明），
          再首尾相接得到黄色的 <TeX math="a\vec{v}+b\vec{w}" />。
          淡黄色的平行四边形就是这次「接力」围出的形状。
        </p>
        <ComboSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 a 调成负数，av 掉头了吗？固定 v、w，只动 a 和 b，
          黄色箭尖是不是可以被你「遥控」到平面上几乎任何位置？
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          系数 (a, b) 就像两个<b>操纵杆</b>：a 控制沿 v 方向走多远，b 控制沿 w 方向走多远。
          只要 v 和 w 不指向同一条直线，这两个操纵杆就能把你送到平面上<b>任何一点</b>——
          我们说 v 和 w <b>张成了整个平面</b>。
        </p>
        <p>
          反过来，如果 w 恰好躺在 v 所在的直线上（<b>共线</b>），
          那 bw 提供的只是 v 方向上「已经有的」移动能力——第二个操纵杆废了，
          你永远被锁在一条直线上。这时我们说 v、w <b>线性相关</b>：w 没有贡献任何新方向。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：亲眼看见张成">
        <p>
          让 a、b 各自取遍一批网格值，把所有 <TeX math="a\vec{v}+b\vec{w}" /> 的落点撒出来。
          点「撒点」按钮看看可达范围，再点「把 w 变成 v 的倍数」——注意看点云的命运。
        </p>
        <SpanSandbox />
        <p className="text-sm text-zinc-500">
          试试：共线之后手动把 w 的某个分量微调 0.1，点云「砰」地重新展开成平面——
          线性无关是常态，线性相关是一根头发丝般脆弱的巧合。
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="在平面里再加第三支箭 u，三支箭的张成会比两支更大吗？"
          hint="两支不共线的箭已经能到达平面上任何一点了，u 自己也是平面上的一点……"
        >
          不会。只要 v、w 已经张成整个平面，u 必然能写成 <TeX math="a\vec{v}+b\vec{w}" /> ——
          它是「多余」的，加进来张成还是那个平面。所以平面里任何三个向量必定线性相关：
          <b>二维空间最多容纳两个互相独立的方向</b>。这正是「维数」这个词的深层含义。
        </Reveal>
        <Reveal
          question="只有一支非零箭 v，它的张成是什么？如果 v 是零向量呢？"
          hint="所有 av 的落点连起来是什么图形？"
        >
          一支非零箭的张成是一条<b>过原点的直线</b>（a 取遍所有实数，av 在这条线上来回滑动）。
          零向量的张成更惨：不管 a 是几，a·0 = 0，张成只有原点一个点。
          注意所有张成都<b>必过原点</b>——因为 a=b=0 永远是合法的取值。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「两个向量的张成一定是整个平面」">
          得看它们是否共线。v=(2,1) 和 w=(-4,-2) 的任何组合
          <TeX math="\ a\vec{v}+b\vec{w}=(2a-4b)\,(1,\ 0.5)" />，
          永远被困在直线 y = x/2 上。张成是平面还是直线，取决于 w 有没有提供<b>新方向</b>，
          而不是取决于向量的个数。
        </Misconception>
        <Misconception wrong="「线性相关就是两个向量方向完全相同」">
          方向相反也算：v 和 -3v 共线，照样线性相关。更一般的定义是
          「其中某个向量能被其余向量组合出来」——三个向量中任何一个落在另外两个的张成里，
          整组就线性相关，哪怕它们两两都不共线。比如 (1,0)、(0,1)、(1,1)：
          第三个 = 前两个之和。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              v = (1, 2)，w = (3, 6)，它们的张成是什么？
            </>
          }
          options={[
            { text: "整个平面", correct: false, explain: "w = 3v，两支箭共线，第二个「操纵杆」失效了。" },
            { text: "一条过原点的直线", correct: true, explain: "w 是 v 的 3 倍，所有组合都被锁在 y = 2x 这条直线上。" },
            { text: "只有原点", correct: false, explain: "只有当 v、w 都是零向量时张成才缩成原点。" },
          ]}
        />
        <Quiz
          question="要把点 (5, 7) 写成 a(1,0) + b(0,1)，a 和 b 是多少？"
          options={[
            { text: "a=5, b=7", correct: true, explain: "沿 x 方向走 5 步、沿 y 方向走 7 步。坐标本身就是一份「组合配方」——这正是下一页基向量思想的伏笔。" },
            { text: "a=7, b=5", correct: false, explain: "顺序反了：a 配的是 (1,0)，管 x 方向。" },
            { text: "无法做到", correct: false, explain: "(1,0) 和 (0,1) 不共线，张成整个平面，任何点都写得出来。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          你刚刚玩过的「用系数 (a, b) 遥控一个点」，其实就是<b>坐标系的本质</b>：
          每个坐标都是一份线性组合的配方，v 和 w 就是一组「基」。
          下一页我们让基向量自己动起来——当 î 和 ĵ 被搬到新位置，
          整个平面会跟着发生什么？那就是<b>线性变换与矩阵</b>。
        </p>
      </Section>
    </>
  );
}
