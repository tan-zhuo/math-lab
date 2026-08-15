import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：拖角度和边长，看平行四边形何时变成矩形/菱形/正方形 */
function FamilySandbox() {
  const [deg, setDeg] = useState(60);
  const [b, setB] = useState(150);
  const reset = () => {
    setDeg(60);
    setB(150);
  };

  const a = 150; // 固定一条边
  const rad = (deg * Math.PI) / 180;
  const ox = 70;
  const oy = 250;
  const A = [ox, oy];
  const B = [ox + a, oy];
  const D = [ox + b * Math.cos(rad), oy - b * Math.sin(rad)];
  const C = [B[0] + (D[0] - A[0]), B[1] + (D[1] - A[1])];

  const isRect = Math.abs(deg - 90) < 0.5;
  const isRhom = Math.abs(a - b) < 0.5;
  const name = isRect && isRhom ? "正方形" : isRect ? "矩形" : isRhom ? "菱形" : "一般平行四边形";
  const color = isRect && isRhom ? "#34d399" : isRect ? "#38bdf8" : isRhom ? "#f472b6" : "#818cf8";

  return (
    <VizPanel
      title="核心沙盒：一个平行四边形，四种身份"
      onReset={reset}
      controls={
        <>
          <Slider label="夹角" value={deg} min={30} max={150} step={5} onChange={setDeg} format={(v) => `${v}°`} />
          <Slider label="邻边长" value={b} min={70} max={220} step={10} onChange={setB} format={(v) => String(v)} />
        </>
      }
    >
      <svg viewBox="0 0 400 300" className="w-full select-none">
        <polygon
          points={`${A[0]},${A[1]} ${B[0]},${B[1]} ${C[0]},${C[1]} ${D[0]},${D[1]}`}
          fill={`${color}30`}
          stroke={color}
          strokeWidth={2.6}
        />
        {/* 对角线 */}
        <line x1={A[0]} y1={A[1]} x2={C[0]} y2={C[1]} stroke={color} strokeWidth={1.4} strokeDasharray="5 4" opacity={0.7} />
        <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} stroke={color} strokeWidth={1.4} strokeDasharray="5 4" opacity={0.7} />
        {[
          [A, "A", -16, 18],
          [B, "B", 8, 18],
          [C, "C", 8, -6],
          [D, "D", -16, -6],
        ].map(([pt, t, dx, dy]) => (
          <text
            key={t as string}
            x={(pt as number[])[0] + (dx as number)}
            y={(pt as number[])[1] + (dy as number)}
            fontSize={13}
            fontWeight="600"
            className="fill-zinc-600 dark:fill-zinc-300"
          >
            {t as string}
          </text>
        ))}
        {isRect && (
          <rect x={A[0] + 2} y={A[1] - 18} width={16} height={16} fill="none" stroke={color} strokeWidth={1.6} />
        )}
      </svg>
      <div className="mt-2 text-center">
        <p className="text-lg font-medium" style={{ color }}>
          {name}
        </p>
        <p className="text-xs text-zinc-500 mt-1">
          {isRect && isRhom
            ? "既有直角又有邻边相等 —— 顶配"
            : isRect
              ? "有一个直角了。再把两条邻边调成一样长试试"
              : isRhom
                ? "邻边一样长了。再把夹角调成 90° 试试"
                : "把夹角调到 90°，或把邻边长调到 150"}
        </p>
      </div>
    </VizPanel>
  );
}

