import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：相似比 k，边长 ×k，面积 ×k² */
function ScaleSandbox() {
  const [k, setK] = useState(2);
  const reset = () => setK(2);
  const base = 52;
  const tri = (s: number, ox: number, oy: number, color: string) => (
    <polygon
      points={`${ox},${oy} ${ox + 3 * s},${oy} ${ox},${oy - 2 * s}`}
      fill={`${color}35`}
      stroke={color}
      strokeWidth={2.2}
    />
  );

  return (
    <VizPanel
      title="核心沙盒：边放大 k 倍，面积放大 k² 倍"
      onReset={reset}
      controls={
        <Slider label="相似比 k" value={k} min={1} max={3} step={0.25} onChange={setK} format={(v) => v.toFixed(2)} />
      }
    >
      <svg viewBox="0 0 420 250" className="w-full select-none">
        {/* 网格：显示面积单位 */}
        {Array.from({ length: 12 }, (_, i) => (
          <line key={`v${i}`} x1={30 + i * 30} y1={30} x2={30 + i * 30} y2={220} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={0.7} />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <line key={`h${i}`} x1={30} y1={40 + i * 30} x2={390} y2={40 + i * 30} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={0.7} />
        ))}
        {tri(base / 2, 40, 210, "#38bdf8")}
        {tri((base / 2) * k, 200, 210, "#f472b6")}
        <text x={40} y={228} fontSize={12} fill="#38bdf8" fontWeight="600">原图</text>
        <text x={200} y={228} fontSize={12} fill="#f472b6" fontWeight="600">放大 {k.toFixed(2)} 倍</text>
      </svg>
      <div className="mt-2 overflow-x-auto">
        <table className="mx-auto text-sm border-collapse">
          <tbody>
            <tr className="text-zinc-500">
              <td className="px-3 py-1.5"></td>
              <td className="px-3 py-1.5">原图</td>
              <td className="px-3 py-1.5">放大后</td>
              <td className="px-3 py-1.5">倍数</td>
            </tr>
            <tr className="border-t border-zinc-200 dark:border-zinc-800">
              <td className="px-3 py-1.5 text-zinc-500">对应边</td>
              <td className="px-3 py-1.5 font-mono">3</td>
              <td className="px-3 py-1.5 font-mono">{(3 * k).toFixed(2)}</td>
              <td className="px-3 py-1.5 font-mono text-sky-600 dark:text-sky-400">{k.toFixed(2)}</td>
            </tr>
            <tr className="border-t border-zinc-200 dark:border-zinc-800">
              <td className="px-3 py-1.5 text-zinc-500">周长</td>
              <td className="px-3 py-1.5 font-mono">~8.6</td>
              <td className="px-3 py-1.5 font-mono">{(8.606 * k).toFixed(2)}</td>
              <td className="px-3 py-1.5 font-mono text-sky-600 dark:text-sky-400">{k.toFixed(2)}</td>
            </tr>
            <tr className="border-t border-zinc-200 dark:border-zinc-800">
              <td className="px-3 py-1.5 text-zinc-500">面积</td>
              <td className="px-3 py-1.5 font-mono">3</td>
              <td className="px-3 py-1.5 font-mono">{(3 * k * k).toFixed(2)}</td>
              <td className="px-3 py-1.5 font-mono text-rose-600 dark:text-rose-400 font-bold">{(k * k).toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        边和周长都是 <b>k 倍</b>，只有面积是 <b>k² 倍</b>——这是全章最容易忘的一条。
      </p>
    </VizPanel>
  );
}

/** 沙盒二：A 字型与 X 字型 */
function ShapeSandbox() {
  const [t, setT] = useState<"A" | "X">("A");
  return (
    <VizPanel
      title="动手操作：认出这两个形状，题就解一半了"
      onReset={() => setT("A")}
      controls={
        <div className="flex gap-2">
          {(["A", "X"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setT(k)}
              className={`text-sm px-4 py-1.5 rounded-lg border font-mono transition-colors ${
                t === k ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" : "border-zinc-200 dark:border-zinc-800"
              }`}
            >
              {k} 字型
            </button>
          ))}
        </div>
      }
    >
      <svg viewBox="0 0 400 250" className="w-full select-none">
        {t === "A" ? (
          <>
            <polygon points="200,30 90,210 310,210" fill="#818cf822" stroke="#818cf8" strokeWidth={2.2} />
            <line x1={145} y1={120} x2={255} y2={120} stroke="#34d399" strokeWidth={2.6} />
            <text x={196} y={24} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">A</text>
            <text x={78} y={224} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">B</text>
            <text x={314} y={224} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">C</text>
            <text x={132} y={114} fontSize={13} fill="#34d399" fontWeight="600">D</text>
            <text x={260} y={114} fontSize={13} fill="#34d399" fontWeight="600">E</text>
          </>
        ) : (
          <>
            <line x1={80} y1={40} x2={320} y2={210} className="stroke-zinc-500" strokeWidth={2.2} />
            <line x1={320} y1={40} x2={80} y2={210} className="stroke-zinc-500" strokeWidth={2.2} />
            <line x1={80} y1={40} x2={320} y2={40} stroke="#818cf8" strokeWidth={2.6} />
            <line x1={80} y1={210} x2={320} y2={210} stroke="#34d399" strokeWidth={2.6} />
            <text x={70} y={34} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">A</text>
            <text x={324} y={34} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">B</text>
            <text x={324} y={224} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">C</text>
            <text x={70} y={224} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">D</text>
            <circle cx={200} cy={125} r={4} className="fill-zinc-600 dark:fill-zinc-300" />
            <text x={206} y={121} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">O</text>
          </>
        )}
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        {t === "A" ? (
          <>
            <b>A 字型：</b><TeX math="DE\parallel BC" /> ⟹{" "}
            <TeX math="\triangle ADE\sim\triangle ABC" />。
            公共角 <TeX math="\angle A" /> + 同位角相等，AA 判定。
          </>
        ) : (
          <>
            <b>X 字型（8 字型）：</b><TeX math="AB\parallel CD" /> ⟹{" "}
            <TeX math="\triangle AOB\sim\triangle COD" />。
            对顶角 + 内错角相等，AA 判定。
          </>
        )}
      </p>
    </VizPanel>
  );
}

