import { useEffect, useRef, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/* ---------------- 沙盒一：同一块面积的两种切法 ---------------- */

/** 多峰函数：保证同一个值域层对应好几段定义域区间 */
const f = (x: number) => 1.7 + Math.sin(1.5 * x) + 0.6 * Math.sin(3.5 * x);
/** 原函数，用于算精确积分值 */
const F = (x: number) =>
  1.7 * x - Math.cos(1.5 * x) / 1.5 - (0.6 * Math.cos(3.5 * x)) / 3.5;
const EXACT = F(4) - F(0);

const PW = 320;
const PH = 250;
const PADL = 30;
const PADR = 10;
const PADB = 26;
const PADT = 24;
const YMAX = 3.4; // 值域上限（f 的最大值约 3.3）

const sx = (x: number) => PADL + (x / 4) * (PW - PADL - PADR);
const sy = (y: number) => PH - PADB - (y / YMAX) * (PH - PADT - PADB);

function plotPath(a: number, b: number, n = 160): string {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    pts.push(`${i === 0 ? "M" : "L"}${sx(x).toFixed(1)},${sy(f(x)).toFixed(1)}`);
  }
  return pts.join("");
}

function PanelAxes({ label }: { label: string }) {
  return (
    <g>
      <line x1={sx(0)} y1={sy(0)} x2={sx(4)} y2={sy(0)} className="stroke-zinc-300 dark:stroke-zinc-700" />
      <line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(YMAX)} className="stroke-zinc-300 dark:stroke-zinc-700" />
      {[1, 2, 3, 4].map((t) => (
        <text key={t} x={sx(t)} y={sy(0) + 13} textAnchor="middle" fontSize={9} className="fill-zinc-500 dark:fill-zinc-400">
          {t}
        </text>
      ))}
      {[1, 2, 3].map((t) => (
        <text key={t} x={sx(0) - 5} y={sy(t) + 3} textAnchor="end" fontSize={9} className="fill-zinc-500 dark:fill-zinc-400">
          {t}
        </text>
      ))}
      <text x={PADL} y={13} fontSize={11} fontWeight={600} className="fill-zinc-600 dark:fill-zinc-300">
        {label}
      </text>
    </g>
  );
}

const LAYER_COLORS = ["#818cf8", "#34d399", "#f472b6", "#38bdf8", "#facc15", "#a78bfa"];
const N_SAMP = 1600;

