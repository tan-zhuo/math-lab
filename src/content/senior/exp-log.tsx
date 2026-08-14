import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

// ── 工具函数 ─────────────────────────────────────────
const SUP: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻",
};
const sup = (n: number) => String(n).split("").map((c) => SUP[c] ?? c).join("");

const trim3 = (x: number) =>
  x >= 100 ? Math.round(x).toString() : x >= 10 ? x.toFixed(1) : x.toFixed(2);

/** 大数字的友好显示：万 / 亿 / 科学计数 */
function fmtBig(v: number): string {
  if (v < 1e4) return v >= 100 ? Math.round(v).toLocaleString() : v.toFixed(1).replace(/\.0$/, "");
  if (v < 1e8) return `${trim3(v / 1e4)}万`;
  if (v < 1e12) return `${trim3(v / 1e8)}亿`;
  const e = Math.floor(Math.log10(v));
  return `${(v / 10 ** e).toFixed(2)}×10${sup(e)}`;
}

/** 长度显示（输入毫米） */
function fmtLen(mm: number): string {
  if (mm < 1000) return `${mm < 10 ? mm.toFixed(2) : mm.toFixed(1)} 毫米`;
  if (mm < 1e6) return `${(mm / 1000).toFixed(2)} 米`;
  return `${fmtBig(mm / 1e6)} 千米`;
}

/** 通用曲线路径：越界自动抬笔 */
function buildPath(
  fn: (x: number) => number,
  x0: number, x1: number, step: number,
  toPx: (x: number) => number, toPy: (y: number) => number,
  ylo: number, yhi: number
): string {
  let d = "";
  let pen = false;
  for (let x = x0; x <= x1 + 1e-9; x += step) {
    const y = fn(x);
    if (!Number.isFinite(y) || y < ylo || y > yhi) {
      pen = false;
      continue;
    }
    d += `${pen ? "L" : "M"}${toPx(x).toFixed(1)},${toPy(y).toFixed(1)}`;
    pen = true;
  }
  return d;
}

// ── 沙盒一：线性 vs 指数赛跑 ─────────────────────────
const RW = 440;
const RH = 300;

