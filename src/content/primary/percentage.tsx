import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：两个班的比例，换成 100 格才好比 */
function CompareSandbox() {
  const [n1, setN1] = useState(20);
  const [k1, setK1] = useState(8);
  const [n2, setN2] = useState(25);
  const [k2, setK2] = useState(9);
  const [pct, setPct] = useState(false);
  const reset = () => {
    setN1(20);
    setK1(8);
    setN2(25);
    setK2(9);
    setPct(false);
  };

  const p1 = (k1 / n1) * 100;
  const p2 = (k2 / n2) * 100;

  const Grid = ({ n, k, color, label }: { n: number; k: number; color: string; label: string }) => {
    const cols = pct ? 10 : Math.min(n, 10);
    const total = pct ? 100 : n;
    const filled = pct ? Math.round((k / n) * 100) : k;
    const U = pct ? 15 : 22;
    const rows = Math.ceil(total / cols);
    return (
      <div className="text-center">
        <svg viewBox={`0 0 ${cols * U + 2} ${rows * U + 2}`} width={cols * U + 2} height={rows * U + 2}>
          {Array.from({ length: total }, (_, i) => (
            <rect key={i} x={1 + (i % cols) * U} y={1 + Math.floor(i / cols) * U}
              width={U - 2} height={U - 2} rx={2}
              fill={i < filled ? color : "transparent"}
              className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
          ))}
        </svg>
        <p className="text-xs text-zinc-500 mt-1">
          {label}：{pct ? `${filled} / 100` : `${k} / ${n}`}
        </p>
      </div>
    );
  };

  return (
    <VizPanel
      title="核心沙盒：分母不一样，没法直接比"
      onReset={reset}
      controls={
        <>
          <Slider label="一班人数" value={n1} min={10} max={40} step={1} onChange={(v) => { setN1(v); if (k1 > v) setK1(v); }} format={(v) => String(v)} />
          <Slider label="一班戴眼镜" value={k1} min={0} max={n1} step={1} onChange={setK1} format={(v) => String(v)} />
          <Slider label="二班人数" value={n2} min={10} max={40} step={1} onChange={(v) => { setN2(v); if (k2 > v) setK2(v); }} format={(v) => String(v)} />
          <Slider label="二班戴眼镜" value={k2} min={0} max={n2} step={1} onChange={setK2} format={(v) => String(v)} />
          <button
            onClick={() => setPct((v) => !v)}
            className="text-sm px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
          >
            {pct ? "回到真实人数" : "都换算成 100 人"}
          </button>
        </>
      }
    >
      <div className="flex gap-8 justify-center items-start py-2 flex-wrap">
        <Grid n={n1} k={k1} color="#818cf8" label="一班" />
        <Grid n={n2} k={k2} color="#f472b6" label="二班" />
      </div>
      <p className="mt-2 text-sm text-center">
        {pct ? (
          <span className={p1 > p2 ? "text-indigo-600 dark:text-indigo-400" : p2 > p1 ? "text-pink-600 dark:text-pink-400" : "text-zinc-500"}>
            一班 <b>{p1.toFixed(0)}%</b>，二班 <b>{p2.toFixed(0)}%</b> ——
            {p1 > p2 ? "一班更多" : p2 > p1 ? "二班更多" : "一样多"}
          </span>
        ) : (
          <span className="text-zinc-500">
            一班 {k1}/{n1}，二班 {k2}/{n2} —— 格子数不一样，<b>一眼看不出谁的比例高</b>。
            点上面的按钮试试。
          </span>
        )}
      </p>
    </VizPanel>
  );
}

