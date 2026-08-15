import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：平均数 = 把高的匀给矮的 */
function AverageSandbox() {
  const [d, setD] = useState([3, 7, 5, 9, 6]);
  const [flat, setFlat] = useState(false);
  const reset = () => {
    setD([3, 7, 5, 9, 6]);
    setFlat(false);
  };
  const avg = d.reduce((s, x) => s + x, 0) / d.length;
  const W = 380;
  const barW = W / d.length;
  const U = 18;

  return (
    <VizPanel
      title="核心沙盒：平均数就是「匀一匀」"
      onReset={reset}
      controls={
        <>
          {d.map((v, i) => (
            <Slider key={i} label={`第 ${i + 1} 个`} value={v} min={1} max={12} step={1}
              onChange={(nv) => setD((old) => old.map((x, j) => (j === i ? nv : x)))}
              format={(x) => String(x)} />
          ))}
          <button
            onClick={() => setFlat((v) => !v)}
            className="text-sm px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
          >
            {flat ? "还原" : "匀平"}
          </button>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 230`} className="w-full select-none">
        {d.map((v, i) => {
          const h = (flat ? avg : v) * U;
          return (
            <g key={i}>
              <rect x={i * barW + 8} y={210 - h} width={barW - 16} height={h} rx={3}
                fill={flat ? "#34d399" : "#818cf8"} opacity={0.8} />
              <text x={i * barW + barW / 2} y={224} textAnchor="middle" fontSize={11} className="fill-zinc-500">
                {flat ? avg.toFixed(1) : v}
              </text>
            </g>
          );
        })}
        <line x1={0} y1={210 - avg * U} x2={W} y2={210 - avg * U} stroke="#f43f5e" strokeWidth={2} strokeDasharray="6 4" />
        <text x={4} y={210 - avg * U - 6} fontSize={12} fill="#f43f5e" fontWeight="600">
          平均数 {avg.toFixed(1)}
        </text>
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        {flat
          ? "把高的削下来填给矮的，最后大家一样高——这个高度就是平均数。"
          : "红虚线是平均数。点「匀平」看看它是怎么来的。"}
      </p>
      <p className="text-xs text-zinc-500 text-center mt-1">
        <b>红线上方多出来的部分，正好等于下方缺的部分</b>——匀完不多不少。
      </p>
    </VizPanel>
  );
}

/** 沙盒二：三种统计图，各管一件事 */
function ChartSandbox() {
  const [k, setK] = useState(0);
  const data = [
    { name: "语文", v: 88, c: "#818cf8" },
    { name: "数学", v: 95, c: "#34d399" },
    { name: "英语", v: 76, c: "#f472b6" },
    { name: "科学", v: 82, c: "#facc15" },
  ];
  const trend = [62, 70, 68, 79, 85, 95];
  const total = data.reduce((s, x) => s + x.v, 0);

  const kinds = ["条形图", "折线图", "扇形图"];

  return (
    <VizPanel
      title="动手操作：三种图，回答三种问题"
      onReset={() => setK(0)}
      controls={
        <div className="flex gap-2">
          {kinds.map((t, i) => (
            <button key={t} onClick={() => setK(i)}
              className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                k === i ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
              }`}>{t}</button>
          ))}
        </div>
      }
    >
      <svg viewBox="0 0 380 220" className="w-full select-none">
        {k === 0 && (
          <>
            {data.map((d, i) => (
              <g key={d.name}>
                <rect x={40 + i * 80} y={190 - d.v * 1.6} width={48} height={d.v * 1.6} rx={3} fill={d.c} opacity={0.85} />
                <text x={64 + i * 80} y={205} textAnchor="middle" fontSize={12} className="fill-zinc-500">{d.name}</text>
                <text x={64 + i * 80} y={185 - d.v * 1.6} textAnchor="middle" fontSize={11} className="fill-zinc-600 dark:fill-zinc-300">{d.v}</text>
              </g>
            ))}
            <line x1={30} y1={190} x2={360} y2={190} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.4} />
          </>
        )}
        {k === 1 && (
          <>
            <polyline points={trend.map((v, i) => `${45 + i * 60},${190 - v * 1.6}`).join(" ")}
              fill="none" stroke="#818cf8" strokeWidth={2.6} />
            {trend.map((v, i) => (
              <g key={i}>
                <circle cx={45 + i * 60} cy={190 - v * 1.6} r={5} fill="#818cf8" />
                <text x={45 + i * 60} y={205} textAnchor="middle" fontSize={11} className="fill-zinc-500">{i + 1}月</text>
              </g>
            ))}
            <line x1={30} y1={190} x2={360} y2={190} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.4} />
          </>
        )}
        {k === 2 && (
          <>
            {(() => {
              let acc = 0;
              return data.map((d) => {
                const frac = d.v / total;
                const a1 = acc * 2 * Math.PI - Math.PI / 2;
                acc += frac;
                const a2 = acc * 2 * Math.PI - Math.PI / 2;
                const R = 80;
                const cx = 150, cy = 105;
                const large = frac > 0.5 ? 1 : 0;
                return (
                  <g key={d.name}>
                    <path d={`M ${cx} ${cy} L ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} A ${R} ${R} 0 ${large} 1 ${cx + R * Math.cos(a2)} ${cy + R * Math.sin(a2)} Z`}
                      fill={d.c} opacity={0.85} />
                  </g>
                );
              });
            })()}
            {data.map((d, i) => (
              <g key={d.name}>
                <rect x={260} y={50 + i * 26} width={14} height={14} rx={3} fill={d.c} opacity={0.85} />
                <text x={280} y={62 + i * 26} fontSize={12} className="fill-zinc-600 dark:fill-zinc-300">
                  {d.name} {((d.v / total) * 100).toFixed(0)}%
                </text>
              </g>
            ))}
          </>
        )}
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        {k === 0 && <><b>条形图</b>：一眼看出<b>谁多谁少</b>。柱子越高数量越大。</>}
        {k === 1 && <><b>折线图</b>：一眼看出<b>怎么变化</b>。线往上走就是在涨。</>}
        {k === 2 && <><b>扇形图</b>：一眼看出<b>各占多少份额</b>。整个圆是 100%。</>}
      </p>
    </VizPanel>
  );
}

