import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：进位加法 —— 满十捆成一捆 */
function CarrySandbox() {
  const [a, setA] = useState(27);
  const [b, setB] = useState(35);
  const [step, setStep] = useState(0);
  const reset = () => {
    setA(27);
    setB(35);
    setStep(0);
  };

  const aOnes = a % 10;
  const bOnes = b % 10;
  const aTens = Math.floor(a / 10);
  const bTens = Math.floor(b / 10);
  const onesSum = aOnes + bOnes;
  const carry = onesSum >= 10 ? 1 : 0;
  const finalOnes = onesSum % 10;
  const tensSum = aTens + bTens + carry;

  const Bundle = ({ x, y, n }: { x: number; y: number; n: number }) => (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={x + i * 13} y={y} width={9} height={34} rx={2} fill="#818cf8" opacity={0.8} />
      ))}
    </g>
  );
  const Ones = ({ x, y, n, color }: { x: number; y: number; n: number; color: string }) => (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={x + (i % 5) * 12} y={y + Math.floor(i / 5) * 12} width={9} height={9} rx={2} fill={color} opacity={0.85} />
      ))}
    </g>
  );

  return (
    <VizPanel
      title="核心沙盒：进位就是「满十捆一捆」"
      onReset={reset}
      controls={
        <>
          <Slider label="第一个数" value={a} min={10} max={49} step={1} onChange={setA} format={(v) => String(v)} />
          <Slider label="第二个数" value={b} min={10} max={49} step={1} onChange={setB} format={(v) => String(v)} />
          <div className="flex gap-2">
            {["① 摆出来", "② 个位相加", "③ 捆起来"].map((t, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                  step === i
                    ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                    : "border-zinc-200 dark:border-zinc-800"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </>
      }
    >
      <svg viewBox="0 0 420 210" className="w-full select-none">
        <text x={20} y={20} fontSize={12} className="fill-zinc-500">十位（捆）</text>
        <text x={250} y={20} fontSize={12} className="fill-zinc-500">个位（散）</text>

        {step === 0 && (
          <>
            <text x={20} y={62} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300">{a}</text>
            <Bundle x={45} y={34} n={aTens} />
            <Ones x={250} y={34} n={aOnes} color="#f472b6" />
            <text x={20} y={122} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300">{b}</text>
            <Bundle x={45} y={94} n={bTens} />
            <Ones x={250} y={94} n={bOnes} color="#34d399" />
          </>
        )}

        {step === 1 && (
          <>
            <Bundle x={45} y={34} n={aTens + bTens} />
            <Ones x={250} y={34} n={aOnes} color="#f472b6" />
            <Ones x={250} y={70} n={bOnes} color="#34d399" />
            <text x={250} y={130} fontSize={13} fill={carry ? "#facc15" : "#71717a"} fontWeight="600">
              个位一共 {onesSum} 个{carry ? "，超过 10 了！" : "，没满 10"}
            </text>
          </>
        )}

        {step === 2 && (
          <>
            <Bundle x={45} y={34} n={aTens + bTens} />
            {carry === 1 && <rect x={45 + (aTens + bTens) * 13} y={34} width={9} height={34} rx={2} fill="#facc15" />}
            <Ones x={250} y={34} n={finalOnes} color="#38bdf8" />
            {carry === 1 && (
              <text x={250} y={100} fontSize={12} fill="#facc15">
                10 个散的捆成 1 捆（黄色），搬到十位去
              </text>
            )}
            <text x={45} y={175} fontSize={16} className="fill-zinc-700 dark:fill-zinc-200" fontWeight="600">
              {tensSum} 捆 + {finalOnes} 个 = {a + b}
            </text>
          </>
        )}
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        <TeX math={`${a}+${b}=${a + b}`} />
      </p>
    </VizPanel>
  );
}

/** 沙盒二：运算律 —— 三条都能看见 */
function LawsSandbox() {
  const [law, setLaw] = useState(0);
  const laws = [
    {
      name: "加法交换律",
      f: "a+b=b+a",
      why: "3 个红积木和 5 个蓝积木放在一起，先数红的还是先数蓝的，总数都是 8。",
      demo: "3+5 = 5+3 = 8",
    },
    {
      name: "加法结合律",
      f: "(a+b)+c=a+(b+c)",
      why: "三堆积木倒在一起，先合并哪两堆都无所谓，最后总数一样。",
      demo: "(2+3)+7 = 2+(3+7) = 12",
    },
    {
      name: "乘法交换律",
      f: "a\\times b=b\\times a",
      why: "3 行 4 列的方块阵，把纸转 90° 就变成 4 行 3 列——方块个数一个没变。",
      demo: "3×4 = 4×3 = 12",
    },
    {
      name: "乘法结合律",
      f: "(a\\times b)\\times c=a\\times(b\\times c)",
      why: "一个 2×3×4 的方块堆，先按层数还是先按排数去乘，方块总数都是 24。",
      demo: "(2×3)×4 = 2×(3×4) = 24",
    },
    {
      name: "乘法分配律",
      f: "a\\times(b+c)=a\\times b+a\\times c",
      why: "一块长 (b+c)、宽 a 的地毯，中间剪一刀分成两块——两块面积加起来等于整块。",
      demo: "5×(3+4) = 5×3 + 5×4 = 35",
    },
  ];
  const L = laws[law];

  return (
    <VizPanel
      title="动手操作：五条运算律，全都能「看见」"
      onReset={() => setLaw(0)}
      controls={
        <div className="flex gap-1.5 flex-wrap">
          {laws.map((x, i) => (
            <button
              key={x.name}
              onClick={() => setLaw(i)}
              className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                law === i
                  ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                  : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
              }`}
            >
              {x.name}
            </button>
          ))}
        </div>
      }
    >
      <div className="py-6 text-center">
        <p className="text-lg mb-3">
          <TeX math={L.f} />
        </p>
        <p className="font-mono text-sm text-emerald-600 dark:text-emerald-400 mb-4">{L.demo}</p>
        {law === 4 && (
          <svg viewBox="0 0 300 90" className="w-full max-w-xs mx-auto">
            <rect x={10} y={20} width={90} height={50} fill="#818cf855" stroke="#818cf8" strokeWidth={1.8} />
            <rect x={100} y={20} width={120} height={50} fill="#34d39955" stroke="#34d399" strokeWidth={1.8} />
            <text x={55} y={50} textAnchor="middle" fontSize={13} className="fill-zinc-700 dark:fill-zinc-200">a×b</text>
            <text x={160} y={50} textAnchor="middle" fontSize={13} className="fill-zinc-700 dark:fill-zinc-200">a×c</text>
            <text x={55} y={14} textAnchor="middle" fontSize={11} className="fill-zinc-500">b</text>
            <text x={160} y={14} textAnchor="middle" fontSize={11} className="fill-zinc-500">c</text>
            <text x={2} y={48} fontSize={11} className="fill-zinc-500">a</text>
          </svg>
        )}
        {law === 2 && (
          <svg viewBox="0 0 300 90" className="w-full max-w-xs mx-auto">
            {Array.from({ length: 3 }, (_, r) =>
              Array.from({ length: 4 }, (_, c) => (
                <rect key={`${r}-${c}`} x={30 + c * 20} y={12 + r * 20} width={17} height={17} rx={2} fill="#818cf8" opacity={0.7} />
              ))
            )}
            <text x={130} y={50} fontSize={20} className="fill-zinc-400">→</text>
            {Array.from({ length: 4 }, (_, r) =>
              Array.from({ length: 3 }, (_, c) => (
                <rect key={`${r}-${c}`} x={175 + c * 20} y={2 + r * 20} width={17} height={17} rx={2} fill="#f472b6" opacity={0.7} />
              ))
            )}
          </svg>
        )}
      </div>
      <p className="text-sm text-center text-zinc-600 dark:text-zinc-400">{L.why}</p>
    </VizPanel>
  );
}

export default function FourOperations() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          加、减、乘、除，看起来是四件事，其实是<b>两对</b>。
        </p>
        <p>
          <b>加法是往前走，减法是往回走。</b>
          你走了 3 步再走 5 步（<TeX math="3+5=8" />），
          那从第 8 步退回到第 3 步就是往回走 5 步（<TeX math="8-5=3" />）。
          它们是同一条路的两个方向。
        </p>
        <p>
          <b>乘法是「几个几」，除法是反过来问「够分几份」。</b>
          <TeX math="3\times4=12" />，那 12 个东西分成 3 份，每份就是 4 个。
        </p>
        <p>
          这一页要讲清楚两件事：<b>进位和退位到底在干什么</b>，
          以及<b>那几条运算律为什么成立</b>——
          它们不是老师规定的，是摆积木时<b>看得见</b>的事实。
        </p>
      </Section>

      <Section title="核心沙盒：进位就是重新打包">
        <p>
          <TeX math="27+35" /> 为什么要「进一位」？把数摆成积木就明白了：
        </p>
        <CarrySandbox />
        <p className="text-sm text-zinc-500">
          试试：点 ① ② ③ 走一遍。个位的散积木加起来超过 10 了，
          就<b>捆成一捆搬到十位去</b>——这就是「进 1」。
        </p>
        <p>
          <b>退位是反过来</b>：个位不够减，就从十位<b>拆开一捆</b>，
          变成 10 个散的补下来。
        </p>
        <p className="text-sm text-zinc-500">
          所以进位退位一点也不神秘，它就是上一页学的「满十捆一捆」在做加减法时的样子。
          <b>竖式计算的每一条规则，都能在积木上找到对应的动作。</b>
        </p>
      </Section>

      <Section title="关键直觉：运算顺序不是死规定">
        <p>
          <TeX math="2+3\times4" /> 等于 20 还是 14？答案是 <b>14</b>——
          先算乘除，后算加减。
        </p>
        <p>
          <b>为什么？</b>因为乘法本来就是「几个几」的<b>缩写</b>。
        </p>
        <TeX block math="2+3\times4=2+\underbrace{(4+4+4)}_{3\ \text{个}\ 4}=2+12=14." />
        <p>
          <TeX math="3\times4" /> 本身就是一整块东西（三个 4 加在一起），
          当然要先把它算成一个数，再和 2 相加。
        </p>
        <p>
          <b>括号的作用是「插队」</b>：它说「不管规矩，我先算」。
          <TeX math="(2+3)\times4=20" /> 就是让加法插了队。
        </p>
        <p>完整的顺序只有三条：</p>
        <p className="pl-4">
          ① <b>先算括号里的</b>（有多层括号就从最里面开始）<br />
          ② <b>再算乘除</b>（同级从左往右）<br />
          ③ <b>最后算加减</b>（同级从左往右）
        </p>
        <p className="text-sm text-zinc-500">
          「同级从左往右」这一条最容易被忽略：
          <TeX math="12\div3\times2" /> 是 <TeX math="4\times2=8" />，
          <b>不是</b> <TeX math="12\div6=2" />。除和乘平级，就按写的顺序来。
        </p>
      </Section>

      <Section title="动手操作：运算律都能看见">
        <LawsSandbox />
        <p className="text-sm text-zinc-500">
          试试：点一遍五个按钮。每一条都配了一个「摆积木」的解释——
          <b>你不需要背它们，只要能在脑子里摆出那堆积木。</b>
        </p>
        <p>
          <b>运算律不是用来考试的，是用来偷懒的。</b>看几个例子：
        </p>
        <TeX block math="25\times7\times4=25\times4\times7=100\times7=700" />
        <p className="text-sm text-zinc-500">
          （交换 + 结合：先把 25 和 4 凑成 100。）
        </p>
        <TeX block math="99\times6=(100-1)\times6=600-6=594" />
        <p className="text-sm text-zinc-500">
          （分配律：把 99 拆成「100 少 1」。）
        </p>
        <TeX block math="37+48+63=(37+63)+48=100+48=148" />
        <p className="text-sm text-zinc-500">
          （凑整：先找能凑成 100 的一对。）
        </p>
        <p>
          <b>看到算式先别急着从左往右硬算</b>，先扫一眼：
          有没有能凑成整十整百的？有没有能提出来的公因数？
          这一眼能省下大半的计算量。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="减法和除法有没有交换律？比如 5−3 和 3−5 一样吗？"
          hint="拿 5 块糖吃掉 3 块，和拿 3 块糖吃掉 5 块，是一回事吗？"
        >
          <b>都没有。</b>
          <p className="mt-2">
            <TeX math="5-3=2" />，而 <TeX math="3-5=-2" />（还欠着 2 块），
            完全不一样。<TeX math="6\div2=3" />，而 <TeX math="2\div6" /> 还不到 1。
          </p>
          <p className="mt-2">
            <b>结合律也没有</b>：<TeX math="(10-3)-2=5" />，
            但 <TeX math="10-(3-2)=9" />。
          </p>
          <p className="mt-2">
            为什么加法乘法有，减法除法没有？
            因为<b>加和乘是「合起来」，谁先谁后无所谓；
            减和除是「有方向的」——谁减谁、谁除谁，角色完全不同。</b>
          </p>
          <p className="mt-2">
            所以做连减连除时，<b>顺序绝对不能乱</b>，也不能随便加括号。
            有一条例外好用的规律：
            <TeX math="a-b-c=a-(b+c)" />（连续减两个数 = 减去它们的和），
            这一条能救很多简算题。
          </p>
        </Reveal>
        <Reveal
          question="0 和 1 在四则运算里有什么特殊待遇？"
          hint="任何数加 0 会怎样？乘 1 呢？乘 0 呢？除以 0 呢？"
        >
          <b>0 是加法的「什么也不做」，1 是乘法的「什么也不做」。</b>
          <p className="mt-2">
            <TeX math="a+0=a" />（加 0 等于没加）、
            <TeX math="a\times1=a" />（乘 1 等于没乘）。
            数学里管这种数叫<b>单位元</b>。
          </p>
          <p className="mt-2">
            <TeX math="a\times0=0" />：几个 0 加起来还是 0，很自然。
          </p>
          <p className="mt-2">
            <b>但 <TeX math="a\div0" /> 是不允许的。</b>为什么？
            因为除法是在问「几个 0 加起来能得到 a」——
            0 加多少次都是 0，除非 a 本身是 0，
            而 <TeX math="0\div0" /> 又变成「几个 0 都行」，答案不唯一。
          </p>
          <p className="mt-2">
            <b>所以「除数不能为 0」不是规定，是这个问题根本没有答案。</b>
            这条规矩会一直跟着你到初中的分式、高中的函数定义域。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「2 + 3 × 4 = 20，从左往右算就行」">
          <b>等于 14。</b>乘法要先算，因为 <TeX math="3\times4" /> 本身就是
          「三个 4 加起来」这一整块东西。
          <p className="mt-2">
            <b>怎么记牢？</b>想一个买东西的场景：
            「一个笔记本 2 元，再买 3 支 4 元的笔」，
            总共花多少？当然是 <TeX math="2+12=14" /> 元。
            你不会先把笔记本和笔的单价加起来再乘 3。
          </p>
          <p className="mt-2">
            <b>把算式翻译成一件真实的事，运算顺序就自己浮出来了。</b>
          </p>
        </Misconception>
        <Misconception wrong="「简算就是随便调换顺序，怎么方便怎么来」">
          <b>只有加法和乘法能随便调</b>，减法除法不行。
          <p className="mt-2">
            <TeX math="100-25-75" /> 可以变成 <TeX math="100-(25+75)=0" />（正确），
            但<b>不能</b>变成 <TeX math="100-75-25" /> 之后再乱加括号
            （虽然这一步碰巧也对，但 <TeX math="(100-25)-75\ne100-(25-75)" />）。
          </p>
          <p className="mt-2">
            <b>安全的做法</b>：调换之前先问自己
            「这一步用的是哪条运算律」。说得出名字就能用，
            说不出名字就老老实实按顺序算——
            简算做错扣的分，比慢慢算多得多。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              <TeX math="36\div4+2\times5" /> 等于多少？
            </>
          }
          options={[
            { text: "19", correct: true, explain: "先算乘除：36÷4 = 9，2×5 = 10，再相加得 19。" },
            { text: "50", correct: false, explain: "这是从左往右一路算的结果（36÷4=9，9+2=11，11×5=55？也不对）。要先做完所有乘除，再做加减。" },
            { text: "45", correct: false, explain: "可能是把 4+2 先算了。加法要排在乘除后面，不能插队。" },
          ]}
        />
        <Quiz
          question={
            <>
              用简便方法算 <TeX math="125\times32" />，下面哪种拆法最省事？
            </>
          }
          options={[
            { text: "拆成 125×(30+2)", correct: false, explain: "能算，但要做 125×30 和 125×2 两次乘法再相加，不算特别省。" },
            { text: "拆成 125×8×4", correct: true, explain: "125×8 = 1000（凑整！），再乘 4 得 4000。用的是乘法结合律，一眼就能算完。看到 125 就该想到 8，看到 25 就该想到 4。" },
            { text: "拆成 (125+32)×2", correct: false, explain: "这个变形是错的——乘法不能这样拆。(125+32)×2 = 314，和原式完全不等。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          四则运算是所有数学的地基。往后你遇到的每一个新对象——
          分数、小数、负数、字母、甚至矩阵——第一件事都是问：
          <b>它能不能加减乘除？运算律还成立吗？</b>
        </p>
        <p>
          <b>分配律</b>尤其重要。它现在是「一块地毯剪一刀」，
          到了初中会变成 <TeX math="(a+b)(c+d)" /> 的展开、
          变成因式分解、变成乘法公式——
          <b>初中代数一半的计算都是它</b>。
        </p>
        <p>
          而「0 不能作除数」这条，会在初中的分式、
          高中的函数定义域里反复出现。
          你今天想明白的道理（那个问题根本没答案），
          十年后还是同一个道理。
        </p>
      </Section>
    </>
  );
}
