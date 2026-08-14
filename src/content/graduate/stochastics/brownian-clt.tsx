import { useEffect, useMemo, useRef, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/* ---------- 公共：直方图 + 标准正态密度叠加 ---------- */

const HLO = -4;
const HHI = 4;

function HistNormal({
  bins,
  count,
  barColor,
}: {
  bins: number[];
  count: number;
  barColor: string;
}) {
  const W = 420;
  const H = 180;
  const L = 34;
  const R = 10;
  const T = 10;
  const B = 20;
  const bw = (HHI - HLO) / bins.length;
  const dens = bins.map((c) => (count > 0 ? c / (count * bw) : 0));
  const ymax = Math.max(0.45, ...dens) * 1.1;
  const xpx = (z: number) => L + ((z - HLO) / (HHI - HLO)) * (W - L - R);
  const ypx = (d: number) => T + (1 - d / ymax) * (H - T - B);

  const normPts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const z = HLO + (i / 120) * (HHI - HLO);
    const d = Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
    normPts.push(`${xpx(z).toFixed(1)},${ypx(d).toFixed(1)}`);
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      <line x1={L} y1={H - B} x2={W - R} y2={H - B} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} />
      {[-3, -2, -1, 0, 1, 2, 3].map((t) => (
        <g key={t}>
          <line x1={xpx(t)} y1={H - B} x2={xpx(t)} y2={H - B + 4} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} />
          <text x={xpx(t)} y={H - B + 14} textAnchor="middle" fontSize={9} className="fill-zinc-500 dark:fill-zinc-400">
            {t}
          </text>
        </g>
      ))}
      {dens.map((d, i) =>
        d > 0 ? (
          <rect
            key={i}
            x={xpx(HLO + i * bw) + 0.4}
            y={ypx(d)}
            width={(W - L - R) / bins.length - 0.8}
            height={H - B - ypx(d)}
            fill={barColor}
            opacity={0.65}
          />
        ) : null
      )}
      <polyline points={normPts.join(" ")} fill="none" stroke="#facc15" strokeWidth={2} />
      <text x={W - R} y={T + 8} textAnchor="end" fontSize={9} className="fill-amber-600 dark:fill-yellow-300">
        标准正态密度
      </text>
    </svg>
  );
}

/* ---------- 沙盒一：CLT 现场 ---------- */

const DIST_INFO = {
  uniform: {
    label: "均匀 U(0,1)",
    mu: 0.5,
    sigma: Math.sqrt(1 / 12),
    draw: () => Math.random(),
  },
  twopoint: {
    label: "两点 ±1",
    mu: 0,
    sigma: 1,
    draw: () => (Math.random() < 0.5 ? -1 : 1),
  },
  expo: {
    label: "指数（严重右偏）",
    mu: 1,
    sigma: 1,
    draw: () => -Math.log(1 - Math.random()),
  },
} as const;
type DistKey = keyof typeof DIST_INFO;

const NBINS = 48;
const CLT_CAP = 20000;

