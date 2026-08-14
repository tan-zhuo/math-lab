import { useEffect, useMemo, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/* ────────── 通用小工具：可复现的伪随机数 ────────── */

function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box–Muller：标准正态 */
function makeGauss(rng: () => number): () => number {
  let spare: number | null = null;
  return () => {
    if (spare !== null) {
      const v = spare;
      spare = null;
      return v;
    }
    const u = Math.max(1e-12, rng());
    const r = Math.sqrt(-2 * Math.log(u));
    const th = 2 * Math.PI * rng();
    spare = r * Math.sin(th);
    return r * Math.cos(th);
  };
}

const MAX_D = 500;

/**
 * 单位球体积 / 外接立方体体积 的以 10 为底的对数。
 * 递推：V_n = (2π/n)·V_{n-2}，除以 2^n 后得 r_n = r_{n-2}·π/(2n)，r_1 = 1，r_2 = π/4。
 */
const LOG_RATIO: number[] = (() => {
  const a = new Array<number>(MAX_D + 1).fill(0);
  a[1] = 0;
  a[2] = Math.log10(Math.PI / 4);
  for (let n = 3; n <= MAX_D; n++) a[n] = (a[n - 2] as number) + Math.log10(Math.PI / (2 * n));
  return a;
})();

/** 把 log10 值写成人话：大的用百分比，小的用科学计数 */
function fmtLog(l: number): string {
  if (l > -4) {
    const pct = Math.pow(10, l) * 100;
    return pct >= 1 ? `${pct.toFixed(1)}%` : `${pct.toPrecision(2)}%`;
  }
  const e = Math.floor(l);
  const m = Math.pow(10, l - e);
  return `${m.toFixed(1)} × 10^${e}`;
}

/* ────────── 沙盒一：维数灾难三件套 ────────── */

const BINS = 44;
const HIST_MAX = 2.0;

interface CubeStats {
  hist: number[];
  meanDist: number;
  minDist: number;
  maxDist: number;
  nnRatio: number;
  overflow: number;
}

/** 在 d 维单位立方体里撒 N 个点，统计两两距离 */
function simulateCube(d: number): CubeStats {
  const N = 90;
  const rng = makeRng(20260814 + d * 7919);
  const pts = new Float64Array(N * d);
  for (let i = 0; i < N * d; i++) pts[i] = rng();

  const nearest = new Float64Array(N).fill(Infinity);
  const farthest = new Float64Array(N);
  const dists = new Float64Array((N * (N - 1)) / 2);
  let k = 0;
  let sum = 0;
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      let s = 0;
      for (let t = 0; t < d; t++) {
        const df = pts[i * d + t] - pts[j * d + t];
        s += df * df;
      }
      const dist = Math.sqrt(s);
      dists[k++] = dist;
      sum += dist;
      if (dist < nearest[i]) nearest[i] = dist;
      if (dist < nearest[j]) nearest[j] = dist;
      if (dist > farthest[i]) farthest[i] = dist;
      if (dist > farthest[j]) farthest[j] = dist;
    }
  }
  const meanDist = sum / k;

  const hist = new Array<number>(BINS).fill(0);
  let overflow = 0;
  let minDist = Infinity;
  let maxDist = 0;
  for (let i = 0; i < k; i++) {
    const v = dists[i];
    if (v < minDist) minDist = v;
    if (v > maxDist) maxDist = v;
    const b = Math.floor((v / meanDist / HIST_MAX) * BINS);
    if (b >= 0 && b < BINS) hist[b] = (hist[b] as number) + 1;
    else overflow++;
  }

  let ratioSum = 0;
  for (let i = 0; i < N; i++) ratioSum += nearest[i] / farthest[i];

  return { hist, meanDist, minDist, maxDist, nnRatio: ratioSum / N, overflow };
}