function SlicingSandbox() {
  const [n, setN] = useState(8); // 黎曼竖条数
  const [m, setM] = useState(6); // 勒贝格层数
  const [kSelRaw, setKSel] = useState(3); // 高亮的层
  const reset = () => {
    setN(8);
    setM(6);
    setKSel(3);
  };

  // 黎曼和（左端点）
  const dx = 4 / n;
  let riemann = 0;
  const bars: { x: number; fx: number }[] = [];
  for (let i = 0; i < n; i++) {
    const x = i * dx;
    bars.push({ x, fx: f(x) });
    riemann += f(x) * dx;
  }

  // 勒贝格和：值域分层，E_k = { x : kΔ <= f(x) < (k+1)Δ }
  const delta = YMAX / m;
  const kSel = Math.min(kSelRaw, m - 1);
  const ds = 4 / N_SAMP;
  const mu = new Array<number>(m).fill(0);
  const runs: { a: number; b: number; k: number }[] = [];
  let cur: { a: number; b: number; k: number } | null = null;
  for (let i = 0; i < N_SAMP; i++) {
    const x = (i + 0.5) * ds;
    const k = Math.max(0, Math.min(m - 1, Math.floor(f(x) / delta)));
    mu[k] += ds;
    if (cur && cur.k === k) cur.b = x + ds / 2;
    else {
      cur = { a: x - ds / 2, b: x + ds / 2, k };
      runs.push(cur);
    }
  }
  let lebesgue = 0;
  for (let k = 0; k < m; k++) lebesgue += k * delta * mu[k];
  const selRuns = runs.filter((r) => r.k === kSel);

  return (
    <VizPanel
      title="左：黎曼竖着切（按定义域）；右：勒贝格横着切（按值域）"
      onReset={reset}
      controls={
        <>
          <Slider label="黎曼条数 n" value={n} min={4} max={120} step={1} onChange={setN} />
          <Slider label="勒贝格层数 m" value={m} min={3} max={40} step={1} onChange={setM} />
          <Slider
            label="看第 k 层"
            value={kSel}
            min={0}
            max={m - 1}
            step={1}
            onChange={setKSel}
            format={(v) => `k=${v}`}
          />
          <div className="font-mono text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            黎曼和 = <b className="text-emerald-500">{riemann.toFixed(4)}</b>
            <span className="mx-2 text-zinc-400">|</span>
            勒贝格和 <span className="hidden sm:inline">Σ kΔ·μ(E&#8342;)</span> ={" "}
            <b className="text-indigo-400">{lebesgue.toFixed(4)}</b>
            <span className="mx-2 text-zinc-400">|</span>
            真值 = <b className="text-yellow-500">{EXACT.toFixed(4)}</b>
          </div>
          <div className="font-mono text-xs text-zinc-500">
            第 {kSel} 层（黄色带）：y ∈ [{(kSel * delta).toFixed(2)}, {((kSel + 1) * delta).toFixed(2)})，μ(E
            <sub>{kSel}</sub>) = {mu[kSel].toFixed(3)}，由 <b className="text-yellow-500">{selRuns.length}</b> 段区间拼成
          </div>
        </>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2">
        {/* 左：黎曼 */}
        <svg viewBox={`0 0 ${PW} ${PH}`} className="w-full">
          <PanelAxes label="黎曼：竖条，高 = 左端点函数值" />
          {bars.map(({ x, fx }, i) => (
            <rect
              key={i}
              x={sx(x)}
              y={sy(fx)}
              width={sx(x + dx) - sx(x)}
              height={sy(0) - sy(fx)}
              fill="#34d399"
              fillOpacity={0.28}
              stroke="#34d399"
              strokeOpacity={0.7}
              strokeWidth={0.8}
            />
          ))}
          <path d={plotPath(0, 4)} fill="none" stroke="#818cf8" strokeWidth={2.2} />
        </svg>
        {/* 右：勒贝格 */}
        <svg viewBox={`0 0 ${PW} ${PH}`} className="w-full md:border-l border-zinc-200 dark:border-zinc-800">
          <PanelAxes label="勒贝格：横层，同色 = 同一层" />
          {/* 值域分层线 */}
          {Array.from({ length: m + 1 }, (_, k) => (
            <line
              key={k}
              x1={sx(0)}
              y1={sy(k * delta)}
              x2={sx(4)}
              y2={sy(k * delta)}
              className="stroke-zinc-200 dark:stroke-zinc-800"
              strokeDasharray="2 3"
            />
          ))}
          {/* 高亮层的横带 */}
          <rect
            x={sx(0)}
            y={sy((kSel + 1) * delta)}
            width={sx(4) - sx(0)}
            height={sy(kSel * delta) - sy((kSel + 1) * delta)}
            fill="#facc15"
            fillOpacity={0.13}
          />
          {/* 简单函数 s = Σ kΔ·1_{E_k}：每段区间上立起高 kΔ 的柱子，颜色按层循环 */}
          {runs.map((r, i) =>
            r.k === 0 ? null : (
              <rect
                key={i}
                x={sx(r.a)}
                y={sy(r.k * delta)}
                width={Math.max(sx(r.b) - sx(r.a), 0.5)}
                height={sy(0) - sy(r.k * delta)}
                fill={LAYER_COLORS[r.k % LAYER_COLORS.length]}
                fillOpacity={r.k === kSel ? 0.55 : 0.25}
                stroke={r.k === kSel ? "#facc15" : "none"}
                strokeWidth={r.k === kSel ? 1.2 : 0}
              />
            )
          )}
          {/* 高亮层对应的定义域集合 E_k：画在 x 轴下方 */}
          {selRuns.map((r, i) => (
            <line
              key={i}
              x1={sx(r.a)}
              y1={sy(0) + 5}
              x2={sx(r.b)}
              y2={sy(0) + 5}
              stroke="#facc15"
              strokeWidth={5}
              strokeLinecap="round"
            />
          ))}
          <path d={plotPath(0, 4)} fill="none" stroke="#818cf8" strokeWidth={2.2} />
          <text x={PW - PADR} y={PH - 4} textAnchor="end" fontSize={9} className="fill-yellow-600 dark:fill-yellow-400">
            轴下黄段 = E&#8342;（第 k 层的定义域集合）
          </text>
        </svg>
      </div>
    </VizPanel>
  );
}

/* ---------------- 沙盒二：狄利克雷函数与零测集 ---------------- */

/** [0,1] 中的既约分数，按分母从小到大枚举：0, 1, 1/2, 1/3, 2/3, 1/4, 3/4, ... */
const RATS: number[] = (() => {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const out: number[] = [];
  for (let q = 1; q <= 80 && out.length < 300; q++)
    for (let p = 0; p <= q; p++) if (gcd(p, q) === 1) out.push(p / q);
  return out.slice(0, 300);
})();

const DW = 480;
const DH = 230;
const DL = 40;
const DR = 40;
const dxx = (t: number) => DL + t * (DW - DL - DR);
const Y_ONE = 52; // f=1 的行
const Y_ZERO = 108; // f=0 的行
const Y_COVER = 182; // 覆盖动画的数轴
const N_COVER_MAX = 40;

function DirichletSandbox() {
  const [eps, setEps] = useState(0.4);
  const [nCov, setNCovState] = useState(0);
  const [showGrid, setShowGrid] = useState(false);
  const nRef = useRef(0);
  const lastRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const stop = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  };
  useEffect(() => stop, []);

  const setNCov = (v: number) => {
    stop();
    nRef.current = v;
    setNCovState(v);
  };
  const play = () => {
    stop();
    if (nRef.current >= N_COVER_MAX) nRef.current = 0;
    lastRef.current = 0;
    const step = (t: number) => {
      if (lastRef.current === 0) lastRef.current = t;
      if (t - lastRef.current > 160) {
        lastRef.current = t;
        nRef.current = Math.min(N_COVER_MAX, nRef.current + 1);
        setNCovState(nRef.current);
      }
      rafRef.current = nRef.current < N_COVER_MAX ? requestAnimationFrame(step) : null;
    };
    rafRef.current = requestAnimationFrame(step);
  };
  const reset = () => {
    stop();
    nRef.current = 0;
    setNCovState(0);
    setEps(0.4);
    setShowGrid(false);
  };

  const total = eps * (1 - Math.pow(2, -nCov)); // Σ_{n=1}^{N} ε/2^n

  return (
    <VizPanel
      title="狄利克雷函数：有理点跳到 1，无理点留在 0"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <button
              onClick={play}
              className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/25 transition-colors"
            >
              ▶ 播放覆盖
            </button>
            <button
              onClick={() => setShowGrid((v) => !v)}
              className={`text-xs px-2.5 py-1 rounded-lg transition-colors ${
                showGrid
                  ? "bg-rose-500/20 text-rose-600 dark:text-rose-300"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700"
              }`}
            >
              黎曼的困境：显示竖切网格
            </button>
          </div>
          <Slider label="ε（总预算）" value={eps} min={0.05} max={0.6} step={0.05} onChange={setEps} format={(v) => v.toFixed(2)} />
          <Slider label="已盖 N 个" value={nCov} min={0} max={N_COVER_MAX} step={1} onChange={setNCov} />
          <div className="font-mono text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            第 n 个有理点盖长 ε/2&#8319; 的区间：总长 ≤{" "}
            <b className="text-yellow-500">
              ε(1−2<sup>−{nCov}</sup>) = {total.toFixed(4)}
            </b>{" "}
            &lt; ε = {eps.toFixed(2)}，永远花不完预算
          </div>
        </>
      }
    >
      <svg viewBox={`0 0 ${DW} ${DH}`} className="w-full">
        {/* 黎曼竖切网格：每一格都同时含两种点 */}
        {showGrid &&
          Array.from({ length: 9 }, (_, i) => (
            <line
              key={i}
              x1={dxx(i / 8)}
              y1={Y_ONE - 22}
              x2={dxx(i / 8)}
              y2={Y_ZERO + 20}
              stroke="#f43f5e"
              strokeOpacity={0.55}
              strokeDasharray="4 3"
            />
          ))}
        {showGrid && (
          <text x={dxx(0.5)} y={Y_ZERO + 34} textAnchor="middle" fontSize={10} className="fill-rose-500">
            任意小的一格里都既有粉点又有绿线 → 上和恒为 1，下和恒为 0
          </text>
        )}
        {/* f=1：有理点（可数个，画出前 120 个示意） */}
        {RATS.slice(0, 120).map((r, i) => (
          <circle key={i} cx={dxx(r)} cy={Y_ONE} r={1.6} fill="#f472b6" fillOpacity={0.85} />
        ))}
        <text x={dxx(1) + 6} y={Y_ONE + 3} fontSize={10} className="fill-pink-500">
          f=1
        </text>
        <text x={DL} y={Y_ONE - 12} fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">
          有理点：可数个「灰尘」，怎么画也连不成线（测度 0）
        </text>
        {/* f=0：无理点，占满整条线 */}
        <line x1={dxx(0)} y1={Y_ZERO} x2={dxx(1)} y2={Y_ZERO} stroke="#34d399" strokeWidth={3} strokeLinecap="round" />
        <text x={dxx(1) + 6} y={Y_ZERO + 3} fontSize={10} className="fill-emerald-500">
          f=0
        </text>
        <text x={DL} y={Y_ZERO + 16} fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">
          无理点：铺满 [0,1]（测度 1）——图上这条实线其实处处有针孔，但针孔总量为零
        </text>
        {/* 覆盖动画：数轴 + 区间 */}
        <line x1={dxx(0)} y1={Y_COVER} x2={dxx(1)} y2={Y_COVER} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.5} />
        {[0, 1].map((t) => (
          <text key={t} x={dxx(t)} y={Y_COVER + 16} textAnchor="middle" fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">
            {t}
          </text>
        ))}
        {RATS.slice(0, nCov).map((r, i) => {
          const half = eps / Math.pow(2, i + 2); // 第 i+1 个区间长 ε/2^{i+1}
          const a = Math.max(0, r - half);
          const b = Math.min(1, r + half);
          const w = Math.max(dxx(b) - dxx(a), 1.2); // 太细就画成 1.2px 的发丝线
          return (
            <g key={i}>
              <rect x={dxx(a)} y={Y_COVER - 7} width={w} height={14} fill="#facc15" fillOpacity={0.35} stroke="#facc15" strokeOpacity={0.8} strokeWidth={0.7} />
              <circle cx={dxx(r)} cy={Y_COVER} r={1.5} fill="#f472b6" />
            </g>
          );
        })}
        <text x={DL} y={Y_COVER - 16} fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">
          零测集的定义现场：用总长 &lt; ε 的可数个区间盖住所有有理点（后面的区间细过一个像素，图上画不出，数学上仍在）
        </text>
      </svg>
    </VizPanel>
  );
}

