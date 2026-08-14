import { useEffect, useRef, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/** ---------- 数学工具 ---------- */
const MAXN = 12;
const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1));

/** 各函数在 0 处的泰勒系数 c_k = f^(k)(0)/k!，取到 12 阶 */
const ks = Array.from({ length: MAXN + 1 }, (_, k) => k);
const COEFS = {
  sin: ks.map((k) => (k % 2 === 1 ? (((k - 1) / 2) % 2 === 0 ? 1 : -1) / fact(k) : 0)),
  cos: ks.map((k) => (k % 2 === 0 ? ((k / 2) % 2 === 0 ? 1 : -1) / fact(k) : 0)),
  exp: ks.map((k) => 1 / fact(k)),
  ln: ks.map((k) => (k === 0 ? 0 : (k % 2 === 1 ? 1 : -1) / k)),
};

/** 泰勒多项式 P_n(x)（展开点 0） */
function polyVal(coefs: number[], n: number, x: number): number {
  let s = 0;
  let p = 1;
  for (let k = 0; k <= n; k++) {
    s += coefs[k] * p;
    p *= x;
  }
  return s;
}

/** 当前多项式的 TeX：最多显示 4 个非零项，超出用 +\cdots */
function polyTex(coefs: number[], n: number): string {
  const parts: string[] = [];
  let truncated = false;
  for (let k = 0; k <= n; k++) {
    if (coefs[k] === 0) continue;
    if (parts.length >= 4) {
      truncated = true;
      break;
    }
    const sign = coefs[k] > 0 ? (parts.length === 0 ? "" : "+") : "-";
    const body = k === 0 ? "1" : k === 1 ? "x" : `\\frac{x^{${k}}}{${k}!}`;
    parts.push(sign + body);
  }
  if (parts.length === 0) parts.push("0");
  return `P_{${n}}(x) = ${parts.join("")}${truncated ? " + \\cdots" : ""}`;
}

/** ---------- 通用绘图 ---------- */
const W = 480;
const P = 38;
const makeX = (x0: number, x1: number) => (x: number) => P + ((x - x0) / (x1 - x0)) * (W - 2 * P);
const makeY = (y0: number, y1: number, hh: number) => (y: number) =>
  hh - P + 10 - ((y - y0) / (y1 - y0)) * (hh - 2 * P + 14);

function curvePath(
  fn: (x: number) => number,
  sx: (x: number) => number,
  sy: (y: number) => number,
  a: number,
  b: number,
  clampY: number,
  n = 160
): string {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    const y = Math.max(-clampY, Math.min(clampY, fn(x)));
    pts.push(`${i === 0 ? "M" : "L"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`);
  }
  return pts.join("");
}

function Axes({
  sx,
  sy,
  xTicks,
  yTicks,
  x0,
  x1,
  hh,
}: {
  sx: (x: number) => number;
  sy: (y: number) => number;
  xTicks: number[];
  yTicks: number[];
  x0: number;
  x1: number;
  hh: number;
}) {
  return (
    <g>
      <line x1={sx(x0)} y1={sy(0)} x2={sx(x1)} y2={sy(0)} className="stroke-zinc-300 dark:stroke-zinc-700" />
      <line x1={sx(0)} y1={hh - 8} x2={sx(0)} y2={8} className="stroke-zinc-300 dark:stroke-zinc-700" />
      {xTicks.map((t) => (
        <g key={`x${t}`}>
          <line x1={sx(t)} y1={sy(0) - 3} x2={sx(t)} y2={sy(0) + 3} className="stroke-zinc-300 dark:stroke-zinc-700" />
          <text x={sx(t)} y={sy(0) + 14} textAnchor="middle" fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">
            {t}
          </text>
        </g>
      ))}
      {yTicks.map((t) => (
        <text key={`y${t}`} x={sx(0) - 7} y={sy(t) + 3} textAnchor="end" fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">
          {t}
        </text>
      ))}
    </g>
  );
}

