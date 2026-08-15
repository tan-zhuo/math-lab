import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 数轴组件：画一段解集 */
function NumberLine({
  lo,
  hi,
  loOpen,
  hiOpen,
  color = "#34d399",
  label,
}: {
  lo: number | null;
  hi: number | null;
  loOpen?: boolean;
  hiOpen?: boolean;
  color?: string;
  label?: string;
}) {
  const R = 6;
  const mx = (v: number) => 40 + (v + R) * 30;
  const Y = 54;
  const L = lo === null ? mx(-R) : mx(lo);
  const H = hi === null ? mx(R) : mx(hi);

  return (
    <figure className="my-2">
      <svg viewBox="0 0 420 90" className="w-full">
        <line x1={mx(-R)} y1={Y} x2={mx(R)} y2={Y} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.6} />
        {Array.from({ length: 2 * R + 1 }, (_, i) => i - R).map((v) => (
          <g key={v}>
            <line x1={mx(v)} y1={Y - 4} x2={mx(v)} y2={Y + 4} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.2} />
            {v % 2 === 0 && (
              <text x={mx(v)} y={Y + 20} textAnchor="middle" fontSize={11} className="fill-zinc-500">{v}</text>
            )}
          </g>
        ))}
        {H > L && <line x1={L} y1={Y} x2={H} y2={Y} stroke={color} strokeWidth={5} />}
        {lo !== null && (
          <circle cx={mx(lo)} cy={Y} r={5.5} fill={loOpen ? "var(--tw-prose-body, #18181b)" : color} stroke={color} strokeWidth={2.2} className={loOpen ? "fill-zinc-50 dark:fill-zinc-950" : ""} />
        )}
        {hi !== null && (
          <circle cx={mx(hi)} cy={Y} r={5.5} fill={hiOpen ? "transparent" : color} stroke={color} strokeWidth={2.2} className={hiOpen ? "fill-zinc-50 dark:fill-zinc-950" : ""} />
        )}
        {(lo === null || hi === null) && (
          <text x={lo === null ? mx(-R) + 4 : mx(R) - 4} y={Y - 12} textAnchor={lo === null ? "start" : "end"} fontSize={12} fill={color}>
            {lo === null ? "← 一直到负无穷" : "一直到正无穷 →"}
          </text>
        )}
      </svg>
      {label && <figcaption className="text-xs text-zinc-500 text-center">{label}</figcaption>}
    </figure>
  );
}

/** 沙盒一：不等式 ax > b 的解集，重点看 a 变负号那一刻 */
function SignFlipSandbox() {
  const [a, setA] = useState(2);
  const b = 4;
  const reset = () => setA(2);

  const isZero = Math.abs(a) < 1e-9;
  const bound = isZero ? null : b / a;
  const flipped = a < 0;

  return (
    <VizPanel
      title="核心沙盒：把 a 从正拖到负，看不等号掉头"
      onReset={reset}
      controls={
        <>
          <Slider label="a" value={a} min={-3} max={3} step={0.5} onChange={setA} format={(v) => v.toFixed(1)} />
          <div className="text-sm font-mono text-zinc-600 dark:text-zinc-400 pt-1">
            解 <TeX math={`${a}x > ${b}`} />
          </div>
        </>
      }
    >
      {isZero ? (
        <div className="py-10 text-center text-sm text-zinc-500">
          <p>
            <TeX math="a=0" /> 时不等式变成 <TeX math="0>4" />——
            这是<b>永远不成立</b>的假话，所以<b>无解</b>。
          </p>
          <p className="mt-2">（如果右边是负数，比如 0 &gt; −4，那就变成永远成立，全体实数都是解。）</p>
        </div>
      ) : (
        <>
          <NumberLine
            lo={flipped ? null : bound}
            hi={flipped ? bound : null}
            loOpen
            hiOpen
            color={flipped ? "#f472b6" : "#34d399"}
            label={
              flipped
                ? `两边除以负数 a=${a}，不等号掉头：x < ${bound!.toFixed(2)}`
                : `两边除以正数 a=${a}，不等号不变：x > ${bound!.toFixed(2)}`
            }
          />
          <div className="mt-2 text-center text-lg">
            <TeX math={`x ${flipped ? "<" : ">"} ${bound!.toFixed(2)}`} />
          </div>
        </>
      )}
    </VizPanel>
  );
}

