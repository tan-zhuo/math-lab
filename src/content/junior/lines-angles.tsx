import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：两条直线相交，四个角的关系 */
function CrossSandbox() {
  const [deg, setDeg] = useState(50);
  const reset = () => setDeg(50);
  const rad = (deg * Math.PI) / 180;
  const cx = 200;
  const cy = 150;
  const L = 130;

  const p = (a: number) => [cx + L * Math.cos(a), cy - L * Math.sin(a)];
  const [ax, ay] = p(0);
  const [bx, by] = p(Math.PI);
  const [c1x, c1y] = p(rad);
  const [c2x, c2y] = p(rad + Math.PI);

  const A = deg;
  const B = 180 - deg;

  return (
    <VizPanel
      title="核心沙盒：两线一交，四个角只有两种大小"
      onReset={reset}
      controls={
        <Slider label="夹角" value={deg} min={15} max={165} step={5} onChange={setDeg} format={(v) => `${v}°`} />
      }
    >
      <svg viewBox="0 0 400 300" className="w-full select-none">
        <line x1={bx} y1={by} x2={ax} y2={ay} className="stroke-zinc-500" strokeWidth={2.2} />
        <line x1={c2x} y1={c2y} x2={c1x} y2={c1y} className="stroke-zinc-500" strokeWidth={2.2} />

        {/* 四个角的扇形 */}
        <path d={`M ${cx + 40} ${cy} A 40 40 0 0 0 ${cx + 40 * Math.cos(rad)} ${cy - 40 * Math.sin(rad)} L ${cx} ${cy} Z`} fill="#818cf855" />
        <path d={`M ${cx - 40} ${cy} A 40 40 0 0 0 ${cx + 40 * Math.cos(rad + Math.PI)} ${cy - 40 * Math.sin(rad + Math.PI)} L ${cx} ${cy} Z`} fill="#818cf855" />
        <path d={`M ${cx + 40 * Math.cos(rad)} ${cy - 40 * Math.sin(rad)} A 40 40 0 0 0 ${cx - 40} ${cy} L ${cx} ${cy} Z`} fill="#f472b655" />
        <path d={`M ${cx + 40 * Math.cos(rad + Math.PI)} ${cy - 40 * Math.sin(rad + Math.PI)} A 40 40 0 0 0 ${cx + 40} ${cy} L ${cx} ${cy} Z`} fill="#f472b655" />

        <text x={cx + 52} y={cy - 16} fontSize={13} fill="#818cf8" fontWeight="600">{A}°</text>
        <text x={cx - 74} y={cy + 26} fontSize={13} fill="#818cf8" fontWeight="600">{A}°</text>
        <text x={cx - 20} y={cy - 46} fontSize={13} fill="#f472b6" fontWeight="600">{B}°</text>
        <text x={cx + 4} y={cy + 58} fontSize={13} fill="#f472b6" fontWeight="600">{B}°</text>
        <circle cx={cx} cy={cy} r={3.5} className="fill-zinc-600 dark:fill-zinc-300" />
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        紫色两个角相等（<b>对顶角</b>），粉色两个角也相等；
        相邻的一紫一粉加起来永远是 <TeX math={`${A}+${B}=180°`} />（<b>邻补角</b>）。
      </p>
    </VizPanel>
  );
}