function RaceSandbox() {
  const [b, setB] = useState(2);
  const [n, setN] = useState(14);
  const reset = () => {
    setB(2);
    setN(14);
  };

  const lin = (d: number) => 100 * d;
  const exp = (d: number) => Math.pow(b, d);

  // 反超点：线性先领跑，找指数第一次追平的位置（连续搜索）
  let cross: number | null = null;
  for (let d = 1; d <= 400; d += 0.05) {
    if (exp(d) >= lin(d)) {
      cross = d;
      break;
    }
  }

  const ymax = Math.max(lin(n), exp(n)) * 1.08;
  const PL = 10, PR = 10, PT = 16, PB = 26;
  const px = (d: number) => PL + (d / n) * (RW - PL - PR);
  const py = (v: number) => PT + (1 - v / ymax) * (RH - PT - PB);
  const ticks = [0, Math.round(n / 2), n];

  return (
    <VizPanel
      title="两个魔法钱罐：A 罐每天 +100 元，B 罐每天 ×b"
      onReset={reset}
      controls={
        <>
          <Slider label="底数 b" value={b} min={1.1} max={3} step={0.05} onChange={setB} format={(v) => `×${v.toFixed(2)}`} />
          <Slider label="观察到第几天" value={n} min={5} max={120} step={1} onChange={setN} format={(v) => `${v} 天`} />
        </>
      }
    >
      <div className="p-3">
        <svg viewBox={`0 0 ${RW} ${RH}`} className="w-full">
          <line x1={PL} y1={py(0)} x2={RW - PR} y2={py(0)} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.5} />
          {ticks.map((t) => (
            <g key={t}>
              <line x1={px(t)} y1={py(0)} x2={px(t)} y2={py(0) + 4} className="stroke-zinc-400 dark:stroke-zinc-600" />
              <text x={px(t)} y={py(0) + 16} textAnchor="middle" className="fill-zinc-500 text-[10px] font-mono">
                第{t}天
              </text>
            </g>
          ))}
          <text x={PL + 2} y={12} className="fill-zinc-500 text-[10px] font-mono">
            纵轴顶端 ≈ {fmtBig(ymax)} 元
          </text>
          {cross !== null && cross <= n && (
            <g>
              <line x1={px(cross)} y1={py(0)} x2={px(cross)} y2={PT} stroke="#f472b6" strokeWidth={1.5} strokeDasharray="5 4" opacity={0.8} />
              <circle cx={px(cross)} cy={py(lin(cross))} r={6} fill="#f472b6" />
              <text x={px(cross)} y={PT + 12} textAnchor={cross > n * 0.75 ? "end" : "start"} dx={cross > n * 0.75 ? -6 : 6} className="fill-pink-500 text-[11px] font-medium">
                反超点：第 {Math.ceil(cross)} 天
              </text>
            </g>
          )}
          <path d={buildPath(lin, 0, n, n / 220, px, py, 0, ymax)} fill="none" stroke="#38bdf8" strokeWidth={2.5} />
          <path d={buildPath(exp, 0, n, n / 220, px, py, 0, ymax)} fill="none" stroke="#facc15" strokeWidth={2.5} />
        </svg>
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-1 text-sm mt-2 font-mono">
          <span className="text-sky-600 dark:text-sky-400">A 罐（线性）：{fmtBig(lin(n))} 元</span>
          <span className="text-yellow-600 dark:text-yellow-400">B 罐（指数）：{fmtBig(exp(n))} 元</span>
        </div>
        <p className="text-xs text-center text-zinc-500 mt-1">
          {cross !== null && cross <= n
            ? `第 ${Math.ceil(cross)} 天起指数罐永远领先——之后差距只会越拉越大。`
            : cross !== null
              ? `指数罐现在还落后。把天数拉到第 ${Math.ceil(cross)} 天，见证反超。`
              : "在这个范围内还没反超——但它终究会。"}
        </p>
      </div>
    </VizPanel>
  );
}

// ── 折纸到月球 ───────────────────────────────────────
const MILESTONES = [
  { k: 14, label: "1 米" },
  { k: 27, label: "珠峰 8848 米" },
  { k: 30, label: "太空 100 千米" },
  { k: 42, label: "月球 38.4万千米" },
];

function FoldPaper() {
  const [k, setK] = useState(10);
  const reset = () => setK(10);
  const mm = 0.1 * Math.pow(2, k);
  const reached = [...MILESTONES].reverse().find((m) => k >= m.k);

  const BW = 440, BH = 96, X0 = 20, X1 = 420, TY = 52;
  const bx = (kk: number) => X0 + (kk / 45) * (X1 - X0);

  return (
    <VizPanel
      title="一张 0.1 毫米的纸，对折 n 次有多厚？"
      onReset={reset}
      controls={<Slider label="对折次数" value={k} min={0} max={45} step={1} onChange={setK} format={(v) => `${v} 次`} />}
    >
      <div className="p-3">
        <svg viewBox={`0 0 ${BW} ${BH}`} className="w-full">
          <line x1={X0} y1={TY} x2={X1} y2={TY} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={3} strokeLinecap="round" />
          <line x1={X0} y1={TY} x2={bx(k)} y2={TY} stroke="#facc15" strokeWidth={3} strokeLinecap="round" />
          {MILESTONES.map((m, i) => (
            <g key={m.k}>
              <circle cx={bx(m.k)} cy={TY} r={4} fill={k >= m.k ? "#34d399" : "none"} className={k >= m.k ? "" : "stroke-zinc-400 dark:stroke-zinc-500"} strokeWidth={1.5} />
              <text x={bx(m.k)} y={i % 2 === 0 ? TY - 12 : TY + 22} textAnchor="middle" className={`text-[10px] ${k >= m.k ? "fill-emerald-500" : "fill-zinc-500"}`}>
                {m.label}
              </text>
              <text x={bx(m.k)} y={i % 2 === 0 ? TY - 24 : TY + 34} textAnchor="middle" className="fill-zinc-400 dark:fill-zinc-600 text-[9px] font-mono">
                {m.k} 次
              </text>
            </g>
          ))}
          <circle cx={bx(k)} cy={TY} r={7} fill="#facc15" className="stroke-zinc-900/30" strokeWidth={1.5} />
        </svg>
        <p className="text-center text-sm mt-1">
          对折 <b>{k}</b> 次 → 厚度 <TeX math={`0.1 \\times 2^{${k}}`} /> 毫米 ≈{" "}
          <b className="text-yellow-600 dark:text-yellow-400">{fmtLen(mm)}</b>
          {reached && <span className="text-emerald-600 dark:text-emerald-400">（已超过{reached.label.split(" ")[0]}！）</span>}
        </p>
        <p className="text-xs text-center text-zinc-500 mt-1">
          注意这根进度条其实是「对数刻度」：厚度每次翻倍，指针只匀速走一格。
        </p>
      </div>
    </VizPanel>
  );
}

