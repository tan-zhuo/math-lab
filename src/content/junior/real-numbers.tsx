import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：在数轴上把 √2 作出来 */
function SqrtOnLineSandbox() {
  const [step, setStep] = useState(0);
  const O = 60; // 原点像素 x
  const U = 90; // 单位长度
  const Y = 190; // 数轴 y
  const steps = [
    "① 在数轴上画出 0 到 1 这一段",
    "② 以它为边，向上作一个单位正方形",
    "③ 连对角线（勾股定理：长度是 √2）",
    "④ 以原点为心、对角线为半径画弧，落在数轴上",
  ];

  return (
    <VizPanel
      title="核心沙盒：√2 在数轴上的确切位置"
      onReset={() => setStep(0)}
      controls={
        <div className="flex gap-2 flex-wrap">
          {steps.map((t, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                step === i
                  ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                  : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
              }`}
            >
              {t.slice(0, 2)}
            </button>
          ))}
        </div>
      }
    >
      <svg viewBox="0 0 420 240" className="w-full select-none">
        {/* 数轴 */}
        <line x1={20} y1={Y} x2={410} y2={Y} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.8} />
        {[0, 1, 2, 3].map((n) => (
          <g key={n}>
            <line x1={O + n * U} y1={Y - 5} x2={O + n * U} y2={Y + 5} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.6} />
            <text x={O + n * U} y={Y + 22} textAnchor="middle" fontSize={13} className="fill-zinc-500">{n}</text>
          </g>
        ))}

        {/* ① 0-1 段高亮 */}
        {step >= 0 && (
          <line x1={O} y1={Y} x2={O + U} y2={Y} stroke="#38bdf8" strokeWidth={4} />
        )}

        {/* ② 单位正方形 */}
        {step >= 1 && (
          <rect x={O} y={Y - U} width={U} height={U} fill="#818cf822" stroke="#818cf8" strokeWidth={1.8} />
        )}

        {/* ③ 对角线 */}
        {step >= 2 && (
          <>
            <line x1={O} y1={Y} x2={O + U} y2={Y - U} stroke="#f472b6" strokeWidth={2.6} />
            <text x={O + U / 2 - 26} y={Y - U / 2 - 6} fontSize={13} fill="#f472b6" fontWeight="600">√2</text>
          </>
        )}

        {/* ④ 圆弧落到数轴 */}
        {step >= 3 && (
          <>
            <path
              d={`M ${O + U} ${Y - U} A ${Math.SQRT2 * U} ${Math.SQRT2 * U} 0 0 1 ${O + Math.SQRT2 * U} ${Y}`}
              fill="none"
              stroke="#34d399"
              strokeWidth={2}
              strokeDasharray="5 4"
            />
            <circle cx={O + Math.SQRT2 * U} cy={Y} r={5} fill="#34d399" />
            <text x={O + Math.SQRT2 * U} y={Y + 24} textAnchor="middle" fontSize={13} fill="#34d399" fontWeight="600">√2</text>
            <text x={O + Math.SQRT2 * U - 4} y={Y + 40} textAnchor="middle" fontSize={11} className="fill-zinc-500">≈1.414…</text>
          </>
        )}
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">{steps[step]}</p>
    </VizPanel>
  );
}

/** 沙盒二：用分数逼近 √2，看它怎么也追不上 */
function ApproxSandbox() {
  const [n, setN] = useState(3);
  // 连分数逼近：1/1, 3/2, 7/5, 17/12, 41/29, 99/70
  const fracs: [number, number][] = [
    [1, 1],
    [3, 2],
    [7, 5],
    [17, 12],
    [41, 29],
    [99, 70],
    [239, 169],
  ];
  const shown = fracs.slice(0, n + 1);

  return (
    <VizPanel
      title="动手操作：分数追得越来越近，但永远追不上"
      onReset={() => setN(3)}
      controls={
        <Slider label="用几个分数逼近" value={n} min={0} max={6} step={1} onChange={setN} format={(v) => String(v + 1)} />
      }
    >
      <div className="overflow-x-auto">
        <table className="mx-auto text-sm border-collapse">
          <tbody>
            <tr className="text-zinc-500 text-xs">
              <td className="px-3 py-1.5 text-left">分数</td>
              <td className="px-3 py-1.5 text-right">小数值</td>
              <td className="px-3 py-1.5 text-right">平方</td>
              <td className="px-3 py-1.5 text-right">离 2 差</td>
            </tr>
            {shown.map(([p, q], i) => {
              const v = p / q;
              return (
                <tr key={i} className="border-t border-zinc-200 dark:border-zinc-800">
                  <td className="px-3 py-1.5 font-mono">
                    {p}/{q}
                  </td>
                  <td className="px-3 py-1.5 text-right font-mono">{v.toFixed(9)}</td>
                  <td className="px-3 py-1.5 text-right font-mono">{(v * v).toFixed(9)}</td>
                  <td className="px-3 py-1.5 text-right font-mono text-rose-600 dark:text-rose-400">
                    {Math.abs(v * v - 2).toExponential(2)}
                  </td>
                </tr>
              );
            })}
            <tr className="border-t-2 border-emerald-500/50">
              <td className="px-3 py-1.5 font-mono text-emerald-600 dark:text-emerald-400">√2</td>
              <td className="px-3 py-1.5 text-right font-mono text-emerald-600 dark:text-emerald-400">
                {Math.SQRT2.toFixed(9)}
              </td>
              <td className="px-3 py-1.5 text-right font-mono text-emerald-600 dark:text-emerald-400">2.000000000</td>
              <td className="px-3 py-1.5 text-right font-mono text-emerald-600 dark:text-emerald-400">0</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-center text-zinc-600 dark:text-zinc-400">
        最后一列在飞快地变小，但<b>永远不会变成 0</b>——
        没有任何分数的平方恰好等于 2。
      </p>
    </VizPanel>
  );
}

export default function RealNumbers() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          之前你以为数轴已经被填满了：整数、分数、小数，密密麻麻。
          随便给两个有理数，它们中间总能再塞一个（取平均就行）。
          <b>看起来一点缝都没有。</b>
        </p>
        <p>
          可两千五百年前，毕达哥拉斯学派发现了一件让他们震惊的事：
          边长为 1 的正方形，它的<b>对角线长度</b>写不成任何分数。
        </p>
        <p>
          这个长度是实实在在的——你能画出来、能量出来、
          勾股定理告诉你它的平方等于 2。可它<b>不在有理数里</b>。
          于是数轴上那些「看不见的缝」暴露了：<b>有理数之间其实全是洞。</b>
        </p>
        <p>
          补上这些洞的数叫<b>无理数</b>，有理数和无理数合起来才叫<b>实数</b>，
          它们把数轴严丝合缝地填满。这一页就是讲这件事，
          以及随之而来的一套新算术：<b>二次根式</b>。
        </p>
      </Section>

      <Section title="核心沙盒：把 √2 钉在数轴上">
        <p>
          <TeX math="\sqrt2" /> 不是一个模糊的「大概 1.414」，
          它在数轴上有<b>确切的一点</b>，而且可以用尺规精确作出来：
        </p>
        <SqrtOnLineSandbox />
        <p className="text-sm text-zinc-500">
          试试：按 ①②③④ 走一遍。注意第 ③ 步——
          对角线的长度由勾股定理给出：<TeX math="1^2+1^2=2" />，
          所以对角线是 <TeX math="\sqrt2" />。第 ④ 步把这个长度「转」到数轴上，
          落点就是 <TeX math="\sqrt2" /> 的家。
        </p>
        <p>
          <b>关键在于：这个点原来是空的。</b>
          在只有有理数的世界里，数轴上这个位置什么都没有——
          可正方形的对角线明明指着那儿。
        </p>
      </Section>

      <Section title="关键直觉：√2 为什么写不成分数">
        <p>
          这是数学史上最著名的证明之一，用的是<b>反证法</b>，初中就能看懂：
        </p>
        <p>
          假设 <TeX math="\sqrt2=\dfrac pq" />，其中 p、q 是整数，
          且这个分数<b>已经约到最简</b>（p、q 不再有公因数）。两边平方：
        </p>
        <TeX block math="2=\frac{p^{2}}{q^{2}}\ \Longrightarrow\ p^{2}=2q^{2}." />
        <p>
          <b>第一步：</b><TeX math="p^2" /> 是偶数，所以 <b>p 必是偶数</b>
          （奇数的平方还是奇数）。那就写 <TeX math="p=2k" />。
        </p>
        <TeX block math="(2k)^{2}=2q^{2}\ \Longrightarrow\ 4k^{2}=2q^{2}\ \Longrightarrow\ q^{2}=2k^{2}." />
        <p>
          <b>第二步：</b>同样的道理，<TeX math="q^2" /> 是偶数，所以 <b>q 也必是偶数</b>。
        </p>
        <p>
          <b>矛盾出现了：</b>p 和 q 都是偶数，说明它们有公因数 2——
          可我们一开始说好了这个分数<b>已经最简</b>。
        </p>
        <p>
          既然假设导致矛盾，假设就是错的：
          <TeX math="\sqrt2" /> <b>不可能</b>写成分数。
        </p>
        <p className="text-sm text-zinc-500">
          这个论证只用到「奇数的平方是奇数」这一条。同样的办法可以证明{" "}
          <TeX math="\sqrt3,\sqrt5,\sqrt6" /> 都是无理数——
          事实上，<b>只要 n 不是完全平方数，<TeX math="\sqrt n" /> 就是无理数</b>。
        </p>
      </Section>

      <Section title="动手操作：分数怎么追都追不上">
        <p>
          既然写不成分数，那用分数<b>逼近</b>行不行？看看能逼到多近：
        </p>
        <ApproxSandbox />
        <p className="text-sm text-zinc-500">
          试试：把滑块拉到底。<TeX math="239/169" /> 的平方已经是 2.0000350…，
          误差小到十万分之三。但看最后一列——它在减小，
          <b>却永远停不到 0</b>。这就是无理数的处境：
          分数可以无限靠近它，但永远碰不到。
        </p>
        <p>
          写成小数呢？<TeX math="\sqrt2=1.41421356\ldots" />，
          <b>无限不循环</b>。这是无理数的另一副面孔：
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4 font-medium">有限小数</td>
                <td className="py-2">0.25</td>
                <td className="py-2 text-zinc-500">有理数（= 1/4）</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4 font-medium">无限<b>循环</b>小数</td>
                <td className="py-2">0.333…</td>
                <td className="py-2 text-zinc-500">有理数（= 1/3）</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium">无限<b>不循环</b>小数</td>
                <td className="py-2">1.41421356…</td>
                <td className="py-2 text-zinc-500">无理数</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <b>判据就一条：小数会不会循环。</b>循环（包括有限小数，可看成循环 0）
          就是有理数，不循环就是无理数。
        </p>
      </Section>

      <Section title="二次根式的三条规则">
        <p>
          有了根号，就得会算。规则只有三条，而且都能从「平方回去」验证：
        </p>
        <TeX block math="\sqrt a\cdot\sqrt b=\sqrt{ab},\qquad \frac{\sqrt a}{\sqrt b}=\sqrt{\frac ab},\qquad \sqrt{a^{2}}=|a|." />
        <p>
          <b>化简的标准动作：把能开出来的因子提到根号外。</b>
        </p>
        <TeX block math="\sqrt{48}=\sqrt{16\times3}=\sqrt{16}\cdot\sqrt3=4\sqrt3." />
        <p>
          <b>分母有理化：</b>分母带根号不算最简，乘一个东西把它变干净。
        </p>
        <TeX block math="\frac{1}{\sqrt2}=\frac{1\times\sqrt2}{\sqrt2\times\sqrt2}=\frac{\sqrt2}{2},\qquad \frac{1}{\sqrt3+1}=\frac{\sqrt3-1}{(\sqrt3+1)(\sqrt3-1)}=\frac{\sqrt3-1}{2}." />
        <p className="text-sm text-zinc-500">
          第二个用了<b>平方差公式</b>——上一页的两把钥匙之一，在这里立刻派上用场。
          乘上「共轭」<TeX math="\sqrt3-1" />，分母的根号就被平方掉了。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="两个无理数相加，一定还是无理数吗？"
          hint="试着构造一个反例：能不能让两个无理数的「无理部分」互相抵消掉？"
        >
          <b>不一定。</b>反例遍地都是：
          <TeX block math="\sqrt2+(-\sqrt2)=0,\qquad (1+\sqrt2)+(1-\sqrt2)=2." />
          <p>
            两个无理数相加、相乘，结果可能是有理数
            （<TeX math="\sqrt2\times\sqrt2=2" />）。
          </p>
          <p className="mt-2">
            但反过来是<b>有</b>规律的：<b>有理数 + 无理数一定是无理数</b>
            （非零有理数 × 无理数也一定是无理数）。
            证明是反证：若 <TeX math="r+x" /> 是有理数 s，
            那 <TeX math="x=s-r" /> 就成了两个有理数之差——还是有理数，矛盾。
          </p>
          <p className="mt-2">
            这解释了为什么 <TeX math="3+\sqrt2" />、<TeX math="\frac{\sqrt5}{2}" />{" "}
            这些一眼就能判定是无理数。
          </p>
        </Reveal>
        <Reveal
          question="√(a²) 为什么要写成 |a| 而不是 a？"
          hint="代 a = −3 进去算一算。"
        >
          代 <TeX math="a=-3" />：<TeX math="\sqrt{(-3)^2}=\sqrt9=3" />，
          而 <TeX math="a=-3" />。<b>结果是 3，不是 −3。</b>
          <p className="mt-2">
            原因是「根号」这个符号<b>规定只取非负的那个</b>。
            <TeX math="x^2=9" /> 确实有两个解 <TeX math="\pm3" />，
            但 <TeX math="\sqrt9" /> 这个<b>记号</b>专指 3。
            所以 <TeX math="\sqrt{a^2}" /> 必须写成 <TeX math="|a|" />，
            它自动帮你处理了符号。
          </p>
          <p className="mt-2">
            这个坑在解方程时特别致命：从 <TeX math="x^2=9" /> 推到{" "}
            <TeX math="x=3" /> 就丢了一半的解，正确写法是{" "}
            <TeX math="x=\pm3" />。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「√(a+b) = √a + √b」">
          代数字立刻现形：<TeX math="\sqrt{9+16}=\sqrt{25}=5" />，
          而 <TeX math="\sqrt9+\sqrt{16}=3+4=7" />。
          <p className="mt-2">
            <b>根号只对乘除「拆得开」，对加减拆不开。</b>
            这和上一页说的是同一件事：<TeX math="(a+b)^2\ne a^2+b^2" />。
            平方拆不开，开方自然也拆不开——它们是一对反向操作。
          </p>
          <p className="mt-2">
            记忆锚点：如果 <TeX math="\sqrt{a+b}=\sqrt a+\sqrt b" /> 成立，
            那勾股定理就变成「斜边 = 两直角边之和」了，
            三角形会被压扁成一条线。
          </p>
        </Misconception>
        <Misconception wrong="「π 大约是 22/7，所以 π 也是分数」">
          <TeX math="22/7=3.142857\ldots" /> 只是一个<b>近似值</b>，
          它在第三位小数就和 π 分道扬镳了（π = 3.14159…）。
          <p className="mt-2">
            π 确实是无理数（1761 年由兰伯特证明），
            而且比 <TeX math="\sqrt2" /> 还「无理」——它连任何整系数方程的根都不是，
            这类数叫<b>超越数</b>。
          </p>
          <p className="mt-2">
            <b>「能用分数近似」和「是分数」是两回事。</b>
            任何无理数都能被分数逼近到任意精度（沙盒二就是在做这件事），
            这恰恰是无理数的性质，不是它是有理数的证据。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              下面哪个数是<b>有理数</b>？
            </>
          }
          options={[
            { text: <TeX math="\sqrt{12}" />, correct: false, explain: "12 不是完全平方数，√12 = 2√3 仍是无理数。" },
            { text: <TeX math="\sqrt{16}" />, correct: true, explain: "√16 = 4，是整数。带根号不等于无理数——要看根号里是不是完全平方数。" },
            { text: <TeX math="\pi-3" />, correct: false, explain: "有理数减无理数还是无理数。π−3 ≈ 0.14159…，仍然无限不循环。" },
          ]}
        />
        <Quiz
          question={
            <>
              <TeX math="\dfrac{2}{\sqrt5-1}" /> 分母有理化之后等于？
            </>
          }
          options={[
            { text: <TeX math="\dfrac{2(\sqrt5+1)}{4}=\dfrac{\sqrt5+1}{2}" />, correct: true, explain: "上下同乘共轭 √5+1，分母变成 (√5)²−1² = 4，约分后得 (√5+1)/2。（顺带一提，这个数就是黄金比例。）" },
            { text: <TeX math="\dfrac{2\sqrt5}{5}-2" />, correct: false, explain: "把分母的两项分别有理化是不行的——分母是一个整体，必须乘共轭一次性处理。" },
            { text: <TeX math="\dfrac{2(\sqrt5-1)}{4}" />, correct: false, explain: "乘错了：要乘的是共轭 √5+1（把减号变加号），乘 √5−1 分母会变成 6−2√5，根号没消掉。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          实数补上了数轴的洞，这件事的重要性怎么强调都不过分。
          有了它，<b>勾股定理算出的每一个长度才都有数可对应</b>——
          下一页的勾股定理如果没有实数，会算出一堆「不存在的数」。
        </p>
        <p>
          二次根式则是一元二次方程求根公式里的那个{" "}
          <TeX math="\sqrt{b^{2}-4ac}" />：判别式为什么能判断根的个数？
          就因为负数在实数范围内开不了平方。
        </p>
        <p>
          再往上，「数轴上没有洞」这句话在大学里有个正式名字叫<b>实数的完备性</b>，
          它是整个数学分析的地基——极限、连续、微积分全都建在它上面。
          你今天看到的那个「有理数之间全是洞」的画面，
          正是大一第一节课要重新讲一遍的东西。
        </p>
      </Section>
    </>
  );
}
