import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：1 平方米里到底有多少平方厘米 */
function AreaUnitSandbox() {
  const [zoom, setZoom] = useState(1);
  const reset = () => setZoom(1);
  // zoom: 1 = 看 1 分米见方（10×10 厘米），2 = 看 1 米见方（100×100 厘米）
  const n = zoom === 1 ? 10 : 100;
  const S = 260;
  const cell = S / n;

  return (
    <VizPanel
      title="核心沙盒：为什么面积单位一跳就是 100 倍"
      onReset={reset}
      controls={
        <div className="flex gap-2">
          {[
            [1, "1 分米见方"],
            [2, "1 米见方"],
          ].map(([v, t]) => (
            <button
              key={v as number}
              onClick={() => setZoom(v as number)}
              className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                zoom === v
                  ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                  : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
              }`}
            >
              {t as string}
            </button>
          ))}
        </div>
      }
    >
      <div className="flex justify-center py-3">
        <svg viewBox={`0 0 ${S + 4} ${S + 4}`} width={S + 4} height={S + 4}>
          <rect x={2} y={2} width={S} height={S} fill="#818cf822" stroke="#818cf8" strokeWidth={2} />
          {Array.from({ length: n - 1 }, (_, i) => (
            <g key={i}>
              <line x1={2 + (i + 1) * cell} y1={2} x2={2 + (i + 1) * cell} y2={2 + S}
                className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={zoom === 1 ? 1 : 0.4} />
              <line x1={2} y1={2 + (i + 1) * cell} x2={2 + S} y2={2 + (i + 1) * cell}
                className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={zoom === 1 ? 1 : 0.4} />
            </g>
          ))}
        </svg>
      </div>
      <p className="text-sm text-center text-zinc-600 dark:text-zinc-400">
        {zoom === 1 ? (
          <>
            边长 1 分米 = <b>10</b> 厘米，格子有 <TeX math="10\times10=100" /> 个。<br />
            <b>1 平方分米 = 100 平方厘米</b>（不是 10！）
          </>
        ) : (
          <>
            边长 1 米 = <b>100</b> 厘米，格子有 <TeX math="100\times100=10000" /> 个。<br />
            <b>1 平方米 = 10000 平方厘米</b>
          </>
        )}
      </p>
      <p className="text-xs text-zinc-500 text-center mt-1">
        长度进率是 10，面积进率就是 <TeX math="10\times10=100" />——
        因为长和宽<b>各放大了一次</b>。
      </p>
    </VizPanel>
  );
}

/** 沙盒二：单位换算器 */
function ConvertSandbox() {
  const [kind, setKind] = useState(0);
  const [n, setN] = useState(3);
  const reset = () => {
    setKind(0);
    setN(3);
  };
  const kinds = [
    { name: "长度", from: "米", to: "厘米", rate: 100, why: "1 米 = 100 厘米" },
    { name: "面积", from: "平方米", to: "平方厘米", rate: 10000, why: "1 平方米 = 100×100 = 10000 平方厘米" },
    { name: "体积", from: "立方米", to: "立方厘米", rate: 1000000, why: "1 立方米 = 100×100×100 = 1000000 立方厘米" },
    { name: "质量", from: "千克", to: "克", rate: 1000, why: "1 千克 = 1000 克" },
    { name: "时间", from: "小时", to: "分钟", rate: 60, why: "1 小时 = 60 分钟（这个不是十进制！）" },
  ];
  const k = kinds[kind];

  return (
    <VizPanel
      title="动手操作：换算就是「乘进率」或「除进率」"
      onReset={reset}
      controls={
        <>
          <div className="flex gap-1.5 flex-wrap">
            {kinds.map((x, i) => (
              <button
                key={x.name}
                onClick={() => setKind(i)}
                className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                  kind === i
                    ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                    : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
                }`}
              >
                {x.name}
              </button>
            ))}
          </div>
          <Slider label="数量" value={n} min={1} max={12} step={1} onChange={setN} format={(v) => String(v)} />
        </>
      }
    >
      <div className="py-8 text-center">
        <p className="text-xl mb-2">
          <span className="font-bold">{n}</span> {k.from}
          <span className="mx-4 text-zinc-400">=</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">
            {(n * k.rate).toLocaleString()}
          </span>{" "}
          {k.to}
        </p>
        <p className="text-sm text-zinc-500 mt-3">
          大单位换小单位 → <b>乘进率 {k.rate.toLocaleString()}</b>（数变大）<br />
          小单位换大单位 → <b>除以进率</b>（数变小）
        </p>
      </div>
      <p className="text-sm text-center text-zinc-600 dark:text-zinc-400">{k.why}</p>
    </VizPanel>
  );
}

