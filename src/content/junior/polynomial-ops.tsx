import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：(a+b)² 的面积拼图 —— 大正方形被切成四块 */
function SquareSandbox() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  const [show, setShow] = useState(true);
  const reset = () => {
    setA(3);
    setB(2);
    setShow(true);
  };

  const U = 34; // 每单位多少像素
  const A = a * U;
  const B = b * U;
  const pad = 40;
  const W = pad + A + B + 30;
  const H = pad + A + B + 30;

  return (
    <VizPanel
      title="核心沙盒：为什么 (a+b)² 不等于 a²+b²"
      onReset={reset}
      controls={
        <>
          <Slider label="a" value={a} min={1} max={5} step={0.5} onChange={setA} format={(v) => v.toFixed(1)} />
          <Slider label="b" value={b} min={0.5} max={4} step={0.5} onChange={setB} format={(v) => v.toFixed(1)} />
          <button
            onClick={() => setShow((v) => !v)}
            className="text-sm px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
          >
            {show ? "隐藏两块 ab" : "显示两块 ab"}
          </button>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full select-none">
        {/* a² */}
        <rect x={pad} y={pad} width={A} height={A} fill="#818cf855" stroke="#818cf8" strokeWidth={1.6} />
        <text x={pad + A / 2} y={pad + A / 2 + 5} textAnchor="middle" fontSize={15} className="fill-zinc-700 dark:fill-zinc-200" fontWeight="600">
          a²
        </text>

        {/* 右上 ab */}
        <rect x={pad + A} y={pad} width={B} height={A} fill={show ? "#f472b655" : "transparent"} stroke={show ? "#f472b6" : "#71717a"} strokeWidth={1.6} strokeDasharray={show ? undefined : "4 4"} />
        {show && (
          <text x={pad + A + B / 2} y={pad + A / 2 + 5} textAnchor="middle" fontSize={14} className="fill-zinc-700 dark:fill-zinc-200" fontWeight="600">
            ab
          </text>
        )}

        {/* 左下 ab */}
        <rect x={pad} y={pad + A} width={A} height={B} fill={show ? "#f472b655" : "transparent"} stroke={show ? "#f472b6" : "#71717a"} strokeWidth={1.6} strokeDasharray={show ? undefined : "4 4"} />
        {show && (
          <text x={pad + A / 2} y={pad + A + B / 2 + 5} textAnchor="middle" fontSize={14} className="fill-zinc-700 dark:fill-zinc-200" fontWeight="600">
            ab
          </text>
        )}

        {/* b² */}
        <rect x={pad + A} y={pad + A} width={B} height={B} fill="#34d39955" stroke="#34d399" strokeWidth={1.6} />
        <text x={pad + A + B / 2} y={pad + A + B / 2 + 5} textAnchor="middle" fontSize={13} className="fill-zinc-700 dark:fill-zinc-200" fontWeight="600">
          b²
        </text>

        {/* 边长标注 */}
        <text x={pad + A / 2} y={pad - 12} textAnchor="middle" fontSize={12} className="fill-zinc-500">a</text>
        <text x={pad + A + B / 2} y={pad - 12} textAnchor="middle" fontSize={12} className="fill-zinc-500">b</text>
        <text x={pad - 14} y={pad + A / 2 + 4} textAnchor="middle" fontSize={12} className="fill-zinc-500">a</text>
        <text x={pad - 14} y={pad + A + B / 2 + 4} textAnchor="middle" fontSize={12} className="fill-zinc-500">b</text>
      </svg>

      <div className="mt-3 text-sm font-mono text-center text-zinc-600 dark:text-zinc-400">
        <TeX math={`(${a}+${b})^2 = ${((a + b) ** 2).toFixed(2)}`} />
        <span className="mx-2 text-zinc-400">vs</span>
        <TeX math={`a^2+b^2 = ${(a * a + b * b).toFixed(2)}`} />
        <span className="mx-2 text-zinc-400">差</span>
        <TeX math={`2ab = ${(2 * a * b).toFixed(2)}`} />
      </div>
    </VizPanel>
  );
}

