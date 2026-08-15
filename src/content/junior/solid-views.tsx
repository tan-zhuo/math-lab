import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 一个 3×3 底面上的小方块堆，用「每格放几层」描述 */
type Grid = number[][]; // [行(从后到前)][列(从左到右)] = 高度

const PRESETS: { name: string; g: Grid }[] = [
  { name: "L 形", g: [[1, 0, 0], [1, 0, 0], [1, 1, 1]] },
  { name: "阶梯", g: [[3, 0, 0], [2, 2, 0], [1, 1, 1]] },
  { name: "陷阱形", g: [[1, 1, 1], [1, 0, 1], [1, 1, 1]] },
];

function viewsOf(g: Grid) {
  // 主视图（从前往后看）：每一「列」取该列所有行的最大高度
  const front = [0, 1, 2].map((c) => Math.max(...[0, 1, 2].map((r) => g[r][c])));
  // 左视图（从左往右看）：每一「行」取该行所有列的最大高度
  const side = [0, 1, 2].map((r) => Math.max(...[0, 1, 2].map((c) => g[r][c])));
  // 俯视图：有没有方块
  const top = g.map((row) => row.map((h) => (h > 0 ? 1 : 0)));
  return { front, side, top };
}

function BarView({ hs, label }: { hs: number[]; label: string }) {
  const U = 26;
  return (
    <div className="text-center">
      <svg viewBox={`0 0 ${3 * U + 4} ${3 * U + 4}`} width={3 * U + 4} height={3 * U + 4}>
        {[0, 1, 2].map((c) =>
          [0, 1, 2].map((lvl) => (
            <rect
              key={`${c}-${lvl}`}
              x={2 + c * U}
              y={2 + (2 - lvl) * U}
              width={U}
              height={U}
              fill={lvl < hs[c] ? "#818cf855" : "transparent"}
              className="stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth={1}
            />
          ))
        )}
      </svg>
      <p className="text-xs text-zinc-500 mt-1">{label}</p>
    </div>
  );
}

function TopView({ t, label }: { t: number[][]; label: string }) {
  const U = 26;
  return (
    <div className="text-center">
      <svg viewBox={`0 0 ${3 * U + 4} ${3 * U + 4}`} width={3 * U + 4} height={3 * U + 4}>
        {t.map((row, r) =>
          row.map((v, c) => (
            <rect
              key={`${r}-${c}`}
              x={2 + c * U}
              y={2 + r * U}
              width={U}
              height={U}
              fill={v ? "#34d39955" : "transparent"}
              className="stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth={1}
            />
          ))
        )}
      </svg>
      <p className="text-xs text-zinc-500 mt-1">{label}</p>
    </div>
  );
}

