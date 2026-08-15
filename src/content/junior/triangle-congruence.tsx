import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：SSA 反例 —— 两个不同的三角形，边边角却完全一样 */
function SsaSandbox() {
  const [show, setShow] = useState<"both" | "first" | "second">("both");
  // 固定：角 A = 30°，AB = 200，BC = 120（BC 不够长，能画出两个三角形）
  const A = (30 * Math.PI) / 180;
  const AB = 200;
  const BC = 120;
  const ax = 60;
  const ay = 230;
  const bx = ax + AB * Math.cos(-A);
  const by = ay + AB * Math.sin(-A);
  // C 在射线 AX 上，且 BC = 120。射线方向为水平
  // |BC|² = (cx-bx)² + (by)²  ... C 在 x 轴上 y=ay
  const dy = ay - by;
  const half = Math.sqrt(Math.max(BC * BC - dy * dy, 0));
  const cx1 = bx - half;
  const cx2 = bx + half;

  return (
    <VizPanel
      title="核心沙盒：为什么「边边角」不能用"
      onReset={() => setShow("both")}
      controls={
        <div className="flex gap-2 flex-wrap">
          {[
            ["both", "两个都看"],
            ["first", "只看三角形 ①"],
            ["second", "只看三角形 ②"],
          ].map(([k, t]) => (
            <button
              key={k}
              onClick={() => setShow(k as typeof show)}
              className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                show === k
                  ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                  : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      }
    >
      <svg viewBox="0 0 380 280" className="w-full select-none">
        {/* 射线 AX */}
        <line x1={ax} y1={ay} x2={360} y2={ay} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.4} />
        {/* AB */}
        <line x1={ax} y1={ay} x2={bx} y2={by} className="stroke-zinc-500" strokeWidth={2.4} />
        {/* 以 B 为心、BC 为半径的圆：和射线交于两点 */}
        <circle cx={bx} cy={by} r={BC} fill="none" stroke="#facc15" strokeWidth={1.4} strokeDasharray="5 4" />

        {(show === "both" || show === "first") && (
          <>
            <line x1={bx} y1={by} x2={cx1} y2={ay} stroke="#38bdf8" strokeWidth={2.6} />
            <circle cx={cx1} cy={ay} r={5} fill="#38bdf8" />
            <text x={cx1 - 6} y={ay + 20} fontSize={13} fill="#38bdf8" fontWeight="600">C₁</text>
          </>
        )}
        {(show === "both" || show === "second") && (
          <>
            <line x1={bx} y1={by} x2={cx2} y2={ay} stroke="#f472b6" strokeWidth={2.6} />
            <circle cx={cx2} cy={ay} r={5} fill="#f472b6" />
            <text x={cx2 - 4} y={ay + 20} fontSize={13} fill="#f472b6" fontWeight="600">C₂</text>
          </>
        )}

        <circle cx={ax} cy={ay} r={4.5} className="fill-zinc-600 dark:fill-zinc-300" />
        <text x={ax - 16} y={ay + 18} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">A</text>
        <circle cx={bx} cy={by} r={4.5} className="fill-zinc-600 dark:fill-zinc-300" />
        <text x={bx + 6} y={by - 8} fontSize={13} className="fill-zinc-600 dark:fill-zinc-300" fontWeight="600">B</text>
        <text x={ax + 34} y={ay - 8} fontSize={12} className="fill-zinc-500">30°</text>
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        两个三角形 <TeX math="ABC_1" /> 和 <TeX math="ABC_2" /> 有<b>同样的 <TeX math="\angle A" />、
        同样的 AB、同样的 BC</b>——边、边、角三个条件全对上，
        可它们<b>明显不一样大</b>。这就是 SSA 不成立的原因：
        以 B 为心画的圆和射线交了<b>两次</b>。
      </p>
    </VizPanel>
  );
}

/** 沙盒二：五组条件哪些能定住三角形 */
function CriteriaSandbox() {
  const [pick, setPick] = useState(0);
  const items = [
    { k: "SSS", t: "三边对应相等", ok: true, why: "三条边一定，三角形的形状和大小就完全定死了。这也是为什么三角形结构最稳固——桥梁、房架都用它。" },
    { k: "SAS", t: "两边及其夹角", ok: true, why: "两条边像张开的圆规，夹角一定，第三条边就被唯一确定。注意必须是「夹角」，不是随便一个角。" },
    { k: "ASA", t: "两角及其夹边", ok: true, why: "一条边固定，两端各出一条射线（角度已定），它们必定交于唯一一点。" },
    { k: "AAS", t: "两角及其中一角的对边", ok: true, why: "两个角定了，第三个角自动定（内角和 180°），于是 AAS 可以转化成 ASA。" },
    { k: "HL", t: "斜边和一条直角边（仅直角三角形）", ok: true, why: "看似是 SSA，但直角这个条件太强：由勾股定理，斜边和一直角边定了，另一直角边也就定了，其实变成了 SSS。" },
    { k: "SSA", t: "两边及其中一边的对角", ok: false, why: "不行。上面的沙盒画出了反例——同样的边边角，能作出两个不一样的三角形。" },
    { k: "AAA", t: "三角对应相等", ok: false, why: "不行。这只能保证「形状一样」，大小可以随便缩放——这叫「相似」，不叫「全等」。" },
  ];
  const it = items[pick];

  return (
    <VizPanel
      title="动手操作：七组条件，哪五组管用"
      onReset={() => setPick(0)}
      controls={
        <div className="flex gap-1.5 flex-wrap">
          {items.map((x, i) => (
            <button
              key={x.k}
              onClick={() => setPick(i)}
              className={`text-sm px-3 py-1.5 rounded-lg border font-mono transition-colors ${
                pick === i
                  ? x.ok
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                  : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
              }`}
            >
              {x.k}
            </button>
          ))}
        </div>
      }
    >
      <div className="py-6 text-center">
        <p className="text-2xl font-mono font-bold mb-1">{it.k}</p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">{it.t}</p>
        <p className={`text-lg font-medium ${it.ok ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
          {it.ok ? "✓ 能判定全等" : "✗ 不能判定全等"}
        </p>
      </div>
      <p className="text-sm text-center text-zinc-600 dark:text-zinc-400">{it.why}</p>
    </VizPanel>
  );
}

export default function TriangleCongruence() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          两个三角形「完全一样」（能重合），叫<b>全等</b>。
          怎么确认？最笨的办法是量六个元素：三条边、三个角，全对上才算。
        </p>
        <p>
          <b>可实际上，量三个就够了。</b>而且不是随便三个——
          必须是特定的组合。这件事一点也不显然，
          却是整个平面几何最实用的工具。
        </p>
        <p>
          为什么实用？因为几何题里大量的「求证两条线段相等」「求证两个角相等」，
          最快的路子都是：<b>先找出一对全等三角形，然后说「对应边（角）相等」</b>。
          全等是几何证明的<b>主引擎</b>。
        </p>
      </Section>

      <Section title="核心沙盒：先看一个不管用的组合">
        <p>
          直接背五条判定容易记混。更好的办法是<b>先搞懂哪一组不行、为什么不行</b>——
          理解了失败的原因，成功的那几条自然就记住了。
        </p>
        <SsaSandbox />
        <p className="text-sm text-zinc-500">
          试试：切换「只看①」「只看②」。两个三角形共用 <TeX math="\angle A" />（30°）
          和边 AB，而且 <TeX math="BC_1=BC_2" />（都是那个黄色圆的半径）。
          <b>边、边、角三样都相同，形状却完全不同。</b>
        </p>
        <p>
          <b>根源在于</b>：给定角 A 和边 AB 之后，
          第三个顶点 C 要满足「到 B 的距离 = 定值」，
          也就是落在<b>一个圆</b>上——而圆和射线可以交两次。
          <b>「两个交点」正是不唯一的来源。</b>
        </p>
      </Section>

      <Section title="关键直觉：五条判定，一张表">
        <CriteriaSandbox />
        <p className="text-sm text-zinc-500">
          试试：点一遍七个按钮，重点看 SSA 和 AAA 为什么被淘汰。
        </p>
        <p>
          记忆的关键<b>不是背首字母，是理解「角必须在哪」</b>：
        </p>
        <p>
          <b>SAS 的 A 必须是「夹角」</b>——夹在两条已知边中间。
          如果角跑到边的外面，就退化成了 SSA，立刻失效。
        </p>
        <p>
          <b>ASA 的 S 必须是「夹边」</b>——夹在两个已知角中间。
          但 AAS（边不在中间）也成立，因为两个角一定，
          第三个角由内角和自动确定，AAS 就变成了 ASA。
        </p>
        <p>
          <b>HL 是直角三角形的特权。</b>它形式上是 SSA
          （斜边、直角边、直角），但因为有勾股定理兜底，
          第三条边被唯一确定，实际上等价于 SSS。
        </p>
        <p className="text-sm text-zinc-500">
          <b>一句话总结：三个条件里至少要有一条边</b>（否则是 AAA，只能相似），
          <b>而且角的位置不能乱</b>（否则是 SSA）。
        </p>
      </Section>

      <Section title="动手操作：写一份规范的证明">
        <p>
          全等证明有固定格式，照着写不会乱。以最常见的题型为例：
        </p>
        <p className="pl-4 border-l-2 border-indigo-400 text-zinc-600 dark:text-zinc-400">
          已知：<TeX math="AB=AD" />，<TeX math="\angle BAC=\angle DAC" />。
          求证：<TeX math="BC=DC" />。
        </p>
        <p><b>证明：</b></p>
        <div className="pl-4 space-y-1 text-sm">
          <p>在 <TeX math="\triangle ABC" /> 和 <TeX math="\triangle ADC" /> 中，</p>
          <p className="pl-4">
            <TeX math="AB=AD" />（已知）
          </p>
          <p className="pl-4">
            <TeX math="\angle BAC=\angle DAC" />（已知）
          </p>
          <p className="pl-4">
            <TeX math="AC=AC" />（<b>公共边</b>）
          </p>
          <p>
            所以 <TeX math="\triangle ABC\cong\triangle ADC" />（<b>SAS</b>）。
          </p>
          <p>
            所以 <TeX math="BC=DC" />（全等三角形<b>对应边</b>相等）。
          </p>
        </div>
        <p className="mt-3 text-sm text-zinc-500">
          <b>三个必须注意的点：</b>
        </p>
        <p className="text-sm">
          <b>①</b> 三个条件要按 <b>边—角—边</b> 的顺序摆好，
          让阅卷人一眼看出你用的是 SAS 而不是 SSA。
        </p>
        <p className="text-sm">
          <b>②</b> <b>公共边、公共角、对顶角</b>是三个「白送的条件」，
          图上有就一定要用——很多题就差这一个条件。
        </p>
        <p className="text-sm">
          <b>③</b> 写 <TeX math="\triangle ABC\cong\triangle ADC" /> 时，
          <b>字母顺序必须一一对应</b>（A 对 A、B 对 D、C 对 C）。
          写成 <TeX math="\triangle ABC\cong\triangle ACD" /> 就错了，
          后面推「对应边相等」会推出错误的结论。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="为什么三角形是「稳定」的，而四边形不是？这和 SSS 有什么关系？"
          hint="想想用四根木条钉成的框架，能不能推动变形？三根呢？"
        >
          <b>因为三角形有 SSS，四边形没有「SSSS」。</b>
          <p className="mt-2">
            三条边长一旦确定，三角形的形状就<b>唯一</b>了（SSS 判定），
            所以三根木条钉成的框架推不动。
          </p>
          <p className="mt-2">
            四边形完全不同：四条边长一样的四边形有<b>无穷多个</b>——
            正方形可以被推成菱形，边长一点没变，形状全变了。
            所以四条边长<b>定不住</b>一个四边形。
          </p>
          <p className="mt-2">
            这就是为什么现实中的桥梁、塔吊、屋架、自行车车架
            全都由<b>三角形</b>构成；而需要活动的地方（伸缩门、升降台）
            反而故意用四边形。
          </p>
          <p className="mt-2">
            <b>一个抽象的判定定理，直接决定了人类怎么盖房子。</b>
          </p>
        </Reveal>
        <Reveal
          question="AAA 只能证相似不能证全等。那有没有办法把「相似」升级成「全等」？"
          hint="相似的两个三角形，差的只是一个「放大倍数」。要让倍数变成 1，需要知道什么？"
        >
          <b>再加任意一条边相等就行。</b>
          <p className="mt-2">
            AAA 保证两个三角形<b>形状相同</b>，
            相差一个放大倍数 k（相似比）。
            只要再知道<b>任何一对对应边相等</b>，
            就得到 <TeX math="k=1" />，于是全等。
          </p>
          <p className="mt-2">
            这其实就是 AAS / ASA：两个角（形状定了）+ 一条边（大小定了）。
            <b>所以五条判定可以这样理解：</b>
          </p>
          <p className="mt-2 pl-4">
            <b>角负责「形状」，边负责「大小」。</b><br />
            三个条件里必须至少有一条边来定大小，
            否则只能确定形状（相似）。
          </p>
          <p className="mt-2">
            这个视角在下一步学<b>相似三角形</b>时会非常有用——
            相似的判定（AA、SAS、SSS）正是全等判定<b>去掉「大小」那一维</b>的版本。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「两边和一个角相等，就能判定全等」">
          <b>必须是「夹角」。</b>角在两边之间是 SAS（成立），
          角在外面是 SSA（不成立，沙盒里有反例）。
          <p className="mt-2">
            这个错误在解题时的表现是：找到了两条边相等和一个角相等，
            <b>没检查角的位置</b>就直接写「SAS」。
          </p>
          <p className="mt-2">
            <b>自查动作：在图上把已知的两条边描出来，
            看那个已知的角是不是正好夹在它们中间。</b>
            不在中间就不能用，得另找条件。
          </p>
        </Misconception>
        <Misconception wrong="「写 △ABC ≌ △DEF 时，字母顺序随便写，反正意思一样」">
          <b>顺序就是对应关系，不能随便。</b>
          写 <TeX math="\triangle ABC\cong\triangle DEF" /> 意味着
          A↔D、B↔E、C↔F，于是 <TeX math="AB=DE" />、
          <TeX math="\angle A=\angle D" />。
          <p className="mt-2">
            如果实际对应的是 A↔E、B↔D，你却写成了 <TeX math="\triangle ABC\cong\triangle DEF" />，
            那后面推出的每一条「对应边相等」都是错的。
          </p>
          <p className="mt-2">
            <b>写之前先在图上标出谁对谁</b>（用相同的记号标相等的边和角），
            然后按标记顺序写字母。这个习惯能避免大量无谓失分。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              两个三角形的两条边分别是 5 和 7，且这两边的<b>夹角</b>都是 <TeX math="40°" />。
              它们全等吗？
            </>
          }
          options={[
            { text: "全等（SAS）", correct: true, explain: "两边及其夹角对应相等，正是 SAS。夹角一定，第三边被唯一确定。" },
            { text: "不一定（SSA）", correct: false, explain: "题目明确说了是「夹角」，所以是 SAS 不是 SSA。如果说的是「5 的对角」才要警惕。" },
            { text: "只相似不全等", correct: false, explain: "边长都给了具体数值（5 和 7 相同），大小已经定死，不只是形状相同。" },
          ]}
        />
        <Quiz
          question={
            <>
              如图常见结构：<TeX math="AB\parallel CD" />，<TeX math="AB=CD" />，
              AC 与 BD 交于 O。要证 <TeX math="\triangle AOB\cong\triangle COD" />，
              最合适的判定是？
            </>
          }
          options={[
            { text: "SSS", correct: false, explain: "题目只给了一对边相等（AB = CD），另外两对边并不已知，凑不出三条边。" },
            { text: "AAS 或 ASA", correct: true, explain: "由 AB∥CD 得内错角 ∠BAO = ∠DCO、∠ABO = ∠CDO（上一页的 Z 形），再加已知 AB = CD。两角加一边，正是 ASA（AB 是两角的夹边）。" },
            { text: "SAS", correct: false, explain: "要用 SAS 需要两对边相等，可这里只有 AB = CD 一对。平行给的是角，不是边。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          全等是几何证明的<b>主力</b>。接下来的每一章都要靠它：
          证平行四边形的性质（对边相等、对角线互相平分）要用全等；
          证等腰三角形「三线合一」要用全等；
          圆里证「垂径定理」还是要用全等。
        </p>
        <p>
          <b>解题时的固定思路</b>：看到要证「两条线段相等」或「两个角相等」，
          先在图上找这两个量各自所在的三角形，
          看能不能证明这两个三角形全等。这一招能解掉初中几何一大半的证明题。
        </p>
        <p>
          再往后，把「大小相同」这个要求放宽成「形状相同」，
          就得到<b>相似三角形</b>——判定定理会少一维，
          但用法完全一样。而全等本身，在大学里会被理解成
          「保持距离的变换（等距变换）下的等价关系」，
          它属于一门叫<b>变换群</b>的学问。
        </p>
      </Section>
    </>
  );
}
