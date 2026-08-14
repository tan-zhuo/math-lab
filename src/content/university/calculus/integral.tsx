import { useEffect, useRef, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/** 通用绘图尺寸 */
const W = 480;
const P = 38;

/** 坐标映射工厂 */
const makeX = (x0: number, x1: number) => (x: number) =>
  P + ((x - x0) / (x1 - x0)) * (W - 2 * P);
const makeY = (y0: number, y1: number, hh: number) => (y: number) =>
  hh - P + 10 - ((y - y0) / (y1 - y0)) * (hh - 2 * P + 14);

/** 采样曲线路径 */
function curvePath(
  fn: (x: number) => number,
  sx: (x: number) => number,
  sy: (y: number) => number,
  a: number,
  b: number,
  n = 140
): string {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    pts.push(`${i === 0 ? "M" : "L"}${sx(x).toFixed(1)},${sy(fn(x)).toFixed(1)}`);
  }
  return pts.join("");
}

/** 坐标轴 */
function Axes({
  sx,
  sy,
  xTicks,
  yTicks,
  x0,
  x1,
  hh,
}: {
  sx: (x: number) => number;
  sy: (y: number) => number;
  xTicks: number[];
  yTicks: number[];
  x0: number;
  x1: number;
  hh: number;
}) {
  return (
    <g>
      <line x1={sx(x0)} y1={sy(0)} x2={sx(x1)} y2={sy(0)} className="stroke-zinc-300 dark:stroke-zinc-700" />
      <line x1={sx(0)} y1={hh - 8} x2={sx(0)} y2={8} className="stroke-zinc-300 dark:stroke-zinc-700" />
      {xTicks.map((t) => (
        <g key={`x${t}`}>
          <line x1={sx(t)} y1={sy(0) - 3} x2={sx(t)} y2={sy(0) + 3} className="stroke-zinc-300 dark:stroke-zinc-700" />
          <text x={sx(t)} y={sy(0) + 14} textAnchor="middle" fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">
            {t}
          </text>
        </g>
      ))}
      {yTicks.map((t) => (
        <text key={`y${t}`} x={sx(0) - 7} y={sy(t) + 3} textAnchor="end" fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">
          {t}
        </text>
      ))}
    </g>
  );
}

/* ---------------- 沙盒一：黎曼和 ---------------- */

interface FnDef {
  label: string;
  f: (x: number) => number;
  F: (x: number) => number; // 原函数，用于算精确值
  tex: string;
}

const FUNCS: FnDef[] = [
  {
    label: "抛物线",
    f: (x) => (x * x) / 4 + 1,
    F: (x) => (x * x * x) / 12 + x,
    tex: "f(x)=\\tfrac{x^2}{4}+1",
  },
  {
    label: "波浪",
    f: (x) => 1.5 + Math.sin(2 * x),
    F: (x) => 1.5 * x - Math.cos(2 * x) / 2,
    tex: "f(x)=1.5+\\sin 2x",
  },
  {
    label: "有正有负",
    f: (x) => ((x - 1) * (x - 3)) / 1.2,
    F: (x) => (x * x * x / 3 - 2 * x * x + 3 * x) / 1.2,
    tex: "f(x)=\\tfrac{(x-1)(x-3)}{1.2}",
  },
];

const H1 = 300;
const RX0 = -0.45;
const RX1 = 4.5;
const rsx = makeX(RX0, RX1);
const rsy = makeY(-1.7, 5.6, H1);

