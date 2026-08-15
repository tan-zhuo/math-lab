import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

function mean(a: number[]) {
  return a.reduce((s, x) => s + x, 0) / a.length;
}
function median(a: number[]) {
  const s = [...a].sort((x, y) => x - y);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
function variance(a: number[]) {
  const m = mean(a);
  return a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length;
}

/** 沙盒一：拖动那个极端值，看三个「代表数」谁跟着跑 */
function OutlierSandbox() {
  const [big, setBig] = useState(9);
  const reset = () => setBig(9);
  const data = [6, 7, 7, 8, big];

  const m = mean(data);
  const md = median(data);

  const W = 420;
  const mx = (v: number) => 40 + ((v - 5) / 55) * (W - 70);
  const Y = 80;

  return (
    <VizPanel
      title="核心沙盒：一个极端值，能把平均数拖走多远"
      onReset={reset}
      controls={
        <>
          <Slider label="最后一个数据" value={big} min={9} max={58} step={1} onChange={setBig} format={(v) => String(v)} />
          <div className="text-sm font-mono text-zinc-600 dark:text-zinc-400 pt-1">
            数据：{data.join(", ")}
          </div>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 130`} className="w-full select-none">
        <line x1={mx(5)} y1={Y} x2={mx(60)} y2={Y} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.6} />
        {[10, 20, 30, 40, 50].map((v) => (
          <g key={v}>
            <line x1={mx(v)} y1={Y - 4} x2={mx(v)} y2={Y + 4} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.2} />
            <text x={mx(v)} y={Y + 20} textAnchor="middle" fontSize={11} className="fill-zinc-500">{v}</text>
          </g>
        ))}
        {data.map((v, i) => (
          <circle key={i} cx={mx(v)} cy={Y} r={6} fill="#818cf8" opacity={0.75} />
        ))}
        {/* 平均数 */}
        <line x1={mx(m)} y1={Y - 34} x2={mx(m)} y2={Y + 10} stroke="#f43f5e" strokeWidth={2.4} />
        <text x={mx(m)} y={Y - 40} textAnchor="middle" fontSize={12} fill="#f43f5e" fontWeight="600">
          平均 {m.toFixed(1)}
        </text>
        {/* 中位数 */}
        <line x1={mx(md)} y1={Y - 10} x2={mx(md)} y2={Y + 34} stroke="#34d399" strokeWidth={2.4} />
        <text x={mx(md)} y={Y + 50} textAnchor="middle" fontSize={12} fill="#34d399" fontWeight="600">
          中位 {md}
        </text>
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        把最后一个数据从 9 拖到 58：<b className="text-rose-600 dark:text-rose-400">平均数被一路拖走</b>，
        <b className="text-emerald-600 dark:text-emerald-400">中位数纹丝不动</b>（始终是 7）。
      </p>
    </VizPanel>
  );
}

/** 沙盒二：方差 —— 同样的平均数，稳定程度差很多 */
function VarianceSandbox() {
  const [spread, setSpread] = useState(2);
  const reset = () => setSpread(2);
  const A = [80, 80, 80, 80, 80];
  const B = [80 - 2 * spread, 80 - spread, 80, 80 + spread, 80 + 2 * spread];

  const W = 420;
  const mx = (v: number) => 40 + ((v - 55) / 50) * (W - 70);

  const bar = (data: number[], y: number, color: string, label: string) => (
    <g>
      <line x1={mx(55)} y1={y} x2={mx(105)} y2={y} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.2} />
      {data.map((v, i) => (
        <circle key={i} cx={mx(v)} cy={y} r={6} fill={color} opacity={0.75} />
      ))}
      <line x1={mx(80)} y1={y - 14} x2={mx(80)} y2={y + 14} className="stroke-zinc-500" strokeWidth={1.6} strokeDasharray="3 3" />
      <text x={mx(55) - 32} y={y + 5} fontSize={12} className="fill-zinc-500">{label}</text>
    </g>
  );

  return (
    <VizPanel
      title="动手操作：平均数一样，稳定程度可以差很远"
      onReset={reset}
      controls={
        <Slider label="乙的波动幅度" value={spread} min={0} max={10} step={1} onChange={setSpread} format={(v) => String(v)} />
      }
    >
      <svg viewBox={`0 0 ${W} 150`} className="w-full select-none">
        {bar(A, 45, "#38bdf8", "甲")}
        {bar(B, 105, "#f472b6", "乙")}
        <text x={mx(80)} y={135} textAnchor="middle" fontSize={11} className="fill-zinc-500">平均数 80（两组一样）</text>
      </svg>
      <div className="mt-2 overflow-x-auto">
        <table className="mx-auto text-sm border-collapse">
          <tbody>
            <tr className="text-zinc-500 text-xs">
              <td className="px-3 py-1"></td>
              <td className="px-3 py-1 text-right">平均数</td>
              <td className="px-3 py-1 text-right">方差</td>
            </tr>
            <tr className="border-t border-zinc-200 dark:border-zinc-800">
              <td className="px-3 py-1.5 text-sky-600 dark:text-sky-400">甲</td>
              <td className="px-3 py-1.5 text-right font-mono">80.0</td>
              <td className="px-3 py-1.5 text-right font-mono">0.0</td>
            </tr>
            <tr className="border-t border-zinc-200 dark:border-zinc-800">
              <td className="px-3 py-1.5 text-pink-600 dark:text-pink-400">乙</td>
              <td className="px-3 py-1.5 text-right font-mono">80.0</td>
              <td className="px-3 py-1.5 text-right font-mono">{variance(B).toFixed(1)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        两组平均数完全一样，<b>方差却天差地别</b>。
        要挑一个「稳定」的队员，看的是方差不是平均数。
      </p>
    </VizPanel>
  );
}

export default function StatisticsBasics() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          一次月考，全班 50 个人的成绩摆在你面前。50 个数字，看不过来。
          <b>怎么用一两个数把这堆数据说清楚？</b>
        </p>
        <p>
          这就是统计要干的事：<b>用少数几个「代表数」概括一大堆数据</b>。
          常用的有两类：
        </p>
        <p className="pl-4">
          <b>看「中心在哪」</b>：平均数、中位数、众数<br />
          <b>看「散得开不开」</b>：极差、方差
        </p>
        <p>
          这一页最重要的不是公式（公式都很简单），
          而是<b>什么时候该用哪一个</b>——
          因为同一堆数据，用不同的代表数会讲出完全不同的故事，
          而这正是数据被用来误导人的主要手段。
        </p>
      </Section>

      <Section title="核心沙盒：一个极端值的破坏力">
        <OutlierSandbox />
        <p className="text-sm text-zinc-500">
          试试：把最后一个数据从 9 慢慢拖到 58。
          红线（平均数）被一路拽着走，从 7.4 涨到 17.4；
          绿线（中位数）<b>一动不动，始终是 7</b>。
        </p>
        <p>三个「中心」的定义和脾气：</p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <td className="py-2 pr-4"></td>
                <td className="py-2">怎么算</td>
                <td className="py-2">怕不怕极端值</td>
                <td className="py-2">什么时候用</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>平均数</b></td>
                <td className="py-2">全加起来除以个数</td>
                <td className="py-2 text-rose-600 dark:text-rose-400">很怕</td>
                <td className="py-2">数据比较均匀、要用上每个数据</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>中位数</b></td>
                <td className="py-2">排序后取中间那个</td>
                <td className="py-2 text-emerald-600 dark:text-emerald-400">不怕</td>
                <td className="py-2">有极端值时（收入、房价）</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><b>众数</b></td>
                <td className="py-2">出现次数最多的</td>
                <td className="py-2 text-emerald-600 dark:text-emerald-400">不怕</td>
                <td className="py-2">关心「最常见的」（鞋码、尺寸）</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-zinc-500">
          <b>中位数要先排序</b>——这是最常见的低级错误。
          数据个数是偶数时，取中间<b>两个数的平均</b>。
        </p>
        <p>
          <b>现实里的例子</b>：新闻说「本市平均工资一万二」，
          你却觉得身边没几个人拿这么多。
          原因就是少数极高收入把<b>平均数</b>拉高了。
          反映普通人真实水平的应该是<b>中位数</b>，通常低得多。
          <b>看到「平均」两个字，先问一句：有没有极端值。</b>
        </p>
      </Section>

      <Section title="动手操作：方差——稳不稳定">
        <p>
          光知道中心还不够。两个射击运动员平均都是 8 环，
          一个每次都 8 环，一个忽而 10 环忽而 6 环——<b>该选谁？</b>
        </p>
        <VarianceSandbox />
        <p className="text-sm text-zinc-500">
          试试：把「乙的波动幅度」从 0 拖到 10。
          两组的平均数<b>始终都是 80</b>，可乙的点越散越开，方差跟着暴涨。
        </p>
        <p>方差的算法就是「<b>平均的平方偏差</b>」：</p>
        <TeX block math="s^{2}=\frac{(x_1-\bar x)^{2}+(x_2-\bar x)^{2}+\cdots+(x_n-\bar x)^{2}}{n}." />
        <p>三步：<b>① 求平均数 ② 每个数减平均数再平方 ③ 把这些平方求平均</b>。</p>
        <p>
          <b>为什么要平方？</b>如果直接求「偏差的平均」，
          正偏差和负偏差会互相抵消，结果永远是 0，什么也说明不了。
          平方把负号消掉，让所有偏离都算作「偏离」。
        </p>
        <p className="text-sm text-zinc-500">
          <b>方差越小 = 越稳定 = 波动越小。</b>
          方差为 0 意味着所有数据完全一样。
          （方差的单位是原数据单位的平方，所以有时会开个根号，
          叫<b>标准差</b>，单位就对上了。）
        </p>
        <p>
          还有个更简单的指标叫<b>极差</b> = 最大值 − 最小值。
          它算起来快，但只用到两个数据，
          遇到一个异常值就失真——方差用上了每一个数据，更可靠。
        </p>
      </Section>

      <Section title="关键直觉：先问「这个数据怎么来的」">
        <p>
          统计学里有句话：<b>数据比方法重要</b>。
          再精妙的计算，也救不了一份有偏的数据。
        </p>
        <p>
          <b>普查 vs 抽样</b>：全部对象都查一遍叫<b>普查</b>（准确但费劲，
          有时根本做不到——比如检验灯泡寿命，全测完就没货卖了）；
          抽一部分来推断整体叫<b>抽样</b>。
        </p>
        <p>
          抽样的生命线是<b>随机</b>和<b>代表性</b>：
        </p>
        <p className="pl-4 text-sm">
          在校门口问「你觉得学校食堂好吃吗」——
          <b>没问到已经不去食堂吃的人</b>；<br />
          用电话调查「家里有几台电脑」——
          <b>没问到没装电话的家庭</b>；<br />
          问「愿意花时间填问卷的人」——
          <b>这些人本身就更闲、更热心</b>。
        </p>
        <p>
          这类偏差叫<b>幸存者偏差</b>，比算错公式危险得多，
          因为它<b>看不出来</b>：所有数字都算得对，结论却是错的。
        </p>
        <p className="text-sm text-zinc-500">
          <b>拿到任何统计结论，先问三句</b>：
          样本是怎么选的？有多大？谁没被问到？
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="某公司 10 个人，老板月薪 10 万，9 个员工各 5 千。平均工资是多少？用哪个数描述「这家公司的工资水平」更诚实？"
          hint="先算平均数，再算中位数，比一比哪个更像大多数人的真实情况。"
        >
          <b>平均数</b> <TeX math="=\dfrac{100000+9\times5000}{10}=14500" /> 元。
          <p className="mt-2">
            <b>中位数</b>：排序后第 5、6 个数都是 5000，中位数 = <b>5000</b> 元。
          </p>
          <p className="mt-2">
            <b>众数</b>也是 5000（出现了 9 次）。
          </p>
          <p className="mt-2">
            「平均工资 1 万 4」在技术上完全正确，
            但<b>公司里没有任何一个人拿这个数</b>——
            9 个人远低于它，1 个人远高于它。
            用<b>中位数 5000</b> 才诚实。
          </p>
          <p className="mt-2">
            <b>这就是统计最常被滥用的地方</b>：
            招聘广告爱用平均数（显得高），
            员工谈判该用中位数（反映实情）。
            数据没有说谎，<b>是「选哪个数来说」在说谎</b>。
          </p>
        </Reveal>
        <Reveal
          question="一组数据每个都加 5，平均数和方差各有什么变化？如果每个都乘 2 呢？"
          hint="平移会不会改变数据之间的「距离」？拉伸呢？"
        >
          <b>每个加 5</b>：平均数<b>加 5</b>，方差<b>不变</b>。
          <p className="mt-2">
            因为整组数据只是<b>整体平移</b>了，
            每个数和平均数的<b>相对距离</b>一点没变，
            所以离散程度不变。
          </p>
          <p className="mt-2">
            <b>每个乘 2</b>：平均数<b>乘 2</b>，方差<b>乘 4</b>。
          </p>
          <p className="mt-2">
            因为每个偏差都变成 2 倍，而方差算的是<b>偏差的平方</b>，
            于是变成 <TeX math="2^2=4" /> 倍。
            （标准差则是乘 2，因为它开了根号。）
          </p>
          <p className="mt-2">
            <b>一般规律：数据变成 <TeX math="ax+b" /> 时，
            平均数变成 <TeX math="a\bar x+b" />，方差变成 <TeX math="a^{2}s^{2}" />。</b>
          </p>
          <p className="mt-2">
            这条规律和上一页相似形的「边 k 倍、面积 k² 倍」是<b>同一个道理</b>——
            凡是「平方级」的量，缩放时都要平方。
            考试里常出「把每个成绩加 5 分后方差怎么变」，
            知道这条就是送分。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「求中位数：直接取正中间位置的那个数」">
          <b>必须先排序！</b>数据 <TeX math="3,\,9,\,5" /> 的中位数是 <b>5</b> 不是 9——
          排序后是 <TeX math="3,5,9" />，中间的才是 5。
          <p className="mt-2">
            另一个高发错误是<b>偶数个数据</b>时忘了取平均：
            <TeX math="2,4,6,8" /> 的中位数是 <TeX math="(4+6)\div2=5" />，
            不是 4 也不是 6。
          </p>
          <p className="mt-2">
            <b>动笔前先把数据从小到大抄一遍</b>，
            花十秒，能挡住这一整类错误。
          </p>
        </Misconception>
        <Misconception wrong="「平均数是最好的代表，其它两个是备用的」">
          <b>三个各有各的用武之地，没有谁天生更好。</b>
          <p className="mt-2">
            <b>该用平均数</b>：算全班总分、算总用电量——
            因为它和「总和」直接挂钩。<br />
            <b>该用中位数</b>：收入、房价、等待时间——
            这些数据天生有长尾。<br />
            <b>该用众数</b>：进货时决定备哪个尺码、
            哪种颜色卖得最好——这时「平均鞋码 41.3」毫无意义。
          </p>
          <p className="mt-2">
            <b>做题时看清题目问的是什么</b>：
            问「大多数人的水平」用中位数，
            问「总量除以人数」用平均数，
            问「最受欢迎/最常见」用众数。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              数据 <TeX math="3,\,5,\,5,\,7,\,10" /> 的中位数和众数分别是？
            </>
          }
          options={[
            { text: "中位数 5，众数 5", correct: true, explain: "已排好序，5 个数的正中间（第 3 个）是 5；出现次数最多的也是 5（两次）。这题两者恰好相同。" },
            { text: "中位数 6，众数 5", correct: false, explain: "6 是平均数（30÷5）。中位数是排序后正中间那个数，不是算出来的。" },
            { text: "中位数 5，众数 10", correct: false, explain: "众数是「出现次数最多」的数，不是最大的数。10 只出现一次。" },
          ]}
        />
        <Quiz
          question={
            <>
              甲、乙两人 5 次成绩的平均数都是 90，甲的方差 2、乙的方差 8。
              下列说法正确的是？
            </>
          }
          options={[
            { text: "甲的成绩更好", correct: false, explain: "两人平均数一样，成绩水平相当。方差比的是稳定程度，不是高低。" },
            { text: "甲的成绩更稳定", correct: true, explain: "方差越小波动越小。甲的方差 2 < 乙的 8，所以甲更稳定。要挑一个「发挥可靠」的人应该选甲。" },
            { text: "乙的最高分一定比甲高", correct: false, explain: "方差大说明波动大，最高分「可能」更高，但也可能是最低分更低造成的。方差不告诉你极值在哪。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          这一页的四个数（平均数、中位数、众数、方差）是<b>描述统计</b>——
          把已有的数据说清楚。
        </p>
        <p>
          下一页的<b>概率</b>走的是相反方向：
          已知规则，预测还没发生的事。
          两者在高中会合流成<b>统计推断</b>：
          用<b>样本</b>的统计量去猜<b>总体</b>的真实情况，
          还要说出「猜错的可能性有多大」。
        </p>
        <p>
          <b>方差</b>会一路走得很远：
          高中会遇到随机变量的方差 <TeX math="D(X)" />，
          大学的<b>大数定律</b>说「样本平均数会收敛到真实平均数」，
          <b>中心极限定理</b>说「样本平均数的波动服从正态分布」——
          而它们量的波动，用的正是方差。
        </p>
        <p>
          今天你在两组射击成绩上看到的「同样的中心，不同的散度」，
          就是整个统计学的出发点。
        </p>
      </Section>
    </>
  );
}