function CurseSandbox() {
  const [d, setD] = useState(2);
  const [inner, setInner] = useState(0.9);
  const reset = () => {
    setD(2);
    setInner(0.9);
  };

  const stats = useMemo(() => simulateCube(d), [d]);

  /* (a) 体积占比曲线：x 轴 1..dMax，y 轴取对数并随 dMax 自适应 */
  const dMax = Math.max(12, d);
  const yBottom = LOG_RATIO[dMax] as number;
  const W = 420;
  const H = 118;
  const px = (n: number) => 44 + ((n - 1) / (dMax - 1)) * (W - 60);
  const py = (l: number) => 12 + (l / yBottom) * (H - 34);
  const curve = useMemo(() => {
    const step = Math.max(1, Math.round(dMax / 160));
    const pieces: string[] = [];
    for (let n = 1; n <= dMax; n += step) pieces.push(`${px(n).toFixed(1)},${py(LOG_RATIO[n] as number).toFixed(1)}`);
    if ((dMax - 1) % step !== 0) pieces.push(`${px(dMax).toFixed(1)},${py(yBottom).toFixed(1)}`);
    return pieces.join(" ");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dMax]);

  /* (c) 壳 */
  const innerFrac = Math.pow(inner, d);
  const histMaxCount = Math.max(1, ...stats.hist);

  return (
    <VizPanel
      title="维数灾难三件套：同一个 d，三种怪象"
      onReset={reset}
      controls={
        <>
          <Slider label="维数 d" value={d} min={1} max={MAX_D} step={1} onChange={setD} format={(v) => `${v} 维`} />
          <Slider label="内球半径" value={inner} min={0.5} max={0.99} step={0.01} onChange={setInner} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      {/* (a) 球 vs 立方体 */}
      <div className="px-4 pt-3">
        <p className="text-xs font-medium text-zinc-500 mb-1">
          一、单位球在它的外接立方体里，只剩一粒灰尘
        </p>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full select-none">
          <line x1={44} y1={12} x2={W - 12} y2={12} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={1} />
          <line x1={44} y1={H - 22} x2={W - 12} y2={H - 22} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
          <line x1={44} y1={8} x2={44} y2={H - 18} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
          <text x={40} y={16} textAnchor="end" fontSize="9" className="fill-zinc-500">100%</text>
          <text x={40} y={H - 19} textAnchor="end" fontSize="9" className="fill-zinc-500">{fmtLog(yBottom)}</text>
          <polyline points={curve} fill="none" stroke="#f472b6" strokeWidth={2.5} strokeLinejoin="round" />
          <line x1={px(d)} y1={12} x2={px(d)} y2={py(LOG_RATIO[d] as number)} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} strokeDasharray="3 3" />
          <circle cx={px(d)} cy={py(LOG_RATIO[d] as number)} r={4.5} fill="#facc15" />
          <text x={W / 2} y={H - 6} textAnchor="middle" fontSize="9" className="fill-zinc-500">维数 d（纵轴是对数刻度）</text>
        </svg>
        <p className="text-sm font-mono" style={{ color: "#f472b6" }}>
          d = {d}：球只占立方体的 {fmtLog(LOG_RATIO[d] as number)}
        </p>
        <p className="text-xs text-zinc-500 mt-1 mb-3">
          这意味着什么：在一个高维盒子里随便撒点，几乎<b>没有一个点会落进中间那个球</b>。
          d = 10 时命中率已不到 0.25%，d = 100 时是 10 的负 70 次方。所谓「典型的点」全躲在角落里。
        </p>
      </div>

      <div className="border-t border-zinc-200 dark:border-zinc-800" />

      {/* (b) 距离分布 */}
      <div className="px-4 pt-3">
        <p className="text-xs font-medium text-zinc-500 mb-1">
          二、随机两点的距离：分布越缩越窄，所有点几乎等距
        </p>
        <svg viewBox="0 0 420 118" className="w-full select-none">
          {stats.hist.map((c, i) => {
            const h = (c / histMaxCount) * 78;
            return (
              <rect
                key={i}
                x={14 + i * ((420 - 28) / BINS)}
                y={92 - h}
                width={(420 - 28) / BINS - 1.2}
                height={Math.max(0.6, h)}
                fill="#38bdf8"
                opacity={0.85}
              />
            );
          })}
          <line x1={14} y1={92} x2={406} y2={92} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
          {/* 平均距离处的参考线 */}
          <line x1={14 + (1 / HIST_MAX) * (420 - 28)} y1={10} x2={14 + (1 / HIST_MAX) * (420 - 28)} y2={92} stroke="#facc15" strokeWidth={1.5} strokeDasharray="4 3" />
          <text x={14 + (1 / HIST_MAX) * (420 - 28) + 4} y={18} fontSize="9" fill="#eab308">平均距离</text>
          <text x={14} y={108} fontSize="9" className="fill-zinc-500">0</text>
          <text x={210} y={108} textAnchor="middle" fontSize="9" className="fill-zinc-500">距离 ÷ 平均距离</text>
          <text x={406} y={108} textAnchor="end" fontSize="9" className="fill-zinc-500">2</text>
        </svg>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-mono">
          <span className="text-zinc-500">最近 {stats.minDist.toFixed(2)} / 最远 {stats.maxDist.toFixed(2)}</span>
          <span style={{ color: "#38bdf8" }}>
            每点的「最近邻 ÷ 最远点」= {stats.nnRatio.toFixed(3)}
          </span>
        </div>
        <p className="text-xs text-zinc-500 mt-1 mb-3">
          这意味着什么：这个比值一路爬向 1，就是说<b>最近的邻居和最远的陌生人差不多远</b>。
          kNN、k-means、基于距离的异常检测——所有靠「谁离我近」做判断的方法，在这里同时失灵。
        </p>
      </div>

      <div className="border-t border-zinc-200 dark:border-zinc-800" />

      {/* (c) 壳 */}
      <div className="px-4 pt-3 pb-1">
        <p className="text-xs font-medium text-zinc-500 mb-1">
          三、体积全挤在壳上：橙子的果肉都长在皮里
        </p>
        <div className="flex items-center gap-4">
          <svg viewBox="0 0 130 130" className="w-28 shrink-0 select-none">
            <circle cx={65} cy={65} r={58} fill="#818cf8" opacity={0.35} />
            <circle cx={65} cy={65} r={58} fill="none" stroke="#818cf8" strokeWidth={2} />
            <circle cx={65} cy={65} r={58 * inner} fill="#facc15" opacity={0.85} />
            <line x1={65} y1={65} x2={65 + 58} y2={65} className="stroke-zinc-500" strokeWidth={1} />
            <text x={96} y={61} textAnchor="middle" fontSize="10" className="fill-zinc-500">1</text>
          </svg>
          <div className="flex-1 min-w-0">
            <div className="h-6 w-full rounded-md overflow-hidden flex bg-zinc-200 dark:bg-zinc-800">
              <div className="h-full transition-all" style={{ width: `${Math.max(0.4, innerFrac * 100)}%`, backgroundColor: "#facc15" }} />
              <div className="h-full flex-1" style={{ backgroundColor: "#818cf8" }} />
            </div>
            <div className="flex justify-between text-xs font-mono mt-1">
              <span style={{ color: "#eab308" }}>
                内球（果肉）{innerFrac < 1e-4 ? fmtLog(Math.log10(innerFrac)) : `${(innerFrac * 100).toPrecision(3)}%`}
              </span>
              <span style={{ color: "#818cf8" }}>外壳（皮）{((1 - innerFrac) * 100).toPrecision(4)}%</span>
            </div>
            <p className="text-xs text-zinc-500 mt-2">
              体积按 <TeX math="r^d" /> 缩放，所以内球占比恰好是 {inner.toFixed(2)}
              <sup>{d}</sup> = {innerFrac < 1e-4 ? fmtLog(Math.log10(innerFrac)) : innerFrac.toPrecision(3)}。
            </p>
          </div>
        </div>
        <p className="text-xs text-zinc-500 mt-2 mb-3">
          这意味着什么：把内球半径设成 0.9、维数拉到 100，果肉只剩 0.0027%——
          <b>99.997% 的体积挤在最外面那层 10% 的皮里</b>。高维球体不是实心的，它是个壳。
        </p>
      </div>
    </VizPanel>
  );
}

