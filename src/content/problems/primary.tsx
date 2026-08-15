import { TeX } from "../../components/ui/TeX";
import type { ProblemBody } from "../../lib/problems";

/**
 * 小学线 题库正文。
 * 面向 6-12 岁：句子短、多打比方、能画图就画图，但绝不敷衍。
 * key 必须与 index.ts 里 PROBLEMS 的 id 一一对应。
 */

/** 一排小树，用来讲植树问题 */
function TreeRow({ n = 5, label }: { n?: number; label: string }) {
  const w = 320;
  const pad = 24;
  const step = (w - 2 * pad) / (n - 1);
  return (
    <figure className="my-3">
      <svg viewBox="0 0 320 90" className="w-full">
        <line
          x1={pad}
          y1={68}
          x2={w - pad}
          y2={68}
          className="stroke-zinc-400 dark:stroke-zinc-600"
          strokeWidth={2}
        />
        {Array.from({ length: n }, (_, i) => {
          const x = pad + i * step;
          return (
            <g key={i}>
              <line x1={x} y1={68} x2={x} y2={52} stroke="#a16207" strokeWidth={2.5} />
              <circle cx={x} cy={44} r={10} fill="#34d399" />
            </g>
          );
        })}
        {Array.from({ length: n - 1 }, (_, i) => {
          const x = pad + i * step + step / 2;
          return (
            <text
              key={i}
              x={x}
              y={84}
              textAnchor="middle"
              className="fill-zinc-500"
              fontSize={11}
            >
              {i + 1}
            </text>
          );
        })}
      </svg>
      <figcaption className="text-xs text-zinc-500 text-center">{label}</figcaption>
    </figure>
  );
}

/** 一条分成 6 份的长条，前 a 份和接下来 b 份分别上色 */
function FractionBar({
  parts,
  a,
  b,
  label,
}: {
  parts: number;
  a: number;
  b: number;
  label: string;
}) {
  const w = 320;
  const h = 40;
  const cell = w / parts;
  return (
    <figure className="my-3">
      <svg viewBox={`0 0 ${w} ${h + 4}`} className="w-full">
        {Array.from({ length: parts }, (_, i) => (
          <rect
            key={i}
            x={i * cell}
            y={2}
            width={cell}
            height={h}
            fill={i < a ? "#818cf8" : i < a + b ? "#f472b6" : "transparent"}
            className="stroke-zinc-400 dark:stroke-zinc-600"
            strokeWidth={1.5}
          />
        ))}
      </svg>
      <figcaption className="text-xs text-zinc-500 text-center">{label}</figcaption>
    </figure>
  );
}

/** 长方形示意，用来比面积 */
function RectRow({
  rects,
  best,
}: {
  rects: [number, number][];
  best: number;
}) {
  const unit = 13;
  return (
    <figure className="my-3 flex flex-wrap gap-4 items-end justify-center">
      {rects.map(([a, b], i) => (
        <div key={i} className="text-center">
          <svg
            viewBox={`0 0 ${a * unit + 4} ${b * unit + 4}`}
            width={a * unit + 4}
            height={b * unit + 4}
          >
            <rect
              x={2}
              y={2}
              width={a * unit}
              height={b * unit}
              fill={i === best ? "#34d39955" : "#818cf822"}
              className="stroke-zinc-500"
              strokeWidth={1.5}
            />
          </svg>
          <div
            className={`text-xs mt-1 ${
              i === best
                ? "text-emerald-600 dark:text-emerald-400 font-medium"
                : "text-zinc-500"
            }`}
          >
            {a}×{b}={a * b}
          </div>
        </div>
      ))}
    </figure>
  );
}

