import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：两条直线，拖系数看交点 / 平行 / 重合 */
function TwoLinesSandbox() {
  // 直线1: y = k1 x + b1，直线2: y = k2 x + b2
  const [k1, setK1] = useState(1);
  const [b1, setB1] = useState(1);
  const [k2, setK2] = useState(-1);
  const [b2, setB2] = useState(5);
  const reset = () => {
    setK1(1);
    setB1(1);
    setK2(-1);
    setB2(5);
  };

  const R = 7;
  const mx = (v: number) => 210 + v * 26;
  const my = (v: number) => 210 - v * 26;

  const grid = [];
  for (let v = -R; v <= R; v++) {
    grid.push(
      <line key={`v${v}`} x1={mx(v)} y1={my(-R)} x2={mx(v)} y2={my(R)}
        className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"}
        strokeWidth={v === 0 ? 1.6 : 0.8} />,
      <line key={`h${v}`} x1={mx(-R)} y1={my(v)} x2={mx(R)} y2={my(v)}
        className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"}
        strokeWidth={v === 0 ? 1.6 : 0.8} />
    );
  }

  const same = Math.abs(k1 - k2) < 1e-9;
  const coincide = same && Math.abs(b1 - b2) < 1e-9;
  const ix = same ? null : (b2 - b1) / (k1 - k2);
  const iy = ix === null ? null : k1 * ix + b1;
  const inView = ix !== null && Math.abs(ix) <= R && Math.abs(iy!) <= R;

  const seg = (k: number, b: number) => {
    // 取 x = -R..R 的线段（不做裁剪，靠 clipPath）
    return { x1: mx(-R), y1: my(k * -R + b), x2: mx(R), y2: my(k * R + b) };
  };
  const s1 = seg(k1, b1);
  const s2 = seg(k2, b2);

  return (
    <VizPanel
      title="核心沙盒：方程组的解，就是两条直线的交点"
      onReset={reset}
      controls={
        <>
          <Slider label="直线① 的 k₁" value={k1} min={-3} max={3} step={0.5} onChange={setK1} format={(v) => v.toFixed(1)} />
          <Slider label="直线① 的 b₁" value={b1} min={-5} max={5} step={1} onChange={setB1} format={(v) => v.toFixed(0)} />
          <Slider label="直线② 的 k₂" value={k2} min={-3} max={3} step={0.5} onChange={setK2} format={(v) => v.toFixed(1)} />
          <Slider label="直线② 的 b₂" value={b2} min={-5} max={5} step={1} onChange={setB2} format={(v) => v.toFixed(0)} />
        </>
      }
    >
      <svg viewBox="0 0 420 420" className="w-full select-none">
        <clipPath id="ls-clip">
          <rect x={mx(-R)} y={my(R)} width={mx(R) - mx(-R)} height={my(-R) - my(R)} />
        </clipPath>
        {grid}
        <g clipPath="url(#ls-clip)">
          <line {...s1} stroke="#38bdf8" strokeWidth={2.6} />
          <line {...s2} stroke="#f472b6" strokeWidth={2.6} strokeDasharray={coincide ? "8 6" : undefined} />
          {inView && (
            <circle cx={mx(ix!)} cy={my(iy!)} r={6} fill="#34d399" stroke="#fff" strokeWidth={1.5} />
          )}
        </g>
        <text x={mx(R) - 12} y={my(0) - 8} fontSize={12} className="fill-zinc-500">x</text>
        <text x={mx(0) + 8} y={my(R) + 14} fontSize={12} className="fill-zinc-500">y</text>
      </svg>

      <div className="mt-3 text-sm text-center">
        {coincide ? (
          <p className="text-amber-600 dark:text-amber-400">
            <b>两条线完全重合</b>——每一个点都是解，方程组有<b>无穷多组解</b>。
            （两句话其实是同一句话，白说了一次。）
          </p>
        ) : same ? (
          <p className="text-rose-600 dark:text-rose-400">
            <b>平行，永不相交</b>——方程组<b>无解</b>。
            （两句话互相矛盾，比如「你有 3 个苹果」和「你有 5 个苹果」。）
          </p>
        ) : (
          <p className="text-emerald-600 dark:text-emerald-400">
            交于唯一一点 <TeX math={`(${ix!.toFixed(2)},\\ ${iy!.toFixed(2)})`} />
            {inView ? "" : "（在视野之外）"}——方程组有<b>唯一解</b>。
          </p>
        )}
      </div>
    </VizPanel>
  );
}