// ── 沙盒二：指数曲线与对数曲线互为镜像 ───────────────
const MS = 380;
const MMIN = -4;
const MMAX = 9;
const mx = (v: number) => ((v - MMIN) / (MMAX - MMIN)) * MS;
const my = (v: number) => ((MMAX - v) / (MMAX - MMIN)) * MS;

function MirrorSandbox() {
  const [t, setT] = useState(3);
  const reset = () => setT(3);
  const v = Math.pow(2, t);
  const ft = (x: number) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(1));
  const fv = Math.abs(v - Math.round(v)) < 1e-6 ? String(Math.round(v)) : v.toFixed(2);

  return (
    <VizPanel
      title="拖动黄点沿 y = 2ˣ 滑动，看它在 y = log₂x 上的镜像"
      onReset={reset}
      controls={<Slider label="黄点的 x" value={t} min={-2} max={3.1} step={0.1} onChange={setT} format={(x) => x.toFixed(1)} />}
    >
      <div className="p-3">
        <svg viewBox={`0 0 ${MS} ${MS}`} className="w-full max-w-md mx-auto">
          {[2, 4, 6, 8, -2].map((g) => (
            <g key={g}>
              <line x1={mx(g)} y1={0} x2={mx(g)} y2={MS} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={1} />
              <line x1={0} y1={my(g)} x2={MS} y2={my(g)} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={1} />
            </g>
          ))}
          <line x1={0} y1={my(0)} x2={MS} y2={my(0)} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.5} />
          <line x1={mx(0)} y1={0} x2={mx(0)} y2={MS} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.5} />
          {[2, 4, 6, 8].map((g) => (
            <g key={g} className="fill-zinc-500 text-[10px] font-mono">
              <text x={mx(g)} y={my(0) + 13} textAnchor="middle">{g}</text>
              <text x={mx(0) - 6} y={my(g) + 3} textAnchor="end">{g}</text>
            </g>
          ))}
          {/* 镜子 y = x */}
          <line x1={mx(MMIN)} y1={my(MMIN)} x2={mx(MMAX)} y2={my(MMAX)} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.5} strokeDasharray="6 5" />
          <text x={mx(6.6)} y={my(6.6) - 8} transform={`rotate(-45 ${mx(6.6)} ${my(6.6) - 8})`} className="fill-zinc-500 text-[10px] font-mono">
            镜子 y = x
          </text>
          <path d={buildPath((x) => Math.pow(2, x), MMIN, MMAX, 0.02, mx, my, MMIN, MMAX)} fill="none" stroke="#818cf8" strokeWidth={2.5} />
          <path d={buildPath((x) => Math.log2(x), 0.01, MMAX, 0.01, mx, my, MMIN, MMAX)} fill="none" stroke="#f472b6" strokeWidth={2.5} />
          <text x={mx(2.4)} y={my(7.6)} className="fill-indigo-400 text-[11px] font-mono">y = 2ˣ</text>
          <text x={mx(6.8)} y={my(2.2)} className="fill-pink-400 text-[11px] font-mono">y = log₂x</text>
          {/* 一对镜像点 */}
          <line x1={mx(t)} y1={my(v)} x2={mx(v)} y2={my(t)} stroke="#facc15" strokeWidth={1.5} strokeDasharray="4 4" opacity={0.8} />
          <circle cx={mx(t)} cy={my(v)} r={7} fill="#facc15" className="stroke-zinc-900/30" strokeWidth={1.5} />
          <circle cx={mx(v)} cy={my(t)} r={7} fill="#f472b6" className="stroke-zinc-900/30" strokeWidth={1.5} />
          <text x={mx(t) - 10} y={my(v) - 10} textAnchor="end" className="fill-yellow-500 text-[10px] font-mono">
            ({ft(t)}, {fv})
          </text>
          <text x={mx(v) + 10} y={my(t) + 14} className="fill-pink-400 text-[10px] font-mono">
            ({fv}, {ft(t)})
          </text>
        </svg>
        <p className="text-center text-sm mt-2">
          <TeX math={`2^{${ft(t)}} = ${fv} \\;\\Longleftrightarrow\\; \\log_2 ${fv} = ${ft(t)}`} />
        </p>
      </div>
    </VizPanel>
  );
}