/** ---------- 沙盒一：泰勒逼近动画 ---------- */
type Key1 = "sin" | "cos" | "exp";
const TARGETS: Record<Key1, { label: string; f: (x: number) => number; y0: number; y1: number; yTicks: number[] }> = {
  sin: { label: "sin x", f: Math.sin, y0: -3.2, y1: 3.2, yTicks: [-2, -1, 1, 2] },
  cos: { label: "cos x", f: Math.cos, y0: -3.2, y1: 3.2, yTicks: [-2, -1, 1, 2] },
  exp: { label: "e^x", f: Math.exp, y0: -2.5, y1: 8.5, yTicks: [2, 4, 6, 8] },
};

function TaylorSandbox() {
  const H = 300;
  const [key, setKey] = useState<Key1>("sin");
  const [n, setN] = useState(1);
  const nRef = useRef(n);
  const rafRef = useRef<number | null>(null);

  const stop = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  };
  useEffect(() => stop, []);

  const changeN = (v: number) => {
    stop();
    nRef.current = v;
    setN(v);
  };
  const play = () => {
    stop();
    nRef.current = 0;
    setN(0);
    let last = performance.now();
    const step = (t: number) => {
      if (t - last > 650) {
        last = t;
        nRef.current += 1;
        setN(nRef.current);
      }
      rafRef.current = nRef.current < 10 ? requestAnimationFrame(step) : null;
    };
    rafRef.current = requestAnimationFrame(step);
  };
  const reset = () => {
    stop();
    setKey("sin");
    changeN(1);
  };

  const cfg = TARGETS[key];
  const coefs = COEFS[key];
  const X0 = -6.5;
  const X1 = 6.5;
  const sx = makeX(X0, X1);
  const sy = makeY(cfg.y0, cfg.y1, H);

  return (
    <VizPanel
      title="滑动阶数 n，看多项式一阶一阶「贴」上目标曲线"
      onReset={reset}
      controls={
        <>
          <div className="flex items-center gap-2 text-sm">
            <span className="w-24 shrink-0 text-zinc-600 dark:text-zinc-400">目标函数</span>
            {(Object.keys(TARGETS) as Key1[]).map((k) => (
              <button
                key={k}
                onClick={() => {
                  stop();
                  setKey(k);
                }}
                className={`text-xs px-2.5 py-1 rounded-lg transition-colors ${
                  key === k
                    ? "bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 font-semibold"
                    : "bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                }`}
              >
                {TARGETS[k].label}
              </button>
            ))}
            <button
              onClick={play}
              className="ml-auto text-xs px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/25 transition-colors"
            >
              ▶ 自动升阶
            </button>
          </div>
          <Slider label="展开阶数 n" value={n} min={0} max={10} step={1} onChange={changeN} format={(v) => `${v}`} />
          <div className="text-sm text-zinc-600 dark:text-zinc-400 overflow-x-auto">
            <TeX math={polyTex(coefs, n)} />
            {n === 1 && key !== "cos" && <span className="ml-3 text-yellow-600 dark:text-yellow-400">← 这正是 x=0 处的切线</span>}
          </div>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        <defs>
          <clipPath id="clip-taylor">
            <rect x={sx(X0)} y={6} width={sx(X1) - sx(X0)} height={H - 12} />
          </clipPath>
        </defs>
        <Axes sx={sx} sy={sy} xTicks={[-6, -4, -2, 2, 4, 6]} yTicks={cfg.yTicks} x0={X0} x1={X1} hh={H} />
        <g clipPath="url(#clip-taylor)">
          <path d={curvePath(cfg.f, sx, sy, X0, X1, 50)} fill="none" stroke="#818cf8" strokeWidth={1.8} />
          <path d={curvePath((x) => polyVal(coefs, n, x), sx, sy, X0, X1, 50)} fill="none" stroke="#f472b6" strokeWidth={3} />
        </g>
        {/* 展开点 */}
        <circle cx={sx(0)} cy={sy(cfg.f(0))} r={5} fill="#facc15" />
        <text x={sx(0) + 8} y={sy(cfg.f(0)) - 8} fontSize={11} fill="#facc15" fontWeight={600}>
          展开点 0
        </text>
        <text x={sx(X0) + 4} y={18} fontSize={11} fill="#818cf8">
          细线：{cfg.label}
        </text>
        <text x={sx(X0) + 4} y={33} fontSize={11} fill="#f472b6">
          粗线：P{n}(x)
        </text>
      </svg>
    </VizPanel>
  );
}

