import { useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/** 绘图区常量与坐标映射（f(x)=(x²-1)/(x-1) 的世界） */
const W = 480;
const H = 300;
const P = 40;
const X0 = -0.6;
const X1 = 2.6;
const Y0 = -0.4;
const Y1 = 4.2;
const sx = (x: number) => P + ((x - X0) / (X1 - X0)) * (W - 2 * P);
const sy = (y: number) => H - P - ((y - Y0) / (Y1 - Y0)) * (H - 2 * P);

/** f(x) = (x²-1)/(x-1)，x≠1 时等于 x+1 */
const f = (x: number) => (x * x - 1) / (x - 1);

/** 坐标轴 + 刻度 */
function Axes() {
  const xTicks = [-0.5, 0.5, 1, 1.5, 2, 2.5];
  const yTicks = [1, 2, 3, 4];
  return (
    <g>
      <line x1={sx(X0)} y1={sy(0)} x2={sx(X1)} y2={sy(0)} className="stroke-zinc-300 dark:stroke-zinc-700" />
      <line x1={sx(0)} y1={sy(Y0)} x2={sx(0)} y2={sy(Y1)} className="stroke-zinc-300 dark:stroke-zinc-700" />
      {xTicks.map((t) => (
        <g key={`x${t}`}>
          <line x1={sx(t)} y1={sy(0) - 3} x2={sx(t)} y2={sy(0) + 3} className="stroke-zinc-300 dark:stroke-zinc-700" />
          <text x={sx(t)} y={sy(0) + 15} textAnchor="middle" fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">
            {t}
          </text>
        </g>
      ))}
      {yTicks.map((t) => (
        <g key={`y${t}`}>
          <line x1={sx(0) - 3} y1={sy(t)} x2={sx(0) + 3} y2={sy(t)} className="stroke-zinc-300 dark:stroke-zinc-700" />
          <text x={sx(0) - 7} y={sy(t) + 3} textAnchor="end" fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">
            {t}
          </text>
        </g>
      ))}
    </g>
  );
}

/** 函数图像：一条直线 + x=1 处的洞（空心圆） */
function CurveWithHole() {
  return (
    <g>
      <line x1={sx(X0)} y1={sy(X0 + 1)} x2={sx(X1)} y2={sy(X1 + 1)} stroke="#818cf8" strokeWidth={2.5} />
      <circle cx={sx(1)} cy={sy(2)} r={5} className="fill-white dark:fill-zinc-900" stroke="#818cf8" strokeWidth={2.5} />
    </g>
  );
}

/** 沙盒一：从两侧逼近 x=1 */
function ApproachSandbox() {
  const [d, setD] = useState(0.8); // 与 1 的距离
  const [dir, setDir] = useState<"left" | "right">("left");
  const reset = () => {
    setD(0.8);
    setDir("left");
  };

  const x = dir === "left" ? 1 - d : 1 + d;
  const fx = f(x);
  const gap = Math.abs(fx - 2);

  const btn = (active: boolean) =>
    `text-xs px-2.5 py-1 rounded-lg border transition-colors ${
      active
        ? "border-indigo-400 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300"
        : "border-zinc-300 dark:border-zinc-700 text-zinc-500 hover:border-indigo-400"
    }`;

  return (
    <VizPanel
      title="拖动滑块，让 x 逼近 1（但永远不等于 1）"
      onReset={reset}
      controls={
        <>
          <div className="flex items-center gap-3 text-sm">
            <span className="w-24 shrink-0 text-zinc-600 dark:text-zinc-400">逼近方向</span>
            <button className={btn(dir === "left")} onClick={() => setDir("left")}>
              从左侧 →
            </button>
            <button className={btn(dir === "right")} onClick={() => setDir("right")}>
              ← 从右侧
            </button>
          </div>
          <Slider label="距离 |x−1|" value={d} min={0.001} max={1.4} step={0.001} onChange={setD} format={(v) => v.toFixed(3)} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        <Axes />
        {/* 目标十字线：x=1 与 y=2 */}
        <line x1={sx(1)} y1={sy(Y0)} x2={sx(1)} y2={sy(Y1)} className="stroke-zinc-300 dark:stroke-zinc-700" strokeDasharray="3 4" />
        <line x1={sx(X0)} y1={sy(2)} x2={sx(X1)} y2={sy(2)} className="stroke-zinc-300 dark:stroke-zinc-700" strokeDasharray="3 4" />
        <CurveWithHole />
        {/* 动点与引导线 */}
        <line x1={sx(x)} y1={sy(0)} x2={sx(x)} y2={sy(fx)} stroke="#facc15" strokeDasharray="4 3" opacity={0.7} />
        <line x1={sx(0)} y1={sy(fx)} x2={sx(x)} y2={sy(fx)} stroke="#facc15" strokeDasharray="4 3" opacity={0.7} />
        <circle cx={sx(x)} cy={sy(fx)} r={5} fill="#facc15" />
        <text x={sx(x)} y={sy(0) + 28} textAnchor="middle" fontSize={11} fill="#facc15" fontWeight={600}>
          x={x.toFixed(3)}
        </text>
      </svg>
      <div className="px-4 pb-3 flex flex-wrap gap-x-6 gap-y-1 font-mono text-sm">
        <span>
          x = <b className="text-yellow-500">{x.toFixed(3)}</b>
        </span>
        <span>
          f(x) = <b className="text-yellow-500">{fx.toFixed(3)}</b>
        </span>
        <span className="text-zinc-500">|f(x) − 2| = {gap.toFixed(3)}</span>
      </div>
    </VizPanel>
  );
}

/** 沙盒二：ε 误差带 —— ε-δ 的雏形 */
function EpsilonSandbox() {
  const [eps, setEps] = useState(0.5);
  const reset = () => setEps(0.5);

  // 对 f(x)=x+1，|f(x)-2|<ε 恰好等价于 |x-1|<ε，即 δ=ε
  const delta = eps;

  return (
    <VizPanel
      title="误差带：你要 f(x) 多接近 2，我就能找到多小的 x 邻域"
      onReset={reset}
      controls={
        <Slider label="误差带 ε" value={eps} min={0.05} max={1.2} step={0.01} onChange={setEps} format={(v) => v.toFixed(2)} />
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        <Axes />
        {/* 水平误差带 y ∈ (2-ε, 2+ε) */}
        <rect x={sx(X0)} y={sy(2 + eps)} width={sx(X1) - sx(X0)} height={sy(2 - eps) - sy(2 + eps)} fill="#34d399" fillOpacity={0.16} />
        <line x1={sx(X0)} y1={sy(2 + eps)} x2={sx(X1)} y2={sy(2 + eps)} stroke="#34d399" strokeDasharray="4 3" opacity={0.8} />
        <line x1={sx(X0)} y1={sy(2 - eps)} x2={sx(X1)} y2={sy(2 - eps)} stroke="#34d399" strokeDasharray="4 3" opacity={0.8} />
        <line x1={sx(X0)} y1={sy(2)} x2={sx(X1)} y2={sy(2)} className="stroke-zinc-300 dark:stroke-zinc-700" strokeDasharray="3 4" />
        {/* 被「照亮」的 x 邻域（挖掉 1） */}
        <rect x={sx(1 - delta)} y={sy(Y1)} width={sx(1 + delta) - sx(1 - delta)} height={sy(Y0) - sy(Y1)} fill="#f472b6" fillOpacity={0.08} />
        <CurveWithHole />
        {/* 落入色带的那段函数图像 */}
        <line x1={sx(1 - delta)} y1={sy(2 - eps)} x2={sx(1 + delta)} y2={sy(2 + eps)} stroke="#f472b6" strokeWidth={3.5} />
        <circle cx={sx(1)} cy={sy(2)} r={5} className="fill-white dark:fill-zinc-900" stroke="#f472b6" strokeWidth={2.5} />
        {/* x 轴上的邻域，用粗线段标出，1 处留洞 */}
        <line x1={sx(1 - delta)} y1={sy(0)} x2={sx(0.985)} y2={sy(0)} stroke="#f472b6" strokeWidth={6} strokeLinecap="round" />
        <line x1={sx(1.015)} y1={sy(0)} x2={sx(1 + delta)} y2={sy(0)} stroke="#f472b6" strokeWidth={6} strokeLinecap="round" />
        <circle cx={sx(1)} cy={sy(0)} r={4} className="fill-white dark:fill-zinc-900" stroke="#f472b6" strokeWidth={2} />
        <text x={sx(1)} y={sy(0) + 28} textAnchor="middle" fontSize={11} fill="#f472b6" fontWeight={600}>
          1−δ &lt; x &lt; 1+δ（x≠1）
        </text>
        <text x={sx(X1) - 4} y={sy(2 + eps) - 5} textAnchor="end" fontSize={11} fill="#34d399">
          2+ε
        </text>
        <text x={sx(X1) - 4} y={sy(2 - eps) + 13} textAnchor="end" fontSize={11} fill="#34d399">
          2−ε
        </text>
      </svg>
      <div className="px-4 pb-3 font-mono text-sm text-zinc-600 dark:text-zinc-400">
        你出 ε = {eps.toFixed(2)}，我回 δ = {delta.toFixed(2)}：只要 0 &lt; |x−1| &lt; δ，就有 |f(x)−2| &lt; ε ✓
      </div>
    </VizPanel>
  );
}

export default function LimitIntuition() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          微积分要处理的都是「无限」的问题：把曲线切成无限短的小段，把面积拆成无限薄的薄片。
          但「无限」本身没法直接计算——你不能真的做无限次操作。极限就是数学发明的<b>驯服无限的工具</b>：
          不去问「最终到了哪」，改问「<b>越来越接近谁</b>」。
        </p>
        <p>
          看一个具体的麻烦：<TeX math="f(x)=\dfrac{x^2-1}{x-1}" />。代入 <TeX math="x=1" /> 得到{" "}
          <TeX math="\frac{0}{0}" />——没有定义。可是 x 在 1 <b>附近</b>时，f(x) 的行为却规矩得很。
          极限专门负责回答：那个「附近的趋势」指向哪个数？
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：逼近一个不存在的点">
        <p>
          下图是 <TeX math="f(x)=\frac{x^2-1}{x-1}" /> 的图像。除了 <TeX math="x=1" /> 之外它处处等于{" "}
          <TeX math="x+1" />，所以图像是一条直线——但在 <TeX math="x=1" /> 处<b>挖了一个洞</b>（空心圆）。
          拖动滑块，让黄色动点从左边或右边逼近 1，盯住 f(x) 的值。
        </p>
        <ApproachSandbox />
        <p className="text-sm text-zinc-500">
          试试：把距离调到 0.001，f(x) 是多少？换个方向再逼近一次——两边的答案一样吗？注意：无论多近，动点永远进不了那个洞。
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          你刚才看到的就是极限的全部：<TeX math="f(1)" /> <b>不存在</b>，但{" "}
          <TeX math="\lim_{x \to 1} f(x) = 2" /> <b>存在</b>。极限从不关心「x=1 那一点上发生了什么」，
          它只关心「x 走向 1 的路上，f(x) 在走向谁」。一个是<b>点上的值</b>，一个是<b>趋势的目的地</b>——两码事。
        </p>
        <p>
          还有一个容易忽略的细节：<b>左右两边必须指向同一个目的地</b>，极限才算存在。
          你在沙盒里切换方向时两边都奔向 2，所以极限是 2。如果左边奔向 2、右边奔向 3，那就没有极限——趋势自己打架了。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：一场「你出题我接招」的游戏">
        <p>
          「越来越接近」听着舒服，但数学上怎么说清？可以变成一场游戏：
          <b>你</b>先提要求——「我要 f(x) 离 2 的误差小于 ε」（绿色横带）；
          <b>我</b>负责接招——找出一个 x 的小邻域（粉色区间，挖掉 1 本身），保证掉进这个邻域的每个 x 都让 f(x) 落进你的绿带。
        </p>
        <EpsilonSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 ε 从 1.2 一路压到 0.05。绿带越窄，粉色邻域也跟着变窄——但<b>永远找得到</b>。
          「无论 ε 多小我都能接招」，这就是「极限等于 2」的严格含义，也就是课本上 ε-δ 定义的全部内容。
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="为什么必须左右两边都检查？只从一边逼近不行吗？"
          hint={'考虑 g(x) = |x|/x：x 是正数时 g=1，x 是负数时 g=-1。它在 x→0 时的极限是什么？'}
        >
          从右边逼近 0，g(x) 一直是 1；从左边逼近，一直是 −1。两个「单侧趋势」各自都很坚定，
          但目的地不同——所以 <TeX math="\lim_{x\to 0}\frac{|x|}{x}" /> 不存在。
          极限要求的是「无论你从哪条路走过来，看到的都是同一个目的地」。只查一边，等于只听了一面之词。
        </Reveal>
        <Reveal
          question="ε-δ 游戏里，为什么一定是「先给 ε，后找 δ」？顺序反过来行不行？"
          hint="想想两种说法的强弱：「你随便刁难，我都能应付」和「我先摆个姿势，你看着办」。"
        >
          顺序就是逻辑的核心。「对<b>任意</b> ε 都能找到 δ」意味着挑战方随便怎么刁难都赢不了——这才配叫「要多近有多近」。
          反过来「先固定一个 δ 再看 ε」只能说明在某个邻域里 f(x) 离 2 不太远，那是一个弱得多的、几乎没用的说法。
          量词的顺序，决定了整句话的力量。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「求极限就是把值代进去」">
          代入法只对<b>连续</b>函数管用，而极限恰恰是为「代不进去」的场合发明的。
          本页的 <TeX math="f(x)=\frac{x^2-1}{x-1}" /> 代入 x=1 得 0/0，是彻底的无定义——
          但极限稳稳地等于 2。先有极限的概念，「连续」才能被定义为「极限恰好等于函数值」，顺序不能颠倒。
        </Misconception>
        <Misconception wrong="「x 永远到不了 1，所以极限 2 只是个近似值、一个过程」">
          过程是无限的，但答案是<b>一个确定的数</b>。「f(x) 趋向 2」里的 2 不是「大约 2」「差不多 2」，
          就是精确的 2——因为任何别的数都通不过 ε 检验：你若声称极限是 2.001，我拿 ε=0.0001 一卡，
          你就找不到合格的 δ 了。极限把「无限的过程」压缩成了「有限的答案」，这正是它的价值。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              关于 <TeX math="f(x)=\frac{x^2-1}{x-1}" />，下列哪句话是对的？
            </>
          }
          options={[
            {
              text: "f(1) 无定义，所以 x→1 的极限不存在",
              correct: false,
              explain: "极限不看 x=1 那一点，只看附近的趋势。洞的存在不妨碍趋势指向 2。",
            },
            {
              text: (
                <>
                  f(1) 无定义，但 <TeX math="\lim_{x\to 1}f(x)=2" />
                </>
              ),
              correct: true,
              explain: "正是本页沙盒演示的内容：点上的值和趋势的目的地是两码事，可以一个缺席、一个存在。",
            },
            {
              text: "f(1)=2，因为约分后 f(x)=x+1",
              correct: false,
              explain: "约分要求 x−1≠0，所以约分后的式子只在 x≠1 时和原函数相等。x=1 处的洞是真实存在的。",
            },
          ]}
        />
        <Quiz
          question="把 g(x)=x+1 改一个点：规定 g(1)=5，其余不变。那么 lim(x→1) g(x) = ?"
          options={[
            { text: "5", correct: false, explain: "极限根本不看 x=1 那一点的值。你把那一点改成 100 也不影响极限。" },
            { text: "2", correct: true, explain: "附近的趋势没变：x 走向 1 时 g(x) 依然走向 2。极限只由「洞周围」决定，与「洞里塞了什么」无关。" },
            { text: "不存在", correct: false, explain: "左右两边都奔向 2，趋势一致，极限好好地存在着——它等于 2，只是不等于 g(1) 而已（所以 g 在 1 处不连续）。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          极限是微积分大厦唯一的地基。下一页你会看到，<b>导数</b>就是一个极限——割线斜率在「间隔缩到 0」时的目的地；
          再往后，<b>积分</b>也是一个极限——矩形面积和在「切得无限细」时的目的地。学会了「问趋势而不问终点」，
          你就拿到了微积分所有概念的钥匙。
        </p>
      </Section>
    </>
  );
}
