import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：滚一圈量周长，周长 ÷ 直径永远是 π */
function RollSandbox() {
  const [d, setD] = useState(60);
  const [rolled, setRolled] = useState(0); // 0..1
  const reset = () => {
    setD(60);
    setRolled(0);
  };
  const r = d / 2;
  const C = Math.PI * d;
  const oy = 150;
  const startX = 40;
  const cx = startX + r + rolled * C;

  return (
    <VizPanel
      title="核心沙盒：把圆滚一圈，量量走了多远"
      onReset={reset}
      controls={
        <>
          <Slider label="直径" value={d} min={40} max={90} step={5} onChange={setD} format={(v) => String(v)} />
          <Slider label="滚动" value={rolled} min={0} max={1} step={0.02} onChange={setRolled} format={(v) => `${(v * 100).toFixed(0)}%`} />
        </>
      }
    >
      <svg viewBox="0 0 460 200" className="w-full select-none">
        {/* 地面 */}
        <line x1={20} y1={oy + r} x2={450} y2={oy + r} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={2} />
        {/* 已滚过的距离 */}
        <line x1={startX + r} y1={oy + r + 12} x2={cx} y2={oy + r + 12} stroke="#34d399" strokeWidth={4} />
        {/* 圆 */}
        <circle cx={cx} cy={oy} r={r} fill="#818cf822" stroke="#818cf8" strokeWidth={2.4} />
        {/* 直径 */}
        <line x1={cx - r} y1={oy} x2={cx + r} y2={oy} stroke="#f472b6" strokeWidth={2} />
        {/* 标记点，看它转了多少 */}
        <line x1={cx} y1={oy} x2={cx + r * Math.sin(rolled * 2 * Math.PI)} y2={oy + r * Math.cos(rolled * 2 * Math.PI)}
          stroke="#facc15" strokeWidth={2} />
        <circle cx={cx} cy={oy} r={3} className="fill-zinc-600 dark:fill-zinc-300" />
        <text x={startX + r} y={oy + r + 30} fontSize={11} className="fill-zinc-500">起点</text>
        <text x={cx - 16} y={oy - r - 8} fontSize={11} fill="#f472b6">直径 {d}</text>
      </svg>
      <div className="mt-2 text-center text-sm">
        <p className="text-zinc-600 dark:text-zinc-400">
          滚了 <b className="text-emerald-600 dark:text-emerald-400">{(rolled * C).toFixed(1)}</b>
          {rolled >= 0.99 && <>（整整一圈 = 周长）</>}
        </p>
        {rolled >= 0.99 && (
          <p className="mt-2 font-mono">
            <TeX math={`\\frac{\\text{周长}}{\\text{直径}}=\\frac{${C.toFixed(1)}}{${d}}=${(C / d).toFixed(5)}`} />
          </p>
        )}
      </div>
      <p className="text-xs text-zinc-500 text-center mt-1">
        <b>换任何一个直径再滚一次</b>——最后那个比值永远是 3.14159…。
        这个数就叫 <TeX math="\pi" />。
      </p>
    </VizPanel>
  );
}

/** 沙盒二：把圆切成扇形拼成长方形 */
function CutSandbox() {
  const [n, setN] = useState(8);
  const reset = () => setN(8);
  const R = 62;
  const half = n / 2;
  const w = (Math.PI * R) / half; // 每个扇形底边宽度（近似）

  return (
    <VizPanel
      title="动手操作：切成小扇形，拼成长方形"
      onReset={reset}
      controls={
        <Slider label="切成几份" value={n} min={4} max={40} step={4} onChange={setN} format={(v) => `${v} 份`} />
      }
    >
      <div className="flex gap-6 justify-center items-center flex-wrap py-2">
        {/* 原圆 */}
        <svg viewBox="0 0 140 140" width={130} height={130}>
          <circle cx={70} cy={70} r={R} fill="none" className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.5} />
          {Array.from({ length: n }, (_, i) => {
            const a1 = (i * 2 * Math.PI) / n;
            const a2 = ((i + 1) * 2 * Math.PI) / n;
            return (
              <path key={i}
                d={`M 70 70 L ${70 + R * Math.cos(a1)} ${70 - R * Math.sin(a1)} A ${R} ${R} 0 0 0 ${70 + R * Math.cos(a2)} ${70 - R * Math.sin(a2)} Z`}
                fill={i % 2 ? "#818cf8" : "#f472b6"} opacity={0.6}
                className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={0.5} />
            );
          })}
        </svg>

        <span className="text-2xl text-zinc-400">→</span>

        {/* 拼成的近似长方形 */}
        <svg viewBox={`0 0 ${Math.PI * R + 30} 150`} width={Math.min(Math.PI * R + 30, 230)} height={130}>
          {Array.from({ length: n }, (_, i) => {
            const up = i % 2 === 0;
            const x = (Math.floor(i / 2) * (Math.PI * R)) / half + 10;
            return (
              <path key={i}
                d={
                  up
                    ? `M ${x} ${20 + R} L ${x + w} ${20 + R} L ${x + w / 2} ${20} Z`
                    : `M ${x + w / 2} ${20} L ${x + w * 1.5} ${20} L ${x + w} ${20 + R} Z`
                }
                fill={up ? "#f472b6" : "#818cf8"} opacity={0.6}
                className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={0.5} />
            );
          })}
          <line x1={10} y1={20 + R + 8} x2={10 + Math.PI * R} y2={20 + R + 8} stroke="#34d399" strokeWidth={2} />
          <text x={10 + (Math.PI * R) / 2} y={20 + R + 24} textAnchor="middle" fontSize={11} fill="#34d399">
            长 ≈ 半个周长 = πr
          </text>
          <line x1={4} y1={20} x2={4} y2={20 + R} stroke="#facc15" strokeWidth={2} />
          <text x={8} y={20 + R / 2} fontSize={11} fill="#facc15">宽 = r</text>
        </svg>
      </div>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        切得越细，右边越像一个真正的长方形。面积 <TeX math="=\pi r\times r=\pi r^{2}" />。
      </p>
    </VizPanel>
  );
}

