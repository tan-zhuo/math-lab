import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：y = k/x 的图像 + 矩形面积恒等于 |k| */
function HyperbolaSandbox() {
  const [k, setK] = useState(6);
  const [px, setPx] = useState(2);
  const reset = () => {
    setK(6);
    setPx(2);
  };

  const R = 8;
  const mx = (v: number) => 220 + v * 25;
  const my = (v: number) => 220 - v * 25;

  const branch = (sign: 1 | -1) => {
    const pts: string[] = [];
    for (let i = 1; i <= 160; i++) {
      const x = sign * (0.28 + (i / 160) * (R - 0.28));
      const y = k / x;
      if (Math.abs(y) <= R + 1) pts.push(`${mx(x)},${my(y)}`);
    }
    return pts.join(" ");
  };

  const py = k / px;
  const inView = Math.abs(py) <= R;

  return (
    <VizPanel
      title="核心沙盒：拖动点，看那个长方形的面积永远不变"
      onReset={reset}
      controls={
        <>
          <Slider label="k" value={k} min={-8} max={8} step={1} onChange={(v) => setK(v === 0 ? 1 : v)} format={(v) => String(v)} />
          <Slider label="点的 x 坐标" value={px} min={0.5} max={7} step={0.25} onChange={setPx} format={(v) => v.toFixed(2)} />
          <div className="text-sm font-mono text-zinc-600 dark:text-zinc-400 pt-1">
            <TeX math={`y=\\frac{${k}}{x}`} />
          </div>
        </>
      }
    >
      <svg viewBox="0 0 440 440" className="w-full select-none">
        <clipPath id="ip-clip">
          <rect x={mx(-R)} y={my(R)} width={mx(R) - mx(-R)} height={my(-R) - my(R)} />
        </clipPath>
        {Array.from({ length: 2 * R + 1 }, (_, i) => i - R).map((v) => (
          <g key={v}>
            <line x1={mx(v)} y1={my(-R)} x2={mx(v)} y2={my(R)}
              className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"} strokeWidth={v === 0 ? 1.6 : 0.7} />
            <line x1={mx(-R)} y1={my(v)} x2={mx(R)} y2={my(v)}
              className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"} strokeWidth={v === 0 ? 1.6 : 0.7} />
          </g>
        ))}
        <g clipPath="url(#ip-clip)">
          <polyline points={branch(1)} fill="none" stroke="#818cf8" strokeWidth={2.6} />
          <polyline points={branch(-1)} fill="none" stroke="#818cf8" strokeWidth={2.6} />
          {inView && (
            <>
              {/* 矩形 */}
              <rect
                x={Math.min(mx(0), mx(px))}
                y={Math.min(my(0), my(py))}
                width={Math.abs(mx(px) - mx(0))}
                height={Math.abs(my(py) - my(0))}
                fill="#34d39930"
                stroke="#34d399"
                strokeWidth={1.6}
                strokeDasharray="5 4"
              />
              <circle cx={mx(px)} cy={my(py)} r={6} fill="#f472b6" stroke="#fff" strokeWidth={1.5} />
            </>
          )}
        </g>
        <text x={mx(R) - 12} y={my(0) - 8} fontSize={12} className="fill-zinc-500">x</text>
        <text x={mx(0) + 8} y={my(R) + 14} fontSize={12} className="fill-zinc-500">y</text>
      </svg>

      <div className="mt-2 text-center text-sm">
        <p className="font-mono text-zinc-600 dark:text-zinc-400">
          点 <TeX math={`(${px.toFixed(2)},\\ ${py.toFixed(2)})`} />，
          长方形面积 <TeX math={`=${px.toFixed(2)}\\times${Math.abs(py).toFixed(2)}=${Math.abs(k).toFixed(2)}`} />
        </p>
        <p className="text-xs text-zinc-500 mt-1">
          拖动点的位置，长方形一会儿高瘦一会儿矮胖，<b>面积却始终等于 |k|</b>。
        </p>
      </div>
    </VizPanel>
  );
}