/** 沙盒一：三视图 */
function ViewsSandbox() {
  const [i, setI] = useState(0);
  const g = PRESETS[i].g;
  const { front, side, top } = viewsOf(g);
  const total = g.flat().reduce((a, b) => a + b, 0);

  return (
    <VizPanel
      title="核心沙盒：同一堆方块，三个方向拍三张照片"
      onReset={() => setI(0)}
      controls={
        <div className="flex gap-2 flex-wrap">
          {PRESETS.map((p, k) => (
            <button
              key={p.name}
              onClick={() => setI(k)}
              className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                i === k ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      }
    >
      <div className="mb-4">
        <p className="text-xs text-zinc-500 text-center mb-2">
          俯视图上的数字 = 那一格摞了几层（共 {total} 块）
        </p>
        <div className="flex justify-center">
          <svg viewBox="0 0 90 90" width={110} height={110}>
            {g.map((row, r) =>
              row.map((h, c) => (
                <g key={`${r}-${c}`}>
                  <rect x={c * 30} y={r * 30} width={30} height={30}
                    fill={h > 0 ? "#facc1533" : "transparent"}
                    className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
                  {h > 0 && (
                    <text x={c * 30 + 15} y={r * 30 + 20} textAnchor="middle" fontSize={14}
                      className="fill-zinc-700 dark:fill-zinc-200" fontWeight="600">{h}</text>
                  )}
                </g>
              ))
            )}
          </svg>
        </div>
      </div>
      <div className="flex justify-center gap-6 flex-wrap">
        <BarView hs={front} label="主视图（从前看）" />
        <BarView hs={side} label="左视图（从左看）" />
        <TopView t={top} label="俯视图（从上看）" />
      </div>
    </VizPanel>
  );
}

/** 沙盒二：正方体展开图 —— 有效 vs 无效 */
function NetSandbox() {
  const [i, setI] = useState(0);
  const nets: { name: string; cells: [number, number][]; ok: boolean; why: string }[] = [
    { name: "1-4-1 型", cells: [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]], ok: true, why: "最常见的一类：中间一排四个，上下各挂一个。这一类共有 6 种（上下那两个可以挂在不同位置）。" },
    { name: "2-3-1 型", cells: [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 3]], ok: true, why: "阶梯状的一类，共 3 种。判断诀窍：没有出现「田」字，也没有「凹」字。" },
    { name: "田字形", cells: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]], ok: false, why: "凡是出现 2×2 的「田」字，一定折不成正方体——那四个面折起来会重叠。这是最好用的排除法。" },
  ];
  const n = nets[i];
  const U = 34;

  return (
    <VizPanel
      title="动手操作：哪些图能折成正方体"
      onReset={() => setI(0)}
      controls={
        <div className="flex gap-2 flex-wrap">
          {nets.map((x, k) => (
            <button
              key={x.name}
              onClick={() => setI(k)}
              className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                i === k
                  ? x.ok
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                  : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
              }`}
            >
              {x.name}
            </button>
          ))}
        </div>
      }
    >
      <div className="flex justify-center py-4">
        <svg viewBox={`0 0 ${4 * U + 4} ${3 * U + 4}`} width={4 * U + 4} height={3 * U + 4}>
          {n.cells.map(([r, c], k) => (
            <rect key={k} x={2 + c * U} y={2 + r * U} width={U} height={U}
              fill={n.ok ? "#34d39944" : "#f43f5e44"}
              stroke={n.ok ? "#34d399" : "#f43f5e"} strokeWidth={1.8} />
          ))}
        </svg>
      </div>
      <p className={`text-center text-lg font-medium ${n.ok ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
        {n.ok ? "✓ 能折成正方体" : "✗ 折不成"}
      </p>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">{n.why}</p>
    </VizPanel>
  );
}

export default function SolidViews() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          现实是三维的，纸和屏幕是二维的。
          <b>怎么把立体的东西准确地画在平面上？</b>
          这是工程师、建筑师、产品设计师每天都要解决的问题。
        </p>
        <p>
          有两套标准答案，也是这一页的两个主题：
        </p>
        <p className="pl-4">
          <b>三视图</b>——从三个方向各拍一张「照片」，
          三张合起来就能还原立体。图纸、机械制图用的就是它。<br />
          <b>展开图</b>——把盒子沿棱剪开摊平。
          做包装盒、剪纸模型、算表面积时要用。
        </p>
        <p>
          两者都是<b>降维</b>：把三维信息压成二维，
          同时保证<b>不丢失关键信息</b>。
        </p>
      </Section>

      <Section title="核心沙盒：三个方向的三张照片">
        <ViewsSandbox />
        <p className="text-sm text-zinc-500">
          试试：切换三种堆法，看三张视图怎么变。
          特别注意第三个「陷阱形」——中间少了一块，
          可<b>三视图和实心的 3×3 一模一样</b>，看不出来。
        </p>
        <p>三视图的画法规则：</p>
        <p className="pl-4">
          <b>主视图</b>（从前往后看）：每一竖列画到<b>该列的最大高度</b>；<br />
          <b>左视图</b>（从左往右看）：每一横排画到<b>该排的最大高度</b>；<br />
          <b>俯视图</b>（从上往下看）：有方块的格子涂上就行。
        </p>
        <p>
          <b>核心是「取最大值」</b>——因为你看到的是最前面（最左边、最上面）那一块，
          后面被挡住的一概看不见。
        </p>
        <p className="text-sm text-zinc-500">
          三视图之间有对齐关系，工程上叫「<b>长对正、高平齐、宽相等</b>」：
          主视图和俯视图的<b>长度</b>要对齐，
          主视图和左视图的<b>高度</b>要一样，
          俯视图和左视图的<b>宽度</b>要一致。画图时靠这三条自查。
        </p>
      </Section>

      <Section title="关键直觉：三视图会丢信息">
        <p>
          沙盒里的「陷阱形」揭示了一件重要的事：
          <b>三视图不能百分之百还原立体</b>。
        </p>
        <p>
          中间那块挖不挖掉，三张视图完全一样——
          因为被挖掉的位置<b>三个方向都被别的方块挡住了</b>。
        </p>
        <p>
          所以中考里有一类经典题：
        </p>
        <p className="pl-4 border-l-2 border-indigo-400">
          「已知三视图，问最少 / 最多需要多少个小方块？」
        </p>
        <p>
          <b>解法</b>：先由俯视图确定哪些格子有方块，
          再由主视图和左视图确定每一格<b>可能的高度范围</b>：
        </p>
        <p className="pl-4 text-sm">
          每一格的高度 <TeX math="\le" /> <b>min</b>（该列主视图高度，该排左视图高度）；<br />
          <b>最多</b>：每一格都取到这个上限；<br />
          <b>最少</b>：只要保证每一列、每一排的最大值都被<b>某一格</b>达到即可，其余格取 1。
        </p>
        <p className="text-sm text-zinc-500">
          <b>「视图给的是上限，不是确切值」</b>——抓住这一句，这类题就不会做错。
        </p>
      </Section>

      <Section title="动手操作：正方体的 11 种展开图">
        <p>
          把正方体沿棱剪开摊平，能得到<b>11 种</b>不同的展开图
          （旋转和翻转算同一种）。不用背，记两条判据就够：
        </p>
        <NetSandbox />
        <p className="text-sm text-zinc-500">
          试试：切换三个图形。前两个能折成，第三个不能。
        </p>
        <p>
          <b>排除法（最实用）：</b>
        </p>
        <p className="pl-4">
          <b>① 出现 2×2 的「田」字 → 一定不行。</b><br />
          <b>② 出现「凹」字（一排三个，两端各往同一侧突出）→ 一定不行。</b>
        </p>
        <p>
          <b>分类法：</b>11 种可以按「最长那一排有几个」分成四类——
          <b>1-4-1 型</b>（6 种）、<b>2-3-1 型</b>（3 种）、
          <b>2-2-2 型</b>（1 种）、<b>3-3 型</b>（1 种）。
        </p>
        <p>
          还有一类常考题：<b>找相对面</b>。
          在展开图上，<b>相隔一格（中间夹一个）的两个面</b>，
          折起来一定是相对面；同一行里「一、二、三」的第一个和第三个就是一对。
        </p>
        <p className="text-sm text-zinc-500">
          口诀「<b>Z 端是对面</b>」：在展开图上找到一个 Z 字形，
          它的两个端点就是相对面。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="一个几何体的三视图都是正方形，它一定是正方体吗？"
          hint="想想沙盒里的「陷阱形」。三视图相同，实物一定相同吗？"
        >
          <b>不一定。</b>
          <p className="mt-2">
            最直接的反例：把正方体<b>内部</b>挖空（留个空心壳），
            三视图完全不变。或者像沙盒里那样，
            挖掉中间被四面包住的小块。
          </p>
          <p className="mt-2">
            更有意思的反例：一个正方体<b>切掉一个角</b>之后，
            如果切口方向合适，从三个正方向看过去仍可能是正方形
            （被其它部分挡住了）。
          </p>
          <p className="mt-2">
            <b>结论：三视图是必要条件，不是充分条件。</b>
            它保证「从这三个方向看是这样」，
            但不保证「物体就长这样」。
          </p>
          <p className="mt-2">
            这也是为什么真实的工程图纸除了三视图，
            还要加<b>剖视图</b>和<b>尺寸标注</b>——就是为了补上丢掉的信息。
          </p>
        </Reveal>
        <Reveal
          question="为什么正方体的展开图正好是 11 种，不多不少？"
          hint="展开图必须是 6 个正方形连在一起（多连块），而且折起来不能重叠。先数一数 6 个正方形能拼成多少种图形。"
        >
          思路分两步：
          <p className="mt-2">
            <b>第一步</b>：6 个正方形<b>边对边</b>连成一片的图形（叫「六联骨牌」）
            一共有 <b>35 种</b>。
          </p>
          <p className="mt-2">
            <b>第二步</b>：逐一检验哪些能折成正方体。
            折不成的原因只有一个——<b>有两个面会重叠</b>。
            35 种里恰好有 <b>11 种</b>能折成。
          </p>
          <p className="mt-2">
            那两条排除法（田字、凹字）就是从这个检验里总结出来的：
            <b>田字必然导致重叠</b>，凹字也是。
          </p>
          <p className="mt-2">
            <b>值得注意的是「11」这个数没有漂亮公式</b>，
            它是<b>穷举数出来的</b>。数学里有大量这样的结论——
            不是推出来的，是数出来的。
            （四维超立方体的展开体有 261 种，也是计算机数出来的。）
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「左视图就是把主视图左右翻一下」">
          <b>完全不是。</b>主视图和左视图是从<b>互相垂直</b>的两个方向看的，
          反映的是物体<b>不同的两个维度</b>：
          主视图显示「长 × 高」，左视图显示「宽 × 高」。
          <p className="mt-2">
            沙盒里的「阶梯」形就是例子：主视图是 3-2-1 的阶梯，
            左视图也是阶梯但方向不同，它们不是镜像关系。
          </p>
          <p className="mt-2">
            <b>正确做法：老老实实站到物体左边去「看」一遍</b>，
            按「每一横排取最大高度」画。别想着从主视图变换过来。
          </p>
        </Misconception>
        <Misconception wrong="「展开图上挨着的两个面，折起来还是挨着」">
          <b>挨着的确实还挨着（成为相邻面），但很多人反过来用错了</b>：
          以为「展开图上离得远的面折起来也离得远」。
          <p className="mt-2">
            实际上展开图会<b>严重扭曲距离感</b>：
            1-4-1 型里，最左边和最右边那两个格子，
            折起来是<b>相邻</b>的（因为那一排绕了一圈接上了）。
          </p>
          <p className="mt-2">
            <b>判断相对面要用「隔一个」的规则，不能靠肉眼估距离。</b>
            实在拿不准，就找张纸真剪一个折折看——
            这一章是初中数学里少数<b>动手比想象快</b>的内容。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              一个几何体由若干小正方体搭成，俯视图每格标着层数：
              <TeX math="\begin{pmatrix}2&1\\1&3\end{pmatrix}" />。
              它的主视图（从前往后看，前排是第二行）每列高度是？
            </>
          }
          options={[
            { text: "2 和 3", correct: false, explain: "这是取了对角线上的两个数。主视图要按「列」取最大值：第一列有 2 和 1，第二列有 1 和 3。" },
            { text: "2 和 3（第一列 max(2,1)=2，第二列 max(1,3)=3）", correct: true, explain: "主视图每一竖列取该列所有行的最大高度：第一列 max(2,1) = 2，第二列 max(1,3) = 3。答案数值上确实是 2 和 3，但理由必须是「按列取最大」。" },
            { text: "3 和 3", correct: false, explain: "只有第二列的最大值是 3。第一列里最高的是 2，没有 3。" },
          ]}
        />
        <Quiz
          question={
            <>
              下列图形中，<b>一定不能</b>折成正方体的是？
            </>
          }
          options={[
            { text: "含有 2×2「田」字的图形", correct: true, explain: "「田」字型的四个格子折起来必然重叠，这是最可靠的一条排除法。看到田字直接淘汰。" },
            { text: "一排四个、上下各挂一个的图形", correct: false, explain: "这正是最常见的 1-4-1 型，能折成正方体（共有 6 种这样的排法）。" },
            { text: "呈阶梯状排列的六个格子", correct: false, explain: "2-3-1 型的阶梯形状是可以折成正方体的，共 3 种。判断还是要看有没有田字或凹字。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          三视图训练的是<b>空间想象力</b>——在脑子里把二维图拼回三维。
          这个能力在高中立体几何里会被反复调用：
          「已知三视图求体积」是高考的固定题型。
        </p>
        <p>
          展开图则通向<b>表面积</b>的计算：
          圆柱展开是「两个圆 + 一个长方形」，
          圆锥展开是「一个圆 + 一个扇形」——
          这也是上一页圆的知识和这一页的交汇点。
        </p>
        <p>
          再往深处，「把弯曲的曲面摊平」这个问题
          在数学里叫<b>可展性</b>，而它有个著名的坏消息：
          <b>球面无论如何都摊不平</b>（所以任何世界地图都必然失真）。
          这件事的严格原因由高斯的<b>绝妙定理</b>给出——
          本站的<b>高斯曲率</b>页专门讲它。
          你今天剪的正方体纸盒，和地图投影的百年难题，是同一个问题的两端。
        </p>
      </Section>
    </>
  );
}