/** 沙盒二：四边形家族的从属关系图 */
function HierarchySandbox() {
  const [hi, setHi] = useState<string | null>(null);
  const nodes: { id: string; x: number; y: number; label: string; note: string }[] = [
    { id: "quad", x: 200, y: 30, label: "四边形", note: "任意四条线段首尾相连。内角和 360°。" },
    { id: "trap", x: 90, y: 110, label: "梯形", note: "只有一组对边平行。（等腰梯形的对角线相等、底角相等。）" },
    { id: "para", x: 290, y: 110, label: "平行四边形", note: "两组对边分别平行。对边相等、对角相等、对角线互相平分。" },
    { id: "rect", x: 225, y: 195, label: "矩形", note: "平行四边形 + 一个直角。额外性质：对角线相等。" },
    { id: "rhom", x: 355, y: 195, label: "菱形", note: "平行四边形 + 邻边相等。额外性质：对角线互相垂直、且平分每组对角。" },
    { id: "sq", x: 290, y: 268, label: "正方形", note: "既是矩形又是菱形。对角线相等、垂直、互相平分——全占了。" },
  ];
  const edges: [string, string][] = [
    ["quad", "trap"],
    ["quad", "para"],
    ["para", "rect"],
    ["para", "rhom"],
    ["rect", "sq"],
    ["rhom", "sq"],
  ];
  const find = (id: string) => nodes.find((n) => n.id === id)!;
  const cur = hi ? find(hi) : null;

  return (
    <VizPanel
      title="动手操作：点一点，看家族关系"
      onReset={() => setHi(null)}
      controls={<span className="text-sm text-zinc-500">点下面的方框看它的定义与性质</span>}
    >
      <svg viewBox="0 0 440 310" className="w-full select-none">
        {edges.map(([a, b], i) => {
          const A = find(a);
          const B = find(b);
          return (
            <line key={i} x1={A.x} y1={A.y + 14} x2={B.x} y2={B.y - 14}
              className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.6} />
          );
        })}
        {nodes.map((n) => (
          <g key={n.id} onClick={() => setHi(n.id)} style={{ cursor: "pointer" }}>
            <rect
              x={n.x - 52}
              y={n.y - 14}
              width={104}
              height={28}
              rx={8}
              fill={hi === n.id ? "#818cf855" : "transparent"}
              className={hi === n.id ? "stroke-indigo-500" : "stroke-zinc-300 dark:stroke-zinc-700"}
              strokeWidth={hi === n.id ? 2.2 : 1.4}
            />
            <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize={13} className="fill-zinc-700 dark:fill-zinc-200" fontWeight={hi === n.id ? "700" : "500"}>
              {n.label}
            </text>
          </g>
        ))}
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400 min-h-[3rem]">
        {cur ? (
          <>
            <b>{cur.label}：</b>
            {cur.note}
          </>
        ) : (
          "越往下条件越多、性质也越多。上面的性质下面全部继承——正方形拥有一切。"
        )}
      </p>
    </VizPanel>
  );
}

