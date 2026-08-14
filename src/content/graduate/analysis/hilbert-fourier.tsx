import { useEffect, useRef, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

const PI = Math.PI;

/* ---------------- 傅里叶数据 ---------------- */

type Target = "square" | "sawtooth";

/** 第 k 项正弦系数 b_k（约定 f(x) = Σ b_k sin kx） */
function coeff(t: Target, k: number): number {
  if (t === "square") return k % 2 === 1 ? 4 / (PI * k) : 0;
  return (2 / k) * (k % 2 === 1 ? 1 : -1); // 2(-1)^{k+1}/k
}

/** 部分和 S_N(x) */
function partialSum(t: Target, N: number, x: number): number {
  let s = 0;
  for (let k = 1; k <= N; k++) s += coeff(t, k) * Math.sin(k * x);
  return s;
}

/* ---------------- 沙盒一：傅里叶级数搭积木 ---------------- */

function FourierSandbox() {
  const [target, setTarget] = useState<Target>("square");
  const [N, setN] = useState(3);
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef(0);
  const lastRef = useRef(0);

  const reset = () => {
    setTarget("square");
    setN(3);
    setPlaying(false);
  };

  // ▶ 自动加项：rAF 驱动，每 ~300ms 加一项，卸载时取消
  useEffect(() => {
    if (!playing) return;
    lastRef.current = 0;
    const tick = (now: number) => {
      if (lastRef.current === 0) lastRef.current = now;
      if (now - lastRef.current > 300) {
        lastRef.current = now;
        setN((n) => {
          if (n >= 30) {
            setPlaying(false);
            return n;
          }
          return n + 1;
        });
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing]);

  // 坐标映射
  const W = 480;
  const H = 260;
  const cx = W / 2;
  const cy = H / 2;
  const yMax = target === "square" ? 1.8 : 4.2;
  const sx = (x: number) => cx + (x / PI) * (W / 2 - 16);
  const sy = (y: number) => cy - (y / yMax) * (H / 2 - 10);

  // 部分和折线
  const M = 480;
  const pts: string[] = [];
  let peakX = 0;
  let peakY = -Infinity;
  for (let i = 0; i <= M; i++) {
    const x = -PI + (2 * PI * i) / M;
    const y = partialSum(target, N, x);
    pts.push(`${sx(x).toFixed(1)},${sy(y).toFixed(1)}`);
    if (y > peakY) {
      peakY = y;
      peakX = x;
    }
  }
  // Gibbs 过冲：部分和最大值超过目标最大值的量（跳跃高度都是 2 倍目标最大值）
  const targetMax = target === "square" ? 1 : PI;
  const overshoot = peakY - targetMax;
  const showGibbs = N >= 6 && overshoot > 0.04;

  const btn = (t: Target, label: string) => (
    <button
      key={t}
      onClick={() => setTarget(t)}
      className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
        target === t
          ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-medium"
          : "border-zinc-300 dark:border-zinc-700 text-zinc-500 hover:border-indigo-400"
      }`}
    >
      {label}
    </button>
  );

  const maxB = Math.abs(coeff(target, 1));

  return (
    <VizPanel
      title="用正弦波搭出目标函数：每加一项，就多一个「坐标方向」"
      onReset={reset}
      controls={
        <>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-zinc-600 dark:text-zinc-400 w-24 shrink-0">目标函数</span>
            {btn("square", "方波")}
            {btn("sawtooth", "锯齿波")}
            <button
              onClick={() => {
                if (!playing && N >= 30) setN(1);
                setPlaying((p) => !p);
              }}
              className="ml-auto text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/25 transition-colors font-medium"
            >
              {playing ? "暂停" : "▶ 自动加项"}
            </button>
          </div>
          <Slider label="项数 N" value={N} min={1} max={30} step={1} onChange={setN} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full select-none">
        {/* 坐标轴 */}
        <line x1={0} y1={cy} x2={W} y2={cy} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
        <line x1={cx} y1={0} x2={cx} y2={H} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
        <text x={sx(PI) - 18} y={cy + 16} fontSize="11" className="fill-zinc-500">π</text>
        <text x={sx(-PI) + 6} y={cy + 16} fontSize="11" className="fill-zinc-500">-π</text>
        {/* 目标函数（灰色底稿） */}
        {target === "square" ? (
          <g className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={2} fill="none">
            <line x1={sx(-PI)} y1={sy(-1)} x2={sx(0)} y2={sy(-1)} />
            <line x1={sx(0)} y1={sy(1)} x2={sx(PI)} y2={sy(1)} />
            <line x1={sx(0)} y1={sy(-1)} x2={sx(0)} y2={sy(1)} strokeDasharray="3 4" strokeWidth={1} />
          </g>
        ) : (
          <line x1={sx(-PI)} y1={sy(-PI)} x2={sx(PI)} y2={sy(PI)} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={2} />
        )}
        {/* 部分和 */}
        <polyline points={pts.join(" ")} fill="none" stroke="#818cf8" strokeWidth={2.5} strokeLinejoin="round" />
        {/* Gibbs 过冲标注 */}
        {showGibbs && (
          <g>
            <line x1={sx(-PI)} y1={sy(targetMax)} x2={sx(PI)} y2={sy(targetMax)} stroke="#facc15" strokeWidth={1} strokeDasharray="2 5" opacity={0.7} />
            <circle cx={sx(peakX)} cy={sy(peakY)} r={4} fill="none" stroke="#facc15" strokeWidth={2} />
            <text x={Math.min(sx(peakX) + 10, W - 150)} y={sy(peakY) - 8} fontSize="11" fill="#eab308" fontWeight="bold">
              Gibbs 过冲 ≈ 跳跃高度的 {((overshoot / (2 * targetMax)) * 100).toFixed(1)}%
            </text>
          </g>
        )}
        <text x={10} y={18} fontSize="12" fill="#818cf8" fontWeight="bold">
          S_{N}(x) = Σ b_k sin kx（前 {N} 项）
        </text>
      </svg>
      {/* 系数条形图：这就是 f 在各「坐标轴」上的坐标 */}
      <div className="px-4 pb-1">
        <p className="text-xs text-zinc-500 mb-1">
          系数 <span className="font-mono">b_1 … b_30</span>（f 的「坐标」；亮色 = 已加入部分和）
        </p>
        <svg viewBox="0 0 480 84" className="w-full select-none">
          <line x1={0} y1={42} x2={480} y2={42} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
          {Array.from({ length: 30 }, (_, i) => {
            const k = i + 1;
            const b = coeff(target, k);
            const h = (b / maxB) * 36;
            return (
              <g key={k}>
                <rect
                  x={8 + i * 15.6}
                  y={h >= 0 ? 42 - h : 42}
                  width={10}
                  height={Math.max(Math.abs(h), 0.5)}
                  rx={1.5}
                  fill={k <= N ? "#818cf8" : "#71717a"}
                  opacity={k <= N ? 0.95 : 0.35}
                />
                {(k === 1 || k % 5 === 0) && (
                  <text x={13 + i * 15.6} y={80} fontSize="9" textAnchor="middle" className="fill-zinc-500">
                    {k}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </VizPanel>
  );
}

/* ---------------- 沙盒二：内积与正交 ---------------- */

const FUNCS: { key: string; f: (x: number) => number }[] = [
  { key: "sin x", f: (x) => Math.sin(x) },
  { key: "sin 2x", f: (x) => Math.sin(2 * x) },
  { key: "cos x", f: (x) => Math.cos(x) },
  { key: "1", f: () => 1 },
];

function InnerProductSandbox() {
  const [fi, setFi] = useState(0);
  const [gi, setGi] = useState(2);
  const reset = () => {
    setFi(0);
    setGi(2);
  };

  const f = FUNCS[fi].f;
  const g = FUNCS[gi].f;

  // 数值积分 ⟨f,g⟩ = ∫₋π^π f·g dx（梯形法，800 段）
  const n = 800;
  let integral = 0;
  for (let i = 0; i < n; i++) {
    const x0 = -PI + (2 * PI * i) / n;
    const x1 = -PI + (2 * PI * (i + 1)) / n;
    integral += ((f(x0) * g(x0) + f(x1) * g(x1)) / 2) * (x1 - x0);
  }
  const isOrtho = Math.abs(integral) < 1e-3;

  const W = 480;
  const H = 240;
  const cy = H / 2;
  const sx = (x: number) => W / 2 + (x / PI) * (W / 2 - 16);
  const sy = (y: number) => cy - y * 52;

  // 曲线采样
  const M = 360;
  const fPts: string[] = [];
  const gPts: string[] = [];
  const posArea: string[] = [`${sx(-PI).toFixed(1)},${cy}`];
  const negArea: string[] = [`${sx(-PI).toFixed(1)},${cy}`];
  for (let i = 0; i <= M; i++) {
    const x = -PI + (2 * PI * i) / M;
    const p = f(x) * g(x);
    fPts.push(`${sx(x).toFixed(1)},${sy(f(x)).toFixed(1)}`);
    gPts.push(`${sx(x).toFixed(1)},${sy(g(x)).toFixed(1)}`);
    posArea.push(`${sx(x).toFixed(1)},${sy(Math.max(0, p)).toFixed(1)}`);
    negArea.push(`${sx(x).toFixed(1)},${sy(Math.min(0, p)).toFixed(1)}`);
  }
  posArea.push(`${sx(PI).toFixed(1)},${cy}`);
  negArea.push(`${sx(PI).toFixed(1)},${cy}`);

  const picker = (which: "f" | "g", cur: number, set: (i: number) => void, color: string) => (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-sm w-24 shrink-0" style={{ color }}>
        {which} =
      </span>
      {FUNCS.map((fn, i) => (
        <button
          key={fn.key}
          onClick={() => set(i)}
          className={`text-xs px-3 py-1.5 rounded-lg border font-mono transition-colors ${
            cur === i
              ? "border-current font-bold"
              : "border-zinc-300 dark:border-zinc-700 text-zinc-500 hover:border-zinc-400"
          }`}
          style={cur === i ? { color, backgroundColor: `${color}22` } : undefined}
        >
          {fn.key}
        </button>
      ))}
    </div>
  );

  return (
    <VizPanel
      title="选两个函数，看被积函数 f·g 的正负面积对不对消"
      onReset={reset}
      controls={
        <>
          {picker("f", fi, setFi, "#818cf8")}
          {picker("g", gi, setGi, "#f472b6")}
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full select-none">
        {/* 正负面积（先画，垫底） */}
        <polygon points={posArea.join(" ")} fill="#34d399" opacity={0.35} />
        <polygon points={negArea.join(" ")} fill="#fb7185" opacity={0.35} />
        {/* 坐标轴 */}
        <line x1={0} y1={cy} x2={W} y2={cy} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1} />
        <line x1={W / 2} y1={0} x2={W / 2} y2={H} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
        <text x={sx(PI) - 18} y={cy + 14} fontSize="11" className="fill-zinc-500">π</text>
        <text x={sx(-PI) + 6} y={cy + 14} fontSize="11" className="fill-zinc-500">-π</text>
        {/* f、g 细线 */}
        <polyline points={fPts.join(" ")} fill="none" stroke="#818cf8" strokeWidth={1.5} opacity={0.7} />
        <polyline points={gPts.join(" ")} fill="none" stroke="#f472b6" strokeWidth={1.5} opacity={0.7} />
        {/* 图例 */}
        <text x={10} y={18} fontSize="11" fill="#818cf8">f</text>
        <text x={24} y={18} fontSize="11" fill="#f472b6">g</text>
        <text x={40} y={18} fontSize="11" className="fill-zinc-500">细线；填色 = f·g 的正 / 负面积</text>
      </svg>
      <div className="px-4 pb-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
        <span className="font-mono text-zinc-600 dark:text-zinc-400">
          ⟨f, g⟩ = ∫ f·g dx = {isOrtho ? "0.00" : integral.toFixed(2)}
        </span>
        {isOrtho ? (
          <span className="font-bold text-emerald-500">正负面积恰好对消 → 正交 ✓</span>
        ) : (
          <span className="font-bold text-amber-500">面积没有对消 → 不正交（f = g 时得到的是 ‖f‖²）</span>
        )}
      </div>
    </VizPanel>
  );
}

/* ---------------- 页面正文 ---------------- */

export default function HilbertFourier() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          在 <TeX math="\mathbb{R}^n" /> 里你已经有了一套完整的几何工具：点积量角度、投影求分量、勾股定理算长度。
          但热传导方程、量子力学、信号处理里的主角不是 n 个数，而是<b>函数</b>。
          能不能把「函数」也当成「向量」，把整套几何原封不动搬过去？
        </p>
        <p>
          能。这就是希尔伯特空间 <TeX math="L^2" /> 的核心思想：函数可以相加、可以数乘（所以是向量），
          再配一个内积 <TeX math="\langle f,g\rangle = \int_{-\pi}^{\pi} f(x)g(x)\,dx" />
          ——把点积的「对应分量相乘再相加」换成「逐点相乘再积分」。
          有了内积就有长度、角度、垂直、投影。傅里叶级数不再是一个神秘的技巧，
          而是一句大白话：<b>把函数向一组互相垂直的坐标轴投影，读出它的坐标</b>。
        </p>
      </Section>

      <Section title="核心沙盒：傅里叶级数搭积木">
        <p>
          下面把方波（或锯齿波）分解到「坐标轴」<TeX math="\sin x, \sin 2x, \sin 3x, \dots" /> 上。
          部分和 <TeX math="S_N(x) = \sum_{k=1}^{N} b_k \sin kx" /> 就是「只用前 N 根坐标轴重建 f」，
          下方条形图是每根轴上的坐标 <TeX math="b_k" />。
        </p>
        <FourierSandbox />
        <p className="text-sm text-zinc-500">
          试试：N=1 时只是一个正弦；拖到 30，曲线几乎贴上目标。按 ▶ 看逐项累加的过程。
          再注意方波的系数条形图：偶数项全是 0（方波是奇对称的「奇函数中的奇函数」），
          奇数项按 1/k 衰减。切到锯齿波，系数变成 2/k 且正负交替。
        </p>
        <p>
          <b>注意跳跃点附近那个顶不掉的小尖角</b>——这是 Gibbs 现象：不管 N 多大，
          部分和在跳跃点旁总要过冲约跳跃高度的 9%。N 增大时过冲不变矮，只是被挤得越来越窄、
          越来越贴近跳跃点。所以「面积意义上的误差」趋于 0（<TeX math="L^2" /> 收敛），
          但「最大偏差」不趋于 0（不一致收敛）——这两种收敛的区别，在这张图上是肉眼可见的。
        </p>
      </Section>

      <Section title="关键直觉：一张对照表">
        <p>
          整个故事就是把 <TeX math="\mathbb{R}^n" /> 的几何逐条翻译到函数空间。对照着看：
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-zinc-300 dark:border-zinc-700 text-zinc-500">
                <th className="text-left py-2 pr-4 font-medium">有限维 ℝⁿ</th>
                <th className="text-left py-2 font-medium">函数空间 L²[-π, π]</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              <tr>
                <td className="py-2 pr-4">点积 <TeX math="\sum_i a_i b_i" /></td>
                <td className="py-2">内积 <TeX math="\langle f,g\rangle = \int_{-\pi}^{\pi} fg\,dx" /></td>
              </tr>
              <tr>
                <td className="py-2 pr-4">标准正交基 <TeX math="e_1, \dots, e_n" /></td>
                <td className="py-2"><TeX math="\tfrac{1}{\sqrt{2\pi}},\ \tfrac{\sin kx}{\sqrt{\pi}},\ \tfrac{\cos kx}{\sqrt{\pi}}" /></td>
              </tr>
              <tr>
                <td className="py-2 pr-4">坐标 <TeX math="c_k = \langle v, e_k\rangle" /></td>
                <td className="py-2">傅里叶系数 <TeX math="c_k = \langle f, e_k\rangle" /></td>
              </tr>
              <tr>
                <td className="py-2 pr-4">勾股定理 <TeX math="\|v\|^2 = \sum_k c_k^2" /></td>
                <td className="py-2">Parseval 等式 <TeX math="\|f\|^2 = \sum_k c_k^2" /></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          「对应分量相乘再相加」变成「逐点相乘再积分」——积分就是连续版的求和，其余全部照搬。
          唯一的新鲜事是坐标轴有<b>无穷多根</b>，而这正是麻烦和精彩同时出现的地方（见下面的误解二）。
        </p>
      </Section>

      <Section title="动手操作：内积与正交，看得见的面积对消">
        <p>
          「<TeX math="\sin x" /> 与 <TeX math="\cos x" /> 互相垂直」不该是一句口号。
          垂直的意思是 <TeX math="\langle f,g\rangle = 0" />，也就是被积函数 <TeX math="f\cdot g" />{" "}
          在 <TeX math="[-\pi,\pi]" /> 上的<b>正面积与负面积恰好对消</b>。选两个函数亲眼验证：
        </p>
        <InnerProductSandbox />
        <p className="text-sm text-zinc-500">
          试试：sin x 与 cos x——乘积是奇函数，左右两半面积镜像对消；sin x 与 sin 2x——每个鼓包都自带反向搭档；
          sin x 与常数 1——正半波和负半波对消。而 f = g 时面积全为正（平方嘛），积出来是 ‖f‖² = π。
          正是这种「两两垂直」让傅里叶系数可以一根轴一根轴独立地读出来，互不干扰。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="为什么 sin kx 和 sin mx（k ≠ m）一定正交？能不用硬算积分就看出个大概吗？"
          hint="积化和差：sin kx · sin mx = ½[cos(k−m)x − cos(k+m)x]。整周期上积分一个余弦，得多少？"
        >
          积化和差后，被积函数变成两个余弦之差，频率分别是 <TeX math="k-m" /> 和 <TeX math="k+m" />，都是非零整数。
          而任何非零整数频率的余弦在 <TeX math="[-\pi,\pi]" /> 上恰好走过整数个周期，
          正负面积严格对消，积分为 0。所以{" "}
          <TeX math="\langle \sin kx, \sin mx\rangle = 0" />。同一招也能算出{" "}
          <TeX math="k=m" /> 时 <TeX math="\langle \sin kx, \sin kx\rangle = \pi" />
          ——这就是归一化因子 <TeX math="1/\sqrt{\pi}" /> 的来历。
        </Reveal>
        <Reveal
          question="用多项式做最小二乘拟合时，升高次数往往要把所有系数推倒重算。傅里叶部分和从 N 项加到 N+1 项，前 N 个系数为什么一个都不用改？"
          hint="想想沙盒里的条形图：拖动 N 时，已有的条有没有变化？关键在「坐标轴互相垂直」。"
        >
          因为基是<b>正交</b>的。第 k 个坐标 <TeX math="c_k = \langle f, e_k\rangle" /> 只由 f 和第 k 根轴决定，
          与其他轴无关——轴与轴垂直，互不「串味」。新增一根轴，只是多读一个新坐标，旧坐标纹丝不动。
          一般的（斜交的）基没有这种性质：每根「轴」都在别的轴上有影子，
          增减一根就得整体重新解方程。正交基的这种「即插即用」，正是傅里叶分析在计算上无可替代的原因。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「傅里叶级数处处逐点收敛到原函数」">
          <TeX math="L^2" /> 理论保证的是<b>均方误差</b>{" "}
          <TeX math="\|f - S_N\|^2 \to 0" />，这与「每一点都收敛到 f(x)」是两回事。
          反例就在核心沙盒里：方波在 x = 0 处跳跃，其傅里叶级数在该点收敛到左右极限的<b>平均值</b>{" "}
          <TeX math="\tfrac{-1+1}{2} = 0" />，而不是 f(0)；跳跃点旁的 Gibbs 过冲约 9%，N 再大也不消失，
          只是变窄——所以 <TeX math="\sup_x |f - S_N|" /> 根本不趋于 0。
          均方收敛允许误差集中在越来越窄的地方「蒙混过关」，逐点收敛不允许。对一般的{" "}
          <TeX math="L^2" /> 函数，逐点收敛问题深得多（Carleson 定理：几乎处处收敛，1966 年才证出来）。
        </Misconception>
        <Misconception wrong="「无穷维空间和有限维没本质区别，就是 n 换成 ∞」">
          有一个致命区别：<b>单位球不再是紧的</b>。取标准正交序列{" "}
          <TeX math="e_n = \sin(nx)/\sqrt{\pi}" />，每个都在单位球面上，但勾股定理给出{" "}
          <TeX math="\|e_n - e_m\|^2 = \|e_n\|^2 + \|e_m\|^2 = 2" />（n ≠ m，正交）——
          任何两项距离都是 <TeX math="\sqrt{2}" />，所以它<b>不可能有收敛子列</b>。
          在 <TeX math="\mathbb{R}^n" /> 里「有界序列必有收敛子列」是家常便饭，在这里失效了。
          直观地说：无穷多根互相垂直的轴，给了序列无穷多个「互相远离的藏身处」。
          这就是泛函分析要发明弱收敛、紧算子这些新工具的根本原因。
        </Misconception>
      </Section>

      <Section title="研究生难题精讲">
        <p>
          两道题，都只用这一页建立的工具：内积、正交、投影、勾股定理。建议先自己动笔，再逐层展开。
        </p>

        <p className="font-medium">
          题 1（Parseval → 巴塞尔问题）：设 <TeX math="f(x) = x" />，
          <TeX math="x \in [-\pi, \pi]" />（锯齿波）。求它对正交系{" "}
          <TeX math="\{\sin kx\}" /> 的傅里叶系数，并用 Parseval 等式证明
        </p>
        <TeX block math="\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}." />
        <Reveal
          question="题 1 · 先想思路：三步分别是什么？"
          hint="沙盒里的类比表最后一行就是路线图。"
        >
          <p>
            (1) 用内积「读坐标」：分部积分算出 <TeX math="\langle x, \sin kx\rangle" />。
            (2) 写下勾股定理的无穷维版本（Parseval）：<TeX math="\|f\|^2 = \sum_k c_k^2" />，
            其中 <TeX math="c_k" /> 是对<b>标准正交</b>基 <TeX math="e_k = \sin(kx)/\sqrt{\pi}" /> 的坐标——
            归一化因子是整题唯一容易出错的地方。
            (3) 左边 <TeX math="\|x\|^2" /> 是一个初等积分，右边出现 <TeX math="\sum 1/k^2" />，解出来即可。
          </p>
        </Reveal>
        <Reveal
          question="题 1 · 完整解答"
          hint="全程固定约定 ⟨f,g⟩ = ∫₋π^π fg dx，不要中途换归一化。"
        >
          <p>
            <b>第一步：算坐标。</b>被积函数 <TeX math="x\sin kx" /> 是偶函数，故
          </p>
          <TeX block math="\langle x, \sin kx\rangle = \int_{-\pi}^{\pi} x\sin kx\,dx = 2\int_{0}^{\pi} x\sin kx\,dx." />
          <p>分部积分（<TeX math="u = x,\ dv = \sin kx\,dx" />）：</p>
          <TeX block math="2\int_0^{\pi} x \sin kx\,dx = 2\Big[-\frac{x\cos kx}{k}\Big]_0^{\pi} + \frac{2}{k}\int_0^{\pi}\cos kx\,dx = -\frac{2\pi(-1)^k}{k} + 0 = \frac{2\pi(-1)^{k+1}}{k}." />
          <p>
            换算成经典系数：<TeX math="b_k = \frac{1}{\pi}\langle x, \sin kx\rangle = \frac{2(-1)^{k+1}}{k}" />
            （f 是奇函数，所有余弦系数与常数项为 0）——这正是沙盒条形图里正负交替、按 2/k 衰减的那些条。
          </p>
          <p>
            <b>第二步：Parseval。</b>对标准正交基 <TeX math="e_k = \sin(kx)/\sqrt{\pi}" />，坐标为
          </p>
          <TeX block math="c_k = \langle f, e_k\rangle = \frac{1}{\sqrt{\pi}}\cdot\frac{2\pi(-1)^{k+1}}{k} = \frac{2\sqrt{\pi}\,(-1)^{k+1}}{k}, \qquad c_k^2 = \frac{4\pi}{k^2}." />
          <p>Parseval 等式（勾股定理的无穷维版本，对完备正交系成立）：</p>
          <TeX block math="\|f\|^2 = \sum_{k=1}^{\infty} c_k^2." />
          <p>
            <b>第三步：两边算清。</b>左边{" "}
            <TeX math="\|f\|^2 = \int_{-\pi}^{\pi} x^2\,dx = \frac{2\pi^3}{3}" />，右边{" "}
            <TeX math="\sum_k \frac{4\pi}{k^2}" />。于是
          </p>
          <TeX block math="\frac{2\pi^3}{3} = 4\pi \sum_{k=1}^{\infty}\frac{1}{k^2} \quad\Longrightarrow\quad \sum_{k=1}^{\infty}\frac{1}{k^2} = \frac{\pi^2}{6}. \qquad \blacksquare" />
          <p>
            欧拉当年苦算多年的巴塞尔问题，在「函数的勾股定理」面前只是三行账：
            斜边的平方（<TeX math="\int x^2" />）等于各直角边平方和（<TeX math="\sum c_k^2" />）。
          </p>
        </Reveal>

        <p className="font-medium mt-6">
          题 2（最佳逼近定理）：设 <TeX math="e_1, \dots, e_N" /> 是内积空间中的标准正交组，
          <TeX math="c_k = \langle f, e_k\rangle" />。证明在子空间{" "}
          <TeX math="V = \operatorname{span}\{e_1,\dots,e_N\}" /> 中，距离 f 最近的元素恰是傅里叶部分和
        </p>
        <TeX block math="S_N = \sum_{k=1}^{N} c_k e_k, \qquad \text{即}\qquad \Big\|f - \sum_{k=1}^{N} a_k e_k\Big\| \ \ge\ \|f - S_N\| \quad \text{对一切 } a_1,\dots,a_N," />
        <p>且等号当且仅当 <TeX math="a_k = c_k" /> 时成立。</p>
        <Reveal
          question="题 2 · 先想思路：为什么关键是「误差垂直于子空间」？"
          hint="回到平面几何：点到直线的最短路径为什么是垂线段？"
        >
          <p>
            平面里，从点 f 向直线 V 引垂线，垂足是最近点——因为对任何别的落点 g，
            「f 到 g」是直角三角形的斜边，必然比直角边「f 到垂足」长。整个证明就是把这幅图搬进内积空间：
            (1) 验证误差 <TeX math="r = f - S_N" /> 与 V 中每根轴正交（一算内积就出来）；
            (2) 对任意 <TeX math="g \in V" /> 做正交分解 <TeX math="f - g = r + (S_N - g)" />，
            两块互相垂直，勾股定理展开，斜边平方 = 两条直角边平方之和 ≥ 其中一条。
          </p>
        </Reveal>
        <Reveal
          question="题 2 · 完整解答"
          hint="全程只用内积的双线性和 ⟨e_j, e_k⟩ = δ_jk。"
        >
          <p>
            <b>第一步：误差正交于子空间。</b>令 <TeX math="r = f - S_N" />。对每个{" "}
            <TeX math="j \le N" />，用标准正交性 <TeX math="\langle e_k, e_j\rangle = \delta_{kj}" />：
          </p>
          <TeX block math="\langle r, e_j\rangle = \langle f, e_j\rangle - \sum_{k=1}^{N} c_k \langle e_k, e_j\rangle = c_j - c_j = 0." />
          <p>
            r 垂直于每一根轴，故垂直于它们张成的整个 V：对任意{" "}
            <TeX math="v = \sum a_k e_k \in V" /> 有 <TeX math="\langle r, v\rangle = \sum a_k \langle r, e_k\rangle = 0" />。
          </p>
          <p>
            <b>第二步：正交分解 + 勾股。</b>任取 <TeX math="g = \sum_{k} a_k e_k \in V" />，拆成
          </p>
          <TeX block math="f - g = \underbrace{(f - S_N)}_{r\ \perp\ V} + \underbrace{(S_N - g)}_{\in\ V}." />
          <p>两块正交，交叉项 <TeX math="2\langle r, S_N - g\rangle = 0" />，于是勾股展开：</p>
          <TeX block math="\|f - g\|^2 = \|r\|^2 + \|S_N - g\|^2 \ \ge\ \|r\|^2 = \|f - S_N\|^2," />
          <p>
            等号当且仅当 <TeX math="\|S_N - g\| = 0" />，而{" "}
            <TeX math="\|S_N - g\|^2 = \sum_k (c_k - a_k)^2" />（对正交基再用一次勾股），
            为零当且仅当每个 <TeX math="a_k = c_k" />。<TeX math="\blacksquare" />
          </p>
          <p>
            <b>顺手的收获。</b>把 <TeX math="g = 0" /> 代入第一行分解得{" "}
            <TeX math="\|f\|^2 = \|r\|^2 + \sum_k c_k^2 \ge \sum_k c_k^2" />
            ——这是 Bessel 不等式；当正交系完备时 <TeX math="\|r\| \to 0" />，不等式收紧成 Parseval 等式，
            也就是题 1 用到的那把钥匙。核心沙盒里「拖大 N、曲线越贴越紧」的画面，
            严格说的就是：部分和是投影，投影是最佳逼近，而完备性保证最佳逼近的误差趋于零。
          </p>
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              在内积 <TeX math="\langle f,g\rangle = \int_{-\pi}^{\pi} fg\,dx" /> 下，
              <TeX math="\sin kx" />（k 为正整数）的范数 <TeX math="\|\sin kx\|" /> 是多少？
            </>
          }
          options={[
            {
              text: "1",
              correct: false,
              explain: "sin kx 本身不是单位向量。∫₋π^π sin²kx dx = π ≠ 1，要除以 √π 才归一。忘记这个因子，Parseval 会差出常数倍——题 1 里巴塞尔问题就会算错。",
            },
            {
              text: <TeX math="\sqrt{\pi}" />,
              correct: true,
              explain: "sin²kx 的平均值是 1/2，区间长 2π，所以 ∫₋π^π sin²kx dx = π，范数为 √π。这就是标准正交基取 sin(kx)/√π 的原因。",
            },
            {
              text: <TeX math="\pi" />,
              correct: false,
              explain: "π 是范数的平方 ⟨sin kx, sin kx⟩ = π。范数还要开根号：‖sin kx‖ = √π。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              方波 f（在 <TeX math="(-\pi,0)" /> 取 -1、<TeX math="(0,\pi)" /> 取 +1）的傅里叶级数在跳跃点{" "}
              <TeX math="x = 0" /> 处收敛到多少？
            </>
          }
          options={[
            {
              text: "1，因为级数会追上右边的函数值",
              correct: false,
              explain: "级数对左右两侧一视同仁——每一项 sin kx 在 0 处都是 0，没有理由偏向右极限。",
            },
            {
              text: "0，左右极限的平均值",
              correct: true,
              explain: "两个理由互相印证：其一，每项 b_k sin(k·0) = 0，部分和在 x=0 恒为 0；其二，Dirichlet 定理说，在跳跃点级数收敛到 (f(0⁻)+f(0⁺))/2 = (−1+1)/2 = 0。注意这不与 L² 收敛矛盾——单点的取值在 L² 里根本「测不到」。",
            },
            {
              text: "不收敛，因为 Gibbs 过冲不消失",
              correct: false,
              explain: "Gibbs 过冲发生在跳跃点旁边（位置随 N 移向跳跃点），破坏的是一致收敛；在 x = 0 这一点上级数每项都取 0，收敛得不能再好。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          「函数是向量、积分是内积」这一步跨出去，整片新大陆就打开了：
          量子力学的态空间就是希尔伯特空间，可观测量的谱分解是「无穷维的对角化」；
          偏微分方程的分离变量法，本质是把解向特征函数正交系投影；
          信号处理的 FFT、图像压缩的 DCT，都是在换一组更合适的正交坐标轴。
          下一步的自然追问是：哪些线性算子在这套几何里表现得像「无穷维矩阵」？
          ——那就是谱理论与紧算子的故事了。
        </p>
      </Section>
    </>
  );
}
