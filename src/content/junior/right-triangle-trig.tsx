import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：拖角度，看三个比值 */
function RatioSandbox() {
  const [deg, setDeg] = useState(37);
  const [size, setSize] = useState(1);
  const reset = () => {
    setDeg(37);
    setSize(1);
  };
  const rad = (deg * Math.PI) / 180;
  const base = 190 * size;
  const adj = base * Math.cos(rad);
  const opp = base * Math.sin(rad);

  const ox = 60;
  const oy = 240;

  return (
    <VizPanel
      title="核心沙盒：角一定，三个比值就定死了"
      onReset={reset}
      controls={
        <>
          <Slider label="锐角 A" value={deg} min={10} max={80} step={1} onChange={setDeg} format={(v) => `${v}°`} />
          <Slider label="整体放大" value={size} min={0.5} max={1.3} step={0.1} onChange={setSize} format={(v) => `${v.toFixed(1)}×`} />
        </>
      }
    >
      <svg viewBox="0 0 400 290" className="w-full select-none">
        <polygon
          points={`${ox},${oy} ${ox + adj},${oy} ${ox + adj},${oy - opp}`}
          fill="#818cf822"
          stroke="#818cf8"
          strokeWidth={2.4}
        />
        {/* 直角标记 */}
        <rect x={ox + adj - 14} y={oy - 14} width={14} height={14} fill="none" className="stroke-zinc-500" strokeWidth={1.4} />
        {/* 角 A 弧 */}
        <path d={`M ${ox + 34} ${oy} A 34 34 0 0 0 ${ox + 34 * Math.cos(rad)} ${oy - 34 * Math.sin(rad)}`} fill="none" stroke="#f472b6" strokeWidth={2} />
        <text x={ox + 42} y={oy - 12} fontSize={13} fill="#f472b6" fontWeight="600">{deg}°</text>

        <text x={ox - 16} y={oy + 6} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">A</text>
        <text x={ox + adj + 6} y={oy + 6} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">B</text>
        <text x={ox + adj + 6} y={oy - opp} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">C</text>

        <text x={ox + adj / 2} y={oy + 20} textAnchor="middle" fontSize={12} fill="#38bdf8">邻边 {adj.toFixed(0)}</text>
        <text x={ox + adj + 12} y={oy - opp / 2} fontSize={12} fill="#34d399">对边 {opp.toFixed(0)}</text>
        <text x={ox + adj / 2 - 40} y={oy - opp / 2 - 6} fontSize={12} fill="#818cf8">斜边 {base.toFixed(0)}</text>
      </svg>

      <div className="mt-2 overflow-x-auto">
        <table className="mx-auto text-sm border-collapse">
          <tbody>
            <tr className="text-zinc-500 text-xs">
              <td className="px-3 py-1"></td>
              <td className="px-3 py-1">定义</td>
              <td className="px-3 py-1 text-right">比值</td>
            </tr>
            <tr className="border-t border-zinc-200 dark:border-zinc-800">
              <td className="px-3 py-1.5"><TeX math={`\\sin ${deg}°`} /></td>
              <td className="px-3 py-1.5 text-zinc-500">对边 ÷ 斜边</td>
              <td className="px-3 py-1.5 text-right font-mono text-emerald-600 dark:text-emerald-400">{Math.sin(rad).toFixed(4)}</td>
            </tr>
            <tr className="border-t border-zinc-200 dark:border-zinc-800">
              <td className="px-3 py-1.5"><TeX math={`\\cos ${deg}°`} /></td>
              <td className="px-3 py-1.5 text-zinc-500">邻边 ÷ 斜边</td>
              <td className="px-3 py-1.5 text-right font-mono text-sky-600 dark:text-sky-400">{Math.cos(rad).toFixed(4)}</td>
            </tr>
            <tr className="border-t border-zinc-200 dark:border-zinc-800">
              <td className="px-3 py-1.5"><TeX math={`\\tan ${deg}°`} /></td>
              <td className="px-3 py-1.5 text-zinc-500">对边 ÷ 邻边</td>
              <td className="px-3 py-1.5 text-right font-mono text-pink-600 dark:text-pink-400">{Math.tan(rad).toFixed(4)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        拖「整体放大」：三条边长全变了，<b>三个比值一动不动</b>。
        比值只跟角度有关——这就是它们配得上「函数」这个名字的原因。
      </p>
    </VizPanel>
  );
}

/** 沙盒二：测楼高 */
function MeasureSandbox() {
  const [deg, setDeg] = useState(30);
  const [dist, setDist] = useState(50);
  const reset = () => {
    setDeg(30);
    setDist(50);
  };
  const h = dist * Math.tan((deg * Math.PI) / 180) + 1.6;

  const sx = 50;
  const sy = 250;
  const scale = 2.4;
  const bx = sx + dist * scale;

  return (
    <VizPanel
      title="动手操作：站在地上量出楼有多高"
      onReset={reset}
      controls={
        <>
          <Slider label="仰角" value={deg} min={10} max={70} step={1} onChange={setDeg} format={(v) => `${v}°`} />
          <Slider label="距离楼底（米）" value={dist} min={20} max={100} step={5} onChange={setDist} format={(v) => `${v} m`} />
        </>
      }
    >
      <svg viewBox="0 0 400 290" className="w-full select-none">
        <line x1={20} y1={sy} x2={390} y2={sy} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.8} />
        {/* 人 */}
        <line x1={sx} y1={sy} x2={sx} y2={sy - 24} className="stroke-zinc-600 dark:stroke-zinc-300" strokeWidth={2.4} />
        <circle cx={sx} cy={sy - 30} r={5} className="fill-zinc-600 dark:fill-zinc-300" />
        {/* 楼 */}
        <rect x={bx} y={Math.max(sy - (h - 1.6) * scale - 24, 20)} width={34} height={Math.min((h - 1.6) * scale + 24, sy - 20)} fill="#818cf833" stroke="#818cf8" strokeWidth={2} />
        {/* 视线 */}
        <line x1={sx} y1={sy - 24} x2={bx} y2={Math.max(sy - (h - 1.6) * scale - 24, 20)} stroke="#f472b6" strokeWidth={2} strokeDasharray="6 4" />
        {/* 水平参考 */}
        <line x1={sx} y1={sy - 24} x2={bx} y2={sy - 24} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.2} />
        <text x={sx + 34} y={sy - 30} fontSize={12} fill="#f472b6" fontWeight="600">{deg}°</text>
        <text x={(sx + bx) / 2} y={sy + 18} textAnchor="middle" fontSize={12} className="fill-zinc-500">{dist} 米</text>
        <text x={bx + 40} y={Math.max(sy - (h - 1.6) * scale - 28, 18)} fontSize={13} fill="#818cf8" fontWeight="600">
          {h.toFixed(1)} 米
        </text>
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        <TeX math={`\\text{楼高}=${dist}\\times\\tan ${deg}°+1.6=${h.toFixed(1)}\\ \\text{米}`} />
      </p>
      <p className="text-xs text-zinc-500 text-center mt-1">
        最后加的 1.6 是眼睛离地的高度——<b>这一步最容易漏</b>。
      </p>
    </VizPanel>
  );
}