/** ---------- 沙盒二：误差与收敛半径 ---------- */
type Key2 = "sin" | "ln";
const ERR_FNS: Record<
  Key2,
  {
    label: string;
    f: (x: number) => number;
    coefs: number[];
    x0: number;
    x1: number;
    sampleFrom: number;
    xmin: number;
    xmax: number;
    xTicks: number[];
    radius: number | null;
  }
> = {
  sin: { label: "sin x", f: Math.sin, coefs: COEFS.sin, x0: -6.5, x1: 6.5, sampleFrom: -6.5, xmin: -6, xmax: 6, xTicks: [-6, -4, -2, 2, 4, 6], radius: null },
  ln: { label: "ln(1+x)", f: (x) => Math.log(1 + x), coefs: COEFS.ln, x0: -1.05, x1: 3.3, sampleFrom: -0.96, xmin: -0.9, xmax: 3, xTicks: [-1, 1, 2, 3], radius: 1 },
};

function ErrorSandbox() {
  const H = 300;
  const [key, setKey] = useState<Key2>("sin");
  const [n, setN] = useState(5);
  const [xs, setXs] = useState(2);
  const reset = () => {
    setKey("sin");
    setN(5);
    setXs(2);
  };
  const switchKey = (k: Key2) => {
    setKey(k);
    setXs((v) => Math.max(ERR_FNS[k].xmin, Math.min(ERR_FNS[k].xmax, v)));
  };

  const cfg = ERR_FNS[key];
  const Y0 = -3.2;
  const Y1 = 3.2;
  const sx = makeX(cfg.x0, cfg.x1);
  const sy = makeY(Y0, Y1, H);
  const pn = (x: number) => polyVal(cfg.coefs, n, x);
  const cl = (y: number) => Math.max(Y0 - 2, Math.min(Y1 + 2, y));

  /** 误差带：f 与 P_n 之间的区域 */
  const bandPts: string[] = [];
  const M = 140;
  for (let i = 0; i <= M; i++) {
    const x = cfg.sampleFrom + ((cfg.x1 - cfg.sampleFrom) * i) / M;
    bandPts.push(`${i === 0 ? "M" : "L"}${sx(x).toFixed(1)},${sy(cl(cfg.f(x))).toFixed(1)}`);
  }
  for (let i = M; i >= 0; i--) {
    const x = cfg.sampleFrom + ((cfg.x1 - cfg.sampleFrom) * i) / M;
    bandPts.push(`L${sx(x).toFixed(1)},${sy(cl(pn(x))).toFixed(1)}`);
  }
  const err = Math.abs(cfg.f(xs) - pn(xs));
  const outOfRadius = cfg.radius !== null && Math.abs(xs) > cfg.radius;

  return (
    <VizPanel
      title="拖动观察点，看误差怎样随距离增长"
      onReset={reset}
      controls={
        <>
          <div className="flex items-center gap-2 text-sm">
            <span className="w-24 shrink-0 text-zinc-600 dark:text-zinc-400">目标函数</span>
            {(Object.keys(ERR_FNS) as Key2[]).map((k) => (
              <button
                key={k}
                onClick={() => switchKey(k)}
                className={`text-xs px-2.5 py-1 rounded-lg transition-colors ${
                  key === k
                    ? "bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 font-semibold"
                    : "bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                }`}
              >
                {ERR_FNS[k].label}
              </button>
            ))}
          </div>
          <Slider label="阶数 n" value={n} min={1} max={12} step={1} onChange={setN} format={(v) => `${v}`} />
          <Slider label="观察点 x" value={xs} min={cfg.xmin} max={cfg.xmax} step={0.02} onChange={setXs} format={(v) => v.toFixed(2)} />
          <div className="font-mono text-sm text-zinc-600 dark:text-zinc-400">
            误差 |f(x) − P<sub>{n}</sub>(x)| ={" "}
            <b className={outOfRadius ? "text-rose-500" : "text-emerald-500"}>
              {err > 100 ? "> 100（已经飞走）" : err.toFixed(4)}
            </b>
            {outOfRadius && <span className="ml-2 text-rose-500">← 出了收敛半径，加阶数只会更糟</span>}
          </div>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        <defs>
          <clipPath id="clip-err">
            <rect x={sx(cfg.x0)} y={6} width={sx(cfg.x1) - sx(cfg.x0)} height={H - 12} />
          </clipPath>
        </defs>
        {/* 收敛区间底色（仅 ln） */}
        {cfg.radius !== null && (
          <g>
            <rect x={sx(-cfg.radius)} y={8} width={sx(cfg.radius) - sx(-cfg.radius)} height={H - 16} fill="#34d399" opacity={0.08} />
            <line x1={sx(cfg.radius)} y1={8} x2={sx(cfg.radius)} y2={H - 8} stroke="#34d399" strokeWidth={1.5} strokeDasharray="4 4" />
            <text x={sx(cfg.radius) + 5} y={22} fontSize={10} fill="#34d399">
              收敛边界 x=1
            </text>
          </g>
        )}
        <Axes sx={sx} sy={sy} xTicks={cfg.xTicks} yTicks={[-2, -1, 1, 2]} x0={cfg.x0} x1={cfg.x1} hh={H} />
        <g clipPath="url(#clip-err)">
          <path d={bandPts.join("")} fill="#facc15" opacity={0.18} stroke="none" />
          <path d={curvePath(cfg.f, sx, sy, cfg.sampleFrom, cfg.x1, 5)} fill="none" stroke="#818cf8" strokeWidth={1.8} />
          <path d={curvePath(pn, sx, sy, cfg.sampleFrom, cfg.x1, 5)} fill="none" stroke="#f472b6" strokeWidth={3} />
          {/* 观察点处的误差线段 */}
          <line x1={sx(xs)} y1={sy(cl(cfg.f(xs)))} x2={sx(xs)} y2={sy(cl(pn(xs)))} stroke={outOfRadius ? "#fb7185" : "#34d399"} strokeWidth={3} />
        </g>
        <circle cx={sx(xs)} cy={sy(cl(cfg.f(xs)))} r={4.5} fill="#818cf8" />
        <circle cx={sx(xs)} cy={sy(cl(pn(xs)))} r={4.5} fill="#f472b6" />
        <text x={sx(cfg.x0) + 4} y={18} fontSize={11} fill="#818cf8">
          细线：{cfg.label}
        </text>
        <text x={sx(cfg.x0) + 4} y={33} fontSize={11} fill="#f472b6">
          粗线：P{n}(x)
        </text>
      </svg>
    </VizPanel>
  );
}

/** ---------- 页面正文 ---------- */
export default function TaylorSeries() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          你的计算器没有一根「sin 曲线尺」——它只会加减乘除。可你按下 sin(0.5)，它立刻给出 0.4794。
          它是怎么算的？答案：<b>它算的根本不是 sin，而是一个冒充 sin 的多项式</b>。
          多项式只需要加法和乘法，机器最擅长。
        </p>
        <p>
          泰勒级数就是制造这种「替身」的流水线：给我一个光滑函数和一个展开点，
          我还你一串多项式，阶数越高，在展开点附近冒充得越像。上一页导数给了曲线「最好的直线替身」（切线），
          这一页把这个思想推到极致：直线不够像？那就派抛物线、三次曲线……一直加下去。
        </p>
      </Section>

      <Section title="核心沙盒：看多项式一阶一阶贴上去">
        <p>
          细的蓝紫线是目标函数，粗的粉线是它在 <TeX math="x=0" /> 处的 n 阶泰勒多项式{" "}
          <TeX math="P_n(x)" />。从 n=0 开始：一条水平线（只匹配了高度）；n=1 变成切线（匹配了坡度）；
          n 再往上，多项式开始学会弯曲，贴合的范围越来越宽。点「▶ 自动升阶」看整个过程。
        </p>
        <TaylorSandbox />
        <p className="text-sm text-zinc-500">
          试试：切到 sin x，注意 n 从 1 升到 2 时曲线纹丝不动——因为 sin 的二阶导数在 0 处是 0，第 2 项本来就不存在。
          再切到 e^x，看每加一阶，贴合范围往两边推多远。
        </p>
      </Section>

      <Section title="关键直觉：匹配所有导数">
        <p>
          替身怎么造？<b>抄特征</b>。想在点 0 附近冒充 f，就让多项式在 0 处和 f 一模一样：
        </p>
        <p>
          <b>0 阶</b>：位置一样，<TeX math="P(0)=f(0)" />——替身站对了地方。
          <br />
          <b>1 阶</b>：坡度一样，<TeX math="P'(0)=f'(0)" />——出发方向也对了，这就是切线。
          <br />
          <b>2 阶</b>：弯曲一样，<TeX math="P''(0)=f''(0)" />——连「转弯的急缓」都抄了。
          <br />
          <b>每加一阶，就多抄一个更精细的特征。</b>
        </p>
        <p>
          解出这些条件，第 k 项的系数只能是 <TeX math="\frac{f^{(k)}(0)}{k!}" />（分母 k! 是因为{" "}
          <TeX math="x^k" /> 求 k 次导会掉出一个 k!，得除回去）。于是：
        </p>
        <TeX block math="f(x) \approx f(0) + f'(0)x + \frac{f''(0)}{2!}x^2 + \cdots + \frac{f^{(n)}(0)}{n!}x^n" />
        <p>
          一个函数在一个点的<b>全部导数</b>，就像它的全套 DNA——泰勒级数说：对于足够好的函数，
          这套 DNA 足以在附近复原整个函数。
        </p>
      </Section>

      <Section title="动手操作：误差与收敛半径">
        <p>
          替身不是全能的。固定阶数 n，把观察点 x 从展开点往外拖，黄色误差带会越张越大——
          <b>离家越远，冒充越难</b>。更狠的在后面：切到 <TeX math="\ln(1+x)" />，
          它的泰勒级数只在 <TeX math="|x| \le 1" />（绿色区域）内有效。把 x 拖过 1，
          再怎么加阶数，粉线都会一头飞出画面。这个「有效范围」叫<b>收敛半径</b>。
        </p>
        <ErrorSandbox />
        <p className="text-sm text-zinc-500">
          试试：在 ln(1+x) 下把 x 停在 0.9，升高 n，误差乖乖变小；再把 x 拖到 1.5，升高 n——误差反而爆炸。
          同一个多项式，界内是良药，界外是毒药。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="为什么 sin x 的泰勒级数只有 x、x³、x⁵ 这些奇数次项，偶数次项全部缺席？"
          hint="sin 是奇函数：sin(−x) = −sin(x)。一个含 x² 项的多项式能是奇函数吗？"
        >
          奇函数关于原点对称，它的替身也必须关于原点对称。而 <TeX math="x^2" />、<TeX math="x^4" />{" "}
          这些偶次项是左右对称（偶函数），混进来就破坏了原点对称——所以它们的系数必须为 0。
          从导数看也一样：sin 的偶阶导数是 ±sin，在 0 处全是 0，偶数次的「特征」本来就无迹可抄。
          对称性帮多项式省了一半的活，这也是沙盒里 n 从 1 到 2 曲线不动的原因。
        </Reveal>
        <Reveal
          question="e^x 的增长最终会甩开任何多项式，那多项式凭什么能逼近它？"
          hint="区分两个问题：「固定 n，x 跑向无穷」和「固定 x，n 跑向无穷」。"
        >
          顺序是关键。固定 n 阶多项式、让 x 跑向无穷，e^x 确实一定甩开它——沙盒里粉线在两端总会脱离蓝线。
          但泰勒级数玩的是另一个游戏：<b>先固定你关心的 x，再让 n 增大</b>。对 e^x 来说，第 n 项是{" "}
          <TeX math="\frac{x^n}{n!}" />，而 n! 的增长最终碾压任何 <TeX math="x^n" />，所以不管 x 多大，
          加够项数总能把误差压到任意小。逼近从不承诺「一张多项式管全世界」，只承诺「你指定哪里，我就贴哪里」。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「只要阶数够高，泰勒多项式就能在任何地方逼近任何函数」">
          收敛半径就是硬边界。反例就在上面的沙盒里：<TeX math="\ln(1+x)" /> 的级数在 x=1.5 处，
          n 越大误差越大，n=12 时早已飞出天际——因为这个级数的收敛半径是 1，界外的级数压根不收敛，
          加项等于火上浇油。更极端的反例：<TeX math="e^{-1/x^2}" />（补定义 f(0)=0）在 0 处所有导数都是 0，
          泰勒级数恒等于 0，除了原点哪儿都不像它。光滑不等于「能被自己的级数复原」。
        </Misconception>
        <Misconception wrong="「泰勒展开只是数学游戏，实际没什么用」">
          它恰恰是最常被悄悄使用的数学工具之一。你计算器和手机芯片里的 sin、cos、e^x、ln，
          底层都靠多项式近似来算；物理课上的「小角度近似」<TeX math="\sin x \approx x" />{" "}
          让单摆方程变得可解，本质就是只取泰勒级数第一项；工程里的误差分析、GPS 的相对论修正{" "}
          <TeX math="\sqrt{1+x} \approx 1 + \frac{x}{2}" />，全是泰勒展开截断。
          每次你按下计算器，都有一个泰勒多项式在替你打工。
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              物理里常用 <TeX math="\sin x \approx x" />。想更精确一点，下一个该补上的修正项是什么？
            </>
          }
          options={[
            {
              text: <TeX math="-\frac{x^2}{2}" />,
              correct: false,
              explain: "sin 是奇函数，级数里没有偶数次项。含 x² 的是 cos 的级数。",
            },
            {
              text: <TeX math="-\frac{x^3}{6}" />,
              correct: true,
              explain: "sin x = x − x³/3! + x⁵/5! − …，下一项就是 −x³/6。x=0.1 时这一项只有约 0.00017，所以小角度下扔掉它几乎无损。",
            },
            {
              text: <TeX math="+\frac{x^3}{3}" />,
              correct: false,
              explain: "次数对了，但符号和分母不对：系数是 f‴(0)/3! = −1/6，不是 +1/3（那是 arctan 之外别的级数的味道）。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              用 <TeX math="\ln(1+x)" /> 在 0 处的泰勒级数去算 <TeX math="\ln 3" />（即取 x=2），不断增加项数，结果会怎样？
            </>
          }
          options={[
            {
              text: "越来越接近 ln 3，只是慢一点",
              correct: false,
              explain: "不会。x=2 在收敛半径 1 之外，级数的项 xⁿ/n = 2ⁿ/n 越来越大，部分和根本不收敛。",
            },
            {
              text: "在 ln 3 附近来回震荡",
              correct: false,
              explain: "它确实正负交替，但幅度 2ⁿ/n 越来越大，是发散的震荡，不会收在 ln 3 附近。",
            },
            {
              text: "越加越离谱，彻底发散",
              correct: true,
              explain: "对。出了收敛半径，级数彻底失效。实际计算 ln 3 要换招：比如先算 ln(1.5) 再利用 ln 3 = ln(1.5) + ln 2，把问题拉回收敛区内。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          泰勒级数是「用无穷多个简单零件复原复杂函数」思想的第一站：零件是{" "}
          <TeX math="1, x, x^2, \ldots" />，配方是各阶导数。后面你会见到它的亲戚——傅里叶级数，
          用正弦波当零件拼出任何周期信号；也会在复分析里发现收敛半径的真正秘密
          （ln(1+x) 在 x=−1 处的「爆炸」，正是那个半径为 1 的圆的元凶）。
          而最著名的一次「冒充」，是把 e^x 的级数代入虚数，直接引爆出{" "}
          <TeX math="e^{i\pi} + 1 = 0" />。
        </p>
      </Section>
    </>
  );
}