/* ---------------- 页面 ---------------- */

export default function LebesgueIntegral() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          黎曼积分在 19 世纪末撞上了两堵墙。第一堵：<b>怪函数积不了</b>——比如狄利克雷函数{" "}
          <TeX math="\mathbf{1}_{\mathbb{Q}}" />（有理点取 1，无理点取 0），任何小区间里两种点都有，矩形的高取 1 还是取 0
          永远吵不出结果。第二堵更致命：<b>极限进不了积分号</b>——一列好函数的逐点极限可能根本不黎曼可积，
          傅里叶分析里这种事天天发生。
        </p>
        <p>
          勒贝格 1902 年的博士论文换了一个切面积的方向：黎曼问「<b>这一段 x 上</b>，f 大约多高」，
          勒贝格问「<b>f 取这个值的那些 x</b>，总共占多长」。一个动词的改变——从「切定义域」到「切值域」——
          把积分论从怪函数手里救了出来，顺便造出了整个现代分析的地基：测度论。
        </p>
      </Section>

      <Section title="核心沙盒：同一块面积，两种切法">
        <p>
          左右两图是同一条多峰曲线、同一块面积。左图按老办法竖切成 n 条；右图按值域横切成 m 层：第 k 层是{" "}
          <TeX math="y\in[k\Delta,(k+1)\Delta)" />，它在定义域里的「领地」是集合{" "}
          <TeX math="E_k=\{x: k\Delta\le f(x)<(k+1)\Delta\}" />，这一层贡献 <TeX math="k\Delta\cdot\mu(E_k)" />
          （层高乘以领地的测度）。
        </p>
        <SlicingSandbox />
        <p className="text-sm text-zinc-500">
          试试：① 拖「看第 k 层」滑块，注意 x 轴下方的黄色线段——曲线有好几个峰，所以<b>同一层的 E&#8342;
          经常是好几段互不相连的区间</b>，μ(E&#8342;) 是它们长度的总和。这在黎曼那边根本不会出现：竖切的每一条天生就是一个区间。
          ② 把 n 和 m 都拉大，两个和从两个方向逼近同一个真值——对这条连续函数，两种切法殊途同归。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          横着切之后，你手里的逼近工具从「阶梯函数」换成了<b>简单函数</b>：取有限个值、每个值站在一个可测集上的函数{" "}
          <TeX math="s=\sum_i c_i\,\mathbf{1}_{A_i}" />，规定 <TeX math="\int s\,\mathrm{d}\mu=\sum_i c_i\,\mu(A_i)" />。
          对非负可测函数，勒贝格积分就是从下方能塞进去的简单函数积分的上确界：
        </p>
        <TeX block math="\int f\,\mathrm{d}\mu \;=\; \sup\Big\{\textstyle\int s\,\mathrm{d}\mu \;:\; 0\le s\le f,\; s\ \text{简单}\Big\}" />
        <p>
          沙盒右图里那个彩色「城市天际线」就是一个具体的简单函数 <TeX math="s_m=\sum_k k\Delta\cdot\mathbf{1}_{E_k}" />。
          每次把层高对半细分，就得到一列单调上升、逐点收敛到 f 的简单函数——这正是勒贝格积分的标准构造。
        </p>
        <p>
          代价是：竖切出来的天然是区间，长度不言自明；横切出来的 <TeX math="E_k" /> 是<b>任意形状的集合</b>，
          你必须先回答「一个乱七八糟的集合有多长」。这就是<b>测度</b> μ 的工作，也解释了为什么「可测函数」的定义偏偏是
          「值域中区间的原像是可测集」——不是故弄玄虚，而是横切法能开工的最低要求。收获则是三大极限定理
          （单调收敛、Fatou、控制收敛）和完备的 <TeX math="L^1" /> 空间：极限运算终于可以自由进出积分号。
        </p>
      </Section>

      <Section title="动手操作：狄利克雷函数——黎曼的滑铁卢，勒贝格的开门红">
        <p>
          现在把两种切法带到怪函数面前。点「黎曼的困境」看竖切为什么必败；再按「▶ 播放覆盖」看勒贝格的杀招：
          把第 n 个有理点盖进一个长 <TeX math="\varepsilon/2^n" /> 的小区间，可数个区间的总长{" "}
          <TeX math="\sum_{n=1}^{\infty}\varepsilon/2^n=\varepsilon" /> ——预算 ε 想多小有多小，这就是「零测集」的定义现场。
        </p>
        <DirichletSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 ε 从 0.6 拖到 0.05 再播放一遍——同样盖住<b>全部</b>有理点，总预算却缩小了十几倍，且永远花不完。
          于是 <TeX math="\mu(\mathbb{Q}\cap[0,1])=0" />，勒贝格积分直接读出{" "}
          <TeX math="\int_0^1 \mathbf{1}_{\mathbb{Q}}\,\mathrm{d}\mu = 1\cdot 0 + 0\cdot 1 = 0" />。
          黎曼吵不出结果的地方，勒贝格连犹豫都没有：值域只有 {"{0, 1}"} 两层，各自的领地测度一查便知。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="黎曼积分从不需要「测度」这种重型武器，勒贝格积分却必须先建整套测度论。多出来的这层代价是被什么逼出来的？"
          hint="竖切一刀得到什么集合？横切一刀得到的 E_k 又可能长什么样？看看沙盒一里第 k 层的黄色线段。"
        >
          竖切按定义域均分，每条的底座天生是区间，「长度」是免费的。横切的底座是原像{" "}
          <TeX math="E_k=f^{-1}([k\Delta,(k+1)\Delta))" />，f 越怪它越怪：多峰函数给你一堆不相连的区间，
          狄利克雷函数直接给你 <TeX math="\mathbb{Q}\cap[0,1]" /> 这种处处稠密的粉尘。要给这些集合公平地称「长度」，
          就必须有一个对可数并、可数交、取余集都稳定的长度理论——σ-代数与可数可加测度由此而来。
          所以逻辑顺序必然是<b>先测度、后积分</b>，「可测函数」的定义（区间的原像可测）恰好是横切法的开工许可证。
        </Reveal>
        <Reveal
          question="有界函数在闭区间上黎曼可积必勒贝格可积且积分值相同。那勒贝格积分真正的增量在哪里？请举一个具体的函数列说明。"
          hint="把 [0,1] 的有理数排成 q_1, q_2, …，令 f_n 只在前 n 个有理点取 1。每个 f_n 黎曼可积吗？极限呢？"
        >
          令 <TeX math="f_n=\mathbf{1}_{\{q_1,\dots,q_n\}}" />：只有 n 个跳点，每个 f&#8345; 都黎曼可积且积分为 0。
          但 <TeX math="f_n\uparrow \mathbf{1}_{\mathbb{Q}\cap[0,1]}" /> 逐点单调收敛，极限函数却不黎曼可积——
          <b>黎曼可积函数类在逐点极限下不封闭</b>，这正是傅里叶级数研究中的噩梦。勒贝格这边，单调收敛定理直接给出{" "}
          <TeX math="\int \mathbf{1}_{\mathbb{Q}}\,\mathrm{d}\mu=\lim_n \int f_n\,\mathrm{d}\mu = 0" />。
          增量不在「多积几个怪函数」，而在<b>极限与积分交换的三大定理</b>和 <TeX math="L^1" /> 的完备性——
          现代分析（概率论、PDE、调和分析）全靠这个地基。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「勒贝格积分就是更精确的黎曼积分」">
          它不是「更细的竖切」，是<b>换了方向的横切</b>——沙盒一的左右两图用的是两套完全不同的分割对象（定义域 vs 值域）。
          两者关系是单向包含：有界函数在闭区间上黎曼可积，则必勒贝格可积且两个值相等；反过来不成立，
          反例就是 <TeX math="\mathbf{1}_{\mathbb{Q}}" />——勒贝格积分为 0，黎曼积分不存在。
          另一个方向的边界也要小心：反常黎曼积分不在此列，如 <TeX math="\int_0^\infty \tfrac{\sin x}{x}\,\mathrm{d}x" />{" "}
          作为反常积分收敛到 <TeX math="\tfrac{\pi}{2}" />，但因为 <TeX math="\int_0^\infty \big|\tfrac{\sin x}{x}\big|\,\mathrm{d}x=\infty" />，
          它不是勒贝格可积的——勒贝格积分要求绝对可积。
        </Misconception>
        <Misconception wrong="「零测集无非就是空集或有限集那种小东西」">
          小得多姿多彩。<TeX math="\mathbb{Q}\cap[0,1]" /> 是<b>可数无穷</b>且在 [0,1] 中<b>处处稠密</b>
          （任何小区间都有它的点），照样零测——沙盒二里你亲手用总长 &lt; ε 的区间把它整个盖住了。
          更狠的是<b>康托三分集</b>：每次挖掉中间三分之一，留下的长度 <TeX math="(\tfrac{2}{3})^n\to 0" />，
          所以测度为零；但它与 {"{0,1}"} 的无穷序列一一对应，是<b>不可数集</b>，基数和整个 ℝ 一样大。
          「测度上小」与「个数上小」「拓扑上小」是三把互不重合的尺子——资格考最爱在这三者的缝隙里出题。
        </Misconception>
      </Section>

      <Section title="研究生难题精讲">
        <p>
          两道资格考级别的经典题。先自己动笔，再逐层展开——第一层给切入点和思路骨架，第二层是可以直接写上考卷的完整解答。
        </p>
        <p>
          <b>题 1.</b> 设 <TeX math="A\subset\mathbb{R}" /> 可数。证明 A 是勒贝格零测集，并由此严格说明{" "}
          <TeX math="\int_0^1 \mathbf{1}_{\mathbb{Q}}\,\mathrm{d}\mu = 0" />。
        </p>
        <Reveal
          question="题 1 的切入点与思路骨架"
          hint="零测集的定义是「能被总长任意小的可数个开区间盖住」。可数集的元素能排成一列，而 Σ 1/2^n = 1 ——把预算 ε 按 2 的幂次分给每个点。"
        >
          骨架三步：① 把 A 排成序列 <TeX math="a_1,a_2,\dots" />，给第 n 个点分配预算 <TeX math="\varepsilon/2^n" />，
          用几何级数保证总长 ≤ ε——这就是沙盒二里的动画。② 由外测度的定义得{" "}
          <TeX math="\lambda^*(A)\le\varepsilon" /> 对一切 ε 成立，故 <TeX math="\lambda^*(A)=0" />；
          再验证外测度为零的集合自动满足 Carathéodory 可测条件。③ 注意到{" "}
          <TeX math="\mathbf{1}_{\mathbb{Q}}" /> 在 [0,1] 上是一个简单函数，按定义算积分。
        </Reveal>
        <Reveal question="题 1 完整解答">
          <p>
            <b>第一步（覆盖）。</b>A 可数，写 <TeX math="A=\{a_1,a_2,a_3,\dots\}" />。任给{" "}
            <TeX math="\varepsilon>0" />，令
          </p>
          <TeX block math="I_n=\Big(a_n-\frac{\varepsilon}{2^{n+1}},\; a_n+\frac{\varepsilon}{2^{n+1}}\Big),\qquad |I_n|=\frac{\varepsilon}{2^n}." />
          <p>
            则 <TeX math="A\subset\bigcup_{n\ge 1} I_n" />，且{" "}
            <TeX math="\sum_{n\ge 1}|I_n|=\varepsilon\sum_{n\ge 1}2^{-n}=\varepsilon" />。
            由外测度的定义（对所有可数开区间覆盖取下确界），
            <TeX math="\lambda^*(A)\le\varepsilon" />。ε 任意，故 <TeX math="\lambda^*(A)=0" />。
          </p>
          <p>
            <b>第二步（可测性）。</b>对任意测试集 <TeX math="T\subset\mathbb{R}" />，由单调性{" "}
            <TeX math="\lambda^*(T\cap A)\le\lambda^*(A)=0" />，于是
          </p>
          <TeX block math="\lambda^*(T\cap A)+\lambda^*(T\setminus A)\;\le\; 0+\lambda^*(T)\;=\;\lambda^*(T)," />
          <p>
            反向不等式由次可加性自动成立，故 A 满足 Carathéodory 条件，是勒贝格可测集且{" "}
            <TeX math="\lambda(A)=0" />。特别地 <TeX math="E=\mathbb{Q}\cap[0,1]" /> 可数（ℚ 可数，子集仍可数），
            所以 <TeX math="\mu(E)=0" />，其补集测度为 <TeX math="\mu([0,1]\setminus E)=1" />。
          </p>
          <p>
            <b>第三步（算积分）。</b>在 [0,1] 上，<TeX math="\mathbf{1}_{\mathbb{Q}}=1\cdot\mathbf{1}_{E}+0\cdot\mathbf{1}_{[0,1]\setminus E}" />{" "}
            是可测简单函数，按定义
          </p>
          <TeX block math="\int_0^1 \mathbf{1}_{\mathbb{Q}}\,\mathrm{d}\mu \;=\; 1\cdot\mu(E)+0\cdot\mu([0,1]\setminus E)\;=\;1\cdot 0+0\cdot 1\;=\;0.\qquad\blacksquare" />
          <p>
            换个说法：<TeX math="\mathbf{1}_{\mathbb{Q}}=0" /> 几乎处处成立，而勒贝格积分对零测集上的改动视而不见——
            这句「几乎处处」正是勒贝格理论的口头禅。
          </p>
        </Reveal>
        <p className="mt-6">
          <b>题 2.</b> 设 <TeX math="f\in C[0,1]" />。证明{" "}
          <TeX math="\displaystyle\lim_{n\to\infty}\int_0^1 n\,x^{n} f(x)\,\mathrm{d}x = f(1)." />
        </p>
        <Reveal
          question="题 2 的切入点与思路骨架"
          hint="核函数 n x^n 的质量在 n→∞ 时全部挤向 x=1（先算 ∫₀¹ n xⁿ dx 看看）。想用控制收敛定理，但被积函数里 n 出现在两个地方——试试换元 u = x^{n+1}，把 n 从「高度」里挪走。"
        >
          直接对 <TeX math="n x^n f(x)" /> 用控制收敛不行：它逐点趋于 0（当 x&lt;1），可积分不趋于 0——
          质量在向端点集中，没有可积的控制函数。骨架：① 换元 <TeX math="u=x^{n+1}" />，
          恰好把权重 <TeX math="n x^n\,\mathrm{d}x" /> 变成常数权重 <TeX math="\tfrac{n}{n+1}\,\mathrm{d}u" />，
          被积函数变成 <TeX math="f(u^{1/(n+1)})" />。② 对新形式验证控制收敛定理的两个条件：
          逐点极限（连续性）+ 一致的可积控制（|f| 有界）。③ 收尾时别忘了系数{" "}
          <TeX math="\tfrac{n}{n+1}\to 1" />，以及 u=0 这一个点上不收敛——但单点零测，「几乎处处」就够。
        </Reveal>
        <Reveal question="题 2 完整解答">
          <p>
            <b>第一步（换元）。</b>令 <TeX math="u=x^{n+1}" />，即 <TeX math="x=u^{1/(n+1)}" />，则{" "}
            <TeX math="\mathrm{d}u=(n+1)x^{n}\,\mathrm{d}x" />，u 随 x 从 0 单调增到 1。于是
          </p>
          <TeX block math="\int_0^1 n\,x^{n}f(x)\,\mathrm{d}x \;=\; \frac{n}{n+1}\int_0^1 f\big(u^{1/(n+1)}\big)\,\mathrm{d}u." />
          <p>
            （换元合法：<TeX math="x\mapsto x^{n+1}" /> 是 [0,1] 上的 C¹ 单调双射，黎曼与勒贝格意义下的换元公式都适用。）
          </p>
          <p>
            <b>第二步（逐点极限）。</b>记 <TeX math="g_n(u)=f\big(u^{1/(n+1)}\big)" />。对每个固定的{" "}
            <TeX math="u\in(0,1]" />，有 <TeX math="u^{1/(n+1)}=e^{\frac{\ln u}{n+1}}\to e^0=1" />，
            由 f 在 x=1 处连续得 <TeX math="g_n(u)\to f(1)" />。在 u=0 处 <TeX math="g_n(0)=f(0)" />{" "}
            可能不收敛到 f(1)，但单点集零测，故 <TeX math="g_n\to f(1)" /> <b>几乎处处</b>成立——控制收敛定理要的正是这个。
          </p>
          <p>
            <b>第三步（控制函数）。</b>f 在紧集 [0,1] 上连续，故有界：<TeX math="M=\max_{[0,1]}|f|<\infty" />。
            于是对一切 n 与 u，<TeX math="|g_n(u)|\le M" />，而常数 M 在有限测度空间 [0,1] 上可积
            （<TeX math="\int_0^1 M\,\mathrm{d}u=M<\infty" />）。控制收敛定理的全部前提齐备。
          </p>
          <p>
            <b>第四步（收尾）。</b>由控制收敛定理，
          </p>
          <TeX block math="\lim_{n\to\infty}\int_0^1 g_n(u)\,\mathrm{d}u \;=\; \int_0^1 \lim_{n\to\infty} g_n(u)\,\mathrm{d}u \;=\; \int_0^1 f(1)\,\mathrm{d}u \;=\; f(1)," />
          <p>
            再乘上 <TeX math="\tfrac{n}{n+1}\to 1" />，得{" "}
            <TeX math="\lim_{n\to\infty}\int_0^1 n\,x^n f(x)\,\mathrm{d}x = 1\cdot f(1)=f(1)" />。<TeX math="\blacksquare" />
          </p>
          <p>
            为什么能换极限与积分？因为换元把「质量向端点集中」的坏核 <TeX math="n x^n" /> 变成了常数权重，
            剩下的函数列被一个与 n 无关的可积函数（常数 M）统一压住——这正是控制收敛定理防止「质量逃逸」的机制。
            对照失败的原始形式：<TeX math="\sup_n n x^n" /> 在 x→1&#8315; 附近爆炸，找不到可积控制，定理拒绝放行是对的。
          </p>
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              设 f 在 [0,1] 上有界。勒贝格给出的黎曼可积判别法是：f 黎曼可积当且仅当（　）
            </>
          }
          options={[
            {
              text: "f 的不连续点集是勒贝格零测集",
              correct: true,
              explain:
                "正是勒贝格判别法：有界函数黎曼可积 ⟺ 不连续点集零测。它把「黎曼可积」翻译成了测度语言，也一举解释了 1_ℚ 为何不可积：它处处不连续，不连续点集测度为 1。",
            },
            {
              text: "f 只有有限多个不连续点",
              correct: false,
              explain:
                "太强了。托梅函数（黎曼函数）R(p/q)=1/q、无理点取 0，在全体有理点不连续（可数无穷个），却黎曼可积（积分为 0）——因为可数集零测，恰好通过勒贝格判别法。",
            },
            {
              text: "f 与某个连续函数几乎处处相等",
              correct: false,
              explain:
                "方向反了。1_ℚ 与连续函数 0 几乎处处相等，却不黎曼可积——黎曼可积性看的是 f 自己的不连续点集，在零测集上改动函数值可以彻底破坏它。（勒贝格积分才对「几乎处处相等」免疫。）",
            },
          ]}
        />
        <Quiz
          question={
            <>
              在 [0,1] 上令 <TeX math="f_n = n\cdot\mathbf{1}_{(0,1/n)}" />，则 <TeX math="f_n\to 0" /> 逐点成立，但{" "}
              <TeX math="\int_0^1 f_n\,\mathrm{d}\mu = 1" /> 对每个 n 都成立。控制收敛定理为什么没有失效？
            </>
          }
          options={[
            {
              text: "因为 f_n 不可测，定理不适用",
              correct: false,
              explain:
                "f_n 是可测简单函数（区间的示性函数乘常数），可测性毫无问题。出问题的是另一个前提。",
            },
            {
              text: "因为找不到可积的控制函数 g 使 |f_n| ≤ g 对所有 n 成立",
              correct: true,
              explain:
                "任何控制函数必须满足 g(x) ≥ sup_n f_n(x)。当 1/(n+1) ≤ x < 1/n 时 f_n(x) = n > 1/x − 1，所以 sup_n f_n(x) 在 0 附近至少以 1/x − 1 的速度增长，而 ∫₀¹ (1/x) dx = ∞——不存在可积的 g。质量沿着越来越高、越来越窄的尖峰「逃逸」到了极限之外，定理的前提精准地拦下了这个反例。",
            },
            {
              text: "因为 f_n 不是单调列，只能用单调收敛定理的场合",
              correct: false,
              explain:
                "控制收敛定理本来就不要求单调（那是单调收敛定理的前提）。此处即使想用 Fatou 引理也只能得到 ∫lim ≤ lim inf ∫，即 0 ≤ 1——不矛盾，但也救不回等号。真正缺席的是可积控制函数。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          横切法一旦成立，「长度」就升级成了抽象测度 μ：换成计数测度，积分变成级数；换成概率测度，
          积分变成<b>期望</b>——整个现代概率论就是测度论戴上了 <TeX math="\mathbb{P}(\Omega)=1" /> 的帽子。
          往前走，<TeX math="L^p" /> 空间的完备性把分析搬进泛函的世界，Fubini 定理打理重积分，
          Radon–Nikodym 定理造出条件期望与密度函数。你在沙盒一里看到的那次「换个方向切」，
          是这一切的第一刀。
        </p>
      </Section>
    </>
  );
}
