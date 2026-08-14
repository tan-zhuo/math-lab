import { useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/* ── 复数运算（页面私有的小工具箱） ─────────────────── */

type C = [number, number]; // [实部, 虚部]

const cadd = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cabs = (a: C): number => Math.hypot(a[0], a[1]);
const cexp = (a: C): C => {
  const r = Math.exp(a[0]);
  return [r * Math.cos(a[1]), r * Math.sin(a[1])];
};
const cinv = (a: C): C => {
  const d = a[0] * a[0] + a[1] * a[1];
  return [a[0] / d, -a[1] / d];
};
/** 把复数格式化成 a+bi */
const cfmt = (z: C, digits = 2): string => {
  const re = z[0].toFixed(digits);
  const im = Math.abs(z[1]).toFixed(digits);
  return `${re} ${z[1] < 0 ? "-" : "+"} ${im}i`;
};

/** 把一堆平面点装进固定大小的画框：返回缩放比和投影函数（y 轴翻转） */
function makeFit(pts: C[], W: number, H: number, pad: number) {
  let xmin = Infinity, xmax = -Infinity, ymin = Infinity, ymax = -Infinity;
  for (const p of pts) {
    if (p[0] < xmin) xmin = p[0];
    if (p[0] > xmax) xmax = p[0];
    if (p[1] < ymin) ymin = p[1];
    if (p[1] > ymax) ymax = p[1];
  }
  const s = Math.min((W - 2 * pad) / Math.max(xmax - xmin, 1e-9), (H - 2 * pad) / Math.max(ymax - ymin, 1e-9));
  const cx = (xmin + xmax) / 2;
  const cy = (ymin + ymax) / 2;
  const p = (z: C): [number, number] => [(z[0] - cx) * s, -(z[1] - cy) * s];
  return { s, p };
}

/** 屏幕坐标下的小箭头 */
function SvgArrow({ from, to, color, w = 2.5 }: { from: [number, number]; to: [number, number]; color: string; w?: number }) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  if (len < 1e-4) return null;
  const ux = dx / len;
  const uy = dy / len;
  const hs = Math.min(8, len * 0.45);
  const bx = to[0] - ux * hs;
  const by = to[1] - uy * hs;
  return (
    <g>
      <line x1={from[0]} y1={from[1]} x2={bx} y2={by} stroke={color} strokeWidth={w} />
      <polygon
        points={`${to[0]},${to[1]} ${bx - uy * hs * 0.45},${by + ux * hs * 0.45} ${bx + uy * hs * 0.45},${by - ux * hs * 0.45}`}
        fill={color}
      />
    </g>
  );
}

/** 直角标记：在点 z 处沿方向 u、v（已单位化、互相垂直）画一个小 L 形 */
function AngleMark({ z, u, v, L, proj }: { z: C; u: C; v: C; L: number; proj: (z: C) => [number, number] }) {
  const p1 = proj(cadd(z, [u[0] * L, u[1] * L]));
  const p2 = proj(cadd(z, [(u[0] + v[0]) * L, (u[1] + v[1]) * L]));
  const p3 = proj(cadd(z, [v[0] * L, v[1] * L]));
  return (
    <polyline
      points={`${p1[0]},${p1[1]} ${p2[0]},${p2[1]} ${p3[0]},${p3[1]}`}
      fill="none"
      stroke="#facc15"
      strokeWidth={1.6}
    />
  );
}

const fnBtn =
  "text-xs px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors font-mono";
const activeRing = "ring-1 ring-indigo-400";

/* ── 沙盒一：共形映射——网格弯了，直角不弯 ─────────── */

const FUNCS: { name: string; f: (z: C) => C; df: (z: C) => C }[] = [
  { name: "w = z²", f: (z) => cmul(z, z), df: (z) => [2 * z[0], 2 * z[1]] },
  { name: "w = e^z", f: cexp, df: cexp },
  { name: "w = 1/z", f: cinv, df: (z) => { const w = cinv(cmul(z, z)); return [-w[0], -w[1]]; } },
];