/* ────────── 沙盒二：流形假设与「展开」 ────────── */

interface MPoint {
  t: number;
  x: number;
  y: number;
  lx: number;
  ly: number;
}

function makeManifold(noise: number): MPoint[] {
  const N = 240;
  const rng = makeRng(90210);
  const gauss = makeGauss(rng);
  const pts: MPoint[] = [];
  for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N;
    // 阿基米德螺线：θ 转两圈半，半径线性增长
    const th = 0.7 + t * 2 * Math.PI * 1.25;
    const r = 0.22 + t * 0.78;
    const cx = r * Math.cos(th);
    const cy = r * Math.sin(th);
    // 沿曲线法向加噪声（法向近似取径向）
    const n = gauss() * noise;
    const nx = Math.cos(th);
    const ny = Math.sin(th);
    pts.push({
      t,
      x: cx + n * nx,
      y: cy + n * ny,
      lx: -0.95 + 1.9 * t,
      ly: n * 1.0,
    });
  }
  return pts;
}

function ManifoldSandbox() {
  const [noise, setNoise] = useState(0.04);
  const [target, setTarget] = useState(0);
  const [prog, setProg] = useState(0);
  const progRef = useRef(0);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const cur = progRef.current;
      const dir = target > cur ? 1 : -1;
      let next = cur + dir * dt * 0.75;
      if ((dir > 0 && next >= target) || (dir < 0 && next <= target)) next = target;
      progRef.current = next;
      setProg(next);
      if (next !== target) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const pts = useMemo(() => makeManifold(noise), [noise]);
  const reset = () => {
    setNoise(0.04);
    setTarget(0);
  };

  // 平滑一下动画曲线
  const s = prog * prog * (3 - 2 * prog);
  const cx = 210;
  const cy = 130;
  const scale = 108;

  return (
    <VizPanel
      title="点云住在 2 维平面上，其实只沿 1 个自由度分布"
      onReset={reset}
      controls={
        <>
          <Slider label="噪声大小" value={noise} min={0} max={0.16} step={0.005} onChange={setNoise} format={(v) => v.toFixed(3)} />
          <div className="flex gap-2 pt-1">
            <button
              onClick={() => setTarget(target < 0.5 ? 1 : 0)}
              className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
            >
              {target < 0.5 ? "▶ 展开成一条线" : "↺ 卷回螺旋"}
            </button>
            <span className="text-xs text-zinc-500 self-center font-mono">展开进度 {(s * 100).toFixed(0)}%</span>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 420 260" className="w-full select-none">
        <line x1={cx} y1={16} x2={cx} y2={244} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={1} />
        <line x1={20} y1={cy} x2={400} y2={cy} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={1} />
        {pts.map((p, i) => {
          const X = p.x * (1 - s) + p.lx * s;
          const Y = p.y * (1 - s) + p.ly * s;
          return (
            <circle
              key={i}
              cx={cx + X * scale}
              cy={cy - Y * scale}
              r={2.6}
              fill={`hsl(${200 + p.t * 155}, 72%, 58%)`}
              opacity={0.9}
            />
          );
        })}
        <text x={20} y={26} fontSize="11" className="fill-zinc-500">
          颜色 = 沿曲线的位置参数 t（唯一真正的坐标）
        </text>
      </svg>
      <div className="px-4 pb-3 text-xs text-zinc-500">
        每个点用两个数 <TeX math="(x, y)" /> 描述，但它们并没有铺满平面——
        颜色从头到尾连续不乱，说明<b>一个参数 t 就足以定位每个点</b>，剩下的只是噪声。
        这条曲线就是这团数据的「流形」，它的内在维数是 1。
      </div>
    </VizPanel>
  );
}

/* ────────── 沙盒三：随机投影（JL 引理） ────────── */

interface JLStats {
  pairs: { a: number; b: number }[];
  lo: number;
  hi: number;
  maxErr: number;
  rmsErr: number;
}

function simulateJL(k: number): JLStats {
  const D = 200;
  const N = 45;
  const rng = makeRng(31415);
  const gauss = makeGauss(rng);
  const X = new Float64Array(N * D);
  for (let i = 0; i < N; i++) {
    const scale = 0.3 + 1.2 * rng();
    for (let t = 0; t < D; t++) X[i * D + t] = gauss() * scale;
  }
  // 随机投影矩阵 R（D×k），元素 N(0,1)/√k
  const R = new Float64Array(D * k);
  const inv = 1 / Math.sqrt(k);
  for (let i = 0; i < D * k; i++) R[i] = gauss() * inv;
  const Y = new Float64Array(N * k);
  for (let i = 0; i < N; i++) {
    for (let c = 0; c < k; c++) {
      let s = 0;
      for (let t = 0; t < D; t++) s += X[i * D + t] * R[t * k + c];
      Y[i * k + c] = s;
    }
  }
  const pairs: { a: number; b: number }[] = [];
  let lo = Infinity;
  let hi = 0;
  let maxErr = 0;
  let sq = 0;
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      let s1 = 0;
      for (let t = 0; t < D; t++) {
        const df = X[i * D + t] - X[j * D + t];
        s1 += df * df;
      }
      let s2 = 0;
      for (let c = 0; c < k; c++) {
        const df = Y[i * k + c] - Y[j * k + c];
        s2 += df * df;
      }
      const a = Math.sqrt(s1);
      const b = Math.sqrt(s2);
      pairs.push({ a, b });
      if (a < lo) lo = a;
      if (a > hi) hi = a;
      if (b < lo) lo = b;
      if (b > hi) hi = b;
      const e = Math.abs(b - a) / a;
      if (e > maxErr) maxErr = e;
      sq += e * e;
    }
  }
  return { pairs, lo, hi, maxErr, rmsErr: Math.sqrt(sq / pairs.length) };
}

