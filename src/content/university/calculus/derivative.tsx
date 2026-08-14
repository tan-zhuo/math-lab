import { useEffect, useRef, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/** 主角函数及其导数 */
const f = (x: number) => (x * x * x) / 8 - x + 1;
const fp = (x: number) => (3 * x * x) / 8 - 1;

/** 绘图区（上图：f 的世界） */
const W = 480;
const H = 300;
const P = 38;
const X0 = -3.5;
const X1 = 3.5;
const Y0 = -1.4;
const Y1 = 3.4;
const sx = (x: number) => P + ((x - X0) / (X1 - X0)) * (W - 2 * P);
const sy = (y: number) => H - P - ((y - Y0) / (Y1 - Y0)) * (H - 2 * P);

/** 下图：f' 的世界（矮一些） */
const H2 = 210;
const D0 = -1.5;
const D1 = 1.8;
const sy2 = (y: number) => H2 - P + 8 - ((y - D0) / (D1 - D0)) * (H2 - 2 * P + 8);

/** 采样出 f 的曲线路径 */
function curvePath(fn: (x: number) => number, mapY: (y: number) => number): string {
  const pts: string[] = [];
  const n = 120;
  for (let i = 0; i <= n; i++) {
    const x = X0 + ((X1 - X0) * i) / n;
    pts.push(`${i === 0 ? "M" : "L"}${sx(x).toFixed(1)},${mapY(fn(x)).toFixed(1)}`);
  }
  return pts.join("");
}

function Axes({ mapY, yTicks, hh }: { mapY: (y: number) => number; yTicks: number[]; hh: number }) {
  return (
    <g>
      <line x1={sx(X0)} y1={mapY(0)} x2={sx(X1)} y2={mapY(0)} className="stroke-zinc-300 dark:stroke-zinc-700" />
      <line x1={sx(0)} y1={hh - 8} x2={sx(0)} y2={8} className="stroke-zinc-300 dark:stroke-zinc-700" />
      {[-3, -2, -1, 1, 2, 3].map((t) => (
        <g key={`x${t}`}>
          <line x1={sx(t)} y1={mapY(0) - 3} x2={sx(t)} y2={mapY(0) + 3} className="stroke-zinc-300 dark:stroke-zinc-700" />
          <text x={sx(t)} y={mapY(0) + 14} textAnchor="middle" fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">
            {t}
          </text>
        </g>
      ))}
      {yTicks.map((t) => (
        <text key={`y${t}`} x={sx(0) - 7} y={mapY(t) + 3} textAnchor="end" fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">
          {t}
        </text>
      ))}
    </g>
  );
}

/** 过 (a, f(a))、斜率 m 的直线，画满整个绘图区宽度 */
function SlopeLine({ a, m, color, dash, width = 2 }: { a: number; m: number; color: string; dash?: string; width?: number }) {
  const fa = f(a);
  return (
    <line
      x1={sx(X0)}
      y1={sy(fa + m * (X0 - a))}
      x2={sx(X1)}
      y2={sy(fa + m * (X1 - a))}
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dash}
    />
  );
}