/** 沙盒二：平方差 —— 切掉一个小正方形，剪一刀拼成长方形 */
function DiffSquareSandbox() {
  const [step, setStep] = useState(0); // 0 原图 1 剪开 2 拼好
  const a = 5;
  const b = 2;
  const U = 40;
  const A = a * U;
  const B = b * U;
  const pad = 30;

  return (
    <VizPanel
      title="动手操作：a² − b² 剪一刀就变成长方形"
      onReset={() => setStep(0)}
      controls={
        <div className="flex gap-2 flex-wrap">
          {["① 挖掉 b²", "② 剪一刀", "③ 拼起来"].map((t, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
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
      <svg viewBox={`0 0 ${pad * 2 + A + 60} ${pad * 2 + A}`} className="w-full select-none">
        {step < 2 ? (
          <>
            {/* 上块：宽 a、高 a−b */}
            <rect x={pad} y={pad} width={A} height={A - B} fill="#818cf855" stroke="#818cf8" strokeWidth={1.8} />
            {/* 下块：宽 a−b、高 b（右侧 b×b 被挖掉） */}
            <rect
              x={pad + (step === 1 ? 0 : 0)}
              y={pad + (A - B) + (step === 1 ? 8 : 0)}
              width={A - B}
              height={B}
              fill="#34d39955"
              stroke="#34d399"
              strokeWidth={1.8}
            />
            {/* 挖掉的洞 */}
            <rect x={pad + A - B} y={pad + A - B} width={B} height={B} fill="none" className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.4} strokeDasharray="5 4" />
            <text x={pad + A - B / 2} y={pad + A - B / 2 + 4} textAnchor="middle" fontSize={12} className="fill-zinc-500">
              挖掉 b²
            </text>
          </>
        ) : (
          <>
            {/* 拼好：宽 a+b、高 a−b */}
            <rect x={pad} y={pad + 30} width={A} height={A - B} fill="#818cf855" stroke="#818cf8" strokeWidth={1.8} />
            <rect x={pad + A} y={pad + 30} width={B} height={A - B} fill="#34d39955" stroke="#34d399" strokeWidth={1.8} />
            <text x={pad + (A + B) / 2} y={pad + 22} textAnchor="middle" fontSize={13} className="fill-zinc-500">
              宽 = a + b
            </text>
            <text x={pad + A + B + 16} y={pad + 30 + (A - B) / 2} fontSize={13} className="fill-zinc-500">
              高 = a − b
            </text>
          </>
        )}
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        {step === 0 && "从边长 a 的正方形里，挖掉一个边长 b 的小正方形，剩下的面积就是 a² − b²。"}
        {step === 1 && "沿着虚线把剩下的部分剪成两块：一块 a×(a−b)，一块 (a−b)×b。"}
        {step === 2 && "把绿色那块转 90° 接到右边——正好拼成一个 (a+b) × (a−b) 的长方形。"}
      </p>
    </VizPanel>
  );
}

export default function PolynomialOps() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          上一页你学会了用 <TeX math="x" /> 代表还不知道的数。可光会写还不够——
          真正做题时你要把带字母的式子<b>算下去</b>：合并、展开、化简。
          这些带字母的算式就叫<b>整式</b>。
        </p>
        <p>
          整式运算的规则和数字完全一样（加法交换律、分配律照搬），
          只有一条新规矩：<b>只有同类项才能合并</b>。
          <TeX math="3x+2x=5x" /> 可以，<TeX math="3x+2y" /> 就只能干瞪眼——
          因为 x 和 y 不是同一种东西，就像 3 个苹果加 2 个橘子。
        </p>
        <p>
          这一页真正的重点是<b>两个乘法公式</b>。它们看起来只是展开的特例，
          但因为出现得太频繁，必须练到「看一眼就能反着写回去」——
          下一页的因式分解、后面的一元二次方程、高中的三角恒等变换，全都要用。
        </p>
      </Section>

      <Section title="核心沙盒：把 (a+b)² 画出来">
        <p>
          <TeX math="(a+b)^2" /> 是什么意思？是边长为 <TeX math="a+b" /> 的正方形的面积。
          把这个正方形按 a 和 b 切一刀，它自然裂成<b>四块</b>：
        </p>
        <SquareSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖 a 和 b，看四块的面积怎么变。再点「隐藏两块 ab」——
          <b>剩下的 a² + b² 明显盖不住整个正方形</b>，中间空的那两条正是被漏掉的 2ab。
          把 b 拖到很小，你会发现两块 ab 变得很细，但<b>永远不会消失</b>。
        </p>
        <TeX block math="(a+b)^{2}=a^{2}+2ab+b^{2}" />
        <p>
          同理，<TeX math="(a-b)^2" /> 只是把中间那两条<b>减掉</b>（多减了一次{" "}
          <TeX math="b^2" />，要补回来）：
        </p>
        <TeX block math="(a-b)^{2}=a^{2}-2ab+b^{2}" />
      </Section>

      <Section title="关键直觉：多项式相乘就是「每一项都要握手」">
        <p>
          <TeX math="(a+b)(c+d)" /> 怎么展开？
          把它想成两队人握手：左边队伍是 <TeX math="a,b" />，右边是{" "}
          <TeX math="c,d" />，<b>每个人都要和对面每个人握一次</b>，一共 4 次：
        </p>
        <TeX block math="(a+b)(c+d)=ac+ad+bc+bd" />
        <p>
          这就是分配律用了两次。三项乘三项？<TeX math="3\times3=9" /> 次握手。
          <b>不会漏项的唯一办法是按固定顺序握</b>：左边第一个和右边所有人握完，
          再换左边第二个。
        </p>
        <p>
          <TeX math="(a+b)^2=(a+b)(a+b)" /> 用这个规则展开就是{" "}
          <TeX math="aa+ab+ba+bb=a^2+2ab+b^2" />——
          中间那两次握手（<TeX math="ab" /> 和 <TeX math="ba" />）合并成了{" "}
          <TeX math="2ab" />。这和沙盒里那两块粉色长方形是同一件事。
        </p>
        <p>
          <b>幂的运算</b>也是同一个道理，只不过握的是「几个 a 连乘」：
        </p>
        <TeX block math="a^{m}\cdot a^{n}=a^{m+n},\qquad (a^{m})^{n}=a^{mn},\qquad (ab)^{n}=a^{n}b^{n}." />
        <p>
          第一条：3 个 a 再乘 2 个 a，一共 5 个 a。
          第二条：（3 个 a）重复 2 次，一共 6 个 a。
          <b>数一数有几个 a</b> 就行，不用背。
        </p>
      </Section>

      <Section title="动手操作：平方差公式的剪拼证明">
        <p>
          第二个必背公式是<b>平方差</b>：
        </p>
        <TeX block math="(a+b)(a-b)=a^{2}-b^{2}" />
        <p>
          按握手法展开是 <TeX math="a^2-ab+ba-b^2" />，中间两项刚好抵消。
          但看图更让人信服——它其实是一次剪拼：
        </p>
        <DiffSquareSandbox />
        <p className="text-sm text-zinc-500">
          试试：按 ① ② ③ 走一遍。注意最后拼成的长方形，
          <b>面积没有变</b>（只是换了个形状），所以{" "}
          <TeX math="a^2-b^2" /> 必然等于 <TeX math="(a+b)(a-b)" />。
        </p>
        <p>
          这个公式的威力在于<b>反着用</b>。比如心算 <TeX math="103\times97" />：
        </p>
        <TeX block math="103\times97=(100+3)(100-3)=100^{2}-3^{2}=10000-9=9991." />
        <p>
          再比如 <TeX math="49^2" />：
          <TeX math="(50-1)^2=2500-100+1=2401" />。
          <b>公式不只是用来考试的，它是心算的加速器。</b>
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="(a+b)² = a² + b² 什么时候真的成立？"
          hint="回头看沙盒：那两块 ab 什么时候面积为零？"
        >
          当且仅当 <TeX math="2ab=0" />，也就是 <b>a 和 b 至少有一个是 0</b>。
          换句话说，除了这种退化情形，<TeX math="(a+b)^2" /> <b>永远</b>比{" "}
          <TeX math="a^2+b^2" /> 多出 <TeX math="2ab" />（当 a、b 同号时是多，异号时是少）。
          <p className="mt-2">
            顺带一提：这个「多出来的交叉项」在数学里到处都是。
            高中的向量有 <TeX math="|\vec u+\vec v|^2=|\vec u|^2+2\vec u\cdot\vec v+|\vec v|^2" />，
            只有当两个向量<b>垂直</b>时交叉项才消失——那时它就变成了勾股定理。
          </p>
        </Reveal>
        <Reveal
          question="(a+b)³ 展开是什么？能不能不硬乘就写出来？"
          hint="想想 (a+b)² 已经有了，再乘一次 (a+b)。或者：立方就是边长 a+b 的正方体，它会裂成几块？"
        >
          <TeX block math="(a+b)^{3}=a^{3}+3a^{2}b+3ab^{2}+b^{3}" />
          <p>
            几何上：边长 <TeX math="a+b" /> 的<b>正方体</b>切成 8 块——
            1 块 <TeX math="a^3" />、3 块 <TeX math="a^2b" />、3 块{" "}
            <TeX math="ab^2" />、1 块 <TeX math="b^3" />。
            系数 <b>1, 3, 3, 1</b> 正是「有几块长这样」的个数。
          </p>
          <p className="mt-2">
            平方时系数是 <b>1, 2, 1</b>（四块里有两块 ab），立方是 <b>1, 3, 3, 1</b>，
            四次方是 <b>1, 4, 6, 4, 1</b>……这串数排成三角形就是<b>杨辉三角</b>，
            高中学「二项式定理」时会正式认识它。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「(a+b)² = a² + b²」">
          这是初中头号错误，没有之一。回到沙盒看一眼就明白：
          边长 <TeX math="a+b" /> 的正方形<b>不是</b>由一个 <TeX math="a^2" /> 和一个{" "}
          <TeX math="b^2" /> 拼成的，中间还空着两条 <TeX math="ab" />。
          <p className="mt-2">
            代个数验证最快：<TeX math="a=3,b=4" /> 时{" "}
            <TeX math="(3+4)^2=49" />，而 <TeX math="9+16=25" />。差了 24，
            正是 <TeX math="2\times3\times4" />。
            <b>以后每写完一个公式，代两个具体数字验一遍，五秒钟。</b>
          </p>
        </Misconception>
        <Misconception wrong="「√(a²+b²) = a + b」，或者「(a+b) 的任何运算都能拆开分给 a 和 b」">
          能「拆开分给每一项」的只有<b>加减法和数乘</b>（这叫线性）。
          平方、开方、倒数、平方根、正弦……统统<b>不能</b>拆。
          <p className="mt-2">
            反例：<TeX math="\sqrt{9+16}=\sqrt{25}=5" />，但 <TeX math="3+4=7" />。
            <TeX math="\frac{1}{2+3}=\frac15" />，但 <TeX math="\frac12+\frac13=\frac56" />。
          </p>
          <p className="mt-2">
            记住这句话：<b>「拆开」是特权，不是常态。</b>
            遇到不确定的时候，代具体数字试一次就知道了。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              <TeX math="(2x+3)^2" /> 展开等于？
            </>
          }
          options={[
            { text: <TeX math="4x^2+9" />, correct: false, explain: "漏了交叉项。(a+b)² 永远比 a²+b² 多一个 2ab，这里 2ab = 2·(2x)·3 = 12x。" },
            { text: <TeX math="4x^2+12x+9" />, correct: true, explain: "对。a = 2x 时 a² = 4x²（系数也要平方！），2ab = 12x，b² = 9。" },
            { text: <TeX math="2x^2+12x+9" />, correct: false, explain: "(2x)² 是 4x² 不是 2x²——平方要把系数 2 一起平方。" },
          ]}
        />
        <Quiz
          question={
            <>
              不用计算器，<TeX math="2024\times2026" /> 等于多少？（提示：它们都在 2025 旁边）
            </>
          }
          options={[
            { text: <TeX math="2025^2" />, correct: false, explain: "方向对了，但平方差是「减」：(2025−1)(2025+1) = 2025² − 1，比 2025² 小 1。" },
            { text: <TeX math="2025^2-1=4100624" />, correct: true, explain: "正是平方差反用：2024×2026 = (2025−1)(2025+1) = 2025²−1 = 4100625−1 = 4100624。" },
            { text: <TeX math="2025^2+1" />, correct: false, explain: "两个数一个比 2025 小、一个比它大，乘积一定比 2025² 小（这也是「和固定时相等乘积最大」的又一次体现）。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          这一页给了你两把钥匙：<b>展开</b>（把积变成和）和<b>两个公式</b>。
          下一页<b>因式分解</b>会让你把这两把钥匙<b>反过来插</b>——
          把和变回积。为什么非要变回去？因为解方程时只有一条路可走：
          <TeX math="AB=0" /> 才能推出 <TeX math="A=0" /> 或 <TeX math="B=0" />，
          而和的形式什么也推不出来。
        </p>
        <p>
          再往后，完全平方公式会变成解一元二次方程的<b>配方法</b>、
          变成二次函数找顶点的标准动作、变成高中求最值的基本不等式。
          它是初中代数里复用次数最多的一个式子。
        </p>
      </Section>
    </>
  );
}