function ConformalSandbox() {
  const [x0, setX0] = useState(1.0);
  const [y0, setY0] = useState(0.5);
  const [fi, setFi] = useState(0);
  const [showD, setShowD] = useState(true);
  const reset = () => { setX0(1.0); setY0(0.5); setFi(0); setShowD(true); };

  const { f, df } = FUNCS[fi];
  const half = 0.45; // 方块半宽
  const n = 6;       // 每方向格数
  const step = (2 * half) / n;
  const samples = 24;

  // 方块内的网格线（复平面坐标）：竖线一组、横线一组
  const vLines: C[][] = [];
  const hLines: C[][] = [];
  for (let k = 0; k <= n; k++) {
    const v: C[] = [];
    const h: C[] = [];
    for (let s = 0; s <= samples; s++) {
      const t = -half + (2 * half * s) / samples;
      v.push([x0 - half + k * step, y0 + t]);
      h.push([x0 + t, y0 - half + k * step]);
    }
    vLines.push(v);
    hLines.push(h);
  }
  // 直角标记点：取内部 3×3 个交点
  const marks: C[] = [];
  for (const k of [1, 3, 5]) for (const j of [1, 3, 5]) marks.push([x0 - half + k * step, y0 - half + j * step]);

  const z0: C = [x0, y0];
  const w0 = f(z0);
  const d0 = df(z0);
  const dmod = cabs(d0);
  const darg = (Math.atan2(d0[1], d0[0]) * 180) / Math.PI;
  const arrowLen = 0.3;

  // 右图：映射后的所有点 + 自适应画框
  const mappedV = vLines.map((line) => line.map(f));
  const mappedH = hLines.map((line) => line.map(f));
  const allPts: C[] = [...mappedV.flat(), ...mappedH.flat()];
  if (showD) {
    allPts.push(cadd(w0, [d0[0] * arrowLen, d0[1] * arrowLen]));
    allPts.push(cadd(w0, [-d0[1] * arrowLen, d0[0] * arrowLen]));
  }
  const W = 260, H = 230;
  const fit = makeFit(allPts, W, H, 22);
  const Lright = 9 / fit.s; // 右图直角标记边长（复平面单位）

  // 左图固定投影
  const S = 48;
  const PL = (z: C): [number, number] => [z[0] * S, -z[1] * S];
  const Lleft = 9 / S;

  const toPoints = (line: C[], proj: (z: C) => [number, number]) =>
    line.map((p) => proj(p).join(",")).join(" ");

  return (
    <VizPanel
      title="共形映射：左边是 z 平面的方块，右边是它在 w = f(z) 下的像"
      onReset={reset}
      controls={
        <>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
            <Slider label="方块中心 x₀" value={x0} min={0.6} max={2} step={0.05} onChange={setX0} format={(v) => v.toFixed(2)} />
            <Slider label="方块中心 y₀" value={y0} min={-1.4} max={1.4} step={0.05} onChange={setY0} format={(v) => v.toFixed(2)} />
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {FUNCS.map((fn, i) => (
              <button key={fn.name} onClick={() => setFi(i)} className={`${fnBtn} ${i === fi ? activeRing : ""}`}>
                {fn.name}
              </button>
            ))}
            <button onClick={() => setShowD(!showD)} className={`${fnBtn} ${showD ? activeRing : ""}`}>
              {showD ? "✓ " : ""}显示 f′(z₀)
            </button>
          </div>
          {showD && (
            <p className="text-xs font-mono text-zinc-500 pt-1">
              f′(z₀) = {cfmt(d0)}　|f′| = {dmod.toFixed(2)}（局部放大率）　arg f′ = {darg.toFixed(0)}°（局部旋转角）
            </p>
          )}
        </>
      }
    >
      <div className="grid grid-cols-2">
        {/* z 平面 */}
        <svg viewBox="-132 -102 264 204" className="w-full select-none border-r border-zinc-200 dark:border-zinc-800">
          <g className="stroke-zinc-200 dark:stroke-zinc-800">
            {[-2, -1, 1, 2].map((k) => (
              <g key={k}>
                <line x1={k * S} y1={-102} x2={k * S} y2={102} strokeWidth={0.8} />
                <line x1={-132} y1={-k * S} x2={132} y2={-k * S} strokeWidth={0.8} />
              </g>
            ))}
          </g>
          <g className="stroke-zinc-400 dark:stroke-zinc-600">
            <line x1={-132} y1={0} x2={132} y2={0} strokeWidth={1.4} />
            <line x1={0} y1={-102} x2={0} y2={102} strokeWidth={1.4} />
          </g>
          {vLines.map((l, i) => (
            <polyline key={`v${i}`} points={toPoints(l, PL)} fill="none" stroke="#f472b6" strokeWidth={1.2} opacity={0.85} />
          ))}
          {hLines.map((l, i) => (
            <polyline key={`h${i}`} points={toPoints(l, PL)} fill="none" stroke="#38bdf8" strokeWidth={1.2} opacity={0.85} />
          ))}
          {marks.map((z, i) => (
            <AngleMark key={i} z={z} u={[1, 0]} v={[0, 1]} L={Lleft} proj={PL} />
          ))}
          {showD && (
            <g>
              <SvgArrow from={PL(z0)} to={PL(cadd(z0, [arrowLen, 0]))} color="#ef4444" />
              <SvgArrow from={PL(z0)} to={PL(cadd(z0, [0, arrowLen]))} color="#22c55e" />
              <circle cx={PL(z0)[0]} cy={PL(z0)[1]} r={3} fill="#facc15" />
            </g>
          )}
          <text x={-124} y={-88} className="fill-zinc-400 text-[11px] font-mono">z 平面</text>
        </svg>
        {/* w 平面 */}
        <svg viewBox={`${-W / 2} ${-H / 2 + 13} ${W} ${H}`} className="w-full select-none">
          {mappedV.map((l, i) => (
            <polyline key={`v${i}`} points={toPoints(l, fit.p)} fill="none" stroke="#f472b6" strokeWidth={1.2} opacity={0.85} />
          ))}
          {mappedH.map((l, i) => (
            <polyline key={`h${i}`} points={toPoints(l, fit.p)} fill="none" stroke="#38bdf8" strokeWidth={1.2} opacity={0.85} />
          ))}
          {marks.map((z, i) => {
            const d = df(z);
            const m = cabs(d);
            if (m < 1e-9) return null;
            const u: C = [d[0] / m, d[1] / m];
            const v: C = [-u[1], u[0]]; // i·u
            return <AngleMark key={i} z={f(z)} u={u} v={v} L={Lright} proj={fit.p} />;
          })}
          {showD && (
            <g>
              <SvgArrow from={fit.p(w0)} to={fit.p(cadd(w0, [d0[0] * arrowLen, d0[1] * arrowLen]))} color="#ef4444" />
              <SvgArrow from={fit.p(w0)} to={fit.p(cadd(w0, [-d0[1] * arrowLen, d0[0] * arrowLen]))} color="#22c55e" />
              <circle cx={fit.p(w0)[0]} cy={fit.p(w0)[1]} r={3} fill="#facc15" />
            </g>
          )}
          <text x={-W / 2 + 8} y={-H / 2 + 27} className="fill-zinc-400 text-[11px] font-mono">w 平面</text>
        </svg>
      </div>
    </VizPanel>
  );
}

