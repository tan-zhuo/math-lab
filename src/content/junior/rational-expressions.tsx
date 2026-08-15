import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：分式的定义域 —— 分母为零的点被挖掉 */
function DomainSandbox() {
  const [x, setX] = useState(0);
  const reset = () => setX(0);
  const bad = Math.abs(x - 2) < 1e-9;
  const val = bad ? null : (x + 1) / (x - 2);

  const R = 6;
  const mx = (v: number) => 30 + (v + R) * 30;
  const Y = 50;

  return (
    <VizPanel
      title="核心沙盒：分母不能是零，数轴上就少了一个点"
      onReset={reset}
      controls={
        <>
          <Slider label="x" value={x} min={-6} max={6} step={0.5} onChange={setX} format={(v) => v.toFixed(1)} />
          <div className="text-sm font-mono text-zinc-600 dark:text-zinc-400 pt-1">
            <TeX math={`\\frac{x+1}{x-2}`} /> 在 x = {x.toFixed(1)} 处
          </div>
        </>
      }
    >
      <svg viewBox="0 0 420 90" className="w-full select-none">
        <line x1={mx(-R)} y1={Y} x2={mx(R)} y2={Y} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.6} />
        {Array.from({ length: 2 * R + 1 }, (_, i) => i - R).map((v) => (
          <g key={v}>
            <line x1={mx(v)} y1={Y - 4} x2={mx(v)} y2={Y + 4} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.2} />
            {v % 2 === 0 && <text x={mx(v)} y={Y + 20} textAnchor="middle" fontSize={11} className="fill-zinc-500">{v}</text>}
          </g>
        ))}
        {/* 挖掉 x=2 */}
        <circle cx={mx(2)} cy={Y} r={6} className="fill-zinc-50 dark:fill-zinc-950" stroke="#f43f5e" strokeWidth={2.4} />
        <text x={mx(2)} y={Y - 14} textAnchor="middle" fontSize={11} fill="#f43f5e" fontWeight="600">x≠2</text>
        {/* 当前点 */}
        <circle cx={mx(x)} cy={Y} r={5} fill={bad ? "#f43f5e" : "#34d399"} />
      </svg>

      <div className="mt-2 text-center">
        {bad ? (
          <p className="text-sm text-rose-600 dark:text-rose-400">
            <b>分母 = 0，这个分式在这里没有定义。</b>
            不是「等于无穷大」，是<b>压根不存在</b>——就像「3 个苹果分给 0 个人」这句话本身没意义。
          </p>
        ) : (
          <p className="text-sm font-mono text-zinc-600 dark:text-zinc-400">
            <TeX math={`\\frac{${x.toFixed(1)}+1}{${x.toFixed(1)}-2}=${val!.toFixed(3)}`} />
          </p>
        )}
      </div>
      <p className="mt-2 text-xs text-zinc-500 text-center">
        把 x 慢慢拖向 2，看数值怎么爆炸——但真到 2 的那一刻，它不是很大，而是<b>不存在</b>。
      </p>
    </VizPanel>
  );
}

/** 沙盒二：增根是怎么产生的 */
function ExtraneousSandbox() {
  const [step, setStep] = useState(0);
  const rows = [
    { t: "原方程", m: "\\frac{x^2}{x-1}=\\frac{1}{x-1}", note: "先看清楚：分母是 x−1，所以从一开始就必须 x ≠ 1。" },
    { t: "① 去分母（两边乘 x−1）", m: "x^2=1", note: "这一步是「非等价变形」——只有 x≠1 时才合法，但我们乘了再说。" },
    { t: "② 解出来", m: "x=1\\ \\text{或}\\ x=-1", note: "得到两个候选答案。注意 x=1 已经进了名单。" },
    { t: "③ 验根", m: "x=1\\ \\text{使分母为 }0\\ \\Rightarrow\\ \\text{舍去}", note: "x=1 代回原方程，分母变成 0，原方程根本没定义。它是「增根」。" },
    { t: "④ 最终答案", m: "x=-1", note: "验算：(−1)²/(−1−1) = 1/(−2)，右边 1/(−1−1) = 1/(−2)。相等，成立。" },
  ];
  const r = rows[step];

  return (
    <VizPanel
      title="动手操作：增根是从哪冒出来的"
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
          <TeX math={r.m} />
        </div>
      </div>
      <p className={`text-sm text-center ${step === 3 ? "text-rose-600 dark:text-rose-400" : "text-zinc-600 dark:text-zinc-400"}`}>
        {r.note}
      </p>
    </VizPanel>
  );
}

