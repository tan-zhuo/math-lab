import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

function factorsOf(n: number) {
  const r: number[] = [];
  for (let i = 1; i <= n; i++) if (n % i === 0) r.push(i);
  return r;
}
function primeFactors(n: number) {
  const r: number[] = [];
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    while (m % p === 0) {
      r.push(p);
      m /= p;
    }
  }
  if (m > 1) r.push(m);
  return r;
}

/** 沙盒一：n 个方块能摆成哪些长方形 */
function RectSandbox() {
  const [n, setN] = useState(12);
  const reset = () => setN(12);
  const fs = factorsOf(n);
  const pairs = fs.filter((f) => f * f <= n).map((f) => [f, n / f] as [number, number]);
  const isPrime = fs.length === 2;

  const U = 12;
  return (
    <VizPanel
      title="核心沙盒：能摆成长方形的数，和摆不成的数"
      onReset={reset}
      controls={
        <>
          <Slider label="方块个数" value={n} min={2} max={36} step={1} onChange={setN} format={(v) => String(v)} />
          <div className="text-sm text-zinc-600 dark:text-zinc-400 pt-1">
            {n} 的因数：<span className="font-mono">{fs.join(", ")}</span>
          </div>
        </>
      }
    >
      <div className="flex flex-wrap gap-5 justify-center items-end py-3 min-h-[120px]">
        {pairs.map(([a, b], i) => (
          <div key={i} className="text-center">
            <svg viewBox={`0 0 ${b * U + 2} ${a * U + 2}`} width={b * U + 2} height={a * U + 2}>
              {Array.from({ length: a }, (_, r) =>
                Array.from({ length: b }, (_, c) => (
                  <rect key={`${r}-${c}`} x={1 + c * U} y={1 + r * U} width={U - 1.5} height={U - 1.5} rx={1.5}
                    fill={isPrime ? "#f472b6" : "#818cf8"} opacity={0.8} />
                ))
              )}
            </svg>
            <p className="text-xs text-zinc-500 mt-1">{a}×{b}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-sm text-center">
        {isPrime ? (
          <span className="text-pink-600 dark:text-pink-400">
            <b>{n} 只能摆成一条线</b>（1×{n}），因数只有 1 和它自己 —— 这样的数叫<b>质数</b>。
          </span>
        ) : (
          <span className="text-indigo-600 dark:text-indigo-400">
            <b>{n} 能摆成 {pairs.length} 种长方形</b>，说明它有 {fs.length} 个因数 —— 这样的数叫<b>合数</b>。
          </span>
        )}
      </p>
    </VizPanel>
  );
}

/** 沙盒二：分解质因数 */
function PrimeTreeSandbox() {
  const [n, setN] = useState(60);
  const reset = () => setN(60);
  const ps = primeFactors(n);
  const counts = new Map<number, number>();
  ps.forEach((p) => counts.set(p, (counts.get(p) ?? 0) + 1));

  return (
    <VizPanel
      title="动手操作：把一个数拆成质数积木"
      onReset={reset}
      controls={
        <Slider label="要拆的数" value={n} min={4} max={100} step={1} onChange={setN} format={(v) => String(v)} />
      }
    >
      <div className="py-6 text-center">
        <p className="text-2xl font-bold mb-4">{n}</p>
        <div className="flex flex-wrap gap-2 justify-center mb-4">
          {ps.map((p, i) => (
            <span key={i} className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-mono font-bold">
              {p}
            </span>
          ))}
        </div>
        <p className="text-lg">
          <TeX math={`${n}=${ps.join("\\times")}`} />
        </p>
        {counts.size < ps.length && (
          <p className="text-sm text-zinc-500 mt-2">
            写成幂的形式：
            <TeX math={`${n}=${[...counts.entries()].map(([p, c]) => (c > 1 ? `${p}^{${c}}` : `${p}`)).join("\\times")}`} />
          </p>
        )}
        <p className="text-sm text-zinc-500 mt-3">
          一共 <b>{factorsOf(n).length}</b> 个因数
          {counts.size > 0 && (
            <>
              {" "}（
              <TeX math={[...counts.values()].map((c) => `(${c}+1)`).join("\\times") + `=${factorsOf(n).length}`} />
              ）
            </>
          )}
        </p>
      </div>
      <p className="text-sm text-center text-zinc-600 dark:text-zinc-400">
        不管你先拆哪一步，<b>最后得到的这堆质数积木总是同一堆</b>。
      </p>
    </VizPanel>
  );
}

export default function FactorsMultiples() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          拿 12 个方块，你能摆出 <TeX math="1\times12" />、<TeX math="2\times6" />、
          <TeX math="3\times4" /> 三种长方形。
          拿 7 个方块试试——<b>怎么摆都只能摆成一条线</b>。
        </p>
        <p>
          这个差别很要紧。<b>能摆成长方形</b>意味着这个数能被拆开
          （12 = 3 × 4），<b>只能摆成一条线</b>意味着它拆不开。
        </p>
        <p>
          拆得开的叫<b>合数</b>，拆不开的叫<b>质数</b>。
          而质数是所有整数的<b>积木</b>：任何一个大于 1 的整数，
          都能拆成质数相乘，而且拆法只有一种。
        </p>
        <p>
          学这些干什么？<b>下一步的分数通分、约分全靠它。</b>
          <TeX math="\frac{18}{24}" /> 能约成 <TeX math="\frac34" />，
          就是因为 18 和 24 有公因数 6。
        </p>
      </Section>

      <Section title="核心沙盒：摆一摆就知道是不是质数">
        <RectSandbox />
        <p className="text-sm text-zinc-500">
          试试：<b>①</b> 拖到 12、16、24，看能摆出好几种长方形。
          <b>②</b> 拖到 7、11、13、17、19，<b>只剩一条线，还变成了粉色</b>。
          <b>③</b> 拖到 4、9、16、25，注意有一种摆法是正方形——
          这些数叫<b>完全平方数</b>。
        </p>
        <p>先把几个名字说清楚（其实说的是同一件事）：</p>
        <p className="pl-4">
          <TeX math="12\div3=4" />，没有余数，于是——<br />
          <b>3 是 12 的因数</b>；<b>12 是 3 的倍数</b>；<b>3 能整除 12</b>。
        </p>
        <p className="text-sm text-zinc-500">
          注意「因数」和「倍数」是<b>成对出现</b>的，不能单独说
          「3 是因数」——必须说「3 是<b>谁的</b>因数」。
        </p>
        <p>
          <b>找因数的诀窍：成对地找。</b>找 36 的因数，从 1 开始试：
          <TeX math="1\times36" />、<TeX math="2\times18" />、
          <TeX math="3\times12" />、<TeX math="4\times9" />、
          <TeX math="6\times6" />——<b>找到 <TeX math="6\times6" /> 就可以停了</b>，
          再往下会重复。
        </p>
      </Section>

      <Section title="关键直觉：几个好用的整除判断">
        <p>
          不用做除法，看一眼就知道能不能整除：
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>2</b></td>
                <td className="py-2">个位是 0、2、4、6、8</td>
                <td className="py-2 text-zinc-500">因为 10 是 2 的倍数</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>5</b></td>
                <td className="py-2">个位是 0 或 5</td>
                <td className="py-2 text-zinc-500">因为 10 是 5 的倍数</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>3</b></td>
                <td className="py-2"><b>各位数字加起来</b>是 3 的倍数</td>
                <td className="py-2 text-zinc-500">237 → 2+3+7=12 ✓</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>9</b></td>
                <td className="py-2">各位数字加起来是 9 的倍数</td>
                <td className="py-2 text-zinc-500">同上，判据更严</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><b>4</b></td>
                <td className="py-2">只看<b>末两位</b></td>
                <td className="py-2 text-zinc-500">因为 100 是 4 的倍数</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-zinc-500">
          <b>2 和 5 只看个位、4 只看末两位</b>，道理一样：
          前面的位都是 10、100 的倍数，能被整除的部分可以整个扔掉。
          至于 <b>3 为什么看数字和</b>，初中会给出一行式子的证明——
          本站训练线里就有这道题。
        </p>
        <p>
          <b>判断一个数是不是质数</b>：从小往大用质数去试除
          （2、3、5、7、11……），<b>试到「平方超过它」为止</b>。
          比如判断 97：<TeX math="7^2=49<97" />，
          <TeX math="11^2=121>97" />，所以只需试 2、3、5、7，
          全都除不尽，97 是质数。
        </p>
      </Section>

      <Section title="动手操作：分解质因数">
        <PrimeTreeSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖到 60，得到 <TeX math="2\times2\times3\times5" />。
          <b>你可以先拆成 6×10 再拆，也可以先拆成 4×15 再拆——
          最后落到的那堆质数一模一样。</b>
        </p>
        <p>
          这条性质有个很威风的名字：<b>算术基本定理</b>。
          它说的是「每个大于 1 的整数，分解成质数的方式<b>有且只有一种</b>
          （不算顺序）」。
        </p>
        <p>
          <b>分解完之后，很多问题一眼就有答案：</b>
        </p>
        <p className="pl-4 text-sm">
          <b>因数有几个？</b>把每个质因数的<b>指数加 1 再相乘</b>。
          <TeX math="60=2^2\times3\times5" />，
          所以有 <TeX math="(2+1)(1+1)(1+1)=12" /> 个因数。<br />
          <b>最大公因数？</b>把两个数<b>共有的</b>质因数取<b>最小</b>次幂相乘。<br />
          <b>最小公倍数？</b>把<b>所有出现过的</b>质因数取<b>最大</b>次幂相乘。
        </p>
        <p>
          举例：<TeX math="12=2^2\times3" />，<TeX math="18=2\times3^2" />。
        </p>
        <TeX block math="\gcd=2^{1}\times3^{1}=6,\qquad \mathrm{lcm}=2^{2}\times3^{2}=36." />
        <p className="text-sm text-zinc-500">
          <b>怎么记「谁取小、谁取大」？</b>公因数要能<b>同时</b>整除两个数，
          所以只能取两边都有的、且不能超过任一边（取小）；
          公倍数要<b>同时</b>是两者的倍数，所以每一样都得管够（取大）。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="两根绳子，一根 12 米一根 18 米，要剪成同样长的小段且不能有剩余。每段最长多少米？"
          hint="每段的长度必须同时是 12 和 18 的因数。要最长的那个。"
        >
          <b>6 米。</b>
          <p className="mt-2">
            每段长度必须能整除 12（否则第一根有剩余），
            也必须能整除 18。所以它是 12 和 18 的<b>公因数</b>：1、2、3、6。
            要最长，取 <b>最大公因数 6</b>。
          </p>
          <p className="mt-2">
            这时第一根剪成 2 段，第二根剪成 3 段，一共 5 段。
          </p>
          <p className="mt-2">
            <b>怎么判断该用最大公因数还是最小公倍数？</b>看题目在问什么：
          </p>
          <p className="mt-2 pl-4 text-sm">
            <b>「把大的分成小的」→ 最大公因数</b>
            （剪绳子、切蛋糕、分东西、铺方砖）<br />
            <b>「把小的凑成大的」→ 最小公倍数</b>
            （几路车同时发车、灯同时闪、用小长方形拼正方形）
          </p>
        </Reveal>
        <Reveal
          question="1 是质数还是合数？"
          hint="质数的定义是「只有 1 和它本身两个因数」。1 有几个因数？"
        >
          <b>都不是。</b>1 是一个单独的类别。
          <p className="mt-2">
            质数要求<b>恰好有两个</b>因数（1 和自己），
            可 1 的因数只有<b>一个</b>——就是 1 本身。
            合数要求有<b>三个或更多</b>因数，1 也不满足。
          </p>
          <p className="mt-2">
            <b>为什么不干脆把 1 算成质数？</b>
            因为那样「分解质因数唯一」就不成立了：
            <TeX math="6=2\times3" />，也可以是 <TeX math="1\times2\times3" />、
            <TeX math="1\times1\times2\times3" />……<b>写法就有无穷多种了。</b>
          </p>
          <p className="mt-2">
            <b>把 1 排除在外，是为了保住「唯一分解」这条更值钱的性质。</b>
            数学里的定义常常是这样定出来的——不是天经地义，
            而是「怎么定，后面的定理最漂亮」。
          </p>
          <p className="mt-2">
            顺带记住：<b>2 是唯一的偶质数</b>，也是最小的质数。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「质数都是奇数」">
          <b>2 就不是。</b>2 只有因数 1 和 2，是质数，而且是偶数。
          <p className="mt-2">
            它是<b>唯一</b>的偶质数——因为再往后的偶数都能被 2 整除，
            多了一个因数，就变成合数了。
          </p>
          <p className="mt-2">
            反过来也常错：<b>奇数不一定是质数</b>。
            9 = 3×3、15 = 3×5、21 = 3×7、25 = 5×5，
            这几个都是奇数，但全是合数。
            <b>判断质数只能老老实实试除，不能看奇偶。</b>
          </p>
        </Misconception>
        <Misconception wrong="「两个数的最大公因数，就是它们的差的因数……大概吧」">
          <b>别猜，用分解质因数。</b>虽然「最大公因数一定能整除两数之差」
          这句话碰巧是对的，但它不能直接给你答案。
          <p className="mt-2">
            稳妥的做法有两种：<b>①</b> 都分解质因数，取公共部分的最小次幂；
            <b>②</b> 数不大时直接列因数找公共的。
          </p>
          <p className="mt-2">
            还有个特别好用的检查：<b>两个数的乘积 = 最大公因数 × 最小公倍数</b>。
            比如 <TeX math="12\times18=216" />，
            而 <TeX math="6\times36=216" />，对上了。
            <b>算完 gcd 和 lcm 用这一条验一遍，二十秒。</b>
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={<>下面哪个数是<b>质数</b>？</>}
          options={[
            { text: "51", correct: false, explain: "51 = 3 × 17。数字和 5+1 = 6 是 3 的倍数，所以能被 3 整除。这个数很像质数，是常见的陷阱。" },
            { text: "53", correct: true, explain: "试除 2、3、5、7（7²=49 < 53，11²=121 > 53，试到 7 就够了）：都除不尽，所以 53 是质数。" },
            { text: "57", correct: false, explain: "57 = 3 × 19。数字和 5+7 = 12 是 3 的倍数。和 51 一样是「看着像质数」的合数。" },
          ]}
        />
        <Quiz
          question={
            <>
              甲每 4 天去一次图书馆，乙每 6 天去一次。今天两人都去了，
              <b>最少</b>再过几天两人又同时去？
            </>
          }
          options={[
            { text: "2 天", correct: false, explain: "2 是 4 和 6 的最大公因数。这题问的是「什么时候再次重合」，要找公倍数不是公因数。" },
            { text: "12 天", correct: true, explain: "甲在第 4、8、12… 天去，乙在第 6、12、18… 天去。第一次重合是 12 —— 也就是 4 和 6 的最小公倍数。" },
            { text: "24 天", correct: false, explain: "24 确实是公倍数，两人那天也会同时去，但不是「最少」的。第 12 天就已经重合过一次了。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          <b>最近的用处在下一步</b>：分数的约分要用<b>最大公因数</b>，
          通分要用<b>最小公倍数</b>。没有这一页，
          <TeX math="\frac{18}{24}=\frac34" /> 就只能靠试。
        </p>
        <p>
          往上走，初中会用因式分解处理<b>多项式</b>——
          <TeX math="x^2-1=(x+1)(x-1)" /> 和 <TeX math="12=3\times4" />{" "}
          是同一个动作：<b>把一个东西拆成不能再拆的零件</b>。
        </p>
        <p>
          再往远处：质数至今仍是数学最深的谜题之一。
          它们有无穷多个（欧几里得两千年前就证明了），
          但它们在数轴上<b>怎么分布</b>，人类到今天也没完全搞清楚——
          这就是著名的<b>黎曼猜想</b>，悬赏一百万美元。
        </p>
        <p>
          而你每天用的网络支付，安全性正好建立在
          「<b>把两个大质数乘起来很容易，把乘积拆回去极难</b>」这件事上。
          你今天摆方块找因数用的力气，就是黑客破解密码时要花的力气——
          只不过那些数有三百位。
        </p>
      </Section>
    </>
  );
}
