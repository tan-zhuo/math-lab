import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：x²+(p+q)x+pq 的面积拼图 —— 拖 p、q 看两个因式 */
function AreaFactorSandbox() {
  const [p, setP] = useState(2);
  const [q, setQ] = useState(3);
  const reset = () => {
    setP(2);
    setQ(3);
  };

  const U = 30;
  const X = 4 * U; // x 用固定长度表示
  const P = p * U;
  const Q = q * U;
  const pad = 42;
  const W = pad + X + Q + 40;
  const H = pad + X + P + 30;

  return (
    <VizPanel
      title="核心沙盒：把 x²+bx+c 拼成一个长方形"
      onReset={reset}
      controls={
        <>
          <Slider label="p" value={p} min={1} max={5} step={1} onChange={setP} format={(v) => String(v)} />
          <Slider label="q" value={q} min={1} max={5} step={1} onChange={setQ} format={(v) => String(v)} />
          <div className="text-sm font-mono text-zinc-600 dark:text-zinc-400 pt-1">
            <TeX math={`x^2+${p + q}x+${p * q}=(x+${p})(x+${q})`} />
          </div>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full select-none">
        {/* x² */}
        <rect x={pad} y={pad} width={X} height={X} fill="#818cf855" stroke="#818cf8" strokeWidth={1.6} />
        <text x={pad + X / 2} y={pad + X / 2 + 5} textAnchor="middle" fontSize={15} className="fill-zinc-700 dark:fill-zinc-200" fontWeight="600">x²</text>

        {/* 右边 q·x */}
        <rect x={pad + X} y={pad} width={Q} height={X} fill="#f472b655" stroke="#f472b6" strokeWidth={1.6} />
        <text x={pad + X + Q / 2} y={pad + X / 2 + 5} textAnchor="middle" fontSize={13} className="fill-zinc-700 dark:fill-zinc-200" fontWeight="600">{q}x</text>

        {/* 下边 p·x */}
        <rect x={pad} y={pad + X} width={X} height={P} fill="#f472b655" stroke="#f472b6" strokeWidth={1.6} />
        <text x={pad + X / 2} y={pad + X + P / 2 + 5} textAnchor="middle" fontSize={13} className="fill-zinc-700 dark:fill-zinc-200" fontWeight="600">{p}x</text>

        {/* 右下 pq */}
        <rect x={pad + X} y={pad + X} width={Q} height={P} fill="#34d39955" stroke="#34d399" strokeWidth={1.6} />
        <text x={pad + X + Q / 2} y={pad + X + P / 2 + 5} textAnchor="middle" fontSize={12} className="fill-zinc-700 dark:fill-zinc-200" fontWeight="600">{p * q}</text>

        {/* 边长 */}
        <text x={pad + X / 2} y={pad - 20} textAnchor="middle" fontSize={12} className="fill-zinc-500">x</text>
        <text x={pad + X + Q / 2} y={pad - 20} textAnchor="middle" fontSize={12} className="fill-zinc-500">{q}</text>
        <text x={pad + (X + Q) / 2} y={pad - 4} textAnchor="middle" fontSize={12} fill="#f472b6" fontWeight="600">宽 = x + {q}</text>
        <text x={pad - 16} y={pad + X / 2 + 4} textAnchor="middle" fontSize={12} className="fill-zinc-500">x</text>
        <text x={pad - 16} y={pad + X + P / 2 + 4} textAnchor="middle" fontSize={12} className="fill-zinc-500">{p}</text>
        <text x={pad + X + Q + 8} y={pad + (X + P) / 2} fontSize={12} fill="#f472b6" fontWeight="600">高 = x + {p}</text>
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        四块面积加起来是 <TeX math={`x^2+${p + q}x+${p * q}`} />，
        而整个长方形是 <TeX math={`(x+${p})(x+${q})`} />——同一块地，两种说法。
      </p>
    </VizPanel>
  );
}

/** 沙盒二：零因子律 —— 只有积的形式才能解方程 */
function ZeroProductSandbox() {
  const [mode, setMode] = useState<"sum" | "product">("sum");
  const xs = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  // (x+1)(x-3) = x²-2x-3
  const val = (x: number) => (x + 1) * (x - 3);

  return (
    <VizPanel
      title="动手操作：为什么非要变成「积」不可"
      onReset={() => setMode("sum")}
      controls={
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setMode("sum")}
            className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
              mode === "sum" ? "border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400" : "border-zinc-200 dark:border-zinc-800"
            }`}
          >
            和的形式 x²−2x−3
          </button>
          <button
            onClick={() => setMode("product")}
            className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
              mode === "product" ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "border-zinc-200 dark:border-zinc-800"
            }`}
          >
            积的形式 (x+1)(x−3)
          </button>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="mx-auto text-center text-sm border-collapse">
          <tbody>
            <tr className="text-zinc-500">
              <td className="px-2 py-1.5">x</td>
              {xs.map((x) => (
                <td key={x} className="px-2.5 py-1.5">{x}</td>
              ))}
            </tr>
            {mode === "sum" ? (
              <tr>
                <td className="px-2 py-1.5 text-zinc-500 whitespace-nowrap">x²−2x−3</td>
                {xs.map((x) => (
                  <td
                    key={x}
                    className={`px-2.5 py-1.5 border border-zinc-200 dark:border-zinc-800 ${val(x) === 0 ? "bg-emerald-500/20 font-bold" : ""}`}
                  >
                    {val(x)}
                  </td>
                ))}
              </tr>
            ) : (
              <>
                <tr>
                  <td className="px-2 py-1.5 text-zinc-500 whitespace-nowrap">x+1</td>
                  {xs.map((x) => (
                    <td key={x} className={`px-2.5 py-1.5 border border-zinc-200 dark:border-zinc-800 ${x + 1 === 0 ? "bg-emerald-500/25 font-bold" : ""}`}>
                      {x + 1}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-2 py-1.5 text-zinc-500 whitespace-nowrap">x−3</td>
                  {xs.map((x) => (
                    <td key={x} className={`px-2.5 py-1.5 border border-zinc-200 dark:border-zinc-800 ${x - 3 === 0 ? "bg-emerald-500/25 font-bold" : ""}`}>
                      {x - 3}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-2 py-1.5 text-zinc-500 whitespace-nowrap">乘积</td>
                  {xs.map((x) => (
                    <td key={x} className={`px-2.5 py-1.5 border border-zinc-200 dark:border-zinc-800 ${val(x) === 0 ? "bg-emerald-500/20 font-bold" : ""}`}>
                      {val(x)}
                    </td>
                  ))}
                </tr>
              </>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-center text-zinc-600 dark:text-zinc-400">
        {mode === "sum"
          ? "看「和」的这一行：你只能一个一个试，试到 −1 和 3 才碰巧撞上 0。没有任何线索告诉你答案在哪。"
          : "看「积」：乘积为 0，只可能是某个因子为 0。x+1=0 给出 x=−1，x−3=0 给出 x=3。答案是被「读」出来的，不是试出来的。"}
      </p>
    </VizPanel>
  );
}

export default function Factoring() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          上一页学的是<b>展开</b>：把 <TeX math="(x+2)(x+3)" /> 乘开成{" "}
          <TeX math="x^2+5x+6" />。因式分解就是<b>倒着走回去</b>。
        </p>
        <p>
          听起来像是白折腾——好不容易展开了，为什么又要变回去？
          因为整个初中代数里，有一件事<b>只有「积」的形式才办得到</b>：
        </p>
        <TeX block math="AB=0\ \Longrightarrow\ A=0\ \text{或}\ B=0." />
        <p>
          这条叫<b>零因子律</b>。两个数相乘等于 0，其中必有一个是 0——
          这是常识，但它是解方程<b>唯一</b>的入口。
          反过来，<TeX math="A+B=0" /> 什么也推不出来（<TeX math="3+(-3)=0" />，
          可 3 和 −3 都不是 0）。
        </p>
        <p>
          所以因式分解不是技巧，是<b>把问题翻译成唯一能解的形式</b>。
          除此之外它还负责：约分（分式那一页要用）、化简、求最值。
        </p>
      </Section>

      <Section title="核心沙盒：拼长方形就是在做因式分解">
        <p>
          <TeX math="x^2+5x+6" /> 能不能拼成一个长方形？拖动下面的 p 和 q 试试：
        </p>
        <AreaFactorSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 p 和 q 调成 2 和 3，看中间的式子变成{" "}
          <TeX math="x^2+5x+6=(x+2)(x+3)" />。
          注意<b>常数项是 p×q，一次项系数是 p+q</b>——
          这就是「十字相乘」要找的那两个数：<b>积等于常数项，和等于一次项系数</b>。
        </p>
        <p>
          再试：p=1、q=5 时常数项是 5、一次项是 6；p=2、q=4 时常数项 8、一次项 6。
          <b>同样是一次项 6，常数项不同，拆法就完全不同。</b>
        </p>
      </Section>

      <Section title="关键直觉：四种方法，按顺序试">
        <p>拿到一个式子，永远按这个顺序走，不要跳步：</p>
        <p>
          <b>① 提公因式（一定先做）。</b>看看每一项有没有共同的因子——
          数字的公因数、字母的最低次幂，一起提出来。
        </p>
        <TeX block math="6x^{3}-9x^{2}=3x^{2}(2x-3)." />
        <p className="text-sm text-zinc-500">
          漏提公因式是最常见的失分点。比如 <TeX math="2x^2-8" />，
          有人直接说「不是平方差」，其实先提 2 得 <TeX math="2(x^2-4)=2(x+2)(x-2)" />。
        </p>
        <p>
          <b>② 公式法。</b>提完之后，看剩下的部分像不像那两个公式：
        </p>
        <TeX block math="a^{2}-b^{2}=(a+b)(a-b),\qquad a^{2}\pm2ab+b^{2}=(a\pm b)^{2}." />
        <p className="text-sm text-zinc-500">
          识别技巧：<b>两项</b>且都是完全平方、中间是减号 → 平方差；
          <b>三项</b>且首末都是完全平方、中间项等于 <TeX math="2\sqrt{\text{首}}\sqrt{\text{末}}" /> → 完全平方。
        </p>
        <p>
          <b>③ 十字相乘（针对 <TeX math="x^2+bx+c" />）。</b>
          找两个数，<b>积是 c，和是 b</b>。这两个数就是沙盒里的 p 和 q。
        </p>
        <TeX block math="x^{2}-x-6:\quad \text{积}=-6,\ \text{和}=-1\ \Rightarrow\ -3\ \text{和}\ 2\ \Rightarrow\ (x-3)(x+2)." />
        <p className="text-sm text-zinc-500">
          <b>先看积的符号</b>：c 为正，两数同号（同为 b 的符号）；
          c 为负，两数异号（绝对值大的那个跟 b 同号）。这一条能砍掉一半的试错。
        </p>
        <p>
          <b>④ 分组分解（四项及以上）。</b>两两配对，各自提公因式，
          如果配对后冒出<b>相同的括号</b>，就成功了：
        </p>
        <TeX block math="ax+ay+bx+by=a(x+y)+b(x+y)=(a+b)(x+y)." />
      </Section>

      <Section title="动手操作：亲眼看「和」与「积」的差别">
        <p>
          下面这张表把 <TeX math="x^2-2x-3" /> 的两种形式并排放着。
          切换一下，看看哪种形式能让你<b>一眼看出</b>什么时候等于 0：
        </p>
        <ZeroProductSandbox />
        <p className="text-sm text-zinc-500">
          试试：先看「和的形式」——你能预测 <TeX math="x=7" /> 时是不是 0 吗？
          只能算。再看「积的形式」——不用算你也知道，
          除非 <TeX math="x=-1" /> 或 <TeX math="x=3" />，否则两个因子都不是 0，
          乘积就不可能是 0。
        </p>
        <p>
          <b>这就是因式分解的全部意义</b>：它把「碰运气找答案」变成了「直接读出答案」。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="x² + 4 能不能分解？"
          hint="试试平方差公式——它要求中间是减号。有没有两个实数，积是 4、和是 0？"
        >
          <b>在实数范围内不能。</b>
          <p className="mt-2">
            平方差要的是 <TeX math="a^2-b^2" />，这里是<b>加号</b>，套不上。
            用十字相乘也不行：要找两个数积为 4、和为 0，
            那得是 <TeX math="2" /> 和 <TeX math="-2" />，可它们的积是 <TeX math="-4" /> 不是 4。
          </p>
          <p className="mt-2">
            事实上 <TeX math="x^2+4" /> 对任何实数 x 都 <TeX math="\ge4>0" />，
            永远不等于 0，所以它<b>不可能</b>写成 <TeX math="(x-r)(x-s)" /> 的形式
            （那样的话 <TeX math="x=r" /> 时就等于 0 了）。
          </p>
          <p className="mt-2">
            <b>但换个数域就能分解了。</b>高中学复数以后，
            <TeX math="x^2+4=(x+2i)(x-2i)" />。
            「能不能分解」这句话，必须先说清楚<b>在哪个范围里</b>——
            这是初中最容易被忽略的一句前提。
          </p>
        </Reveal>
        <Reveal
          question="x⁴ − 1 能分解到什么程度？"
          hint="先把 x⁴ 看成 (x²)²，用一次平方差。然后别停——看看得到的括号里还能不能再用一次。"
        >
          <TeX block math="x^{4}-1=(x^{2})^{2}-1^{2}=(x^{2}+1)(x^{2}-1)=(x^{2}+1)(x+1)(x-1)." />
          <p>
            关键是<b>用完一次公式要回头再看一遍</b>：
            <TeX math="x^2-1" /> 还能再拆，<TeX math="x^2+1" /> 在实数范围内不能。
          </p>
          <p className="mt-2">
            「<b>分解要进行到不能再分为止</b>」是这一章的硬性要求。
            很多人在第一步就交卷，丢的分正在这里。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「x² − 4x = 0，两边同时除以 x，得 x − 4 = 0，所以 x = 4」">
          <b>丢了一个根。</b>两边除以 x 的前提是 <TeX math="x\ne0" />，
          可 <TeX math="x=0" /> 恰恰是一个解（代进去 <TeX math="0-0=0" /> 成立）。
          <p className="mt-2">正确做法是因式分解，绝不做除法：</p>
          <TeX block math="x^{2}-4x=0\ \Rightarrow\ x(x-4)=0\ \Rightarrow\ x=0\ \text{或}\ x=4." />
          <p className="mt-2">
            <b>解方程时永远不要两边除以一个含未知数的式子</b>——
            那个式子可能等于 0，你会悄悄弄丢一个解。
            要除，先讨论；能分解，就分解。
          </p>
        </Misconception>
        <Misconception wrong="「因式分解就是把式子变短」">
          分解的结果不一定短，甚至常常更长：
          <TeX math="x^2-1" /> 是 3 个字符，<TeX math="(x+1)(x-1)" /> 更长。
          <p className="mt-2">
            分解追求的<b>不是短，是「变成积」</b>。
            因为只有积的形式才能用零因子律、才能约分。
            判断一次分解做得对不对，标准只有两条：
            <b>乘回去等于原式</b>，以及<b>每个因子都不能再分</b>。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              <TeX math="3x^2-12" /> 分解到底等于？
            </>
          }
          options={[
            { text: <TeX math="3(x^2-4)" />, correct: false, explain: "公因式提对了，但没分解完——括号里的 x²−4 还是平方差，能继续拆。" },
            { text: <TeX math="3(x+2)(x-2)" />, correct: true, explain: "先提公因式 3，再对 x²−4 用平方差。两步都做到了，每个因子也都不能再分。" },
            { text: <TeX math="(3x+6)(x-2)" />, correct: false, explain: "乘开确实等于原式，但第一个括号里还能提出 3，没有分解到底。标准写法要把数字因子提到最前面。" },
          ]}
        />
        <Quiz
          question={
            <>
              解方程 <TeX math="(x-2)(x+5)=0" />，x 等于？
            </>
          }
          options={[
            { text: "x = 2", correct: false, explain: "只找到一半。零因子律说「必有一个为 0」，两个因子都要各自令为 0 试一遍。" },
            { text: "x = 2 或 x = −5", correct: true, explain: "对。x−2=0 给 x=2，x+5=0 给 x=−5。注意 x+5=0 解出来是 −5，符号别弄反。" },
            { text: "x = −2 或 x = 5", correct: false, explain: "符号反了。让 x−2 等于 0 需要 x=2（不是 −2），让 x+5 等于 0 需要 x=−5。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          因式分解是初中代数的<b>枢纽</b>。它直接支撑三件事：
          <b>分式的约分</b>（下面的分式那一页，不会分解就没法约分）、
          <b>一元二次方程的解法</b>（三种解法里最快的一种）、
          以及<b>二次函数与 x 轴的交点</b>（分解出的两个根就是抛物线的两个零点）。
        </p>
        <p>
          往上走，高中的三角恒等变换、数列裂项求和，
          大学的多项式环、伽罗瓦理论，都是同一个动作的延伸：
          <b>把一个复杂对象拆成不能再拆的零件</b>。
          质因数分解拆的是整数，因式分解拆的是多项式，
          它们在数学里是同一件事的两个版本。
        </p>
      </Section>
    </>
  );
}
