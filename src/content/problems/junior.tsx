import { TeX } from "../../components/ui/TeX";
import type { ProblemBody } from "../../lib/problems";

/**
 * 初中线 题库正文。
 * 目标是从「算出来」过渡到「说清楚为什么」——每道题都要求写出理由，不只是答案。
 * key 必须与 index.ts 里 PROBLEMS 的 id 一一对应。
 */

/** 折叠问题的示意图 */
function FoldFigure() {
  // 坐标：A(0,0) B(8,0) C(8,6) D(0,6)，缩放 34 倍，y 轴翻转
  const k = 34;
  const X = (x: number) => 20 + x * k;
  const Y = (y: number) => 20 + (6 - y) * k;
  return (
    <figure className="my-3">
      <svg viewBox="0 0 320 250" className="w-full max-w-md mx-auto">
        {/* 长方形 */}
        <polygon
          points={`${X(0)},${Y(0)} ${X(8)},${Y(0)} ${X(8)},${Y(6)} ${X(0)},${Y(6)}`}
          fill="#818cf815"
          className="stroke-zinc-500"
          strokeWidth={2}
        />
        {/* 对角线 AC */}
        <line
          x1={X(0)}
          y1={Y(0)}
          x2={X(8)}
          y2={Y(6)}
          stroke="#f472b6"
          strokeWidth={1.6}
          strokeDasharray="5 4"
        />
        {/* 折痕 EF */}
        <line
          x1={X(6.25)}
          y1={Y(0)}
          x2={X(1.75)}
          y2={Y(6)}
          stroke="#34d399"
          strokeWidth={2.4}
        />
        {[
          [0, 0, "A", -12, 16],
          [8, 0, "B", 8, 16],
          [8, 6, "C", 8, -6],
          [0, 6, "D", -12, -6],
          [6.25, 0, "E", 2, 16],
          [1.75, 6, "F", -4, -6],
        ].map(([x, y, t, dx, dy]) => (
          <g key={t as string}>
            <circle cx={X(x as number)} cy={Y(y as number)} r={3.2} fill="#818cf8" />
            <text
              x={X(x as number) + (dx as number)}
              y={Y(y as number) + (dy as number)}
              fontSize={13}
              className="fill-zinc-600 dark:fill-zinc-300"
              fontWeight="600"
            >
              {t as string}
            </text>
          </g>
        ))}
        <text x={X(4)} y={Y(0) + 16} fontSize={11} className="fill-zinc-500" textAnchor="middle">
          8
        </text>
        <text x={X(8) + 8} y={Y(3)} fontSize={11} className="fill-zinc-500">
          6
        </text>
        <text x={X(3.4)} y={Y(3.2)} fontSize={11} fill="#34d399" fontWeight="600">
          折痕
        </text>
      </svg>
      <figcaption className="text-xs text-zinc-500 text-center">
        沿绿色折痕对折，顶点 A 正好落到 C 上。粉色虚线是 AC。
      </figcaption>
    </figure>
  );
}

/** 出租车分段函数图像 */
function TaxiPlot() {
  const X = (x: number) => 40 + x * 20;
  const Y = (y: number) => 200 - (y - 5) * 5.2;
  return (
    <figure className="my-3">
      <svg viewBox="0 0 320 230" className="w-full max-w-md mx-auto">
        {/* 坐标轴 */}
        <line x1={X(0)} y1={Y(5)} x2={X(13)} y2={Y(5)} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.5} />
        <line x1={X(0)} y1={Y(5)} x2={X(0)} y2={Y(32)} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.5} />
        {/* 水平段 0..3 */}
        <line x1={X(0)} y1={Y(10)} x2={X(3)} y2={Y(10)} stroke="#38bdf8" strokeWidth={3} />
        {/* 斜段 3..12 */}
        <line x1={X(3)} y1={Y(10)} x2={X(12)} y2={Y(28)} stroke="#f472b6" strokeWidth={3} />
        {/* 折点 */}
        <circle cx={X(3)} cy={Y(10)} r={4} fill="#facc15" />
        {/* 26 元处的虚线 */}
        <line x1={X(0)} y1={Y(26)} x2={X(11)} y2={Y(26)} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} strokeDasharray="4 4" />
        <line x1={X(11)} y1={Y(26)} x2={X(11)} y2={Y(5)} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} strokeDasharray="4 4" />
        <circle cx={X(11)} cy={Y(26)} r={3.5} fill="#34d399" />
        {[
          [3, "3"],
          [11, "11"],
        ].map(([x, t]) => (
          <text key={t as string} x={X(x as number)} y={Y(5) + 15} fontSize={11} textAnchor="middle" className="fill-zinc-500">
            {t as string}
          </text>
        ))}
        {[
          [10, "10"],
          [26, "26"],
        ].map(([y, t]) => (
          <text key={t as string} x={X(0) - 8} y={Y(y as number) + 4} fontSize={11} textAnchor="end" className="fill-zinc-500">
            {t as string}
          </text>
        ))}
        <text x={316} y={Y(5) + 15} fontSize={11} textAnchor="end" className="fill-zinc-500">
          x / 公里
        </text>
        <text x={X(0) - 26} y={Y(32) - 4} fontSize={11} className="fill-zinc-500">
          y / 元
        </text>
      </svg>
      <figcaption className="text-xs text-zinc-500 text-center">
        蓝色是起步价段（水平），粉色是加价段（上升），黄点是 x = 3 的折点。
      </figcaption>
    </figure>
  );
}

/** 三角形内角和：平行线证法示意 */
function AngleSumFigure() {
  return (
    <figure className="my-3">
      <svg viewBox="0 0 320 170" className="w-full max-w-md mx-auto">
        {/* 过 A 的平行线 */}
        <line x1={20} y1={40} x2={300} y2={40} stroke="#38bdf8" strokeWidth={2} strokeDasharray="6 4" />
        {/* 三角形 A(150,40) B(60,140) C(250,140) */}
        <polygon
          points="150,40 60,140 250,140"
          fill="#818cf815"
          className="stroke-zinc-500"
          strokeWidth={2}
        />
        {[
          [150, 40, "A", -4, -8],
          [60, 140, "B", -16, 6],
          [250, 140, "C", 8, 6],
        ].map(([x, y, t, dx, dy]) => (
          <text
            key={t as string}
            x={(x as number) + (dx as number)}
            y={(y as number) + (dy as number)}
            fontSize={13}
            fontWeight="600"
            className="fill-zinc-600 dark:fill-zinc-300"
          >
            {t as string}
          </text>
        ))}
        {/* 角标记 */}
        <text x={112} y={52} fontSize={12} fill="#f472b6" fontWeight="600">1</text>
        <text x={146} y={58} fontSize={12} fill="#facc15" fontWeight="600">2</text>
        <text x={182} y={52} fontSize={12} fill="#34d399" fontWeight="600">3</text>
        <text x={76} y={132} fontSize={12} fill="#f472b6" fontWeight="600">1</text>
        <text x={228} y={132} fontSize={12} fill="#34d399" fontWeight="600">3</text>
      </svg>
      <figcaption className="text-xs text-zinc-500 text-center">
        过 A 作 BC 的平行线。同色的两个角是内错角，相等；三个角拼成一条直线。
      </figcaption>
    </figure>
  );
}