function JLSandbox() {
  const [k, setK] = useState(50);
  const stats = useMemo(() => simulateJL(k), [k]);
  const lo = stats.lo * 0.95;
  const hi = stats.hi * 1.05;
  const S = 240;
  const map = (v: number) => ((v - lo) / (hi - lo)) * S;

  return (
    <VizPanel
      title="把 200 维的 45 个点随机投到 k 维，比较投影前后的两两距离"
      onReset={() => setK(50)}
      controls={<Slider label="目标维数 k" value={k} min={2} max={200} step={1} onChange={setK} format={(v) => `${v} 维`} />}
    >
      <div className="flex flex-col sm:flex-row items-center">
        <svg viewBox="0 0 280 280" className="w-full sm:w-1/2 max-w-[300px] select-none">
          <line x1={26} y1={254} x2={272} y2={254} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
          <line x1={26} y1={254} x2={26} y2={8} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
          <line x1={26} y1={254} x2={26 + S} y2={254 - S} stroke="#facc15" strokeWidth={1.5} strokeDasharray="5 4" />
          {stats.pairs.map((p, i) => (
            <circle key={i} cx={26 + map(p.a)} cy={254 - map(p.b)} r={2.2} fill="#34d399" opacity={0.6} />
          ))}
          <text x={150} y={272} textAnchor="middle" fontSize="10" className="fill-zinc-500">投影前的距离（200 维）</text>
          <text x={14} y={130} textAnchor="middle" fontSize="10" className="fill-zinc-500" transform="rotate(-90 14 130)">
            投影后的距离（k 维）
          </text>
        </svg>
        <div className="w-full sm:w-1/2 px-4 py-3 space-y-2 text-sm">
          <p className="font-mono" style={{ color: "#34d399" }}>
            最大相对误差 {(stats.maxErr * 100).toFixed(1)}%
          </p>
          <p className="font-mono text-zinc-500">典型（均方根）误差 {(stats.rmsErr * 100).toFixed(1)}%</p>
          <p className="text-xs text-zinc-500">
            点越贴着黄色对角线，说明距离保得越好。误差大致按 <TeX math="1/\sqrt{k}" /> 缩小：
            k 翻 4 倍，误差减半。注意这里<b>完全没有看数据本身</b>——投影矩阵是纯随机生成的。
          </p>
        </div>
      </div>
    </VizPanel>
  );
}

/* ────────── 小演示：随机两个方向几乎正交 ────────── */