export default function DataAverage() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          全班 45 个人的身高、一年 12 个月的气温、
          四个科目的成绩——<b>一堆数字摆在面前，看不出门道</b>。
        </p>
        <p>
          统计要做两件事：
        </p>
        <p className="pl-4">
          ① <b>画成图</b>，让眼睛替你看出规律；<br />
          ② <b>用一个数代表一堆数</b>，比如平均数。
        </p>
        <p>
          这两件事看着简单，却是数据时代最基本的能力。
          <b>新闻里的图表、体检报告上的参考值、
          游戏里的胜率统计——看懂它们靠的就是这一页。</b>
        </p>
      </Section>

      <Section title="核心沙盒：平均数就是「匀一匀」">
        <AverageSandbox />
        <p className="text-sm text-zinc-500">
          试试：先拖几个滑块把柱子弄得高低不平，
          再点「匀平」——<b>高的削下来填给矮的，最后大家一样高</b>。
        </p>
        <p>
          这个「一样高」的高度就是<b>平均数</b>：
        </p>
        <TeX block math="\text{平均数}=\frac{\text{总数}}{\text{份数}}." />
        <p>
          <b>两种理解，都要有：</b>
        </p>
        <p className="pl-4">
          <b>算法上</b>：把所有数加起来，再除以个数。<br />
          <b>意义上</b>：假如把大家的东西<b>全倒在一起再平均分</b>，每人能得到多少。
        </p>
        <p className="text-sm text-zinc-500">
          注意那条红虚线：<b>线上方多出来的部分，恰好等于线下方缺的部分</b>。
          平均数就是那个「削峰填谷刚好填平」的位置。
        </p>
        <p>
          <b>由此得到一条实用性质</b>：平均数一定<b>介于最小值和最大值之间</b>。
          算完之后扫一眼——如果平均数比最大的还大，那一定算错了。
        </p>
      </Section>

      <Section title="动手操作：三种统计图">
        <p>
          不同的问题要用不同的图。用错了图，数据就说不清话：
        </p>
        <ChartSandbox />
        <p className="text-sm text-zinc-500">
          试试：切换三种图，注意它们各自最擅长回答什么问题。
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <td className="py-2 pr-4">图</td>
                <td className="py-2">最擅长</td>
                <td className="py-2">适合的数据</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>条形图</b></td>
                <td className="py-2">比多少</td>
                <td className="py-2 text-zinc-500">几个并列的类别（各科成绩、各班人数）</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>折线图</b></td>
                <td className="py-2">看变化趋势</td>
                <td className="py-2 text-zinc-500">按时间排列的数据（气温、体重、销量）</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><b>扇形图</b></td>
                <td className="py-2">看占比</td>
                <td className="py-2 text-zinc-500">一个整体分成几部分（各占百分之几）</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <b>选图的三个问题：</b>
        </p>
        <p className="pl-4 text-sm">
          问「<b>谁最多</b>」→ 条形图<br />
          问「<b>怎么变的</b>」→ 折线图（数据必须按时间顺序）<br />
          问「<b>占了几成</b>」→ 扇形图（各部分必须能凑成一个整体）
        </p>
        <p className="text-sm text-zinc-500">
          <b>扇形图有个硬条件</b>：所有部分加起来必须正好是 100%。
          「各科成绩」不能画扇形图——语文 88 分和数学 95 分
          加起来不构成一个「整体」。
        </p>
      </Section>

      <Section title="关键直觉：平均数会被极端值带跑">
        <p>
          平均数很有用，但它有个软肋：<b>怕极端值</b>。
        </p>
        <p>
          举个例子。一个小组 5 个人的零花钱（元）：
        </p>
        <TeX block math="10,\ 12,\ 15,\ 13,\ 200." />
        <p>
          平均数是 <TeX math="(10+12+15+13+200)\div5=50" /> 元。
          <b>可组里根本没人有 50 元</b>——四个人只有十几块，
          一个人有 200。
        </p>
        <p>
          <b>那个 200 把平均数整个拽走了。</b>
        </p>
        <p>
          这种情况下，更能代表「一般水平」的是<b>中位数</b>——
          把数据<b>排好队</b>，取最中间那个：
        </p>
        <TeX block math="10,\ 12,\ \boxed{13},\ 15,\ 200\ \Rightarrow\ \text{中位数}=13." />
        <p className="text-sm text-zinc-500">
          <b>13 比 50 诚实多了。</b>这也是为什么讲收入、房价这类数据时，
          经济学家更爱用中位数——
          <b>少数极高的值不该代表大多数人。</b>
        </p>
        <p>
          （中位数和另一个叫「众数」的量，初中会正式学。
          你现在只要记住一句：<b>看到「平均」，先想想有没有极端值。</b>）
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="小明前 3 次数学考了 85、90、92 分，他想让 4 次的平均分达到 90，第 4 次要考多少？"
          hint="平均分 90 分、4 次，那 4 次的总分应该是多少？"
        >
          <b>93 分。</b>
          <p className="mt-2">
            4 次平均 90，说明<b>总分</b>要有 <TeX math="90\times4=360" /> 分。
          </p>
          <p className="mt-2">
            前 3 次已经得了 <TeX math="85+90+92=267" /> 分，
            所以第 4 次要考 <TeX math="360-267=93" /> 分。
          </p>
          <p className="mt-2">
            <b>解这类题的关键动作：把平均数换算回总数。</b>
            「平均数 = 总数 ÷ 份数」倒过来就是
            「<b>总数 = 平均数 × 份数</b>」。
          </p>
          <p className="mt-2">
            <b>另一种更快的想法</b>：前 3 次和 90 分比，
            分别差 −5、0、+2，一共<b>亏了 3 分</b>。
            所以第 4 次要考 <TeX math="90+3=93" /> 才能补回来。
            <b>这就是「削峰填谷」那个画面的直接应用。</b>
          </p>
        </Reveal>
        <Reveal
          question="下面这张统计图有什么问题？「本店销量：一月 100 件，二月 102 件」，但柱子画得二月是一月的三倍高。"
          hint="看看纵轴是从哪个数开始的。"
        >
          <b>纵轴没有从 0 开始。</b>
          <p className="mt-2">
            如果纵轴从 99 开始画，那么 100 对应 1 格、102 对应 3 格——
            <b>柱子确实是三倍高，可实际只多了 2%。</b>
          </p>
          <p className="mt-2">
            <b>这是最常见的图表骗术</b>，广告和某些新闻里天天出现：
            数据一点没造假，但视觉上给人「暴涨」的印象。
          </p>
          <p className="mt-2">
            <b>看统计图的自查清单：</b>
          </p>
          <p className="mt-2 pl-4 text-sm">
            ① <b>纵轴从 0 开始吗？</b>不是的话，高度比就是骗人的。<br />
            ② <b>刻度是均匀的吗？</b>有的图会偷偷改变间距。<br />
            ③ <b>横轴的时间是连续的吗？</b>跳过某几个月能造出假趋势。<br />
            ④ <b>总量是多少？</b>「增长 100%」听着吓人，
            但可能只是从 1 个涨到 2 个。
          </p>
          <p className="mt-2">
            <b>会画图很重要，会看穿图更重要。</b>
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「平均数一定是数据里的某一个数」">
          <b>常常不是。</b>比如 3 和 4 的平均数是 3.5，
          可数据里根本没有 3.5。
          <p className="mt-2">
            经典的例子：「我国平均每个家庭有 1.6 个孩子」——
            没有哪个家庭有 1.6 个孩子。<b>平均数是个「虚拟」的代表值</b>，
            它描述的是整体水平，不是某个具体成员。
          </p>
          <p className="mt-2">
            所以平均数<b>可以是小数</b>，哪怕原始数据全是整数。
            算出「平均每人 2.4 本书」是完全正常的，不用取整。
          </p>
        </Misconception>
        <Misconception wrong="「求平均数，就是把几个平均数再平均一次」">
          <b>只有在「份数相同」时才对。</b>
          <p className="mt-2">
            例子：一班 40 人平均 90 分，二班 20 人平均 75 分。
            两班总平均<b>不是</b> <TeX math="(90+75)\div2=82.5" />。
          </p>
          <p className="mt-2">正确算法是回到总数：</p>
          <TeX block math="\frac{40\times90+20\times75}{40+20}=\frac{3600+1500}{60}=85\ \text{分}." />
          <p className="mt-2">
            <b>85 比 82.5 高</b>，因为人多的那个班分数更高，
            它在总平均里的<b>话语权更大</b>。
          </p>
          <p className="mt-2">
            <b>铁律：求平均数永远回到「总数 ÷ 总份数」。</b>
            这个错误在初中、高中甚至大学都有人犯，
            它有个名字叫「辛普森悖论」的近亲。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              5 个数的平均数是 12。如果去掉其中一个数后，
              剩下 4 个数的平均数变成 10。去掉的那个数是多少？
            </>
          }
          options={[
            { text: "20", correct: true, explain: "原来 5 个数总和 = 12×5 = 60，剩下 4 个总和 = 10×4 = 40。去掉的那个 = 60 − 40 = 20。（它比平均数大，所以拿走后平均数下降，合理。）" },
            { text: "2", correct: false, explain: "2 是两个平均数的差。平均数变化了 2，但去掉的那个数不等于这个差——要用总和相减。" },
            { text: "12", correct: false, explain: "如果去掉的正好是平均数 12，剩下的平均数不会变，还是 12。可题目说变成了 10。" },
          ]}
        />
        <Quiz
          question={
            <>
              想表示「某同学一到六年级的身高变化」，用哪种统计图最合适？
            </>
          }
          options={[
            { text: "条形图", correct: false, explain: "条形图能比出高矮，但看不出「一路怎么长上来的」。年级是按时间排的，重点在趋势。" },
            { text: "折线图", correct: true, explain: "数据按时间顺序排列、重点是「变化过程」，正是折线图的强项。线的陡缓还能看出哪一年长得最快。" },
            { text: "扇形图", correct: false, explain: "扇形图要求各部分能凑成一个整体（占比）。六个年级的身高加起来不构成任何有意义的「整体」。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          这一页是<b>统计</b>的开端。初中会补上<b>中位数、众数、方差</b>，
          还会学更多种统计图（直方图、扇形统计图的角度计算）。
        </p>
        <p>
          <b>「平均数怕极端值」</b>这条直觉会一直有用：
          高中学正态分布时会知道，
          数据「对称」时平均数最靠谱，
          数据「有长尾」时中位数更诚实。
        </p>
        <p>
          <b>而「看穿图表」这项能力，可能是这一页最值钱的东西。</b>
          纵轴不从 0 开始、只截取有利的时间段、
          用面积图夸大差距——这些手法在广告和新闻里天天出现。
          <b>学统计不只是为了做题，是为了不被数字骗。</b>
        </p>
        <p>
          再往上，统计会和<b>概率</b>合流：
          下一页的「可能性」讲的是「已知规则，预测未来」，
          而统计讲的是「已知数据，推断规则」——
          两者合起来，就是今天人工智能和科学研究的基本方法。
        </p>
      </Section>
    </>
  );
}