/** 沙盒二：不等式组 —— 两段解集取交集 */
function SystemSandbox() {
  const [lo, setLo] = useState(-2);
  const [hi, setHi] = useState(3);
  const reset = () => {
    setLo(-2);
    setHi(3);
  };
  const empty = lo >= hi;

  return (
    <VizPanel
      title="动手操作：不等式组就是「两段路的公共部分」"
      onReset={reset}
      controls={
        <>
          <Slider label="① x > a，a =" value={lo} min={-5} max={5} step={1} onChange={setLo} format={(v) => String(v)} />
          <Slider label="② x < b，b =" value={hi} min={-5} max={5} step={1} onChange={setHi} format={(v) => String(v)} />
        </>
      }
    >
      <NumberLine lo={lo} hi={null} loOpen color="#38bdf8" label={`① x > ${lo}`} />
      <NumberLine lo={null} hi={hi} hiOpen color="#f472b6" label={`② x < ${hi}`} />
      {empty ? (
        <div className="py-4 text-center text-sm text-rose-600 dark:text-rose-400">
          <b>两段没有公共部分 → 无解。</b>
          「比 {lo} 大」和「比 {hi} 小」互相矛盾，没有数能同时做到。
        </div>
      ) : (
        <NumberLine lo={lo} hi={hi} loOpen hiOpen color="#34d399" label={`交集：${lo} < x < ${hi}`} />
      )}
    </VizPanel>
  );
}