function CLTSandbox() {
  const [dist, setDist] = useState<DistKey>("expo");
  const [n, setN] = useState(1);
  const [running, setRunning] = useState(false);
  const [, setTick] = useState(0);
  const binsRef = useRef<number[]>(new Array(NBINS).fill(0));
  const countRef = useRef(0);

  const clear = () => {
    binsRef.current = new Array(NBINS).fill(0);
    countRef.current = 0;
    setTick((t) => t + 1);
  };
  const reset = () => {
    setDist("expo");
    setN(1);
    setRunning(false);
    clear();
  };

  // 分布或 n 一变，旧直方图作废
  useEffect(clear, [dist, n]);

  useEffect(() => {
    if (!running) return;
    const { mu, sigma, draw } = DIST_INFO[dist];
    const bw = (HHI - HLO) / NBINS;
    let raf = 0;
    const step = () => {
      for (let k = 0; k < 120 && countRef.current < CLT_CAP; k++) {
        let s = 0;
        for (let i = 0; i < n; i++) s += draw();
        const z = (s - n * mu) / (sigma * Math.sqrt(n));
        const bi = Math.floor((z - HLO) / bw);
        if (bi >= 0 && bi < NBINS) binsRef.current[bi]++;
        countRef.current++;
      }
      setTick((t) => t + 1);
      if (countRef.current < CLT_CAP) raf = requestAnimationFrame(step);
      else setRunning(false);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [running, dist, n]);

  return (
    <VizPanel
      title="不断生成样本和的标准化值，落进直方图，与标准正态曲线对照"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(DIST_INFO) as DistKey[]).map((k) => (
              <button
                key={k}
                onClick={() => setDist(k)}
                className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                  dist === k
                    ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                    : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400"
                }`}
              >
                {DIST_INFO[k].label}
              </button>
            ))}
          </div>
          <Slider label="每份求和 n 项" value={n} min={1} max={64} step={1} onChange={setN} />
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRunning((r) => !r)}
              disabled={countRef.current >= CLT_CAP}
              className="text-sm px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors disabled:opacity-40"
            >
              {running ? "暂停" : "▶ 连续生成"}
            </button>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              已采样 <span className="font-mono tabular-nums">{countRef.current}</span> 份
              {countRef.current >= CLT_CAP && "（已满，点重置再来）"}
            </span>
          </div>
        </>
      }
    >
      <div className="p-4">
        <HistNormal bins={binsRef.current} count={countRef.current} barColor="#38bdf8" />
        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
          横轴是标准化值 <TeX math="(S_n - n\mu)/(\sigma\sqrt{n})" />，其中{" "}
          <TeX math="S_n = X_1 + \cdots + X_n" />。
        </p>
      </div>
    </VizPanel>
  );
}

/* ---------- 沙盒二：随机游走 → 布朗运动 ---------- */

type ScaleMode = "sqrt" | "n" | "raw";
const PATH_COLORS = ["#818cf8", "#f472b6", "#34d399", "#38bdf8", "#fb923c", "#a3e635", "#22d3ee", "#e879f9"];
const EP_BINS = 20;
const EP_M = 1500;

function WalkSandbox() {
  const [N, setN] = useState(1000);
  const [mode, setMode] = useState<ScaleMode>("sqrt");
  const [nonce, setNonce] = useState(0);
  const [epBins, setEpBins] = useState<number[] | null>(null);

  const reset = () => {
    setN(1000);
    setMode("sqrt");
    setEpBins(null);
    setNonce((x) => x + 1);
  };

  // N 变了，终点分布作废
  useEffect(() => setEpBins(null), [N]);

  const paths = useMemo(() => {
    void nonce;
    const P: number[][] = [];
    for (let p = 0; p < 8; p++) {
      let s = 0;
      const a = [0];
      for (let t = 1; t <= N; t++) {
        s += Math.random() < 0.5 ? -1 : 1;
        a.push(s);
      }
      P.push(a);
    }
    return P;
  }, [N, nonce]);

  const sampleEndpoints = () => {
    const bins = new Array(EP_BINS).fill(0);
    const bw = (HHI - HLO) / EP_BINS;
    for (let m = 0; m < EP_M; m++) {
      let s = 0;
      for (let t = 0; t < N; t++) s += Math.random() < 0.5 ? -1 : 1;
      const z = s / Math.sqrt(N);
      const bi = Math.floor((z - HLO) / bw);
      if (bi >= 0 && bi < EP_BINS) bins[bi]++;
    }
    setEpBins(bins);
  };

  const W = 440;
  const H = 240;
  const L = 36;
  const R = 10;
  const T = 10;
  const B = 22;
  const YR = 3.4; // 纵轴范围 ±YR
  const xpx = (t: number) => L + (t / N) * (W - L - R);
  const ypx = (v: number) => T + (1 - (v + YR) / (2 * YR)) * (H - T - B);
  const scale = (s: number) => (mode === "sqrt" ? s / Math.sqrt(N) : mode === "n" ? s / N : s);

  const toPoints = (a: number[]) => {
    const step = Math.max(1, Math.floor(N / 400));
    const pts: string[] = [];
    for (let t = 0; t < a.length; t += step) pts.push(`${xpx(t).toFixed(1)},${ypx(scale(a[t])).toFixed(1)}`);
    if ((a.length - 1) % step !== 0) pts.push(`${xpx(N).toFixed(1)},${ypx(scale(a[N])).toFixed(1)}`);
    return pts.join(" ");
  };

  const modeNote =
    mode === "sqrt"
      ? `÷√N：Var(S_N)=N，除以 √N 后终点方差恒为 1——既不塌缩也不爆炸，这是唯一的非平凡尺度，极限就是布朗运动。`
      : mode === "n"
        ? `÷N：这是大数定律的尺度，S_N/N → 0，所有路径被压成贴着 0 的直线——极限退化成常数。`
        : `不缩放：S_N 的典型幅度是 √N ≈ ${Math.sqrt(N).toFixed(0)}，纵轴只画到 ±3.4，路径几步就冲出画面——没有极限。`;

  return (
    <VizPanel
      title="8 条 ±1 随机游走，横轴 t/N，纵轴按所选尺度缩放"
      onReset={reset}
      controls={
        <>
          <Slider label="步数 N" value={N} min={100} max={5000} step={100} onChange={setN} />
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["sqrt", "÷√N（对的尺度）"],
                ["n", "÷N → 压成直线"],
                ["raw", "不缩放 → 爆炸"],
              ] as [ScaleMode, string][]
            ).map(([m, label]) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                  mode === m
                    ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                    : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400"
                }`}
              >
                {label}
              </button>
            ))}
            <button
              onClick={() => setNonce((x) => x + 1)}
              className="text-sm px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            >
              换一批路径
            </button>
            <button
              onClick={sampleEndpoints}
              className="text-sm px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
            >
              ▶ 抽 {EP_M} 个终点 S_N/√N
            </button>
          </div>
        </>
      }
    >
      <div className="p-4">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
          <defs>
            <clipPath id="walk-clip">
              <rect x={L} y={T} width={W - L - R} height={H - T - B} />
            </clipPath>
          </defs>
          <line x1={L} y1={ypx(0)} x2={W - R} y2={ypx(0)} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} strokeDasharray="4 4" />
          {[-3, -2, -1, 1, 2, 3].map((v) => (
            <text key={v} x={L - 4} y={ypx(v) + 3} textAnchor="end" fontSize={9} className="fill-zinc-500 dark:fill-zinc-400">
              {v}
            </text>
          ))}
          <text x={W - R} y={H - 4} textAnchor="end" fontSize={9} className="fill-zinc-500 dark:fill-zinc-400">
            t/N → 1
          </text>
          <g clipPath="url(#walk-clip)">
            {paths.map((a, i) => (
              <polyline key={i} points={toPoints(a)} fill="none" stroke={PATH_COLORS[i]} strokeWidth={1.2} opacity={0.85} />
            ))}
          </g>
        </svg>
        <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">{modeNote}</p>
        {epBins && (
          <div className="mt-4">
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
              {EP_M} 条独立随机游走走完 N={N} 步后，终点 <TeX math="S_N/\sqrt{N}" /> 的分布（Donsker 直觉：不止终点，整条路径都收敛）：
            </p>
            <HistNormal bins={epBins} count={EP_M} barColor="#34d399" />
          </div>
        )}
      </div>
    </VizPanel>
  );
}