/** 沙盒二：加减消元的分步演示 */
function EliminationSandbox() {
  const [step, setStep] = useState(0);
  const rows = [
    {
      t: "原方程组",
      a: "2x+3y=12",
      b: "x-y=1",
      note: "两个未知数，直接解不动。目标：想办法让一个字母消失。",
    },
    {
      t: "① 把②式乘 3",
      a: "2x+3y=12",
      b: "3x-3y=3",
      note: "为什么乘 3？为了让 y 的系数变成 +3 和 −3，一相加就抵消。",
    },
    {
      t: "② 两式相加",
      a: "5x=15",
      b: "",
      note: "y 消失了！问题退回到你早就会做的一元一次方程。",
    },
    {
      t: "③ 解出 x",
      a: "x=3",
      b: "",
      note: "两边同除以 5。",
    },
    {
      t: "④ 回代求 y",
      a: "x=3",
      b: "3-y=1\\Rightarrow y=2",
      note: "把 x=3 代回任意一个原方程（挑简单的那个）。",
    },
    {
      t: "⑤ 验算",
      a: "2(3)+3(2)=12\\ \\checkmark",
      b: "3-2=1\\ \\checkmark",
      note: "两个原方程都要代——只验一个，另一个错了你也不知道。",
    },
  ];
  const r = rows[step];

  return (
    <VizPanel
      title="动手操作：消元法一步一步走"
      onReset={() => setStep(0)}
      controls={
        <div className="flex gap-1.5 flex-wrap">
          {rows.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`text-sm w-9 h-9 rounded-lg border transition-colors ${
                step === i
                  ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-medium"
                  : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
              }`}
            >
              {i}
            </button>
          ))}
        </div>
      }
    >
      <div className="py-6 text-center">
        <p className="text-sm text-zinc-500 mb-3">{r.t}</p>
        <div className="text-lg">
          <TeX math={r.a} />
        </div>
        {r.b && (
          <div className="text-lg mt-1">
            <TeX math={r.b} />
          </div>
        )}
      </div>
      <p className="text-sm text-center text-zinc-600 dark:text-zinc-400">{r.note}</p>
    </VizPanel>
  );
}