/* ── 沙盒二：柯西积分的「均值」直觉 ─────────────────── */

const MFUNCS: { name: string; f: (z: C) => C; analytic: boolean }[] = [
  { name: "f(z) = z² + 1（解析）", f: (z) => cadd(cmul(z, z), [1, 0]), analytic: true },
  { name: "f(z) = z z̄ = |z|²（非解析）", f: (z) => [z[0] * z[0] + z[1] * z[1], 0], analytic: false },
];

function MeanValueSandbox() {
  const [x0, setX0] = useState(0.8);
  const [y0, setY0] = useState(0.4);
  const [R, setR] = useState(0.7);
  const [fi, setFi] = useState(0);
  const reset = () => { setX0(0.8); setY0(0.4); setR(0.7); setFi(0); };

  const { f, analytic } = MFUNCS[fi];
  const z0: C = [x0, y0];
  const fz0 = f(z0);

  // 高精度数值均值（对多项式而言梯形法在圆周上是指数精确的）
  const NUM = 240;
  let mre = 0, mim = 0;
  for (let k = 0; k < NUM; k++) {
    const th = (2 * Math.PI * k) / NUM;
    const w = f([x0 + R * Math.cos(th), y0 + R * Math.sin(th)]);
    mre += w[0];
    mim += w[1];
  }
  const mean: C = [mre / NUM, mim / NUM];
  const gap = cabs([mean[0] - fz0[0], mean[1] - fz0[1]]);

  // 展示用的采样点
  const NDOT = 36;
  const dotsZ: C[] = [];
  for (let k = 0; k < NDOT; k++) {
    const th = (2 * Math.PI * k) / NDOT;
    dotsZ.push([x0 + R * Math.cos(th), y0 + R * Math.sin(th)]);
  }
  const dotsW = dotsZ.map(f);

  // 左图固定投影，右图自适应
  const S = 48;
  const PL = (z: C): [number, number] => [z[0] * S, -z[1] * S];
  const W = 260, H = 230;
  const fit = makeFit([...dotsW, fz0, mean], W, H, 24);
  const pm = fit.p(mean);
  const pc = fit.p(fz0);

  return (
    <VizPanel
      title="圆周均值 vs 圆心值：解析函数把二者锁成相等"
      onReset={reset}
      controls={
        <>
          <div className="grid sm:grid-cols-3 gap-x-6 gap-y-2.5">
            <Slider label="圆心 x₀" value={x0} min={-1.2} max={1.2} step={0.05} onChange={setX0} format={(v) => v.toFixed(2)} />
            <Slider label="圆心 y₀" value={y0} min={-1.2} max={1.2} step={0.05} onChange={setY0} format={(v) => v.toFixed(2)} />
            <Slider label="半径 R" value={R} min={0.15} max={1.2} step={0.01} onChange={setR} format={(v) => v.toFixed(2)} />
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {MFUNCS.map((fn, i) => (
              <button key={fn.name} onClick={() => setFi(i)} className={`${fnBtn} ${i === fi ? activeRing : ""}`}>
                {fn.name}
              </button>
            ))}
          </div>
          <p className="text-xs font-mono text-zinc-500 pt-1">
            f(z₀) = {cfmt(fz0, 4)}　圆周均值 = {cfmt(mean, 4)}　差距 = {gap.toFixed(4)}
            {analytic ? "　✓ 任意 R 下都相等" : `　✗ 失效（恰好差 R² = ${(R * R).toFixed(4)}）`}
          </p>
        </>
      }
    >
      <div className="grid grid-cols-2">
        {/* z 平面：圆周与采样点 */}
        <svg viewBox="-120 -120 240 240" className="w-full select-none border-r border-zinc-200 dark:border-zinc-800">
          <g className="stroke-zinc-400 dark:stroke-zinc-600">
            <line x1={-120} y1={0} x2={120} y2={0} strokeWidth={1.2} />
            <line x1={0} y1={-120} x2={0} y2={120} strokeWidth={1.2} />
          </g>
          <circle cx={PL(z0)[0]} cy={PL(z0)[1]} r={R * S} fill="none" stroke="#818cf8" strokeWidth={1.6} />
          {dotsZ.map((z, i) => (
            <circle key={i} cx={PL(z)[0]} cy={PL(z)[1]} r={2} fill="#38bdf8" />
          ))}
          <circle cx={PL(z0)[0]} cy={PL(z0)[1]} r={3.5} fill="#facc15" />
          <text x={-112} y={-104} className="fill-zinc-400 text-[11px] font-mono">z 平面：圆周绕着 z₀</text>
        </svg>
        {/* w 平面：像点、圆心值、均值 */}
        <svg viewBox={`${-W / 2} ${-H / 2 + 13} ${W} ${H}`} className="w-full select-none">
          {dotsW.map((w, i) => {
            const p = fit.p(w);
            return <circle key={i} cx={p[0]} cy={p[1]} r={2} fill="#38bdf8" opacity={0.8} />;
          })}
          <circle cx={pc[0]} cy={pc[1]} r={4.5} fill="#facc15" />
          <g stroke="#f472b6" strokeWidth={2}>
            <line x1={pm[0] - 6} y1={pm[1] - 6} x2={pm[0] + 6} y2={pm[1] + 6} />
            <line x1={pm[0] - 6} y1={pm[1] + 6} x2={pm[0] + 6} y2={pm[1] - 6} />
          </g>
          <text x={-W / 2 + 8} y={-H / 2 + 27} className="fill-zinc-400 text-[11px] font-mono">
            w 平面：● f(z₀)　× 圆周均值
          </text>
        </svg>
      </div>
    </VizPanel>
  );
}