export default function MeasurementUnits() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          「3」是什么？光看这个数字，你什么也不知道。
          <b>3 米、3 厘米、3 千克、3 小时</b>——完全不同的四件事。
        </p>
        <p>
          <b>单位说的是「一份有多大」。</b>
          3 米的意思是「3 个『1 米』」，3 厘米是「3 个『1 厘米』」。
          份的大小不一样，同样的数字差了一百倍。
        </p>
        <p>
          这一页要解决两件事：
        </p>
        <p className="pl-4">
          ① <b>换算怎么算</b>（其实就是重新打包）；<br />
          ② <b>为什么面积单位的进率是 100、体积是 1000</b>——
          这是小学最容易出错的地方，没有之一。
        </p>
      </Section>

      <Section title="核心沙盒：面积单位为什么跳 100 倍">
        <AreaUnitSandbox />
        <p className="text-sm text-zinc-500">
          试试：切换两个按钮，数一数格子。
          <b>边长变成 10 倍，格子却变成 100 倍</b>——因为长和宽<b>各</b>变了 10 倍。
        </p>
        <p>
          这就是全部原因。用式子说更清楚：
        </p>
        <TeX block math="1\ \text{平方米}=1\ \text{米}\times1\ \text{米}=100\ \text{厘米}\times100\ \text{厘米}=10000\ \text{平方厘米}." />
        <p>
          <b>体积再多乘一次</b>（长、宽、高各一次）：
        </p>
        <TeX block math="1\ \text{立方米}=100\times100\times100=1000000\ \text{立方厘米}." />
        <p className="text-sm text-zinc-500">
          <b>规律一句话：长度进率是 n，面积进率就是 <TeX math="n^2" />，
          体积进率就是 <TeX math="n^3" />。</b>
          记住这一条，再也不用背那一堆数字。
        </p>
      </Section>

      <Section title="关键直觉：常用进率表">
        <p>把常用的整理一下，注意<b>哪些是十进制、哪些不是</b>：</p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <td className="py-2 pr-4">类别</td>
                <td className="py-2">关系</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>长度</b></td>
                <td className="py-2">
                  1 千米 = 1000 米；1 米 = 10 分米 = 100 厘米 = 1000 毫米
                </td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>面积</b></td>
                <td className="py-2">
                  1 平方米 = 100 平方分米 = 10000 平方厘米；
                  1 公顷 = 10000 平方米；1 平方千米 = 100 公顷
                </td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>体积</b></td>
                <td className="py-2">
                  1 立方米 = 1000 立方分米 = 1000000 立方厘米
                </td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>容积</b></td>
                <td className="py-2">
                  <b>1 升 = 1 立方分米</b>；<b>1 毫升 = 1 立方厘米</b>；1 升 = 1000 毫升
                </td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>质量</b></td>
                <td className="py-2">1 吨 = 1000 千克；1 千克 = 1000 克</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><b>时间</b></td>
                <td className="py-2">
                  1 小时 = <b>60</b> 分；1 分 = <b>60</b> 秒；1 天 = 24 小时
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <b>时间是个例外</b>——它不是十进制，是<b>六十进制</b>。
          所以 1.5 小时是 90 分钟，<b>不是</b> 150 分钟。
        </p>
        <p className="text-sm text-zinc-500">
          为什么？因为这套单位是古巴比伦人定的，
          他们用 60 进制（60 能被 2、3、4、5、6 整除，分起来特别方便）。
          几千年过去，我们的钟表还在用它。
        </p>
        <p>
          <b>「升」和「立方分米」是同一个东西</b>，只是叫法不同：
          容积用「升、毫升」，体积用「立方分米、立方厘米」。
          一瓶 500 毫升的水，就是 500 立方厘米。
        </p>
      </Section>

      <Section title="动手操作：换算器">
        <ConvertSandbox />
        <p className="text-sm text-zinc-500">
          试试：切换五种类别，看进率有多不一样。
          特别注意体积那一栏——<b>一百万</b>倍。
        </p>
        <p>
          <b>换算只有一条规则</b>，方向永远记得住：
        </p>
        <p className="pl-4">
          <b>大单位 → 小单位：乘进率</b>（份变小了，个数当然变多）<br />
          <b>小单位 → 大单位：除以进率</b>（份变大了，个数变少）
        </p>
        <p className="text-sm text-zinc-500">
          <b>不确定该乘还是该除？想一想哪个数应该更大。</b>
          「5 米等于多少厘米」——厘米比米小，
          同样长的东西用小单位量，数一定<b>更大</b>，所以要乘。
        </p>
        <p>
          <b>复名数的换算</b>（带两个单位的）：
        </p>
        <p className="pl-4 text-sm">
          <TeX math="3\ \text{米}\ 20\ \text{厘米}=320\ \text{厘米}=3.2\ \text{米}" /><br />
          <TeX math="2\ \text{小时}\ 30\ \text{分}=150\ \text{分}=2.5\ \text{小时}" />
        </p>
        <p className="text-sm text-zinc-500">
          注意最后一个：30 分是<b>半小时</b>，所以是 2.5 小时，
          <b>不是</b> 2.30 小时。时间不是十进制，这里最容易栽。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="一间教室大约多大？用哪个单位说比较合适？"
          hint="先估一估长和宽大概几米。算出来的数字如果太大或太小，说明单位选错了。"
        >
          教室大约 <b>8 米 × 6 米 = 48 平方米</b>。
          <p className="mt-2">
            如果用平方厘米说，就是 <b>480000 平方厘米</b>——
            数字大得没法念，也没人这么说话。
          </p>
          <p className="mt-2">
            <b>选单位的原则：让数字落在「好念」的范围里</b>（大致 1 到 1000 之间）。
          </p>
          <p className="mt-2 pl-4 text-sm">
            铅笔长度 → <b>厘米</b>（18 厘米）<br />
            人的身高 → <b>米</b> 或厘米（1.5 米 / 150 厘米）<br />
            城市之间 → <b>千米</b><br />
            课桌桌面 → <b>平方分米</b> 或平方厘米<br />
            操场、农田 → <b>平方米</b> 或<b>公顷</b><br />
            一个省 → <b>平方千米</b>
          </p>
          <p className="mt-2">
            <b>培养「量感」比背进率更重要。</b>
            知道 1 米大概是自己张开双臂的一半、
            1 平方米大概是一张小方桌、1 千克大概是两瓶水——
            这样算出荒唐答案时你能立刻发现。
          </p>
        </Reveal>
        <Reveal
          question="一个正方体的棱长扩大到原来的 2 倍，表面积和体积各变成几倍？"
          hint="表面积是「两个长度相乘」，体积是「三个长度相乘」。"
        >
          <b>表面积 4 倍，体积 8 倍。</b>
          <p className="mt-2">
            设原来棱长 1，表面积 <TeX math="6\times1\times1=6" />，
            体积 <TeX math="1\times1\times1=1" />。
          </p>
          <p className="mt-2">
            棱长变 2：表面积 <TeX math="6\times2\times2=24" />（<b>4 倍</b>），
            体积 <TeX math="2\times2\times2=8" />（<b>8 倍</b>）。
          </p>
          <p className="mt-2">
            <b>这和面积、体积单位的进率是同一个道理</b>：
            面积是二维的，长度变 k 倍就变 <TeX math="k^2" /> 倍；
            体积是三维的，变 <TeX math="k^3" /> 倍。
          </p>
          <p className="mt-2">
            <b>这条规律在现实中很有用</b>：
            身高翻倍的巨人，体重会变成 8 倍，而骨头的<b>横截面积</b>只变成 4 倍——
            单位面积上要扛的重量翻了一倍，骨头会撑不住。
            <b>这就是为什么现实里不可能有等比例放大的巨人。</b>
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「1 平方米 = 100 平方厘米，因为 1 米 = 100 厘米」">
          <b>是 10000，不是 100。</b>
          <p className="mt-2">
            回到沙盒数格子：边长 100 厘米的正方形，
            横着 100 个、竖着 100 个，一共{" "}
            <TeX math="100\times100=10000" /> 个小方格。
          </p>
          <p className="mt-2">
            <b>错误的根源</b>是把长度的进率直接搬到了面积上。
            记住：<b>面积单位换算，进率要平方；体积单位，要立方。</b>
          </p>
          <p className="mt-2">
            <b>自查办法：画一个 10×10 的小方格图</b>，
            五秒钟就能确认到底是 10 倍还是 100 倍。
          </p>
        </Misconception>
        <Misconception wrong="「2 小时 30 分 = 2.3 小时」">
          <b>是 2.5 小时。</b>时间是<b>六十进制</b>，不是十进制。
          <p className="mt-2">
            30 分钟是<b>半</b>小时，写成小数就是 0.5。
            <TeX math="30\div60=0.5" />。
          </p>
          <p className="mt-2">
            同理：15 分 = 0.25 小时，45 分 = 0.75 小时，
            20 分 = <TeX math="\frac13" /> 小时（除不尽）。
          </p>
          <p className="mt-2">
            <b>凡是碰到时间，先问一句：这里的进率是 60 还是 10？</b>
            算工资、算路程、算工期的题里，这个坑年年有人踩。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={<>一块地是 3 公顷，等于多少平方米？</>}
          options={[
            { text: "300 平方米", correct: false, explain: "太小了——300 平方米还没一个篮球场大，「公顷」是用来量农田的单位。1 公顷 = 10000 平方米。" },
            { text: "30000 平方米", correct: true, explain: "1 公顷 = 10000 平方米（就是边长 100 米的正方形），所以 3 公顷 = 30000 平方米。" },
            { text: "3000 平方米", correct: false, explain: "少乘了一个 10。1 公顷是 10000 平方米，不是 1000。" },
          ]}
        />
        <Quiz
          question={<>一个正方体水箱棱长 5 分米，最多能装多少<b>升</b>水？</>}
          options={[
            { text: "125 升", correct: true, explain: "体积 = 5×5×5 = 125 立方分米。而 1 立方分米 = 1 升，所以正好是 125 升。这就是「升」和「立方分米」是同一个东西的好处。" },
            { text: "125000 升", correct: false, explain: "这是换成毫升的数（125 立方分米 = 125000 立方厘米 = 125000 毫升）。题目问的是升。" },
            { text: "150 升", correct: false, explain: "150 是表面积的数（6×5×5 = 150 平方分米）。「能装多少」问的是体积，不是表面积。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          单位换算的核心思想是<b>「重新打包」</b>——
          这和第一页学的「满十捆一捆」是同一件事，
          只不过捆的规则从 10 变成了 100、1000、60。
        </p>
        <p>
          <b>「面积平方、体积立方」这条规律会一直跟着你</b>：
          初中的相似三角形（面积比是相似比的平方）、
          高中的立体几何、大学的量纲分析，全是它。
        </p>
        <p>
          往后学物理时，你会发现<b>带单位算</b>是最好的防错工具：
          速度 = 路程 ÷ 时间，单位就是「米 ÷ 秒」；
          如果你算出来的单位对不上，那公式一定用错了。
          <b>单位不只是后缀，它是式子自带的检查器。</b>
        </p>
      </Section>
    </>
  );
}
