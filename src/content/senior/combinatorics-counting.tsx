import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/* ================= 小工具 ================= */

const SHIRT_COLORS = ["#f472b6", "#38bdf8", "#facc15", "#34d399", "#a78bfa"];
const PANTS_COLORS = ["#818cf8", "#fb923c", "#22d3ee", "#f87171"];
const GROUP_COLORS = ["#f472b6", "#38bdf8", "#facc15", "#34d399", "#a78bfa", "#fb923c"];

function factorial(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

/** 排列数 A(n,k) = n(n-1)…(n-k+1) */
function permCount(n: number, k: number): number {
  let r = 1;
  for (let i = 0; i < k; i++) r *= n - i;
  return r;
}

function binom(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  return permCount(n, k) / factorial(k);
}

/** "4\times3\times2" 这样的递降乘积串，给 TeX 用 */
function descProduct(n: number, k: number): string {
  const parts: string[] = [];
  for (let i = 0; i < k; i++) parts.push(String(n - i));
  return parts.join("\\times");
}

function combos(items: string[], k: number): string[][] {
  if (k === 0) return [[]];
  if (items.length < k) return [];
  const [first, ...rest] = items;
  return [...combos(rest, k - 1).map((c) => [first, ...c]), ...combos(rest, k)];
}

function perms(items: string[]): string[][] {
  if (items.length <= 1) return [items];
  const out: string[][] = [];
  items.forEach((it, i) => {
    const rest = items.filter((_, j) => j !== i);
    for (const p of perms(rest)) out.push([it, ...p]);
  });
  return out;
}

/* ================= 沙盒一：分步相乘 / 分类相加 ================= */

function Shirt({ x, y, color, s = 1 }: { x: number; y: number; color: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-14} y={-11} width={7} height={10} rx={2} fill={color} />
      <rect x={7} y={-11} width={7} height={10} rx={2} fill={color} />
      <rect x={-8} y={-12} width={16} height={23} rx={3} fill={color} />
      <path d="M -4 -12 L 0 -7 L 4 -12" fill="none" stroke="#27272a" strokeWidth={1.6} strokeOpacity={0.55} />
    </g>
  );
}

function Pants({ x, y, color, s = 1 }: { x: number; y: number; color: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-8} y={-12} width={16} height={7} rx={2} fill={color} />
      <rect x={-8} y={-7} width={7} height={18} rx={2} fill={color} />
      <rect x={1} y={-7} width={7} height={18} rx={2} fill={color} />
    </g>
  );
}

