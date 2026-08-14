import { useEffect, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：k、b 滑块 + 斜率三角形 + 截距高亮 */
function GraphSandbox() {
  const [k, setK] = useState(1.5);
  const [b, setB] = useState(2);
  const reset = () => { setK(1.5); setB(2); };

  // 坐标映射：数学 (-7..7) → SVG
  const mx = (v: number) => 280 + v * 28;
  const my = (v: number) => 210 - v * 28;

  const grid = [];
  for (let v = -7; v <= 7; v++) {
    grid.push(
      <line key={`v${v}`} x1={mx(v)} y1={my(-7)} x2={mx(v)} y2={my(7)}
        className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"}
        strokeWidth={v === 0 ? 1.8 : 1} />,
      <line key={`h${v}`} x1={mx(-7)} y1={my(v)} x2={mx(7)} y2={my(v)}
        className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"}
        strokeWidth={v === 0 ? 1.8 : 1} />
    );
  }

  // 斜率三角形：从 x=1 横走 1、竖走 k
  const tx = 1;
  const p1 = { x: tx, y: k * tx + b };
  const p2 = { x: tx + 1, y: k * tx + b };
  const p3 = { x: tx + 1, y: k * (tx + 1) + b };

  return (
    <VizPanel
      title="拖动 k 和 b，看直线怎么动"
      onReset={reset}
      controls={
        <>
          <Slider label="k（斜率）" value={k} min={-3} max={3} step={0.25} onChange={setK} format={(v) => v.toFixed(2)} />
          <Slider label="b（截距）" value={b} min={-5} max={5} step={0.5} onChange={setB} format={(v) => v.toFixed(1)} />
          <div className="text-sm font-mono text-zinc-600 dark:text-zinc-400 pt-1">
            y = {k.toFixed(2)}x {b >= 0 ? "+" : "−"} {Math.abs(b).toFixed(1)}
          </div>
        </>
      }
    >
      <svg viewBox="0 0 560 420" className="w-full select-none">
        <clipPath id="lf-clip">
          <rect x={mx(-7)} y={my(7)} width={mx(7) - mx(-7)} height={my(-7) - my(7)} />
        </clipPath>
        {grid}
        <text x={mx(7) - 14} y={my(0) - 8} className="text-[13px] fill-zinc-500">x</text>
        <text x={mx(0) + 8} y={my(7) + 14} className="text-[13px] fill-zinc-500">y</text>
        <g clipPath="url(#lf-clip)">
          {/* 直线 */}
          <line x1={mx(-7)} y1={my(k * -7 + b)} x2={mx(7)} y2={my(k * 7 + b)}
            stroke="#818cf8" strokeWidth={3} strokeLinecap="round" />
          {/* 斜率三角形：横走 1，竖走 k */}
          <polygon
            points={`${mx(p1.x)},${my(p1.y)} ${mx(p2.x)},${my(p2.y)} ${mx(p3.x)},${my(p3.y)}`}
            fill="#f472b6" opacity={0.25}
          />
          <line x1={mx(p1.x)} y1={my(p1.y)} x2={mx(p2.x)} y2={my(p2.y)} stroke="#f472b6" strokeWidth={2.5} />
          <line x1={mx(p2.x)} y1={my(p2.y)} x2={mx(p3.x)} y2={my(p3.y)} stroke="#f472b6" strokeWidth={2.5} />
          <text x={mx(tx + 0.5)} y={my(p1.y) + (k >= 0 ? 16 : -8)} textAnchor="middle" className="text-[12px] font-mono" fill="#f472b6">
            横走 1
          </text>
          <text x={mx(tx + 1) + 7} y={my((p2.y + p3.y) / 2) + 4} className="text-[12px] font-mono" fill="#f472b6">
            竖走 {k.toFixed(2)}
          </text>
        </g>
        {/* y 轴截点 */}
        {Math.abs(b) <= 7 && (
          <>
            <circle cx={mx(0)} cy={my(b)} r={7} fill="#34d399" />
            <text x={mx(0) - 12} y={my(b) + 4} textAnchor="end" className="text-[13px] font-mono font-bold" fill="#34d399">
              (0, {b.toFixed(1)})
            </text>
          </>
        )}
      </svg>
    </VizPanel>
  );
}

/** 沙盒二：函数是一台机器 */
function MachineSandbox() {
  const [k, setK] = useState(2);
  const [b, setB] = useState(3);
  const [x, setX] = useState(1);
  const [t, setT] = useState<number | null>(null);
  const raf = useRef(0);
  const DUR = 2600;

  const play = () => {
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const step = (now: number) => {
      const el = Math.min((now - start) / DUR, 1);
      setT(el);
      if (el < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const reset = () => { cancelAnimationFrame(raf.current); setK(2); setB(3); setX(1); setT(null); };

  const y = k * x + b;
  // 传送带上的关键位置
  const stops = [55, 185, 340, 495];
  const lerp = (a2: number, b2: number, u: number) => a2 + (b2 - a2) * u;
  let tokenX = stops[0];
  let stage = 0; // 0: 还是 x；1: 已 ×k；2: 已 +b
  if (t !== null) {
    if (t < 0.3) { tokenX = lerp(stops[0], stops[1], t / 0.3); stage = 0; }
    else if (t < 0.45) { tokenX = stops[1]; stage = 1; }
    else if (t < 0.7) { tokenX = lerp(stops[1], stops[2], (t - 0.45) / 0.25); stage = 1; }
    else if (t < 0.85) { tokenX = stops[2]; stage = 2; }
    else { tokenX = lerp(stops[2], stops[3], (t - 0.85) / 0.15); stage = 2; }
  }
  const tokenVal = stage === 0 ? x : stage === 1 ? k * x : y;

  // 迷你坐标系
  const gx = (v: number) => 100 + v * 8;
  const gy = (v: number) => 100 - v * 8;

  return (
    <VizPanel
      title="函数是一台机器：x 进去，y 出来"
      onReset={reset}
      controls={
        <>
          <Slider label="k（乘多少）" value={k} min={-2} max={2} step={0.5} onChange={(v) => { setK(v); setT(null); }} format={(v) => v.toFixed(1)} />
          <Slider label="b（加多少）" value={b} min={-4} max={4} step={0.5} onChange={(v) => { setB(v); setT(null); }} format={(v) => v.toFixed(1)} />
          <Slider label="输入 x" value={x} min={-2} max={3} step={1} onChange={(v) => { setX(v); setT(null); }} />
          <button
            onClick={play}
            className="text-sm px-4 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/25 transition-colors font-medium"
          >
            ▶ 播放：送 x 进机器
          </button>
        </>
      }
    >
      <svg viewBox="0 0 560 130" className="w-full select-none">
        {/* 传送带 */}
        <line x1={30} y1={78} x2={530} y2={78} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={3} strokeDasharray="6 5" />
        {/* 两个加工箱 */}
        <rect x={150} y={38} width={70} height={56} rx={10} fill="#818cf8" opacity={0.9} />
        <text x={185} y={72} textAnchor="middle" className="text-[16px] font-mono font-bold fill-white">×{k.toFixed(1)}</text>
        <rect x={305} y={38} width={70} height={56} rx={10} fill="#f472b6" opacity={0.9} />
        <text x={340} y={72} textAnchor="middle" className="text-[16px] font-mono font-bold fill-white">
          {b >= 0 ? "+" : "−"}{Math.abs(b).toFixed(1)}
        </text>
        <text x={55} y={116} textAnchor="middle" className="text-[12px] font-mono fill-zinc-500">输入 x = {x}</text>
        <text x={495} y={116} textAnchor="middle" className="text-[12px] font-mono fill-emerald-500">输出 y = {y.toFixed(1)}</text>
        {/* 会走的数字小球 */}
        <circle cx={tokenX} cy={78} r={14} fill="#facc15" />
        <text x={tokenX} y={83} textAnchor="middle" className="text-[12px] font-mono font-bold fill-amber-900">
          {tokenVal.toFixed(1).replace(/\.0$/, "")}
        </text>
      </svg>
      <div className="flex flex-wrap items-start gap-4 px-4 pb-4">
        {/* 迷你坐标系：当前 (x, y) 高亮 */}
        <svg viewBox="0 0 200 200" className="w-44 shrink-0 select-none">
          <clipPath id="lf-mini-clip"><rect x={4} y={4} width={192} height={192} /></clipPath>
          <line x1={4} y1={100} x2={196} y2={100} className="stroke-zinc-300 dark:stroke-zinc-700" />
          <line x1={100} y1={4} x2={100} y2={196} className="stroke-zinc-300 dark:stroke-zinc-700" />
          <g clipPath="url(#lf-mini-clip)">
            <line x1={gx(-12)} y1={gy(k * -12 + b)} x2={gx(12)} y2={gy(k * 12 + b)} stroke="#818cf8" strokeWidth={2.5} />
            <circle cx={gx(x)} cy={gy(y)} r={6} fill="#facc15" className="stroke-amber-600/60" strokeWidth={1.5} />
          </g>
          <text x={gx(x) + 9} y={gy(y) + 4} className="text-[11px] font-mono fill-zinc-600 dark:fill-zinc-300">
            ({x}, {y.toFixed(1).replace(/\.0$/, "")})
          </text>
        </svg>
        {/* (x, y) 对照表 */}
        <table className="text-sm font-mono border-collapse">
          <thead>
            <tr className="text-zinc-500">
              <th className="px-3 py-1 border-b border-zinc-300 dark:border-zinc-700 font-medium">x</th>
              <th className="px-3 py-1 border-b border-zinc-300 dark:border-zinc-700 font-medium">y = kx + b</th>
            </tr>
          </thead>
          <tbody>
            {[-2, -1, 0, 1, 2, 3].map((xi) => (
              <tr key={xi} className={xi === x ? "bg-amber-400/20 font-bold" : ""}>
                <td className="px-3 py-0.5 text-center">{xi}</td>
                <td className="px-3 py-0.5 text-center">{(k * xi + b).toFixed(1).replace(/\.0$/, "")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-xs text-zinc-500 max-w-[180px] leading-relaxed pt-1">
          注意看表格：x 每 +1，y 都恰好变化 k——这个「固定的节奏」就是一次函数的标志。
        </p>
      </div>
    </VizPanel>
  );
}

export default function LinearFunction() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          方程回答的是「x 是几」这种一锤子买卖。可生活里更多的问题是<b>连续追问</b>：
          打车费随公里数怎么涨？水位随时间怎么降？话费随通话时长怎么变？
          这些问题里有两个量手拉手一起变，我们需要一种新工具来描述「一个量怎么跟着另一个量变」。
        </p>
        <p>
          最简单也最常见的变化，是<b>匀速的变化</b>：每多一公里就多 2 块钱，不多不少。
          把这种「有固定节奏的变化」写下来，就是一次函数 <TeX math="y = kx + b" />。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：k 管倾斜，b 管高低">
        <p>
          下面是 <TeX math="y = kx + b" /> 的图像。粉色三角形是「变化的节奏」：
          <b>横着走 1 步，竖着就走 k 步</b>——不管你在直线的哪一段，这个三角形都长一样，
          这就是「匀速」。绿色的点是直线和 y 轴的交点 <TeX math="(0, b)" />：x=0 时的出发位置。
        </p>
        <GraphSandbox />
        <p className="text-sm text-zinc-500">
          试试：只动 k，直线绕着绿点「转」；只动 b，整条线上下「平移」。
          把 k 调成负数，直线朝哪边倒？k = 0 呢——还算「变化」吗？
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          k 和 b 各管一件事，别混：<b>k 是节奏</b>——x 每前进 1，y 变化多少。
          k 越大坡越陡，k 为负则一路下坡，k=0 是平地。<b>b 是起点</b>——x=0 时 y 在哪。
          出租车计费就是活例子：b 是起步价，k 是每公里单价。
        </p>
        <p>
          所以看到 <TeX math="y = -2x + 5" />，不用列表也能在脑子里画图：
          从 y 轴上的 5 出发，每向右一步就下降 2。<b>读函数就是读运动</b>。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：函数是一台机器">
        <p>
          换个角度：把 <TeX math="y = kx + b" /> 看成一台流水线机器。x 从左边送进去，
          先被「×k」加工，再被「+b」加工，右边输出 y。图像上的每一个点{" "}
          <TeX math="(x, y)" />，都是这台机器的一条「生产记录」。
        </p>
        <MachineSandbox />
        <p className="text-sm text-zinc-500">
          试试：固定 k=2、b=3，把 x 从 −2 一格格拉到 3，看表格里 y 每次都增加多少。
          再把 k 改成 −1，节奏变成了什么？
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="两条一次函数的直线永不相交，k 和 b 满足什么条件？"
          hint="不相交=平行。是什么决定了直线的「倾斜程度」？"
        >
          <b>k 相同、b 不同</b>。k 决定倾斜程度，k 一样的两条线像同一段楼梯搬到不同楼层，
          永远保持相同的间距，追不上也撞不上。反过来，只要 k 不同，两条直线迟早相交于一点——
          那个交点，正是两个函数「输出相同」的时刻，也是方程组的解。
        </Reveal>
        <Reveal
          question="正比例函数 y = kx 有什么特殊待遇？它和一般的 y = kx + b 差在哪？"
          hint="把 x = 0 喂进机器，出来的是什么？"
        >
          <TeX math="y = kx" /> 就是 b = 0 的一次函数：<b>图像必过原点</b>。
          它还有个漂亮性质：x 翻倍，y 就翻倍；x 变三倍，y 也变三倍——「成正比」。
          一旦 b ≠ 0 就没这待遇了：打车 2 公里的钱不是 1 公里的两倍，因为起步价 b 只收一次。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「k 大的直线一定在 k 小的直线上方」">
          k 比的是<b>坡度</b>，不是<b>高度</b>。y = 3x − 100 的坡再陡，
          在 x=0 附近也远远趴在 y = 0.1x + 5 的下面。两条线谁高谁低，
          随着 x 的位置不同会互换——k 只保证：x 足够大之后，坡陡的终将反超。
        </Misconception>
        <Misconception wrong="「函数图像是一个个算出来的点，描得越多才越准」">
          描点只是画图的手段，不是函数的本质。一次函数的图像是<b>一条完整连续的直线</b>：
          任何 x（包括 1.5、√2 这种）喂进机器都有输出。而且直线由「起点 b + 节奏 k」完全决定——
          两个点就足以钉死整条线，描一百个点也不会更准。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              某出租车起步价 8 元，每公里加 2 元。车费 y 与公里数 x 的关系是？
            </>
          }
          options={[
            { text: "y = 8x + 2", correct: false, explain: "弄反了：8 是只收一次的起步价（b），2 才是每公里的节奏（k）。" },
            { text: "y = 2x + 8", correct: true, explain: "k = 2 是每公里的涨价节奏，b = 8 是 x=0 时的出发位置（起步价）。" },
            { text: "y = 10x", correct: false, explain: "这相当于每公里收 10 元、没有起步价——1 公里时碰巧同价，2 公里就不对了。" },
          ]}
        />
        <Quiz
          question={
            <>
              直线 <TeX math="y = kx + b" /> 经过 (0, 3) 和 (2, 7)，那么 k 和 b 是？
            </>
          }
          options={[
            { text: "k = 2，b = 3", correct: true, explain: "(0,3) 直接读出 b=3；从 x=0 到 x=2 横走 2、竖走 4，节奏 k = 4÷2 = 2。" },
            { text: "k = 3，b = 2", correct: false, explain: "b 是 x=0 时的 y 值，(0,3) 明明白白告诉你 b=3，不是 2。" },
            { text: "k = 4，b = 3", correct: false, explain: "y 一共涨了 4，但 x 走了 2 步，节奏是每步 4÷2=2，不是 4。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          一次函数是「函数」这个大家族里的第一位成员：一个固定节奏就能讲完它的一生。
          往后你会遇到节奏本身也在变的函数（二次函数、反比例函数），
          再往后，高中的「函数变换」会教你把任何图像平移伸缩——而它的第一课，
          正是你今天看到的「b 变，线上下平移」。
        </p>
      </Section>
    </>
  );
}