/** 沙盒一：割线转成切线 */
function SecantSandbox() {
  const [a, setA] = useState(-1.8);
  const [h, setH] = useState(1.6);
  const hRef = useRef(h);
  const rafRef = useRef<number | null>(null);

  const stop = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  };
  useEffect(() => stop, []);

  const play = () => {
    stop();
    const step = () => {
      hRef.current = Math.max(0.001, hRef.current * 0.94);
      setH(hRef.current);
      rafRef.current = hRef.current > 0.001 ? requestAnimationFrame(step) : null;
    };
    rafRef.current = requestAnimationFrame(step);
  };
  const changeH = (v: number) => {
    stop();
    hRef.current = v;
    setH(v);
  };
  const reset = () => {
    stop();
    setA(-1.8);
    changeH(1.6);
  };

  const secant = (f(a + h) - f(a)) / h;

  return (
    <VizPanel
      title="割线的极限就是切线"
      onReset={reset}
      controls={
        <>
          <Slider label="定点 a" value={a} min={-2.6} max={2.6} step={0.05} onChange={setA} format={(v) => v.toFixed(2)} />
          <Slider label="间隔 h" value={h} min={0.001} max={2} step={0.001} onChange={changeH} format={(v) => v.toFixed(3)} />
          <div className="flex items-center gap-3 text-sm">
            <button
              onClick={play}
              className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/25 transition-colors"
            >
              ▶ h→0
            </button>
            <span className="font-mono text-zinc-600 dark:text-zinc-400">
              割线斜率 = <b className="text-pink-500">{secant.toFixed(3)}</b>
              <span className="mx-2 text-zinc-400">→</span>
              f′(a) = <b className="text-yellow-500">{fp(a).toFixed(3)}</b>
            </span>
          </div>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        <defs>
          <clipPath id="clip-sec">
            <rect x={sx(X0)} y={6} width={sx(X1) - sx(X0)} height={H - 12} />
          </clipPath>
        </defs>
        <Axes mapY={sy} yTicks={[1, 2, 3]} hh={H} />
        <path d={curvePath(f, sy)} fill="none" stroke="#818cf8" strokeWidth={2.5} />
        <g clipPath="url(#clip-sec)">
          {/* 真正的切线（淡淡的参照） */}
          <SlopeLine a={a} m={fp(a)} color="#facc15" dash="5 4" width={1.5} />
          {/* 割线 */}
          <SlopeLine a={a} m={secant} color="#f472b6" />
        </g>
        <circle cx={sx(a)} cy={sy(f(a))} r={5} fill="#f472b6" />
        <circle cx={sx(a + h)} cy={sy(f(a + h))} r={4} className="fill-white dark:fill-zinc-900" stroke="#f472b6" strokeWidth={2} />
        <text x={sx(a)} y={sy(f(a)) - 10} textAnchor="middle" fontSize={11} fill="#f472b6" fontWeight={600}>
          a
        </text>
        <text x={sx(a + h)} y={sy(f(a + h)) - 10} textAnchor="middle" fontSize={11} fill="#f472b6">
          a+h
        </text>
      </svg>
    </VizPanel>
  );
}

/** 沙盒二：导数也是函数 —— 描出 f' 的轨迹 */
function DerivativeCurveSandbox() {
  const [a, setA] = useState(-2.4);
  const [trace, setTrace] = useState<number[]>([-2.4]);
  const moveA = (v: number) => {
    setA(v);
    setTrace((t) => (t.some((u) => Math.abs(u - v) < 0.03) ? t : [...t, v]));
  };
  const reset = () => {
    setA(-2.4);
    setTrace([-2.4]);
  };
  const flat = Math.abs(fp(a)) < 0.06;

  return (
    <VizPanel
      title="慢慢拖动 a，扫过整个区间——下图会记住每一个 (a, f′(a))"
      onReset={reset}
      controls={
        <>
          <Slider label="定点 a" value={a} min={-2.6} max={2.6} step={0.02} onChange={moveA} format={(v) => v.toFixed(2)} />
          <div className="font-mono text-sm text-zinc-600 dark:text-zinc-400">
            切线斜率 f′({a.toFixed(2)}) = <b className={flat ? "text-emerald-500" : "text-yellow-500"}>{fp(a).toFixed(3)}</b>
            {flat && <span className="ml-2 text-emerald-500">← 切线水平了！</span>}
          </div>
        </>
      }
    >
      {/* 上图：f 与切线 */}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        <defs>
          <clipPath id="clip-der">
            <rect x={sx(X0)} y={6} width={sx(X1) - sx(X0)} height={H - 12} />
          </clipPath>
        </defs>
        <Axes mapY={sy} yTicks={[1, 2, 3]} hh={H} />
        <path d={curvePath(f, sy)} fill="none" stroke="#818cf8" strokeWidth={2.5} />
        <g clipPath="url(#clip-der)">
          <SlopeLine a={a} m={fp(a)} color={flat ? "#34d399" : "#facc15"} />
        </g>
        <line x1={sx(a)} y1={H - 8} x2={sx(a)} y2={8} className="stroke-zinc-300 dark:stroke-zinc-700" strokeDasharray="3 4" />
        <circle cx={sx(a)} cy={sy(f(a))} r={5} fill="#facc15" />
        <text x={sx(X0) + 4} y={18} fontSize={11} className="fill-zinc-500 dark:fill-zinc-400">
          上图：f(x) 与切线
        </text>
      </svg>
      {/* 下图：f' 的轨迹 */}
      <svg viewBox={`0 0 ${W} ${H2}`} className="w-full border-t border-zinc-200 dark:border-zinc-800">
        <Axes mapY={sy2} yTicks={[-1, 1]} hh={H2} />
        {trace.map((u) => (
          <circle key={u} cx={sx(u)} cy={sy2(fp(u))} r={2.5} fill="#34d399" opacity={0.85} />
        ))}
        <line x1={sx(a)} y1={H2 - 8} x2={sx(a)} y2={8} className="stroke-zinc-300 dark:stroke-zinc-700" strokeDasharray="3 4" />
        <circle cx={sx(a)} cy={sy2(fp(a))} r={5} fill="#facc15" />
        <text x={sx(X0) + 4} y={18} fontSize={11} className="fill-zinc-500 dark:fill-zinc-400">
          下图：每个 a 的斜率值，描成 f′(x)
        </text>
      </svg>
    </VizPanel>
  );
}