function OutfitSandbox() {
  const [shirts, setShirts] = useState(3);
  const [pants, setPants] = useState(2);
  const [mode, setMode] = useState<"mul" | "add">("mul");
  const reset = () => {
    setShirts(3);
    setPants(2);
    setMode("mul");
  };

  const cellW = 92;
  const cellH = 68;
  const left = 62;
  const top = 50;
  const gridW = left + pants * cellW + 8;
  const gridH = top + shirts * cellH + 8;

  return (
    <VizPanel
      title={mode === "mul" ? "分步：先挑上衣，再挑裤子" : "分类：要么坐公交，要么坐地铁"}
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setMode("mul")}
              className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${
                mode === "mul"
                  ? "bg-indigo-500 text-white"
                  : "bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-500/20 text-zinc-700 dark:text-zinc-300"
              }`}
            >
              分步搭配（乘）
            </button>
            <button
              onClick={() => setMode("add")}
              className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${
                mode === "add"
                  ? "bg-indigo-500 text-white"
                  : "bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-500/20 text-zinc-700 dark:text-zinc-300"
              }`}
            >
              分类到达（加）
            </button>
          </div>
          <Slider
            label={mode === "mul" ? "上衣件数" : "公交路数"}
            value={shirts}
            min={2}
            max={5}
            onChange={setShirts}
            format={(v) => `${v} 种`}
          />
          <Slider
            label={mode === "mul" ? "裤子条数" : "地铁线数"}
            value={pants}
            min={2}
            max={4}
            onChange={setPants}
            format={(v) => `${v} 种`}
          />
        </>
      }
    >
      <div className="flex flex-col lg:flex-row items-center gap-2 px-3 py-3">
        {mode === "mul" ? (
          <svg viewBox={`0 0 ${gridW} ${gridH}`} className="w-full" style={{ maxWidth: `${gridW}px` }}>
            {Array.from({ length: pants }, (_, j) => (
              <Pants key={j} x={left + j * cellW + cellW / 2} y={26} color={PANTS_COLORS[j]} s={0.85} />
            ))}
            {Array.from({ length: shirts }, (_, i) => (
              <Shirt key={i} x={30} y={top + i * cellH + cellH / 2} color={SHIRT_COLORS[i]} s={0.85} />
            ))}
            {Array.from({ length: shirts }, (_, i) =>
              Array.from({ length: pants }, (_, j) => {
                const cx = left + j * cellW + cellW / 2;
                const cy = top + i * cellH + cellH / 2;
                return (
                  <g key={`${i}-${j}`}>
                    <rect
                      x={left + j * cellW + 4}
                      y={top + i * cellH + 4}
                      width={cellW - 8}
                      height={cellH - 8}
                      rx={9}
                      className="fill-zinc-100 dark:fill-zinc-800 transition-colors"
                    />
                    <Shirt x={cx - 17} y={cy - 1} color={SHIRT_COLORS[i]} s={0.72} />
                    <Pants x={cx + 17} y={cy - 1} color={PANTS_COLORS[j]} s={0.72} />
                    <text
                      x={left + j * cellW + cellW - 12}
                      y={top + i * cellH + cellH - 12}
                      textAnchor="end"
                      fontSize={10}
                      className="fill-zinc-400 dark:fill-zinc-500 font-mono"
                    >
                      {i * pants + j + 1}
                    </text>
                  </g>
                );
              })
            )}
          </svg>
        ) : (
          <svg viewBox="0 0 440 190" className="w-full" style={{ maxWidth: "440px" }}>
            <text x={14} y={44} fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
              坐公交
            </text>
            {Array.from({ length: shirts }, (_, i) => (
              <g key={`bus-${i}`}>
                <rect x={70 + i * 72} y={20} width={62} height={36} rx={8} fill={SHIRT_COLORS[i]} opacity={0.9} />
                <circle cx={86 + i * 72} cy={60} r={5} className="fill-zinc-400 dark:fill-zinc-500" />
                <circle cx={116 + i * 72} cy={60} r={5} className="fill-zinc-400 dark:fill-zinc-500" />
                <text x={101 + i * 72} y={43} textAnchor="middle" fontSize={13} fill="#18181b" fontWeight="bold">
                  {i + 1} 路
                </text>
              </g>
            ))}
            <text x={14} y={128} fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
              坐地铁
            </text>
            {Array.from({ length: pants }, (_, j) => (
              <g key={`sub-${j}`}>
                <rect x={70 + j * 72} y={104} width={62} height={36} rx={16} fill={PANTS_COLORS[j]} opacity={0.9} />
                <text x={101 + j * 72} y={127} textAnchor="middle" fontSize={13} fill="#18181b" fontWeight="bold">
                  {j + 1} 号线
                </text>
              </g>
            ))}
            <text x={70} y={172} fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
              每一个方框就是一种到达方式，选了这个就不会再选那个——它们不搭配，只是并排放着。
            </text>
          </svg>
        )}

        <div className="shrink-0 lg:w-56 space-y-2 text-sm px-2">
          {mode === "mul" ? (
            <>
              <p className="text-zinc-600 dark:text-zinc-300">
                {shirts} 件上衣，{pants} 条裤子，一共能穿出——
              </p>
              <p className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400 text-lg">
                {shirts} × {pants} = {shirts * pants} 种
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                每一行是同一件上衣的所有搭法，共 {pants} 种；这样的行有 {shirts} 行。
                <b>先数格子，再看算式</b>——乘法只是把「数格子」这件事压缩成了一次运算。
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                关键词是<b>「再」</b>：挑完上衣<b>还要</b>挑裤子，一件事才算做完。
              </p>
            </>
          ) : (
            <>
              <p className="text-zinc-600 dark:text-zinc-300">
                {shirts} 路公交，{pants} 条地铁线，到达方式一共——
              </p>
              <p className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400 text-lg">
                {shirts} + {pants} = {shirts + pants} 种
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                这里没有格子可以配，因为坐了公交就不会再坐地铁。
                关键词是<b>「或」</b>：任选一条，事情就已经做完了。
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                同样是 {shirts} 和 {pants} 两个数，穿衣服得 {shirts * pants}，坐车却只有 {shirts + pants}。
                差别不在数字，在<b>问题的结构</b>。
              </p>
            </>
          )}
        </div>
      </div>
    </VizPanel>
  );
}