function RiemannSandbox() {
  const [n, setN] = useState(6);
  const [fi, setFi] = useState(0);
  const reset = () => {
    setN(6);
    setFi(0);
  };

  const { f, F } = FUNCS[fi];
  const dx = 4 / n;
  let riemann = 0;
  const rects: { x: number; fx: number }[] = [];
  for (let i = 0; i < n; i++) {
    const x = i * dx;
    const fx = f(x);
    riemann += fx * dx;
    rects.push({ x, fx });
  }
  const exact = F(4) - F(0);
  const err = riemann - exact;

  return (
    <VizPanel
      title="用矩形逼近曲线下的面积（左端点取高）"
      onReset={reset}
      controls={
        <>
          <div className="flex items-center gap-2 text-sm">
            <span className="w-24 shrink-0 text-zinc-600 dark:text-zinc-400">选一条曲线</span>
            {FUNCS.map((fn, i) => (
              <button
                key={fn.label}
                onClick={() => setFi(i)}
                className={`text-xs px-2.5 py-1 rounded-lg transition-colors ${
                  i === fi
                    ? "bg-indigo-500/20 text-indigo-600 dark:text-indigo-300"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                }`}
              >
                {fn.label}
              </button>
            ))}
          </div>
          <Slider label="矩形条数 n" value={n} min={2} max={100} step={1} onChange={setN} />
          <div className="font-mono text-sm text-zinc-600 dark:text-zinc-400">
            矩形总面积 = <b className="text-emerald-500">{riemann.toFixed(4)}</b>
            <span className="mx-2 text-zinc-400">vs</span>
            精确积分 = <b className="text-yellow-500">{exact.toFixed(4)}</b>
            <span className="ml-3">
              误差 <b className={Math.abs(err) < 0.05 ? "text-emerald-500" : "text-rose-500"}>{err >= 0 ? "+" : ""}{err.toFixed(4)}</b>
            </span>
          </div>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H1}`} className="w-full">
        <Axes sx={rsx} sy={rsy} xTicks={[1, 2, 3, 4]} yTicks={[-1, 2, 4]} x0={RX0} x1={RX1} hh={H1} />
        {/* 积分区间边界 */}
        <line x1={rsx(4)} y1={rsy(0)} x2={rsx(4)} y2={12} className="stroke-zinc-300 dark:stroke-zinc-700" strokeDasharray="3 4" />
        {/* 矩形们 */}
        {rects.map(({ x, fx }, i) => (
          <rect
            key={i}
            x={rsx(x)}
            y={rsy(Math.max(fx, 0))}
            width={rsx(x + dx) - rsx(x)}
            height={Math.abs(rsy(fx) - rsy(0))}
            fill={fx >= 0 ? "#34d399" : "#f472b6"}
            fillOpacity={0.3}
            stroke={fx >= 0 ? "#34d399" : "#f472b6"}
            strokeOpacity={0.75}
            strokeWidth={1}
          />
        ))}
        {/* 曲线 */}
        <path d={curvePath(f, rsx, rsy, -0.2, 4.35)} fill="none" stroke="#818cf8" strokeWidth={2.5} />
        <text x={rsx(RX0) + 4} y={18} fontSize={11} className="fill-zinc-500 dark:fill-zinc-400">
          区间 [0, 4]，绿色矩形面积记正，粉色记负
        </text>
      </svg>
    </VizPanel>
  );
}

/* ---------------- 沙盒二：微积分基本定理 ---------------- */

const g = (t: number) => Math.sin(t) + 0.5;
const G = (x: number) => 1 - Math.cos(x) + 0.5 * x; // ∫₀ˣ g，G(0)=0

const H2 = 225;
const FX0 = -0.55;
const FX1 = 6.8;
const fsx = makeX(FX0, FX1);
const fsyT = makeY(-1.0, 1.9, H2); // 上图：g(t)
const fsyB = makeY(-0.7, 4.2, H2); // 下图：G(x)

function FtcSandbox() {
  const [x, setX] = useState(2.0);
  const xRef = useRef(x);
  const rafRef = useRef<number | null>(null);

  const stop = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  };
  useEffect(() => stop, []);

  const moveX = (v: number) => {
    stop();
    xRef.current = v;
    setX(v);
  };
  const play = () => {
    stop();
    if (xRef.current > 6.2) xRef.current = 0;
    const step = () => {
      xRef.current = Math.min(6.28, xRef.current + 0.02);
      setX(xRef.current);
      rafRef.current = xRef.current < 6.28 ? requestAnimationFrame(step) : null;
    };
    rafRef.current = requestAnimationFrame(step);
  };
  const reset = () => {
    stop();
    xRef.current = 2.0;
    setX(2.0);
  };

  const gx = g(x);
  // 上图着色区域：从 0 沿曲线到 x，再回到轴上
  const areaPts: string[] = [`M${fsx(0).toFixed(1)},${fsyT(0).toFixed(1)}`];
  const m = 100;
  for (let i = 0; i <= m; i++) {
    const t = (x * i) / m;
    areaPts.push(`L${fsx(t).toFixed(1)},${fsyT(g(t)).toFixed(1)}`);
  }
  areaPts.push(`L${fsx(x).toFixed(1)},${fsyT(0).toFixed(1)}Z`);
  const areaPath = areaPts.join("");

  return (
    <VizPanel
      title="拖动 x：上图在攒面积，下图在画累积面积函数 F(x)"
      onReset={reset}
      controls={
        <>
          <Slider label="x" value={x} min={0} max={6.28} step={0.02} onChange={moveX} format={(v) => v.toFixed(2)} />
          <div className="flex items-center gap-3 text-sm">
            <button
              onClick={play}
              className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/25 transition-colors"
            >
              ▶ 播放
            </button>
            <span className="font-mono text-zinc-600 dark:text-zinc-400">
              面积增长速度 f(x) = <b className="text-yellow-500">{gx.toFixed(3)}</b>
              <span className="mx-2 text-zinc-400">=</span>
              F 曲线的斜率 F′(x) = <b className="text-yellow-500">{gx.toFixed(3)}</b>
            </span>
          </div>
        </>
      }
    >
      {/* 上图：f(t) 与累积的面积 */}
      <svg viewBox={`0 0 ${W} ${H2}`} className="w-full">
        <defs>
          <clipPath id="ftc-pos">
            <rect x={0} y={0} width={W} height={fsyT(0)} />
          </clipPath>
          <clipPath id="ftc-neg">
            <rect x={0} y={fsyT(0)} width={W} height={H2 - fsyT(0)} />
          </clipPath>
        </defs>
        <Axes sx={fsx} sy={fsyT} xTicks={[1, 2, 3, 4, 5, 6]} yTicks={[1]} x0={FX0} x1={FX1} hh={H2} />
        {/* 面积：轴上方绿、轴下方粉 */}
        <path d={areaPath} fill="#34d399" fillOpacity={0.3} clipPath="url(#ftc-pos)" />
        <path d={areaPath} fill="#f472b6" fillOpacity={0.35} clipPath="url(#ftc-neg)" />
        <path d={curvePath(g, fsx, fsyT, -0.3, 6.6)} fill="none" stroke="#818cf8" strokeWidth={2.5} />
        {/* 正在累加的「薄片」：高度就是 f(x) */}
        <line x1={fsx(x)} y1={fsyT(0)} x2={fsx(x)} y2={fsyT(gx)} stroke="#facc15" strokeWidth={4} strokeLinecap="round" />
        <circle cx={fsx(x)} cy={fsyT(gx)} r={4.5} fill="#facc15" />
        <text x={fsx(FX0) + 4} y={16} fontSize={11} className="fill-zinc-500 dark:fill-zinc-400">
          上图：f(t)=sin t + 0.5，着色 = 从 0 到 x 攒下的面积；黄杆 = 正在入账的薄片高度
        </text>
      </svg>
      {/* 下图：F(x) 与切线 */}
      <svg viewBox={`0 0 ${W} ${H2}`} className="w-full border-t border-zinc-200 dark:border-zinc-800">
        <defs>
          <clipPath id="ftc-clip-b">
            <rect x={fsx(FX0) + 2} y={6} width={fsx(FX1) - fsx(FX0) - 4} height={H2 - 12} />
          </clipPath>
        </defs>
        <Axes sx={fsx} sy={fsyB} xTicks={[1, 2, 3, 4, 5, 6]} yTicks={[1, 2, 3]} x0={FX0} x1={FX1} hh={H2} />
        {/* 整条 F 的淡影 + 已走过的实线 */}
        <path d={curvePath(G, fsx, fsyB, 0, 6.28)} fill="none" stroke="#34d399" strokeWidth={1.5} strokeOpacity={0.25} />
        {x > 0.01 && <path d={curvePath(G, fsx, fsyB, 0, x)} fill="none" stroke="#34d399" strokeWidth={2.5} />}
        {/* 切线：斜率恰是上图的 f(x) */}
        <g clipPath="url(#ftc-clip-b)">
          <line
            x1={fsx(x - 1)}
            y1={fsyB(G(x) - gx)}
            x2={fsx(x + 1)}
            y2={fsyB(G(x) + gx)}
            stroke="#facc15"
            strokeWidth={2}
            strokeDasharray="5 4"
          />
        </g>
        <line x1={fsx(x)} y1={H2 - 8} x2={fsx(x)} y2={8} className="stroke-zinc-300 dark:stroke-zinc-700" strokeDasharray="3 4" />
        <circle cx={fsx(x)} cy={fsyB(G(x))} r={5} fill="#facc15" />
        <text x={fsx(FX0) + 4} y={16} fontSize={11} className="fill-zinc-500 dark:fill-zinc-400">
          下图：累积面积 F(x) = 到 x 为止的总账；黄色虚线是它的切线
        </text>
      </svg>
    </VizPanel>
  );
}

/* ---------------- 页面 ---------------- */

export default function Integral() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          上一页你学会了「从位置求速度」——求导。现在把问题反过来：<b>只知道每一刻的速度，能把走过的路程攒回来吗？</b>
          如果速度恒定，一乘就完了。可速度在不停地变，「速度 × 时间」没法直接用。
        </p>
        <p>
          积分的策略朴素得惊人：把时间切成许多小段，每一小段里速度<b>几乎</b>不变，用矩形「小段速度 × 小段时间」冒充，
          再把无数薄片<b>全部加起来</b>。切得越细，冒充得越像。曲线下的面积、水库的蓄水量、变力做的功——全是同一套「切碎再求和」。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：黎曼和——矩形大军的围剿">
        <p>
          我们来算曲线在 <TeX math="[0, 4]" /> 上围出的面积。每个矩形以左端点的函数值为高。
          把 n 从 2 一路拖到 100，<b>盯着误差那一栏</b>。
        </p>
        <RiemannSandbox />
        <p className="text-sm text-zinc-500">
          试试：n=2 时矩形笨拙得可笑，n=100 时几乎和曲线严丝合缝。再切到「有正有负」那条曲线——
          轴下方的粉色矩形把面积记成<b>负数</b>，正负相互抵消。这不是 bug，后面会讲它为什么必须如此。
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          积分就是黎曼和在 n→∞ 时的极限：
        </p>
        <TeX block math="\int_0^4 f(x)\,\mathrm{d}x \;=\; \lim_{n\to\infty}\sum_{i=1}^{n} f(x_i)\,\Delta x" />
        <p>
          符号 <TeX math="\int" /> 本来就是一个拉长的 S（Sum，求和），<TeX math="\mathrm{d}x" /> 是那个「瘦到极致的宽度」。
          整条式子读作：<b>把无数片「高 × 微小宽度」的薄片加起来</b>。这和上一页的极限是同一种化解 0·∞ 的手艺——
          薄片个数在暴涨，每片面积在消失，两股力量恰好抗衡，收敛到一个干净的定值。
        </p>
        <p>
          还有一件事沙盒里已经剧透了：积分算的是<b>带符号的面积</b>。f 在轴上方记正、下方记负。
          只有这样，「由速度攒位移」才说得通——倒车的那段时间，位移就该被扣回去。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：微积分基本定理——本页的高潮">
        <p>
          现在做一件把整个微积分缝合起来的事。定义<b>累积面积函数</b>{" "}
          <TeX math="F(x)=\int_0^x f(t)\,\mathrm{d}t" />：上图着色区域随 x 增大而变化，下图把这笔「面积总账」画成曲线。
          <b>慢慢拖动 x，同时盯着两幅图</b>。
        </p>
        <FtcSandbox />
        <p className="text-sm text-zinc-500">
          试试：① 在 x≈1.57（f 的峰顶）附近，黄杆最高、面积攒得最快——下图的曲线恰好在此<b>最陡</b>。
          ② 在 x≈3.67，f 穿过零——下图切线瞬间<b>放平</b>，F 到达峰顶。③ 继续往右，f 变负、面积被扣账，F 掉头<b>下坡</b>。
          面积增长的快慢，永远等于此刻 f 的高度。
        </p>
        <p>
          这就是<b>微积分基本定理</b>：
        </p>
        <TeX block math="F'(x) = f(x)\qquad\text{即}\qquad \frac{\mathrm{d}}{\mathrm{d}x}\int_0^x f(t)\,\mathrm{d}t = f(x)" />
        <p>
          攒面积（积分）之后再求导，得回原来的 f——<b>积分与求导互为逆运算</b>。牛顿和莱布尼茨最伟大的发现就是这一句。
          它还送了个大礼：想算 <TeX math="\int_a^b f" />，不必真去切矩形，只要找到任何一个满足 <TeX math="F'=f" /> 的
          F（原函数），答案就是 <TeX math="F(b)-F(a)" />。沙盒一里那个「精确积分值」，就是这么算的。
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="n→∞ 时是无穷多个矩形相加，为什么加出来的不是无穷大，也不是 0？"
          hint="矩形个数在变多，但每个矩形的面积在变小。比一比这两个速度。"
        >
          单个矩形的面积约为 <TeX math="f(x_i)\cdot\frac{4}{n}" />，随 n 增大以 1/n 的速度消失；而矩形个数以 n 的速度增多。
          「个数 × 单片面积」中 n 与 1/n 恰好对消，剩下的正是各处高度的加权平均——一个有限的定值。
          这就是 0·∞ 型极限的又一次化解：不是靠魔法，是靠<b>两个变化速度的精确抗衡</b>。
        </Reveal>
        <Reveal
          question="骑车 10 分钟，速度表读数是 v(t)。∫v(t)dt 算出的是「骑了多远」吗？如果中途倒着推车走了一段呢？"
          hint="倒着走时，速度作为「带方向的量」是正还是负？粉色矩形登场了。"
        >
          积分算出的是<b>位移</b>（净挪动），不是路程。倒行那段 v(t) 为负，对应的面积记负账，把之前攒的位移扣掉一部分——
          就像沙盒二里 F 曲线的下坡段。想要「总共蹬了多远」（路程），得对速度的绝对值积分：<TeX math="\int |v(t)|\,\mathrm{d}t" />。
          位移与路程之别，正是「带符号面积」存在的理由。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「积分就是面积，所以永远是正的」">
          积分是<b>带符号的</b>面积。反例：<TeX math="\int_0^{2\pi}\sin x\,\mathrm{d}x = 0" />——上半周期攒的正面积
          被下半周期的负面积一分不剩地抵消，但那两块「看得见的面积」明明都存在。想要几何面积就取绝对值再积。
          正负抵消不是缺陷，而是让「速度积出位移」「电流积出电荷」这些物理账目成立的关键设计。
        </Misconception>
        <Misconception wrong="「积分和导数是两个不相干的运算」">
          它们是同一枚硬币的两面：求导问「这一瞬变化多快」，积分问「这些变化攒成了多少」。
          微积分基本定理把它们锁死：<TeX math="\frac{\mathrm{d}}{\mathrm{d}x}\int_0^x f(t)\,\mathrm{d}t = f(x)" />。
          具体证据就在沙盒二：f 高的地方 F 陡，f 为零的地方 F 平，f 为负的地方 F 降——F 的导数处处还原出 f。
          正因如此，「切碎求和」这种看似要算到天荒地老的活，才能靠「找原函数」一步到位。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              <TeX math="\int_0^3 2x\,\mathrm{d}x" /> 等于多少？
            </>
          }
          options={[
            {
              text: "6",
              correct: false,
              explain: "6 = f(3) 是曲线在右端点的高度，不是面积。积分要把 [0,3] 上所有薄片加起来。",
            },
            {
              text: "9",
              correct: true,
              explain: "找原函数：(x²)′ = 2x，所以答案是 F(3)−F(0) = 9−0 = 9。几何验证：这是一个底 3、高 6 的三角形，面积 3×6/2 = 9。两条路殊途同归。",
            },
            {
              text: "18",
              correct: false,
              explain: "18 = 3×6 是「底 × 右端高」的矩形面积，相当于只用 1 个矩形、还取了最大的高——高估了一倍。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              设 <TeX math="F(x)=\int_0^x f(t)\,\mathrm{d}t" />，且 f 在 x=2 处由正变负（f(2)=0）。F 在 x=2 处发生了什么？
            </>
          }
          options={[
            {
              text: "F 达到极大值",
              correct: true,
              explain: "F′ = f 在 2 的左边为正（F 在上坡）、右边为负（F 下坡），所以 x=2 是 F 的峰顶。沙盒二里 x≈3.67 处正是这一幕。",
            },
            {
              text: "F 等于 0",
              correct: false,
              explain: "f(2)=0 说明的是 F 的斜率为零，不是 F 本身为零。此前攒下的面积还在账上。",
            },
            {
              text: "F 也由正变负",
              correct: false,
              explain: "由正变负的是 F 的导数 f。F 本身只是从上坡转为下坡——山顶两侧海拔仍然可以都是正的。",
            },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          极限造出导数，导数的逆运算就是积分——微积分的主干到此合龙。往后每条路都从这里出发：
          <b>泰勒展开</b>用一串导数把函数拆成多项式；<b>微分方程</b>把「已知变化律，求原函数」变成整个物理学的语言；
          把「切碎再求和」的思想从线段搬到平面和空间，就是<b>多元微积分</b>里的二重、三重积分。
          你在沙盒二里看到的那对上下联动的图，会在所有这些地方一次次重现。
        </p>
      </Section>
    </>
  );
}
