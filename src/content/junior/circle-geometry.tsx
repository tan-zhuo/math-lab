import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

const CX = 200;
const CY = 175;
const R = 130;
const pt = (deg: number) => [CX + R * Math.cos((deg * Math.PI) / 180), CY - R * Math.sin((deg * Math.PI) / 180)];

/** 沙盒一：圆周角定理 —— 拖动 P，圆周角始终是圆心角的一半 */
function InscribedAngleSandbox() {
  const [pDeg, setPDeg] = useState(110);
  const [arc, setArc] = useState(100); // 弧 AB 的圆心角
  const reset = () => {
    setPDeg(110);
    setArc(100);
  };

  const aDeg = -40;
  const bDeg = aDeg + arc;
  const [ax, ay] = pt(aDeg);
  const [bx, by] = pt(bDeg);
  // P 必须在优弧上（不在 A、B 之间那段）
  const [px, py] = pt(pDeg);

  return (
    <VizPanel
      title="核心沙盒：圆周角永远是圆心角的一半"
      onReset={reset}
      controls={
        <>
          <Slider label="弧 AB 的圆心角" value={arc} min={40} max={160} step={5} onChange={setArc} format={(v) => `${v}°`} />
          <Slider label="P 在圆上的位置" value={pDeg} min={70} max={280} step={5} onChange={setPDeg} format={(v) => `${v}°`} />
        </>
      }
    >
      <svg viewBox="0 0 400 350" className="w-full select-none">
        <circle cx={CX} cy={CY} r={R} fill="none" className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.8} />
        {/* 弧 AB 高亮 */}
        <path
          d={`M ${ax} ${ay} A ${R} ${R} 0 ${arc > 180 ? 1 : 0} 0 ${bx} ${by}`}
          fill="none"
          stroke="#facc15"
          strokeWidth={4}
        />
        {/* 圆心角 */}
        <line x1={CX} y1={CY} x2={ax} y2={ay} stroke="#f472b6" strokeWidth={2.2} />
        <line x1={CX} y1={CY} x2={bx} y2={by} stroke="#f472b6" strokeWidth={2.2} />
        {/* 圆周角 */}
        <line x1={px} y1={py} x2={ax} y2={ay} stroke="#38bdf8" strokeWidth={2.2} />
        <line x1={px} y1={py} x2={bx} y2={by} stroke="#38bdf8" strokeWidth={2.2} />

        <circle cx={CX} cy={CY} r={4} className="fill-zinc-600 dark:fill-zinc-300" />
        <text x={CX + 6} y={CY + 16} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">O</text>
        {[
          [ax, ay, "A"],
          [bx, by, "B"],
          [px, py, "P"],
        ].map(([x, y, t]) => (
          <g key={t as string}>
            <circle cx={x as number} cy={y as number} r={5} fill={t === "P" ? "#38bdf8" : "#f472b6"} />
            <text x={(x as number) + 8} y={(y as number) - 6} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">
              {t as string}
            </text>
          </g>
        ))}
      </svg>
      <div className="mt-2 text-center text-sm">
        <p>
          <span className="text-pink-600 dark:text-pink-400">
            圆心角 <TeX math={`\\angle AOB=${arc}°`} />
          </span>
          <span className="mx-3 text-zinc-400">→</span>
          <span className="text-sky-600 dark:text-sky-400">
            圆周角 <TeX math={`\\angle APB=${arc / 2}°`} />
          </span>
        </p>
        <p className="text-xs text-zinc-500 mt-1">
          拖动 P：它在优弧上怎么跑，<b>蓝色的圆周角都不变</b>，永远是圆心角的一半。
        </p>
      </div>
    </VizPanel>
  );
}