/* ---------- 页面 ---------- */

export default function BrownianCLT() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          大数定律说：样本平均<b>收敛到</b>期望。但它只回答了「去哪」，没回答「怎么去」——
          围绕极限的涨落有多大？涨落长什么形状？中心极限定理（CLT）是这个二阶问题的答案，
          而且答案惊人地整齐：只要独立、方差有限，涨落除以 <TeX math="\sqrt{n}" /> 后
          <b>必然</b>趋向同一条钟形曲线，与原始分布的细节无关。测量误差、身高、噪声——
          凡是「无数独立小扰动的叠加」，正态分布就会浮现，这是它无处不在的真正原因。
        </p>
        <p>
          把同一个想法推到极致：不只看总和这个「终点」，而是看随机游走的<b>整条路径</b>在
          <TeX math="\sqrt{N}" /> 尺度下的极限，得到的就是布朗运动——随机分析的主角。
          这一页做的是同一件事的两幕：先看一个数的极限（CLT），再看一条曲线的极限（布朗运动）。
        </p>
      </Section>

      <Section title="核心沙盒：CLT 现场">
        <p>
          选一个原始分布，取 n 个独立样本求和 <TeX math="S_n = X_1 + \cdots + X_n" />，
          再标准化：减去均值 <TeX math="n\mu" />、除以标准差 <TeX math="\sigma\sqrt{n}" />。
          把这个标准化值一份一份地扔进直方图，跟黄色的标准正态密度对照。
        </p>
        <CLTSandbox />
        <p className="text-sm text-zinc-500">
          试试：先选「指数」、n=1，按 ▶——直方图就是原分布本身，右偏得厉害，跟钟形差得远。
          把 n 拖到 8、32、64，看它被一步步「揉」成钟形。再换「两点 ±1」：n=1 时只有两根刺，
          n=64 时也贴上了同一条曲线。原始分布长什么样，最后都无所谓。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          <b>为什么是 <TeX math="\sqrt{n}" />？</b>因为独立随机变量的<b>方差可加</b>：
          <TeX math="\mathrm{Var}(S_n) = n\sigma^2" />，所以 <TeX math="S_n" /> 的典型涨落是
          标准差 <TeX math="\sqrt{n}\,\sigma" />——按 <TeX math="\sqrt{n}" /> 长，不按{" "}
          <TeX math="n" /> 长。除以 <TeX math="\sqrt{n}" /> 恰好把涨落钉在常数尺度上：
          除多了（÷n）涨落缩没，除少了（不除）涨落无穷，只有 <TeX math="\sqrt{n}" /> 不多不少。
        </p>
        <p>
          <b>为什么钟形普适？</b>标准化只用到了均值和方差两个数，定理的结论也只依赖这两个数——
          原始分布的偏度、峰度、离散还是连续，全部在求和中被「洗掉」。第 6 节的特征函数证明
          会把这句话变成一行算式：分布的细节都藏在泰勒展开的 <TeX math="o(s^2)" /> 里，
          被 n 次方的极限抹平。
        </p>
        <p>
          <b>布朗运动的粗糙性。</b>随机游走每一步 ±1，缩放后每步涨落 <TeX math="1/\sqrt{N}" />、
          每步时长 <TeX math="1/N" />：空间步长是时间步长的<b>平方根</b>量级，远大于线性。
          极限路径因此处处连续、却<b>处处不可导</b>——放大任何一段，看到的还是同样毛糙的曲线。
          它的「毛糙度」有个精确刻画：二次变差 <TeX math="\sum (\Delta B)^2 \approx t" />，
          不像光滑函数那样趋于 0。
        </p>
      </Section>

      <Section title="动手操作：随机游走走成布朗运动">
        <p>
          同图叠画多条 ±1 随机游走，坐标按 <TeX math="(t/N,\; S_t/\sqrt{N})" /> 缩放。
          三个按钮对应三种缩放，亲眼看看为什么 <TeX math="\sqrt{N}" /> 是唯一的选择。
        </p>
        <WalkSandbox />
        <p className="text-sm text-zinc-500">
          试试：在 ÷√N 下把 N 从 100 拉到 5000——折线感消失，变成连续但处处抖动的轨迹，
          可整体的「胖瘦」不变。切到 ÷N，路径瞬间贴地（大数定律）；切到不缩放，路径夺路而逃。
          最后点「抽终点」：终点分布贴上正态曲线——这正是 CLT；Donsker 不变原理说得更多：
          <b>整条路径</b>作为随机函数收敛到布朗运动。
        </p>
        <p>
          顺手验证一下二次变差：缩放后每步增量是 <TeX math="\pm 1/\sqrt{N}" />，平方恒为{" "}
          <TeX math="1/N" />，N 步加起来<b>恰好等于 1</b>——不管 N 多大都不消失。
          极限布朗运动原样继承：<TeX math="\sum (\Delta B)^2 \to t" />。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="标准化时为什么除 √n 而不是 n？除以 n 会发生什么？"
          hint="先算 Var(S_n)。第二个沙盒的三个按钮就是这道题的实验版。"
        >
          方差可加给出 <TeX math="\mathrm{Var}(S_n - n\mu) = n\sigma^2" />，所以{" "}
          <TeX math="(S_n - n\mu)/\sqrt{n}" /> 的方差恒等于 <TeX math="\sigma^2" />——
          不随 n 塌缩也不爆炸，才可能有非退化的极限分布。若除以 n，方差变成{" "}
          <TeX math="\sigma^2/n \to 0" />，极限退化为常数 0——这其实就是大数定律，
          它和 CLT 是同一个 <TeX math="S_n" /> 在两个不同尺度下的两张照片。
        </Reveal>
        <Reveal
          question="指数分布严重偏斜、均匀分布是平的、两点分布只有两根刺，为什么求和后都变成同一条钟形？被抹掉的信息去哪了？"
          hint="想想特征函数在 0 附近的泰勒展开：n 越大，你越只看得到 0 附近。"
        >
          看特征函数 <TeX math="\varphi_{S_n/\sqrt{n}}(t) = [\varphi(t/\sqrt{n})]^n" />：
          n 越大，<TeX math="\varphi" /> 被取值的位置 <TeX math="t/\sqrt{n}" /> 越挤向 0，
          而 <TeX math="\varphi" /> 在 0 附近的二阶展开只由均值和方差决定，偏度、峰度等
          高阶信息全在 <TeX math="o(s^2)" /> 余项里——取 n 次方求极限时被整体抹掉
          （下面「研究生难题精讲」题 2 会把每一步写出来）。信息没有消失，只是衰减得比
          主项快，在极限里失声。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「CLT 说：什么东西取平均之后都近似正态」">
          定理有前提：<b>独立、方差有限</b>。反例现成：设 <TeX math="X_i" /> 独立同标准柯西分布，
          其特征函数为 <TeX math="\varphi(t) = e^{-|t|}" />，于是样本均值的特征函数是{" "}
          <TeX math="[e^{-|t|/n}]^n = e^{-|t|}" />——<b>柯西的均值仍是同一个柯西分布</b>，
          平均一亿次也不会变窄半分，更不会变成正态。原因是柯西分布方差无穷（连均值都不存在），
          CLT 的机器根本开不动。「独立」也不能省：强相关的量叠加，涨落尺度和极限形状都会变。
        </Misconception>
        <Misconception wrong="「布朗运动只是抖得厉害，放大了看、或者平均意义上还是光滑的」">
          恰恰相反：布朗运动<b>处处连续、处处不可导</b>（以概率 1），放大任何区间看到的仍是
          同样毛糙的曲线——毛糙是自相似的，不是表面噪声。具体反例看二次变差：光滑函数 f 满足{" "}
          <TeX math="\textstyle\sum (\Delta f)^2 \le \max|f'|^2 \cdot t/n \to 0" />，而布朗运动的{" "}
          <TeX math="\textstyle\sum (\Delta B)^2 \to t > 0" />。这个不为零的二次变差让普通微积分
          （链式法则、Riemann–Stieltjes 积分）整套失效——这不是缺陷，而是 Itô 积分与 Itô 公式中
          那个著名修正项 <TeX math="\tfrac{1}{2} f'' \, \mathrm{d}t" /> 的来源。
        </Misconception>
      </Section>

      <Section title="研究生难题精讲">
        <p>
          <b>题 1（一维简单随机游走的常返性）.</b> 设 <TeX math="X_1, X_2, \ldots" /> 独立同分布，
          <TeX math="\mathbb{P}(X_i = \pm 1) = \tfrac{1}{2}" />，<TeX math="S_n = X_1 + \cdots + X_n" />，
          <TeX math="S_0 = 0" />。证明：以概率 1，游走返回原点无穷多次。
        </p>
        <Reveal
          question="题 1 怎么入手？"
          hint="思路：先用斯特林公式算出 P(S_2n = 0) 的精确衰减速度，发现它的级数发散；再想清楚「期望访问次数无穷」如何升级成「以概率 1 访问无穷次」——注意这些事件不独立，第二 Borel-Cantelli 引理不能直接用。"
        >
          <p>
            <b>第一步：估计返回概率。</b>只有偶数步可能回到 0，且
          </p>
          <TeX block math="\mathbb{P}(S_{2n} = 0) = \binom{2n}{n} 2^{-2n} = \frac{(2n)!}{(n!)^2 \, 4^n}." />
          <p>
            代入斯特林公式 <TeX math="m! \sim \sqrt{2\pi m}\,(m/e)^m" />：分子{" "}
            <TeX math="(2n)! \sim \sqrt{4\pi n}\,(2n/e)^{2n} = 2\sqrt{\pi n}\; 4^n (n/e)^{2n}" />，
            分母 <TeX math="(n!)^2 \sim 2\pi n \,(n/e)^{2n}" />，相除并约去 <TeX math="4^n" />：
          </p>
          <TeX block math="\mathbb{P}(S_{2n} = 0) \sim \frac{2\sqrt{\pi n}}{2\pi n} = \frac{1}{\sqrt{\pi n}}." />
          <p>
            <b>第二步：期望访问次数发散。</b>设 <TeX math="V = \sum_{n \ge 1} \mathbf{1}\{S_{2n} = 0\}" />{" "}
            为返回原点的总次数，由单调收敛定理，
          </p>
          <TeX block math="\mathbb{E}[V] = \sum_{n \ge 1} \mathbb{P}(S_{2n} = 0) \sim \sum_{n \ge 1} \frac{1}{\sqrt{\pi n}} = \infty ," />
          <p>
            因为 <TeX math="\sum n^{-1/2}" /> 发散。
          </p>
          <p>
            <b>第三步：从「期望无穷」到「以概率 1 无穷次」。</b>注意事件{" "}
            <TeX math="\{S_{2n} = 0\}" /> 彼此不独立，第二 Borel–Cantelli 引理不能直接套；
            正确的桥梁是强马氏性。设 <TeX math="\rho = \mathbb{P}(\exists\, n \ge 1: S_n = 0)" />{" "}
            为「至少回来一次」的概率。每次回到原点后游走重新开始（强马氏性 + 平移不变），
            于是「至少回来 k 次」的概率是 <TeX math="\rho^k" />，从而
          </p>
          <TeX block math="\mathbb{E}[V] = \sum_{k \ge 1} \mathbb{P}(V \ge k) = \sum_{k \ge 1} \rho^k = \frac{\rho}{1 - \rho} \quad (\rho < 1 \text{ 时})." />
          <p>
            若 <TeX math="\rho < 1" />，右边有限，与第二步的 <TeX math="\mathbb{E}[V] = \infty" />{" "}
            矛盾。故 <TeX math="\rho = 1" />，进而对每个 k 都有{" "}
            <TeX math="\mathbb{P}(V \ge k) = \rho^k = 1" />，令 <TeX math="k \to \infty" /> 得{" "}
            <TeX math="\mathbb{P}(V = \infty) = 1" />：返回无穷多次。这套论证正是
            Borel–Cantelli 第一引理方向的镜像——发散侧靠更新结构补上独立性的缺口。
          </p>
          <p>
            <b>对比（Pólya 定理）：</b>三维简单随机游走的局部返回概率是{" "}
            <TeX math="\mathbb{P}(S_{2n} = 0) \asymp n^{-3/2}" />（三个坐标方向各出一个{" "}
            <TeX math="n^{-1/2}" />），级数 <TeX math="\sum n^{-3/2}" /> <b>收敛</b>，
            此时 Borel–Cantelli 第一引理（无需独立性）直接给出：以概率 1 只返回有限多次，
            即 <TeX math="\rho < 1" />——三维游走非常返。「醉汉能回家，醉鸟回不了巢」。
          </p>
        </Reveal>

        <p>
          <b>题 2（特征函数证明 CLT 的骨架）.</b> 设 <TeX math="X_1, X_2, \ldots" /> 独立同分布，
          <TeX math="\mathbb{E}X_i = 0" />，<TeX math="\mathrm{Var}(X_i) = \sigma^2 \in (0, \infty)" />。
          证明 <TeX math="S_n/\sqrt{n} \Rightarrow N(0, \sigma^2)" />（依分布收敛）。
        </p>
        <Reveal
          question="题 2 怎么入手？"
          hint="思路：特征函数把「独立求和」变成「乘积」，把「n 个变量」变成「一个函数取 n 次方」；剩下的只是 0 附近的泰勒展开加一个标准极限，最后用 Levy 连续性定理收尾。"
        >
          <p>
            <b>第一步：独立性 → 乘积。</b>设 <TeX math="\varphi(t) = \mathbb{E}\, e^{itX_1}" />。
            由独立同分布，
          </p>
          <TeX block math="\varphi_{S_n/\sqrt{n}}(t) = \mathbb{E}\, e^{\,it S_n/\sqrt{n}} = \prod_{k=1}^{n} \mathbb{E}\, e^{\,it X_k/\sqrt{n}} = \left[ \varphi\!\left( \frac{t}{\sqrt{n}} \right) \right]^n ." />
          <p>
            <b>第二步：0 附近的泰勒展开。</b>由 <TeX math="\mathbb{E}X_1^2 < \infty" />，
            <TeX math="\varphi" /> 二阶连续可导，且{" "}
            <TeX math="\varphi(0) = 1,\; \varphi'(0) = i\,\mathbb{E}X_1 = 0,\; \varphi''(0) = -\mathbb{E}X_1^2 = -\sigma^2" />。
            于是当 <TeX math="s \to 0" />：
          </p>
          <TeX block math="\varphi(s) = 1 - \frac{\sigma^2 s^2}{2} + o(s^2)." />
          <p>
            代入 <TeX math="s = t/\sqrt{n}" />（t 固定，<TeX math="n \to \infty" />）：
          </p>
          <TeX block math="\varphi\!\left( \frac{t}{\sqrt{n}} \right) = 1 - \frac{\sigma^2 t^2}{2n} + o\!\left( \frac{1}{n} \right)." />
          <p>
            <b>第三步：取 n 次方求极限。</b>取对数（n 大时括号内趋于 1，主支对数良定），用{" "}
            <TeX math="\log(1 + u) = u + O(u^2)" />：
          </p>
          <TeX block math="n \log \varphi\!\left( \frac{t}{\sqrt{n}} \right) = n \left( -\frac{\sigma^2 t^2}{2n} + o\!\left( \frac{1}{n} \right) \right) = -\frac{\sigma^2 t^2}{2} + o(1) \;\longrightarrow\; -\frac{\sigma^2 t^2}{2} ," />
          <p>
            故对每个固定的 t，
          </p>
          <TeX block math="\varphi_{S_n/\sqrt{n}}(t) \;\longrightarrow\; e^{-\sigma^2 t^2 / 2}." />
          <p>
            <b>第四步：Lévy 连续性定理收尾。</b>逐点极限 <TeX math="e^{-\sigma^2 t^2/2}" /> 在 0 处连续，
            且恰是 <TeX math="N(0, \sigma^2)" /> 的特征函数。Lévy 连续性定理断言：特征函数逐点收敛到
            一个在 0 处连续的函数，则对应分布依分布收敛到该函数所对应的分布。所以{" "}
            <TeX math="S_n/\sqrt{n} \Rightarrow N(0, \sigma^2)" />；再除以 <TeX math="\sigma" />{" "}
            即得标准形式 <TeX math="S_n/(\sigma\sqrt{n}) \Rightarrow N(0,1)" />。
            注意「普适性」在哪一步发生：第二步的展开只用到均值和方差，原始分布的一切高阶细节
            都进了 <TeX math="o(s^2)" />，在第三步的极限中被抹去。
          </p>
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              <TeX math="X_1, \ldots, X_{900}" /> 独立同分布，均值 2、标准差 3。
              总和 <TeX math="S_{900}" /> 近似服从什么分布？
            </>
          }
          options={[
            {
              text: <>先得知道 X_i 的具体分布，否则说不了</>,
              correct: false,
              explain: "这正是 CLT 的威力所在：只要独立、方差有限，n 大时总和的分布形状与原分布细节无关，只由均值和方差决定。",
            },
            {
              text: <>近似 <TeX math="N(1800, 9)" />（均值 1800，方差还是单个的 9）</>,
              correct: false,
              explain: "方差可加：Var(S_n) = nσ² = 900 × 9 = 8100，不是 9。忘记乘 n 就是忘记了涨落按 √n 增长。",
            },
            {
              text: <>近似 <TeX math="N(1800, 8100)" />，即标准差 90</>,
              correct: true,
              explain: "均值 nμ = 1800，方差 nσ² = 8100，标准差 σ√n = 3 × 30 = 90。CLT 说 (S_n − 1800)/90 近似标准正态。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              把布朗运动在 <TeX math="[0, t]" /> 上 n 等分，增量平方和{" "}
              <TeX math="\sum_{k} (B_{t_k} - B_{t_{k-1}})^2" /> 当 <TeX math="n \to \infty" /> 时趋于？
            </>
          }
          options={[
            {
              text: "0，和普通连续函数一样",
              correct: false,
              explain: "光滑函数才是 0：|Δf| ≤ max|f′|·(t/n)，平方和被 C/n 压死。布朗运动的增量是 √(t/n) 量级，平方后恰是 t/n，加起来不消失。",
            },
            {
              text: <>t（以概率收敛）</>,
              correct: true,
              explain: "每段增量服从 N(0, t/n)，平方的期望是 t/n，n 段加起来期望恰为 t；方差量级 1/n 趋于 0，故平方和依概率收敛到 t。这就是二次变差 [B]_t = t。",
            },
            {
              text: "无穷大，因为处处不可导",
              correct: false,
              explain: "发散到无穷的是一次变差 Σ|ΔB|（量级 √n·√(t/n) = √(tn)）。平方恰好把 √(t/n) 变成 t/n，求和后有限——√ 尺度又一次精确到毫厘。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          往回看，它是「期望与大数定律」的续集：LLN 给出一阶行为（平均去哪），CLT 给出二阶行为
          （涨落的尺度 <TeX math="\sqrt{n}" /> 与形状——正态）。往前看，两条路都从这里铺开：
          统计学的置信区间与假设检验，本质上都是在 CLT 的钟形上量刻度；而 Donsker
          不变原理把「一个数收敛」升级成「一条路径收敛」，交出布朗运动——它非零的二次变差
          宣判了普通微积分的失效，也因此催生了 Itô 积分、随机微分方程，直到金融数学与
          随机分析的整座大厦。无数独立小扰动叠加出钟形，是这一切共同的起点。
        </p>
      </Section>
    </>
  );
}
