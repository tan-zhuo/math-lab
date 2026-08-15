import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** 沙盒一：通分 —— 把两条不同份的长条切成一样的份 */
function AddSandbox() {
  const [d1, setD1] = useState(2);
  const [d2, setD2] = useState(3);
  const [merged, setMerged] = useState(false);
  const reset = () => {
    setD1(2);
    setD2(3);
    setMerged(false);
  };
  const L = (d1 * d2) / gcd(d1, d2); // 最小公倍数
  const n1 = L / d1;
  const n2 = L / d2;
  const sum = n1 + n2;
  const g = gcd(sum, L);

  const W = 400;
  const Bar = ({ parts, filled, y, color }: { parts: number; filled: number; y: number; color: string }) => (
    <g>
      {Array.from({ length: parts }, (_, i) => (
        <rect key={i} x={(i * W) / parts} y={y} width={W / parts} height={34}
          fill={i < filled ? color : "transparent"}
          className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.4} />
      ))}
    </g>
  );

  return (
    <VizPanel
      title="核心沙盒：份不一样大，就没法直接数"
      onReset={reset}
      controls={
        <>
          <Slider label="第一个分数的分母" value={d1} min={2} max={6} step={1} onChange={setD1} format={(v) => String(v)} />
          <Slider label="第二个分数的分母" value={d2} min={2} max={6} step={1} onChange={setD2} format={(v) => String(v)} />
          <button
            onClick={() => setMerged((v) => !v)}
            className="text-sm px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
          >
            {merged ? "拆回原来的份" : "切成一样的份"}
          </button>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 130`} className="w-full select-none">
        {merged ? (
          <>
            <Bar parts={L} filled={n1} y={8} color="#818cf8" />
            <Bar parts={L} filled={n2} y={58} color="#f472b6" />
          </>
        ) : (
          <>
            <Bar parts={d1} filled={1} y={8} color="#818cf8" />
            <Bar parts={d2} filled={1} y={58} color="#f472b6" />
          </>
        )}
        <text x={4} y={116} fontSize={12} className="fill-zinc-500">
          {merged ? `都切成 ${L} 份了，现在可以直接数` : "两条长条的「一份」大小不一样"}
        </text>
      </svg>
      <div className="mt-2 text-center text-sm">
        <TeX math={`\\frac1{${d1}}+\\frac1{${d2}}=\\frac{${n1}}{${L}}+\\frac{${n2}}{${L}}=\\frac{${sum}}{${L}}${g > 1 ? `=\\frac{${sum / g}}{${L / g}}` : ""}`} />
      </div>
    </VizPanel>
  );
}

/** 沙盒二：分数乘法 —— 取一部分的一部分 */
function MultSandbox() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const [c, setC] = useState(1);
  const [d, setD] = useState(2);
  const reset = () => {
    setA(2);
    setB(3);
    setC(1);
    setD(2);
  };
  const S = 240;

  return (
    <VizPanel
      title="动手操作：分数乘法就是「一部分的一部分」"
      onReset={reset}
      controls={
        <>
          <Slider label="先取几分之几（分子）" value={a} min={1} max={4} step={1} onChange={(v) => setA(Math.min(v, b))} format={(v) => String(v)} />
          <Slider label="（分母）" value={b} min={2} max={5} step={1} onChange={(v) => { setB(v); if (a > v) setA(v); }} format={(v) => String(v)} />
          <Slider label="再取它的几分之几（分子）" value={c} min={1} max={4} step={1} onChange={(v) => setC(Math.min(v, d))} format={(v) => String(v)} />
          <Slider label="（分母）" value={d} min={2} max={5} step={1} onChange={(v) => { setD(v); if (c > v) setC(v); }} format={(v) => String(v)} />
        </>
      }
    >
      <div className="flex justify-center py-2">
        <svg viewBox={`0 0 ${S + 4} ${S + 4}`} width={S + 4} height={S + 4}>
          {/* 整块 */}
          <rect x={2} y={2} width={S} height={S} fill="none" className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={2} />
          {/* 第一次取：竖着切 b 份，取 a 份 */}
          <rect x={2} y={2} width={(S * a) / b} height={S} fill="#818cf833" />
          {/* 第二次取：横着切 d 份，取 c 份（只在前面取的范围内） */}
          <rect x={2} y={2} width={(S * a) / b} height={(S * c) / d} fill="#f472b688" />
          {/* 网格线 */}
          {Array.from({ length: b - 1 }, (_, i) => (
            <line key={`v${i}`} x1={2 + (S * (i + 1)) / b} y1={2} x2={2 + (S * (i + 1)) / b} y2={2 + S}
              className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} />
          ))}
          {Array.from({ length: d - 1 }, (_, i) => (
            <line key={`h${i}`} x1={2} y1={2 + (S * (i + 1)) / d} x2={2 + S} y2={2 + (S * (i + 1)) / d}
              className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} />
          ))}
        </svg>
      </div>
      <p className="mt-2 text-center text-sm">
        <TeX math={`\\frac{${a}}{${b}}\\times\\frac{${c}}{${d}}=\\frac{${a * c}}{${b * d}}`} />
      </p>
      <p className="text-xs text-zinc-500 text-center mt-1">
        整块被切成 {b}×{d} = <b>{b * d}</b> 小格（分母相乘），
        粉色占了 {a}×{c} = <b>{a * c}</b> 格（分子相乘）。
      </p>
    </VizPanel>
  );
}

export default function FractionArithmetic() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          前面两页你已经知道分数和小数<b>是什么</b>了。
          这一页解决的是：<b>怎么算</b>。
        </p>
        <p>
          分数的四则运算里有个很奇怪的现象：
        </p>
        <p className="pl-4 border-l-2 border-indigo-400">
          <b>加减法很麻烦</b>（要通分），<br />
          <b>乘法反而很简单</b>（直接乘），<br />
          <b>除法最怪</b>（要把后面那个翻过来）。
        </p>
        <p>
          这不是三条不讲道理的规定。<b>它们各自对应着三种完全不同的动作</b>，
          搞清楚动作是什么，规则就自己冒出来了。
        </p>
      </Section>

      <Section title="核心沙盒：加减法为什么要通分">
        <AddSandbox />
        <p className="text-sm text-zinc-500">
          试试：先看两条长条——上面切成 2 份、下面切成 3 份，
          <b>「一份」的大小明显不一样</b>。
          再点「切成一样的份」，两条都变成 6 份，
          这时才能把它们数在一起。
        </p>
        <p>
          <b>加法是「把两堆合起来数」。要能数在一起，份就必须一样大。</b>
          这和「1 米 + 50 厘米」必须先统一单位是同一个道理。
        </p>
        <p>
          通分要切成几份？切成两个分母的<b>最小公倍数</b>那么多份——
          这就是上一页学的东西。
        </p>
        <TeX block math="\frac16+\frac14:\quad 6\ \text{和}\ 4\ \text{的最小公倍数是}\ 12\ \Rightarrow\ \frac2{12}+\frac3{12}=\frac5{12}." />
        <p className="text-sm text-zinc-500">
          <b>算完记得约分</b>：如果分子分母还有公因数，除掉它。
          <TeX math="\frac{6}{8}=\frac34" />（同除以 2）。
          约分用的是<b>最大公因数</b>——上一页的另一半知识。
        </p>
      </Section>

      <Section title="动手操作：乘法为什么直接乘">
        <MultSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖动四个滑块。<b>竖着切一刀取一部分，再横着切一刀取一部分</b>，
          粉色就是答案。
        </p>
        <p>
          <TeX math="\frac23\times\frac12" /> 读作「<b>三分之二的一半</b>」。
          先把整块竖着切 3 份取 2 份，再把这 2 份横着切 2 份取 1 份。
        </p>
        <p>
          结果整块被切成了 <TeX math="3\times2=6" /> 个小格（<b>分母相乘</b>），
          你手里有 <TeX math="2\times1=2" /> 格（<b>分子相乘</b>）。
        </p>
        <TeX block math="\frac ab\times\frac cd=\frac{a\times c}{b\times d}." />
        <p>
          <b>所以乘法不需要通分</b>——它根本不是「合起来数」，
          而是「在原来的基础上再切一次」。切两次，格子自然变多。
        </p>
        <p className="text-sm text-zinc-500">
          <b>技巧：先约分再相乘。</b>
          <TeX math="\frac{4}{9}\times\frac{3}{8}" /> 里，
          4 和 8 能约、3 和 9 能约，先约掉变成{" "}
          <TeX math="\frac12\times\frac13=\frac16" />，
          比先乘出 <TeX math="\frac{12}{72}" /> 再约省事得多。
        </p>
      </Section>

      <Section title="关键直觉：除法为什么要「翻过来乘」">
        <p>
          <TeX math="\frac34\div\frac12" /> 在问什么？
          在问「<b><TeX math="\frac34" /> 里面包含几个 <TeX math="\frac12" /></b>」。
        </p>
        <p>
          <TeX math="\frac12" /> 是半块，<TeX math="\frac34" /> 是四分之三块。
          <b>四分之三块里能装下一个半块，还剩四分之一块</b>，
          而这剩下的四分之一是半块的一半。所以答案是{" "}
          <TeX math="1\frac12=\frac32" />。
        </p>
        <p>
          用公式算：<TeX math="\frac34\div\frac12=\frac34\times\frac21=\frac64=\frac32" />。对上了。
        </p>
        <p>
          <b>为什么翻过来就对了？</b>换个角度想「除以 <TeX math="\frac12" />」：
        </p>
        <p className="pl-4">
          除以 2 = 变成一半 = 乘以 <TeX math="\frac12" /><br />
          除以 <TeX math="\frac12" /> = 变成两倍 = <b>乘以 2</b>
        </p>
        <p>
          <b>除以一个小于 1 的数，结果会变大</b>——
          因为你在问「里面能装下几个这么小的东西」，当然装得下很多。
        </p>
        <TeX block math="\frac ab\div\frac cd=\frac ab\times\frac dc\quad(c\ne0)." />
        <p className="text-sm text-zinc-500">
          <TeX math="\frac dc" /> 叫 <TeX math="\frac cd" /> 的<b>倒数</b>——
          两个数相乘等于 1 的那种关系。
          <b>0 没有倒数</b>，所以除数不能是 0，这条老规矩还在。
        </p>
      </Section>

      <Section title="小数的四则运算：小数点该放哪">
        <p>
          小数运算的规则，全都能用「<b>它其实是分数</b>」来解释：
        </p>
        <p>
          <b>加减法：小数点对齐。</b>因为要「同数位相加」——
          十分位加十分位，百分位加百分位。
          <TeX math="1.2+0.35" />，写成 <TeX math="1.20+0.35=1.55" />。
        </p>
        <p>
          <b>乘法：先当整数乘，再数小数位。</b>
        </p>
        <TeX block math="0.3\times0.04=\frac{3}{10}\times\frac{4}{100}=\frac{12}{1000}=0.012." />
        <p className="text-sm text-zinc-500">
          分母 10 和 100 相乘变成 1000，也就是<b>小数位数相加</b>（1 位 + 2 位 = 3 位）。
          「数小数点后有几位」这条口诀，来源就在这里。
        </p>
        <p>
          <b>除法：把除数变成整数。</b>
          <TeX math="1.2\div0.4" />：分子分母同时乘 10，变成{" "}
          <TeX math="12\div4=3" />。
        </p>
        <p className="text-sm text-zinc-500">
          <b>为什么可以同时乘 10？</b>因为除法就是分数，
          <TeX math="\frac{1.2}{0.4}" /> 上下同乘 10 值不变——
          这条性质叫「商不变」，是所有小数除法的依据。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="一根绳子长 3/4 米，剪成每段 1/8 米，能剪几段？为什么答案比 3/4 还大？"
          hint="这是「里面包含几个」的问题，用除法。算完再想想：3/4 米里，1/8 米这么短的段，能剪很多还是很少？"
        >
          <TeX block math="\frac34\div\frac18=\frac34\times\frac81=\frac{24}{4}=6\ \text{段}." />
          <p>
            答案 6 比被除数 <TeX math="\frac34" /> 大得多。<b>这不奇怪</b>：
            <TeX math="\frac18" /> 米只有 12.5 厘米，很短，
            75 厘米的绳子当然能剪出好几段。
          </p>
          <p className="mt-2">
            <b>「除法一定让数变小」是小学最顽固的错觉之一。</b>
            那只在「除以大于 1 的数」时成立。规律是：
          </p>
          <p className="mt-2 pl-4 text-sm">
            除以 <b>大于 1</b> 的数 → 结果变小<br />
            除以 <b>等于 1</b> → 不变<br />
            除以 <b>小于 1</b> 的数 → <b>结果变大</b>
          </p>
          <p className="mt-2">
            乘法也一样：<b>乘一个小于 1 的数，结果会变小</b>
            （<TeX math="8\times\frac12=4" />）。
            <b>算完之后拿这条对一对方向，能抓住很多错误。</b>
          </p>
        </Reveal>
        <Reveal
          question="0.1 + 0.2 在计算器上有时显示 0.30000000000000004，为什么？"
          hint="想想 1/3 写成小数是 0.333…，永远写不完。计算机用的是二进制，那么 0.1 在二进制里会不会也写不完？"
        >
          因为<b>计算机用二进制存小数</b>，而 0.1 在二进制里是<b>无限循环</b>的，
          就像 <TeX math="\frac13" /> 在十进制里写成 0.333… 一样写不完。
          <p className="mt-2">
            计算机只能存有限位，于是存进去的其实是个<b>非常接近 0.1 但不等于 0.1</b> 的数。
            两个这样的数一加，误差就露出来了。
          </p>
          <p className="mt-2">
            <b>这不是计算机算错了，是「十进制里好看的数，二进制里未必好看」。</b>
            <TeX math="\frac12" />、<TeX math="\frac14" />、<TeX math="\frac18" />{" "}
            在二进制里都是有限的（因为 2 是二进制的底），
            而 <TeX math="\frac1{10}" /> 的分母含有质因数 5，二进制装不下。
          </p>
          <p className="mt-2">
            所以做金融计算的程序员从不用小数存钱，而是<b>用整数存「分」</b>。
            <b>你今天学的「分母的质因数决定小数会不会循环」，
            直接决定了银行系统怎么写代码。</b>
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「1/2 + 1/3 = 2/5，分子加分子、分母加分母」">
          <b>加了东西反而变少了，方向就错了。</b>
          <TeX math="\frac12" /> 是 0.5，<TeX math="\frac25" /> 是 0.4——
          比原来还小，不可能。正确答案是 <TeX math="\frac56" />。
          <p className="mt-2">
            错在把两种大小不同的「份」直接数在了一起。
            回到沙盒看那两条长条：<b>不切成一样大，就没法一起数。</b>
          </p>
          <p className="mt-2">
            <b>做完分数加减，花三秒估一估方向</b>：
            结果该比其中最大的那个还大（加法）、
            该比被减数小（减法）。方向不对就一定错了。
          </p>
        </Misconception>
        <Misconception wrong="「分数乘法也要先通分，保险一点」">
          <b>白费力气，还容易错。</b>乘法根本不需要通分——
          它不是「合起来数」，而是「再切一次」。
          <p className="mt-2">
            <TeX math="\frac12\times\frac13" /> 直接得 <TeX math="\frac16" />。
            要是先通分成 <TeX math="\frac36\times\frac26" />，
            再乘就变成 <TeX math="\frac6{36}=\frac16" />——
            结果虽然对，但绕了一大圈。
          </p>
          <p className="mt-2">
            <b>记清楚哪个动作对应哪条规则</b>：
          </p>
          <p className="mt-2 pl-4 text-sm">
            <b>加减 = 合起来数 → 份要一样大 → 通分</b><br />
            <b>乘 = 一部分的一部分 → 再切一刀 → 直接乘</b><br />
            <b>除 = 里面有几个 → 翻过来乘</b>
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              <TeX math="\dfrac56-\dfrac13" /> 等于？
            </>
          }
          options={[
            { text: <TeX math="\dfrac12" />, correct: true, explain: "通分：1/3 = 2/6，5/6 − 2/6 = 3/6 = 1/2。别忘了最后约分。" },
            { text: <TeX math="\dfrac43" />, correct: false, explain: "分子减分子、分母减分母是错的（5−1=4，6−3=3）。减法也必须先通分。" },
            { text: <TeX math="\dfrac36" />, correct: false, explain: "计算对了，但没约分。3/6 和 1/2 相等，标准答案要写成最简分数。" },
          ]}
        />
        <Quiz
          question={
            <>
              一瓶水有 <TeX math="\frac34" /> 升，喝掉了它的 <TeX math="\frac23" />。
              喝掉了多少升？
            </>
          }
          options={[
            { text: <TeX math="\dfrac12" /> , correct: true, explain: "「它的 2/3」是乘法：3/4 × 2/3 = 6/12 = 1/2 升。（先约分更快：3 和 3 约掉，得 1/2。）" },
            { text: <TeX math="\dfrac{17}{12}" />, correct: false, explain: "这是把两个分数加起来了。「喝掉它的 2/3」求的是一部分的一部分，用乘法。" },
            { text: <TeX math="\dfrac98" />, correct: false, explain: "这是 3/4 ÷ 2/3 的结果。除法回答的是「里面有几个」，不是这题问的意思。而且答案比原有的水还多，明显不合理。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          分数运算是小学数学的<b>技术顶点</b>，也是初中的入场券。
          初中的<b>分式</b>就是把分子分母换成含字母的式子，
          规则一模一样——通分、约分、乘除颠倒，全部照搬。
          <b>唯一的新麻烦是分母可能等于 0</b>。
        </p>
        <p>
          <b>倒数</b>这个概念会一直用下去：
          初中解方程要用它，高中的三角函数里
          <TeX math="\csc,\sec,\cot" /> 就是 <TeX math="\sin,\cos,\tan" /> 的倒数，
          大学的矩阵有「逆矩阵」，也是同一个想法——
          <b>乘起来等于「什么也没做」的那个东西</b>。
        </p>
        <p>
          而「乘小于 1 的数会变小、除以小于 1 的数会变大」这个方向感，
          会在往后每一次估算里救你。
        </p>
      </Section>
    </>
  );
}