const BODIES: Record<string, ProblemBody> = {
  // ══════════════════════════════════════════════════
  "jun-vieta-symmetric": {
    statement: (
      <>
        <p>
          已知一元二次方程 <TeX math="x^{2}-5x+3=0" /> 的两个根是{" "}
          <TeX math="x_1" /> 和 <TeX math="x_2" />。
        </p>
        <p>
          <b>不解方程</b>（不许求出根的具体数值），求下面各式的值：
        </p>
        <p>
          <b>(a)</b> <TeX math="x_1+x_2" /> 与 <TeX math="x_1x_2" />
        </p>
        <p>
          <b>(b)</b> <TeX math="x_1^{2}+x_2^{2}" />
        </p>
        <p>
          <b>(c)</b> <TeX math="\dfrac{1}{x_1}+\dfrac{1}{x_2}" />
        </p>
        <p>
          <b>(d)</b> <TeX math="(x_1-x_2)^{2}" />
        </p>
      </>
    ),
    hint: (
      <p>
        韦达定理告诉你<b>和</b>与<b>积</b>。剩下的活儿只有一件：
        把要求的式子想办法<b>只用「和」与「积」表示出来</b>。
        比如 <TeX math="x_1^2+x_2^2" />，回想一下完全平方公式{" "}
        <TeX math="(x_1+x_2)^2" /> 展开是什么。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 韦达定理：对 <TeX math="ax^2+bx+c=0" />，
          <TeX math="x_1+x_2=-\frac ba" />，<TeX math="x_1x_2=\frac ca" />。代入本题。
        </p>
        <p>
          ② (b) 由 <TeX math="(x_1+x_2)^2=x_1^2+2x_1x_2+x_2^2" /> 反解出{" "}
          <TeX math="x_1^2+x_2^2" />。
        </p>
        <p>③ (c) 直接通分，分子分母都变成和与积。</p>
        <p>
          ④ (d) 用 <TeX math="(x_1-x_2)^2=(x_1+x_2)^2-4x_1x_2" />。
          （算完请留意一下：这个数你在哪儿见过？）
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a) 韦达定理。</b>本题 <TeX math="a=1,\ b=-5,\ c=3" />，所以
        </p>
        <TeX block math="x_1+x_2=-\frac{b}{a}=5,\qquad x_1x_2=\frac{c}{a}=3." />
        <p className="text-zinc-500">
          （顺带确认根确实存在：<TeX math="\Delta=b^2-4ac=25-12=13>0" />，两个不等实根。）
        </p>

        <p className="mt-4">
          <b>(b)</b> 由完全平方公式
        </p>
        <TeX block math="(x_1+x_2)^{2}=x_1^{2}+2x_1x_2+x_2^{2}" />
        <p>移项得</p>
        <TeX block math="x_1^{2}+x_2^{2}=(x_1+x_2)^{2}-2x_1x_2=5^{2}-2\times3=25-6=\boxed{19}." />

        <p className="mt-4">
          <b>(c)</b> 通分：
        </p>
        <TeX block math="\frac1{x_1}+\frac1{x_2}=\frac{x_2+x_1}{x_1x_2}=\frac{5}{3}." />
        <p className="text-zinc-500">
          （这里用到 <TeX math="x_1x_2=3\ne0" />，两根都不为零，通分合法。）
        </p>

        <p className="mt-4">
          <b>(d)</b> 用 <TeX math="(x_1-x_2)^2=(x_1+x_2)^2-4x_1x_2" />：
        </p>
        <TeX block math="(x_1-x_2)^{2}=5^{2}-4\times3=25-12=\boxed{13}." />

        <p className="mt-4">
          <b>停一下——13 这个数刚才出现过。</b>
        </p>
        <p>
          判别式 <TeX math="\Delta=b^2-4ac=25-12=13" />，和 (d) 的答案一模一样。
        </p>
        <p>这不是巧合。当 <TeX math="a=1" /> 时永远有</p>
        <TeX block math="(x_1-x_2)^{2}=(x_1+x_2)^2-4x_1x_2=b^{2}-4ac=\Delta." />
        <p>
          于是判别式有了<b>看得见的意义</b>：它就是<b>两根距离的平方</b>。
          <TeX math="\Delta>0" /> 两根分开，<TeX math="\Delta=0" /> 两根重合，
          <TeX math="\Delta<0" /> 距离的平方是负数——实数里做不到，所以没有实根。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "正确写出韦达定理并代入：x₁+x₂ = 5、x₁x₂ = 3（符号没弄反）" },
      { pts: 2, text: "(b) 用 (x₁+x₂)² − 2x₁x₂ 求解，而不是去解方程求根" },
      { pts: 2, text: "(c) 通分成 (x₁+x₂)/(x₁x₂)，得 5/3" },
      { pts: 2, text: "(d) 用 (x₁+x₂)² − 4x₁x₂ 得 13" },
      { pts: 1, text: "指出 13 恰是判别式 Δ，并说明 (x₁−x₂)² = Δ（当 a = 1 时）" },
    ],
    extensions: [
      {
        kind: "变式",
        title: "三次方也能只用和与积",
        body: (
          <>
            <p>求 <TeX math="x_1^{3}+x_2^{3}" />。</p>
            <p>由立方和公式或直接展开 <TeX math="(x_1+x_2)^3" />：</p>
            <TeX block math="x_1^{3}+x_2^{3}=(x_1+x_2)^{3}-3x_1x_2(x_1+x_2)=125-3\times3\times5=125-45=80." />
            <p>
              再来一个：<TeX math="\dfrac{x_1}{x_2}+\dfrac{x_2}{x_1}" />？
              通分得 <TeX math="\dfrac{x_1^2+x_2^2}{x_1x_2}=\dfrac{19}{3}" />（用上了 (b) 的结果）。
            </p>
            <p>
              <b>规律：只要式子是「对称的」——把 <TeX math="x_1" /> 和{" "}
              <TeX math="x_2" /> 互换后不变——就一定能用和与积表示出来。</b>
              这条结论叫「对称多项式基本定理」，高中和大学还会正式学到。
            </p>
          </>
        ),
      },
      {
        kind: "陷阱",
        title: "不对称的式子，韦达定理救不了",
        body: (
          <>
            <p>
              想求 <TeX math="x_1-x_2" />（不是平方）呢？
              韦达只给你 <TeX math="(x_1-x_2)^2=13" />，
              开方得 <TeX math="x_1-x_2=\pm\sqrt{13}" />——<b>正负号定不下来</b>。
            </p>
            <p>
              为什么？因为 <TeX math="x_1-x_2" /> <b>不是对称式</b>：
              把两个根互换，它会变号。而韦达定理给的和与积是完全对称的，
              它<b>分不清谁是 <TeX math="x_1" /> 谁是 <TeX math="x_2" /></b>，
              自然也定不出差的符号。
            </p>
            <p>
              <b>动手前先问一句：我要求的式子对称吗？</b>
              对称就放心用韦达；不对称就要么补充约定（比如规定{" "}
              <TeX math="x_1>x_2" />），要么老老实实解方程。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "这一招，一直用到 IMO 最难的题上",
        body: (
          <>
            <p>
              本站训练线里有一道 <b>IMO 1988 第 6 题</b>：
              「若 <TeX math="ab+1" /> 整除 <TeX math="a^2+b^2" />，
              证明商是完全平方数」，公认是 IMO 史上最难的题目之一。
            </p>
            <p>它的核心手法叫 <b>Vieta 跳跃</b>，第一步就是：</p>
            <p className="pl-4 border-l-2 border-indigo-400">
              把条件写成 <TeX math="a^{2}+b^{2}=k(ab+1)" />，
              然后<b>把 a 看成一元二次方程 <TeX math="x^{2}-kbx+(b^{2}-k)=0" /> 的一个根</b>，
              另一个根由韦达定理直接读出来：<TeX math="a'=kb-a=\dfrac{b^{2}-k}{a}" />。
            </p>
            <p>
              <b>你今天学的这条定理，原样用在 IMO 压轴题的第一行。</b>
              初中的工具并不「初级」——决定难度的从来不是工具，是你有没有想到去用它。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "反过来，能不能造一个方程出来",
        body: (
          <p>
            如果我要求一个二次方程，它的两根是 <TeX math="3" /> 和 <TeX math="-7" />，
            怎么写？和是 <TeX math="-4" />，积是 <TeX math="-21" />，所以方程是
            <TeX math="x^{2}+4x-21=0" />（注意和前面要加负号）。
            一般地，以 <TeX math="p" />、<TeX math="q" /> 为根的方程是{" "}
            <TeX math="x^{2}-(p+q)x+pq=0" />。
            <b>韦达定理是双向的</b>：既能从方程读出和与积，也能从和与积造出方程。
            很多题目（比如「已知两根满足某关系，求参数」）走的正是回来这条路。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "jun-odd-square-diff": {
    statement: (
      <>
        <p>
          <b>(a)</b> 证明：任意两个<b>相邻</b>奇数的平方差，一定是 8 的倍数。
          （例如 <TeX math="7^{2}-5^{2}=24" />，<TeX math="11^{2}-9^{2}=40" />。）
        </p>
        <p>
          <b>(b)</b> 更强的结论：任意两个奇数（<b>不必相邻</b>）的平方差，
          也一定是 8 的倍数。请证明。
          （例如 <TeX math="9^{2}-3^{2}=72=8\times9" />。）
        </p>
      </>
    ),
    hint: (
      <p>
        奇数怎么用字母表示？<TeX math="2n+1" />。
        相邻的那个奇数呢？平方差有个现成的公式，别硬展开。
        (b) 里两个奇数要用<b>两个</b>不同的字母。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① (a) 设相邻两奇数为 <TeX math="2n+1" /> 和 <TeX math="2n-1" />
          （这样写比 <TeX math="2n+1,2n+3" /> 更对称，算起来更短）。
        </p>
        <p>
          ② 用平方差公式 <TeX math="A^2-B^2=(A+B)(A-B)" />，两个括号分别是什么？
        </p>
        <p>
          ③ (b) 设两奇数为 <TeX math="2a+1" /> 和 <TeX math="2b+1" />，
          同样用平方差公式，会得到 <TeX math="4\times(\ \cdot\ )\times(\ \cdot\ )" />。
        </p>
        <p>
          ④ 只差一个 2 了：要说明那两个括号里<b>至少有一个是偶数</b>。
          看看它们的<b>和</b>是奇数还是偶数——这一步是全题的关键。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a)</b> 设相邻的两个奇数为 <TeX math="2n+1" /> 与{" "}
          <TeX math="2n-1" />（n 为整数）。由平方差公式
        </p>
        <TeX block math="(2n+1)^{2}-(2n-1)^{2}=\big[(2n+1)+(2n-1)\big]\cdot\big[(2n+1)-(2n-1)\big]=4n\cdot 2=8n." />
        <p>
          结果是 <TeX math="8n" />，显然是 8 的倍数。<TeX math="\blacksquare" />
        </p>
        <p className="text-zinc-500">
          检验：<TeX math="n=3" /> 时 <TeX math="7^2-5^2=49-25=24=8\times3" />，对上了。
        </p>

        <p className="mt-5">
          <b>(b)</b> 设两个奇数为 <TeX math="2a+1" /> 与 <TeX math="2b+1" />
          （a、b 为整数）。同样用平方差公式：
        </p>
        <TeX block math="\begin{aligned}(2a+1)^{2}-(2b+1)^{2}&=\big[(2a+1)+(2b+1)\big]\cdot\big[(2a+1)-(2b+1)\big]\\&=(2a+2b+2)(2a-2b)\\&=2(a+b+1)\cdot 2(a-b)\\&=4\,(a+b+1)(a-b).\end{aligned}" />
        <p>
          现在有了因子 4，还差一个 2。<b>关键一步</b>：看这两个括号的<b>和</b>
        </p>
        <TeX block math="(a+b+1)+(a-b)=2a+1\ \ \text{是奇数}." />
        <p>
          两个整数的和是<b>奇数</b>，说明它们<b>一奇一偶</b>
          （都奇则和为偶，都偶则和也为偶）。所以其中<b>必有一个是偶数</b>，
          它们的乘积 <TeX math="(a+b+1)(a-b)" /> 一定是偶数，记作 <TeX math="2m" />。于是
        </p>
        <TeX block math="(2a+1)^{2}-(2b+1)^{2}=4\times 2m=8m." />
        <p>
          是 8 的倍数。<TeX math="\blacksquare" />
        </p>
        <p className="text-zinc-500">
          检验：<TeX math="9^2-3^2=81-9=72=8\times9" />（此处 <TeX math="a=4,b=1" />，
          <TeX math="(a+b+1)(a-b)=6\times3=18" />，<TeX math="4\times18=72" /> ✓）。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "(a) 用 2n+1 与 2n−1 表示相邻两奇数，并说明这样设的合理性" },
      { pts: 2, text: "(a) 用平方差公式（而非硬展开）算出 8n，并作出结论" },
      { pts: 3, text: "(b) 设两奇数为 2a+1、2b+1，正确分解出 4(a+b+1)(a−b)" },
      { pts: 2, text: "(b) 论证 (a+b+1) 与 (a−b) 必有一个是偶数——理由是它们的和 2a+1 为奇数" },
      { pts: 1, text: "两问都代具体数字检验过" },
    ],
    extensions: [
      {
        kind: "多解",
        title: "换个角度：奇数的平方除以 8 永远余 1",
        body: (
          <>
            <p>任取奇数 <TeX math="2a+1" />，展开它的平方：</p>
            <TeX block math="(2a+1)^{2}=4a^{2}+4a+1=4a(a+1)+1." />
            <p>
              <TeX math="a" /> 与 <TeX math="a+1" /> 是<b>相邻整数</b>，必有一个是偶数，
              所以 <TeX math="a(a+1)" /> 是偶数，<TeX math="4a(a+1)" /> 是 8 的倍数。于是
            </p>
            <TeX block math="\text{任何奇数的平方}=8k+1." />
            <p>
              有了这一条，(b) 一行就完了：两个奇数的平方都是「8 的倍数 + 1」，
              一相减，那个 <b>+1 抵消</b>，剩下的当然是 8 的倍数。
            </p>
            <p>
              <b>这个视角更值钱</b>：它不是解决了一道题，是给出了一个可以反复用的事实——
              「奇数的平方模 8 恒等于 1」。记住这句话，能解一大批题。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "偶数就没这么好的性质了",
        body: (
          <>
            <p>相邻两个偶数呢？</p>
            <TeX block math="(2n+2)^{2}-(2n)^{2}=(4n+2)(2)=4(2n+1)." />
            <p>
              只能保证是 <b>4</b> 的倍数，<b>不一定</b>是 8 的倍数——
              因为 <TeX math="2n+1" /> 是奇数，再也提不出 2 了。
            </p>
            <p>
              举例：<TeX math="4^2-2^2=12" />，确实不是 8 的倍数。
            </p>
            <p>
              <b>对比着看才有收获</b>：奇数平方差能到 8，偶数平方差只到 4。
              差别就出在「奇数平方 = 8k+1」这条性质上。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "用它秒杀一道竞赛题",
        body: (
          <>
            <p>
              <b>问：</b>存在整数 <TeX math="x,y" /> 使 <TeX math="x^{2}-y^{2}=2006" /> 吗？
            </p>
            <p>
              <b>答：不存在。</b>因为
            </p>
            <TeX block math="x^{2}-y^{2}=(x+y)(x-y)," />
            <p>
              而 <TeX math="(x+y)+(x-y)=2x" /> 是偶数，说明这两个因子
              <b>同奇同偶</b>。
            </p>
            <p>
              若都是奇数，乘积是奇数；若都是偶数，乘积是 <b>4 的倍数</b>。
              所以 <TeX math="x^2-y^2" /> 要么是奇数，要么是 4 的倍数，
              <b>绝不可能是「偶数但不是 4 的倍数」</b>。
            </p>
            <p>
              而 <TeX math="2006=2\times17\times59" /> 恰恰是偶数却不被 4 整除。矛盾。
            </p>
            <p>
              <b>注意这里的思路和本题第 (b) 问一模一样</b>：
              都是「看两个因子的和的奇偶，判断它们各自的奇偶」。
              一个小技巧，两处开花。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "「模 8 余 1」是一种更省力的语言",
        body: (
          <p>
            「奇数的平方除以 8 余 1」写成同余的记号是{" "}
            <TeX math="(2a+1)^{2}\equiv 1\pmod 8" />。
            有了这套记号，本题就变成一行：
            <TeX math="1-1\equiv0\pmod 8" />，完事。
            同余就是「只关心余数，把商扔掉」的算术——
            当你只想知道「能不能整除」时，它能把复杂的展开全部省掉。
            本站的<b>同余</b>页专门讲这个，做完这道题正好去看。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "jun-fold-rectangle": {
    statement: (
      <>
        <p>
          长方形纸片 <TeX math="ABCD" /> 中，<TeX math="AB=8" />，<TeX math="BC=6" />。
          沿某条直线把纸对折，使顶点 <TeX math="A" /> 恰好落在顶点 <TeX math="C" /> 上。
          设折痕与 <TeX math="AB" /> 交于点 <TeX math="E" />、与 <TeX math="DC" /> 交于点{" "}
          <TeX math="F" />。
        </p>
        <FoldFigure />
        <p>
          <b>(a)</b> 求 <TeX math="AE" /> 的长。
        </p>
        <p>
          <b>(b)</b> 求折痕 <TeX math="EF" /> 的长。
        </p>
      </>
    ),
    hint: (
      <p>
        折叠就是<b>轴对称</b>。A 折过去和 C 重合，说明折痕上的<b>每一个点</b>
        到 A 和到 C 的距离都相等。特别地，<TeX math="EA=EC" />。
        把 <TeX math="AE" /> 设成 x，看看 <TeX math="EB" /> 是多少，
        然后在哪个直角三角形里用勾股定理？
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 折叠 <TeX math="\Rightarrow" /> <TeX math="EA=EC" />（这是全题的入口）。
        </p>
        <p>
          ② 设 <TeX math="AE=x" />，则 <TeX math="EB=8-x" />，而{" "}
          <TeX math="EC=x" />。在 <b>Rt△EBC</b> 中用勾股定理列方程。
        </p>
        <p>
          ③ (b) 同理 <TeX math="FA=FC" />，可以证明 <TeX math="AECF" /> 是
          <b>菱形</b>（四边相等）。
        </p>
        <p>
          ④ 菱形的面积有两种算法：<b>底 × 高</b>，以及{" "}
          <TeX math="\frac12\times" /><b>两条对角线之积</b>。
          两式相等就解出了 <TeX math="EF" />。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a) 求 AE。</b>
        </p>
        <p>
          折叠是轴对称，A 的对应点是 C，所以折痕 <TeX math="EF" /> 是线段{" "}
          <TeX math="AC" /> 的<b>垂直平分线</b>。E 在折痕上，因此
        </p>
        <TeX block math="EA=EC." />
        <p>
          设 <TeX math="AE=x" />，则 <TeX math="EB=AB-AE=8-x" />，且{" "}
          <TeX math="EC=x" />。
        </p>
        <p>
          在 <TeX math="\mathrm{Rt}\triangle EBC" /> 中（<TeX math="\angle B=90^\circ" />），
          由勾股定理
        </p>
        <TeX block math="EB^{2}+BC^{2}=EC^{2}\ \Longrightarrow\ (8-x)^{2}+6^{2}=x^{2}." />
        <p>展开：</p>
        <TeX block math="64-16x+x^{2}+36=x^{2}\ \Longrightarrow\ 100=16x\ \Longrightarrow\ x=\frac{100}{16}=\frac{25}{4}=6.25." />
        <p>
          所以 <TeX math="AE=\boxed{6.25}" />。
        </p>
        <p className="text-zinc-500">
          注意 <TeX math="x^2" /> 在两边<b>自动抵消</b>了——方程其实是一次的。
          这是折叠类问题的常见现象，看到这一步就知道走对了。
        </p>

        <p className="mt-5">
          <b>(b) 求 EF。</b>
        </p>
        <p>
          同理，F 也在折痕上，所以 <TeX math="FA=FC" />。设 <TeX math="DF=y" />，
          在 <TeX math="\mathrm{Rt}\triangle FDA" /> 中同样可得 <TeX math="FA=6.25" />，
          于是
        </p>
        <TeX block math="AE=EC=CF=FA=6.25," />
        <p>
          四边相等，<TeX math="AECF" /> 是<b>菱形</b>。它的两条对角线正是{" "}
          <TeX math="AC" /> 和 <TeX math="EF" />。
        </p>
        <p>先求 <TeX math="AC" />（长方形的对角线）：</p>
        <TeX block math="AC=\sqrt{AB^{2}+BC^{2}}=\sqrt{8^{2}+6^{2}}=\sqrt{100}=10." />
        <p>
          现在用<b>两种方法算同一个菱形的面积</b>：
        </p>
        <TeX block math="S_{AECF}=\underbrace{AE\times BC}_{\text{底}\times\text{高}}=6.25\times 6=37.5," />
        <TeX block math="S_{AECF}=\frac12\times AC\times EF=\frac12\times 10\times EF=5\,EF." />
        <p>两式相等：</p>
        <TeX block math="5\,EF=37.5\ \Longrightarrow\ EF=\boxed{7.5}." />
        <p className="text-zinc-500">
          「同一个量用两种方法算，再让它们相等」是几何里最好用的套路之一，
          值得专门记住。
        </p>
      </>
    ),
    rubric: [
      { pts: 3, text: "(a) 由折叠的轴对称性得出关键相等 EA = EC（并指出折痕是 AC 的垂直平分线）" },
      { pts: 3, text: "(a) 设 AE = x，在 Rt△EBC 中列出 (8−x)² + 6² = x² 并解得 25/4" },
      { pts: 2, text: "(b) 论证 AECF 四边相等因而是菱形，且它的对角线是 AC 与 EF" },
      { pts: 2, text: "(b) 用菱形面积的两种算法（底×高 与 ½·d₁·d₂）相等，解出 EF = 7.5" },
    ],
    extensions: [
      {
        kind: "多解",
        title: "坐标法：把图形放进网格里",
        body: (
          <>
            <p>
              设 <TeX math="A(0,0),B(8,0),C(8,6),D(0,6)" />。
              折痕是 <TeX math="AC" /> 的垂直平分线：
            </p>
            <p>
              <TeX math="AC" /> 的中点是 <TeX math="(4,3)" />，
              斜率是 <TeX math="\frac68=\frac34" />，
              所以垂直平分线斜率为 <TeX math="-\frac43" />：
            </p>
            <TeX block math="y-3=-\tfrac43(x-4)\ \Longrightarrow\ y=\tfrac{25}{3}-\tfrac43 x." />
            <p>
              令 <TeX math="y=0" /> 得 <TeX math="x=\frac{25}{4}=6.25" />，即{" "}
              <TeX math="E(6.25,\,0)" />；
              令 <TeX math="y=6" /> 得 <TeX math="x=\frac74=1.75" />，即{" "}
              <TeX math="F(1.75,\,6)" />。于是
            </p>
            <TeX block math="EF=\sqrt{(6.25-1.75)^{2}+6^{2}}=\sqrt{4.5^{2}+36}=\sqrt{56.25}=7.5." />
            <p>
              两问一次解决。<b>坐标法的好处是「不用想」</b>——把图形翻译成数，
              剩下的交给计算；纯几何法更短更漂亮，但需要看出菱形。
              两种都要会：考场上先试几何，卡住了立刻换坐标。
            </p>
          </>
        ),
      },
      {
        kind: "关键直觉",
        title: "所有折叠题的统一入口",
        body: (
          <>
            <p>
              <b>折叠 = 沿折痕做轴对称。</b>由此立刻得到三条，题题都用：
            </p>
            <p>
              ① <b>对应线段相等、对应角相等</b>（折过去能重合）。
            </p>
            <p>
              ② <b>折痕是「对应点连线」的垂直平分线</b>（本题的 EF 垂直平分 AC）。
            </p>
            <p>
              ③ 折痕上任一点到一对对应点的<b>距离相等</b>。
            </p>
            <p>
              拿到折叠题，第一件事永远是：<b>找出哪两个点是一对，把「相等」标在图上</b>。
              标完之后，未知数往往就只剩一个了。链接本站的<b>几何变换</b>页。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "为什么答案这么「整」",
        body: (
          <>
            <p>
              6.25 和 7.5 都是有限小数，<TeX math="AC=10" /> 更是整数。为什么这么巧？
            </p>
            <p>
              因为出题人挑了 <b>6-8-10</b> 这组数——它是{" "}
              <TeX math="3\text{-}4\text{-}5" /> 的两倍，是一组<b>勾股数</b>。
              对角线一整齐，后面全都整齐。
            </p>
            <p>
              把 <TeX math="AB" /> 改成 7 试试：<TeX math="AC=\sqrt{49+36}=\sqrt{85}" />，
              <TeX math="AE" /> 变成 <TeX math="\frac{85}{14}" />，答案立刻难看起来。
            </p>
            <p>
              <b>这个观察有实战价值</b>：如果你算出的中间结果特别难看，
              先别急着往下算，回头检查一遍——出题人通常不会为难你的计算器。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "把 A 折到别的地方",
        body: (
          <p>
            同样的长方形，如果把 A 折到 <TeX math="BC" /> 边的<b>中点</b> M 上，
            折痕又该怎么求？入口完全一样：折痕是 <TeX math="AM" /> 的垂直平分线，
            且折痕上的点到 A 与到 M 等距。
            先设折痕交 <TeX math="AB" /> 于 P，令 <TeX math="AP=PM=x" />，
            在 <TeX math="\mathrm{Rt}\triangle PBM" /> 里列勾股定理——
            <TeX math="PB=8-x" />，<TeX math="BM=3" />，于是{" "}
            <TeX math="(8-x)^2+9=x^2" />，解得 <TeX math="x=\frac{73}{16}" />。
            <b>换了落点，套路一字不改。</b>
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "jun-taxi-piecewise": {
    statement: (
      <>
        <p>
          某市出租车收费规定：行驶里程<b>不超过 3 公里</b>，一律收起步价 <b>10 元</b>；
          <b>超过 3 公里的部分</b>，每公里加收 <b>2 元</b>。
          （本题把里程视为可以取小数的连续量。）
        </p>
        <p>
          <b>(a)</b> 写出车费 <TeX math="y" />（元）关于行驶里程{" "}
          <TeX math="x" />（公里）的函数关系式。
        </p>
        <p>
          <b>(b)</b> 小明付了 26 元，他坐了多远？
        </p>
        <p>
          <b>(c)</b> 画出这个函数的图像。它和一次函数的图像有什么不同？
        </p>
      </>
    ),
    hint: (
      <p>
        <b>3 公里</b>是个分界线：之前和之后，收费的规则不一样。
        所以一个式子写不完，要<b>分成两段</b>写。
        写第二段时特别小心：加钱的只有「<b>超过 3 公里的那部分</b>」，
        不是全程。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 分两段。<TeX math="0\le x\le 3" /> 时，不管坐多远都是 10 元——
          这是一条<b>水平</b>的线。
        </p>
        <p>
          ② <TeX math="x>3" /> 时：10 元起步，加上「超出部分」<TeX math="(x-3)" />{" "}
          公里 × 2 元。写出来再化简。
        </p>
        <p>
          ③ (b) 先判断 26 元落在哪一段（26 &gt; 10，所以是第二段），再解方程。
        </p>
        <p>④ (c) 画图：一段平的接一段斜的，在 <TeX math="x=3" /> 处转折。</p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a) 分段写出函数。</b>
        </p>
        <p>
          <b>第一段</b>（<TeX math="0\le x\le3" />）：只收起步价，
        </p>
        <TeX block math="y=10." />
        <p>
          <b>第二段</b>（<TeX math="x>3" />）：起步价 10 元，
          再加上超出的 <TeX math="(x-3)" /> 公里、每公里 2 元：
        </p>
        <TeX block math="y=10+2(x-3)=10+2x-6=2x+4." />
        <p>合起来：</p>
        <TeX block math="y=\begin{cases}10, & 0\le x\le 3,\\[4pt] 2x+4, & x>3.\end{cases}" />
        <p className="text-zinc-500">
          <b>写完立刻检验</b>：把 <TeX math="x=3" /> 代进第二段，
          <TeX math="2\times3+4=10" />，和第一段接得上，没有断开。
          这一步 5 秒钟，能挡住绝大多数错误。
        </p>

        <p className="mt-4">
          <b>(b) 26 元能坐多远。</b>
        </p>
        <p>
          先判断落在哪一段：<TeX math="26>10" />，所以一定超过 3 公里，用第二段。
        </p>
        <TeX block math="2x+4=26\ \Longrightarrow\ 2x=22\ \Longrightarrow\ x=11." />
        <p>
          <b>小明坐了 11 公里。</b>
        </p>
        <p>
          验算：前 3 公里 10 元，后 8 公里 <TeX math="8\times2=16" /> 元，
          共 26 元。对。
        </p>

        <p className="mt-4">
          <b>(c) 图像。</b>
        </p>
        <TaxiPlot />
        <p>和一次函数的图像相比，有三点不同：</p>
        <p>
          ① 它<b>不是一条直线</b>，是<b>两段</b>拼起来的折线；
        </p>
        <p>
          ② 在 <TeX math="x=3" /> 处有一个<b>折点</b>（图中黄点），
          从这里开始斜率由 0 变成 2；
        </p>
        <p>
          ③ 但它是<b>连着的</b>，没有断开——因为两段在 <TeX math="x=3" /> 处都等于 10。
        </p>
        <p>
          这样的函数叫<b>分段函数</b>。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "(a) 正确分成两段，并写清各自的取值范围（定义域）" },
      { pts: 2, text: "(a) 第二段写成 10 + 2(x−3) 并化简为 2x+4（没有写成 10+2x）" },
      { pts: 2, text: "(b) 先判断 26 元属于第二段，再解方程得 x = 11，并代回验算" },
      { pts: 2, text: "(c) 画出「水平段 + 上升段」，标出 x = 3 的折点，并说明两段在此处衔接不断开" },
    ],
    extensions: [
      {
        kind: "陷阱",
        title: "把第二段写成 y = 10 + 2x——最常见的错",
        body: (
          <>
            <p>
              这个错误的根源是漏读了「<b>超过 3 公里的部分</b>」几个字，
              把全程都拿去加价了。
            </p>
            <p>
              <b>怎么当场发现？</b>代入分界点 <TeX math="x=3" />：
              <TeX math="10+2\times3=16" />，可是坐 3 公里明明只要 10 元。
              对不上，立刻知道错了。
            </p>
            <p>
              <b>请把这条变成习惯：写完任何函数关系式，先代一个已知的点验算。</b>
              分段函数就代分界点，一次函数就代题目给的那组数据。
              这是性价比最高的自查动作。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "再切一刀，变成三段",
        body: (
          <>
            <p>
              很多城市还有「远途加价」：超过 10 公里的部分，每公里再多收 1 元
              （即每公里 3 元）。现在的函数是：
            </p>
            <TeX block math="y=\begin{cases}10, & 0\le x\le 3,\\[3pt] 2x+4, & 3<x\le 10,\\[3pt] 24+3(x-10)=3x-6, & x>10.\end{cases}" />
            <p>
              （第三段的起点：<TeX math="x=10" /> 时前两段给{" "}
              <TeX math="2\times10+4=24" /> 元。）
            </p>
            <p>
              <b>自己做：</b>现在付 45 元能坐多远？
              （先判断落在第几段：<TeX math="x=10" /> 处是 24 元，45 &gt; 24，
              所以用第三段，<TeX math="3x-6=45\Rightarrow x=17" /> 公里。）
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "生活里到处都是折线",
        body: (
          <>
            <p>下面这些的图像全是折线，全是分段函数：</p>
            <p>
              <b>阶梯电价</b>（用得越多单价越高）、
              <b>个人所得税</b>（超额累进，一段一段提税率）、
              <b>快递费</b>（首重 + 续重）、
              <b>手机套餐</b>（套餐内包月，超出后按量计费）、
              <b>停车费</b>（首小时 + 后续每小时）。
            </p>
            <p>
              它们的共同结构是：<b>一个固定的起步价 + 一个随用量线性增长的部分</b>，
              而且可能分好几档。
            </p>
            <p>
              下次看到账单，试着自己把它的函数写出来——
              你会发现很多「感觉贵了」的地方，其实是踩过了某个折点。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "为什么不干脆定成一条直线",
        body: (
          <p>
            如果直接定「每公里 3 元」，坐 1 公里只要 3 元——
            可司机接一单要空驶过来、要等客、要占用一次接单机会，
            这些成本<b>和距离无关</b>，短途单就亏了。
            起步价覆盖的正是这部分<b>固定成本</b>，后段的每公里价覆盖<b>变动成本</b>（油钱、损耗）。
            <b>数学式子的形状，反映的是背后真实的成本结构。</b>
            这也是为什么绝大多数定价都不是一条过原点的直线——
            现实里几乎总有一笔「不管你用多少都要付」的钱。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "jun-angle-sum": {
    statement: (
      <>
        <p>
          <b>(a)</b> 用<b>两种不同的方法</b>说明：三角形三个内角的和是{" "}
          <TeX math="180^\circ" />。
        </p>
        <p>
          <b>(b)</b> 由此推出四边形的内角和；再推出 <TeX math="n" /> 边形的内角和。
        </p>
        <p>
          <b>(c)</b> 求 <TeX math="n" /> 边形的<b>外角</b>和（每个顶点取一个外角）。
        </p>
      </>
    ),
    hint: (
      <p>
        方法一：过一个顶点作对边的<b>平行线</b>，然后找<b>内错角</b>。
        方法二：想象你沿着三角形的边走一圈回到起点——你一共转了多少度？
        (b) 的诀窍是：把多边形<b>切成三角形</b>。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① <b>平行线法</b>：过 A 作 <TeX math="BC" /> 的平行线，
          由「两直线平行，内错角相等」，把 <TeX math="\angle B" /> 和{" "}
          <TeX math="\angle C" /> 搬到 A 点旁边，三个角拼成一条直线。
        </p>
        <p>
          ② <b>绕行法</b>：沿三角形走一圈回到原地并朝着原来的方向，
          总转角是 <TeX math="360^\circ" />；每次在顶点转的是<b>外角</b>。
          由「内角 + 外角 = <TeX math="180^\circ" />」反推内角和。
        </p>
        <p>
          ③ (b) 从一个顶点向其余顶点连对角线，把 <TeX math="n" /> 边形切成几个三角形？
        </p>
        <p>④ (c) 用 (b) 的结果，n 个「内角 + 外角」减去内角和。</p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a) 方法一：平行线。</b>
        </p>
        <AngleSumFigure />
        <p>
          过顶点 <TeX math="A" /> 作直线 <TeX math="l\parallel BC" />。
          <TeX math="l" /> 在 A 点处被 <TeX math="AB" />、<TeX math="AC" />{" "}
          分成三个角，记为 <TeX math="\angle1,\angle2,\angle3" />，它们拼成一条直线：
        </p>
        <TeX block math="\angle1+\angle2+\angle3=180^\circ." />
        <p>
          由 <TeX math="l\parallel BC" />，直线 <TeX math="AB" /> 截它们，
          <b>内错角相等</b>，故 <TeX math="\angle1=\angle B" />；
          同理直线 <TeX math="AC" /> 给出 <TeX math="\angle3=\angle C" />。
          而 <TeX math="\angle2=\angle A" /> 本身。所以
        </p>
        <TeX block math="\angle A+\angle B+\angle C=\angle2+\angle1+\angle3=180^\circ.\qquad\blacksquare" />

        <p className="mt-5">
          <b>(a) 方法二：绕着走一圈。</b>
        </p>
        <p>
          想象你站在边 <TeX math="AB" /> 上，朝 B 走。到了 B，你要拐一个弯才能沿{" "}
          <TeX math="BC" /> 继续走——<b>拐的这个角正是 B 处的外角</b>。
          到 C 再拐一次，回到 A 再拐一次，然后你朝着<b>最初的方向</b>站着。
        </p>
        <p>
          绕着一个封闭图形走一圈，方向总共转了整整一圈：
        </p>
        <TeX block math="\text{三个外角之和}=360^\circ." />
        <p>
          而每个顶点处「内角 + 外角 = <TeX math="180^\circ" />」，三个顶点合计{" "}
          <TeX math="540^\circ" />，所以
        </p>
        <TeX block math="\text{内角和}=540^\circ-360^\circ=180^\circ.\qquad\blacksquare" />
        <p className="text-zinc-500">
          这两个证法思路完全不同：第一个靠<b>平行公理</b>，
          第二个靠<b>转一圈回到原方向</b>。记住第二个，(c) 就是白送的。
        </p>

        <p className="mt-5">
          <b>(b) 多边形内角和。</b>
        </p>
        <p>
          <b>四边形：</b>连一条对角线，切成 2 个三角形，
          而这两个三角形的所有内角<b>恰好拼成</b>四边形的四个内角，不多不少。所以
        </p>
        <TeX block math="\text{四边形内角和}=2\times180^\circ=360^\circ." />
        <p>
          <b>n 边形：</b>从一个顶点出发，向其余 <TeX math="n-3" /> 个不相邻的顶点连对角线，
          把它切成 <TeX math="n-2" /> 个三角形。故
        </p>
        <TeX block math="\text{$n$ 边形内角和}=(n-2)\times180^\circ." />
        <p className="text-zinc-500">
          （检验：<TeX math="n=3" /> 给 <TeX math="180^\circ" />，
          <TeX math="n=4" /> 给 <TeX math="360^\circ" />，
          <TeX math="n=5" /> 给 <TeX math="540^\circ" />。）
        </p>

        <p className="mt-4">
          <b>(c) 外角和。</b>每个顶点「内角 + 外角 = <TeX math="180^\circ" />」，
          n 个顶点合计 <TeX math="n\times180^\circ" />。减掉内角和：
        </p>
        <TeX block math="\text{外角和}=n\cdot180^\circ-(n-2)\cdot180^\circ=2\times180^\circ=\boxed{360^\circ}." />
        <p>
          <b><TeX math="n" /> 消失了！</b>不管是三角形、四边形还是一百边形，
          外角和永远是 <TeX math="360^\circ" />。
        </p>
        <p>
          用方法二的语言，这句话是显然的：<b>沿着任何一个封闭图形走一圈，
          你都正好转了一整圈。</b>
        </p>
      </>
    ),
    rubric: [
      { pts: 3, text: "(a) 平行线法完整：作出平行线，并明确引用「两直线平行，内错角相等」" },
      { pts: 2, text: "(a) 给出第二种本质不同的方法（绕行转角 / 剪拼 / 其他），不是同一方法换个说法" },
      { pts: 2, text: "(b) 用对角线分割得出 (n−2)×180°，并说清为什么恰好是 n−2 个三角形、且角不重不漏" },
      { pts: 2, text: "(c) 正确算出外角和 = 360°" },
      { pts: 1, text: "指出外角和与 n 无关，并给出直观解释（走一圈正好转一整圈）" },
    ],
    extensions: [
      {
        kind: "推广",
        title: "在球面上，内角和大于 180°",
        body: (
          <>
            <p>
              在地球仪上画一个「三角形」：北极点，加上赤道上相隔 <TeX math="90^\circ" />{" "}
              的两个点，三条边都走最短路径。
            </p>
            <p>
              这个三角形的三个角<b>全是直角</b>，内角和是
            </p>
            <TeX block math="90^\circ+90^\circ+90^\circ=270^\circ>180^\circ." />
            <p>
              一点没算错——<b>球面上「内角和 180°」根本不成立</b>。
            </p>
            <p>
              而且多出来的部分不是随便多的：它<b>正比于三角形的面积</b>。
              这条规律叫 <b>Gauss–Bonnet 定理</b>，是微分几何的核心结论。
            </p>
            <p>
              所以「三角形内角和 <TeX math="=180^\circ" />」其实是在说一件事：
              <b>我们画图的这张纸是平的。</b>
              它不是三角形的性质，是<b>空间</b>的性质。
              平行公理一旦换掉，几何就变成另一副样子——这就是非欧几何。
              本站的<b>高斯曲率</b>页专门讲这个，做完这道题正好去看。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "五角星的五个尖角加起来是多少",
        body: (
          <>
            <p>
              画一个标准的五角星（不一定正的），五个尖角之和是多少度？
            </p>
            <p>
              <b>答案是 <TeX math="180^\circ" /></b>——和一个三角形一样，
              而且不管五角星画得多歪都成立。
            </p>
            <p>
              <b>提示一种证法：</b>五角星的每个尖是一个三角形的顶角，
              它等于「远处那条边所对的两个角的外角关系」……
              更快的办法是用<b>外角</b>：沿五角星的边走一圈，
              你会绕行<b>两圈</b>（转 <TeX math="720^\circ" />），
              于是 <TeX math="5\times180^\circ-720^\circ=180^\circ" />。
            </p>
            <p>
              「绕了两圈」这个数叫<b>绕数</b>，是拓扑学里的重要概念。
              你在一颗五角星上已经碰到它了。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "凹进去的多边形还成立吗",
        body: (
          <p>
            <b>内角和公式仍然成立</b>（对角线分割法对凹多边形也能做，只是要小心选顶点）。
            <b>外角和 <TeX math="360^\circ" /> 也仍然成立</b>，
            但前提是：凹进去的那个顶点处，外角要记成<b>负的</b>——
            因为你走到那里是往<b>反方向</b>拐的。
            把「转角」理解成带正负号的量之后，「走一圈转 <TeX math="360^\circ" />」
            就毫无例外了。
            <b>很多公式的「例外情况」，其实是因为我们没给量配上正负号。</b>
          </p>
        ),
      },
      {
        kind: "变式",
        title: "正多边形的每个角是多少",
        body: (
          <>
            <p>
              正 n 边形每个内角相等，所以每个是{" "}
              <TeX math="\dfrac{(n-2)\times180^\circ}{n}" />；
              用外角算更快：每个外角是 <TeX math="\dfrac{360^\circ}{n}" />，
              内角 <TeX math="=180^\circ-\dfrac{360^\circ}n" />。
            </p>
            <p>
              <b>用它回答一个真实问题：</b>为什么地砖能用正三角形、正方形、正六边形铺满，
              却<b>不能</b>用正五边形？
            </p>
            <p>
              因为铺满时，若干个角要在一点处凑成 <TeX math="360^\circ" />。
              正三角形每个 <TeX math="60^\circ" />（6 个），
              正方形 <TeX math="90^\circ" />（4 个），
              正六边形 <TeX math="120^\circ" />（3 个）——都能整除。
              正五边形是 <TeX math="108^\circ" />，而 <TeX math="360\div108" />{" "}
              不是整数，怎么拼都会留缝。<b>蜂巢用六边形，是被数学逼的。</b>
            </p>
          </>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "jun-two-children": {
    statement: (
      <>
        <p>
          某个家庭有<b>两个</b>孩子。假设每个孩子是男是女的机会各占一半，且互不影响。
        </p>
        <p>
          <b>(a)</b> 已知<b>其中至少有一个是女孩</b>。两个都是女孩的概率是多少？
        </p>
        <p>
          <b>(b)</b> 如果条件换成「<b>老大是女孩</b>」，答案会变吗？
        </p>
      </>
    ),
    hint: (
      <p>
        先<b>按出生顺序</b>把所有可能的情况列出来——注意「一男一女」要分成
        「哥哥+妹妹」和「姐姐+弟弟」<b>两种</b>，它们是不同的情况。
        列完之后，题目给的条件排除掉了哪几种？
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 按<b>出生顺序</b>写出全部 4 种等可能情况：
          （老大，老二）= (男,男)、(男,女)、(女,男)、(女,女)。
        </p>
        <p>② (a)「至少有一个女孩」排除掉哪一种？剩几种？其中「两个都是女孩」占几种？</p>
        <p>③ (b)「老大是女孩」排除掉哪几种？剩几种？</p>
        <p>④ 比较两个答案，想清楚为什么不一样。</p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>第一步：列出全部等可能情况。</b>按（老大，老二）的顺序：
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse mx-auto">
            <tbody>
              <tr className="text-zinc-500">
                <td className="px-3 py-1.5 border border-zinc-200 dark:border-zinc-800">
                  (男, 男)
                </td>
                <td className="px-3 py-1.5 border border-zinc-200 dark:border-zinc-800">
                  (男, 女)
                </td>
                <td className="px-3 py-1.5 border border-zinc-200 dark:border-zinc-800">
                  (女, 男)
                </td>
                <td className="px-3 py-1.5 border border-zinc-200 dark:border-zinc-800">
                  (女, 女)
                </td>
              </tr>
              <tr className="text-center text-xs text-zinc-500">
                <td className="px-3 py-1">1/4</td>
                <td className="px-3 py-1">1/4</td>
                <td className="px-3 py-1">1/4</td>
                <td className="px-3 py-1">1/4</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <b>关键：(男,女) 和 (女,男) 必须算成两种。</b>
          它们分别是「哥哥和妹妹」与「姐姐和弟弟」，是真正不同的两个家庭。
        </p>

        <p className="mt-4">
          <b>(a)「至少有一个女孩」。</b>
        </p>
        <p>
          这句话排除的只有 <b>(男,男)</b> 一种。剩下三种，机会依然相等：
        </p>
        <TeX block math="(\text{男},\text{女}),\quad(\text{女},\text{男}),\quad(\text{女},\text{女})." />
        <p>
          其中「两个都是女孩」只有 <b>1</b> 种。所以
        </p>
        <TeX block math="P=\frac{1}{3}." />

        <p className="mt-4">
          <b>(b)「老大是女孩」。</b>
        </p>
        <p>
          这句话排除的是老大为男的两种：(男,男) 和 (男,女)。剩下
        </p>
        <TeX block math="(\text{女},\text{男}),\quad(\text{女},\text{女})." />
        <p>
          其中「两个都是女孩」有 <b>1</b> 种。所以
        </p>
        <TeX block math="P=\frac{1}{2}." />

        <p className="mt-4">
          <b>答案确实变了：<TeX math="\frac13" /> 变成了 <TeX math="\frac12" />。</b>
        </p>
        <p>
          为什么？两句话给的信息<b>不一样多</b>：
        </p>
        <p>
          「老大是女孩」<b>指名道姓</b>说清了是哪一个孩子，一下砍掉两种情况；
        </p>
        <p>
          「至少有一个女孩」<b>没说是哪一个</b>，只砍掉了一种情况，
          留下的三种里有两种是「一男一女」——正是这两种把概率从{" "}
          <TeX math="\frac12" /> 拉低到了 <TeX math="\frac13" />。
        </p>
      </>
    ),
    rubric: [
      { pts: 3, text: "按出生顺序列出 4 种等可能情况，明确把「一男一女」拆成 (男,女) 与 (女,男) 两种" },
      { pts: 2, text: "(a) 排除 (男,男) 后在剩下 3 种里数，得 1/3" },
      { pts: 2, text: "(b) 排除老大为男的两种，得 1/2" },
      { pts: 1, text: "明确指出两问答案不同，并解释原因（两句话给的信息不一样）" },
    ],
    extensions: [
      {
        kind: "陷阱",
        title: "答 1/2 是最常见的错——错在哪",
        body: (
          <>
            <p>
              很多人这样想：「已经有一个女孩了，那<b>另一个</b>孩子是男是女各一半，
              所以是 <TeX math="\frac12" />。」
            </p>
            <p>
              听起来天衣无缝，但「<b>另一个</b>」这个词偷偷做了一件事：
              它<b>假装我们知道是哪一个孩子是女孩</b>。
            </p>
            <p>
              可题目只说「至少有一个」，<b>没有指定是谁</b>。
              在 (男,女) 和 (女,男) 这两种情况里，「那个女孩」分别是老二和老大——
              它们是两个不同的家庭，都得算进来。
            </p>
            <p>
              <b>教训：概率题里，「哪一个」是不是被指定，会彻底改变答案。</b>
              读题时要格外注意「至少有一个」「其中之一」这类<b>不指名</b>的说法。
            </p>
          </>
        ),
      },
      {
        kind: "陷阱",
        title: "列情况时最要命的一步：它们真的等可能吗",
        body: (
          <>
            <p>
              有人会说：两个孩子无非「两男 / 一男一女 / 两女」三种，
              所以每种 <TeX math="\frac13" />，排除两男后就是 <TeX math="\frac12" />。
            </p>
            <p>
              <b>这三种不是等可能的。</b>「一男一女」占 <TeX math="\frac12" />，
              另外两种各占 <TeX math="\frac14" />——因为一男一女有两种出生顺序。
            </p>
            <p>
              <b>这是概率里最容易翻车的地方</b>：
              列出的情况必须<b>真的机会均等</b>，才能用「数个数」的方法算概率。
            </p>
            <p>
              这和本站小学线的<b>两个骰子</b>那道题是同一个坑：
              和有 11 种，但机会不均等；真正均等的是 36 种点数组合。
              <b>每次列完情况，都要停下来问一句：这些真的一样可能吗？</b>
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "三个孩子呢",
        body: (
          <>
            <p>
              某家有三个孩子，已知<b>至少有一个女孩</b>，求三个都是女孩的概率。
            </p>
            <p>
              按顺序一共 <TeX math="2^{3}=8" /> 种等可能情况。
              「至少有一个女孩」只排除掉「男男男」一种，剩 <b>7</b> 种；
              「三个都是女孩」占 <b>1</b> 种。所以答案是{" "}
              <TeX math="\dfrac17" />。
            </p>
            <p>
              <b>再问一个：</b>已知<b>老大是女孩</b>，三个都是女孩的概率是多少？
              （答案 <TeX math="\frac14" />：老大定死后，剩两个孩子各自一半。）
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "加一句「星期二出生」，答案居然又变了",
        body: (
          <>
            <p>
              有个著名的加强版：「某家有两个孩子，
              已知其中至少有一个是<b>星期二出生的女孩</b>。
              两个都是女孩的概率是多少？」
            </p>
            <p>
              直觉会说：星期几跟性别有什么关系？答案还该是 <TeX math="\frac13" />。
            </p>
            <p>
              <b>但正确答案是 <TeX math="\frac{13}{27}\approx0.48" /></b>——
              既不是 <TeX math="\frac13" />，也不是 <TeX math="\frac12" />。
            </p>
            <p>
              道理还是那句：多给的这条信息，改变了「哪些情况被排除」。
              「星期二出生的女孩」比「女孩」<b>更具体</b>，
              于是它在效果上更接近「指名道姓」，答案就向 <TeX math="\frac12" /> 靠拢。
            </p>
            <p>
              <b>如果你想真正搞懂：</b>把每个孩子记成（性别，星期几）共 14 种，
              两个孩子 <TeX math="14\times14=196" /> 种等可能，
              然后老老实实数一数。这是一次很值的练习。
            </p>
            <p>
              这类问题正式的工具叫<b>条件概率</b>：
              <TeX math="P(A\mid B)=\dfrac{P(A\cap B)}{P(B)}" />。
              本题 (a) 就是 <TeX math="\dfrac{1/4}{3/4}=\dfrac13" />。
              本站的<b>贝叶斯</b>页专门讲这套语言。
            </p>
          </>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "jun-divisibility-rules": {
    statement: (
      <>
        <p>
          <b>(a)</b> 对任意一个三位数，证明：
          它能被 <b>3</b> 整除 <TeX math="\iff" /> 它的各位数字之和能被 3 整除。
        </p>
        <p>
          <b>(b)</b> 同样的方法对 <b>9</b> 成立吗？
        </p>
        <p>
          <b>(c)</b> 对 <b>11</b> 有没有类似的规则？试着自己找出来。
        </p>
      </>
    ),
    hint: (
      <p>
        把三位数拆成 <TeX math="100a+10b+c" />。
        接下来的关键动作是：把 100 拆成 <TeX math="99+1" />、把 10 拆成{" "}
        <TeX math="9+1" />——为什么这样拆？因为 99 和 9 都是 3 的倍数，
        它们可以被<b>整个扔掉</b>。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 设三位数为 <TeX math="\overline{abc}" />，其值是 <TeX math="100a+10b+c" />。
        </p>
        <p>
          ② 拆开：<TeX math="100a=99a+a" />，<TeX math="10b=9b+b" />。重新分组成
        </p>
        <TeX block math="(99a+9b)\ +\ (a+b+c)." />
        <p>③ 前一括号必是 3 的倍数，于是整个数能否被 3 整除，只取决于后一括号。</p>
        <p>
          ④ (c) 对 11，改成拆 <TeX math="100=99+1" />、<TeX math="10=11-1" />，
          看看会剩下什么。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a)</b> 设三位数为 <TeX math="\overline{abc}" />（<TeX math="a\ne0" />），
          它的值是
        </p>
        <TeX block math="N=100a+10b+c." />
        <p>把 100 和 10 各拆一下，再重新分组：</p>
        <TeX block math="N=(99a+a)+(9b+b)+c=\underbrace{(99a+9b)}_{=3(33a+3b)}+(a+b+c)." />
        <p>
          第一部分 <TeX math="3(33a+3b)" /> <b>永远</b>是 3 的倍数。所以
        </p>
        <TeX block math="3\mid N\iff 3\mid (a+b+c)." />
        <p>
          （两个方向都成立：若 <TeX math="3\mid(a+b+c)" />，两个 3 的倍数相加仍是 3 的倍数；
          反之若 <TeX math="3\mid N" />，则 <TeX math="a+b+c=N-3(33a+3b)" /> 也是两个 3
          的倍数之差。）<TeX math="\blacksquare" />
        </p>
        <p className="text-zinc-500">
          检验：<TeX math="537" />，数字和 <TeX math="5+3+7=15" />，是 3 的倍数；
          确实 <TeX math="537=3\times179" />。
        </p>

        <p className="mt-4">
          <b>(b) 对 9 也成立</b>，而且是<b>同一个式子</b>：
        </p>
        <TeX block math="99a+9b=9(11a+b)" />
        <p>
          也是 9 的倍数。所以 <TeX math="9\mid N\iff 9\mid(a+b+c)" />。
        </p>
        <p className="text-zinc-500">
          检验：<TeX math="537" /> 的数字和是 15，不是 9 的倍数，
          所以 537 不能被 9 整除（确实 <TeX math="537\div9" /> 除不尽）。
        </p>

        <p className="mt-4">
          <b>(c) 11 的规则：交错和。</b>
        </p>
        <p>
          这次要换个拆法。我们希望拆出 11 的倍数，注意到{" "}
          <TeX math="99=11\times9" />，而 <TeX math="10=11-1" />：
        </p>
        <TeX block math="N=(99a+a)+(11b-b)+c=\underbrace{(99a+11b)}_{=11(9a+b)}+(a-b+c)." />
        <p>所以</p>
        <TeX block math="11\mid N\iff 11\mid (a-b+c)." />
        <p>
          也就是<b>「个位 − 十位 + 百位」</b>，一正一负交替，
          叫做<b>交错和</b>。
        </p>
        <p>
          检验：<TeX math="253" />，交错和 <TeX math="2-5+3=0" />，
          0 是 11 的倍数，所以 253 能被 11 整除。确实{" "}
          <TeX math="253=11\times23" />。
        </p>
        <p>
          再验一个：<TeX math="946" />，<TeX math="9-4+6=11" />，
          是 11 的倍数，而 <TeX math="946=11\times86" />。对。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "(a) 用位值把三位数写成 100a + 10b + c" },
      { pts: 3, text: "(a) 拆成 (99a+9b) + (a+b+c)，指出前一部分必是 3 的倍数，并把「⟺」两个方向都交代清楚" },
      { pts: 1, text: "(b) 说明 99a+9b = 9(11a+b) 也是 9 的倍数，故对 9 同样成立" },
      { pts: 2, text: "(c) 用 10 = 11 − 1 拆出 (99a+11b) + (a−b+c)，得到 11 的交错和规则" },
      { pts: 1, text: "对每条规则都用具体数字检验过" },
    ],
    extensions: [
      {
        kind: "关键直觉",
        title: "三条规则背后是同一件事",
        body: (
          <>
            <p>之所以能这样拆，全靠 10 和这几个数的关系：</p>
            <TeX block math="10=3\times3+1,\qquad 10=9+1,\qquad 10=11-1." />
            <p>
              也就是说，10 除以 3 余 <b>1</b>、除以 9 余 <b>1</b>、除以 11 余{" "}
              <b>−1</b>。
            </p>
            <p>
              余 1 意味着 <TeX math="10,100,1000,\dots" /> 除以 3（或 9）<b>都余 1</b>，
              所以每一位的<b>权重都是 1</b>——直接把数字加起来就行。
            </p>
            <p>
              余 −1 意味着 <TeX math="10" /> 余 −1、<TeX math="100" /> 余 +1、
              <TeX math="1000" /> 余 −1……<b>权重正负交替</b>——所以是交错和。
            </p>
            <p>
              把这套写成同余的记号就是{" "}
              <TeX math="10\equiv1\pmod 3" />、<TeX math="10\equiv-1\pmod{11}" />，
              规则会自动掉出来，一行都不用算。本站的<b>同余</b>页讲的就是这套语言。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "为什么 7 没有这么漂亮的规则",
        body: (
          <>
            <p>照上面的思路，我们需要知道 10 的各次幂除以 7 的余数：</p>
            <TeX block math="1,\ 3,\ 2,\ 6,\ 4,\ 5,\ 1,\ 3,\ 2,\dots" />
            <p>
              （<TeX math="10\equiv3" />，<TeX math="100\equiv2" />，
              <TeX math="1000\equiv6" />……每 <b>6</b> 位循环一次。）
            </p>
            <p>
              所以「被 7 整除」的规则是：把各位数字分别乘上{" "}
              <TeX math="1,3,2,6,4,5" /> 再循环，然后求和看是不是 7 的倍数。
              <b>能用，但没人记得住。</b>
            </p>
            <p>
              <b>3、9、11 之所以特殊，是因为它们紧挨着 10</b>
              （<TeX math="9=10-1" />，<TeX math="11=10+1" />，
              而 3 是 9 的因数）。挨得近，权重才简单。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "4 和 8 的规则为什么只看末几位",
        body: (
          <>
            <p>
              被 <b>4</b> 整除只看<b>末两位</b>，被 <b>8</b> 整除只看<b>末三位</b>。为什么？
            </p>
            <p>
              因为 <TeX math="100=4\times25" /> 是 4 的倍数，
              所以百位以上的所有位（<TeX math="100,1000,10000,\dots" />）
              <b>全是 4 的倍数，可以整个扔掉</b>，只剩末两位。
            </p>
            <p>
              同理 <TeX math="1000=8\times125" />，千位以上全能扔，只剩末三位。
            </p>
            <p>
              <b>自己推一推：</b>被 <b>5</b> 和 <b>2</b> 整除为什么只看末一位？
              被 <b>16</b> 整除要看末几位？（提示：<TeX math="10^4=10000" />{" "}
              是 16 的倍数吗？）
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "换个进制，规则就变了",
        body: (
          <p>
            这些规则<b>不是数本身的性质，是十进制记数法的性质</b>。
            如果我们用十二进制（一打一打地数），
            那么 <TeX math="12-1=11" /> 和 <TeX math="12+1=13" /> 会变成新的
            「数字和 / 交错和」主角，
            而 3 的规则会变成「只看末一位」（因为 12 是 3 的倍数）。
            <b>同一个整数，换套记数法，判整除的方法完全不同。</b>
            这提醒我们：很多看似「数学事实」的东西，其实是我们<b>写法</b>的产物。
            计算机用二进制，判偶数只需看最后一个比特——那就是同一个道理。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "jun-fence-max-area": {
    statement: (
      <>
        <p>
          用 <b>24 米</b>长的篱笆，靠着一面足够长的墙，围出一块<b>长方形</b>菜地
          （靠墙的那一边不需要篱笆）。
        </p>
        <p>
          <b>(a)</b> 设垂直于墙的那条边长 <TeX math="x" /> 米，
          写出菜地面积 <TeX math="S" /> 关于 <TeX math="x" /> 的函数（并写出 x 的取值范围）。
        </p>
        <p>
          <b>(b)</b> <TeX math="x" /> 取多少时面积最大？最大是多少？
        </p>
        <p>
          <b>(c)</b> 如果<b>不靠墙</b>（四边都要围），答案又是什么？
        </p>
      </>
    ),
    hint: (
      <p>
        靠墙时，篱笆围的是<b>三条边</b>：两条垂直于墙的（各长 x），
        和一条平行于墙的。那条平行的边有多长？
        （小心：是 <TeX math="24-2x" />，不是 <TeX math="24-x" />。）
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 两条垂直边用掉 <TeX math="2x" /> 米，平行墙的边就是{" "}
          <TeX math="24-2x" /> 米。
        </p>
        <p>
          ② 面积 = 长 × 宽 = <TeX math="x(24-2x)" />，展开成二次函数。
        </p>
        <p>
          ③ 取值范围：两条边都得是正的，所以 <TeX math="x>0" /> 且{" "}
          <TeX math="24-2x>0" />。
        </p>
        <p>
          ④ <b>配方</b>：把 <TeX math="-2x^2+24x" /> 写成{" "}
          <TeX math="-2(x-h)^2+k" /> 的形式，顶点就是答案。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a) 列函数。</b>
        </p>
        <p>
          垂直于墙的两条边各长 <TeX math="x" />，共用 <TeX math="2x" /> 米篱笆；
          剩下的全部用在平行墙的那条边上，长
        </p>
        <TeX block math="24-2x." />
        <p>于是</p>
        <TeX block math="S=x(24-2x)=-2x^{2}+24x." />
        <p>
          取值范围：需 <TeX math="x>0" /> 且 <TeX math="24-2x>0" />，即
        </p>
        <TeX block math="0<x<12." />

        <p className="mt-4">
          <b>(b) 配方求最大值。</b>
        </p>
        <TeX block math="\begin{aligned}S&=-2x^{2}+24x\\&=-2\left(x^{2}-12x\right)\\&=-2\left(x^{2}-12x+36-36\right)\\&=-2(x-6)^{2}+72.\end{aligned}" />
        <p>
          因为 <TeX math="(x-6)^{2}\ge0" />，前面又带个负号，所以{" "}
          <TeX math="-2(x-6)^2\le0" />，于是
        </p>
        <TeX block math="S\le 72," />
        <p>
          等号当且仅当 <TeX math="x=6" /> 时成立（且 <TeX math="6" /> 在范围{" "}
          <TeX math="(0,12)" /> 内）。
        </p>
        <p>
          此时平行墙的边长 <TeX math="24-2\times6=12" />，菜地是{" "}
          <b>6 米 × 12 米</b>，最大面积
        </p>
        <TeX block math="S_{\max}=\boxed{72}\ \text{平方米}." />
        <p className="text-zinc-500">
          注意最优形状是「<b>平行墙的边正好是垂直边的 2 倍</b>」，<b>不是正方形</b>。
        </p>

        <p className="mt-4">
          <b>(c) 不靠墙。</b>
        </p>
        <p>
          这时四边都要围，周长 24，所以 <TeX math="\text{长}+\text{宽}=12" />。
          设一边为 <TeX math="x" />，另一边 <TeX math="12-x" />：
        </p>
        <TeX block math="S=x(12-x)=-x^{2}+12x=-(x-6)^{2}+36." />
        <p>
          <TeX math="x=6" /> 时最大，<TeX math="S_{\max}=36" /> 平方米，
          此时是 <b>6 × 6 的正方形</b>。
        </p>
        <p>
          <b>对比一下：同样 24 米篱笆，靠墙能围 72 平方米，不靠墙只有 36——整整差一倍。</b>
          借来的那面墙，抵得上一半的篱笆。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "(a) 正确表示平行墙的边为 24 − 2x（不是 24 − x），得 S = x(24−2x)" },
      { pts: 1, text: "(a) 写出取值范围 0 < x < 12" },
      { pts: 3, text: "(b) 完整配方成 −2(x−6)² + 72，并说明为什么 x = 6 时取最大" },
      { pts: 2, text: "(b) 得出最大面积 72，并写出此时的边长 6 × 12" },
      { pts: 2, text: "(c) 正确得出不靠墙时是 6×6 正方形、面积 36" },
    ],
    extensions: [
      {
        kind: "陷阱",
        title: "直接套「正方形面积最大」会亏 8 平方米",
        body: (
          <>
            <p>
              很多人一看到「面积最大」，条件反射答<b>正方形</b>。
              靠墙时围一个正方形要多大？三条边各 8 米，正好用完 24 米篱笆，
              得到 <TeX math="8\times8=64" /> 平方米。
            </p>
            <p>
              <b>可是 64 &lt; 72。</b>正方形是<b>可以</b>围出来的，但它<b>不是最优的</b>。
            </p>
            <p>
              为什么规律变了？因为「周长固定时正方形面积最大」的前提是
              <b>四条边都要花钱</b>。靠墙时有一条边<b>免费</b>，
              于是应该把那条免费的边<b>做长一点</b>——最优是免费边为收费边的 2 倍。
            </p>
            <p>
              <b>教训：结论要连着前提一起记。</b>把前提丢掉、只背结论，
              换个场景就会栽跟头。
            </p>
          </>
        ),
      },
      {
        kind: "多解",
        title: "不用配方：凑成两个数的乘积",
        body: (
          <>
            <p>把 S 稍微变个形，让两个因子的<b>和是常数</b>：</p>
            <TeX block math="S=x(24-2x)=\tfrac12\cdot(2x)\cdot(24-2x)." />
            <p>
              现在 <TeX math="2x" /> 和 <TeX math="24-2x" /> 的<b>和恒等于 24</b>。
              而由小学线那道「周长固定面积最大」的题我们知道：
              <b>两数之和固定时，两数相等则乘积最大</b>。
            </p>
            <p>
              所以 <TeX math="2x=24-2x" />，即 <TeX math="x=6" />，此时
            </p>
            <TeX block math="S=\tfrac12\times12\times12=72." />
            <p>
              这个「凑成和为定值」的技巧在高中叫 <b>基本不等式</b>{" "}
              <TeX math="ab\le\left(\frac{a+b}2\right)^2" />，
              是求最值的主力工具。你现在用的就是它的初中版。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "墙越多，围得越大",
        body: (
          <>
            <p>
              如果靠着一个<b>直角墙角</b>（两面互相垂直的墙），
              24 米篱笆只需围<b>两条边</b>。设为 <TeX math="x" /> 和{" "}
              <TeX math="24-x" />：
            </p>
            <TeX block math="S=x(24-x)=-(x-12)^{2}+144," />
            <p>
              <TeX math="x=12" /> 时最大，<TeX math="S_{\max}=144" /> 平方米，
              是 12×12 的正方形。
            </p>
            <p>把三种情况排在一起看：</p>
            <p className="pl-4">
              四边自围 <b>36</b> → 靠一面墙 <b>72</b> → 靠墙角 <b>144</b>
            </p>
            <p>
              <b>每借到一面墙，面积就翻一倍。</b>这个规律很值得记住——
              它在现实里的名字叫「省钱」。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "不限定长方形的话，还能更大吗",
        body: (
          <>
            <p>
              如果允许围成<b>任意形状</b>（还是靠一面直墙），24 米篱笆最多能围多大？
            </p>
            <p>
              答案是<b>半圆</b>。半圆的弧长 24 米，所以{" "}
              <TeX math="\pi r=24" />，<TeX math="r=\frac{24}{\pi}\approx7.64" />，面积
            </p>
            <TeX block math="S=\frac{\pi r^{2}}{2}=\frac{\pi}{2}\cdot\frac{576}{\pi^{2}}=\frac{288}{\pi}\approx91.7\ \text{平方米}." />
            <p>
              比最优的长方形 72 还多了近 <b>20 平方米</b>。
            </p>
            <p>
              这和小学线那道「20 厘米绳子围最大面积」的结论一脉相承：
              <b>越圆越划算</b>。数学家管这类问题叫<b>等周问题</b>。
            </p>
            <p>
              那为什么现实中的菜地还是方的？因为要犁地、要走人、要和邻居家的地拼在一起——
              <b>数学给出上界，现实决定取舍。</b>
            </p>
          </>
        ),
      },
    ],
  },
};

export default BODIES;