export default function Similarity() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          全等要求「一模一样」，太严格了。现实里更常见的是<b>形状一样、大小不同</b>：
          地图和实地、照片和真人、模型和真车、大小两个齿轮。
        </p>
        <p>
          这种关系叫<b>相似</b>。它比全等宽松一档，也因此有用得多——
          <b>因为它让你能用小的量出大的</b>：
          量不到楼有多高，就量它的影子；
          过不了河，就在岸上做个相似三角形。
        </p>
        <p>
          相似的两个条件：<b>对应角相等</b>（形状一样）
          + <b>对应边成比例</b>（大小按同一倍数缩放）。
          那个倍数叫<b>相似比</b>，记作 k。
        </p>
      </Section>

      <Section title="核心沙盒：k 倍的边，k² 倍的面积">
        <ScaleSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 k 拖到 2。边长翻倍、周长翻倍，可<b>面积变成了 4 倍</b>；
          拖到 3，面积变成 9 倍。
        </p>
        <p>
          <b>为什么面积是 k²？</b>因为面积是「长 × 宽」这样的<b>两个长度相乘</b>，
          每个长度都放大了 k 倍，乘积自然放大 <TeX math="k\times k=k^2" /> 倍。
        </p>
        <TeX block math="\frac{\text{周长}_1}{\text{周长}_2}=k,\qquad \frac{S_1}{S_2}=k^{2}." />
        <p className="text-sm text-zinc-500">
          顺着这个逻辑往下推：<b>体积</b>是三个长度相乘，所以是 <TeX math="k^3" /> 倍。
          这解释了一件生活常识：<b>身高翻倍的人，体重会变成 8 倍</b>
          （所以巨人在现实中会被自己压垮，而蚂蚁能举起自身几十倍的重量）。
        </p>
      </Section>

      <Section title="关键直觉：判定只要三条，而且第一条就够用九成">
        <p>
          相似的判定是全等判定<b>去掉「大小」那一维</b>的版本：
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <td className="py-2 pr-4">相似判定</td>
                <td className="py-2">内容</td>
                <td className="py-2">对应的全等判定</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>AA</b></td>
                <td className="py-2">两角对应相等</td>
                <td className="py-2 text-zinc-500">ASA / AAS（少了那条边）</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>SAS</b></td>
                <td className="py-2">两边成比例且夹角相等</td>
                <td className="py-2 text-zinc-500">SAS（相等换成成比例）</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><b>SSS</b></td>
                <td className="py-2">三边对应成比例</td>
                <td className="py-2 text-zinc-500">SSS（相等换成成比例）</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <b>AA 是绝对主力。</b>因为角最容易找——
          有平行线就有相等的角，有公共角就白送一个，
          有直角就又送一个。<b>实战中九成的相似题都用 AA。</b>
        </p>
        <p className="text-sm text-zinc-500">
          注意全等有五条判定（多了 HL），相似只有三条：
          <b>没有 AAA</b>（因为 AA 就够了，第三个角自动相等），
          <b>也没有 SSA</b>（和全等一样，SSA 不成立）。
        </p>
      </Section>

      <Section title="动手操作：两个必须一眼认出的图形">
        <p>
          中考里的相似题，图形<b>翻来覆去就这两种</b>。练到看见就条件反射：
        </p>
        <ShapeSandbox />
        <p className="text-sm text-zinc-500">
          试试：切换 A 字型和 X 字型。它们的共同点是<b>都有一组平行线</b>——
          平行线负责提供相等的角，剩下一个角由「公共角」或「对顶角」白送。
        </p>
        <p>
          由 A 字型直接得到一条极常用的定理：
        </p>
        <p className="pl-4 border-l-2 border-indigo-400">
          <b>平行线分线段成比例</b>：<TeX math="DE\parallel BC" /> 时，
        </p>
        <TeX block math="\frac{AD}{DB}=\frac{AE}{EC},\qquad \frac{AD}{AB}=\frac{AE}{AC}=\frac{DE}{BC}." />
        <p className="text-sm text-zinc-500">
          <b>写比例时最容易出错的是「上下不对应」。</b>
          安全做法：<b>先写清楚哪两个三角形相似、字母怎么对应</b>
          （<TeX math="\triangle ADE\sim\triangle ABC" /> 表示 A↔A、D↔B、E↔C），
          然后严格按这个顺序写比例，一定不会错。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="怎么用一根竹竿量出旗杆的高度？"
          hint="同一时刻，阳光是平行的。竹竿和它的影子、旗杆和它的影子，构成了什么？"
        >
          <b>用影子做相似三角形。</b>
          <p className="mt-2">
            同一时刻太阳光是平行的，所以竹竿与影子构成的直角三角形，
            和旗杆与影子构成的直角三角形<b>相似</b>
            （都有直角，太阳高度角也相同，AA 判定）。于是
          </p>
          <TeX block math="\frac{\text{旗杆高}}{\text{旗杆影长}}=\frac{\text{竹竿高}}{\text{竹竿影长}}." />
          <p>
            比如竹竿 1.5 米、影子 2 米，旗杆影子 12 米，
            那么旗杆高 <TeX math="1.5\times12\div2=9" /> 米。
          </p>
          <p className="mt-2">
            据说泰勒斯就是用这个办法量出了金字塔的高度，
            那是公元前六世纪的事。<b>相似是人类最早的「遥测」技术。</b>
          </p>
          <p className="mt-2">
            同类办法还有：用镜子（入射角 = 反射角）、
            用标杆（人眼—标杆顶—目标顶三点共线）。
            <b>核心永远是「造出两个相似三角形，用能量的推不能量的」。</b>
          </p>
        </Reveal>
        <Reveal
          question="两个三角形相似比是 2:3，周长差 10，面积和是 78。求各自的面积。"
          hint="周长比是 2:3，面积比是多少？设面积为 4t 和 9t 试试。"
        >
          周长比 = 相似比 = <TeX math="2:3" />，设周长为 <TeX math="2m" /> 和{" "}
          <TeX math="3m" />，由 <TeX math="3m-2m=10" /> 得 <TeX math="m=10" />
          （周长分别是 20 和 30）。
          <p className="mt-2">
            面积比 = <TeX math="k^2=4:9" />，设面积为 <TeX math="4t" /> 和{" "}
            <TeX math="9t" />：
          </p>
          <TeX block math="4t+9t=78\ \Rightarrow\ 13t=78\ \Rightarrow\ t=6." />
          <p>
            所以面积分别是 <b>24</b> 和 <b>54</b>。
          </p>
          <p className="mt-2">
            <b>这题考的就是「周长比是 k、面积比是 k²」这个区别。</b>
            把面积也按 2:3 去设，答案就全错了。
            <b>做题时把「比是 k 还是 k²」在草稿纸上写清楚再动笔。</b>
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「相似比是 3，所以面积比也是 3」">
          <b>面积比是 9。</b>这是相似这一章的头号失分点，
          考试年年考、年年错。
          <p className="mt-2">
            记忆锚点：一个 <TeX math="2\times2" /> 的正方形放大 3 倍变成{" "}
            <TeX math="6\times6" />。边从 2 到 6 是 3 倍，
            面积从 4 到 36 是 <b>9 倍</b>。画一次图，终身不忘。
          </p>
          <p className="mt-2">
            同理，<b>体积比是 <TeX math="k^3" /></b>。
            所以「一个西瓜直径是另一个的 2 倍，价格该贵几倍」的答案是 <b>8 倍</b>，
            不是 2 倍——买西瓜时用得上。
          </p>
        </Misconception>
        <Misconception wrong="「写 △ABC ∽ △DEF 时，只要相似就行，字母顺序无所谓」">
          和全等一样，<b>顺序就是对应关系</b>。
          写 <TeX math="\triangle ABC\sim\triangle DEF" /> 意味着{" "}
          <TeX math="\frac{AB}{DE}=\frac{BC}{EF}=\frac{CA}{FD}" />。
          <p className="mt-2">
            顺序写错，后面每一个比例式都是错的。
            而相似题往往是「列比例—解方程」，
            <b>比例列错了，后面算得再对也是零分</b>。
          </p>
          <p className="mt-2">
            <b>防错习惯</b>：先在图上把相等的角标好记号（单弧、双弧），
            再按记号配对写字母。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              <TeX math="\triangle ABC\sim\triangle DEF" />，相似比为 <TeX math="1:4" />。
              若 <TeX math="\triangle ABC" /> 的面积是 5，则 <TeX math="\triangle DEF" /> 的面积是？
            </>
          }
          options={[
            { text: "20", correct: false, explain: "这是按边长比 4 倍算的。面积比是相似比的平方 = 16。" },
            { text: "80", correct: true, explain: "面积比 = k² = 1:16，所以 △DEF 面积 = 5 × 16 = 80。" },
            { text: "40", correct: false, explain: "既不是 4 倍也不是 16 倍。面积比一定是 k²，这里 k=4 所以是 16 倍。" },
          ]}
        />
        <Quiz
          question={
            <>
              <TeX math="\triangle ABC" /> 中 <TeX math="DE\parallel BC" />，
              <TeX math="AD=2" />，<TeX math="DB=3" />，<TeX math="DE=4" />。
              则 <TeX math="BC" /> 等于？
            </>
          }
          options={[
            { text: "6", correct: false, explain: "用错了比。相似比是 AD:AB = 2:5，不是 AD:DB = 2:3。分母要用整条边 AB = 2+3 = 5。" },
            { text: "10", correct: true, explain: "A 字型：△ADE ∽ △ABC，相似比 = AD:AB = 2:(2+3) = 2:5。所以 DE:BC = 2:5，即 4:BC = 2:5，BC = 10。" },
            { text: "8", correct: false, explain: "这是把比例当成 1:2 算的。仔细看：AB = AD + DB = 5，不是 4。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          相似是<b>下一页锐角三角函数的地基</b>：
          正因为「所有 30° 直角三角形都相似」，
          它们的边长比才是一个固定的数，
          <TeX math="\sin30°=0.5" /> 才有意义。
          <b>没有相似，三角函数根本无法定义。</b>
        </p>
        <p>
          往上，相似在高中会变成<b>位似变换</b>与<b>向量的数乘</b>
          （<TeX math="\vec{OB}=k\vec{OA}" /> 就是把图形以 O 为中心放大 k 倍）；
          <TeX math="k^2" />、<TeX math="k^3" /> 这个规律在物理里叫<b>标度律</b>，
          解释了为什么动物体型有上限、为什么小动物散热快。
        </p>
        <p>
          再往深处，「形状相同、大小不同」这个想法推到极致，
          就是<b>分形</b>——一个图形放大后和自己一模一样。
          本站前沿专题里的拓扑数据分析、高维几何，都用得上这个直觉。
        </p>
      </Section>
    </>
  );
}