export default function CircleBasics() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          圆是所有图形里最特别的一个：<b>它没有边，也没有角</b>。
          之前学的「底 × 高」「数格子」全都用不上。
        </p>
        <p>
          可圆到处都是：车轮、盘子、井盖、钟面、月亮、水波纹。
          <b>它的周长和面积怎么算？</b>
        </p>
        <p>
          答案里会冒出一个奇怪的数：<TeX math="\pi\approx3.14" />。
          <b>这个数不是谁规定的，是量出来的</b>——
          这一页的第一件事，就是亲手把它量出来。
        </p>
      </Section>

      <Section title="核心沙盒：滚一圈，π 就出来了">
        <p>先把几个词说清楚：</p>
        <p className="pl-4">
          <b>圆心</b>：正中间那个点，通常记作 O。<br />
          <b>半径</b> <TeX math="r" />：从圆心到圆上任意一点的距离。<br />
          <b>直径</b> <TeX math="d" />：穿过圆心、两端都在圆上的线段。<b><TeX math="d=2r" /></b>。
        </p>
        <p className="text-sm text-zinc-500">
          圆的定义就一句：<b>到圆心距离都等于 r 的所有点</b>。
          正因为「处处一样远」，圆才能滚得又稳又顺——
          车轮做成方的，坐在上面会一路颠。
        </p>
        <RollSandbox />
        <p className="text-sm text-zinc-500">
          试试：把「滚动」拖到 100%，看圆滚一整圈走了多远。
          然后<b>换一个直径再滚一次</b>——
          最下面那个「周长 ÷ 直径」的比值<b>永远不变</b>。
        </p>
        <p>
          这个比值就是<b>圆周率</b>，记作 <TeX math="\pi" />：
        </p>
        <TeX block math="\pi=\frac{\text{周长}}{\text{直径}}\approx3.14159265\ldots" />
        <p>于是周长公式：</p>
        <TeX block math="C=\pi d=2\pi r." />
        <p className="text-sm text-zinc-500">
          <b>π 是无限不循环小数</b>，永远写不完。
          我国南北朝的<b>祖冲之</b>在 1500 多年前就算到了小数点后 7 位
          （3.1415926 到 3.1415927 之间），
          这个纪录在世界上保持了将近一千年。
        </p>
      </Section>

      <Section title="动手操作：圆面积为什么是 πr²">
        <p>
          面积不能滚出来，得用上一页的老办法：<b>剪开，拼成会算的形状</b>。
        </p>
        <CutSandbox />
        <p className="text-sm text-zinc-500">
          试试：把「切成几份」从 4 拖到 40。
          <b>切得越细，右边拼出来的东西越接近一个长方形。</b>
        </p>
        <p>拼出来的长方形有多大？</p>
        <p className="pl-4">
          <b>宽</b>就是扇形的半径 <TeX math="r" />；<br />
          <b>长</b>是所有小弧长的一半，也就是<b>半个周长</b>：
          <TeX math="\frac{2\pi r}{2}=\pi r" />。
        </p>
        <TeX block math="S=\text{长}\times\text{宽}=\pi r\times r=\pi r^{2}." />
        <p className="text-sm text-zinc-500">
          <b>这就是「化圆为方」。</b>切成 4 份时拼出来歪歪扭扭，
          切成 100 份、10000 份就几乎分辨不出和长方形的区别了。
          <b>「无限切下去会怎样」这个想法，是微积分的种子</b>——
          你在小学就已经用上它了。
        </p>
      </Section>

      <Section title="关键直觉：周长和面积，别搞混">
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <td className="py-2 pr-4"></td>
                <td className="py-2">周长 C</td>
                <td className="py-2">面积 S</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">公式</td>
                <td className="py-2"><TeX math="2\pi r" /></td>
                <td className="py-2"><TeX math="\pi r^{2}" /></td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">量的是</td>
                <td className="py-2">一圈有多长</td>
                <td className="py-2">里面有多大</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">单位</td>
                <td className="py-2">米、厘米</td>
                <td className="py-2">平方米、平方厘米</td>
              </tr>
              <tr>
                <td className="py-2 pr-4">半径变 2 倍</td>
                <td className="py-2">变 <b>2</b> 倍</td>
                <td className="py-2">变 <b>4</b> 倍</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <b>最后一行很重要</b>：面积里的 r 是<b>平方</b>的，
          所以半径翻倍，面积翻<b>四</b>倍。
          （这和上一页学的「面积单位进率要平方」是同一个道理。）
        </p>
        <p>
          <b>常用的平方值背下来会快很多</b>：
          <TeX math="\pi\times1=3.14" />、
          <TeX math="\pi\times4=12.56" />、
          <TeX math="\pi\times9=28.26" />、
          <TeX math="\pi\times16=50.24" />、
          <TeX math="\pi\times25=78.5" />。
        </p>
        <p>
          <b>扇形</b>是圆的一块，按圆心角占的比例算：
        </p>
        <TeX block math="\text{扇形面积}=\frac{n}{360}\times\pi r^{2},\qquad \text{弧长}=\frac{n}{360}\times2\pi r." />
        <p className="text-sm text-zinc-500">
          不用背——<b>就是「整个圆的多少分之几」</b>。
          半圆是 <TeX math="\frac12" />，四分之一圆是 <TeX math="\frac14" />。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="给地球赤道系一根绳子（贴着地面），现在要把绳子抬高 1 米，需要加长多少绳子？"
          hint="设地球半径 R，原来绳长 2πR。抬高 1 米后半径变成 R+1，新绳长是多少？两者相减。"
        >
          <b>只需要加长约 6.28 米。</b>
          <p className="mt-2">
            原来的绳长 <TeX math="C_1=2\pi R" />，
            抬高 1 米后 <TeX math="C_2=2\pi(R+1)" />。相减：
          </p>
          <TeX block math="C_2-C_1=2\pi(R+1)-2\pi R=2\pi\approx6.28\ \text{米}." />
          <p className="mt-2">
            <b>地球半径 R 完全消失了！</b>
            不管是绕地球、绕篮球还是绕一粒米，
            要把绳子抬高 1 米，都只需要加 6.28 米。
          </p>
          <p className="mt-2">
            <b>这个结论违反直觉到几乎没人第一次能猜对</b>——
            大多数人会觉得地球那么大，肯定要加好几公里。
          </p>
          <p className="mt-2">
            道理其实很简单：周长和半径是<b>正比例</b>关系
            （<TeX math="C=2\pi r" />），半径每增加 1，
            周长就固定增加 <TeX math="2\pi" />，<b>和原来多大无关</b>。
            <b>这是「相信公式胜过相信直觉」的经典一课。</b>
          </p>
        </Reveal>
        <Reveal
          question="一个正方形里画一个最大的圆，圆的面积占正方形的百分之几？"
          hint="设正方形边长 2r，那圆的半径就是 r。分别算面积再相除。"
        >
          <b>约 78.5%。</b>
          <p className="mt-2">
            设圆的半径 r，那么正方形边长是 <TeX math="2r" />（直径）。
          </p>
          <TeX block math="\frac{S_{\text{圆}}}{S_{\text{正方形}}}=\frac{\pi r^{2}}{(2r)^{2}}=\frac{\pi r^{2}}{4r^{2}}=\frac{\pi}{4}\approx0.785." />
          <p className="mt-2">
            <b>r 又约掉了</b>——所以不管圆多大，这个比例永远是 78.5%。
            剩下四个角一共占 21.5%。
          </p>
          <p className="mt-2">
            <b>这个结论很实用</b>：从一块方板上切最大的圆盘，
            必然浪费掉五分之一多的材料。
            工厂排料、裁剪时都要算这笔账。
          </p>
          <p className="mt-2">
            <b>「设一个字母，最后发现它约掉了」</b>是数学里很常见的漂亮时刻——
            它说明结论和具体大小无关，只和形状有关。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「半径是 3，所以面积是 3.14 × 3 × 2 = 18.84」">
          <b>把面积公式和周长公式弄混了。</b>
          <TeX math="2\pi r" /> 是<b>周长</b>，
          <TeX math="\pi r^2" /> 才是<b>面积</b>。正确答案是{" "}
          <TeX math="3.14\times9=28.26" />。
          <p className="mt-2">
            <b>怎么当场发现？看单位。</b>
            面积的单位必须是「平方厘米」这种带「平方」的，
            而 <TeX math="2\pi r" /> 只乘了一次长度，出不来平方。
          </p>
          <p className="mt-2">
            <b>记忆锚点</b>：面积公式里的 r 是<b>平方</b>的，
            因为面积是「二维」的，需要两个长度相乘。
            周长是「一维」的，只乘一次。
          </p>
        </Misconception>
        <Misconception wrong="「半圆的周长 = 圆周长的一半」">
          <b>还得加上那条直径。</b>
          半圆是个<b>封闭图形</b>，它的边界包括弯的弧线<b>和</b>直的那一段。
          <TeX block math="C_{\text{半圆}}=\frac{2\pi r}{2}+2r=\pi r+2r." />
          <p className="mt-2">
            很多人只算了 <TeX math="\pi r" />，漏了 <TeX math="2r" />。
          </p>
          <p className="mt-2">
            <b>自查办法：用手指沿着图形的边走一圈</b>，
            走过的每一段都要算进去。半圆走完弧线还得沿直径走回来。
          </p>
          <p className="mt-2">
            同理，四分之一圆的周长是 <TeX math="\frac{\pi r}{2}+2r" />
            （弧长 + 两条半径）。<b>面积可以直接取几分之几，周长不行。</b>
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              一个圆的<b>直径</b>是 10 厘米，它的面积是？（<TeX math="\pi" /> 取 3.14）
            </>
          }
          options={[
            { text: "314 平方厘米", correct: false, explain: "把直径当成半径了。面积公式里的 r 是半径 = 10÷2 = 5，不是 10。" },
            { text: "78.5 平方厘米", correct: true, explain: "半径 = 10÷2 = 5，面积 = 3.14 × 5² = 3.14 × 25 = 78.5 平方厘米。看到「直径」先除以 2。" },
            { text: "31.4 平方厘米", correct: false, explain: "31.4 是这个圆的周长（3.14×10），不是面积。周长单位是厘米，面积是平方厘米。" },
          ]}
        />
        <Quiz
          question={
            <>
              两个圆，半径分别是 2 和 6。大圆面积是小圆的几倍？
            </>
          }
          options={[
            { text: "3 倍", correct: false, explain: "3 倍是半径的比（6÷2）。面积里的 r 是平方的，所以要平方一次。" },
            { text: "9 倍", correct: true, explain: "面积比 = (6/2)² = 3² = 9 倍。验算：π×36 ÷ (π×4) = 9。半径变 3 倍，面积变 9 倍。" },
            { text: "6 倍", correct: false, explain: "既不是半径比也不是面积比。半径 3 倍 → 周长 3 倍、面积 9 倍。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          <b>π 是数学里最有名的数</b>，也是最深的一个。
          它是<b>无理数</b>（写不成分数，初中会证），
          还是<b>超越数</b>（连整系数方程的根都不是）——
          正因为如此，古希腊的「化圆为方」难题
          （用尺规作出和给定圆面积相等的正方形）被证明<b>永远做不到</b>。
        </p>
        <p>
          <b>圆的定义「到定点距离相等」</b>会在初中撑起一整章：
          垂径定理、圆周角定理、切线性质，全从这一句推出来。
          高中会用坐标把它写成 <TeX math="x^2+y^2=r^2" />，
          再推广成椭圆、双曲线、抛物线。
        </p>
        <p>
          <b>而「切成无穷多份再拼起来」这个动作</b>，
          正是你第一次接触<b>微积分</b>的思想。
          大学里求任何不规则图形的面积，
          用的还是这一招——只是切得无穷细。
        </p>
        <p>
          最后，π 会在你意想不到的地方冒出来：
          正态分布、傅里叶变换、量子力学、
          甚至「随便扔一根针，它压到地板缝的概率」里都有它。
          <b>一个从量圆开始的数，最后跑遍了整个数学。</b>
        </p>
      </Section>
    </>
  );
}