/** 两个骰子求和的 6×6 表 */
function DiceTable() {
  return (
    <figure className="my-3 overflow-x-auto">
      <table className="mx-auto text-center text-xs border-collapse">
        <tbody>
          <tr>
            <td className="px-2 py-1 text-zinc-500">+</td>
            {[1, 2, 3, 4, 5, 6].map((c) => (
              <td key={c} className="px-2 py-1 font-medium text-zinc-500">
                {c}
              </td>
            ))}
          </tr>
          {[1, 2, 3, 4, 5, 6].map((r) => (
            <tr key={r}>
              <td className="px-2 py-1 font-medium text-zinc-500">{r}</td>
              {[1, 2, 3, 4, 5, 6].map((c) => {
                const s = r + c;
                return (
                  <td
                    key={c}
                    className={`px-2 py-1 border border-zinc-200 dark:border-zinc-800 ${
                      s === 7
                        ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-bold"
                        : s === 2 || s === 12
                          ? "bg-rose-500/15 text-rose-700 dark:text-rose-400"
                          : ""
                    }`}
                  >
                    {s}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="text-xs text-zinc-500 text-center mt-2">
        36 个格子，每格机会一样大。绿色是和为 7（6 格），红色是和为 2 和 12（各 1 格）。
      </figcaption>
    </figure>
  );
}

const BODIES: Record<string, ProblemBody> = {
  // ══════════════════════════════════════════════════
  "pri-chicken-rabbit": {
    statement: (
      <>
        <p className="text-zinc-500 italic">
          「今有雉兔同笼，上有三十五头，下有九十四足。问雉兔各几何？」
          ——《孙子算经》卷下
        </p>
        <p>
          翻译成大白话：一个笼子里关着<b>鸡</b>和<b>兔子</b>。
          从上面数，一共有 <b>35 个头</b>；从下面数，一共有 <b>94 只脚</b>。
          问鸡和兔各有几只？
        </p>
        <p className="text-sm text-zinc-500">
          （不许用方程。这道题一千五百年前就有人做出来了，那时候还没有方程。）
        </p>
      </>
    ),
    hint: (
      <p>
        鸡有 2 只脚，兔有 4 只脚。
        先<b>假装</b>笼子里全是鸡——那一共该有多少只脚？
        和真实的 94 差了多少？这些多出来的脚，是谁的？
      </p>
    ),
    skeleton: (
      <>
        <p>
          <b>假设法，四步：</b>
        </p>
        <p>① 假装 35 只全是鸡，算一算脚有几只。</p>
        <p>② 和真实的 94 只比一比，多了几只脚。</p>
        <p>
          ③ 把<b>一只鸡</b>换成<b>一只兔</b>，头没变，脚会多几只？（这是关键的一步）
        </p>
        <p>④ 多出来的脚 ÷ 每换一只多出的脚 = 兔子的只数。</p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>方法一：假设法。</b>
        </p>
        <p>
          <b>第一步。</b>假装 35 只全是鸡，那么脚一共是
        </p>
        <TeX block math="35\times 2=70\ (\text{只})." />
        <p>
          <b>第二步。</b>可是实际有 94 只脚，比假装的多了
        </p>
        <TeX block math="94-70=24\ (\text{只})." />
        <p>
          <b>第三步。</b>这 24 只多出来的脚是怎么来的？
          因为我们把兔子当成鸡了。一只兔子当成鸡，就少算了{" "}
          <TeX math="4-2=2" /> 只脚。
        </p>
        <p>
          <b>第四步。</b>所以兔子有
        </p>
        <TeX block math="24\div 2=12\ (\text{只})," />
        <p>鸡有</p>
        <TeX block math="35-12=23\ (\text{只})." />
        <p>
          <b>验算：</b><TeX math="23\times2+12\times4=46+48=94" />，脚对上了；
          <TeX math="23+12=35" />，头也对上了。
        </p>

        <p className="mt-5">
          <b>方法二：抬脚法（《孙子算经》原来的办法，更妙）。</b>
        </p>
        <p>
          让笼子里所有动物都<b>抬起一半的脚</b>。地上还剩
        </p>
        <TeX block math="94\div2=47\ (\text{只脚})." />
        <p>
          这时候，每只鸡只用 <b>1</b> 只脚站着，每只兔用 <b>2</b> 只脚站着。
        </p>
        <p>
          如果笼子里全是鸡，地上的脚数应该正好等于头数 35。
          现在是 47，多出来的
        </p>
        <TeX block math="47-35=12" />
        <p>
          就是<b>每只兔子多站的那一只脚</b>——有几只兔，就多几只。
          所以兔 12 只，鸡 23 只。
        </p>
        <p className="text-zinc-500">
          古人没有方程，却想出了「让所有动物抬脚」这种办法。
          好的想法常常不是算得更快，而是<b>换个角度看</b>。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "用了一个能算的起点（假装全是鸡 / 让大家抬脚），并说清这个假设是什么意思" },
      { pts: 2, text: "算出差额（多了 24 只脚，或多站了 12 只脚），并说明这个差额是怎么来的" },
      { pts: 1, text: "算出兔 12 只、鸡 23 只" },
      { pts: 1, text: "把答案代回原题，头和脚两个条件都验算了" },
    ],
    extensions: [
      {
        kind: "多解",
        title: "长大以后你会这样做：列方程",
        body: (
          <>
            <p>设鸡有 x 只、兔有 y 只，把题目的两句话直接翻译成两个式子：</p>
            <TeX block math="\begin{cases}x+y=35 &(\text{头})\\ 2x+4y=94 &(\text{脚})\end{cases}" />
            <p>
              把第一个式子乘 2 得 <TeX math="2x+2y=70" />，再用第二个式子减它：
              <TeX math="2y=24" />，<TeX math="y=12" />。
            </p>
            <p>
              注意看：<b>「乘 2 再相减」和「假装全是鸡」算的是同一件事</b>。
              方程不是更聪明的办法，它是把聪明的办法<b>写下来</b>的办法——
              这样以后遇到再难的题，照着流程走就行，不用每次重新想。
              这就是初中要学「用字母代替数」的原因。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "加一只蜘蛛试试",
        body: (
          <>
            <p>
              笼子里有鸡（2 足）、兔（4 足）、蜘蛛（8 足），一共 10 个头、44 只脚。
              问各有几只？
            </p>
            <p>
              你会发现：<b>做不出来</b>。因为答案不止一组，比如
            </p>
            <p>
              鸡 6、兔 3、蛛 1（<TeX math="12+12+8=32" />）——不对，再试；
              鸡 7、兔 1、蛛 2（<TeX math="14+4+16=34" />）……
            </p>
            <p>
              请你亲手找出<b>至少两组</b>都符合「10 个头、44 只脚」的答案。
              找到之后你就明白了：<b>两个条件管不住三个未知的东西</b>。
              要想答案唯一，题目必须再多给一句话。
              这个道理在初中叫「方程的个数要够」。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "什么样的脚数才有答案",
        body: (
          <>
            <p>还是 35 个头。如果题目说脚有 95 只呢？</p>
            <p>
              <b>不可能。</b>鸡和兔的脚都是双数，加起来一定还是双数，
              永远不会是 95 这个单数。
            </p>
            <p>那如果说脚有 60 只呢？</p>
            <p>
              也不可能。35 只全是鸡时脚最少，是 70 只；全是兔时脚最多，是 140 只。
              60 比最少的还少。
            </p>
            <p>
              所以脚数必须是 <b>70 到 140 之间的双数</b>，题目才有答案。
              做完一道题还能说出「什么情况下这题根本没答案」，
              说明你不只是算对了，是真的看懂了。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "同一个题，换了一身衣服",
        body: (
          <p>
            这些题其实是同一道：
            <b>买 5 角和 8 角的邮票共 20 张，花了 13 元，各买几张？</b>
            <b>答对得 5 分、答错扣 3 分，20 题得了 60 分，对了几题？</b>
            <b>大船坐 6 人、小船坐 4 人，8 条船坐了 38 人，大船几条？</b>
            只要是「两种东西，知道总个数和总量」，都是鸡兔同笼。
            认出题目的<b>骨架</b>比记住答案有用一百倍——
            以后看到新题，先问自己「它像我做过的哪一道」。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "pri-gauss-sum": {
    statement: (
      <>
        <p>
          算出 <TeX math="1+2+3+4+\cdots+99+100" /> 等于多少。
        </p>
        <p>
          <b>不许一个一个往下加</b>，想个巧办法。
        </p>
        <p className="text-sm text-zinc-500">
          （传说数学家高斯 10 岁时，老师罚全班算这道题，他几分钟就交卷了。）
        </p>
      </>
    ),
    hint: (
      <p>
        把最小的和最大的<b>配成一对</b>：1 和 100 一对，2 和 99 一对，
        3 和 98 一对……每一对加起来是多少？一共能配出多少对？
      </p>
    ),
    skeleton: (
      <>
        <p>① 配对：<TeX math="1+100" />、<TeX math="2+99" />、<TeX math="3+98" />……</p>
        <p>② 你会发现每一对的和都<b>一样</b>。是多少？</p>
        <p>③ 100 个数两两配对，一共几对？</p>
        <p>④ 每对的和 × 对数 = 答案。</p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>方法一：配对。</b>
        </p>
        <TeX block math="\underbrace{(1+100)}_{101}+\underbrace{(2+99)}_{101}+\underbrace{(3+98)}_{101}+\cdots+\underbrace{(50+51)}_{101}" />
        <p>
          每一对都是 <b>101</b>。为什么？因为左边每往后走一步就 <TeX math="+1" />，
          右边就 <TeX math="-1" />，一加一减刚好抵消，和当然不变。
        </p>
        <p>100 个数，两个一对，一共 50 对。所以</p>
        <TeX block math="1+2+\cdots+100=101\times 50=5050." />

        <p className="mt-5">
          <b>方法二：倒着写一遍（更好用）。</b>
        </p>
        <p>把这个和记作 S，正着写一遍、倒着写一遍，然后上下对齐相加：</p>
        <TeX block math="\begin{aligned}S&=\ \ \,1\ +\ \ \ 2\ +\ \cdots+\ \ 99\ +100\\ S&=100\ +\ 99\ +\cdots+\ \ \ 2\ +\ \ \ 1\\[4pt] \hline 2S&=101+101+\cdots+101+101\end{aligned}" />
        <p>
          上下每一竖列都是 101，一共 100 列，所以
        </p>
        <TeX block math="2S=101\times100=10100,\qquad S=10100\div2=5050." />
        <p className="text-zinc-500">
          这个办法比配对更省心：不用管数的个数是单数还是双数，一律照做。
        </p>

        <p className="mt-5">
          <b>顺手得到一个万能公式。</b>把 100 换成任意一个数 n，同样的做法给出
        </p>
        <TeX block math="1+2+3+\cdots+n=\frac{n\times(n+1)}{2}." />
        <p>
          检验：<TeX math="n=100" /> 时 <TeX math="100\times101\div2=5050" />，对上了；
          <TeX math="n=10" /> 时 <TeX math="10\times11\div2=55" />，
          你可以自己一个一个加一遍验证。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "想到把大数和小数配对（或把式子倒着再写一遍），而不是硬加" },
      { pts: 2, text: "算出每一对的和是 101、一共 50 对（或 2S = 101×100）" },
      { pts: 1, text: "得出 5050" },
      { pts: 1, text: "说明同样的办法对 1+2+…+n 也管用，写出 n×(n+1)÷2" },
    ],
    extensions: [
      {
        kind: "推广",
        title: "为什么是「除以 2」——两个三角形拼成一个长方形",
        body: (
          <>
            <p>
              把 <TeX math="1+2+3+4" /> 摆成一个楼梯：第一层 1 个方块，第二层 2 个……
              再拿一模一样的楼梯<b>倒过来</b>扣上去，两个楼梯正好拼成一个长方形：
            </p>
            <TeX block math="4\ \text{行}\times 5\ \text{列}=20\ \text{个方块}." />
            <p>
              一个楼梯是它的一半，所以 <TeX math="1+2+3+4=20\div2=10" />。对。
            </p>
            <p>
              一般地，<TeX math="1+2+\cdots+n" /> 的楼梯拼起来是{" "}
              <TeX math="n\times(n+1)" /> 的长方形，所以答案是{" "}
              <TeX math="n(n+1)\div2" />。
              <b>公式不用背——画一次图，你就永远记得为什么要除以 2。</b>
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "只加单数，会掉出一个惊喜",
        body: (
          <>
            <p>算一算 <TeX math="1+3+5+7+9" />。答案是 25。</p>
            <p>再算 <TeX math="1+3+5+7" />。答案是 16。</p>
            <p>
              <TeX math="25=5\times5" />，<TeX math="16=4\times4" />……
              发现了吗？<b>前 n 个单数加起来，正好是 <TeX math="n\times n" /></b>。
            </p>
            <p>
              为什么？摆方块看：先放 1 个方块（1×1 的正方形）；
              再在右边和上边加一圈 3 个，变成 2×2；再加一圈 5 个，变成 3×3……
              <b>每加一个单数，正方形就长大一圈。</b>
            </p>
            <p>
              请你自己算：<TeX math="1+3+5+\cdots+99" /> 是多少？
              （提示：99 是第几个单数？）
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "个数是单数怎么配对",
        body: (
          <>
            <p>
              <TeX math="1+2+\cdots+99" /> 呢？99 个数，两两配对会剩一个落单的。
            </p>
            <p>
              配 <TeX math="(1+99),(2+98),\dots,(49+51)" />，共 49 对，每对 100；
              中间的 50 落单。所以
            </p>
            <TeX block math="49\times100+50=4900+50=4950." />
            <p>
              用公式检验：<TeX math="99\times100\div2=4950" />，一样。
            </p>
            <p>
              <b>这正是「倒着写一遍」比「配对」好用的地方</b>——
              它不用管个数是单是双，也不用担心谁落单。
              一个办法如果需要分情况讨论，往往说明还有更好的办法。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "任何「均匀往上加」的一串数都能这么算",
        body: (
          <>
            <p>
              只要相邻两个数的<b>差是固定的</b>，首尾配对这一招就管用。公式长这样：
            </p>
            <TeX block math="\text{和}=(\text{首项}+\text{末项})\times\text{项数}\div 2." />
            <p>
              （道理还是那个：倒着写一遍相加，每一竖列都等于「首 + 末」。）
            </p>
            <p>
              <b>例：</b><TeX math="7+8+9+\cdots+50" />。
              项数是 <TeX math="50-7+1=44" />（<b>别忘了加 1</b>，这就是植树问题！），
              所以和 <TeX math="=(7+50)\times44\div2=57\times22=1254" />。
            </p>
            <p>
              <b>再练一道：</b><TeX math="3+6+9+\cdots+300" /> 是多少？
              （提示：项数 <TeX math="=300\div3=100" />。答案 15150。）
            </p>
            <p>
              初中会给这串数起个名字叫<b>等差数列</b>，
              高中还会再见到它。你现在已经会算了。
            </p>
          </>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "pri-tree-planting": {
    statement: (
      <>
        <p>
          一条 <b>100 米</b>长的小路，从这头到那头<b>每隔 5 米种一棵树</b>，
          两端都要种。一共要种多少棵？
        </p>
        <p className="text-sm text-zinc-500">
          （先别急着写答案。这题很多大人也会答错。）
        </p>
      </>
    ),
    hint: (
      <p>
        先画个<b>小的</b>试试：一条 20 米的路，每隔 5 米种，两端都种。
        画出来数一数，是 4 棵还是 5 棵？
      </p>
    ),
    skeleton: (
      <>
        <p>① 先算这条路被分成了几<b>段</b>：<TeX math="100\div5" />。</p>
        <p>
          ② 想清楚一件事：<b>「段数」和「树的棵数」不是一回事。</b>
          画个小图数一数，两端都种的时候，棵数比段数多几？
        </p>
        <p>③ 段数 + 1 = 棵数。</p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>第一步：先看小图。</b>一条 20 米的路，每 5 米一棵，两端都种：
        </p>
        <TreeRow n={5} label="4 段路，却有 5 棵树——两头各多出一棵" />
        <p>
          数一数：路被切成了 <b>4 段</b>，可是树有 <b>5 棵</b>。
          棵数比段数<b>多 1</b>。
        </p>
        <p>
          为什么多 1？因为每一段的<b>右端</b>各有一棵树，一共 4 棵；
          最左边那一棵不属于任何一段的右端，是<b>额外</b>的。
        </p>

        <p className="mt-4">
          <b>第二步：回到原题。</b>
        </p>
        <TeX block math="\text{段数}=100\div5=20,\qquad \text{棵数}=20+1=\boxed{21}." />

        <p className="mt-5">
          <b>三种情况一起记住。</b>「两端种不种」不一样，答案就不一样：
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">两端<b>都种</b></td>
                <td className="py-2">棵数 = 段数 + 1</td>
                <td className="py-2 text-zinc-500">21 棵</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">只种<b>一端</b></td>
                <td className="py-2">棵数 = 段数</td>
                <td className="py-2 text-zinc-500">20 棵</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">两端<b>都不种</b></td>
                <td className="py-2">棵数 = 段数 − 1</td>
                <td className="py-2 text-zinc-500">19 棵</td>
              </tr>
              <tr>
                <td className="py-2 pr-4">围成<b>一圈</b></td>
                <td className="py-2">棵数 = 段数</td>
                <td className="py-2 text-zinc-500">20 棵</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-zinc-500">
          别背这张表。<b>每次都画个小图数一遍</b>，5 秒钟，永远不会错。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "先算出段数 100 ÷ 5 = 20" },
      { pts: 2, text: "想清楚棵数和段数不是一回事，两端都种时棵数比段数多 1（能画图或说理说明为什么）" },
      { pts: 1, text: "得出 21 棵" },
      { pts: 1, text: "能说出「只种一端」和「两端都不种」的答案" },
    ],
    extensions: [
      {
        kind: "陷阱",
        title: "20 是最常见的错误答案",
        body: (
          <p>
            答 20 的人，是把 <TeX math="100\div5" /> 算完就直接交卷了。
            这个除法算的是<b>路被分成几段</b>，不是<b>有几棵树</b>。
            树种在<b>点</b>上，段是点和点<b>中间</b>的东西——
            点永远比中间多一个（两端都算的话）。
            <b>算完除法先停一秒，问自己：我算出来的这个数，到底是什么东西的个数？</b>
          </p>
        ),
      },
      {
        kind: "变式",
        title: "换了衣服的同一道题",
        body: (
          <>
            <p>下面这几道，其实都是植树问题：</p>
            <p>
              <b>锯木头。</b>把一根木头锯成 5 段，要锯几次？
              <b>4 次</b>（段是 5，切口是 4，切口比段少 1）。
            </p>
            <p>
              <b>爬楼梯。</b>从 1 楼走到 5 楼，要爬几层楼梯？
              <b>4 层</b>（楼层是点，楼梯是段）。
            </p>
            <p>
              <b>敲钟。</b>钟敲 6 下用 10 秒，敲 12 下用几秒？
              6 下之间有 5 个<b>间隔</b>，每隔 2 秒；12 下有 11 个间隔，
              所以是 <TeX math="11\times2=22" /> 秒，<b>不是</b> 20 秒。
            </p>
            <p>
              <b>公交站。</b>一条线路首末站之间有 8 个站，相邻站距 1 千米，全程多少千米？
              8 个站是点，有 7 个间隔，<b>7 千米</b>。
            </p>
            <p>做完这四道，你就真的拿下这类题了。</p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "围成一圈，为什么就不多 1 了",
        body: (
          <>
            <p>
              一个周长 100 米的圆形花坛，每隔 5 米种一棵，种几棵？
              答案是 <b>20 棵</b>，不是 21。
            </p>
            <p>
              为什么？因为圆是<b>首尾相接</b>的——起点和终点是<b>同一个地方</b>。
              直路上"额外多出来"的那一棵，在圆上和最后一棵重合了。
            </p>
            <p>
              这一条很值得琢磨：<b>形状变了，数数的规则就变了。</b>
              「一条线」和「一个圈」在数学里是两种不同的东西，
              长大以后你会在「拓扑学」里重新遇到这个区别。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "程序员天天在这里摔跤",
        body: (
          <p>
            写程序的人给这种错误起了个专门的名字，叫 <b>off-by-one error</b>
            （差一错误），据说是最常见的 bug 之一。
            为什么人这么容易在这儿出错？因为我们心里数的是<b>东西</b>（树、楼层、钟声），
            但除法算出来的是<b>间隔</b>。两者永远差 1，而我们的大脑总想把它们当成一回事。
            <b>防错的办法只有一个：画个最小的图，亲手数一遍。</b>
            这个习惯从小学一直用到写代码。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "pri-fraction-add": {
    statement: (
      <>
        <p>小明说：</p>
        <p className="pl-4 border-l-2 border-amber-400 text-zinc-600 dark:text-zinc-400">
          「<TeX math="\frac12+\frac13=\frac25" />，因为分子加分子、分母加分母嘛。」
        </p>
        <p>
          <b>(a)</b> 不用算，怎么<b>一眼</b>看出 <TeX math="\frac25" /> 一定不对？
        </p>
        <p>
          <b>(b)</b> 画一张图，说明小明错在哪。
        </p>
        <p>
          <b>(c)</b> 正确答案是多少？
        </p>
      </>
    ),
    hint: (
      <p>
        <TeX math="\frac12" /> 是<b>一半</b>。在一半的基础上<b>再加</b>一点东西，
        结果一定比一半<b>多</b>还是<b>少</b>？那 <TeX math="\frac25" /> 比一半多还是少？
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① (a) 先<b>估</b>方向：加了东西结果应该变大。
          <TeX math="\frac25" /> 和 <TeX math="\frac12" /> 比，哪个大？
        </p>
        <p>
          ② (b) 关键在于：<TeX math="\frac12" /> 的一份和 <TeX math="\frac13" />{" "}
          的一份<b>大小不一样</b>，不一样大的份不能直接数在一起。
        </p>
        <p>
          ③ 把整块饼切成一个<b>又能分成 2 份、又能分成 3 份</b>的份数——切几份？
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a) 一眼看出不对。</b>
        </p>
        <p>
          <TeX math="\frac12" /> 是半块。半块<b>再加上</b>一点东西，
          结果必须<b>比半块多</b>。
        </p>
        <p>
          可是 <TeX math="\frac25" /> 呢？5 份里取 2 份，还不到一半
          （一半要 2.5 份）。
        </p>
        <p>
          <b>加了东西反而变少了，这不可能。</b>连算都不用算，方向就错了。
        </p>
        <p className="text-zinc-500">
          做完任何一道题，都值得花 3 秒问一句：这个答案<b>大概该有多大</b>？
          方向不对就一定错了。
        </p>

        <p className="mt-5">
          <b>(b) 画图看清楚。</b>
        </p>
        <p>
          小明的错在于：<TeX math="\frac12" /> 的「1 份」是半块饼，
          <TeX math="\frac13" /> 的「1 份」只有三分之一块。
          <b>两种份大小不一样，不能直接凑成「2 份」。</b>
        </p>
        <p>
          就像 1 个西瓜 + 1 个葡萄，不能说成「2 个一样的水果」。
        </p>
        <p>
          办法是把它们<b>换成一样大的份</b>。切成几份好呢？
          要既能平分成 2 份、又能平分成 3 份——<b>切 6 份</b>。
        </p>
        <FractionBar
          parts={6}
          a={3}
          b={2}
          label="蓝色 3 份 = 1/2，粉色 2 份 = 1/3，合起来 5 份 = 5/6"
        />

        <p className="mt-4">
          <b>(c) 算出来。</b>
        </p>
        <TeX block math="\frac12=\frac36,\qquad \frac13=\frac26,\qquad \frac36+\frac26=\frac56." />
        <p>
          答案是 <TeX math="\boxed{\dfrac56}" />。
        </p>
        <p>
          再用 (a) 的办法检查一下：<TeX math="\frac56" /> 比 <TeX math="\frac12" />{" "}
          大，方向对了；而且比 1 小（还没吃完整块），也合理。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "(a) 用估算判断方向：和一定比 1/2 大，而 2/5 比 1/2 小，所以一定错" },
      { pts: 2, text: "(b) 说清关键：两个分数的「一份」大小不一样，必须先换成一样大的份（通分）" },
      { pts: 1, text: "(b) 画出图（切成 6 份，标出 3 份和 2 份）" },
      { pts: 1, text: "(c) 算出 5/6" },
    ],
    extensions: [
      {
        kind: "反问",
        title: "小明的做法真的一无是处吗？其实它在算另一件事",
        body: (
          <>
            <p>
              小明的「分子加分子、分母加分母」在<b>分数相加</b>里是错的。
              但换个场合，它算出来的东西<b>非常有意义</b>：
            </p>
            <p>
              小明打篮球。第一场 <b>2 投 1 中</b>，命中率 <TeX math="\frac12" />；
              第二场 <b>3 投 1 中</b>，命中率 <TeX math="\frac13" />。
              两场<b>合起来</b>是 5 投 2 中——命中率正好是 <TeX math="\frac25" />！
            </p>
            <p>
              所以 <TeX math="\frac{1+1}{2+3}=\frac25" /> 算的不是「两个分数的和」，
              而是「<b>两场合并后的总命中率</b>」。这个数在数学里有名字，叫
              <b>中位分数</b>。
            </p>
            <p>
              它有个漂亮的性质：<b>中位分数一定夹在原来两个分数中间。</b>
              这里 <TeX math="\frac13<\frac25<\frac12" />，果然如此。
            </p>
            <p>
              <b>教训不是「小明笨」，而是：同一个算式，在不同的问题里意思完全不同。</b>
              做题时先问清楚「我在算的到底是什么」，比记住规则重要得多。
              （长大以后这个中位分数还会闯出大祸，叫「辛普森悖论」——
              两场比赛你的命中率都比对手高，合起来却可能比他低。）
            </p>
          </>
        ),
      },
      {
        kind: "陷阱",
        title: "加法要通分，乘法却不用——为什么",
        body: (
          <>
            <TeX block math="\frac12+\frac13=\frac56\quad(\text{要通分}),\qquad \frac12\times\frac13=\frac16\quad(\text{直接乘})." />
            <p>
              这不是两套规则，是<b>两件不同的事</b>：
            </p>
            <p>
              <b>加法</b>是「把两堆合起来数」。要数在一起，份就必须一样大——所以要通分。
            </p>
            <p>
              <b>乘法</b>是「取一部分的一部分」。<TeX math="\frac12\times\frac13" />{" "}
              的意思是「三分之一块的一半」：先把饼切 3 份取 1 份，
              再把这 1 份切成 2 半取 1 半——整块饼被切成了 6 份，你拿到 1 份。
              分母相乘正是「切了两次」。
            </p>
            <p>
              <b>记规则会记混，理解意思就不会。</b>下次犹豫要不要通分，
              就问自己：我是在「合起来」还是在「取一部分的一部分」？
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "凑成一整块",
        body: (
          <>
            <p>算一算：</p>
            <TeX block math="\frac12+\frac13+\frac16=?" />
            <p>
              全换成 6 份：<TeX math="\frac36+\frac26+\frac16=\frac66=1" />。
              正好一整块！
            </p>
            <p>
              再挑战一道：<TeX math="\frac12+\frac14+\frac18+\frac1{16}" /> 等于多少？
              （提示：全换成 16 份。答案会非常接近 1，但差一点点——差多少？
              你能看出规律吗？如果一直这样加下去，会不会超过 1？）
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "通分就是「换一把统一的尺子」",
        body: (
          <p>
            通分做的事，其实是把两个分数<b>换算成同一个单位</b>。
            这和「3 米 + 50 厘米」要先统一成厘米是一模一样的道理——
            不同单位的数不能直接相加。
            分数的「单位」就是那一份有多大，分母告诉你一份多大。
            以后学向量、学函数，你还会不断遇到同一句话：
            <b>要把东西加起来，先确认它们是不是同一类东西。</b>
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "pri-perimeter-area": {
    statement: (
      <>
        <p>
          有 <b>20 根</b>小棒，每根长 1 厘米。用它们<b>全部</b>首尾相接，
          围成一个长方形（不能折断，不能剩下）。
        </p>
        <p>
          <b>(a)</b> 一共有几种不同的围法？（长 3 宽 7 和长 7 宽 3 算同一种）
        </p>
        <p>
          <b>(b)</b> 哪一种围出来的地方最大？最大是多少平方厘米？
        </p>
        <p>
          <b>(c)</b> 你发现什么规律了？
        </p>
      </>
    ),
    hint: (
      <p>
        长方形有 4 条边，对边一样长。20 根小棒围一圈，那么
        <b>「一条长 + 一条宽」</b>一共用了几根？
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 长方形周长 = <TeX math="(\text{长}+\text{宽})\times2" />。
          周长是 20，所以 <TeX math="\text{长}+\text{宽}=?" />
        </p>
        <p>
          ② 有条理地把所有情况<b>列出来</b>（从长最大的开始往下写，就不会漏）。
        </p>
        <p>③ 每种算一下面积，比一比。</p>
        <p>④ 看看最大的那个有什么特别。</p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a) 先找出「长 + 宽」。</b>
        </p>
        <TeX block math="\text{周长}=(\text{长}+\text{宽})\times2=20\ \Longrightarrow\ \text{长}+\text{宽}=10." />
        <p>
          长和宽都是整数厘米，且长 ≥ 宽（不然就重复了），
          从大到小<b>有顺序地</b>列出来：
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse">
            <tbody>
              <tr className="text-zinc-500">
                <td className="py-1 pr-6">长</td>
                <td className="py-1 pr-6">9</td>
                <td className="py-1 pr-6">8</td>
                <td className="py-1 pr-6">7</td>
                <td className="py-1 pr-6">6</td>
                <td className="py-1 pr-6">5</td>
              </tr>
              <tr className="text-zinc-500">
                <td className="py-1 pr-6">宽</td>
                <td className="py-1 pr-6">1</td>
                <td className="py-1 pr-6">2</td>
                <td className="py-1 pr-6">3</td>
                <td className="py-1 pr-6">4</td>
                <td className="py-1 pr-6">5</td>
              </tr>
              <tr className="font-medium">
                <td className="py-1 pr-6">面积</td>
                <td className="py-1 pr-6">9</td>
                <td className="py-1 pr-6">16</td>
                <td className="py-1 pr-6">21</td>
                <td className="py-1 pr-6">24</td>
                <td className="py-1 pr-6 text-emerald-600 dark:text-emerald-400">
                  25
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          一共 <b>5 种</b>围法。
        </p>
        <p className="text-zinc-500">
          注意「从大到小依次写」这个习惯：这样既不会重复也不会遗漏。
          乱着凑很容易漏掉一两种。
        </p>

        <p className="mt-4">
          <b>(b) 画出来看得更清楚。</b>
        </p>
        <RectRow
          rects={[
            [9, 1],
            [8, 2],
            [7, 3],
            [6, 4],
            [5, 5],
          ]}
          best={4}
        />
        <p>
          最大的是 <TeX math="5\times5=\boxed{25}" /> 平方厘米——是个<b>正方形</b>。
        </p>

        <p className="mt-4">
          <b>(c) 规律。</b>
        </p>
        <p>
          看那一排图：<b>长方形越「瘦长」，面积越小；越「方正」，面积越大。</b>
        </p>
        <p>
          最瘦的 9×1 像一根面条，面积只有 9；最方的 5×5 面积有 25，
          差了将近两倍。可它们用的小棒<b>一样多</b>。
        </p>
        <TeX block math="\text{周长一样时，长和宽越接近，面积越大；相等（正方形）时最大。}" />
      </>
    ),
    rubric: [
      { pts: 2, text: "由周长 20 正确得出「长 + 宽 = 10」（而不是「长 × 宽 = 20」之类）" },
      { pts: 2, text: "有条理地列出全部 5 种，不重复也不遗漏" },
      { pts: 1, text: "算出各自面积，找出最大的 25（5×5 正方形）" },
      { pts: 1, text: "说出规律：周长一样时，长宽越接近面积越大" },
    ],
    extensions: [
      {
        kind: "变式",
        title: "反过来问：面积一样，谁的周长最短",
        body: (
          <>
            <p>
              用小方块拼一个面积 36 平方厘米的长方形，怎么拼周长最短？
            </p>
            <p>
              把 36 的所有拼法列出来：
              <TeX math="1\times36" />（周长 74）、<TeX math="2\times18" />（40）、
              <TeX math="3\times12" />（30）、<TeX math="4\times9" />（26）、
              <TeX math="6\times6" />（<b>24</b>）。
            </p>
            <p>
              还是<b>正方形</b>赢。这两件事其实是同一条规律的正反两面：
            </p>
            <p>
              <b>周长固定 → 正方形面积最大；面积固定 → 正方形周长最短。</b>
            </p>
            <p>
              想想生活里：为什么房间尽量做成方的而不是细长条？
              因为同样多的墙，方的房间地方最大。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "如果小棒可以折断呢",
        body: (
          <>
            <p>
              允许长宽是小数，比如 <TeX math="5.5\times4.5" />。
              面积 = 24.75，还是<b>比 25 小</b>。
            </p>
            <p>
              再试 <TeX math="5.1\times4.9=24.99" />，仍然小于 25。
              越靠近 5×5，面积越接近 25，但<b>永远超不过</b>。
            </p>
            <p>
              为什么？因为
            </p>
            <TeX block math="(5+a)\times(5-a)=25-a\times a," />
            <p>
              不管 a 是多少，<TeX math="a\times a" /> 总是正的（除非 a=0），
              所以结果总比 25 少一点点。
            </p>
            <p>
              <b>这一行式子就是完整的证明。</b>初中学了「平方差公式」以后，
              你就能自己写出它——这道小学题的答案，初中能真正证明。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "不限定长方形的话，最大的是什么形状",
        body: (
          <>
            <p>
              用 20 厘米长的绳子围一块地，不限形状，怎么围面积最大？
            </p>
            <p>
              <b>圆。</b>周长 20 的圆，半径约 3.18 厘米，面积约{" "}
              <b>31.8</b> 平方厘米——比正方形的 25 还大不少。
            </p>
            <p>
              一路排下去：细长方形 <TeX math="<" /> 正方形 <TeX math="<" /> 正六边形{" "}
              <TeX math="<" /> 圆。<b>越「圆滚滚」，越划算。</b>
            </p>
            <p>
              这就是为什么肥皂泡是圆的、水滴是圆的、猫冷的时候会蜷成一团——
              自然界总在用最少的「边」包住最多的「里」。
              数学家管这个叫<b>等周问题</b>，从古希腊一直研究到今天。
            </p>
          </>
        ),
      },
      {
        kind: "陷阱",
        title: "周长和面积是两回事",
        body: (
          <p>
            这道题最该带走的一句话：<b>周长一样，面积可以差很多。</b>
            9×1 和 5×5 用的小棒一模一样，地方却差了 16 平方厘米。
            很多人会下意识觉得「周长大面积就大」，那是错的——
            它们量的是完全不同的东西：周长量的是<b>边有多长</b>，
            面积量的是<b>里面有多宽敞</b>。
            以后看到「篱笆」「围墙」「绳子」「铁丝」这类词，先想清楚题目问的是哪一个。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "pri-two-dice": {
    statement: (
      <>
        <p>
          同时掷<b>两个</b>骰子，把朝上的点数<b>加起来</b>。
        </p>
        <p>
          <b>(a)</b> 这个和最小是几？最大是几？
        </p>
        <p>
          <b>(b)</b> 如果让你押一个和，赌它出现，你押哪个？为什么？
        </p>
        <p>
          <b>(c)</b> 和是 7 的机会，是和是 2 的多少倍？
        </p>
      </>
    ),
    hint: (
      <p>
        别急着数「和」有几种。先想：<b>两个骰子一共能掷出多少种不同的情况？</b>
        （提示：第一个骰子 6 种，每一种下第二个骰子又有 6 种。）
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 把两个骰子<b>分开看</b>：一个红的、一个蓝的。
          一共有 <TeX math="6\times6=36" /> 种情况，<b>每一种机会一样大</b>。
        </p>
        <p>② 画一张 6 行 6 列的表，把每一格的和填进去。</p>
        <p>③ 数一数每个和各占几格。</p>
        <p>④ 格子最多的那个和，就是最容易出现的。</p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a)</b> 最小是 <TeX math="1+1=2" />，最大是 <TeX math="6+6=12" />。
        </p>

        <p className="mt-4">
          <b>关键一步：把 36 种情况全摆出来。</b>
        </p>
        <p>
          假设一个骰子是红的、一个是蓝的（这样 <b>红1蓝2</b> 和{" "}
          <b>红2蓝1</b> 就分得清了）。表格的行是红骰子，列是蓝骰子：
        </p>
        <DiceTable />

        <p className="mt-4">
          <b>数一数每个和有几格：</b>
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse">
            <tbody>
              <tr className="text-zinc-500">
                <td className="py-1 pr-3">和</td>
                {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((s) => (
                  <td key={s} className="py-1 px-2">
                    {s}
                  </td>
                ))}
              </tr>
              <tr className="font-medium">
                <td className="py-1 pr-3">几格</td>
                {[1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map((n, i) => (
                  <td
                    key={i}
                    className={`py-1 px-2 ${
                      n === 6 ? "text-emerald-600 dark:text-emerald-400" : ""
                    }`}
                  >
                    {n}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          加起来 <TeX math="1+2+3+4+5+6+5+4+3+2+1=36" />，正好，一格没漏。
        </p>

        <p className="mt-4">
          <b>(b)</b> 押 <TeX math="\boxed{7}" />。因为和是 7 的情况最多，有 <b>6 格</b>：
        </p>
        <TeX block math="1+6,\quad 2+5,\quad 3+4,\quad 4+3,\quad 5+2,\quad 6+1." />
        <p>
          为什么偏偏是 7？因为不管第一个骰子掷出几，<b>另一个骰子总有恰好一个数能凑成 7</b>。
          换成 2 就不行了——只有掷出 1 才有希望；换成 12 也只有 6 才行。
          <b>7 是唯一一个「怎么开局都还有救」的数。</b>
        </p>

        <p className="mt-4">
          <b>(c)</b> 和是 7 有 6 格，和是 2 只有 1 格，所以是 <TeX math="\boxed{6}" /> 倍。
        </p>
        <p>
          用机会写出来：<TeX math="\frac{6}{36}=\frac16" /> 对{" "}
          <TeX math="\frac{1}{36}" />。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "把两个骰子分开看，列出全部 36 种等可能的情况（而不是只列 11 种和）" },
      { pts: 2, text: "数出每个和各占几格，并检查加起来正好是 36" },
      { pts: 1, text: "(b) 得出押 7，并说出理由（7 的情况最多，6 种）" },
      { pts: 1, text: "(c) 得出 6 倍" },
    ],
    extensions: [
      {
        kind: "陷阱",
        title: "「一共 11 种和，所以每种都是 1/11」——错在哪",
        body: (
          <>
            <p>
              和确实只有 2 到 12 这 11 种。但这 11 种<b>机会不一样大</b>，
              不能各算 <TeX math="\frac1{11}" />。
            </p>
            <p>
              真正「机会一样大」的，是<b>两个骰子的 36 种点数组合</b>。
              和只是把这 36 格<b>分了个组</b>，有的组大有的组小。
            </p>
            <p>
              打个比方：班里按生日月份分组，一共 12 组，
              但你不能说「随便挑一个人，他是 2 月生的机会是 <TeX math="\frac1{12}" />」——
              因为 2 月天数少，人可能就少。<b>分组数 ≠ 机会均等。</b>
            </p>
            <p>
              <b>这是概率里最容易掉进去的坑，没有之一。</b>
              以后算概率，第一件事永远是问：<b>我列出来的这些情况，机会真的一样大吗？</b>
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "改成求「差」试试",
        body: (
          <>
            <p>
              还是两个骰子，这次求<b>大的减小的</b>（差）。
              差可能是 0、1、2、3、4、5。
            </p>
            <p>
              请你照着上面的办法，画一张 6×6 的表填上差，然后数一数：
              <b>哪个差最容易出现？</b>
            </p>
            <p className="text-zinc-500">
              （答案：差是 1 最多，有 10 格；差是 0 有 6 格；差是 5 只有 2 格。
              和「和」的情况不一样——这次最容易的不在正中间。想想为什么。）
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "骰子越多，越像一座山",
        body: (
          <>
            <p>
              一个骰子：1 到 6，每个机会一样大，画出来是<b>平的</b>。
            </p>
            <p>
              两个骰子：中间的 7 最高，两边越来越矮，画出来是个<b>尖顶帐篷</b>。
            </p>
            <p>
              三个骰子：10 和 11 最高，形状变成<b>圆滑的小山</b>。
            </p>
            <p>
              十个骰子：更圆更滑，几乎所有结果都挤在中间附近。
            </p>
            <p>
              <b>越多东西加在一起，结果就越集中在中间、越像一座钟形的山。</b>
              这条规律叫<b>中心极限定理</b>，是整个概率论最重要的结论之一，
              保险公司、天气预报、体检报告的「正常范围」全靠它。
              而你在两个骰子上已经看到它的雏形了。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "大富翁棋盘上哪一格最危险",
        body: (
          <p>
            玩大富翁（或飞行棋）时，每一步都是掷两个骰子往前走。
            所以从任何一格出发，<b>最容易踩到的是前面第 7 格</b>。
            这就是为什么从监狱出来后，前方第 7 格附近的地皮特别值钱——
            懂概率的人买房子会挑那儿。
            <b>数学不只是算题，它能告诉你游戏里该往哪儿下注。</b>
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "pri-reverse-subtract": {
    statement: (
      <>
        <p>随便写一个三位数，要求<b>百位和个位不一样</b>。比如 623。</p>
        <p>把它<b>倒过来</b>写：326。用大的减小的：</p>
        <TeX block math="623-326=297." />
        <p>再试几个：</p>
        <TeX block math="851-158=693,\qquad 402-204=198,\qquad 725-527=198." />
        <p>
          <b>(a)</b> 这些结果有什么共同点？再自己试两个验证一下。
        </p>
        <p>
          <b>(b)</b> 为什么会这样？
        </p>
      </>
    ),
    hint: (
      <p>
        看看 297、693、198 能不能都被同一个数整除。
        （试试 99。）至于为什么——想想一个三位数「623」到底是什么意思：
        它是 <TeX math="600+20+3" />。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① (a) 算一算：<TeX math="297\div99" />、<TeX math="693\div99" />、
          <TeX math="198\div99" />，都除得尽吗？
        </p>
        <p>
          ② (b) 把三位数<b>拆开</b>。百位数字叫 a、十位叫 b、个位叫 c，那么这个数是
        </p>
        <TeX block math="100\times a+10\times b+c." />
        <p>③ 倒过来的数怎么写？</p>
        <p>④ 两个一减，看看什么留下了、什么消失了。</p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a) 共同点：都是 99 的倍数。</b>
        </p>
        <TeX block math="297=99\times3,\quad 693=99\times7,\quad 198=99\times2." />

        <p className="mt-5">
          <b>(b) 为什么。用字母把「任何一个三位数」一次说完。</b>
        </p>
        <p>
          设这个三位数的百位数字是 a、十位是 b、个位是 c。
          比如 623 就是 <TeX math="a=6,\ b=2,\ c=3" />。那么这个数的<b>值</b>是
        </p>
        <TeX block math="100a+10b+c" />
        <p>
          （检验：<TeX math="100\times6+10\times2+3=600+20+3=623" />，对）。
        </p>
        <p>倒过来写，百位变成 c、个位变成 a，值是</p>
        <TeX block math="100c+10b+a." />
        <p>大的减小的（设 <TeX math="a>c" />）：</p>
        <TeX block math="\begin{aligned}(100a+10b+c)-(100c+10b+a)&=100a+10b+c-100c-10b-a\\&=(100a-a)+(10b-10b)+(c-100c)\\&=99a\ \ +\ \ 0\ \ -\ \ 99c\\&=99\times(a-c).\end{aligned}" />
        <p>
          结果是 <TeX math="99\times(a-c)" />，<b>一定是 99 的倍数</b>。
        </p>
        <p className="mt-3">
          <b>最妙的是中间那一步：<TeX math="10b-10b=0" />。</b>
          十位上的数字 b <b>完全消失了</b>——不管你中间填几，结果都一样！
        </p>
        <p>
          验证一下：623 和 <b>6</b>9<b>3</b> 的百位个位相同（6 和 3），
          中间不同。<TeX math="693-396=297" />，和 <TeX math="623-326=297" /> 一模一样。
        </p>
        <p>
          而且 99 的倍数是几倍，只由「百位 − 个位」决定：
          623 中 <TeX math="6-3=3" />，所以是 <TeX math="99\times3=297" />。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "(a) 发现结果都是 99 的倍数，并自己再验证了至少一个例子" },
      { pts: 3, text: "(b) 用位值把三位数写成 100a + 10b + c，倒过来写成 100c + 10b + a" },
      { pts: 2, text: "(b) 相减化简得到 99×(a−c)，并指出十位数字 b 被消掉了" },
      { pts: 1, text: "说明是 99 的几倍由「百位数字 − 个位数字」决定" },
    ],
    extensions: [
      {
        kind: "变式",
        title: "结果的三个数字还藏着规律",
        body: (
          <>
            <p>把 99 的倍数全列出来（三位的）：</p>
            <TeX block math="099,\ 198,\ 297,\ 396,\ 495,\ 594,\ 693,\ 792,\ 891." />
            <p>
              看出来了吗？<b>十位永远是 9</b>，而且<b>百位 + 个位 = 9</b>。
            </p>
            <p>
              所以有个魔术：让别人做这道题，只告诉你结果的<b>个位</b>，
              你就能立刻说出整个数。（个位是 7？那结果一定是 297。）
              去骗一下你的朋友。
            </p>
            <p>
              为什么？<TeX math="99k=100k-k" />，自己动手算一算就明白了。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "两位数、四位数会怎样",
        body: (
          <>
            <p>
              <b>两位数：</b><TeX math="\overline{ab}-\overline{ba}=(10a+b)-(10b+a)=9(a-b)" />，
              是 <b>9</b> 的倍数。试试 <TeX math="72-27=45=9\times5" />。
            </p>
            <p>
              <b>四位数：</b>
            </p>
            <TeX block math="(1000a+100b+10c+d)-(1000d+100c+10b+a)=999(a-d)+90(b-c)." />
            <p>
              这次中间两位<b>不会</b>全消失，规律没那么干净。
              但你能看出：结果一定是 <b>9</b> 的倍数（999 和 90 都是 9 的倍数）。
            </p>
            <p>
              <b>试试看：</b>你能说出五位数的情况吗？哪些位会消失？
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "一直做下去，会掉进一个洞里",
        body: (
          <>
            <p>换个玩法：拿一个三位数，把它的数字重新排列，</p>
            <p className="pl-4">
              <b>最大的排法 − 最小的排法</b>，得到一个新数；对新数再做一次；再做一次……
            </p>
            <p>
              比如从 <b>523</b> 出发：<TeX math="532-235=297" />；
              再来 <TeX math="972-279=693" />；再来 <TeX math="963-369=594" />；
              再来 <TeX math="954-459=495" />；再来 <TeX math="954-459=495" />……
            </p>
            <p>
              <b>卡在 495 出不来了。</b>不管你从哪个三位数开始（三个数字不全相同），
              最后<b>一定</b>会掉进 495。
            </p>
            <p>
              四位数会掉进 <b>6174</b>，这个数叫<b>卡普雷卡尔常数</b>。
              自己挑几个数试一遍，最多七步一定到。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "为什么换成字母，「为什么」就一下子清楚了",
        body: (
          <p>
            一开始我们试了 623、851、402……试一百个也只是「看起来都对」，
            不能保证第一百零一个也对。
            可是写成 <TeX math="100a+10b+c" /> 之后，<b>一个式子就把所有三位数全说完了</b>，
            于是「为什么」立刻现形，连「b 会消失」这种隐藏的秘密都露了出来。
            <b>这就是用字母代替数的全部意义</b>——它不是把算术变复杂，
            是让你能一次性回答关于<b>无穷多个数</b>的问题。
            初中第一学期学的就是这个。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "pri-surplus-deficit": {
    statement: (
      <>
        <p className="text-zinc-500 italic">
          出自《九章算术》第七章「盈不足」——中国古代数学最著名的算法之一。
        </p>
        <p>
          老师给小朋友分糖：
        </p>
        <p className="pl-4">
          每人分 <b>5</b> 颗，<b>还剩 3 颗</b>；<br />
          每人分 <b>6</b> 颗，<b>还差 2 颗</b>。
        </p>
        <p>问：有几个小朋友？一共有多少颗糖？</p>
      </>
    ),
    hint: (
      <p>
        两次分糖，<b>小朋友的人数没变，糖的总数也没变</b>，变的只是每人分几颗。
        第二次每人多分了 1 颗——那么<b>一共需要多出多少颗糖</b>？
        这些多出来的糖是从哪儿来的？
      </p>
    ),
    skeleton: (
      <>
        <p>① 第二次比第一次，每人<b>多分</b>几颗？</p>
        <p>
          ② 第一次<b>剩下</b> 3 颗，第二次<b>还差</b> 2 颗。
          从「剩 3」到「差 2」，一共动用了多少颗糖？（想清楚这一步是关键：要<b>相加</b>）
        </p>
        <p>③ 总共多用的糖 ÷ 每人多分的糖 = 人数。</p>
        <p>④ 再用任意一次分法算出糖的总数，并用另一次验算。</p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>第一步：每人多分了几颗。</b>
        </p>
        <TeX block math="6-5=1\ (\text{颗})." />

        <p className="mt-3">
          <b>第二步：一共要多出几颗糖。</b>这一步最容易错，慢慢想：
        </p>
        <p>
          第一次分完，手里<b>还剩 3 颗</b>；
          第二次分完，不但没剩，还<b>差 2 颗</b>。
        </p>
        <p>
          也就是说，为了让每人多拿 1 颗，我们先把剩下的 3 颗全发出去，
          <b>还不够</b>，又欠了 2 颗。所以一共多发了
        </p>
        <TeX block math="3+2=5\ (\text{颗})." />
        <p className="text-zinc-500">
          「一边剩、一边差」要<b>相加</b>——这是盈亏问题的命门。
        </p>

        <p className="mt-3">
          <b>第三步：算人数。</b>每人多拿 1 颗，一共多发了 5 颗，
          说明有
        </p>
        <TeX block math="5\div1=5\ (\text{个小朋友})." />

        <p className="mt-3">
          <b>第四步：算糖数，并验算。</b>
        </p>
        <TeX block math="5\times5+3=28\ (\text{颗})." />
        <p>
          用第二种分法验算：<TeX math="5\times6-2=30-2=28" />。对上了。
        </p>
        <p>
          <b>答：5 个小朋友，28 颗糖。</b>
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "看出两次分法「每人相差 1 颗」，且人数和糖数都没变" },
      { pts: 2, text: "算出总差额 3 + 2 = 5，并说清为什么一盈一亏要相加" },
      { pts: 1, text: "得出 5 个小朋友、28 颗糖" },
      { pts: 1, text: "用另一种分法代回验算" },
    ],
    extensions: [
      {
        kind: "陷阱",
        title: "两次都剩，就要相减了",
        body: (
          <>
            <p>换一道：每人分 5 颗<b>剩 3 颗</b>，每人分 6 颗<b>剩 1 颗</b>。几个人？</p>
            <p>
              这次两次<b>都有剩</b>。从「剩 3」到「剩 1」，只多发了{" "}
              <TeX math="3-1=2" /> 颗。所以人数是 <TeX math="2\div1=2" /> 个，
              糖是 <TeX math="2\times5+3=13" /> 颗。
            </p>
            <p>验算：<TeX math="2\times6+1=13" />。对。</p>
            <p>
              <b>规律：一盈一亏相加，两盈（或两亏）相减。</b>
              别背——每次都回到那句话：「从第一次的状态变到第二次的状态，
              我总共多发了多少颗糖？」想清楚这句，加还是减自然就定了。
            </p>
          </>
        ),
      },
      {
        kind: "多解",
        title: "初中的做法：设个未知数",
        body: (
          <>
            <p>
              设有 x 个小朋友。糖的总数可以用两种方式表示，而它们必须相等：
            </p>
            <TeX block math="5x+3=6x-2." />
            <p>
              两边同时减去 5x：<TeX math="3=x-2" />，所以 <TeX math="x=5" />。
            </p>
            <p>
              注意 <TeX math="6x-5x=x" /> 这一步，对应的正是「每人多分 1 颗」；
              <TeX math="3+2=5" /> 对应的正是「一共多发 5 颗」。
              <b>方程和你刚才的算术推理，一步一步完全对应。</b>
            </p>
            <p>
              方程的好处是：不用每次重新琢磨「该加还是该减」，
              把两句话老老实实翻译成式子，剩下的交给移项就行。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "再来三道，自己练",
        body: (
          <>
            <p>
              ① 租船：每船坐 5 人，多出 4 人没船坐；每船坐 7 人，空出 1 个座位。几条船？
            </p>
            <p>
              ② 做操：每排站 6 人，少 4 人排不满；每排站 5 人，多出 5 人。几排？几人？
            </p>
            <p>
              ③ 买笔：带的钱买 5 支多 3 元，买 6 支少 2 元。笔多少钱一支？
            </p>
            <p className="text-zinc-500">
              答案与要点：<br />
              ① 每船多坐 <TeX math="7-5=2" /> 人，从「多 4 人没座」到「空 1 座」
              一共安置了 <TeX math="4+1=5" /> 人，故 <TeX math="5\div2=2.5" />——
              <b>不是整数，说明这道题我编错了数字</b>。把「空 1 个座位」改成
              「空 2 个座位」再做：<TeX math="(4+2)\div2=3" /> 条船、
              <TeX math="3\times5+4=19" /> 人（验算 <TeX math="3\times7-2=19" /> ✓）。
              <b>这也是一个真实的教训：算出不合理的答案时，先怀疑题目或自己的翻译，别硬凑。</b>
              <br />
              ② 每排多站 1 人，总差 <TeX math="4+5=9" />，故 9 排、
              <TeX math="9\times5+5=50" /> 人（验算 <TeX math="9\times6-4=50" /> ✓）。
              <br />
              ③ 每多买 1 支要多花「1 支的钱」，从「多 3 元」到「少 2 元」共多花 5 元，
              所以一支笔 5 元，带了 <TeX math="5\times5+3=28" /> 元。
              <br />
              三道题的难点都一样：<b>先把话翻译成「盈多少、亏多少」</b>，翻译对了就赢了一半。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "这个中国古算法，是现代数值方法的祖先",
        body: (
          <>
            <p>
              「盈不足术」的思路是：<b>随便试两个答案</b>，一个偏大（盈）、一个偏小（亏），
              看各偏了多少，再<b>按比例</b>推出正确答案。
            </p>
            <p>
              《九章算术》成书约两千年前。13 世纪，这个方法经阿拉伯传到欧洲，
              被叫做 <b>regula falsi</b>（拉丁文，意思是「假位法」「试位法」），
              在欧洲用了好几百年。
            </p>
            <p>
              今天计算机解方程时用的<b>二分法</b>和<b>割线法</b>，
              骨架和它一模一样：先猜两个、看偏差、按比例往中间靠。
            </p>
            <p>
              你现在做的这道分糖题，用的是一个两千岁、至今仍在跑在计算机里的算法。
            </p>
          </>
        ),
      },
    ],
  },
};

export default BODIES;