export default function Derivative() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          「这辆车的速度是 60 km/h」——这句话其实很奇怪。速度 = 路程 ÷ 时间，可「某一瞬间」的时间是 0，
          路程也是 0，0/0 算不出任何东西。但测速仪明明白白显示着 60。<b>「瞬时变化率」到底是什么？</b>
          这个问题困扰了人类两千年，直到牛顿和莱布尼茨用上一页的极限把它解决。
        </p>
        <p>
          解法就是导数：不硬算「一瞬间」，而是算「一小段的平均变化率」，再问它在这一小段<b>缩向 0 时的极限</b>。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：看着割线变成切线">
        <p>
          曲线是 <TeX math="f(x)=\frac{x^3}{8}-x+1" />。粉色的<b>割线</b>穿过曲线上两点：
          <TeX math="(a, f(a))" /> 和 <TeX math="(a+h, f(a+h))" />，它的斜率{" "}
          <TeX math="\frac{f(a+h)-f(a)}{h}" /> 是这一小段上的<b>平均</b>变化率。
          现在把 h 滑向 0，或者直接点「▶ h→0」看慢动作。
        </p>
        <SecantSandbox />
        <p className="text-sm text-zinc-500">
          试试：注意看 h 缩小时，粉色割线怎样悄悄转向、最后和黄色虚线（切线）合为一体；
          下方的割线斜率也一路收敛到 f′(a)。换几个 a 的位置再放一遍。
        </p>
      </Section>

      <Section icon="💡" title="关键直觉：三张面孔，一个本质">
        <p>
          <TeX math="f'(a)=\lim_{h\to 0}\frac{f(a+h)-f(a)}{h}" /> 这一个式子，同时有三种读法：
        </p>
        <p>
          <b>① 几何：曲线的坡度。</b>切线的斜率，就是曲线在这一点「有多陡」。
          <br />
          <b>② 物理：变化的快慢。</b>若 f(t) 是位置，f′(t) 就是瞬时速度——测速仪显示的 60，
          本质上就是一个「时间间隔缩向 0」的极限。
          <br />
          <b>③ 近似：最好的直线替身。</b>把曲线在 a 附近不停放大，它看起来越来越像一条直线——就是切线。
          所以在 a 附近可以用 <TeX math="f(a)+f'(a)\,h" /> 冒充 <TeX math="f(a+h)" />，这是工程和物理里最常用的一招（线性近似）。
        </p>
        <p>三张面孔说的是同一件事：<b>导数是函数在一点处的「局部放大后的样子」</b>。</p>
      </Section>

      <Section icon="➕" title="动手操作：导数自己也是一个函数">
        <p>
          每个 a 都有自己的 f′(a)——把这些值收集起来，就得到一个新函数 f′(x)。
          下面上下两个坐标系联动：上图是 f 和它的切线，下图记录你扫过的每一个点 <TeX math="(a, f'(a))" />。
          <b>慢慢把滑块从最左拖到最右</b>，亲手把导函数画出来。
        </p>
        <DerivativeCurveSandbox />
        <p className="text-sm text-zinc-500">
          试试：找到切线恰好水平（斜率变绿）的两个位置——那正是 f 的峰顶和谷底，而下图的轨迹恰好在那里<b>穿过零</b>。
          「求极值 = 解 f′(x)=0」的秘密，全在这幅图里。
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="g(x)=|x| 在 x=0 处有导数吗？"
          hint="分别从右边（h>0）和左边（h<0）算割线斜率 (g(h)-g(0))/h，两边的极限一样吗？"
        >
          右边的割线斜率恒为 +1，左边的恒为 −1，两个单侧极限打架，所以极限不存在——|x| 在 0 处<b>没有导数</b>。
          几何上看：尖角处放大多少倍都还是尖角，永远不会「变直」，所以没有唯一的切线。
          可导比连续更挑剔：曲线不但要连着，还得足够「光滑」。
        </Reveal>
        <Reveal
          question="为什么说切线是 a 附近「最好的」直线近似？别的直线不行吗？"
          hint="任何过 (a, f(a)) 的直线误差都随 h→0 消失。比一比：误差消失的「速度」一样吗？"
        >
          过 <TeX math="(a, f(a))" /> 的任意直线，误差都会随 h→0 趋于 0——这不稀奇，因为大家都过同一个点。
          区别在速度：斜率「不对」的直线，误差和 h <b>同阶</b>地缩小；只有斜率恰为 f′(a) 的切线，
          误差缩得<b>比 h 更快</b>（记作 o(h)）。「误差比 h 高一阶地消失」正是「最好」的严格含义，
          也是后面泰勒展开的起点。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「导数就是平均变化率」">
          平均变化率是<b>割线</b>的斜率，依赖你选了多长的区间；导数是<b>切线</b>的斜率，是割线在区间缩向 0 时的极限，
          只属于一个点。反例：开车 1 小时走了 60 km，平均速度 60 km/h——但途中你完全可能一脚油门到过 120，
          也可能在红灯前停成 0。平均抹掉的信息，正是导数要抓住的。
        </Misconception>
        <Misconception wrong="「f′(a)=0 就说明 a 是极值点」">
          方向反了一半。极值点（在可导处）必有 f′=0，但 f′=0 不保证极值。反例：<TeX math="f(x)=x^3" /> 在 x=0 处
          f′(0)=0，切线水平，可曲线只是在那里「歇了口气」又继续上行——0 既不是峰也不是谷（拐点）。
          f′(x)=0 只能圈出<b>嫌疑人</b>，定罪还得看两侧 f′ 是否变号。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              <TeX math="f(x)=x^2" />，取 a=3。h=1 时割线斜率是 (16−9)/1 = 7。那么 f′(3) 是多少？
            </>
          }
          options={[
            { text: "7", correct: false, explain: "7 是 h=1 时割线的斜率，还没取极限。h 缩小时它会继续变：h=0.1 时是 6.1，h=0.01 时是 6.01……" },
            { text: "6", correct: true, explain: "割线斜率 = (（3+h)²−9)/h = 6+h，h→0 时极限是 6。也就是公式 (x²)′=2x 在 x=3 的值。" },
            { text: "9", correct: false, explain: "9 = f(3) 是函数值（点有多高），不是导数（点有多陡）。高的地方未必陡。" },
          ]}
        />
        <Quiz
          question="一辆车的位置函数是 s(t)，则 s′(t) 与 s″(t)（导数的导数）分别是什么？"
          options={[
            { text: "速度；加速度", correct: true, explain: "位置变化的快慢是速度，速度变化的快慢是加速度。踩油门时你感到的「推背感」，就是 s″(t) 在起作用。" },
            { text: "路程；速度", correct: false, explain: "s(t) 本身就是位置（含方向的路程信息），求导得到的是它的变化率——速度。" },
            { text: "加速度；速度", correct: false, explain: "顺序反了：先由位置导出速度，再由速度导出加速度。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          你已经会「从 f 造出 f′」。下一页要问反问题：<b>知道每一刻的变化快慢，能不能把总量攒回来？</b>
          ——由速度求路程，由陡峭程度求高度。那就是积分。而「求导与积分互为逆运算」这个惊喜，
          将把本页的下图和上图重新连在一起。
        </p>
      </Section>
    </>
  );
}