/** 沙盒二：垂径定理 */
function PerpChordSandbox() {
  const [d, setD] = useState(60); // 圆心到弦的距离
  const reset = () => setD(60);
  const half = Math.sqrt(Math.max(R * R - d * d, 0));
  const y = CY - d;

  return (
    <VizPanel
      title="动手操作：垂直于弦的直径，一刀两断"
      onReset={reset}
      controls={
        <Slider label="圆心到弦的距离 d" value={d} min={0} max={120} step={5} onChange={setD} format={(v) => String(v)} />
      }
    >
      <svg viewBox="0 0 400 350" className="w-full select-none">
        <circle cx={CX} cy={CY} r={R} fill="none" className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.8} />
        {/* 弦 */}
        <line x1={CX - half} y1={y} x2={CX + half} y2={y} stroke="#38bdf8" strokeWidth={3} />
        {/* 半径到弦端点 */}
        <line x1={CX} y1={CY} x2={CX + half} y2={y} stroke="#34d399" strokeWidth={2} strokeDasharray="5 4" />
        {/* 垂线 */}
        <line x1={CX} y1={CY} x2={CX} y2={y} stroke="#f472b6" strokeWidth={2.4} />
        <rect x={CX} y={y} width={12} height={12} fill="none" className="stroke-zinc-500" strokeWidth={1.3} />

        <circle cx={CX} cy={CY} r={4} className="fill-zinc-600 dark:fill-zinc-300" />
        <text x={CX + 8} y={CY + 16} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">O</text>
        <text x={CX - 26} y={CY - d / 2} fontSize={12} fill="#f472b6" fontWeight="600">d={d}</text>
        <text x={CX + half / 2 - 6} y={y - 8} fontSize={12} fill="#38bdf8">{half.toFixed(0)}</text>
        <text x={CX + half / 2 + 22} y={(CY + y) / 2 - 2} fontSize={12} fill="#34d399">r={R}</text>
      </svg>
      <div className="mt-2 text-center text-sm">
        <TeX math={`d^2+\\left(\\frac{\\text{弦}}2\\right)^2=r^2:\\quad ${d}^2+${half.toFixed(0)}^2\\approx${R}^2`} />
        <p className="text-xs text-zinc-500 mt-1">
          弦长 = <b>{(2 * half).toFixed(0)}</b>。
          d 越大弦越短，d = 0 时弦就是直径（最长）。
          <b>「半径、半弦、弦心距」永远构成一个直角三角形。</b>
        </p>
      </div>
    </VizPanel>
  );
}

