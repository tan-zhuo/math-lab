import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：天平 —— 两边同时做一样的事 */
function BalanceSandbox() {
  const [step, setStep] = useState(0);
  // 3x + 2 = 11
  const steps = [
    { left: "3x+2", right: "11", note: "天平平衡：左边 3 个盒子加 2 个砝码，右边 11 个砝码。", lx: 3, lc: 2, r: 11 },
    { left: "3x", right: "9", note: "两边同时拿掉 2 个砝码——天平还是平的。", lx: 3, lc: 0, r: 9 },
    { left: "x", right: "3", note: "两边同时变成三分之一——天平仍然平。x 站出来了。", lx: 1, lc: 0, r: 3 },
  ];
  const s = steps[step];

  const Box = ({ x, y }: { x: number; y: number }) => (
    <rect x={x} y={y} width={26} height={26} rx={4} fill="#818cf8" stroke="#6366f1" strokeWidth={1.4} />
  );
  const Weight = ({ x, y }: { x: number; y: number }) => (
    <circle cx={x + 9} cy={y + 13} r={9} fill="#facc15" />
  );

  return (
    <VizPanel
      title="核心沙盒：解方程就是保持天平平衡"
      onReset={() => setStep(0)}
      controls={
        <div className="flex gap-2">
          {["① 原方程", "② 两边减 2", "③ 两边除以 3"].map((t, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                step === i
                  ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                  : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      }
    >
      <svg viewBox="0 0 420 200" className="w-full select-none">
        {/* 支架 */}
        <polygon points="210,150 195,180 225,180" className="fill-zinc-400 dark:fill-zinc-600" />
        <line x1={60} y1={110} x2={360} y2={110} className="stroke-zinc-500" strokeWidth={3} />
        <line x1={210} y1={110} x2={210} y2={150} className="stroke-zinc-500" strokeWidth={3} />
        {/* 左盘 */}
        <line x1={110} y1={110} x2={110} y2={128} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.6} />
        <rect x={50} y={128} width={120} height={5} rx={2} className="fill-zinc-400 dark:fill-zinc-600" />
        {/* 右盘 */}
        <line x1={310} y1={110} x2={310} y2={128} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.6} />
        <rect x={250} y={128} width={120} height={5} rx={2} className="fill-zinc-400 dark:fill-zinc-600" />

        {/* 左边的盒子和砝码 */}
        {Array.from({ length: s.lx }, (_, i) => (
          <Box key={`b${i}`} x={56 + i * 30} y={98} />
        ))}
        {Array.from({ length: s.lc }, (_, i) => (
          <Weight key={`w${i}`} x={56 + s.lx * 30 + i * 22} y={98} />
        ))}
        {/* 右边砝码 */}
        {Array.from({ length: s.r }, (_, i) => (
          <Weight key={`r${i}`} x={252 + (i % 6) * 20} y={92 + Math.floor(i / 6) * 22} />
        ))}

        <text x={60} y={172} fontSize={15} className="fill-zinc-700 dark:fill-zinc-200" fontWeight="600">
          {s.left}
        </text>
        <text x={205} y={172} fontSize={15} className="fill-zinc-500">=</text>
        <text x={250} y={172} fontSize={15} className="fill-zinc-700 dark:fill-zinc-200" fontWeight="600">
          {s.right}
        </text>
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">{s.note}</p>
      <p className="text-xs text-zinc-500 text-center mt-1">
        蓝方块 = 未知的 x（每个一样重），黄圆 = 1 个单位的砝码
      </p>
    </VizPanel>
  );
}

/** 沙盒二：用字母写出规律 */
function LetterSandbox() {
  const [n, setN] = useState(4);
  const reset = () => setN(4);
  const U = 26;

  return (
    <VizPanel
      title="动手操作：一个式子说完所有情况"
      onReset={reset}
      controls={
        <Slider label="搭几个三角形" value={n} min={1} max={7} step={1} onChange={setN} format={(v) => String(v)} />
      }
    >
      <svg viewBox={`0 0 ${7 * U + 30} 90`} className="w-full select-none">
        {Array.from({ length: n }, (_, i) => (
          <g key={i}>
            <line x1={14 + i * U} y1={70} x2={14 + i * U + U} y2={70} stroke="#818cf8" strokeWidth={3} />
            <line x1={14 + i * U} y1={70} x2={14 + i * U + U / 2} y2={28} stroke="#818cf8" strokeWidth={3} />
            <line x1={14 + i * U + U / 2} y1={28} x2={14 + i * U + U} y2={70} stroke="#818cf8" strokeWidth={3} />
          </g>
        ))}
        <text x={14} y={88} fontSize={11} className="fill-zinc-500">
          每个三角形单独搭，用 3 根小棒
        </text>
      </svg>
      <div className="mt-2 overflow-x-auto">
        <table className="mx-auto text-sm border-collapse">
          <tbody>
            <tr className="text-zinc-500">
              <td className="px-3 py-1">三角形个数</td>
              {[1, 2, 3, 4, 5].map((k) => (
                <td key={k} className={`px-3 py-1 ${k === n ? "text-indigo-600 dark:text-indigo-400 font-bold" : ""}`}>{k}</td>
              ))}
              <td className="px-3 py-1">…</td>
              <td className="px-3 py-1 font-bold">n</td>
            </tr>
            <tr>
              <td className="px-3 py-1 text-zinc-500">要几根小棒</td>
              {[1, 2, 3, 4, 5].map((k) => (
                <td key={k} className={`px-3 py-1 font-mono ${k === n ? "text-indigo-600 dark:text-indigo-400 font-bold" : ""}`}>{3 * k}</td>
              ))}
              <td className="px-3 py-1">…</td>
              <td className="px-3 py-1 font-mono font-bold">3n</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-center text-zinc-600 dark:text-zinc-400">
        搭 {n} 个三角形要 <b>{3 * n}</b> 根小棒。
        不管搭几个，一个式子 <TeX math="3n" /> 就<b>全说完了</b>。
      </p>
      <p className="text-xs text-zinc-500 text-center mt-1">
        换个搭法规律就变了：如果让相邻的三角形<b>共用一条边</b>连成一排，
        答案会变成 <TeX math="2n+1" />。<b>所以列式之前一定要先看清是怎么搭的。</b>
      </p>
    </VizPanel>
  );
}

export default function SimpleEquations() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          以前做应用题，你的思路是「<b>先算什么、再算什么</b>」——
          一步一步往前推，最后算出答案。这叫<b>算术方法</b>。
        </p>
        <p>
          可有些题这样推不动。比如：
        </p>
        <p className="pl-4 border-l-2 border-indigo-400 text-zinc-600 dark:text-zinc-400">
          小明买了 3 本同样的笔记本，又付了 2 元包装费，一共花了 11 元。
          一本笔记本多少钱？
        </p>
        <p>
          正着推的话，第一步该算什么？<b>你不知道笔记本多少钱，什么也算不了。</b>
        </p>
        <p>
          <b>方程的办法是：先给不知道的数起个名字。</b>
          就叫它 <TeX math="x" />。然后按题目的意思，
          把关系<b>原样写下来</b>：
        </p>
        <TeX block math="3x+2=11." />
        <p>
          <b>这就是方程最大的价值</b>：你不需要先想出答案，
          只需要把已知的关系翻译成式子，剩下的交给固定的步骤。
          <b>从「想办法算」变成「照着翻译」。</b>
        </p>
      </Section>

      <Section title="核心沙盒：天平">
        <p>
          等号 <TeX math="=" /> 不是「答案是」，而是<b>「两边一样重」</b>。
          把方程画成天平，解方程的每一步就都有了意义：
        </p>
        <BalanceSandbox />
        <p className="text-sm text-zinc-500">
          试试：点 ① ② ③ 走一遍。<b>每一步都是「两边同时做一样的事」</b>，
          所以天平始终是平的，等式也始终成立。
        </p>
        <p>
          <b>等式的两条性质</b>（就是天平的两条规矩）：
        </p>
        <p className="pl-4">
          ① 两边<b>同时加上或减去</b>同一个数，等式仍成立。<br />
          ② 两边<b>同时乘或除以</b>同一个数（0 除外），等式仍成立。
        </p>
        <p>
          解方程的目标只有一个：<b>让 x 单独站在一边</b>。
          所以看到 x 旁边有什么，就用<b>相反的运算</b>把它请走：
        </p>
        <p className="pl-4 text-sm">
          加了 2 → 两边<b>减</b> 2<br />
          乘了 3 → 两边<b>除以</b> 3<br />
          减了 5 → 两边<b>加</b> 5
        </p>
        <p className="text-sm text-zinc-500">
          <b>顺序：先处理加减，再处理乘除</b>——和运算顺序正好反过来
          （因为你是在「拆」，要从最外层拆起）。
        </p>
      </Section>

      <Section title="动手操作：用字母把规律写下来">
        <p>
          方程之前还有一步：<b>用字母表示数</b>。它本身就很有用：
        </p>
        <LetterSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖动滑块。搭 1 个三角形要 3 根，2 个要 6 根……
          <b>一个式子 <TeX math="3n" /> 就把所有情况说完了</b>，
          包括你没画出来的第 100 个。
        </p>
        <p>
          这就是字母的力量：<b>它一次性代表了无穷多种情况</b>。
        </p>
        <p>
          写含字母的式子时有几条约定：
        </p>
        <p className="pl-4 text-sm">
          <TeX math="3\times n" /> 写成 <TeX math="3n" />（乘号省略，数字在前）<br />
          <TeX math="1\times a" /> 写成 <TeX math="a" />（1 不写）<br />
          <TeX math="a\times a" /> 写成 <TeX math="a^2" />（读作「a 的平方」）<br />
          <TeX math="a\div3" /> 写成 <TeX math="\frac a3" />（除号写成分数线）
        </p>
        <p className="text-sm text-zinc-500">
          注意 <TeX math="2a" /> 和 <TeX math="a^2" /> 完全不同：
          前者是「两个 a 相加」，后者是「两个 a 相乘」。
          <TeX math="a=3" /> 时前者是 6，后者是 9。
        </p>
      </Section>

      <Section title="关键直觉：列方程的三步">
        <p>
          解方程是机械活，<b>难的是列方程</b>。三步走：
        </p>
        <p>
          <b>① 设：</b>把要求的那个量设为 x，<b>写清单位</b>。
        </p>
        <p className="pl-4 text-sm text-zinc-500">
          「设一本笔记本 x 元」——不要只写「设 x」。
        </p>
        <p>
          <b>② 列：</b>在题目里找一句<b>能写成等式</b>的话。
        </p>
        <p className="pl-4 text-sm text-zinc-500">
          「一共花了 11 元」→ <TeX math="3x+2=11" />。
          <b>找等量关系是全题的关键</b>：常见的有「总数 = 各部分之和」
          「原有 − 用掉 = 剩下」「速度 × 时间 = 路程」「单价 × 数量 = 总价」。
        </p>
        <p>
          <b>③ 解并检验：</b>解出来，然后<b>代回原题</b>看合不合理。
        </p>
        <p className="pl-4 text-sm text-zinc-500">
          <TeX math="x=3" />：3 本笔记本 9 元，加包装费 2 元，一共 11 元 ✓
        </p>
        <p>
          <b>检验必须代回「原题的话」，不是代回你列的方程</b>——
          万一方程列错了，代回方程照样成立，错误就发现不了。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="妈妈今年 35 岁，比小明年龄的 3 倍少 4 岁。小明几岁？用方程做，再用算术方法做，比一比。"
          hint="「比小明年龄的 3 倍少 4 岁」——把这句话原样翻译成式子。"
        >
          <b>方程法：</b>设小明 x 岁。
          <TeX block math="3x-4=35\ \Rightarrow\ 3x=39\ \Rightarrow\ x=13." />
          <p>
            <b>算术法：</b>妈妈的年龄比 3 倍少 4，
            所以 3 倍就是 <TeX math="35+4=39" />，小明是 <TeX math="39\div3=13" /> 岁。
          </p>
          <p className="mt-2">
            <b>两种方法一样快，但思考方向完全相反：</b>
          </p>
          <p className="mt-2 pl-4 text-sm">
            算术法要<b>倒着想</b>：「少了 4，所以要先加回来」——
            这一步需要动脑筋，容易想反（有人会减 4）。<br />
            方程法是<b>顺着抄</b>：题目说「3 倍少 4」，就写 <TeX math="3x-4" />，
            不用想加还是减。
          </p>
          <p className="mt-2">
            <b>题目越绕，方程的优势越大。</b>
            碰到「比……的几倍还多/少」「先增加后减少」这类句子，
            用方程能省掉大量绕弯子的思考。
          </p>
        </Reveal>
        <Reveal
          question="为什么解方程时不能「两边同时除以 x」？"
          hint="想想 x 有没有可能等于 0。除数能是 0 吗？"
        >
          因为 <b>x 可能等于 0，而 0 不能作除数</b>。
          <p className="mt-2">
            比如解 <TeX math="x^2=3x" />（初中会遇到）。
            如果两边除以 x 得 <TeX math="x=3" />——
            <b>可 <TeX math="x=0" /> 也是答案</b>（代进去 0 = 0 成立），
            被你悄悄弄丢了。
          </p>
          <p className="mt-2">
            <b>安全的做法：只用「加、减、乘、除以一个确定的非零数」这四种动作。</b>
            凡是要除以含 x 的东西，都得先讨论它是不是 0。
          </p>
          <p className="mt-2">
            这条规矩在初中的因式分解、分式方程里会反复强调，
            是那两章最主要的失分点。<b>你现在就把它记住，能省掉以后很多麻烦。</b>
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「等号的意思是『下一步算出来是』」">
          <b>等号的意思是「两边一样」，不是「接下来」。</b>
          <p className="mt-2">
            很多人会写出这样的算式：
            <TeX math="3+5=8\times2=16" />——
            看起来像在记录思考过程，可它说的是「8 等于 16」，<b>是假话</b>。
          </p>
          <p className="mt-2">
            正确写法是分两步：<TeX math="3+5=8" />，然后 <TeX math="8\times2=16" />。
          </p>
          <p className="mt-2">
            <b>这个习惯必须现在改掉。</b>到了初中解方程，
            每一行都是一个等式，等号用错会让整个推理链断掉。
            <b>写下等号之前，问一句：左右两边真的一样大吗？</b>
          </p>
        </Misconception>
        <Misconception wrong="「x 只能表示一个具体的数字」">
          <b>字母有三种不同的用法，要分清。</b>
          <p className="mt-2">
            <b>① 未知数</b>：<TeX math="3x+2=11" /> 里的 x 是一个<b>确定但还不知道</b>的数，
            解出来就是 3。<br />
            <b>② 变量</b>：<TeX math="3n" /> 里的 n 可以是任何数，
            它代表「所有情况」。<br />
            <b>③ 公式里的量</b>：<TeX math="S=ab" /> 里的 a、b 代表「随便一个长方形的长和宽」。
          </p>
          <p className="mt-2">
            <b>同一个字母，在不同场合意思不同。</b>
            看到字母先问：它是「等着被解出来的」，
            还是「代表所有可能」的？
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              解方程 <TeX math="5x-8=27" />，x 等于？
            </>
          }
          options={[
            { text: "x = 7", correct: true, explain: "两边加 8 得 5x = 35，两边除以 5 得 x = 7。检验：5×7−8 = 35−8 = 27 ✓" },
            { text: "x = 3.8", correct: false, explain: "这像是先除以 5 再减 8（27÷5−8 之类）。要先处理加减，把 −8 请走，最后才处理乘除。" },
            { text: "x = 4.6", correct: false, explain: "这是 (27−8)÷5 的结果——把加号弄成了减号。x 那边是「减 8」，要请走它就得「加 8」。" },
          ]}
        />
        <Quiz
          question={
            <>
              一支笔 x 元，一个本子比笔贵 3 元。买 2 支笔和 1 个本子一共花的钱是？
            </>
          }
          options={[
            { text: <TeX math="2x+3" />, correct: false, explain: "本子是「x+3」元不是「3」元。这个式子只算了 2 支笔加 3 元，漏了本子本身的价钱。" },
            { text: <TeX math="3x+3" />, correct: true, explain: "2 支笔 = 2x，1 个本子 = x+3，合计 2x + (x+3) = 3x+3。" },
            { text: <TeX math="2(x+3)" />, correct: false, explain: "这算的是「两个本子」的钱。题目是 2 支笔 + 1 个本子，笔和本子的数量不一样，不能一起乘 2。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          这一页你迈出了从<b>算术</b>到<b>代数</b>的第一步。
          区别只有一句话：算术是「用已知求未知」，
          代数是「<b>先把未知当已知用</b>，最后再解出来」。
        </p>
        <p>
          初中会把这件事全面展开：<b>用字母代替数</b>会变成整式运算，
          <b>方程</b>会从一元一次长到二元一次方程组、一元二次方程，
          解法还是那两条天平性质，一步没多。
        </p>
        <p>
          再往上，「<b>把问题翻译成方程</b>」这个动作是全部应用数学的核心。
          物理里的公式、经济里的模型、程序里的算法，
          第一步永远是：给不知道的东西起个名字，
          把已知的关系写下来。
        </p>
        <p>
          <b>你今天在天平上做的事，和工程师用计算机解一万个未知数的方程组，
          是同一件事。</b>
        </p>
      </Section>
    </>
  );
}