export default function Inequalities() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          现实里的问题，大多数不问「正好是多少」，而问「<b>够不够</b>」：
        </p>
        <p className="pl-4 border-l-2 border-indigo-400 text-zinc-600 dark:text-zinc-400">
          带 50 元去买 8 元一本的笔记本，<b>最多</b>能买几本？<br />
          成绩要<b>不低于</b> 85 分才能拿奖学金，最后一门<b>至少</b>考多少？<br />
          绳子长 24 米，围出的面积要<b>超过</b> 60 平方米，边长该在什么范围？
        </p>
        <p>
          这些问题的答案<b>不是一个数，是一段范围</b>。
          描述范围的工具就是<b>不等式</b>。
        </p>
        <p>
          好消息是：解不等式和解方程几乎一模一样，移项、合并、系数化为 1，
          步骤全都照搬。<b>只有一条新规矩</b>，但这条规矩是全章唯一的失分点。
        </p>
      </Section>

      <Section title="核心沙盒：那条唯一的新规矩">
        <p>
          等式的性质是「两边同时加减乘除同一个数，等号不变」。
          不等式基本也一样，<b>除了一件事</b>：
        </p>
        <SignFlipSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 a 从 3 慢慢拖到 −3。当 a 越过 0 变成负数的那一刻，
          <b>解集从「右边一段」翻到了「左边一段」</b>，不等号跟着掉了头。
          再把 a 停在 0，看看会发生什么。
        </p>
        <TeX block math="a>b\ \text{且}\ c<0\ \Longrightarrow\ ac<bc." />
        <p>
          <b>为什么会掉头？</b>看一个具体例子：<TeX math="3>2" /> 是对的。
          两边同乘 <TeX math="-1" />，得到 <TeX math="-3" /> 和 <TeX math="-2" />。
          在数轴上，<TeX math="-3" /> 在 <TeX math="-2" /> 的<b>左边</b>，
          所以 <TeX math="-3<-2" />——大小关系反过来了。
        </p>
        <p>
          乘以负数相当于把整条数轴<b>翻转</b>：原来靠右的跑到了左边。
          谁大谁小自然要重新说一遍。
        </p>
      </Section>

      <Section title="关键直觉：解集是一段路，不是一个点">
        <p>
          这是不等式和方程最大的区别，也是最该建立的画面感：
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><TeX math="2x-4=0" /></td>
                <td className="py-2">解是 <TeX math="x=2" /></td>
                <td className="py-2 text-zinc-500">数轴上<b>一个点</b></td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><TeX math="2x-4>0" /></td>
                <td className="py-2">解是 <TeX math="x>2" /></td>
                <td className="py-2 text-zinc-500">数轴上<b>一整段</b>（无穷多个数）</td>
              </tr>
            </tbody>
          </table>
        </div>
        <NumberLine lo={2} hi={null} loOpen color="#34d399" label="x > 2：从 2 开始一直往右，2 本身不算（空心点）" />
        <p>
          <b>空心点和实心点的区别</b>非常重要：
        </p>
        <p>
          <TeX math="x>2" /> 用<b>空心</b>（2 不满足，因为 2 不大于 2）；<br />
          <TeX math="x\ge2" /> 用<b>实心</b>（2 满足）。
        </p>
        <p className="text-sm text-zinc-500">
          考试里画错空心实心是常见扣分点。判断办法：<b>把端点代回原不等式，
          成立就实心，不成立就空心。</b>
        </p>
      </Section>

      <Section title="动手操作：不等式组 = 取交集">
        <p>
          几个不等式同时要求满足，就是<b>不等式组</b>。
          解法是各自解出来，再在数轴上找<b>公共部分</b>：
        </p>
        <SystemSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖动两个滑块，看绿色的公共段怎么变。
          再把 a 拖到比 b 大，两段就分开了——<b>无解</b>。
        </p>
        <p>四种情形，画个图五秒就能判断，不用背口诀：</p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><TeX math="x>2,\ x>5" /></td>
                <td className="py-2"><TeX math="x>5" /></td>
                <td className="py-2 text-zinc-500">同大取大</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><TeX math="x<2,\ x<5" /></td>
                <td className="py-2"><TeX math="x<2" /></td>
                <td className="py-2 text-zinc-500">同小取小</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><TeX math="x>2,\ x<5" /></td>
                <td className="py-2"><TeX math="2<x<5" /></td>
                <td className="py-2 text-zinc-500">大小小大中间找</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><TeX math="x>5,\ x<2" /></td>
                <td className="py-2 text-rose-600 dark:text-rose-400">无解</td>
                <td className="py-2 text-zinc-500">大大小小找不到</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="想一想">
        <Reveal
          question="「带 50 元买 8 元一本的本子，最多买几本」——列出不等式并解出来。为什么答案不能写 6.25？"
          hint="设买 x 本，花的钱是 8x，它不能超过 50。解出来之后，别忘了 x 是什么东西。"
        >
          设买 x 本，则
          <TeX block math="8x\le 50\ \Longrightarrow\ x\le 6.25." />
          <p>
            但 x 是<b>本子的数量</b>，必须是<b>非负整数</b>。
            所以实际答案是 <TeX math="x\le6" />，<b>最多买 6 本</b>。
          </p>
          <p className="mt-2">
            这一步叫「<b>结合实际意义取值</b>」，是应用题里最常丢分的地方。
            解不等式给出的是数学上的范围，
            但题目里的量往往还有额外约束：<b>个数是整数、长度是正数、人数不能是半个</b>。
          </p>
          <p className="mt-2">
            <b>做完不等式应用题，一定回头问一句：这个 x 在现实里是什么？它还有什么限制？</b>
          </p>
        </Reveal>
        <Reveal
          question="不等式两边可以同时平方吗？比如从 x > 3 能不能推出 x² > 9？"
          hint="试试 x = 5 和 x = −5。第二个满足 x > 3 吗？"
        >
          <b>要看条件。</b>
          <p className="mt-2">
            <TeX math="x>3" /> 时，x 一定是正数，两边平方<b>可以</b>：
            <TeX math="x^2>9" /> 成立。
          </p>
          <p className="mt-2">
            但反过来<b>不成立</b>：<TeX math="x^2>9" /> 的解是{" "}
            <TeX math="x>3" /> <b>或</b> <TeX math="x<-3" />
            （比如 <TeX math="x=-5" />，<TeX math="25>9" /> 成立但 <TeX math="-5>3" /> 不成立）。
          </p>
          <p className="mt-2">
            一般规律：<b>只有两边都是非负数时，平方才保持不等号方向。</b>
            <TeX math="-1>-2" /> 但 <TeX math="1<4" />——负数一平方，大小就翻了。
          </p>
          <p className="mt-2">
            这个坑在高中解含根号的不等式时会反复出现，
            标准做法是<b>先讨论符号，再平方</b>。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「−2x > 6，两边除以 −2 得 x > −3」">
          <b>忘了掉头。</b>除以负数必须把不等号反过来：
          <TeX block math="-2x>6\ \Longrightarrow\ x<-3." />
          <p className="mt-2">
            <b>怎么当场发现？代一个数验算。</b>
            按错的答案 <TeX math="x>-3" />，取 <TeX math="x=0" />：
            代回原式得 <TeX math="0>6" />，假的。
            按正确答案取 <TeX math="x=-5" />：<TeX math="10>6" />，真的。
          </p>
          <p className="mt-2">
            <b>解完不等式，随手在解集里挑一个数代回原式验证</b>——
            这一招能抓住几乎所有的变号错误，花不了十秒。
          </p>
        </Misconception>
        <Misconception wrong="「x > 2 的解就是 3、4、5、6……」">
          除非题目说 x 是整数，否则 <TeX math="x>2" /> 的解包括{" "}
          <TeX math="2.1" />、<TeX math="2.001" />、<TeX math="\sqrt5" />、
          <TeX math="\pi" />——<b>一整段连续的实数，无穷多个</b>。
          <p className="mt-2">
            这也是为什么解集要用<b>数轴</b>表示而不是列举：
            根本列不完。数轴上那条粗线才是解集的真实模样。
          </p>
          <p className="mt-2">
            顺带说一句：<TeX math="x>2" /> <b>没有最小值</b>。
            你说 2.1 吧，2.01 更小还在范围内；说 2.001 吧，2.0001 又更小。
            这个「够不着的边界」在高中会有个名字叫<b>下确界</b>。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              不等式 <TeX math="3-2x\ge 7" /> 的解集是？
            </>
          }
          options={[
            { text: <TeX math="x\ge -2" />, correct: false, explain: "移项得 −2x ≥ 4，除以 −2 时必须掉头。代 x=0 验算：3−0=3，不满足 ≥7，说明这个答案不对。" },
            { text: <TeX math="x\le -2" />, correct: true, explain: "3−2x ≥ 7 → −2x ≥ 4 → x ≤ −2（除以负数掉头）。代 x=−3 验算：3+6=9 ≥ 7，成立。" },
            { text: <TeX math="x\le 2" />, correct: false, explain: "符号弄错了。−2x ≥ 4 两边除以 −2 得 x ≤ −2，不是 2。代 x=0 试试就知道不对。" },
          ]}
        />
        <Quiz
          question={
            <>
              不等式组 <TeX math="\begin{cases}x+1>0\\ x-4\le 0\end{cases}" /> 的解集是？
            </>
          }
          options={[
            { text: <TeX math="-1<x\le 4" />, correct: true, explain: "① 给 x > −1（空心），② 给 x ≤ 4（实心）。取公共部分就是 −1 < x ≤ 4，注意两端的开闭不一样。" },
            { text: <TeX math="-1\le x<4" />, correct: false, explain: "开闭反了。x+1>0 是严格大于（−1 取不到），x−4≤0 是可以取等（4 能取到）。" },
            { text: "无解", correct: false, explain: "−1 和 4 之间有一大段公共区域，比如 x=0 就同时满足两个式子。画数轴看一眼最快。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          不等式是从「精确相等」走向「范围估计」的第一步，
          而真实世界几乎全是范围：误差在多少以内、成本不超过多少、
          概率至少是多少。
        </p>
        <p>
          往前看，二次函数的最值问题（「面积超过 60 平方米时 x 的范围」）
          要用到<b>一元二次不等式</b>；高中的<b>基本不等式</b>{" "}
          <TeX math="a+b\ge2\sqrt{ab}" /> 是求最值的主力工具；
          线性规划则是把一堆不等式画成一块区域，在里面找最优点。
        </p>
        <p>
          再往上，整个<b>数学分析</b>几乎就是一门关于不等式的学问——
          极限的定义 <TeX math="|a_n-L|<\varepsilon" /> 是不等式，
          收敛的判定是不等式，估计误差还是不等式。
          <b>会算等式的人能做题，会用不等式的人才能做研究。</b>
        </p>
      </Section>
    </>
  );
}