export default function RationalExpressions() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          小学学过分数：<TeX math="\frac34" />、<TeX math="\frac{7}{12}" />。
          现在把上下的数字换成<b>含字母的式子</b>，就成了<b>分式</b>：
        </p>
        <TeX block math="\frac{x+1}{x-2},\qquad \frac{a^{2}-b^{2}}{a+b},\qquad \frac{1}{x}+\frac{1}{y}." />
        <p>
          为什么需要它？因为大量关系天生就是「除法形式」：
          速度 = 路程 ÷ 时间、浓度 = 溶质 ÷ 溶液、工作效率 = 总量 ÷ 天数。
          只要其中有未知数，写出来就是分式。
        </p>
        <p>
          好消息：<b>规则和分数一模一样</b>——约分、通分、乘除颠倒，全都照搬。
          坏消息：多了一个从小学没遇到过的麻烦——
          <b>分母里有字母，它可能变成 0</b>。整章的坑都在这里。
        </p>
      </Section>

      <Section title="核心沙盒：分母为零的那个点，被挖掉了">
        <p>
          <TeX math="\frac{x+1}{x-2}" /> 里，如果 <TeX math="x=2" />，
          分母就是 0。这时候会发生什么？
        </p>
        <DomainSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 x 从 0 慢慢拖到 1.5、1.9、2。数值越来越大、大到吓人——
          但拖到<b>正好 2</b> 的那一刻，它不是「无穷大」，是<b>没有定义</b>。
          分式在这一点上是个空洞。
        </p>
        <p>
          所以每写一个分式，都要顺手交代<b>定义域</b>：
        </p>
        <TeX block math="\frac{x+1}{x-2}\quad(x\ne2),\qquad \frac{3}{x^{2}-9}\quad(x\ne\pm3)." />
        <p className="text-sm text-zinc-500">
          第二个例子要小心：<TeX math="x^2-9=0" /> 有<b>两个</b>解，
          所以要挖掉<b>两个</b>点。<b>先把分母因式分解，才能看全该挖哪些点</b>——
          上一页的因式分解在这里立刻派上用场。
        </p>
      </Section>

      <Section title="关键直觉：约分必须先分解">
        <p>
          分数约分靠的是「上下有公因数」。分式约分靠的是「<b>上下有公因式</b>」——
          而因式要靠因式分解才看得见。
        </p>
        <TeX block math="\frac{x^{2}-4}{x^{2}+4x+4}=\frac{(x+2)(x-2)}{(x+2)^{2}}=\frac{x-2}{x+2}\quad(x\ne-2)." />
        <p>
          <b>没分解之前，你根本看不出上下有 <TeX math="(x+2)" /> 这个公因式。</b>
          这就是为什么因式分解要排在分式前面学。
        </p>
        <p>
          <b>约分是「除以同一个式子」，所以那个式子不能是 0</b>——
          约掉 <TeX math="(x+2)" /> 的代价是必须记住 <TeX math="x\ne-2" />。
          很多人约完就忘了这一条，导致后面出错。
        </p>
        <p className="mt-3">
          <b>通分</b>同样要先分解，才能找到最简公分母：
        </p>
        <TeX block math="\frac{1}{x^{2}-1}+\frac{1}{x+1}=\frac{1}{(x+1)(x-1)}+\frac{x-1}{(x+1)(x-1)}=\frac{x}{(x+1)(x-1)}." />
        <p className="text-sm text-zinc-500">
          最简公分母的找法：把各分母分解后，<b>每个不同的因式取最高次幂</b>，乘起来。
          不要盲目把两个分母直接相乘——那样式子会白白变复杂。
        </p>
        <p className="mt-3">乘除更简单，和分数完全一致：</p>
        <TeX block math="\frac ab\cdot\frac cd=\frac{ac}{bd},\qquad \frac ab\div\frac cd=\frac ab\cdot\frac dc." />
        <p className="text-sm text-zinc-500">
          除法「颠倒相乘」时，被颠倒的那个分子也不能是 0
          （否则颠倒后分母为 0）——又多一个要记的条件。
        </p>
      </Section>

      <Section title="动手操作：增根是怎么冒出来的">
        <p>
          解分式方程时会碰到一个从没见过的现象：<b>解出来的数，代回去却不成立</b>。
          这种假答案叫<b>增根</b>。看看它是怎么产生的：
        </p>
        <ExtraneousSandbox />
        <p className="text-sm text-zinc-500">
          试试：点 0 到 4 走一遍。关键在<b>第 ① 步</b>——
          两边同乘 <TeX math="x-1" />。这个动作只有在 <TeX math="x\ne1" /> 时才合法，
          可我们乘的时候并没有排除 <TeX math="x=1" />。
        </p>
        <p>
          结果就是：<b>新方程的解集比原方程大了</b>，多出来的那个就是增根。
          它满足「去分母之后」的方程，但不满足「去分母之前」的方程。
        </p>
        <p>
          <b>所以解分式方程的最后一步永远是验根，而且这一步不可省略。</b>
          验根有两种做法：
        </p>
        <p>
          <b>快法：</b>把解代入<b>最简公分母</b>，等于 0 就是增根，舍去。<br />
          <b>稳法：</b>把解代回<b>原方程</b>，两边算一遍看是否相等。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="分式方程去分母之后，为什么解可能变多，但不会变少？"
          hint="想想「乘以 x−1」这个动作。原来成立的等式，乘上一个数之后还成立吗？反过来呢？"
        >
          <b>因为「乘」是单向安全的。</b>
          <p className="mt-2">
            如果 x 是原方程的解，那原方程在 x 处成立，
            两边同乘任何数（包括 <TeX math="x-1" />）仍然成立——
            所以<b>原方程的解一定是新方程的解，一个都不会丢</b>。
          </p>
          <p className="mt-2">
            反过来就不保险了：新方程成立，不代表原方程成立。
            因为如果乘的那个数<b>正好是 0</b>，
            那么 <TeX math="0=0" /> 恒成立，什么信息都没有——
            <TeX math="x=1" /> 就是钻了这个空子混进来的。
          </p>
          <p className="mt-2">
            <b>这条规律很通用：凡是「非等价变形」（乘含未知数的式子、两边平方、去绝对值），
            解只会多不会少，所以必须验根。</b>
            相反，移项、合并同类项这些「等价变形」不改变解集，就不用验。
          </p>
        </Reveal>
        <Reveal
          question="化简 (1/x − 1/y) ÷ (y − x)，答案是什么？"
          hint="先把括号里通分。通分之后你会发现分子和后面那个 (y−x) 长得很像。"
        >
          <TeX block math="\frac1x-\frac1y=\frac{y-x}{xy}." />
          <p>于是</p>
          <TeX block math="\left(\frac1x-\frac1y\right)\div(y-x)=\frac{y-x}{xy}\cdot\frac{1}{y-x}=\frac{1}{xy}." />
          <p>
            条件：<TeX math="x\ne0" />、<TeX math="y\ne0" />、
            <TeX math="y\ne x" />（最后一个是因为要除以 <TeX math="y-x" />）。
          </p>
          <p className="mt-2">
            <b>这题的关键在于「先通分再看」</b>：通分之前完全看不出能约掉什么，
            通分之后 <TeX math="(y-x)" /> 立刻现身。
            分式化简的通用顺序是：<b>括号内先通分 → 除法变乘法 → 全部分解 → 约分</b>。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「(x+3)/(x+5) 可以把 x 约掉，得 3/5」">
          <b>约分约的是「因式」，不是「项」。</b>
          分子 <TeX math="x+3" /> 是两项相<b>加</b>，x 不是它的因式，约不掉。
          <p className="mt-2">
            代数字看：<TeX math="x=1" /> 时原式是 <TeX math="\frac46=\frac23" />，
            而 <TeX math="\frac35" /> 完全不等。
          </p>
          <p className="mt-2">
            <b>判断能不能约的标准只有一条：分子分母都必须是「乘积」形式。</b>
            所以约分前一定先因式分解——分解不出来，就是约不了。
            <TeX math="\frac{x(x+3)}{x(x+5)}" /> 才能约掉 x（且要求 <TeX math="x\ne0" />）。
          </p>
        </Misconception>
        <Misconception wrong="「解出来了就写答案，验根是多余步骤」">
          验根<b>不是</b>检查你算得对不对，它是<b>解法本身的一部分</b>。
          <p className="mt-2">
            因为去分母是非等价变形，<b>它必然可能引入增根</b>——
            即使你每一步计算都完美无误，增根照样会出现。
            不验根的解答，在逻辑上是不完整的。
          </p>
          <p className="mt-2">
            中考里分式方程几乎必考，而且经常故意设计成<b>有增根</b>的题
            （甚至出现「解全是增根，故原方程无解」的情况）。
            <b>省掉验根，等于主动把这道题的分让出去。</b>
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              分式 <TeX math="\dfrac{x-3}{x^{2}-x-6}" /> 有意义的条件是？
            </>
          }
          options={[
            { text: <TeX math="x\ne3" />, correct: false, explain: "只看了分子。有意义的条件由「分母不为零」决定，和分子无关。" },
            { text: <TeX math="x\ne3\ \text{且}\ x\ne-2" />, correct: true, explain: "分母分解得 (x−3)(x+2)，两个因式都不能为零。注意即使 x=3 会让分子也为零，它仍然是不允许的——0/0 同样没有定义。" },
            { text: <TeX math="x\ne-2" />, correct: false, explain: "漏了一个。x²−x−6 = (x−3)(x+2)，x=3 时分母也是 0。分母一定要先分解才看得全。" },
          ]}
        />
        <Quiz
          question={
            <>
              方程 <TeX math="\dfrac{2}{x-1}=\dfrac{x+1}{x-1}" /> 的解是？
            </>
          }
          options={[
            { text: "x = 1", correct: false, explain: "去分母得 2 = x+1，即 x=1。但 x=1 会让分母为零——这是增根，必须舍去。" },
            { text: "无解", correct: true, explain: "去分母得 x=1，可 x=1 恰是分母的零点，是增根。舍去后没有剩下任何解，所以原方程无解。这正是中考爱考的类型。" },
            { text: "x = 1 或 x = −1", correct: false, explain: "x=−1 代回去：左边 2/(−2)=−1，右边 0/(−2)=0，不相等，它根本不是解。去分母后的方程只给出 x=1 一个候选。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          分式把「除法」正式接纳进代数，代价是引入了<b>定义域</b>这个概念——
          「这个式子在哪些地方有意义」从此成为必答项。
          这个习惯会一直跟着你：高中的对数要求真数为正，
          根式要求被开方数非负，反三角函数有取值范围。
        </p>
        <p>
          <b>增根</b>教给你的更重要：<b>变形不都是等价的</b>。
          去分母、两边平方、去绝对值都会放大解集，
          所以「验根」不是保险措施，是逻辑闭环。
          高中解无理方程、解含参方程时，这一条会救你无数次。
        </p>
        <p>
          往后，<b>反比例函数</b> <TeX math="y=\frac kx" /> 就是最简单的分式函数，
          它在 <TeX math="x=0" /> 处的那个洞，正是你今天在数轴上挖掉的那个点——
          在图像上它会变成一条<b>渐近线</b>。
        </p>
      </Section>
    </>
  );
}