/** 沙盒二：截线切两条线，拖动上面那条的角度看平行何时成立 */
function ParallelSandbox() {
  const [tilt, setTilt] = useState(0);
  const reset = () => setTilt(0);
  const base = 35; // 截线倾角
  const upper = base + tilt;
  const parallel = Math.abs(tilt) < 0.5;

  const W = 420;
  const y1 = 90;
  const y2 = 210;

  // 截线：过 (210, 150)，与水平成 base 角
  const tRad = ((90 - base) * Math.PI) / 180;
  const dx = Math.cos(tRad);
  const dy = -Math.sin(tRad);
  const tx1 = 210 - dx * 150;
  const ty1 = 150 - dy * 150;
  const tx2 = 210 + dx * 150;
  const ty2 = 150 + dy * 150;

  // 上面那条线绕它与截线的交点旋转
  const ix = 210 + ((y1 - 150) / dy) * dx;
  const aRad = (upper * Math.PI) / 180;
  const ux1 = ix - 150 * Math.cos(aRad);
  const uy1 = y1 + 150 * Math.sin(aRad);
  const ux2 = ix + 150 * Math.cos(aRad);
  const uy2 = y1 - 150 * Math.sin(aRad);

  return (
    <VizPanel
      title="动手操作：什么时候两条线才真的平行"
      onReset={reset}
      controls={
        <Slider label="上面那条线转一转" value={tilt} min={-30} max={30} step={1} onChange={setTilt} format={(v) => `${v > 0 ? "+" : ""}${v}°`} />
      }
    >
      <svg viewBox={`0 0 ${W} 300`} className="w-full select-none">
        {/* 下面那条固定线 */}
        <line x1={20} y1={y2} x2={W - 20} y2={y2} className="stroke-zinc-500" strokeWidth={2.4} />
        {/* 上面那条可转的线 */}
        <line x1={ux1} y1={uy1} x2={ux2} y2={uy2} stroke={parallel ? "#34d399" : "#f43f5e"} strokeWidth={2.4} />
        {/* 截线 */}
        <line x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke="#38bdf8" strokeWidth={2} strokeDasharray="6 4" />

        <text x={30} y={y1 - 12} fontSize={12} className="fill-zinc-500">直线 a</text>
        <text x={30} y={y2 - 12} fontSize={12} className="fill-zinc-500">直线 b</text>
        <text x={tx2 + 4} y={ty2 + 14} fontSize={12} fill="#38bdf8">截线</text>

        <text x={ix + 16} y={y1 + 24} fontSize={13} fill={parallel ? "#34d399" : "#f43f5e"} fontWeight="600">
          {(base + tilt).toFixed(0)}°
        </text>
        <text x={210 + 16} y={y2 - 12} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">
          {base}°
        </text>
      </svg>
      <p className="mt-2 text-sm text-center">
        {parallel ? (
          <span className="text-emerald-600 dark:text-emerald-400">
            <b>两个同位角相等（都是 {base}°）→ a ∥ b。</b>
          </span>
        ) : (
          <span className="text-rose-600 dark:text-rose-400">
            同位角一个 {(base + tilt).toFixed(0)}°、一个 {base}°，<b>不相等 → 两条线不平行</b>，延长下去必定相交。
          </span>
        )}
      </p>
    </VizPanel>
  );
}