export default function Quadrilaterals() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          三角形讲完了，接下来是四边形。它比三角形复杂，
          因为<b>四条边定不住形状</b>（上一页说过：正方形能被推成菱形）。
        </p>
        <p>
          所以研究四边形的办法是<b>加条件</b>：
          先要求两组对边平行（平行四边形），
          再要求有个直角（矩形），或者要求邻边相等（菱形），
          两个都要就是正方形。
        </p>
        <p>
          <b>整章四边形其实是一条「不断加条件」的链</b>。
          看懂了这条链，你就不用背几十条零散的性质——
          每加一个条件，多出什么性质，是可以推出来的。
        </p>
      </Section>

      <Section title="核心沙盒：一个图形的四种身份">
        <FamilySandbox />
        <p className="text-sm text-zinc-500">
          试试：<b>①</b> 把夹角拖到 90°，它变成<b>矩形</b>；
          <b>②</b> 回到 60°，把邻边长拖到 150，它变成<b>菱形</b>；
          <b>③</b> 两个都调好，就是<b>正方形</b>。
          注意看两条虚线（对角线）的变化——它们才是区分这几种图形的关键。
        </p>
        <p>
          <b>为什么这四种图形要放在一起讲？</b>因为它们都是平行四边形，
          只是被加了不同的额外条件。而平行四边形的所有性质，
          矩形菱形正方形<b>全部继承</b>。
        </p>
      </Section>

      <Section title="关键直觉：性质表，按「对角线」看最清楚">
        <HierarchySandbox />
        <p className="text-sm text-zinc-500">
          试试：依次点一遍六个方框。注意<b>越往下，性质越多</b>——这不是巧合，
          是因为条件越来越强。
        </p>
        <p>
          最有效的记忆法是<b>只记对角线</b>。对边对角那些性质大同小异，
          真正区分四种图形的是对角线：
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <td className="py-2 pr-4"></td>
                <td className="py-2">互相平分</td>
                <td className="py-2">相等</td>
                <td className="py-2">互相垂直</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">平行四边形</td>
                <td className="py-2 text-emerald-600 dark:text-emerald-400">✓</td>
                <td className="py-2 text-zinc-400">✗</td>
                <td className="py-2 text-zinc-400">✗</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">矩形</td>
                <td className="py-2 text-emerald-600 dark:text-emerald-400">✓</td>
                <td className="py-2 text-emerald-600 dark:text-emerald-400">✓</td>
                <td className="py-2 text-zinc-400">✗</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">菱形</td>
                <td className="py-2 text-emerald-600 dark:text-emerald-400">✓</td>
                <td className="py-2 text-zinc-400">✗</td>
                <td className="py-2 text-emerald-600 dark:text-emerald-400">✓</td>
              </tr>
              <tr>
                <td className="py-2 pr-4">正方形</td>
                <td className="py-2 text-emerald-600 dark:text-emerald-400">✓</td>
                <td className="py-2 text-emerald-600 dark:text-emerald-400">✓</td>
                <td className="py-2 text-emerald-600 dark:text-emerald-400">✓</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <b>这张表还能反过来当判定用</b>：
          对角线互相平分 <TeX math="\Rightarrow" /> 平行四边形；
          再加上相等 <TeX math="\Rightarrow" /> 矩形；
          再加上垂直 <TeX math="\Rightarrow" /> 菱形；
          三个都有 <TeX math="\Rightarrow" /> 正方形。
        </p>
        <p className="text-sm text-zinc-500">
          几何直觉：<b>对角线相等</b>意味着四个顶点到中心等距，
          也就是四点共圆——这正是矩形的特征。
          <b>对角线垂直</b>意味着四条边由两个「等腰三角形的腰」构成，
          于是四边相等——这正是菱形的特征。
        </p>
      </Section>

      <Section title="三角形中位线：连接四边形的桥">
        <p>
          有一条定理在四边形这一章出现频率极高，必须单独提：
        </p>
        <p className="pl-4 border-l-2 border-indigo-400">
          <b>三角形中位线定理</b>：连接三角形两边中点的线段，
          <b>平行于第三边，且等于第三边的一半</b>。
        </p>
        <TeX block math="D,E\ \text{分别是}\ AB,AC\ \text{的中点}\ \Rightarrow\ DE\parallel BC,\quad DE=\tfrac12BC." />
        <p>
          它的威力在于：<b>题目里一出现「中点」，就该想到它</b>。
          最经典的应用是<b>中点四边形</b>：
        </p>
        <p className="pl-4 border-l-2 border-emerald-400">
          任意四边形，依次连接四条边的中点，得到的<b>一定是平行四边形</b>。
        </p>
        <p className="text-sm text-zinc-500">
          证明只有两行：连一条对角线，两个中位线都平行于它、都等于它的一半，
          于是这两条中位线<b>平行且相等</b>，构成平行四边形。
          再往下：原四边形对角线<b>相等</b>时中点四边形是菱形，
          对角线<b>垂直</b>时是矩形，既相等又垂直时是正方形。
          <b>又是「对角线」在做主。</b>
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="「一组对边平行、另一组对边相等」的四边形，一定是平行四边形吗？"
          hint="试着画一个：让 AD∥BC，且 AB = DC。除了平行四边形，还能画出什么？"
        >
          <b>不一定。</b>还可能是<b>等腰梯形</b>。
          <p className="mt-2">
            等腰梯形正好满足：一组对边（上下底）平行，
            另一组对边（两腰）相等——但它<b>不是</b>平行四边形。
          </p>
          <p className="mt-2">
            这是平行四边形判定里最著名的陷阱。<b>正确的判定有五条</b>：
          </p>
          <p className="mt-2 pl-4 text-sm">
            ① 两组对边分别平行 ② 两组对边分别相等<br />
            ③ 一组对边<b>平行且相等</b>（注意是「且」，同一组）<br />
            ④ 两组对角分别相等 ⑤ 对角线互相平分
          </p>
          <p className="mt-2">
            <b>③ 里的「平行且相等」必须是同一组对边</b>。
            题目那句话说的是「这一组平行、那一组相等」，
            跨了组，所以不管用。
          </p>
        </Reveal>
        <Reveal
          question="正方形既是矩形又是菱形。那「矩形是不是正方形」？"
          hint="想想「所有的狗都是动物，所有的动物都是狗吗」。"
        >
          <b>不是</b>（除非它恰好邻边也相等）。
          <p className="mt-2">
            这是<b>包含关系</b>的方向问题：
            正方形 <TeX math="\subset" /> 矩形，但反过来不成立。
            正方形是「特殊的矩形」，矩形不都是正方形。
          </p>
          <p className="mt-2">
            这类判断题在中考里经常以「下列说法正确的是」出现，
            标准答案往往考的就是方向：
          </p>
          <p className="mt-2 pl-4 text-sm">
            「正方形一定是菱形」<b>对</b><br />
            「菱形一定是正方形」<b>错</b><br />
            「矩形的对角线一定相等」<b>对</b><br />
            「对角线相等的四边形一定是矩形」<b>错</b>（等腰梯形也满足）
          </p>
          <p className="mt-2">
            <b>看到「一定」两个字就要警惕方向。</b>
            养成习惯：把「A 一定是 B」翻译成「所有 A 都在 B 里面吗」，
            再对照家族图看一眼。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「对角线互相垂直的四边形是菱形」">
          <b>还得先是平行四边形。</b>随便画一个「风筝形」
          （两组邻边分别相等的四边形），它的对角线也互相垂直，
          但四条边并不都相等，不是菱形。
          <p className="mt-2">
            正确的判定是：<b>平行四边形</b> + 对角线互相垂直 → 菱形；
            或者直接用「四条边都相等」。
          </p>
          <p className="mt-2">
            <b>这一类错误的通病是漏掉了「大前提」。</b>
            矩形、菱形的判定几乎都建立在「已经是平行四边形」之上，
            用之前先确认这个前提有没有。
          </p>
        </Misconception>
        <Misconception wrong="「梯形也是平行四边形的一种」">
          <b>恰恰相反，两者互不包含。</b>
          梯形的定义是「<b>只有一组</b>对边平行」，
          这个「只有」把平行四边形排除在外了。
          <p className="mt-2">
            看家族图：梯形和平行四边形是<b>并列</b>的两支，
            都直接挂在「四边形」下面，中间没有连线。
          </p>
          <p className="mt-2">
            顺带一提，<b>等腰梯形</b>值得单独记住它的性质：
            两底角相等、<b>对角线相等</b>、是轴对称图形。
            它和矩形共享「对角线相等」这一条，也正是上面那道陷阱题的来源。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              平行四边形 ABCD 中，添加一个条件使它成为<b>菱形</b>。下面哪个可以？
            </>
          }
          options={[
            { text: <TeX math="AC=BD" />, correct: false, explain: "对角线相等是「矩形」的判定，不是菱形。" },
            { text: <TeX math="AC\perp BD" />, correct: true, explain: "平行四边形 + 对角线互相垂直 = 菱形。（等价的条件还有「AB = BC」，即一组邻边相等。）" },
            { text: <TeX math="\angle A=90°" />, correct: false, explain: "这给出矩形。要菱形需要的是「边相等」或「对角线垂直」这一类条件。" },
          ]}
        />
        <Quiz
          question={
            <>
              四边形 ABCD 的对角线<b>互相垂直</b>，依次连接四边中点得到的中点四边形是？
            </>
          }
          options={[
            { text: "菱形", correct: false, explain: "反了。中点四边形的边平行于原四边形的对角线，所以原对角线「垂直」会让中点四边形的邻边垂直——那是矩形。" },
            { text: "矩形", correct: true, explain: "中点四边形的两组对边分别平行于原四边形的两条对角线。原对角线互相垂直 ⟹ 中点四边形邻边互相垂直 ⟹ 有直角的平行四边形 = 矩形。" },
            { text: "正方形", correct: false, explain: "还要再加「原对角线相等」才行。只垂直只能得到矩形。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          四边形这一章真正教给你的，是<b>「用条件的层级组织知识」</b>这个方法。
          与其背二十条性质，不如记住一张家族图和一张对角线表——
          剩下的都能当场推出来。
        </p>
        <p>
          这一章还是<b>全等三角形的大练兵场</b>：
          平行四边形几乎每一条性质的证明，
          都是「连一条对角线，证两个三角形全等」。
        </p>
        <p>
          往后，中点四边形、面积分割这类问题会在中考压轴题里反复出现；
          而「用对角线刻画图形」的思路，
          在高中解析几何里会变成「用向量刻画图形」——
          比如「对角线互相垂直」写成 <TeX math="\vec{AC}\cdot\vec{BD}=0" />，
          一个式子就说完了。
        </p>
      </Section>
    </>
  );
}