/** 沙盒二：先涨后跌回不到原点 */
function ChangeSandbox() {
  const [up, setUp] = useState(20);
  const reset = () => setUp(20);
  const base = 100;
  const afterUp = base * (1 + up / 100);
  const afterDown = afterUp * (1 - up / 100);

  const W = 400;
  const scale = 2.2;

  return (
    <VizPanel
      title="动手操作：先涨 20% 再跌 20%，回不到原来"
      onReset={reset}
      controls={
        <Slider label="涨跌幅度" value={up} min={5} max={50} step={5} onChange={setUp} format={(v) => `${v}%`} />
      }
    >
      <svg viewBox={`0 0 ${W} 160`} className="w-full select-none">
        {[
          [base, 20, "#a1a1aa", "原价 100"],
          [afterUp, 65, "#34d399", `涨 ${up}% 后 ${afterUp.toFixed(1)}`],
          [afterDown, 110, "#f43f5e", `再跌 ${up}% 后 ${afterDown.toFixed(1)}`],
        ].map(([v, y, c, t], i) => (
          <g key={i}>
            <rect x={20} y={y as number} width={(v as number) * scale} height={30} rx={4} fill={c as string} opacity={0.75} />
            <text x={24 + (v as number) * scale} y={(y as number) + 20} fontSize={12} className="fill-zinc-600 dark:fill-zinc-300">
              {t as string}
            </text>
          </g>
        ))}
        <line x1={20 + base * scale} y1={12} x2={20 + base * scale} y2={150}
          className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.4} strokeDasharray="4 4" />
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        比原价<b className="text-rose-600 dark:text-rose-400"> 少了 {(base - afterDown).toFixed(1)}</b>。
        因为涨的时候是「100 的 {up}%」，跌的时候变成了「{afterUp.toFixed(1)} 的 {up}%」——
        <b>百分数永远要问「谁的百分之几」</b>。
      </p>
    </VizPanel>
  );
}