function OrthogonalityDemo() {
  const [d, setD] = useState(3);
  const stats = useMemo(() => {
    const N = 360;
    const rng = makeRng(60221 + d * 104729);
    const gauss = makeGauss(rng);
    const U = new Float64Array(N * d);
    for (let i = 0; i < N; i++) {
      let s = 0;
      for (let t = 0; t < d; t++) {
        const g = gauss();
        U[i * d + t] = g;
        s += g * g;
      }
      const inv = 1 / Math.sqrt(Math.max(1e-12, s));
      for (let t = 0; t < d; t++) U[i * d + t] *= inv;
    }
    const B = 40;
    const hist = new Array<number>(B).fill(0);
    let sum2 = 0;
    let cnt = 0;
    for (let i = 0; i < N; i += 2) {
      for (let j = i + 1; j < N; j += 3) {
        let c = 0;
        for (let t = 0; t < d; t++) c += U[i * d + t] * U[j * d + t];
        sum2 += c * c;
        cnt++;
        const b = Math.floor(((c + 1) / 2) * B);
        if (b >= 0 && b < B) hist[b] = (hist[b] as number) + 1;
      }
    }
    return { hist, sd: Math.sqrt(sum2 / cnt), cnt };
  }, [d]);

  const hm = Math.max(1, ...stats.hist);
  return (
    <VizPanel
      title="随机两个单位向量的点积分布（横轴 −1 到 1）"
      onReset={() => setD(3)}
      controls={<Slider label="维数 d" value={d} min={2} max={MAX_D} step={1} onChange={setD} format={(v) => `${v} 维`} />}
    >
      <svg viewBox="0 0 420 110" className="w-full select-none">
        {stats.hist.map((c, i) => {
          const h = (c / hm) * 74;
          return (
            <rect key={i} x={14 + i * ((420 - 28) / 40)} y={86 - h} width={(420 - 28) / 40 - 1.2} height={Math.max(0.6, h)} fill="#818cf8" opacity={0.85} />
          );
        })}
        <line x1={14} y1={86} x2={406} y2={86} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
        <line x1={210} y1={8} x2={210} y2={86} stroke="#facc15" strokeWidth={1.5} strokeDasharray="4 3" />
        <text x={14} y={102} fontSize="9" className="fill-zinc-500">−1（反向）</text>
        <text x={210} y={102} textAnchor="middle" fontSize="9" fill="#eab308">0（垂直）</text>
        <text x={406} y={102} textAnchor="end" fontSize="9" className="fill-zinc-500">1（同向）</text>
      </svg>
      <div className="px-4 pb-3 text-sm font-mono flex flex-wrap gap-x-5 gap-y-1">
        <span style={{ color: "#818cf8" }}>实测标准差 {stats.sd.toFixed(4)}</span>
        <span className="text-zinc-500">理论值 1/√d = {(1 / Math.sqrt(d)).toFixed(4)}</span>
        <span className="text-zinc-500">
          夹角偏离 90° 约 ±{(90 - (Math.acos(Math.min(1, stats.sd)) * 180) / Math.PI).toFixed(1)}°
        </span>
      </div>
    </VizPanel>
  );
}

/* ────────── 正文 ────────── */