/* ================= 沙盒二：排列 vs 组合 ================= */

const PEOPLE = ["甲", "乙", "丙", "丁"];

function PermCombSandbox() {
  const [k, setK] = useState(3);
  const [ordered, setOrdered] = useState(true);
  const reset = () => {
    setK(3);
    setOrdered(true);
  };

  const groups = combos(PEOPLE, k);
  const n = PEOPLE.length;
  const a = permCount(n, k);
  const c = binom(n, k);
  const kf = factorial(k);

  return (
    <VizPanel
      title={ordered ? `排列：从 4 个人里选 ${k} 个排名次` : `组合：从 4 个人里选 ${k} 个组一队`}
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setOrdered(true)}
              className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${
                ordered
                  ? "bg-indigo-500 text-white"
                  : "bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-500/20 text-zinc-700 dark:text-zinc-300"
              }`}
            >
              讲顺序（排列）
            </button>
            <button
              onClick={() => setOrdered(false)}
              className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${
                !ordered
                  ? "bg-indigo-500 text-white"
                  : "bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-500/20 text-zinc-700 dark:text-zinc-300"
              }`}
            >
              不讲顺序（组合）
            </button>
          </div>
          <Slider label="选几个人" value={k} min={2} max={3} onChange={setK} format={(v) => `${v} 人`} />
        </>
      }
    >
      <div className="px-4 py-3">
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
          {ordered
            ? k === 3
              ? "选正班长、副班长、学习委员——「甲乙丙」和「乙甲丙」是两套完全不同的班委名单，都要数。"
              : "选正班长、副班长——「甲乙」和「乙甲」谁当正的不一样，是两种不同结果。"
            : "选一个 " + k + " 人小组去打扫——同样这几个人，谁先被念到名字并不影响这个小组是谁，所以同一个框里的全算 1 种。"}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {groups.map((g, gi) => {
            const color = GROUP_COLORS[gi % GROUP_COLORS.length];
            const list = perms(g);
            return (
              <div
                key={g.join("")}
                className="rounded-xl border p-2.5 transition-colors"
                style={{ borderColor: ordered ? "#71717a55" : color, background: ordered ? "transparent" : `${color}14` }}
              >
                <div className="flex flex-wrap gap-1.5">
                  {list.map((p, pi) => {
                    const rep = !ordered && pi === 0;
                    const folded = !ordered && pi !== 0;
                    return (
                      <span
                        key={p.join("")}
                        className={`px-2 py-1 rounded-lg text-sm font-mono border transition-all ${
                          folded ? "opacity-30 line-through" : ""
                        }`}
                        style={{
                          borderColor: color,
                          background: rep ? color : `${color}22`,
                          color: rep ? "#18181b" : undefined,
                          fontWeight: rep ? 700 : 400,
                        }}
                      >
                        {p.join("")}
                      </span>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs" style={{ color }}>
                  {ordered
                    ? `这一格里有 ${list.length} 种不同名单`
                    : `这 ${list.length} 种排法是同一个小组 = 1 种`}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 px-4 py-3 text-sm space-y-1.5">
          <p className="text-zinc-600 dark:text-zinc-300">
            数一数上面一共几块方块：
            <b className="text-indigo-600 dark:text-indigo-400 font-mono">
              {" "}
              {ordered ? `${a} 个（全都算数）` : `${a} 个，但只剩 ${c} 组`}
            </b>
          </p>
          <TeX block math={`A_{${n}}^{${k}} = ${descProduct(n, k)} = ${a}`} />
          <TeX
            block
            math={`C_{${n}}^{${k}} = \\frac{A_{${n}}^{${k}}}{${k}!} = \\frac{${a}}{${kf}} = ${c}`}
          />
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            为什么除以 <TeX math={`${k}!`} />？因为同样这 {k} 个人，内部可以排出 <TeX math={`${k}! = ${kf}`} /> 种顺序，
            它们在排列里被数了 {kf} 遍，在组合里只该算 1 遍。<b>组合 = 排列 ÷ 重复次数</b>。
          </p>
        </div>
      </div>
    </VizPanel>
  );
}

/* ================= 沙盒三：杨辉三角 ================= */

const ROWS = 7; // 第 0 行到第 6 行

function PascalSandbox() {
  const [sel, setSel] = useState<{ n: number; k: number } | null>({ n: 5, k: 2 });
  const reset = () => setSel({ n: 5, k: 2 });

  const spacing = 54;
  const rowH = 40;
  const cx = 230;
  const width = 460;
  const height = 26 + ROWS * rowH + 14;

  const mirrorK = sel ? sel.n - sel.k : -1;

  return (
    <VizPanel
      title="杨辉三角：组合数排成的金字塔"
      onReset={reset}
      controls={
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          点任意一个数：紫色是它自己，橙色是它头上的两个「爸妈」，粉色是它在这一行里的镜像伙伴。
        </p>
      }
    >
      <div className="px-3 py-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxWidth: `${width}px` }}>
          {Array.from({ length: ROWS }, (_, n) => (
            <text
              key={`lab-${n}`}
              x={10}
              y={40 + n * rowH}
              fontSize={11}
              className="fill-zinc-400 dark:fill-zinc-500 font-mono"
            >
              n={n}
            </text>
          ))}
          {Array.from({ length: ROWS }, (_, n) =>
            Array.from({ length: n + 1 }, (_, k) => {
              const x = cx + (k - n / 2) * spacing;
              const y = 36 + n * rowH;
              const isSel = sel !== null && sel.n === n && sel.k === k;
              const isParent =
                sel !== null && n === sel.n - 1 && (k === sel.k - 1 || k === sel.k);
              const isMirror = sel !== null && n === sel.n && k === mirrorK && k !== sel.k;
              const fill = isSel
                ? "#818cf8"
                : isParent
                  ? "#fb923c"
                  : isMirror
                    ? "#f472b6"
                    : undefined;
              return (
                <g key={`${n}-${k}`} onClick={() => setSel({ n, k })} className="cursor-pointer">
                  <circle
                    cx={x}
                    cy={y - 4}
                    r={16}
                    fill={fill}
                    className={
                      fill
                        ? "transition-colors"
                        : "fill-zinc-100 dark:fill-zinc-800 hover:fill-indigo-500/25 transition-colors"
                    }
                  />
                  <text
                    x={x}
                    y={y}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight={fill ? 700 : 400}
                    fill={fill ? "#18181b" : undefined}
                    className={fill ? "" : "fill-zinc-600 dark:fill-zinc-300 font-mono"}
                  >
                    {binom(n, k)}
                  </text>
                </g>
              );
            })
          )}
        </svg>

        {sel && (
          <div className="mt-2 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 px-4 py-3 text-sm space-y-1.5">
            <p className="text-zinc-600 dark:text-zinc-300">
              你点的是第 {sel.n} 行的第 {sel.k} 个数（从 0 数起），它就是{" "}
              <TeX math={`C_{${sel.n}}^{${sel.k}} = ${binom(sel.n, sel.k)}`} />
              ——从 {sel.n} 个人里挑 {sel.k} 个的方法数。
            </p>
            {sel.n > 0 && sel.k > 0 && sel.k < sel.n ? (
              <p className="text-orange-600 dark:text-orange-400">
                上面两数之和：
                <TeX
                  math={`${binom(sel.n - 1, sel.k - 1)} + ${binom(sel.n - 1, sel.k)} = ${binom(sel.n, sel.k)}`}
                />
                （盯住某一个人：他入选，就得从剩下 {sel.n - 1} 人里再挑 {sel.k - 1} 个；他不入选，就得从这{" "}
                {sel.n - 1} 人里挑满 {sel.k} 个。两类互不重叠，相加。）
              </p>
            ) : (
              <p className="text-orange-600 dark:text-orange-400">
                这是边上的 1：一个人都不挑（或者全都挑上），方法只有一种，所以三角形的两条腰永远是 1。
              </p>
            )}
            {mirrorK !== sel.k && (
              <p className="text-pink-600 dark:text-pink-400">
                左右对称：
                <TeX math={`C_{${sel.n}}^{${sel.k}} = C_{${sel.n}}^{${mirrorK}} = ${binom(sel.n, sel.k)}`} />
                （挑走 {sel.k} 个，等于同时决定了留下哪 {mirrorK} 个——一件事，两种说法。）
              </p>
            )}
          </div>
        )}
      </div>
    </VizPanel>
  );
}

/* ================= 页面正文 ================= */

export default function CombinatoricsCounting() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          初中算概率时你干的事是：把所有结果摊在桌上，数一数你要的占几份。两枚骰子 36 格还画得完，
          可要是问「一副扑克发 5 张有多少种牌型」「彩票中头奖的机会多大」——摊开要摊到明年。
          于是问题变成了：<b>怎么在不真的一个个列出来的前提下，知道它们有多少个？</b>
        </p>
        <p>
          这一页就干这一件事：把「数数」升级成「算数」。你会发现所有计数题最后都归到两个动作——
          <b>分步就相乘，分类就相加</b>——以及一个必须问清楚的问题：<b>换个顺序，算不算不同？</b>
        </p>
      </Section>

      <Section title="核心沙盒：先手动数一遍，再看算式">
        <p>
          3 件上衣、2 条裤子，能穿出几套？别急着乘，先老老实实数下面的格子——每一行是同一件上衣配遍所有裤子。
          数完了再看右边的算式，你会发现乘法不过是把你刚才数格子的过程写成了一行。
        </p>
        <OutfitSandbox />
        <p className="text-sm text-zinc-500">
          试试：先在「分步搭配」里拖动滑块，看网格实时重排，格子数是不是永远等于两个数字相乘。
          再切到「分类到达」——同样两个数字，答案却从乘变成了加。想清楚这两题的区别在哪，这一页就成功一半了。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          两条原理，一句话就说完：
          <TeX block math="\text{分步（先…再…）：} m \times n \qquad \text{分类（要么…要么…）：} m + n" />
          判断方法很土但很好用：<b>做完第一步，事情办完了吗？</b>挑完上衣还光着腿，没办完，所以要接着挑裤子——分步，相乘。
          上了公交车你已经在去的路上了，办完了——分类，相加。
        </p>
        <p>
          有了乘法原理，排列立刻就出来了。4 个人排队照相：第一个位置有 4 种人选，选完少一个人，
          第二个位置只剩 3 种，然后 2 种、1 种。分步相乘：
          <TeX block math="4 \times 3 \times 2 \times 1 = 4! = 24" />
          如果只排前 3 个位置，就乘到第三个因子停下：<TeX math="4 \times 3 \times 2 = 24" />，
          记作 <TeX math="A_4^3" />。所谓阶乘，只是「位置一个个填，人一个个减少」这件事的简写。
        </p>
      </Section>

      <Section title="动手操作：排列和组合，差别只有一个问题">
        <p>
          从甲乙丙丁 4 个人里选 3 个。选来干什么，决定了答案：选<b>正班长、副班长、学习委员</b>，
          「甲乙丙」和「乙甲丙」是两份不同的名单；选一个<b>3 人打扫小组</b>，这两种写法就是同一个小组。
          下面把 24 种有序结果全列出来，然后切到「不讲顺序」，看同色的那些怎么塌缩成一个。
        </p>
        <PermCombSandbox />
        <p className="text-sm text-zinc-500">
          试试：在「讲顺序」下数一数一共几块方块（24 块）。再切到「不讲顺序」，每个框里 6 块变 1 块——
          <TeX math="24 \div 6 = 4" />。把「选几个人」调成 2，重复次数就从 <TeX math="3!=6" /> 变成{" "}
          <TeX math="2!=2" />，看看关系还成不成立。
        </p>
        <p>
          这就是全页最该记住的一件事：<b>组合数不是新东西，它是排列数除掉重复</b>。
          <TeX block math="C_n^k = \frac{A_n^k}{k!} = \frac{n!}{k!\,(n-k)!}" />
          先当成有顺序的来数（好数，直接乘），再把每 <TeX math="k!" /> 个算作同一个除掉。
        </p>
        <p>
          再看一眼组合数排起队来的样子——杨辉三角。每个数等于它头上两数之和，而第 <TeX math="n" /> 行第{" "}
          <TeX math="k" /> 个数恰好就是 <TeX math="C_n^k" />。点点看，它为什么能这么加。
        </p>
        <PascalSandbox />
        <p className="text-sm text-zinc-500">
          试试：点第 5 行的 10，再点同一行另一个 10——它们的下标一个是 2 一个是 3。
          为什么「从 5 个里挑 2 个」和「挑 3 个」的方法数一模一样？（提示：挑走谁，等于留下谁。）
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="4 个人排成一排照相，共 24 种站法；那 4 个人围成一圈站呢？还是 24 种吗？"
          hint="围成圈的时候，「甲乙丙丁」和「乙丙丁甲」看起来一样吗？把圈转一下试试。"
        >
          不是 24，是 6。围成圈时没有「第一个位置」，整体转一格得到的是同一个圈——
          甲乙丙丁、乙丙丁甲、丙丁甲乙、丁甲乙丙这 4 种排法在圆桌上完全没区别。
          于是每 4 种排法算同一个圈：<TeX math="24 \div 4 = 6" />。
          这和组合的思路一模一样：<b>先按有顺序的数，再除掉重复的倍数</b>。
          换句话说，先固定一个人坐下当参照，剩下 3 个人随便排，<TeX math="3! = 6" />。
        </Reveal>
        <Reveal
          question="从 5 个球里取 2 个是 10 种。那从 5 个球里取 4 个呢？不算，只想。"
          hint="取走 4 个，等于把哪几个球留在了袋子里？"
        >
          也是 5 种——等于「取 1 个」的种数。因为每取走 4 个，就等于指定了留下的那 1 个；
          留下哪个球，方案就唯一确定了。留下的球有 5 种可能，所以答案是 5。
          写成公式就是 <TeX math="C_5^4 = C_5^1 = 5" />，一般地 <TeX math="C_n^k = C_n^{\,n-k}" />。
          这个对称性在杨辉三角里就是左右镜像，能帮你把「取 8 个」这种大数改算成「留 2 个」的小数。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「排列和组合就是两个公式，背下来往里套就行。」">
          公式背下来一点用都没有，因为难的从来不是算，是<b>判断该用哪个</b>。而判断只需要问一个问题：
          <b>把选出来的东西换个顺序，算不算一种新结果？</b>
          <br />
          选班长和副班长——甲当班长乙当副，跟乙当班长甲当副，明显不一样，讲顺序，用排列。
          选两个人去搬桌子——甲乙和乙甲派出去的是同一对人，不讲顺序，用组合。
          同样是「从 4 个人里选 2 个」，前者 12 种，后者 6 种，差了一倍。
          <br />
          实在拿不准，就用沙盒里那招：<b>先按讲顺序数出来，再问自己每个结果被重复数了几遍，除掉</b>。
          你甚至不需要记住 <TeX math="C" /> 的公式。
        </Misconception>
        <Misconception wrong="「C(5,2) 和 C(5,3) 当然是不同的数，取 2 个和取 3 个能一样吗？」">
          它们相等，都等于 10。把 5 个球排开，你每一次「取走 2 个」的动作，同时也完成了「留下 3 个」的动作——
          这是同一件事的两种说法，方案自然一一对应，数目必然相等。
          <br />
          具体验证一下，5 个球取 2 个：12、13、14、15、23、24、25、34、35、45，正好 10 种；
          它们各自对应的「剩下 3 个」是 345、245、235、234、145、135、134、125、124、123，也正好 10 种，一一配对。
          <br />
          在杨辉三角的第 5 行上，这就是那对左右对称的 10：<TeX math="C_5^2 = C_5^3" />。
          点开上面的沙盒选中其中一个，粉色高亮的就是它的镜像伙伴。
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              袋子里有 5 个不同颜色的球，一把抓出 2 个，有多少种不同的取法？
            </>
          }
          options={[
            {
              text: "20 种",
              correct: false,
              explain:
                "20 是 5×4，也就是「先取一个再取一个」的有序数 A(5,2)。但一把抓出来，红蓝和蓝红是同一把，每种被数了 2!=2 遍，要除以 2。",
            },
            {
              text: "10 种",
              correct: true,
              explain:
                "C(5,2) = (5×4)/2! = 10。也可以直接列：12、13、14、15、23、24、25、34、35、45，正好 10 种。顺带一提，它等于 C(5,3)。",
            },
            {
              text: "25 种",
              correct: false,
              explain: "25 = 5×5 是「取一个放回去再取一个」的算法，那样会取到两个同色球，也和顺序有关，不是这道题。",
            },
          ]}
        />
        <Quiz
          question="班里 10 个人。问题一：选 3 人组成值日小组。问题二：选出组长、副组长、记录员各一人。这两题该怎么算？"
          options={[
            {
              text: "两题都用 C(10,3)，反正都是从 10 个人里选 3 个",
              correct: false,
              explain:
                "「选出 3 个人」只是第一步。第二题还要给这 3 个人分派不同职务，同样三个人换个分工就是另一套方案——顺序（职务）是有区别的。",
            },
            {
              text: "问题一用 C(10,3)=120，问题二用 A(10,3)=720",
              correct: true,
              explain:
                "对。值日小组里三个人地位相同，换顺序还是同一组，用组合得 120；三个职务互不相同，谁当组长有区别，用排列得 720。注意 720 = 120 × 3!，正好是每组内部 6 种分工方式——这就是排列与组合的那层关系。",
            },
            {
              text: "问题一用 A(10,3)=720，问题二用 C(10,3)=120",
              correct: false,
              explain:
                "反了。判断标准是「换个顺序算不算新方案」：值日小组不算（组合），职务分配算（排列）。谁的数大谁就是排列，因为排列把每一种分工都单独数了一遍。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          会数了，概率才真正算得动：初中那句「你要的份数 ÷ 总份数」，分子分母从此都可以用{" "}
          <TeX math="C" /> 和 <TeX math="A" /> 算出来，于是抽奖、抓阄、发牌这类题一下子全打通了。
          往前走一步，把每种结果的「值」乘上它的概率再加总，就是<b>期望</b>；
          把 <TeX math="C_n^k" /> 当系数装进 <TeX math="(a+b)^n" /> 的展开式，就是<b>二项式定理</b>——
          杨辉三角的每一行正是它的系数；再把 <TeX math="C_n^k p^k (1-p)^{n-k}" /> 连起来看，
          就是大学概率里第一个真正的模型<b>二项分布</b>。整条路的地基，就是你刚才数过的那些格子。
        </p>
      </Section>
    </>
  );
}