export default function LinesAngles() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          几何证明为什么让人头疼？因为它要求你<b>只用讲好的规则推理</b>，
          不能靠「看起来是这样」。而这套规则的<b>第一批</b>，就在这一页。
        </p>
        <p>
          从最简单的情形开始：两条直线相交，会产生四个角。
          它们之间有严格的关系。再加一条线去截两条直线，
          又冒出三组新角——正是靠这三组角，我们才第一次有办法
          <b>判断</b>两条线是不是平行的（而不是靠肉眼看）。
        </p>
        <p>
          后面的全等、四边形、相似、圆，每一个证明里都会用到这一页的结论。
          <b>这是几何的字母表。</b>
        </p>
      </Section>

      <Section title="核心沙盒：四个角，两种大小">
        <CrossSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖动夹角。不管怎么拖，<b>紫色两个永远一样、粉色两个永远一样，
          相邻的一紫一粉永远凑成 180°</b>。
        </p>
        <p>两条结论，都能一句话证明：</p>
        <p>
          <b>邻补角互补</b>：它们合起来是一条直线，所以和为 <TeX math="180°" />。
        </p>
        <p>
          <b>对顶角相等</b>：设两个对顶角是 <TeX math="\alpha" /> 和{" "}
          <TeX math="\gamma" />，中间夹着 <TeX math="\beta" />。
          由邻补角，<TeX math="\alpha+\beta=180°" /> 且 <TeX math="\beta+\gamma=180°" />。
          两式相减得 <TeX math="\alpha=\gamma" />。
        </p>
        <p className="text-sm text-zinc-500">
          <b>注意这个证明的味道</b>：它不看图、不量角，
          只用「和都等于 180°」这一个已知事实做减法。
          这就是几何证明该有的样子——<b>每一步都有理由</b>。
        </p>
      </Section>

      <Section title="关键直觉：三组角，认位置不认大小">
        <p>
          一条<b>截线</b>去截两条直线，会形成 8 个角。
          常用的有三组，<b>它们的名字描述的是位置，不是大小</b>：
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <td className="py-2 pr-4">名称</td>
                <td className="py-2">位置特征</td>
                <td className="py-2">形状像</td>
                <td className="py-2">平行时</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>同位角</b></td>
                <td className="py-2">截线同侧，两线同方向</td>
                <td className="py-2 font-mono">F</td>
                <td className="py-2">相等</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>内错角</b></td>
                <td className="py-2">截线两侧，两线之间</td>
                <td className="py-2 font-mono">Z</td>
                <td className="py-2">相等</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><b>同旁内角</b></td>
                <td className="py-2">截线同侧，两线之间</td>
                <td className="py-2 font-mono">U</td>
                <td className="py-2">互补（和 180°）</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-zinc-500">
          <b>用字母形状认位置</b>是最快的办法：在图上找到 F、Z、U 的形状，
          那两个角就是对应的一组。歪着的 F 和反过来的 Z 也算。
        </p>
        <p>
          <b>最容易搞混的一件事</b>：这三个名字<b>随时可用</b>，
          哪怕两条线一点也不平行——它们只是位置的称呼。
          「相等」「互补」这些结论，<b>只有在平行时才成立</b>。
        </p>
      </Section>

      <Section title="动手操作：判定与性质，方向相反">
        <ParallelSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖动滑块把上面那条线转歪，同位角就不相等了，两条线也不再平行。
          转回 0，两者同时恢复。
        </p>
        <p>
          这里藏着几何里一对必须分清的概念：
        </p>
        <p>
          <b>判定（由角推平行）：</b>同位角相等 <TeX math="\Rightarrow" /> 两直线平行。
          <br />
          <b>性质（由平行推角）：</b>两直线平行 <TeX math="\Rightarrow" /> 同位角相等。
        </p>
        <p>
          <b>方向相反，用途完全不同。</b>
          题目给你「a ∥ b」让你求角，用<b>性质</b>；
          题目给你角相等让你证平行，用<b>判定</b>。
          写证明时把方向写反，是最常见的逻辑错误。
        </p>
        <p className="text-sm text-zinc-500">
          小技巧：写理由时把因果说全。
          不要只写「同位角相等」，要写「<b>因为 a∥b，所以</b>同位角相等」
          或「<b>因为</b>同位角相等，<b>所以</b> a∥b」——
          这样你自己都不会用反。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="为什么「同位角相等」和「内错角相等」两个判定是等价的？知道一个就能推出另一个吗？"
          hint="在图上找一对同位角和一对内错角，它们中间隔着什么关系？"
        >
          <b>能。靠的正是「对顶角相等」。</b>
          <p className="mt-2">
            设截线截两直线，上面的交点处有同位角 <TeX math="\angle1" />，
            下面的交点处有对应的同位角 <TeX math="\angle2" />。
            而 <TeX math="\angle1" /> 的<b>对顶角</b> <TeX math="\angle3" />{" "}
            恰好和 <TeX math="\angle2" /> 构成一对<b>内错角</b>。
          </p>
          <p className="mt-2">
            于是：<TeX math="\angle1=\angle2" />（同位角相等）
            <TeX math="\iff\angle3=\angle2" />（内错角相等），
            因为 <TeX math="\angle1=\angle3" /> 恒成立。
          </p>
          <p className="mt-2">
            同旁内角也一样：它和内错角是<b>邻补</b>关系，
            所以「内错角相等」等价于「同旁内角互补」。
          </p>
          <p className="mt-2">
            <b>三个判定其实是同一个判定的三种说法。</b>
            考试时挑图上最好找的那一组用就行，不必纠结。
          </p>
        </Reveal>
        <Reveal
          question="平行线的这套规则，为什么不能像对顶角那样「证明」出来？"
          hint="想想：如果地球表面上的两条「直线」（大圆），会不会有不相交的？"
        >
          因为它<b>不是定理，是公理</b>。
          <p className="mt-2">
            欧几里得当年就发现，「过直线外一点有且只有一条平行线」
            这一条<b>没法从其它公理推出来</b>，只能直接假定。
            这就是著名的<b>平行公理</b>（第五公设）。
          </p>
          <p className="mt-2">
            两千年里无数人想证明它，全部失败。
            直到十九世纪，数学家反过来问：<b>如果它不成立呢？</b>
            结果发现照样能建立一套自洽的几何——<b>非欧几何</b>。
          </p>
          <p className="mt-2">
            球面上就是现成的例子：把「直线」理解成大圆（比如经线），
            任意两条经线都会在两极相交，<b>根本没有平行线</b>。
            而爱因斯坦的广义相对论说，我们所在的时空恰恰是弯曲的。
          </p>
          <p className="mt-2">
            <b>所以你这一页学的规则，前提是「纸是平的」。</b>
            本站的<b>高斯曲率</b>页讲的就是纸不平会怎样。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「图上看起来相等的角就是相等的，可以直接用」">
          几何证明<b>不接受「看起来」</b>。图是画歪的、量是有误差的，
          唯一算数的是<b>推理链</b>。
          <p className="mt-2">
            这条规矩看着迂腐，但它是几何最值钱的地方：
            它训练你<b>把「我觉得」和「我能证明」分开</b>。
            很多经典的几何谬证（比如「所有三角形都是等腰的」）
            正是靠一张画得稍微不准的图骗过所有人的。
          </p>
          <p className="mt-2">
            <b>写证明时的自查：每一个「所以」前面，我是不是都有一条明确的依据？</b>
          </p>
        </Misconception>
        <Misconception wrong="「同位角一定相等」">
          <b>只有两直线平行时才相等。</b>「同位角」只是位置的名字，
          任意两条直线被截都有同位角，它们一般不相等——
          沙盒里把线转歪的时候，那两个角就明明白白不一样。
          <p className="mt-2">
            这个错误在证明题里特别致命：
            题目要你<b>证</b>平行，你却先用了「同位角相等」，
            等于把要证的结论当成了已知——<b>循环论证</b>。
          </p>
          <p className="mt-2">
            检查办法：<b>每次用「同位角相等」前，先问自己「平行是谁给我的」。</b>
            如果答不上来，那这一步就是错的。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              直线 a ∥ b，一条截线与 a 所成的一个角是 <TeX math="65°" />。
              那么它与 b 所成的角<b>可能</b>是多少度？
            </>
          }
          options={[
            { text: "只能是 65°", correct: false, explain: "截线与 b 相交也产生四个角，其中两个是 65°（同位角/内错角），另外两个是它们的邻补角 115°。" },
            { text: "65° 或 115°", correct: true, explain: "交点处有四个角：两个 65°、两个 115°。问「可能是多少」就要把两种都答上——这是中考爱设的小陷阱。" },
            { text: "只能是 115°", correct: false, explain: "115° 确实是其中之一（同旁内角互补），但 65° 那两个也在。" },
          ]}
        />
        <Quiz
          question={
            <>
              已知 <TeX math="\angle1" /> 与 <TeX math="\angle2" /> 是同旁内角，
              且 <TeX math="\angle1=\angle2" />。那么这两条直线？
            </>
          }
          options={[
            { text: "一定平行", correct: false, explain: "同旁内角平行时是「互补」不是「相等」。要它们既相等又互补，只能各为 90°——那是特殊情况，不是一般结论。" },
            { text: "只有当 ∠1 = ∠2 = 90° 时才平行", correct: true, explain: "平行 ⟺ 同旁内角互补，即 ∠1+∠2 = 180°。再加上 ∠1 = ∠2，得两角都是 90°（此时截线垂直于两条平行线）。其余情况下两线不平行。" },
            { text: "一定不平行", correct: false, explain: "太绝对了。∠1 = ∠2 = 90° 这种情况下它们确实平行。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          这一页的三组角，是整个平面几何的<b>通用货币</b>。
          下一页证全等三角形要用它找相等的角，
          证平行四边形要用它，圆里的圆周角定理还要用它。
          <b>凡是看到图上有平行线，第一反应就该是「哪里有 F、Z、U」。</b>
        </p>
        <p>
          「三角形内角和 180°」的标准证法（过顶点作平行线），
          用的正是这一页的内错角——本站训练线里那道题就是这么做的。
        </p>
        <p>
          更长远地说，这一页教的是<b>公理化方法</b>：
          先讲清规则，再只用规则推理，绝不诉诸直觉。
          这套做法从欧几里得传下来两千三百年，
          至今仍是全部数学的写作方式。
        </p>
      </Section>
    </>
  );
}