export default function LinearSystems() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          「小明买了 3 支笔和 2 本本子，花了 19 元。」——这一句话里有<b>两个</b>未知量
          （笔的单价、本子的单价），可只有<b>一个</b>等式。
          你能列出 <TeX math="3x+2y=19" />，但解不出来：
          笔 5 元本子 2 元行，笔 3 元本子 5 元也行。
        </p>
        <p>
          <b>一个未知数需要一句话，两个未知数就需要两句话。</b>
          再给一句「4 支笔和 1 本本子花了 17 元」，答案就唯一了。
          这两句话合在一起，叫<b>二元一次方程组</b>。
        </p>
        <p>
          解它的核心思路只有一个字：<b>消</b>。想办法让一个字母消失，
          问题就退回到你早就会的一元一次方程。
        </p>
      </Section>

      <Section title="核心沙盒：一个方程 = 一条直线">
        <p>
          <TeX math="2x+3y=12" /> 这样的式子，画在坐标系里是<b>一条直线</b>
          （移项就成了 <TeX math="y=-\frac23x+4" />，正是上一页的一次函数）。
        </p>
        <p>
          「同时满足两个方程」翻译成图像就是：<b>同时在两条直线上</b>——
          那只能是它们的<b>交点</b>。
        </p>
        <TwoLinesSandbox />
        <p className="text-sm text-zinc-500">
          试试三件事：
          <b>①</b> 随便拖，看绿点跟着交点跑；
          <b>②</b> 把 k₁ 和 k₂ 调成<b>一样</b>（比如都是 1），
          两条线平行了——<b>无解</b>；
          <b>③</b> 在平行的基础上再把 b₁、b₂ 也调成一样，
          两条线<b>重合</b>——无穷多解。
        </p>
        <p>
          <b>这三种情况就是二元一次方程组的全部可能</b>：唯一解、无解、无穷多解。
          代数上判断的依据是系数比：
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><TeX math="k_1\ne k_2" /></td>
                <td className="py-2">相交</td>
                <td className="py-2 text-emerald-600 dark:text-emerald-400">唯一解</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><TeX math="k_1=k_2,\ b_1\ne b_2" /></td>
                <td className="py-2">平行</td>
                <td className="py-2 text-rose-600 dark:text-rose-400">无解</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><TeX math="k_1=k_2,\ b_1=b_2" /></td>
                <td className="py-2">重合</td>
                <td className="py-2 text-amber-600 dark:text-amber-400">无穷多解</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="动手操作：消元法">
        <p>画图只能看个大概，精确求解要靠代数。两种方法，本质是同一件事：</p>
        <p>
          <b>代入消元法：</b>从一个方程里把某个字母<b>解出来</b>，代进另一个方程。
          适合有一个方程里某字母系数是 1 的情况。
        </p>
        <p>
          <b>加减消元法：</b>把两个方程<b>整体加或减</b>，让一个字母抵消。
          适合系数不是 1 的情况——更常用。
        </p>
        <EliminationSandbox />
        <p className="text-sm text-zinc-500">
          试试：点 0 到 5 走一遍。注意<b>第 ① 步的动机</b>——
          乘 3 不是随便乘的，是为了凑出 <TeX math="+3y" /> 和 <TeX math="-3y" />。
          <b>「我要消掉哪个字母，就把它的系数凑成相反数（或相同数）」</b>，
          这是唯一需要动脑的地方，其余都是机械操作。
        </p>
      </Section>

      <Section title="关键直觉：为什么可以把两个方程加起来">
        <p>
          这一步很多人做得顺手，却没想过凭什么能这么干。理由其实是天平：
        </p>
        <p>
          <TeX math="2x+3y=12" /> 说的是「左边这坨东西和 12 一样重」；
          <TeX math="3x-3y=3" /> 说的是「那坨东西和 3 一样重」。
          <b>把两架平衡的天平各自的左盘倒在一起、右盘也倒在一起</b>，
          新天平当然还是平的：
        </p>
        <TeX block math="(2x+3y)+(3x-3y)=12+3." />
        <p>
          <b>等量加等量，和相等</b>——这就是加减消元的全部依据。
          同理，等量乘同一个数（第 ① 步的乘 3）也保持相等。
        </p>
        <p>
          <b>但要注意：</b>这两条只保证「原来的解仍然是新方程组的解」。
          做完之后必须<b>验算</b>，因为某些变形（比如乘 0）会引进假解。
          这也是第 ⑤ 步不能省的原因。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="三个未知数需要几个方程？两个方程能不能解出三个未知数？"
          hint="想想沙盒里的对应：一个二元方程是一条直线。那一个三元方程 ax+by+cz=d 在空间里是什么？"
        >
          一般需要<b>三个</b>方程。
          <p className="mt-2">
            几何上看得最清楚：一个三元一次方程 <TeX math="ax+by+cz=d" /> 在空间里是
            <b>一个平面</b>。两个平面相交一般得到<b>一条直线</b>——
            直线上有无穷多个点，所以两个方程<b>解不出唯一答案</b>。
            要再来一个平面去和这条直线相交，才能钉死一个点。
          </p>
          <p className="mt-2">
            这就是本站训练线里那道「鸡兔蜘蛛同笼」的变式做不出来的原因：
            三种动物（三个未知数），题目只给了头和脚两个条件。
          </p>
          <p className="mt-2">
            <b>粗略的规矩：未知数几个，就需要几个独立的方程。</b>
            「独立」很关键——三句废话不顶用（重合的平面）。
            这件事在大学线性代数里会被讲成「秩」。
          </p>
        </Reveal>
        <Reveal
          question="方程组无解，在实际问题里意味着什么？"
          hint="回到买笔的例子。什么样的两句话是自相矛盾的？"
        >
          意味着<b>题目本身自相矛盾</b>。比如：
          <p className="pl-4 my-2 border-l-2 border-rose-400">
            「2 支笔和 2 本本子共 20 元」<br />
            「1 支笔和 1 本本子共 12 元」
          </p>
          <p>
            第一句除以 2 就是「1 支笔和 1 本本子共 10 元」，
            和第二句直接打架。画出来就是两条平行线。
          </p>
          <p className="mt-2">
            <b>所以「无解」不是你算错了，是题目错了。</b>
            实际做题时算出无解，先检查有没有抄错数——
            但也要接受一个事实：真实世界里的方程组经常无解
            （测量总有误差），这时的处理办法是<b>找一个最接近的解</b>，
            那就是本站训练线里那道「最小二乘」要解决的问题。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「解出 x 就可以了，y 顺便写一下」">
          方程组的解是一<b>对</b>数 <TeX math="(x,y)" />，
          它对应平面上<b>一个点</b>，缺一个都不算答案。
          <p className="mt-2">
            更要命的是<b>回代之后不验算</b>。回代只用了一个方程，
            如果前面消元时算错了，另一个方程会露馅——
            但你不代进去就永远发现不了。
            <b>两个原方程都代一遍，二十秒，能救回大量分数。</b>
          </p>
        </Misconception>
        <Misconception wrong="「两个方程相加时，只把左边加起来就行」">
          等号<b>两边</b>都要加。写成
          <TeX math="(2x+3y)+(3x-3y)=12" /> 是错的，
          右边必须也变成 <TeX math="12+3=15" />。
          <p className="mt-2">
            回到天平：你把两个左盘的东西倒在一起，
            <b>右盘的砝码也必须一起倒进来</b>，否则天平就歪了。
            这个错误在系数比较复杂时特别容易犯，
            养成「左边动一下右边跟着动一下」的手感。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              方程组 <TeX math="\begin{cases}x+y=5\\ 2x+2y=10\end{cases}" /> 的解是？
            </>
          }
          options={[
            { text: "x = 5, y = 0", correct: false, explain: "这确实是一组解，但不是「全部」解。x=3,y=2 也满足两个方程。" },
            { text: "无解", correct: false, explain: "两个方程并不矛盾——第二个就是第一个乘 2，说的是同一件事。" },
            { text: "有无穷多组解", correct: true, explain: "第二个方程 ÷ 2 就是第一个，两条直线完全重合。凡是满足 x+y=5 的点都是解。" },
          ]}
        />
        <Quiz
          question={
            <>
              解 <TeX math="\begin{cases}3x+2y=16\\ x-2y=0\end{cases}" />，最快的第一步是？
            </>
          }
          options={[
            { text: "两式直接相加", correct: true, explain: "y 的系数已经是 +2 和 −2，天生就是一对相反数，直接相加得 4x=16，x=4，再回代得 y=2。不用做任何预处理。" },
            { text: "把第二式乘 3 再相减", correct: false, explain: "这样能消 x，也能做，但要多算一步乘法。看到系数已经互为相反数时，直接加最省事。" },
            { text: "从第一式解出 y 再代入", correct: false, explain: "第一式解 y 会出现分数（y=(16−3x)/2），比直接相加麻烦。代入法应该挑系数是 1 的那个字母。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          「用消元把多个未知数逐个干掉」这个动作，你会用一辈子。
          高中会遇到三元方程组，大学线性代数会把它标准化成<b>高斯消元法</b>——
          处理的是几百个未知数，但每一步做的事和你今天做的一模一样。
        </p>
        <p>
          几何那条线索也会一直延伸：二元方程组是两条直线的交点，
          三元是三个平面的交点，n 元就是 n 个「超平面」的交点。
          「唯一解 / 无解 / 无穷多解」这三种情况，
          在大学里会被一个叫「<b>秩</b>」的数一次性说清楚。
        </p>
        <p>
          本站的<b>线性组合</b>与<b>矩阵乘法</b>两页，讲的就是这个故事的续集。
        </p>
      </Section>
    </>
  );
}