/* ── 页面正文 ─────────────────────────────────────── */

export default function ComplexAnalytic() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          把实变量换成复变量、导数定义原封不动照抄——
          <TeX math="f'(z_0)=\lim_{h\to 0}\frac{f(z_0+h)-f(z_0)}{h}" />——
          看起来只是换了个字母。但这里藏着一个决定性的差别：实轴上的 <TeX math="h" /> 只能从左右两个方向趋于
          0，而复平面上的 <TeX math="h" /> 可以从<b>任何方向</b>逼近。要求所有方向的极限都相等，
          是一个苛刻得多的条件。
        </p>
        <p>
          这份苛刻换来了实分析中不可想象的回报：复可导一次就自动无穷次可导、自动展开成幂级数，
          局部的一小块信息把整个函数<b>锁死</b>。这一页要建立的感觉就是这份「刚性」——
          以及驱动它的引擎：柯西积分公式。
        </p>
      </Section>

      <Section title="核心沙盒：网格弯了，直角不弯">
        <p>
          左边是 <TeX math="z" /> 平面上的一小块方格（粉色竖线、蓝色横线），右边是它在{" "}
          <TeX math="w=f(z)" /> 下的像。移动方块位置、切换函数，注意看：网格线被弯成了曲线，
          但每个交点处的黄色小直角标记<b>始终是 90°</b>。这就是保角性（共形性）——
          解析函数在每一点的局部行为只是「旋转 + 缩放」，绝不剪切、绝不压扁。
        </p>
        <ConformalSandbox />
        <p className="text-sm text-zinc-500">
          试试：打开「显示 f′(z₀)」，红绿两支小箭头是方块中心处的单位方向，右图是它们的像——
          两支箭被<b>同一个角度</b>旋转、被<b>同一个倍数</b>拉伸，这个角度和倍数正是{" "}
          arg f′ 和 |f′|。再切到 w = 1/z，把方块拖向原点附近，看局部放大率如何飙升。
        </p>
      </Section>

      <Section title="关键直觉：一条环环相扣的刚性链条">
        <p>
          复可导为什么这么强？把 <TeX math="f=u+iv" /> 拆开看：各方向极限一致，逼出柯西-黎曼方程{" "}
          <TeX math="u_x=v_y,\ u_y=-v_x" />。它说的是：<TeX math="f" /> 的雅可比矩阵形如{" "}
          <TeX math="\begin{bmatrix} a & -b \\ b & a \end{bmatrix}" />——而这恰好是「乘以复数{" "}
          <TeX math="a+bi" />」的矩阵。于是<b>解析 = 局部处处是旋转加缩放</b>，保角性立刻到手，
          这正是沙盒里那些不肯变形的小直角。
        </p>
        <p>
          链条继续往下走：局部旋转缩放的场没有「旋涡」和「源」，沿闭曲线的积分为零（柯西定理），
          由此得到柯西积分公式
          <TeX block math="f(z_0)=\frac{1}{2\pi i}\oint_{|z-z_0|=R}\frac{f(z)}{z-z_0}\,dz=\frac{1}{2\pi}\int_0^{2\pi} f(z_0+Re^{i\theta})\,d\theta ." />
          最右边那个式子就是<b>均值性质</b>：圆心的值等于圆周上的平均值。把公式里的{" "}
          <TeX math="\frac{1}{z-z_0}" /> 展成几何级数，还能直接得到幂级数展开——解析性。
          再往下就是恒同定理：两个解析函数只要在一串有极限点的点上相等，就<b>处处相等</b>。
        </p>
        <p>
          对比实函数你才能体会这有多反常：<TeX math="C^\infty" /> 的实函数可以用鼓包函数在一个小区间外
          随意改动，别处毫发无损——光滑性不传递信息。而解析函数是一张绷紧的膜：
          在任何一小块上按一下，整张膜都得跟着动。<b>复可导 ⇒ 柯西-黎曼 ⇒ 保角 ⇒
          均值性质 ⇒ 幂级数 ⇒ 局部决定整体</b>，一环扣一环。
        </p>
      </Section>

      <Section title="动手操作：均值性质的实证">
        <p>
          下面数值验证均值性质：黄点是 <TeX math="f(z_0)" />，粉色 × 是圆周上{" "}
          <TeX math="f" /> 值的平均。对解析的 <TeX math="f(z)=z^2+1" />，
          无论怎么拖动圆心和半径，× 都死死钉在黄点上——差距恒为 0。
          换成非解析的 <TeX math="f(z)=z\bar z=|z|^2" />，均值立刻漂移，而且恰好偏离{" "}
          <TeX math="R^2" />：半径越大，谎言越大。
        </p>
        <MeanValueSandbox />
        <p className="text-sm text-zinc-500">
          试试：选非解析的那个，慢慢把 R 从 0.15 拉到 1.2，看差距如何按 R² 增长。
          顺带一提：单独的 <TeX math="\bar z" /> 反而仍满足圆心均值——它的实虚部都是调和函数，
          而均值性质刻画的恰是调和性。所以这里选了 <TeX math="z\bar z" /> 这个连调和都不是的例子。
          解析比调和更强：解析函数的实部、虚部自动都调和。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="保角性为什么是复可导的直接推论？w = z² 在 z = 0 处却把角度翻倍（正实轴和正虚轴的 90° 被拉成 180°），矛盾吗？"
          hint="写出一阶近似 f(z) ≈ f(z₀) + f′(z₀)(z − z₀)，想想「乘以一个复数」对方向做了什么。保角性的成立需要什么前提？"
        >
          局部看，<TeX math="f(z)\approx f(z_0)+f'(z_0)(z-z_0)" />：过 <TeX math="z_0" /> 的任何曲线的切方向
          都被「乘以 <TeX math="f'(z_0)" />」——统一旋转 <TeX math="\arg f'(z_0)" />、统一缩放{" "}
          <TeX math="|f'(z_0)|" />。两条曲线各自转同一个角，夹角自然不变。
          但这套论证有个前提：<TeX math="f'(z_0)\neq 0" />，否则一阶项消失，主导项变成更高阶。
          <TeX math="w=z^2" /> 在 0 处恰好 <TeX math="f'(0)=0" />，主导项是二次项，辐角被乘以
          2——角度翻倍，不矛盾。这也解释了沙盒里为什么把方块挡在离原点有一段距离的地方。
        </Reveal>
        <Reveal
          question="只用「圆心值 = 圆周均值」和连续性，你能论证最大模原理吗：非常数解析函数的 |f| 不可能在区域内部取到最大值？"
          hint="假设 |f| 在内部点 z₀ 达到最大。均值是一堆模不超过 |f(z₀)| 的数的平均，什么时候平均值的模还能等于 |f(z₀)|？"
        >
          设 <TeX math="|f(z_0)|" /> 是内部最大值。对小圆周取均值：
          <TeX math="|f(z_0)|=\left|\tfrac{1}{2\pi}\int_0^{2\pi}f(z_0+Re^{i\theta})d\theta\right|\le\tfrac{1}{2\pi}\int_0^{2\pi}|f(z_0+Re^{i\theta})|\,d\theta\le |f(z_0)|." />
          两个不等号被迫全部取等：第二个取等逼出圆周上 <TeX math="|f|\equiv|f(z_0)|" />；
          第一个（三角不等式取等）逼出圆周上所有 <TeX math="f" /> 值辐角一致——模和辐角都定死，
          <TeX math="f" /> 在每个小圆周上恒为常数，从而在 <TeX math="z_0" /> 的邻域内是常数，
          再由恒同定理蔓延到整个区域。「平均值不可能比每个参与者都大」，这么朴素的一句话就是最大模原理的全部。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「复可导不就是两个实偏导存在嘛」">
          差得远。反例：<TeX math="f(z)=\bar z" />，即 <TeX math="u=x,\ v=-y" />，
          分量是最光滑不过的线性函数，但它<b>处处不复可导</b>：沿实轴方向差商极限是 1，
          沿虚轴方向是 -1，各方向不一致。实可微只要求存在一个线性近似；
          复可导额外要求这个线性近似是「乘复数」型的——柯西-黎曼方程{" "}
          <TeX math="u_x=v_y,\ u_y=-v_x" /> 正是这道额外的强约束（<TeX math="\bar z" /> 满足{" "}
          <TeX math="u_x=1\neq -1=v_y" />，第一条就挂了）。整个复分析的刚性全部来自这道约束。
        </Misconception>
        <Misconception wrong="「解析函数的模也可以在区域内部取到最大值」">
          不可能（除非是常数）——这是最大模原理。直觉看 <TeX math="f(z)=z^2" /> 在单位圆盘上：
          <TeX math="|f(z)|=|z|^2" />，从圆心的 0 一路单调爬升到边界的 1，最大值只在边界{" "}
          <TeX math="|z|=1" /> 上取到。原因就藏在均值性质里：内部每一点的值都是周围一圈的平均，
          而<b>平均值不可能严格大于每个参与平均的值</b>；一旦相等，函数就被逼成常数。
          解析函数的图景里没有「内部山峰」，山顶永远在边界上。
        </Misconception>
      </Section>

      <Section title="研究生难题精讲">
        <p>
          下面两道题串成一条经典的推理链：<b>柯西积分公式 → 柯西不等式 → 刘维尔定理 →
          代数基本定理</b>。第二题锻造武器，第一题用它一击制胜。建议先做第二题的顺序读，
          但按经典呈现顺序，我们先看那记著名的收官。
        </p>

        <p className="font-medium">
          题 1（用刘维尔定理证明代数基本定理）　设{" "}
          <TeX math="p(z)=a_nz^n+a_{n-1}z^{n-1}+\cdots+a_0" />，其中 <TeX math="a_n\neq 0" />、
          <TeX math="n\ge 1" />。证明：<TeX math="p" /> 在 <TeX math="\mathbb{C}" /> 中必有零点。
        </p>
        <Reveal
          question="先想思路：假如 p 处处非零，哪个函数会变得「好得过分」？"
          hint="没有零点意味着 1/p 是整函数。刘维尔定理还需要什么条件？在 |z| 很大时 |p(z)| 的主导项是谁？"
        >
          反证：若 <TeX math="p" /> 无零点，则 <TeX math="1/p" /> 是整函数。只要再证明它<b>有界</b>，
          刘维尔定理就逼它是常数——但 <TeX math="1/p" /> 显然不该是常数，矛盾。
          有界性的关键是远处的估计：<TeX math="|z|" /> 很大时，最高次项 <TeX math="a_nz^n" />{" "}
          压倒其余所有项，所以 <TeX math="|p(z)|\to\infty" />，从而 <TeX math="|1/p|\to 0" />；
          近处则靠紧性。剩下的只是把「压倒」写成不等式。
        </Reveal>
        <Reveal
          question="完整证明（点开对照你写的估计）"
        >
          <p>
            反证，设 <TeX math="p(z)\neq 0" /> 对一切 <TeX math="z\in\mathbb C" /> 成立，
            则 <TeX math="g:=1/p" /> 是整函数。
          </p>
          <p>
            <b>第一步：远处的下界估计。</b>记 <TeX math="C:=|a_{n-1}|+\cdots+|a_1|+|a_0|" />。
            当 <TeX math="|z|\ge 1" /> 时，对每个 <TeX math="k\le n-1" /> 有{" "}
            <TeX math="|z|^k\le |z|^{n-1}" />，于是由三角不等式
            <TeX block math="|p(z)|\ \ge\ |a_n||z|^n-\sum_{k=0}^{n-1}|a_k||z|^k\ \ge\ |a_n||z|^n-C|z|^{n-1}\ =\ |z|^{n-1}\big(|a_n||z|-C\big)." />
            取 <TeX math="R_0:=\max\!\left(1,\ \tfrac{2C}{|a_n|}\right)" />。当{" "}
            <TeX math="|z|\ge R_0" /> 时 <TeX math="|a_n||z|-C\ge \tfrac{1}{2}|a_n||z|" />，故
            <TeX block math="|p(z)|\ \ge\ \tfrac{1}{2}|a_n||z|^n\qquad(|z|\ge R_0)," />
            由 <TeX math="n\ge 1" /> 知 <TeX math="|z|\to\infty" /> 时 <TeX math="|p(z)|\to\infty" />，且
            <TeX block math="|g(z)|=\frac{1}{|p(z)|}\ \le\ \frac{2}{|a_n|\,|z|^n}\ \le\ \frac{2}{|a_n|R_0^{\,n}}\qquad(|z|\ge R_0)." />
          </p>
          <p>
            <b>第二步：近处的有界性。</b>闭圆盘 <TeX math="\overline{D}(0,R_0)" /> 是紧集，
            <TeX math="|p|" /> 连续且无零点，故在其上取到正的最小值{" "}
            <TeX math="m>0" />，于是 <TeX math="|g|\le 1/m" /> 于此圆盘上。
          </p>
          <p>
            <b>第三步：收口。</b>两段合起来，<TeX math="g" /> 是有界整函数，由刘维尔定理（见题 2）{" "}
            <TeX math="g" /> 为常数，故 <TeX math="p" /> 为常数。但第一步已证{" "}
            <TeX math="|z|\to\infty" /> 时 <TeX math="|p(z)|\to\infty" />，常数函数做不到，矛盾。
            所以 <TeX math="p" /> 必有零点。再对 <TeX math="p(z)/(z-z_1)" /> 归纳，
            即得 <TeX math="n" /> 次多项式恰有 <TeX math="n" /> 个根（计重数）。∎
          </p>
        </Reveal>

        <p className="font-medium pt-2">
          题 2（用柯西积分公式证明刘维尔定理）　设 <TeX math="f" /> 是整函数，且存在{" "}
          <TeX math="M>0" /> 使 <TeX math="|f(z)|\le M" /> 对一切 <TeX math="z" /> 成立。证明：
          <TeX math="f" /> 为常数。
        </p>
        <Reveal
          question="先想思路：想证 f 是常数，最顺手的路是证什么恒等于零？柯西积分公式能给出关于 f′ 的什么信息？"
          hint="把柯西积分公式对 z₀ 求导，得到 f′(z₀) 的积分表示；然后用「积分的模 ≤ 最大模 × 弧长」粗暴估计。整函数的好处：半径 R 想取多大取多大。"
        >
          目标转化为 <TeX math="f'\equiv 0" />。柯西积分公式把 <TeX math="f'(z_0)" /> 表示成圆周{" "}
          <TeX math="|z-z_0|=R" /> 上的积分，被积函数分母里有 <TeX math="(z-z_0)^2=R^2" /> 级别的量，
          估计出来是 <TeX math="|f'(z_0)|\le M/R" />。妙处在于 <TeX math="f" /> 是<b>整</b>函数：
          这个不等式对<b>任意大</b>的 <TeX math="R" /> 都成立，令 <TeX math="R\to\infty" />{" "}
          即得 <TeX math="f'(z_0)=0" />。
        </Reveal>
        <Reveal
          question="完整证明（含柯西不等式的推导）"
        >
          <p>
            <b>第一步：f′ 的积分表示。</b>对任意 <TeX math="z_0" /> 和 <TeX math="R>0" />，
            柯西积分公式给出 <TeX math="f(w)=\frac{1}{2\pi i}\oint_{|z-z_0|=R}\frac{f(z)}{z-w}\,dz" />（
            <TeX math="w" /> 在圆内）。被积函数关于 <TeX math="w" /> 解析、其 <TeX math="w" />-偏导在积分曲线上
            连续，可在积分号下求导，得
            <TeX block math="f'(z_0)=\frac{1}{2\pi i}\oint_{|z-z_0|=R}\frac{f(z)}{(z-z_0)^2}\,dz." />
          </p>
          <p>
            <b>第二步：柯西不等式。</b>参数化 <TeX math="z=z_0+Re^{i\theta}" />，则{" "}
            <TeX math="dz=iRe^{i\theta}d\theta" />、<TeX math="(z-z_0)^2=R^2e^{2i\theta}" />，代入得
            <TeX block math="f'(z_0)=\frac{1}{2\pi R}\int_0^{2\pi} f\!\left(z_0+Re^{i\theta}\right)e^{-i\theta}\,d\theta," />
            取模并用 <TeX math="|f|\le M" />：
            <TeX block math="|f'(z_0)|\ \le\ \frac{1}{2\pi R}\int_0^{2\pi} M\,d\theta\ =\ \frac{M}{R}." />
            这是柯西不等式 <TeX math="|f^{(k)}(z_0)|\le k!\,M/R^k" /> 的 <TeX math="k=1" /> 情形。
          </p>
          <p>
            <b>第三步：令 R → ∞。</b>因 <TeX math="f" /> 是整函数，上式对<b>一切</b>{" "}
            <TeX math="R>0" /> 成立，而 <TeX math="M" /> 与 <TeX math="R" /> 无关，令{" "}
            <TeX math="R\to\infty" /> 得 <TeX math="f'(z_0)=0" />。<TeX math="z_0" /> 任意，故{" "}
            <TeX math="f'\equiv 0" /> 于连通的 <TeX math="\mathbb{C}" /> 上，<TeX math="f" /> 为常数。∎
          </p>
          <p>
            注意整条链的动力来源：柯西积分公式说「圆心的信息被圆周控制」，把圆吹到无穷大，
            远方的有界性就掐灭了每一点的导数——这是「局部被整体锁死」的又一次体现。
            接上题 1，链条完整：<b>柯西公式 → 柯西不等式 → 刘维尔 → 代数基本定理</b>。
            一条纯分析的路，走到了纯代数的圣杯。
          </p>
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              设整函数 <TeX math="f" /> 满足 <TeX math="|f(z)|\le 3+\sqrt{|z|}" /> 对一切{" "}
              <TeX math="z" /> 成立。关于 <TeX math="f" /> 能下什么结论？
            </>
          }
          options={[
            {
              text: "f 必为常数",
              correct: true,
              explain: (
                <>
                  用柯西不等式：<TeX math="|f'(z_0)|\le \max_{|z-z_0|=R}|f|/R\le (3+\sqrt{|z_0|+R})/R\to 0" />
                  （<TeX math="R\to\infty" />），故 <TeX math="f'\equiv 0" />。次线性增长的整函数逃不出刘维尔的手心——
                  一般地，增长阶 <TeX math="O(|z|^k)" /> 的整函数必是次数不超过 k 的多项式。
                </>
              ),
            },
            {
              text: "f 是一次多项式 az+b",
              correct: false,
              explain: (
                <>
                  非常数的一次多项式满足 <TeX math="|az+b|\sim|a||z|" />，增长是线性的，
                  早就超过了 <TeX math="3+\sqrt{|z|}" /> 的次线性界。界比线性慢，连一次项都养不起。
                </>
              ),
            },
            {
              text: "只能说 f 有界，无更多信息",
              correct: false,
              explain: (
                <>
                  信息多得很：柯西不等式把增长界直接换算成导数界。事实上结论比「有界」强——f 干脆是常数。
                  这正是刚性：对整函数，连「允许缓慢增长」这点自由都会被没收。
                </>
              ),
            },
          ]}
        />
        <Quiz
          question={
            <>
              <TeX math="f,\ g" /> 在连通开域 <TeX math="D" /> 上解析，且在一列互异点{" "}
              <TeX math="z_n\to z^*\in D" /> 上 <TeX math="f(z_n)=g(z_n)" />。能得出什么？
            </>
          }
          options={[
            {
              text: "f ≡ g 于整个 D",
              correct: true,
              explain: (
                <>
                  恒同定理：<TeX math="h=f-g" /> 的零点集在 <TeX math="D" /> 内部有极限点 <TeX math="z^*" />，
                  幂级数逐项分析可证 h 在 <TeX math="z^*" /> 的邻域恒为零，再由连通性蔓延至整个 D。
                  关键前提是 <TeX math="z^*\in D" />（极限点在域的内部）。
                </>
              ),
            },
            {
              text: "只能保证在 z* 的某个小邻域内 f = g",
              correct: false,
              explain: (
                <>
                  局部相等会自动蔓延：零点集既是闭的（连续性）又是开的（幂级数论证），
                  在连通域上非空的开闭子集就是全集。解析函数没有「只在局部听话」的选项——这正是刚性。
                </>
              ),
            },
            {
              text: "不一定，比如光滑函数可以在一列点上相等而整体不同",
              correct: false,
              explain: (
                <>
                  对实 <TeX math="C^\infty" /> 函数确实如此（如 <TeX math="e^{-1/x^2}" /> 型的鼓包函数与
                  0 在负半轴上处处相等），但解析函数没有这种自由。这道题的全部意义就在于区分这两个世界。
                </>
              ),
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          刚性不是终点，而是复分析全部深水区的入场券：把柯西公式用在环形区域上，就得到洛朗级数与
          <b>留数定理</b>——奇点附近的行为浓缩成一个系数，闭曲线积分变成加法；把「局部旋转缩放」
          推到极致，就是<b>黎曼映射定理</b>——任何单连通真子域都能共形地变成单位圆盘；
          而「局部决定整体」沿着路径不断续接，就是<b>解析延拓</b>，黎曼 ζ 函数与整个解析数论由此而生。
          你在本页看到的每一个小直角，都是这些大定理的种子。
        </p>
      </Section>
    </>
  );
}