export default function RightTriangleTrig() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          上一页的相似告诉你一件事：<b>两个直角三角形，只要有一个锐角相等，
          它们就相似</b>（AA 判定，直角本身白送一个）。
        </p>
        <p>
          相似意味着<b>对应边成比例</b>。于是——
        </p>
        <p className="pl-4 border-l-2 border-indigo-400">
          所有 <TeX math="30°" /> 的直角三角形，
          「对边 ÷ 斜边」这个比值<b>完全一样</b>，
          不管三角形是大是小。
        </p>
        <p>
          既然比值只跟<b>角度</b>有关，那就给它起个名字，做成表查。
          这三个名字就是 <b>sin、cos、tan</b>。
        </p>
        <p>
          有了它们，人类第一次能<b>不爬上去就量出高度</b>、
          不过河就量出河宽、不出海就算出船的位置。
          三角函数是测量学、航海、天文、工程的共同语言。
        </p>
      </Section>

      <Section title="核心沙盒：角定了，比值就定了">
        <RatioSandbox />
        <p className="text-sm text-zinc-500">
          试试：<b>①</b> 拖「整体放大」——三条边长全在变，
          可下面表格里的三个比值<b>纹丝不动</b>。
          <b>②</b> 再拖「锐角 A」——这次比值立刻跟着变。
          <b>「只跟角有关，跟大小无关」，这就是全部要点。</b>
        </p>
        <TeX block math="\sin A=\frac{\text{对边}}{\text{斜边}},\qquad \cos A=\frac{\text{邻边}}{\text{斜边}},\qquad \tan A=\frac{\text{对边}}{\text{邻边}}." />
        <p>
          <b>记忆办法：不要背口诀，记「分母是谁」。</b>
          sin 和 cos 的分母都是<b>斜边</b>（最长的那条），
          区别只在分子是对边还是邻边；
          tan 干脆不用斜边，是<b>两条直角边的比</b>。
        </p>
        <p className="text-sm text-zinc-500">
          「对边」「邻边」是<b>相对于你说的那个角</b>而言的。
          换一个锐角看，对边和邻边就互换了——
          所以 <TeX math="\sin A=\cos B" />（当 A、B 互余时）。
        </p>
      </Section>

      <Section title="关键直觉：三个特殊角必须闭着眼睛写出来">
        <p>
          <TeX math="30°" />、<TeX math="45°" />、<TeX math="60°" /> 的值考试必用，
          但<b>不用死记</b>——画两个三角形就全出来了：
        </p>
        <p>
          <b>等边三角形砍一半</b>，得到 <TeX math="30°\text{-}60°\text{-}90°" />，
          三边比是 <TeX math="1:\sqrt3:2" />。
        </p>
        <p>
          <b>正方形沿对角线砍一半</b>，得到 <TeX math="45°\text{-}45°\text{-}90°" />，
          三边比是 <TeX math="1:1:\sqrt2" />。
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full text-center">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <td className="py-2"></td>
                <td className="py-2"><TeX math="30°" /></td>
                <td className="py-2"><TeX math="45°" /></td>
                <td className="py-2"><TeX math="60°" /></td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 text-zinc-500">sin</td>
                <td className="py-2"><TeX math="\frac12" /></td>
                <td className="py-2"><TeX math="\frac{\sqrt2}2" /></td>
                <td className="py-2"><TeX math="\frac{\sqrt3}2" /></td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 text-zinc-500">cos</td>
                <td className="py-2"><TeX math="\frac{\sqrt3}2" /></td>
                <td className="py-2"><TeX math="\frac{\sqrt2}2" /></td>
                <td className="py-2"><TeX math="\frac12" /></td>
              </tr>
              <tr>
                <td className="py-2 text-zinc-500">tan</td>
                <td className="py-2"><TeX math="\frac{\sqrt3}3" /></td>
                <td className="py-2"><TeX math="1" /></td>
                <td className="py-2"><TeX math="\sqrt3" /></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-zinc-500">
          <b>规律检查</b>：sin 那一行从左到右<b>递增</b>
          （<TeX math="\frac12<\frac{\sqrt2}2<\frac{\sqrt3}2" />），
          cos 那一行<b>递减</b>，而且 sin 和 cos 的数值是<b>左右对称</b>的。
          写完之后扫一眼这两条规律，能立刻发现抄错。
        </p>
      </Section>

      <Section title="动手操作：解直角三角形">
        <p>
          「解直角三角形」的意思是：已知其中<b>两个元素</b>
          （至少一条边），把其余三个全求出来。工具就三样：
        </p>
        <p className="pl-4">
          ① 勾股定理 <TeX math="a^2+b^2=c^2" /><br />
          ② 两锐角互余 <TeX math="\angle A+\angle B=90°" /><br />
          ③ 三个三角函数
        </p>
        <MeasureSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖动仰角和距离，看楼高怎么变。仰角越大、站得越远，楼就越高。
        </p>
        <p>
          <b>实际测量题的固定套路：</b>
        </p>
        <p className="pl-4 text-sm">
          ① 把实际问题<b>画成图</b>，标出已知的角和边；<br />
          ② 找出（或作出辅助线构造）<b>直角三角形</b>；<br />
          ③ 已知边和要求边分别是「对边/邻边/斜边」中的哪两个，
          就用对应的那个函数；<br />
          ④ <b>回到实际情境补上遗漏</b>（眼高、水面到桥面的距离、仪器高度）。
        </p>
        <p className="text-sm text-zinc-500">
          第 ④ 步是这类题的头号失分点。沙盒里那个 <TeX math="+1.6" />{" "}
          就是——你算出的 <TeX math="d\tan\alpha" /> 只是<b>眼睛以上</b>那一截。
        </p>
        <p>
          常见术语先认清楚：<b>仰角</b>是从水平线往上看的角，
          <b>俯角</b>是往下看的角，
          <b>坡度（坡比）</b><TeX math="i=h:l" /> 其实就是坡角的正切。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="为什么 sin A 永远小于 1？tan A 有上限吗？"
          hint="sin 是「对边 ÷ 斜边」。在直角三角形里，哪条边最长？"
        >
          <b>因为斜边永远是最长的边。</b>
          <p className="mt-2">
            直角所对的边（斜边）一定大于任何一条直角边，
            所以 <TeX math="\frac{\text{对边}}{\text{斜边}}<1" />。
            同理 <TeX math="\cos A<1" />。（锐角情况下都严格小于 1。）
          </p>
          <p className="mt-2">
            <b>tan 就没这个限制了</b>：它是两条直角边的比，
            谁大谁小都可能。角越接近 <TeX math="90°" />，
            对边越长而邻边越短，<TeX math="\tan A" /> 就<b>要多大有多大</b>。
            拖沙盒里的角到 80°，<TeX math="\tan80°\approx5.67" />；
            到 89° 就超过 57 了。
          </p>
          <p className="mt-2">
            这个观察有实用价值：<b>如果你算出 <TeX math="\sin A=1.2" />，
            那一定是算错了</b>，不用往下做。
            这是最省时间的自查方式之一。
          </p>
        </Reveal>
        <Reveal
          question="sin²A + cos²A 等于多少？为什么？"
          hint="把 sin 和 cos 的定义写出来，通分，然后看看分子是什么。"
        >
          <b>恒等于 1。</b>
          <TeX block math="\sin^{2}A+\cos^{2}A=\left(\frac ac\right)^{2}+\left(\frac bc\right)^{2}=\frac{a^{2}+b^{2}}{c^{2}}=\frac{c^{2}}{c^{2}}=1." />
          <p>
            最后一步用的正是<b>勾股定理</b>。
          </p>
          <p className="mt-2">
            <b>所以这个式子不是新知识，它就是勾股定理换了身衣服</b>——
            把三边的关系除以 <TeX math="c^2" /> 归一化之后的样子。
            它在高中叫「<b>同角三角函数的基本关系</b>」，
            是三角恒等变换里用得最多的一条。
          </p>
          <p className="mt-2">
            顺带还有 <TeX math="\tan A=\dfrac{\sin A}{\cos A}" />
            （把 <TeX math="\frac{a/c}{b/c}" /> 约掉 c 就是 <TeX math="\frac ab" />）。
            <b>三个函数其实只有两个是独立的。</b>
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「对边邻边是固定的，AC 就是对边」">
          <b>对边和邻边是相对于「你正在讨论的那个角」的。</b>
          换一个角，两者立刻互换。
          <p className="mt-2">
            在 <TeX math="\mathrm{Rt}\triangle ABC" />（<TeX math="\angle C=90°" />）中：
            对 <TeX math="\angle A" /> 而言，<TeX math="BC" /> 是对边、
            <TeX math="AC" /> 是邻边；对 <TeX math="\angle B" /> 而言正好反过来。
          </p>
          <p className="mt-2">
            这也是 <TeX math="\sin A=\cos B" /> 的原因（A、B 互余）。
            <b>写三角函数之前，先在图上圈出「我说的是哪个角」，
            再标出它的对边和邻边</b>，就不会串。
          </p>
        </Misconception>
        <Misconception wrong="「sin 2A = 2 sin A」">
          <b>完全不成立。</b>sin 不是个可以随便拆的运算符号，
          <TeX math="\sin" /> 后面跟的是角，整体才有意义。
          <p className="mt-2">
            代数字：<TeX math="\sin60°=\frac{\sqrt3}2\approx0.866" />，
            而 <TeX math="2\sin30°=2\times\frac12=1" />。
            <b>0.866 ≠ 1。</b>
          </p>
          <p className="mt-2">
            这和之前反复出现的错误是同一类：
            <TeX math="(a+b)^2\ne a^2+b^2" />、
            <TeX math="\sqrt{a+b}\ne\sqrt a+\sqrt b" />——
            <b>只有加减和数乘能「拆开分配」，其它运算都不行。</b>
            （高中会学正确的公式：<TeX math="\sin2A=2\sin A\cos A" />。）
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              直角三角形中，<TeX math="\angle C=90°" />，<TeX math="AB=10" />，
              <TeX math="\sin A=0.6" />。则 <TeX math="BC" /> 等于？
            </>
          }
          options={[
            { text: "6", correct: true, explain: "sin A = 对边/斜边 = BC/AB = BC/10 = 0.6，所以 BC = 6。（顺带：AC = 8，正是 6-8-10 的勾股数。）" },
            { text: "8", correct: false, explain: "8 是 AC（邻边）。sin A 对应的是对边 BC，别拿错边。" },
            { text: "0.06", correct: false, explain: "把除法做成了乘法。sin A = BC/10，要求 BC 应该是 10 × 0.6。" },
          ]}
        />
        <Quiz
          question={
            <>
              小明眼高 1.5 米，站在离塔 30 米处，测得塔顶仰角 <TeX math="45°" />。塔高是？
            </>
          }
          options={[
            { text: "30 米", correct: false, explain: "算对了眼睛以上那一段（30×tan45° = 30），但漏了眼高。" },
            { text: "31.5 米", correct: true, explain: "眼睛以上部分 = 30 × tan45° = 30 米，再加眼高 1.5 米，共 31.5 米。这个「+眼高」是本类题的必考点。" },
            { text: "28.5 米", correct: false, explain: "眼高应该「加」不是「减」——人眼在地面之上，塔顶到眼睛的高度加上眼睛到地面的高度才是全塔高。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          这一页的三角函数只定义在<b>锐角</b>上（因为要装进直角三角形里）。
          高中第一件事就是把它<b>解放</b>：用单位圆重新定义，
          让角可以是钝角、负角、超过 <TeX math="360°" /> 的角——
          本站的<b>三角函数：圆上的影子</b>那一页讲的就是这件事。
        </p>
        <p>
          解放之后，三角函数会长成<b>周期波</b>，
          用来描述一切来回振动的东西：声音、光、交流电、潮汐、心跳。
          再往上，<b>傅里叶</b>发现任何波形都能拆成正弦波的叠加，
          这条定理撑起了今天所有的音频、图像和通信技术。
        </p>
        <p>
          而 <TeX math="\sin^2A+\cos^2A=1" />——你今天从勾股定理推出来的这个式子——
          会一路跟到大学，变成单位圆的方程、变成复数的模长、
          变成量子力学里概率之和为 1。
        </p>
      </Section>
    </>
  );
}