// ── 对数刻度：把挤成一团的数排开 ─────────────────────
function LogScaleDemo() {
  const [k, setK] = useState(2);
  const reset = () => setK(2);
  const v = Math.pow(10, k);
  const LW = 440, X0 = 30, X1 = 420, Y1 = 52, Y2 = 132;
  const linX = (x: number) => X0 + (x / 10000) * (X1 - X0);
  const logX = (x: number) => X0 + (Math.log10(x) / 4) * (X1 - X0);
  const DOTS = [1, 10, 100, 1000, 10000];
  const label = (x: number) => (x === 10000 ? "1万" : String(x));

  return (
    <VizPanel
      title="同一组数：1、10、100、1000、1万"
      onReset={reset}
      controls={<Slider label="游标 = 10 的" value={k} min={0} max={4} step={0.05} onChange={setK} format={(x) => `${x.toFixed(2)} 次方`} />}
    >
      <div className="p-3">
        <svg viewBox={`0 0 ${LW} 170`} className="w-full">
          <text x={X0} y={Y1 - 24} className="fill-zinc-500 text-[11px]">普通刻度：按「大小」站位</text>
          <line x1={X0} y1={Y1} x2={X1} y2={Y1} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={2} strokeLinecap="round" />
          {DOTS.map((d) => (
            <circle key={`lin${d}`} cx={linX(d)} cy={Y1} r={5} fill="#38bdf8" opacity={0.85} />
          ))}
          <text x={linX(10000)} y={Y1 + 18} textAnchor="middle" className="fill-zinc-500 text-[10px] font-mono">1万</text>
          <text x={X0 + 14} y={Y1 + 18} className="fill-zinc-500 text-[10px]">← 1、10、100、1000 全挤在这</text>
          <circle cx={linX(v)} cy={Y1} r={8} fill="none" stroke="#facc15" strokeWidth={2.5} />

          <text x={X0} y={Y2 - 24} className="fill-zinc-500 text-[11px]">对数刻度：按「位数」站位（每 ×10 走一格）</text>
          <line x1={X0} y1={Y2} x2={X1} y2={Y2} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={2} strokeLinecap="round" />
          {DOTS.map((d) => (
            <g key={`log${d}`}>
              <circle cx={logX(d)} cy={Y2} r={5} fill="#34d399" opacity={0.9} />
              <text x={logX(d)} y={Y2 + 18} textAnchor="middle" className="fill-zinc-500 text-[10px] font-mono">{label(d)}</text>
            </g>
          ))}
          <circle cx={logX(v)} cy={Y2} r={8} fill="none" stroke="#facc15" strokeWidth={2.5} />
        </svg>
        <p className="text-center text-xs text-zinc-500 mt-1">
          黄圈是同一个数 {fmtBig(v)}：上面按大小站位，下面按 <TeX math="\log_{10}" /> 站位。
        </p>
      </div>
    </VizPanel>
  );
}

