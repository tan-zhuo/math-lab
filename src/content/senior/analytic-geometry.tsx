import { useEffect, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

// ── 沙盒一：撒点验证「距离规则」 ─────────────────────────────

type Rule = "circle" | "ellipse" | "hyperbola" | "parabola";

// 世界坐标：x ∈ [-4, 4]，y ∈ [-2.5, 2.5]；1 单位 = 80px
const SC = 80;
const W = 640;
const H = 400;
const toX = (x: number) => W / 2 + x * SC;
const toY = (y: number) => H / 2 - y * SC;

const CIRCLE_R = 2;
const ELL_A = 2.2;
const HYP_A = 1.2;
const HYP_C = 2.0;
const PAR_D = 0.8; // 焦点 (0, 0.8)，准线 y = -0.8

/** 点 (x,y) 距离「规则」有多远（0 表示恰好守规则） */
function ruleError(rule: Rule, cEll: number, x: number, y: number): number {
  switch (rule) {
    case "circle":
      return Math.abs(Math.hypot(x, y) - CIRCLE_R);
    case "ellipse": {
      const d1 = Math.hypot(x - cEll, y);
      const d2 = Math.hypot(x + cEll, y);
      return Math.abs(d1 + d2 - 2 * ELL_A);
    }
    case "hyperbola": {
      const d1 = Math.hypot(x - HYP_C, y);
      const d2 = Math.hypot(x + HYP_C, y);
      return Math.abs(Math.abs(d1 - d2) - 2 * HYP_A);
    }
    case "parabola": {
      const dF = Math.hypot(x, y - PAR_D);
      const dL = Math.abs(y + PAR_D);
      return Math.abs(dF - dL);
    }
  }
}

/** 曲线的「真身」，作为叠加显示的 SVG path（双曲线有两条分支） */
function truePaths(rule: Rule, cEll: number): string[] {
  const pts = (f: (t: number) => [number, number], t0: number, t1: number) => {
    let d = "";
    const n = 120;
    for (let i = 0; i <= n; i++) {
      const [x, y] = f(t0 + ((t1 - t0) * i) / n);
      d += `${i ? "L" : "M"}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`;
    }
    return d;
  };
  switch (rule) {
    case "circle":
      return [pts((t) => [CIRCLE_R * Math.cos(t), CIRCLE_R * Math.sin(t)], 0, Math.PI * 2)];
    case "ellipse": {
      const b = Math.sqrt(Math.max(ELL_A * ELL_A - cEll * cEll, 0.0001));
      return [pts((t) => [ELL_A * Math.cos(t), b * Math.sin(t)], 0, Math.PI * 2)];
    }
    case "hyperbola": {
      const b = Math.sqrt(HYP_C * HYP_C - HYP_A * HYP_A);
      const T = Math.acosh(4.2 / HYP_A);
      return [
        pts((t) => [HYP_A * Math.cosh(t), b * Math.sinh(t)], -T, T),
        pts((t) => [-HYP_A * Math.cosh(t), b * Math.sinh(t)], -T, T),
      ];
    }
    case "parabola":
      return [pts((t) => [t, (t * t) / (4 * PAR_D)], -2.9, 2.9)];
  }
}

const RULE_INFO: { key: Rule; name: string; rule: string }[] = [
  { key: "circle", name: "圆", rule: "到定点的距离 = r" },
  { key: "ellipse", name: "椭圆", rule: "到两定点距离之和 = 2a" },
  { key: "hyperbola", name: "双曲线", rule: "到两定点距离之差 = ±2a" },
  { key: "parabola", name: "抛物线", rule: "到定点 = 到定直线" },
];

function RuleScatterSandbox() {
  const [rule, setRule] = useState<Rule>("circle");
  const [cEll, setCEll] = useState(1.6); // 椭圆的焦距 c
  const [playing, setPlaying] = useState(false);
  const [showEq, setShowEq] = useState(false);
  const [hits, setHits] = useState<{ x: number; y: number }[]>([]);
  const [misses, setMisses] = useState<{ x: number; y: number }[]>([]);
  const raf = useRef(0);

  const clearPoints = () => {
    setHits([]);
    setMisses([]);
  };

  useEffect(() => {
    if (!playing) return;
    const step = () => {
      const newHits: { x: number; y: number }[] = [];
      const newMisses: { x: number; y: number }[] = [];
      // 每帧随机试探 120 个点，误差小于 0.07 的算「守规则」
      for (let i = 0; i < 120; i++) {
        const x = (Math.random() - 0.5) * 8;
        const y = (Math.random() - 0.5) * 5;
        if (ruleError(rule, cEll, x, y) < 0.07) newHits.push({ x, y });
        else if (newMisses.length < 25) newMisses.push({ x, y });
      }
      setMisses((m) => [...m, ...newMisses].slice(-80));
      setHits((h) => {
        const next = [...h, ...newHits];
        if (next.length >= 400) {
          setPlaying(false);
          return next.slice(0, 400);
        }
        return next;
      });
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [playing, rule, cEll]);

  const reset = () => {
    setPlaying(false);
    setShowEq(false);
    setRule("circle");
    setCEll(1.6);
    clearPoints();
  };

  const pickRule = (r: Rule) => {
    setRule(r);
    clearPoints();
  };

  const ellB = Math.sqrt(Math.max(ELL_A * ELL_A - cEll * cEll, 0.0001));
  const eq: Record<Rule, string> = {
    circle: "x^2 + y^2 = 2^2",
    ellipse: `\\frac{x^2}{${ELL_A}^2} + \\frac{y^2}{${ellB.toFixed(2)}^2} = 1`,
    hyperbola: "\\frac{x^2}{1.2^2} - \\frac{y^2}{1.6^2} = 1",
    parabola: "x^2 = 3.2\\,y",
  };

  // 定点（焦点）与定直线
  const foci: [number, number][] =
    rule === "circle"
      ? [[0, 0]]
      : rule === "ellipse"
        ? [[cEll, 0], [-cEll, 0]]
        : rule === "hyperbola"
          ? [[HYP_C, 0], [-HYP_C, 0]]
          : [[0, PAR_D]];

  return (
    <VizPanel
      title="选一条规则，按 ▶ 撒点：守规则的点会亮起来"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            {RULE_INFO.map((r) => (
              <button
                key={r.key}
                onClick={() => pickRule(r.key)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs text-left transition-colors ${
                  rule === r.key
                    ? "border-indigo-400 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                    : "border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-indigo-400"
                }`}
              >
                <span className="font-bold">{r.name}</span>
                <span className="ml-1.5 font-mono">{r.rule}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setPlaying((v) => !v)}
              className="px-3 py-1 rounded-lg border border-amber-400/60 bg-amber-500/10 text-amber-700 dark:text-amber-400 text-sm hover:bg-amber-500/20 transition-colors"
            >
              {playing ? "暂停" : "▶ 撒点"}
            </button>
            <button
              onClick={() => setShowEq((v) => !v)}
              className="px-3 py-1 rounded-lg border border-sky-400/60 bg-sky-500/10 text-sky-700 dark:text-sky-400 text-sm hover:bg-sky-500/20 transition-colors"
            >
              {showEq ? "隐藏方程" : "显示方程与真身"}
            </button>
            <span className="text-xs text-zinc-500">
              已找到守规则的点：<span className="font-mono">{hits.length}</span> / 400
            </span>
          </div>
          {rule === "ellipse" && (
            <Slider
              label="焦距 c"
              value={cEll}
              min={0}
              max={2}
              step={0.05}
              onChange={(v) => {
                setCEll(v);
                clearPoints();
              }}
              format={(v) => v.toFixed(2)}
            />
          )}
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {/* 坐标轴 */}
        <line x1={0} y1={H / 2} x2={W} y2={H / 2} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
        <line x1={W / 2} y1={0} x2={W / 2} y2={H} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />

        {/* 抛物线的准线 */}
        {rule === "parabola" && (
          <>
            <line x1={0} y1={toY(-PAR_D)} x2={W} y2={toY(-PAR_D)} stroke="#34d399" strokeWidth={1.5} strokeDasharray="6 4" />
            <text x={12} y={toY(-PAR_D) - 6} className="fill-emerald-500 text-[11px] font-mono">
              准线 y = −0.8
            </text>
          </>
        )}

        {/* 试探失败的点（灰，淡） */}
        {misses.map((p, i) => (
          <circle
            key={`m${i}`}
            cx={toX(p.x)}
            cy={toY(p.y)}
            r={2}
            className="fill-zinc-400 dark:fill-zinc-600"
            opacity={0.15 + (0.4 * i) / Math.max(misses.length, 1)}
          />
        ))}
        {/* 守规则的点（亮起） */}
        {hits.map((p, i) => (
          <circle key={`h${i}`} cx={toX(p.x)} cy={toY(p.y)} r={2.6} fill="#facc15" opacity={0.9} />
        ))}

        {/* 曲线真身 */}
        {showEq &&
          truePaths(rule, cEll).map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#818cf8" strokeWidth={2} opacity={0.8} />
          ))}

        {/* 定点（焦点） */}
        {foci.map(([fx, fy], i) => (
          <g key={`f${i}`}>
            <circle cx={toX(fx)} cy={toY(fy)} r={5} fill="#f472b6" />
            <text x={toX(fx)} y={toY(fy) + 20} textAnchor="middle" className="fill-pink-500 text-[11px] font-mono">
              {rule === "circle" ? "定点" : rule === "parabola" ? "焦点" : `F${i + 1}`}
            </text>
          </g>
        ))}
      </svg>
      {showEq && (
        <div className="px-4 py-2 text-center border-t border-zinc-200 dark:border-zinc-800">
          <TeX math={eq[rule]} />
        </div>
      )}
    </VizPanel>
  );
}

// ── 沙盒二：圆的方程解剖 ─────────────────────────────────────

function CircleAnatomySandbox() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(0.5);
  const [r, setR] = useState(2);
  const [deg, setDeg] = useState(40);
  const reset = () => {
    setA(1);
    setB(0.5);
    setR(2);
    setDeg(40);
  };

  // 世界坐标：1 单位 = 40px，中心 (280, 200)
  const S = 40;
  const cx = (x: number) => 280 + x * S;
  const cy = (y: number) => 200 - y * S;

  const th = (deg * Math.PI) / 180;
  const px = a + r * Math.cos(th);
  const py = b + r * Math.sin(th);
  const dx = px - a;
  const dy = py - b;

  const sh = (v: number, sym: string) =>
    Math.abs(v) < 0.05 ? sym : v > 0 ? `(${sym} - ${v.toFixed(1)})` : `(${sym} + ${(-v).toFixed(1)})`;

  const grid: number[] = [];
  for (let i = -6; i <= 6; i++) grid.push(i);

  return (
    <VizPanel
      title="拖三个滑块，看方程的每个零件各管什么"
      onReset={reset}
      controls={
        <>
          <Slider label="圆心横坐标 a" value={a} min={-3} max={3} step={0.1} onChange={setA} format={(v) => v.toFixed(1)} />
          <Slider label="圆心纵坐标 b" value={b} min={-2} max={2} step={0.1} onChange={setB} format={(v) => v.toFixed(1)} />
          <Slider label="半径 r" value={r} min={0.5} max={3} step={0.1} onChange={setR} format={(v) => v.toFixed(1)} />
          <Slider label="圆上的点 P" value={deg} min={0} max={360} step={1} onChange={setDeg} format={(v) => `${v}°`} />
        </>
      }
    >
      <svg viewBox="0 0 560 400" className="w-full">
        {/* 网格与坐标轴 */}
        {grid.map((i) => (
          <g key={i}>
            <line x1={cx(i)} y1={0} x2={cx(i)} y2={400} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={i === 0 ? 0 : 0.5} />
            <line x1={0} y1={cy(i)} x2={560} y2={cy(i)} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={i === 0 ? 0 : 0.5} />
          </g>
        ))}
        <line x1={0} y1={cy(0)} x2={560} y2={cy(0)} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} />
        <line x1={cx(0)} y1={0} x2={cx(0)} y2={400} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} />

        {/* 圆本体 */}
        <circle cx={cx(a)} cy={cy(b)} r={r * S} fill="none" stroke="#818cf8" strokeWidth={2.5} />

        {/* 直角三角形：横腿(x−a)、竖腿(y−b)、斜边 r */}
        <line x1={cx(a)} y1={cy(b)} x2={cx(px)} y2={cy(b)} stroke="#38bdf8" strokeWidth={3.5} strokeLinecap="round" />
        <line x1={cx(px)} y1={cy(b)} x2={cx(px)} y2={cy(py)} stroke="#f472b6" strokeWidth={3.5} strokeLinecap="round" />
        <line x1={cx(a)} y1={cy(b)} x2={cx(px)} y2={cy(py)} stroke="#facc15" strokeWidth={2.5} />
        {/* 直角标记 */}
        <rect
          x={cx(px) - (dx >= 0 ? 9 : 0)}
          y={cy(b) - (dy >= 0 ? 9 : 0)}
          width={9}
          height={9}
          fill="none"
          className="stroke-zinc-400 dark:stroke-zinc-500"
          strokeWidth={1}
        />

        {/* 圆心与 P 点 */}
        <circle cx={cx(a)} cy={cy(b)} r={4.5} fill="#818cf8" />
        <text x={cx(a) - 8} y={cy(b) - 10} textAnchor="end" className="fill-indigo-400 text-[11px] font-mono">
          ({a.toFixed(1)}, {b.toFixed(1)})
        </text>
        <circle cx={cx(px)} cy={cy(py)} r={5} fill="#facc15" />
        <text x={cx(px) + 10} y={cy(py) - 8} className="fill-yellow-500 text-[11px] font-bold">
          P ({px.toFixed(1)}, {py.toFixed(1)})
        </text>

        {/* 三边标签 */}
        <text x={cx(a + dx / 2)} y={cy(b) + (dy >= 0 ? 16 : -8)} textAnchor="middle" className="fill-sky-500 text-[11px] font-mono">
          x−a = {dx.toFixed(1)}
        </text>
        <text x={cx(px) + (dx >= 0 ? 8 : -8)} y={cy(b + dy / 2) + 4} textAnchor={dx >= 0 ? "start" : "end"} className="fill-pink-500 text-[11px] font-mono">
          y−b = {dy.toFixed(1)}
        </text>
        <text x={cx(a + dx / 2) - 10} y={cy(b + dy / 2) - 8} textAnchor="end" className="fill-yellow-500 text-[11px] font-mono">
          r = {r.toFixed(1)}
        </text>
      </svg>
      <div className="px-4 py-2 text-center border-t border-zinc-200 dark:border-zinc-800 space-y-1">
        <TeX math={`${sh(a, "x")}^2 + ${sh(b, "y")}^2 = ${r.toFixed(1)}^2`} />
        <div className="text-xs text-zinc-500 font-mono">
          验证 P 点：({dx.toFixed(1)})² + ({dy.toFixed(1)})² = {(dx * dx + dy * dy).toFixed(2)} ≈ {(r * r).toFixed(2)} = r² ✓
        </div>
      </div>
    </VizPanel>
  );
}

// ── 正文 ─────────────────────────────────────────────────────

export default function AnalyticGeometry() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          古希腊人研究圆和椭圆，全靠尺规作图和几何证明——每条曲线都要单独发明一套技巧，累得很。
          直到笛卡尔想到一个主意：<b>给平面上每个点发一个「门牌号」（坐标）</b>，
          几何图形就变成了一堆数字之间的关系，可以用代数来算。
        </p>
        <p>
          这就是解析几何：<b>曲线不再靠「画」，而是靠「写」</b>——写下一条规则，
          所有守规则的点自动排成那条曲线。学会这一招，圆、椭圆、双曲线、抛物线就不再是四个孤立的图形，
          而是同一句话的四种说法。
        </p>
      </Section>

      <Section title="核心沙盒：曲线 = 守规则的点的集合">
        <p>
          下面的平面上撒满了随机试探的点。每个点都会被问同一个问题：<b>「你守规则吗？」</b>
          守规则的亮成黄色，不守的灰掉消失。注意看：我们从没有「画」过任何曲线——
          曲线是守规则的点<b>自己聚出来</b>的。
        </p>
        <RuleScatterSandbox />
        <p className="text-sm text-zinc-500">
          试试：四条规则轮流撒一遍，再点「显示方程与真身」对答案。切到椭圆模式，把焦距 c 拖到
          0——两个焦点重合，椭圆变回了什么？再拖到 2，看圆被两个焦点「拉开」。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          <b>曲线 = 满足某条距离规则的所有点；方程 = 用坐标写下的那条规则。</b>
          比如圆的规则是「到定点的距离等于 r」，把「距离」用坐标写出来（勾股定理），就是{" "}
          <TeX math="\sqrt{x^2+y^2}=r" />，两边平方得 <TeX math="x^2+y^2=r^2" />。
          方程不是曲线的「附属品」，它<b>就是</b>规则本身的代数写法。
        </p>
        <p>
          反过来也成立：判断一个点在不在曲线上，不用画图，把坐标代入方程算一下就行——
          等式成立就在，等式不成立就不在。<b>几何问题从此可以「算」出来</b>，这是解析几何全部的威力。
        </p>
        <p>
          四条曲线的规则只差一个词：距离<b>等于</b>定值（圆）、距离<b>之和</b>是定值（椭圆）、
          距离<b>之差</b>是定值（双曲线）、到点与到线的距离<b>相等</b>（抛物线）。
          改一个词，形状就完全不同——这就是「圆锥曲线是一家」的原因。
        </p>
      </Section>

      <Section title="动手操作：解剖圆的方程">
        <p>
          <TeX math="(x-a)^2 + (y-b)^2 = r^2" /> 里三个字母各管一件事：a、b 决定圆心在哪，r
          决定圆多大。更妙的是，从圆心到圆上任意一点 P 画一个直角三角形，横腿就是{" "}
          <TeX math="x-a" />，竖腿就是 <TeX math="y-b" />，斜边就是 r——
          <b>圆的方程就是勾股定理换了身衣服</b>。
        </p>
        <CircleAnatomySandbox />
        <p className="text-sm text-zinc-500">
          试试：拖动 a、b，方程里的数字跟着圆心走；拖动「圆上的点
          P」转一整圈，三角形不停变形，但下面的验证式永远成立——这就是「P 守规则」的意思。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="椭圆规则里要求 2a 大于两焦点的距离 2c。如果 2a 恰好等于 2c，「椭圆」会变成什么？"
          hint="想象一个点 P，它到 F1、F2 的距离之和恰好等于 F1F2 本身的长度。P 能跑到哪里去？"
        >
          三角形两边之和大于第三边——除非「三角形」压扁成一条线。距离和恰好等于 2c 时，P
          只能落在<b>两焦点之间的线段上</b>：椭圆退化成一条线段。这也解释了为什么沙盒里 c
          最大只能拖到接近 a：焦点拉得越开，椭圆被压得越扁，压到极限就没了。
        </Reveal>
        <Reveal
          question="方程 x² + y² = 0 表示的图形是什么？x² + y² = −1 呢？"
          hint="别急着背结论，回到规则本身：哪些点的坐标能让等式成立？"
        >
          <TeX math="x^2+y^2=0" /> 只有 x=0 且 y=0 才成立，所以图形是<b>一个点</b>（原点）——
          半径为 0 的「圆」。而 <TeX math="x^2+y^2=-1" /> 没有任何实数坐标能满足，图形是<b>空集</b>。
          方程是规则，守规则的点有多少，图形就有多大——可以是一条曲线、一个点，也可以什么都没有。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「椭圆就是压扁的圆，随便怎么压都行」">
          随便压出来的蛋形不是椭圆。椭圆有严格的身份证：<b>到两个焦点的距离之和必须处处相等</b>。
          经典反例是「两钉一线」画椭圆：在纸上钉两颗钉子（焦点），套一根定长的线，
          笔绷紧线转一圈——线长不变就是「距离和恒定」，画出来的才是椭圆。
          你徒手压扁一个圆，不同位置的「距离和」各不相同，那只是个像椭圆的蛋。
        </Misconception>
        <Misconception wrong="「x² + y² = r² 里的 r² 只是个记号，写成 r 也没差」">
          r² 一点也不巧合，它是勾股定理的斜边平方。规则「到原点距离 = r」写成坐标是{" "}
          <TeX math="\sqrt{x^2+y^2}=r" />，平方后才得到 <TeX math="x^2+y^2=r^2" />。
          如果把右边写成 r，比如 <TeX math="x^2+y^2=5" /> 的半径不是 5 而是{" "}
          <TeX math="\sqrt{5}\approx 2.24" />——考试里最常见的失分点就在这。
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              圆的方程是 <TeX math="(x-3)^2 + (y+2)^2 = 16" />，它的圆心和半径是？
            </>
          }
          options={[
            {
              text: "圆心 (3, −2)，半径 4",
              correct: true,
              explain: "y+2 = y−(−2)，所以圆心纵坐标是 −2；右边 16 = 4²，半径是 4 不是 16。",
            },
            {
              text: "圆心 (3, 2)，半径 4",
              correct: false,
              explain: "注意符号：方程里是 (y+2)²，即 (y−(−2))²，圆心纵坐标是 −2。",
            },
            {
              text: "圆心 (3, −2)，半径 16",
              correct: false,
              explain: "16 是 r²，半径 r = √16 = 4。方程右边永远是「半径的平方」。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              点 (3, 4) 和曲线 <TeX math="x^2 + y^2 = 25" /> 的关系是？
            </>
          }
          options={[
            {
              text: "在曲线上",
              correct: true,
              explain: "代入验证：3² + 4² = 9 + 16 = 25，等式成立，点守规则——不用画图就能断定。",
            },
            {
              text: "在曲线内部",
              correct: false,
              explain: "内部的点满足 x²+y²<25，但 3²+4² 恰好等于 25，点正好踩在圆上。",
            },
            {
              text: "无法判断，得画图看",
              correct: false,
              explain: "解析几何的意义正在于此：把坐标代入方程即可判断，完全不需要画图。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          你已经用坐标驯服了平面里的曲线。往回看，这一切建立在<b>勾股定理</b>（距离公式的来源）和
          <b>函数变换</b>（(x−a) 的平移味道你应该很熟）之上。往前看，把坐标从 (x, y) 扩到 (x, y,
          z)，同一套「用代数算几何」的思路就进入三维——<b>空间向量</b>会接过接力棒，
          距离、角度、平面和直线，全都变成可以计算的东西。
        </p>
      </Section>
    </>
  );
}