export default function CircleGeometry() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          圆的定义只有一句话：<b>到定点距离等于定长的所有点</b>。
          就这么一句，简单到不能再简单。
        </p>
        <p>
          可从这一句能推出一整章定理——垂径定理、圆周角定理、
          切线的判定与性质、弧长与扇形面积。<b>初中几何最大的一章，
          全部建立在这一个定义上。</b>
        </p>
        <p>
          为什么能这样？因为「距离都相等」意味着<b>圆里到处都是等腰三角形</b>：
          随便连两条半径，就得到一个等腰三角形。
          而等腰三角形的性质（两底角相等、三线合一）你早就会了。
          <b>圆这一章的所有证明，几乎都是「连半径，找等腰」。</b>
        </p>
      </Section>

      <Section title="核心沙盒：圆周角定理">
        <p>
          同一段弧，从<b>圆心</b>看过去的角叫圆心角，
          从<b>圆周上</b>看过去的角叫圆周角。它们有个惊人的关系：
        </p>
        <InscribedAngleSandbox />
        <p className="text-sm text-zinc-500">
          试试：<b>①</b> 拖动 P 在圆上跑一大圈——
          蓝色的圆周角<b>始终不变</b>。
          <b>②</b> 拖动弧的大小，圆周角跟着变，但永远是圆心角的一半。
        </p>
        <TeX block math="\angle APB=\tfrac12\angle AOB." />
        <p>由此立刻得到两个天天要用的推论：</p>
        <p>
          <b>推论一：同弧（或等弧）所对的圆周角相等。</b>
          因为它们都等于同一个圆心角的一半。这是沙盒里「拖 P 角不变」的原因。
        </p>
        <p>
          <b>推论二：直径所对的圆周角是直角。</b>
          直径对应的圆心角是 <TeX math="180°" />，一半就是 <TeX math="90°" />。
        </p>
        <p className="text-sm text-zinc-500">
          推论二极其常用，反过来也成立：<b>看到直角，就该想到「这个点在以斜边为直径的圆上」</b>。
          很多难题的突破口就是<b>造一个辅助圆</b>。
        </p>
        <p>
          <b>证明的思路</b>（以 O 在角内部为例）：连 <TeX math="PO" /> 并延长。
          <TeX math="OA=OP" />（都是半径）<TeX math="\Rightarrow" />{" "}
          等腰三角形 <TeX math="\Rightarrow" /> 两底角相等；
          而外角等于两个不相邻内角之和，所以 <TeX math="\angle AOx=2\angle APO" />。
          对另一半同理，相加即得。<b>又是「连半径，找等腰」。</b>
        </p>
      </Section>

      <Section title="动手操作：垂径定理">
        <p>
          第二条支柱定理，用来处理一切「弦」的计算：
        </p>
        <p className="pl-4 border-l-2 border-indigo-400">
          <b>垂径定理</b>：垂直于弦的直径，<b>平分这条弦</b>，并且平分弦所对的两条弧。
        </p>
        <PerpChordSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖动 d（圆心到弦的距离）。d 越大弦越短，
          d = 0 时弦变成直径。注意那个绿色虚线三角形——
          它<b>永远是直角三角形</b>。
        </p>
        <p>
          <b>实用形式</b>：只要出现「弦」，就作弦心距，得到直角三角形：
        </p>
        <TeX block math="r^{2}=d^{2}+\left(\frac{\text{弦长}}{2}\right)^{2}." />
        <p>
          <b>半径、弦心距、半弦</b>三个量，知道任意两个就能求第三个——
          这是圆的计算题里出现频率最高的一个式子。
        </p>
        <p className="text-sm text-zinc-500">
          为什么成立？连两条半径到弦的两端，得到一个<b>等腰三角形</b>，
          而等腰三角形「顶角平分线、底边中线、底边高线」<b>三线合一</b>。
          垂径定理不过是三线合一在圆里的说法。
        </p>
      </Section>

      <Section title="切线：三个必背结论">
        <p>
          直线和圆的关系只有三种，由<b>圆心到直线的距离 d</b> 和半径 r 决定：
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><TeX math="d<r" /></td>
                <td className="py-2">相交</td>
                <td className="py-2 text-zinc-500">两个公共点（一条弦）</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><TeX math="d=r" /></td>
                <td className="py-2"><b>相切</b></td>
                <td className="py-2 text-zinc-500">一个公共点</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><TeX math="d>r" /></td>
                <td className="py-2">相离</td>
                <td className="py-2 text-zinc-500">没有公共点</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <b>① 切线的性质：切线垂直于过切点的半径。</b>
          （所以看到切线，第一件事就是<b>连圆心和切点</b>，你会白得一个直角。）
        </p>
        <p>
          <b>② 切线的判定：</b>过半径外端、且垂直于这条半径的直线是切线。
          实战中分两种情况：
        </p>
        <p className="pl-4 text-sm">
          <b>有交点</b>（已知直线过圆上某点）→ <b>连半径，证垂直</b>；<br />
          <b>无交点</b>（不知道切点在哪）→ <b>作垂线，证距离等于 r</b>。
        </p>
        <p>
          <b>③ 切线长定理：</b>从圆外一点引两条切线，
          <b>两条切线长相等</b>，且这点与圆心的连线平分两切线的夹角。
        </p>
        <p className="text-sm text-zinc-500">
          证明还是老套路：连两条半径和一条连心线，
          用 HL 判定两个直角三角形全等。<b>「连半径」是圆这一章的万能第一步。</b>
        </p>
      </Section>

      <Section title="弧长与扇形面积：按比例分蛋糕">
        <p>
          整个圆的周长是 <TeX math="2\pi r" />、面积是 <TeX math="\pi r^2" />。
          圆心角为 <TeX math="n°" /> 的一块，就占了 <TeX math="\frac{n}{360}" />：
        </p>
        <TeX block math="\ell=\frac{n\pi r}{180},\qquad S_{\text{扇形}}=\frac{n\pi r^{2}}{360}=\frac12\ell r." />
        <p className="text-sm text-zinc-500">
          <b>不用背这两个公式</b>，记住「按 <TeX math="\frac{n}{360}" /> 分」就能当场推。
          最后那个 <TeX math="S=\frac12\ell r" /> 值得留意——
          它和三角形面积 <TeX math="\frac12\times\text{底}\times\text{高}" /> 长得一样，
          因为扇形可以看成无数个细长三角形拼起来的。
        </p>
        <p>
          常考的<b>圆锥</b>：把扇形卷成圆锥时，
          <b>扇形的弧长 = 底面圆的周长</b>，<b>扇形的半径 = 圆锥的母线</b>。
          抓住这两条对应关系，圆锥的题就全通了。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="为什么「三角形有唯一的外接圆」？圆心在哪？"
          hint="外接圆的圆心到三个顶点距离相等。到两点距离相等的点，组成什么？"
        >
          <b>圆心是三条边垂直平分线的交点（外心）。</b>
          <p className="mt-2">
            到 A、B 两点距离相等的点，全部落在线段 <TeX math="AB" /> 的
            <b>垂直平分线</b>上。同理到 B、C 距离相等的点落在 <TeX math="BC" /> 的垂直平分线上。
          </p>
          <p className="mt-2">
            两条垂直平分线交于一点 O，它<b>同时</b>满足 <TeX math="OA=OB" /> 和{" "}
            <TeX math="OB=OC" />，于是 <TeX math="OA=OB=OC" />——
            以 O 为心、<TeX math="OA" /> 为半径的圆必过三个顶点。
          </p>
          <p className="mt-2">
            <b>唯一性</b>：任何外接圆的圆心都必须到三顶点等距，
            也就必须在这两条垂直平分线上，而两条不平行的直线只交于一点。
          </p>
          <p className="mt-2">
            推论：<b>不在同一直线上的三个点确定唯一一个圆。</b>
            这也解释了「三点定圆」为什么能用来复原破碎的圆形文物。
          </p>
        </Reveal>
        <Reveal
          question="圆内接四边形的对角有什么关系？"
          hint="四个顶点都在圆上。一对对角所对的两条弧，加起来是整个圆吗？"
        >
          <b>对角互补，和为 <TeX math="180°" />。</b>
          <p className="mt-2">
            设四边形 <TeX math="ABCD" /> 内接于圆。
            <TeX math="\angle A" /> 是圆周角，对着弧 <TeX math="BCD" />；
            <TeX math="\angle C" /> 也是圆周角，对着弧 <TeX math="BAD" />。
            这两条弧<b>合起来正好是整个圆</b>（<TeX math="360°" />）。
          </p>
          <p className="mt-2">
            由圆周角定理，<TeX math="\angle A+\angle C=\frac12\times360°=180°" />。
          </p>
          <p className="mt-2">
            <b>反过来也成立</b>：一个四边形若对角互补，则四点共圆。
            这是证「四点共圆」最常用的判据，
            而四点共圆一旦证出来，圆周角定理就全能用了——
            很多压轴题的钥匙就在这儿。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「同弧所对的圆周角都相等，所以图上这两个角一定相等」">
          <b>要看 P 在哪一段弧上。</b>
          弦 AB 把圆分成<b>两段弧</b>：优弧和劣弧。
          P 在优弧上时圆周角是 <TeX math="\alpha" />，
          P 跑到劣弧上时圆周角变成 <TeX math="180°-\alpha" />。
          <p className="mt-2">
            所以准确的说法是「<b>同弧</b>所对的圆周角相等」——
            这里的「同弧」指的是<b>同一段</b>弧，
            而不只是「同一条弦」。
          </p>
          <p className="mt-2">
            这两个角互补，正是上面那道「圆内接四边形对角互补」的来源。
            <b>看到弦，先问一句：我说的点在哪一段弧上。</b>
          </p>
        </Misconception>
        <Misconception wrong="「证切线时，直接说『看图这条线只碰到圆一次，所以是切线』」">
          <b>「看起来只碰一次」不是证明。</b>
          切线的判定必须落到<b>垂直</b>或<b>距离等于半径</b>上。
          <p className="mt-2">
            规范写法二选一：
          </p>
          <p className="mt-2 pl-4 text-sm">
            <b>已知直线过圆上一点 P</b>：连 <TeX math="OP" />，
            证 <TeX math="OP\perp" /> 该直线，
            则该直线是切线（<b>连半径，证垂直</b>）。<br />
            <b>不知道切点</b>：过 O 作该直线的垂线段 <TeX math="OH" />，
            证 <TeX math="OH=r" />，则该直线是切线（<b>作垂线，证等径</b>）。
          </p>
          <p className="mt-2">
            <b>判断用哪一种，就看题目有没有告诉你交点。</b>
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              圆 O 的半径是 5，弦 <TeX math="AB=8" />。圆心到 AB 的距离是？
            </>
          }
          options={[
            { text: "3", correct: true, explain: "作弦心距，得到直角三角形：半径 5 是斜边，半弦 4 是一条直角边，所以弦心距 = √(25−16) = 3。（3-4-5 勾股数。）" },
            { text: "4", correct: false, explain: "4 是半弦长（8÷2），不是弦心距。三个量里别拿错。" },
            { text: "√41", correct: false, explain: "把半径当成直角边、弦心距当斜边算反了。半径是最长的，一定是斜边。" },
          ]}
        />
        <Quiz
          question={
            <>
              <TeX math="\angle AOB=100°" /> 是圆心角，点 P 在优弧 AB 上。
              <TeX math="\angle APB" /> 等于？
            </>
          }
          options={[
            { text: "100°", correct: false, explain: "圆周角是圆心角的一半，不是相等。" },
            { text: "50°", correct: true, explain: "圆周角定理：∠APB = ½∠AOB = 50°。P 在优弧上怎么移动都是 50°。" },
            { text: "130°", correct: false, explain: "130° 是 P 落在「劣弧」上时的圆周角（180°−50°）。题目说了 P 在优弧上。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          圆是初中几何的<b>集大成者</b>：证明里要用全等、相似、勾股、
          等腰三角形、平行线——前面每一章的工具在这里全部登场。
          中考压轴题最爱考圆，正是因为它能把所有知识点串在一起。
        </p>
        <p>
          往上，高中会用<b>坐标</b>重新描述圆：
          <TeX math="(x-a)^2+(y-b)^2=r^2" />——
          「到定点距离等于定长」这句话直接翻译成方程，
          于是所有几何问题都能变成代数计算。
          本站的<b>解析几何</b>页讲的就是这个转换。
        </p>
        <p>
          再往前，圆会长成<b>椭圆、双曲线、抛物线</b>（圆锥曲线家族），
          描述行星轨道和卫星通信；
          而 <TeX math="\pi" /> 这个数会一路走进三角函数、
          走进傅里叶变换、走进 <TeX math="e^{i\pi}+1=0" />。
          <b>一个「到定点等距」的定义，撑起了半部数学史。</b>
        </p>
      </Section>
    </>
  );
}