export default function Percentage() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          一班 20 个人里有 8 个戴眼镜，二班 25 个人里有 9 个。
          <b>哪个班戴眼镜的比例更高？</b>
        </p>
        <p>
          比不了——分母不一样。要比就得先通分：
          <TeX math="\frac8{20}=\frac{40}{100}" />，
          <TeX math="\frac9{25}=\frac{36}{100}" />。
          现在清楚了，<b>一班更高</b>。
        </p>
        <p>
          既然比比例时<b>总要换成同样的分母</b>，
          那干脆约定一个大家都用的分母：<b>100</b>。
        </p>
        <p>
          这就是<b>百分数</b>。<TeX math="40\%" /> 的意思就是{" "}
          <TeX math="\frac{40}{100}" />，读作「百分之四十」。
          它不是新的数，<b>是一种为了方便比较而统一了分母的写法</b>。
        </p>
      </Section>

      <Section title="核心沙盒：都换算成 100 格">
        <CompareSandbox />
        <p className="text-sm text-zinc-500">
          试试：先看左右两片格子——数量不一样，很难比。
          点「都换算成 100 人」，两边都变成 10×10 的格子，
          <b>涂色的多少一眼就分出来了</b>。
        </p>
        <p>三种写法说的是同一件事，要能随时互换：</p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full text-center">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <td className="py-2">分数</td>
                <td className="py-2">小数</td>
                <td className="py-2">百分数</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2"><TeX math="\frac12" /></td>
                <td className="py-2">0.5</td>
                <td className="py-2">50%</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2"><TeX math="\frac14" /></td>
                <td className="py-2">0.25</td>
                <td className="py-2">25%</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2"><TeX math="\frac35" /></td>
                <td className="py-2">0.6</td>
                <td className="py-2">60%</td>
              </tr>
              <tr>
                <td className="py-2"><TeX math="\frac54" /></td>
                <td className="py-2">1.25</td>
                <td className="py-2">125%</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-zinc-500">
          <b>换算方法</b>：小数 → 百分数，<b>小数点右移两位加 %</b>；
          百分数 → 小数，<b>去掉 % 小数点左移两位</b>。
          （因为 % 本身就是「÷100」的意思。）
        </p>
        <p>
          <b>注意最后一行：百分数可以超过 100%。</b>
          「今年产量是去年的 125%」完全合理，意思是比去年多了四分之一。
        </p>
      </Section>

      <Section title="关键直觉：三类问题，一个式子">
        <p>百分数应用题翻来覆去只有一个关系式：</p>
        <TeX block math="\text{部分}=\text{整体}\times\text{百分率}." />
        <p>三个量，知道两个求第三个，于是有三类题：</p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <td className="py-2 pr-4">问什么</td>
                <td className="py-2">怎么算</td>
                <td className="py-2">例子</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">求<b>部分</b></td>
                <td className="py-2">整体 × 百分率</td>
                <td className="py-2 text-zinc-500">80 人的 25% 是 20 人</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">求<b>百分率</b></td>
                <td className="py-2">部分 ÷ 整体</td>
                <td className="py-2 text-zinc-500">20 是 80 的 25%</td>
              </tr>
              <tr>
                <td className="py-2 pr-4">求<b>整体</b></td>
                <td className="py-2">部分 ÷ 百分率</td>
                <td className="py-2 text-zinc-500">20 是某数的 25%，某数 = 80</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <b>做题的第一步永远是：找出「整体」是谁。</b>
          它就是「<b>……的</b>」前面那个词，或者「比……多/少」里的那个「……」。
        </p>
        <p className="pl-4 text-sm">
          「男生占全班的 60%」→ 整体是<b>全班</b><br />
          「今年比去年增产 20%」→ 整体是<b>去年</b><br />
          「售价比进价高 30%」→ 整体是<b>进价</b>
        </p>
        <p className="text-sm text-zinc-500">
          <b>找错整体是这一章 90% 的错误来源</b>，比算错数常见得多。
        </p>
      </Section>

      <Section title="动手操作：涨回来了吗">
        <ChangeSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖动幅度。不管涨跌幅是多少，
          <b>先涨后跌总是回不到原价</b>，而且幅度越大差得越多。
        </p>
        <p>
          <b>为什么？</b>因为两次的「整体」不一样：
        </p>
        <p className="pl-4">
          涨的时候：<TeX math="100\times20\%=20" />，涨了 20 元 → 120 元<br />
          跌的时候：<TeX math="120\times20\%=24" />，跌了 <b>24</b> 元 → 96 元
        </p>
        <p>
          <b>跌的那 20% 是「120 的 20%」，比涨的那 20% 更多。</b>
        </p>
        <p>
          这个坑在生活里到处都是。<b>打折</b>也一样：
        </p>
        <p className="pl-4 text-sm">
          「先打八折，再打九折」= <TeX math="0.8\times0.9=0.72" /> = <b>七二折</b>，
          <b>不是</b>七折。<br />
          「满 100 减 20」和「打八折」在正好 100 元时一样，
          买 150 元时前者更划算。
        </p>
        <p className="text-sm text-zinc-500">
          <b>「几折」的意思是「现价是原价的百分之几十」</b>：
          八折 = 80%，七五折 = 75%。<b>不是「减掉百分之八十」</b>。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="一件衣服卖 120 元，比进价高 20%。进价是多少？"
          hint="「比进价高 20%」——整体是谁？120 元是进价的百分之多少？"
        >
          <b>100 元。</b>
          <p className="mt-2">
            整体是<b>进价</b>。售价 = 进价 + 进价的 20% = 进价的 <b>120%</b>。所以
          </p>
          <TeX block math="\text{进价}=120\div120\%=120\div1.2=100\ \text{元}." />
          <p>
            验算：<TeX math="100\times20\%=20" />，
            <TeX math="100+20=120" />。对上了。
          </p>
          <p className="mt-2">
            <b>常见的错误是算成 <TeX math="120\times(1-20\%)=96" /></b>——
            那是把整体当成了 120（售价）。可题目说的是「比<b>进价</b>高」，
            整体必须是进价。
          </p>
          <p className="mt-2">
            <b>识别技巧：「比 A 多/少百分之几」里，A 就是整体。</b>
            而 A 往往是<b>未知</b>的那个，所以要用<b>除法</b>倒推回去。
          </p>
        </Reveal>
        <Reveal
          question="某商品先涨价 25%，要打几折才能回到原价？"
          hint="设原价 100，涨完是多少？要从这个数回到 100，现价是它的百分之几？"
        >
          <b>八折。</b>
          <p className="mt-2">
            设原价 100 元，涨 25% 后是 <b>125</b> 元。
            要回到 100 元，需要
          </p>
          <TeX block math="100\div125=0.8=80\%\ \Rightarrow\ \text{八折}." />
          <p>
            <b>注意不是「降 25%」</b>：那样会变成{" "}
            <TeX math="125\times75\%=93.75" />，跌过头了。
          </p>
          <p className="mt-2">
            <b>「设原价 100」是这类题的万能招数。</b>
            因为百分数只关心<b>相对关系</b>，
            原价具体是多少根本不影响答案——设成 100 算起来最省事。
          </p>
          <p className="mt-2">
            这一招在初中会升级成「设未知数」，
            在高中会升级成「不妨设」——<b>都是同一个想法：
            既然结果和具体数值无关，就挑个最好算的。</b>
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「涨 20% 再跌 20%，回到原价」">
          <b>回不去，会亏。</b>因为两次的「整体」不同：
          涨的是原价的 20%，跌的是<b>涨完之后</b>那个更大数的 20%。
          <p className="mt-2">
            <TeX math="100\to120\to96" />，亏了 4 元（正好是 <TeX math="20\%\times20\%=4\%" />）。
          </p>
          <p className="mt-2">
            <b>百分数不能直接加减，除非它们的「整体」是同一个。</b>
            「男生占 60%、戴眼镜的占 30%」——这两个都以全班为整体，
            但你不能说「男生且戴眼镜的占 18%」，除非两件事互不影响。
          </p>
          <p className="mt-2">
            <b>看到百分数，先问「谁的百分之几」。</b>问清楚了，一大半陷阱自动消失。
          </p>
        </Misconception>
        <Misconception wrong="「打七折就是便宜了 70%」">
          <b>反了。七折是「现价 = 原价的 70%」，也就是便宜了 30%。</b>
          <p className="mt-2">
            100 元的东西打七折卖 70 元，省了 30 元。
          </p>
          <p className="mt-2">
            记忆办法：<b>「几折」说的是「现在还剩几成」</b>，不是「减掉几成」。
            五折就是半价，九折只便宜一点点，一折才是几乎白送。
          </p>
          <p className="mt-2">
            相关的还有<b>「成」</b>：一成 = 10%，三成 = 30%。
            「增产两成」就是增产 20%。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              一件商品原价 200 元，先打八折，再在此基础上打九折。最终价格是？
            </>
          }
          options={[
            { text: "134 元", correct: false, explain: "这像是按「八折 + 九折 = 减 30%」算的。折扣要连乘，不能把优惠幅度相加。" },
            { text: "144 元", correct: true, explain: "200 × 0.8 = 160，160 × 0.9 = 144。相当于总共打了 0.8 × 0.9 = 0.72 即七二折。" },
            { text: "140 元", correct: false, explain: "这是直接打七折（200 × 0.7）。两次折扣连乘是 0.72 不是 0.7，所以比七折略贵一点。" },
          ]}
        />
        <Quiz
          question={
            <>
              某校今年学生 660 人，比去年增加了 10%。去年有多少人？
            </>
          }
          options={[
            { text: "594 人", correct: false, explain: "这是 660 × (1−10%) 的结果。「比去年增加」的整体是去年，去年是未知的，不能拿今年去乘。" },
            { text: "600 人", correct: true, explain: "今年 = 去年 × (1+10%) = 去年 × 1.1，所以去年 = 660 ÷ 1.1 = 600。验算：600 × 10% = 60，600 + 60 = 660 ✓。" },
            { text: "650 人", correct: false, explain: "像是直接减了 10 人。百分数是「按比例」变化，不是固定数量。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          百分数是数学里<b>离生活最近</b>的一块：
          利率、折扣、税率、增长率、及格率、电池电量、
          天气预报的降水概率——全是它。
          <b>看懂新闻里的百分数，是一项终身受用的能力。</b>
        </p>
        <p>
          往上走，<b>「先涨后跌回不去」</b>这件事在初中会变成
          <TeX math="(1+p)(1-p)=1-p^2<1" />——正好是<b>平方差公式</b>；
          在高中会变成<b>复利</b>与指数增长；
          在大学会变成金融数学的基础。
        </p>
        <p>
          而「<b>百分数不能直接相加，要看整体是谁</b>」这条警觉，
          往后会保护你不被统计数字忽悠。
          本站训练线里那道「两个孩子问题」和
          「1/2+1/3 的中位分数」讲的都是同一种小心：
          <b>比例的比较，永远要先确认分母是什么。</b>
        </p>
      </Section>
    </>
  );
}