/** 沙盒二：正比例 vs 反比例的对照表 */
function CompareSandbox() {
  const [mode, setMode] = useState<"direct" | "inverse">("inverse");
  const xs = [1, 2, 3, 4, 6, 12];
  const k = 12;

  return (
    <VizPanel
      title="动手操作：正比例和反比例，差在哪一个字"
      onReset={() => setMode("inverse")}
      controls={
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setMode("direct")}
            className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
              mode === "direct" ? "border-sky-500 bg-sky-500/10 text-sky-600 dark:text-sky-400" : "border-zinc-200 dark:border-zinc-800"
            }`}
          >
            正比例 y = 12x
          </button>
          <button
            onClick={() => setMode("inverse")}
            className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
              mode === "inverse" ? "border-pink-500 bg-pink-500/10 text-pink-600 dark:text-pink-400" : "border-zinc-200 dark:border-zinc-800"
            }`}
          >
            反比例 y = 12/x
          </button>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="mx-auto text-center text-sm border-collapse">
          <tbody>
            <tr className="text-zinc-500">
              <td className="px-3 py-1.5 text-left">x</td>
              {xs.map((x) => (
                <td key={x} className="px-3 py-1.5">{x}</td>
              ))}
            </tr>
            <tr>
              <td className="px-3 py-1.5 text-left text-zinc-500">y</td>
              {xs.map((x) => (
                <td key={x} className="px-3 py-1.5 border border-zinc-200 dark:border-zinc-800 font-mono">
                  {mode === "direct" ? k * x : k / x}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-3 py-1.5 text-left text-zinc-500">
                {mode === "direct" ? "y ÷ x" : "x × y"}
              </td>
              {xs.map((x) => (
                <td key={x} className="px-3 py-1.5 border border-zinc-200 dark:border-zinc-800 font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                  {k}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-center text-zinc-600 dark:text-zinc-400">
        {mode === "direct" ? (
          <>
            <b>正比例：商不变。</b>x 翻倍，y 也翻倍——同涨同落，图像是过原点的直线。
          </>
        ) : (
          <>
            <b>反比例：积不变。</b>x 翻倍，y 减半——此消彼长，图像是两支弯曲的双曲线。
          </>
        )}
      </p>
    </VizPanel>
  );
}

export default function InverseProportion() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          一次函数管的是「<b>匀速</b>」型的关系：多走一步，就多花固定的钱。
          可生活里还有另一大类关系，是<b>此消彼长</b>的：
        </p>
        <p className="pl-4 border-l-2 border-indigo-400 text-zinc-600 dark:text-zinc-400">
          面积固定的长方形，<b>长越大，宽就越小</b>；<br />
          总路程固定，<b>速度越快，用时越短</b>；<br />
          一堆活儿总量固定，<b>人越多，天数越少</b>；<br />
          电压固定，<b>电阻越大，电流越小</b>。
        </p>
        <p>
          这些关系的共同点是：<b>两个量的乘积是个定值</b>。
          写出来就是 <TeX math="xy=k" />，也就是
        </p>
        <TeX block math="y=\frac kx\quad(k\ne0)." />
        <p>
          这叫<b>反比例函数</b>。它是你遇到的第一个「图像不是直线」的函数，
          也是第一个<b>有洞</b>的函数——<TeX math="x=0" /> 处它不存在
          （上一页分式那个被挖掉的点，现在要在图像上现身了）。
        </p>
      </Section>

      <Section title="核心沙盒：那个面积不变的长方形">
        <p>
          在 <TeX math="y=k/x" /> 的图像上任取一点，
          向两条坐标轴各作垂线，围出一个长方形。拖着这个点跑一圈：
        </p>
        <HyperbolaSandbox />
        <p className="text-sm text-zinc-500">
          试试：<b>①</b> 拖动点的 x 坐标，长方形一会儿高瘦一会儿矮胖，
          但<b>面积始终等于 |k|</b>——因为面积就是 <TeX math="|x|\cdot|y|=|k|" />。
          <b>②</b> 把 k 调成负数，两支曲线从一三象限跳到二四象限。
          <b>③</b> 把 |k| 调大，曲线整体离原点更远。
        </p>
        <p>
          <b>「过图像上任一点作两条垂线，围出的矩形面积恒为 |k|」</b>——
          这条性质是中考反比例函数题的头号考点，
          很多看起来复杂的面积题，一句话就能秒杀。
        </p>
      </Section>

      <Section title="关键直觉：图像的三个特征">
        <p>
          <b>① 它有两支，永远不连在一起。</b>
          因为 <TeX math="x=0" /> 处没有定义（分母不能为零），
          图像在 y 轴处被<b>硬生生切断</b>。
        </p>
        <p>
          <b>② 它无限靠近坐标轴，但永远碰不到。</b>
          x 越大，<TeX math="k/x" /> 越接近 0 但不等于 0；
          x 越接近 0，y 就越大但永远有限。
          这两条<b>够不着的直线</b>叫<b>渐近线</b>——
          这里就是 x 轴和 y 轴。
        </p>
        <p className="text-sm text-zinc-500">
          「无限接近但永不到达」这个画面，是高中「极限」的第一次预演。
        </p>
        <p>
          <b>③ 它关于原点中心对称。</b>
          把点 <TeX math="(x,y)" /> 转 180° 变成 <TeX math="(-x,-y)" />，
          代进去：<TeX math="\frac{k}{-x}=-\frac kx=-y" />，仍在图像上。
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <td className="py-2 pr-4"></td>
                <td className="py-2">图像在哪</td>
                <td className="py-2">每一支上的增减</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><TeX math="k>0" /></td>
                <td className="py-2">第一、三象限</td>
                <td className="py-2">x 增大，y <b>减小</b></td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><TeX math="k<0" /></td>
                <td className="py-2">第二、四象限</td>
                <td className="py-2">x 增大，y <b>增大</b></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-zinc-500">
          <b>注意「每一支上」这几个字</b>——增减性只在同一支内部成立，
          跨过 y 轴比较是无效的。这是本页最大的坑，下面还会再说一次。
        </p>
      </Section>

      <Section title="动手操作：和正比例对照着看">
        <p>
          「正比例」和「反比例」只差一个字，行为却截然相反。
          切换看看那一行绿色的数：
        </p>
        <CompareSandbox />
        <p className="text-sm text-zinc-500">
          试试：切到「正比例」，看 <TeX math="y\div x" /> 那一行永远是 12；
          切到「反比例」，看 <TeX math="x\times y" /> 那一行永远是 12。
          <b>一个是商不变，一个是积不变</b>——这就是全部区别。
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <td className="py-2 pr-4"></td>
                <td className="py-2">正比例 <TeX math="y=kx" /></td>
                <td className="py-2">反比例 <TeX math="y=k/x" /></td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">不变的量</td>
                <td className="py-2"><TeX math="y/x=k" />（商）</td>
                <td className="py-2"><TeX math="xy=k" />（积）</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">x 翻倍时</td>
                <td className="py-2">y 也翻倍</td>
                <td className="py-2">y 减半</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">图像</td>
                <td className="py-2">过原点的直线</td>
                <td className="py-2">两支双曲线</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><TeX math="x=0" /> 时</td>
                <td className="py-2"><TeX math="y=0" />（在图上）</td>
                <td className="py-2"><b>没有定义</b></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-zinc-500">
          <b>判断实际问题属于哪一类，就问一句：这两个量是「同涨同落」还是「此消彼长」？</b>
          买苹果（斤数和总价）是正比例；修路（人数和天数）是反比例。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="点 A(−1, y₁) 和 B(2, y₂) 都在 y = 6/x 上。y₁ 和 y₂ 哪个大？"
          hint="别急着用「k>0 时 y 随 x 增大而减小」。先看这两个点在不在同一支上。"
        >
          <b>y₂ 大。</b>
          <p className="mt-2">
            直接算：<TeX math="y_1=6/(-1)=-6" />，<TeX math="y_2=6/2=3" />。
            显然 <TeX math="y_2>y_1" />。
          </p>
          <p className="mt-2">
            <b>陷阱在这里</b>：如果机械套用「k&gt;0 时 y 随 x 增大而减小」，
            由 <TeX math="-1<2" /> 会推出 <TeX math="y_1>y_2" />——<b>完全错了</b>。
          </p>
          <p className="mt-2">
            原因是这两个点<b>不在同一支上</b>：A 在第三象限（y 为负），
            B 在第一象限（y 为正）。增减性只在<b>同一支内部</b>成立，
            两支之间没有可比性——中间隔着一条断裂的 y 轴。
          </p>
          <p className="mt-2">
            <b>做这类比较题的铁律：先判断在不在同一象限，不在就直接算。</b>
          </p>
        </Reveal>
        <Reveal
          question="4 个人 6 天能修完一条路，8 个人几天修完？如果题目问「12 个人几天」，答案是 2 天吗？"
          hint="先找出那个「不变的量」。修路这件事，什么东西是固定的？"
        >
          不变的是<b>总工作量</b>：<TeX math="4\times6=24" />（人·天）。所以
          <TeX block math="\text{人数}\times\text{天数}=24." />
          <p>
            8 个人：<TeX math="24\div8=3" /> 天。
            12 个人：<TeX math="24\div12=2" /> 天。<b>算式上确实是 2 天。</b>
          </p>
          <p className="mt-2">
            <b>但现实里未必。</b>这个模型假定「每个人效率一样、人多不互相妨碍、
            工作可以任意细分」。真到 1000 个人修一条 24 人·天的路，
            他们会挤在一起谁也动不了。
          </p>
          <p className="mt-2">
            <b>数学模型永远有适用范围。</b>反比例关系在人数不太多时很准，
            人数极端时就失效了。做应用题时，
            算出「0.024 天」这种答案要警觉：不是算错，是模型用过界了。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「反比例函数的图像会碰到坐标轴，只是画不出来」">
          <b>永远碰不到。</b>要碰到 x 轴就得 <TeX math="y=0" />，
          即 <TeX math="k/x=0" />——分子 k 是个非零常数，
          不管 x 多大，<TeX math="k/x" /> 都不可能真的等于 0。
          <p className="mt-2">
            同理要碰到 y 轴就得 <TeX math="x=0" />，可那时函数根本没定义。
          </p>
          <p className="mt-2">
            <b>「无限接近」和「等于」是两回事</b>，这个区别是整个高等数学的起点。
            高中学「极限」时会写成 <TeX math="\lim_{x\to\infty}\frac kx=0" />——
            读作「趋于 0」，不是「等于 0」。
          </p>
        </Misconception>
        <Misconception wrong="「y = 2/x + 1 也是反比例函数」">
          <b>不是。</b>反比例函数的标准形式严格地就是 <TeX math="y=\dfrac kx" />，
          分子是常数、分母是 x、<b>而且不能再加减任何东西</b>。
          <p className="mt-2">
            <TeX math="y=\frac2x+1" /> 的图像是把 <TeX math="y=\frac2x" />{" "}
            整体<b>向上平移 1 个单位</b>，它的渐近线变成了 <TeX math="y=1" /> 和 y 轴，
            而且 <TeX math="xy" /> 也不再是定值（<TeX math="xy=2+x" />）。
          </p>
          <p className="mt-2">
            <b>快速检验法：算一算 <TeX math="xy" /> 是不是常数。</b>
            是，才是反比例；不是，就只是「长得像」。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              点 <TeX math="(3,\,-4)" /> 在反比例函数 <TeX math="y=k/x" /> 的图像上，k 等于？
            </>
          }
          options={[
            { text: "k = 12", correct: false, explain: "符号错了。k = xy = 3×(−4) = −12。点在第四象限，k 必须是负的。" },
            { text: "k = −12", correct: true, explain: "k = xy = 3 × (−4) = −12。（顺手验证：点在第四象限，对应 k<0，符号自洽。）" },
            { text: "k = −4/3", correct: false, explain: "把 y/x 和 xy 弄混了。反比例的不变量是「积」，正比例才是「商」。" },
          ]}
        />
        <Quiz
          question={
            <>
              P 是 <TeX math="y=\dfrac{-8}{x}" /> 图像上任意一点，PA ⊥ x 轴于 A。
              三角形 <TeX math="OPA" /> 的面积是？
            </>
          }
          options={[
            { text: "8", correct: false, explain: "8 是那个长方形的面积（|k|），而三角形只占它的一半。" },
            { text: "4", correct: true, explain: "长方形面积 = |x|·|y| = |k| = 8，直角三角形 OPA 是它的一半，所以是 4。这个结论与 P 的位置无关。" },
            { text: "随 P 的位置变化", correct: false, explain: "恰恰相反——这正是反比例函数最漂亮的性质：面积恒定，与 P 在哪一点无关。拖一下上面的沙盒就能看到。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          反比例函数给了你三样新东西：<b>不是直线的图像</b>、
          <b>有洞的定义域</b>、<b>够不着的渐近线</b>。
          这三样都会一路跟到高中和大学。
        </p>
        <p>
          <TeX math="y=k/x" /> 其实是<b>幂函数</b> <TeX math="y=x^{n}" /> 在{" "}
          <TeX math="n=-1" /> 时的样子，高中会把 n 推广到任意实数；
          它的图像叫<b>双曲线</b>，是圆锥曲线家族的一员，
          高中解析几何会正式研究它（那时的标准形式是{" "}
          <TeX math="\frac{x^2}{a^2}-\frac{y^2}{b^2}=1" />，
          <TeX math="y=k/x" /> 只是把它转了 45°）。
        </p>
        <p>
          而「无限接近却永不到达」这个画面，
          正是本站<b>极限</b>那一页要讲的核心——
          你今天在双曲线的尾巴上，第一次看见了无穷。
        </p>
      </Section>
    </>
  );
}