// ── 页面正文 ─────────────────────────────────────────
export default function ExpLog() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          有一类增长，加法说不清：细菌每小时<b>翻一倍</b>、存款每年<b>多 3%</b>、谣言每天<b>传给两个人</b>……
          它们的共同点是「每一步都乘同一个数」。把这个动作重复 n 次，就是指数 <TeX math="b^n" />。
        </p>
        <p>
          而对数是同一件事<b>反着问</b>：不问「翻了 n 番之后是多少」，而问「变成这么多，<b>翻了几番</b>」。
          地震震级、声音分贝、酸碱度 pH，全是对数——因为这些量的天然节奏是「乘」，不是「加」。
        </p>
      </Section>

      <Section title="核心沙盒：线性和指数赛跑">
        <p>
          蓝色的 A 罐走加法节奏，每天存入 100 元；黄色的 B 罐走乘法节奏，从 1 元起步，每天变成原来的 b 倍。
          谁赢？先拖「观察到第几天」，再调底数 b。
        </p>
        <RaceSandbox />
        <p className="text-sm text-zinc-500">
          试试：底数保持 2，把天数从 5 慢慢拉大——前 9 天 B 罐被碾压，第 10 天突然反超，之后 A 罐直接被压成一条「地平线」。
          再把底数调到 1.1（每天只多 10%），反超点拖到 90 多天，但它照样会来。
        </p>
      </Section>

      <Section title="关键直觉：慢热，是指数的伪装">
        <p>
          指数增长最容易骗人的地方是<b>前期慢得让人放松警惕</b>。<TeX math="2^n" /> 的前几项是
          1、2、4、8……和「每天 +100」比就是个笑话。但乘法有个加法没有的特性：<b>涨得越多，下一步涨得越猛</b>——
          它的增量正比于它自己。一旦体量上来，就再没有任何一条直线追得上它。
        </p>
        <p>
          感受一下这种爆发。一张纸厚 0.1 毫米，对折一次厚度翻倍。拖到 42 次，看看它到了哪里。
        </p>
        <FoldPaper />
        <p className="text-sm text-zinc-500">
          试试：从 0 拖到 20，一直平平无奇（才 100 米），再从 30 拖到 42——每一格都在跨越天文数字。
          所以别用「现在快不快」判断指数，要看「是不是在乘」。
        </p>
      </Section>

      <Section title="动手操作：对数是反着问">
        <p>
          指数回答「2 的 3 次方是多少」→ 8；对数回答「2 的几次方是 8」→ <TeX math="\log_2 8 = 3" />。
          一对互相打听对方的问题，图像上就是一对<b>关于 y = x 的镜像</b>：把 (3, 8) 的横纵坐标一交换，就是 (8, 3)。
        </p>
        <MirrorSandbox />
        <p className="text-sm text-zinc-500">
          试试：把黄点拖到 x 为负的区域——<TeX math="2^{-2}=0.25" />，镜像点跑到了 (0.25, −2)：
          对数曲线只肯待在 x &gt; 0 的世界里，因为 2 的任何次方都不可能 ≤ 0。
        </p>
        <p>
          对数还有一个日常超能力：把跨好几个数量级的数据「排排坐」。
        </p>
        <LogScaleDemo />
        <p className="text-sm text-zinc-500">
          试试：拖游标从 0 到 4。上面的黄圈先纹丝不动、最后猛冲；下面的黄圈全程匀速——
          对数刻度把「乘 10」变成了「走一步」，这正是 <TeX math="\log(ab)=\log a+\log b" /> 的画面版。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="存款年利率 10%，利息滚入本金。10 年后是本金的 1 + 10 × 0.1 = 2 倍吗？"
          hint="「利滚利」是每年乘 1.1，不是每年加 0.1 倍——算算 1.1 的 10 次方。"
        >
          <p>
            不止。<TeX math="1.1^{10} \approx 2.594" />，是本金的约 2.6 倍。
            多出来的 0.6 倍全是「利息的利息」：每年的 10% 作用在<b>已经变大的总额</b>上。
            加法思维（10 年 × 10% = 100%）恰好漏掉了指数的全部精髓——这也是「复利」被叫作世界第八大奇迹的原因。
          </p>
        </Reveal>
        <Reveal
          question="y = 2ˣ 永远碰不到 x 轴（只能无限贴近）。那它的镜像 y = log₂x 有没有一条「永远碰不到的线」？"
          hint="把「碰不到」这件事也照镜子：水平方向的事，镜像后变成什么方向？"
        >
          <p>
            有——是 <b>y 轴</b>。镜像把水平的事翻成竖直的：<TeX math="2^x" /> 在 x 向左跑时贴着 x 轴、永不触碰，
            交换坐标后就成了 <TeX math="\log_2 x" /> 在 x 贴近 0 时一头扎向 <TeX math="-\infty" />、却永远到不了 x = 0。
            两条渐近线也是一对镜像。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「指数增长就是增长很快」">
          前期它恰恰<b>很慢</b>。「每天翻倍」和「每天 +100」赛跑，前 9 天翻倍方被全程碾压（第 9 天：512 对 900）。
          指数的定义特征不是「快」，而是<b>「增长的速度和自身体量成正比」</b>——慢热只是它的伪装，
          等你肉眼觉得它快时，往往已经追不上了。疫情曲线、复利都是这个剧本。
        </Misconception>
        <Misconception wrong="「log(a + b) = log a + log b」">
          代个数立刻穿帮：<TeX math="\log_2(8+8)=\log_2 16 = 4" />，但{" "}
          <TeX math="\log_2 8 + \log_2 8 = 3 + 3 = 6" />，4 ≠ 6。
          真正的性质是 <TeX math="\log(ab) = \log a + \log b" />：<TeX math="\log_2(8\times 8)=\log_2 64 = 6" /> ✓。
          对数拆的是<b>乘法</b>不是加法——它天生就是把「乘」翻译成「加」的机器，这也正是对数刻度均匀排开的原因。
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              <TeX math="\log_2 32 = \, ?" />
            </>
          }
          options={[
            { text: "16", correct: false, explain: "这是 32 ÷ 2。对数不是除以底数，而是问「2 自乘几次到 32」。" },
            { text: "5", correct: true, explain: "2 → 4 → 8 → 16 → 32，乘了 5 次：2⁵ = 32，所以 log₂32 = 5。" },
            { text: "6", correct: false, explain: "2⁶ = 64，多翻了一番。每差 1，结果就差一整倍——对数对「差 1」非常敏感。" },
          ]}
        />
        <Quiz
          question="一张 0.1 毫米的纸对折 20 次（假设折得动），厚度大约是？"
          options={[
            { text: "约 2 毫米", correct: false, explain: "这是加法思维：20 × 0.1 毫米。但每折是「×2」不是「+0.1」。" },
            { text: "约 105 米", correct: true, explain: "2²⁰ ≈ 105 万，105 万 × 0.1 毫米 ≈ 105 米——比 30 层楼还高。" },
            { text: "约 1 千米", correct: false, explain: "高估了一点：105 米。不过按翻倍的节奏，再折 3 到 4 次就真到 1 千米了。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          往回看，这一页用足了<b>函数变换</b>的眼光（镜像对称正是「交换输入输出」的图像版）。
          往前看，一个新问题已经埋下：复利结算得越频繁，钱越多——每年 1 次是 2 倍，每半年结一次是{" "}
          <TeX math="(1+\tfrac{1}{2})^2 = 2.25" /> 倍，每天结、每秒结……会不会无限变多？
          答案是不会：它逼近一个神秘常数 <TeX math="e \approx 2.718" />。追问「逼近」到底是什么意思，
          你就站在了<b>极限</b>的门口。
        </p>
      </Section>
    </>
  );
}