export default function HighDimGeometry() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          一张 28×28 的手写数字图片是 784 维空间里的一个点，一段语音是几万维，一个词向量是几百维。
          机器学习每天都在这些空间里干活。可我们脑子里的「空间感」全部来自三维——
          于是几乎每个人都会犯同一个错：<b>把高维当成三维的放大版</b>。
        </p>
        <p>
          它不是。在高维里，球几乎没有体积、所有点几乎等距、随机两个方向几乎必然垂直。
          更奇怪的是：正因为这些怪象，机器学习才反而能工作。这一页要同时讲清楚两件事——
          <b>维数灾难</b>怎么摧毁我们的直觉，以及<b>流形假设</b>怎么把它救回来。
        </p>
      </Section>

      <Section title="核心沙盒：维数灾难三件套">
        <p>
          下面三块图共用一个滑块：<b>维数 d</b>。它们分别用体积、距离、壳三个角度，
          描述同一件事——空间一变高，「典型」的东西就跑到我们想不到的地方去了。
          数据是现场用蒙特卡洛跑出来的（90 个随机点、4005 对距离），不是画着玩的示意图。
        </p>
        <CurseSandbox />
        <p className="text-sm text-zinc-500">
          试试：先把 d 从 1 慢慢拉到 10，看第二块图的直方图怎么从「摊得很开」收成一根柱子；
          再一口气拉到 500，看第一块图的纵轴一路掉到 10 的负 500 次方。
          最后把内球半径拨到 0.99，d 拉到 1000 附近的极限位置——果肉还是没剩下多少。
        </p>
      </Section>

      <Section title="关键直觉：坐标一多，「平均」就赢了">
        <p>
          三件怪象背后其实是同一句话：<b>高维空间里的量，是几百个独立小量加起来的结果，
          而大数定律会把它们死死钉在平均值上。</b>
        </p>
        <p>
          比如两点距离的平方 <TeX math="\sum_{i=1}^{d}(x_i - y_i)^2" /> 是 d 个独立随机项之和。
          在单位立方体里每一项的期望是 <TeX math="1/6" />，所以距离的平方约等于{" "}
          <TeX math="d/6" />，距离约等于 <TeX math="\sqrt{d/6}" />。
          和的期望按 <TeX math="d" /> 线性增长，但涨落只按 <TeX math="\sqrt{d}" /> 增长——
          相对波动按 <TeX math="1/\sqrt{d}" /> 消失。这就是「所有点几乎等距」的全部原因。
        </p>
        <p>
          体积的怪象是同一枚硬币的另一面。要落进单位球，需要
          <b>所有 d 个坐标同时都不太大</b>；只要有几个坐标偏大，平方和就超过 1。
          随着 d 增加，这个「所有」的要求指数级地难满足，于是球相对立方体一路缩成尘埃。
          而球内部的体积按 <TeX math="r^d" /> 分布，指数函数在 r 接近 1 之前几乎恒等于 0——
          体积因此全被推到壳上。
        </p>
      </Section>

      <Section title="动手操作：流形假设——数据其实躺在低维曲面上">
        <p>
          如果高维这么可怕，机器学习凭什么能成？答案是：<b>真实数据从来没有铺满整个高维空间。</b>
          随机生成 784 个像素值，你几乎永远得不到一张手写数字，只会得到一屏雪花。
          真正的数字图片挤在 784 维里一个维数低得多的<b>曲面</b>上——这就是流形假设。
        </p>
        <p>
          下面这团点住在 2 维平面里，但它们其实只沿一条螺旋线分布。
          点开「展开」，看它被拉直成一条线：<b>整团数据的自由度从头到尾只有 1 个</b>。
        </p>
        <ManifoldSandbox />
        <p className="text-sm text-zinc-500">
          试试：把噪声拉到 0，展开后是一条完美的线段——数据的内在维数是 1，
          外面那个 2 维坐标纯属「记账方式」。再把噪声拉到最大，线段变成一条带子：
          噪声让内在维数「胖」了一点，但远没有胖到 2 维。
          真实世界里，一张人脸照片的姿态、光照、表情可能只有几十个自由度，
          却被写成了百万维的像素——降维、自编码器、表示学习做的全是同一件事：
          <b>把这个多余的记账方式扔掉，找回那几十个真正的参数</b>。
        </p>
      </Section>

      <Section title="再一个操作区：随机投影为什么没有毁掉距离">
        <p>
          约翰逊-林登施特劳斯引理说了一件近乎不讲道理的事：
          任给 <TeX math="n" /> 个点（无论它们原来在多少维），把它们<b>随机</b>投影到{" "}
          <TeX math="k = O(\log n / \varepsilon^2)" /> 维，
          所有两两距离都只会变化 <TeX math="(1 \pm \varepsilon)" /> 倍。
        </p>
        <TeX block math="(1-\varepsilon)\,\|x_i - x_j\| \;\le\; \|Rx_i - Rx_j\| \;\le\; (1+\varepsilon)\,\|x_i - x_j\|" />
        <p>
          注意目标维数 <TeX math="k" /> 里<b>根本没有原始维数</b>：一百万个点、要求误差 50% 以内，
          大约 660 维就够了——原来是 784 维还是 100 万维，都一样。
        </p>
        <JLSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 k 从 200 一路调到 2，看散点怎么从紧贴对角线散成一团云。
          k = 50 时最大误差通常还在 30% 以内，而我们把维数砍掉了四分之三，
          并且投影矩阵是闭着眼睛随机生成的。这就是 LSH、随机特征、稀疏降维这一大类算法的底气。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="维数灾难说「所有点几乎等距」，可现实中 kNN 在图片、文本上明明经常好用。这两件事怎么同时成立？"
          hint="灾难的前提是「数据在整个高维空间里均匀铺开」。真实数据满足这个前提吗？"
        >
          灾难的证明里有一个悄悄的前提：数据在 d 维空间里<b>均匀分布</b>。
          真实数据完全不是——它们挤在一个内在维数低得多的流形上。
          距离集中的强度取决于<b>内在维数</b>，不是坐标个数。
          一张 784 维的图片，如果实际自由度只有十几个，那么在这个流形上量距离，
          行为更像十几维，kNN 当然还能用。
          反过来说，这也解释了 kNN 什么时候会崩：当特征里塞进大量无关的噪声维度，
          内在维数被人为抬高，距离就真的开始集中了——这正是特征选择的价值。
        </Reveal>
        <Reveal
          question="第一块图里，单位球占外接立方体的比例趋于 0。这是不是说「高维立方体的中心是空的」？"
          hint="别忘了立方体自己也在变。想想立方体的对角线有多长。"
        >
          不是空的，是<b>立方体的角变得极其巨大</b>。
          边长 2 的 d 维立方体，从中心到面的距离永远是 1，但到角的距离是{" "}
          <TeX math="\sqrt{d}" />——d = 100 时角比面远 10 倍。
          立方体已经不像方块了，它更像一只有 <TeX math="2^{100}" /> 根长刺的海胆，
          绝大部分体积藏在刺里。中心那个球一点没变小，是周围的「角」把它比成了灰尘。
          高维的教训往往是这样：出问题的常常不是你盯着的那个东西，而是你以为很熟的那个参照物。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「高维就是三维的推广，三维的直觉照搬过去就行」">
          体积、距离、角度的行为全都变了，而且是定量地变：
          单位球占外接立方体的比例，三维是 52.4%，十维只剩 0.249%，一百维是{" "}
          <TeX math="10^{-70}" />；单位球的体积随维数<b>先增后减</b>，在 5 维达到峰值 5.264 之后一路跌向 0；
          随机取两个方向，一千维里它们的夹角几乎必然是 90° 上下一两度。
          最狠的一个反例：在 <TeX math="[-2,2]^d" /> 的每个卦限中心{" "}
          <TeX math="(\pm 1, \dots, \pm 1)" /> 各放一个半径 1 的球，
          它们互相相切也与立方体的面相切；正中间空隙里能塞进的最大球，半径是{" "}
          <TeX math="\sqrt{d}-1" />。二维时是 0.414，三维是 0.732，
          <b>九维时恰好等于 2 顶到立方体的面，十维时是 2.162——中间那个「小」球戳出了立方体外面</b>。
          任何靠三维想象得出的结论，在高维都必须重新验算。
        </Misconception>
        <Misconception wrong="「维数灾难说明高维数据根本没法处理」">
          灾难与祝福是同一批数学现象的两面。
          第一，<b>流形假设</b>：真实数据的内在维数远低于坐标数，MNIST 的 784 维图片，
          内在维数的估计只有十几；降维、自编码器、扩散模型都建立在这个事实上。
          第二，<b>JL 引理</b>：随机投影到 <TeX math="O(\log n/\varepsilon^2)" /> 维就能保住所有距离，
          而且与原始维数无关——上面的沙盒你已经亲手验过了。
          第三，<b>测度集中</b>：高维里随机量紧贴平均值，这恰恰意味着
          「用有限样本估计出的平均表现，能可靠地推广到没见过的数据」——
          这就是泛化理论的基石。如果高维里一切都乱晃，机器学习才是真的没救了。
        </Misconception>
      </Section>

      <Section title="深入一层">
        <p className="text-sm text-zinc-500">
          下面两个话题把上面的图像换成可以验算的式子。可以跳过，但读完你会明白这些怪象不是「巧合」，
          而是同一条定理的不同外衣。
        </p>

        <p className="font-medium mt-6">话题一：体积为什么全在壳上，球又为什么会「消失」</p>
        <Reveal
          question="半径 1 的 d 维球里，半径 0.99 的同心内球占多少体积？先猜一下 d = 1000 的答案。"
          hint="相似变换把长度放大 λ 倍，会把 d 维体积放大多少倍？这个倍数和球的形状常数有关吗？"
        >
          <p>
            在 d 维里，把一个图形各方向放大 λ 倍，体积放大 <TeX math="\lambda^d" /> 倍。
            所以半径 r 的球体积是 <TeX math="V_d(r) = V_d(1)\, r^d" />，占比恰好是{" "}
            <TeX math="r^d" />，<b>与 <TeX math="V_d(1)" /> 那个复杂的常数完全无关</b>——
            这就是为什么壳的现象如此普适。
          </p>
          <TeX block math="\frac{V_d(1-\varepsilon)}{V_d(1)} = (1-\varepsilon)^d \le e^{-\varepsilon d}" />
          <p>
            代进去：<TeX math="0.99^{1000} \approx 4.3 \times 10^{-5}" />。
            也就是说，<b>99.996% 的体积住在最外面那 1% 厚的皮里</b>。
            更一般地，只要 <TeX math="\varepsilon \gg 1/d" />，内球就可以忽略不计——
            「厚度 <TeX math="1/d" />」是高维球壳的天然尺度。
            同样的算法解释了为什么高维高斯分布的质量不在原点附近，而集中在半径{" "}
            <TeX math="\sqrt{d}\,\sigma" /> 的一层薄球壳上（所谓「高斯肥皂泡」）。
          </p>
        </Reveal>
        <Reveal
          question="n 维单位球的体积随 n 增大，是一直变大吗？"
          hint="用递推 V_n = (2π/n)·V_{n−2}。那个因子什么时候小于 1？"
        >
          <p>
            反直觉的答案：<b>先增后减，在 n = 5 达到峰值，然后一路趋于 0</b>。
          </p>
          <TeX block math="V_n = \frac{\pi^{n/2}}{\Gamma(\tfrac{n}{2}+1)}, \qquad V_n = \frac{2\pi}{n}\,V_{n-2}" />
          <p>
            递推因子 <TeX math="2\pi/n" /> 在 <TeX math="n > 2\pi \approx 6.28" /> 之后小于 1，
            于是从 n = 7 起体积开始衰减，而且是<b>比任何指数都快</b>地衰减（分母有阶乘）。
            实际数值：<TeX math="V_1 = 2" />、<TeX math="V_2 = 3.142" />、
            <TeX math="V_3 = 4.189" />、<TeX math="V_4 = 4.935" />、
            <TeX math="V_5 = 5.264" />（峰值）、<TeX math="V_6 = 5.168" />、
            <TeX math="V_7 = 4.725" />，到 <TeX math="V_{20} = 0.0258" />，
            <TeX math="V_{100} \approx 2.4 \times 10^{-40}" />。
          </p>
          <p>
            注意这里比较的是「体积」这个数值本身（半径 1 固定），
            所以「n 维体积」和「n+1 维体积」严格说不是同一种量纲的东西——
            但正因为如此，那个「单位球体积趋于 0 而单位立方体体积恒等于 1」的对比才格外说明问题：
            球在自己的外接立方体面前，是<b>指数级地无足轻重</b>。
          </p>
        </Reveal>

        <p className="font-medium mt-8">话题二：测度集中——高维里的函数几乎是常数</p>
        <Reveal
          question="在 d 维单位球面上随机取两个点，它们的夹角大概是多少？d = 1000 时呢？"
          hint="固定第一个向量当作坐标轴，第二个向量的点积就是它的第一个坐标。d 个坐标的平方和等于 1，它们又都同分布。"
        >
          <p>
            把第一个单位向量 <TeX math="v" /> 当成第一根坐标轴，那么{" "}
            <TeX math="u \cdot v = u_1" />。由对称性，<TeX math="u" /> 的 d 个坐标同分布，
            而 <TeX math="u_1^2 + \cdots + u_d^2 = 1" />，取期望立刻得到
          </p>
          <TeX block math="\mathbb{E}[(u\cdot v)^2] = \frac{1}{d}, \qquad \mathbb{E}[u\cdot v] = 0" />
          <p>
            也就是点积集中在 0 附近，标准差约 <TeX math="1/\sqrt{d}" />。
            d = 1000 时标准差 0.0316，夹角是 <TeX math="\arccos(\pm 0.0316) \approx 90^\circ \mp 1.8^\circ" />——
            <b>随手抓两个方向，它们几乎必然近似正交</b>。下面这个直方图可以现场验证（拖动滑块看它怎么坍缩成一根针）：
          </p>
          <OrthogonalityDemo />
        </Reveal>
        <Reveal
          question="为什么神经网络「随机初始化」这种看起来很粗糙的做法能work？"
          hint="上一题说随机两个方向几乎正交。那么 d 维空间里能塞进多少个「几乎两两正交」的方向？"
        >
          <p>
            上面那条 <TeX math="1/\sqrt{d}" /> 是<b>测度集中现象</b>的一个特例。
            一般形式（球面上的 Lévy 引理）说：若 <TeX math="f" /> 在单位球面上是 1-Lipschitz 的
            （「不太陡」，输入动一点输出就只动一点），则
          </p>
          <TeX block math="\Pr\big[\,|f(u) - \mathbb{E}f| > t\,\big] \le 2e^{-c\,d\,t^2}" />
          <p>
            维数 d 出现在指数上：<b>维数越高，任何不太陡的函数就越是「处处等于它的平均值」</b>。
            高维不是更混乱，而是<b>更规整</b>——随机性被自己的维数压平了。
          </p>
          <p>
            这就回答了随机初始化的问题。取 <TeX math="f(u) = u\cdot v" />，
            集中现象保证任意两个随机方向的夹角紧贴 90°。
            由此可以证明：d 维空间里能塞下大约 <TeX math="e^{c\varepsilon^2 d}" /> 个
            两两夹角余弦都不超过 <TeX math="\varepsilon" /> 的方向——
            <b>数量随维数指数增长，远远多于正交基那可怜的 d 个</b>。
            所以在一层几千维的网络里随机撒下几千个权重向量，
            它们天然彼此近乎不干扰、各自负责不同的特征方向，梯度下降只要在这个好起点上微调即可。
            同一条原理也是随机特征、LSH、乃至上面 JL 引理的共同源头：
            JL 的证明正是「随机投影后的长度集中在期望附近」加上一个并集界。
          </p>
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              在 100 维的单位球里，半径 0.9 的同心内球大约占整个球体积的多少？
            </>
          }
          options={[
            { text: "约 90%", correct: false, explain: "这是把「半径占 90%」直接当成「体积占 90%」了。体积按 r^d 走，不是按 r 走。" },
            { text: "约 35%", correct: false, explain: "0.9^10 ≈ 0.349，这是 d = 10 的答案。维数再翻十倍，指数也翻十倍。" },
            { text: "约 0.003%", correct: true, explain: "0.9^100 ≈ 2.66 × 10⁻⁵，即 0.0027%。也就是说 99.997% 的体积挤在最外面那 10% 厚的壳里——高维球是个壳，不是实心球。" },
          ]}
        />
        <Quiz
          question="在高维立方体里均匀撒一堆随机点，随着维数 d 不断增大，「每个点的最近邻距离 ÷ 最远点距离」这个比值会怎样？"
          options={[
            { text: "越来越接近 0，最近邻越来越突出", correct: false, explain: "方向反了。这是低维（比如 d = 1、2）的情形：那里最近的邻居确实明显比最远的点近得多。" },
            { text: "越来越接近 1，最近邻和最远点几乎一样远", correct: true, explain: "距离的期望按 √d 增长而涨落只按 √d 的更慢速度相对缩小，相对波动以 1/√d 消失，于是所有两两距离挤成一根针。核心沙盒第二块图里这个比值一路爬向 1——这正是 kNN、k-means 在高维失效的机制。" },
            { text: "保持不变，因为距离只是被整体放大了", correct: false, explain: "整体确实被放大了（平均距离约 √(d/6)），但分布的相对宽度同时在收缩，所以比值不会不变。可以在沙盒里把 d 从 1 拖到 500 亲眼验证。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          这一页给了你两把钥匙：<b>测度集中</b>解释了高维为什么怪，
          <b>流形假设</b>解释了机器学习为什么仍然能work。
          往前一步，「数据躺在什么形状的曲面上」这个问题会把你带进拓扑数据分析——
          既然内在结构比坐标重要，那就干脆绕开坐标，直接问这团点云里有几个洞、几个连通块。
          往另一个方向走，测度集中是概率论中<b>大偏差理论</b>的入口，
          也是理解随机矩阵、压缩感知与泛化边界的共同底座。
          高维不是三维的放大版，它是一个有自己常识的新世界——而这些常识，
          正是现代数据科学赖以运转的地基。
        </p>
      </Section>
    </>
  );
}
