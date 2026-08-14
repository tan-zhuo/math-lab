import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

const DEG = Math.PI / 180;

/** 2D 数学坐标 → SVG 坐标的箭头 */
function Arrow({
  to,
  color,
  width = 3,
  toSvg,
  opacity = 1,
}: {
  to: [number, number];
  color: string;
  width?: number;
  toSvg: (p: [number, number]) => [number, number];
  opacity?: number;
}) {
  const [x1, y1] = toSvg([0, 0]);
  const [x2, y2] = toSvg(to);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return null;
  const ux = dx / len;
  const uy = dy / len;
  const head = Math.min(11, len * 0.5);
  return (
    <g opacity={opacity}>
      <line x1={x1} y1={y1} x2={x2 - ux * head * 0.8} y2={y2 - uy * head * 0.8} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <polygon
        points={`${x2},${y2} ${x2 - ux * head - uy * head * 0.45},${y2 - uy * head + ux * head * 0.45} ${x2 - ux * head + uy * head * 0.45},${y2 - uy * head - ux * head * 0.45}`}
        fill={color}
      />
    </g>
  );
}

/** 沙盒一：半圆里的 AM-GM —— 半径是算术平均，垂线是几何平均 */
function SemicircleSandbox() {
  const [a, setA] = useState(1.5);
  const [b, setB] = useState(5);
  const [showHM, setShowHM] = useState(false);
  const reset = () => {
    setA(1.5);
    setB(5);
    setShowHM(false);
  };

  const am = (a + b) / 2;
  const gm = Math.sqrt(a * b);
  const hm = (2 * a * b) / (a + b);
  const equal = Math.abs(a - b) < 0.06;

  const scale = 33;
  const baseY = 208;
  const midX = 210;
  const x0 = midX - ((a + b) * scale) / 2; // 直径左端 A
  const xD = x0 + a * scale; // 分点 D
  const xB = x0 + (a + b) * scale; // 直径右端 B
  const cy = baseY - gm * scale; // 圆周上的点 C
  const topY = baseY - am * scale; // 圆最高点

  // 从 D 向半径 OC 作垂线，垂足 F；线段 CF 的长度恰是调和平均
  const ocx = xD - midX;
  const ocy = cy - baseY;
  const ocLen = Math.hypot(ocx, ocy);
  // OD 沿 x 轴，没有 y 分量，所以点积只剩 x 项
  const t = ((xD - midX) * ocx) / (ocLen * ocLen);
  const fx = midX + ocx * t;
  const fy = baseY + ocy * t;

  return (
    <VizPanel
      title="拖两段长度，看半径与垂线赛跑"
      onReset={reset}
      controls={
        <>
          <Slider label="左段 a" value={a} min={0.5} max={5} step={0.05} onChange={setA} format={(v) => v.toFixed(2)} />
          <Slider label="右段 b" value={b} min={0.5} max={5} step={0.05} onChange={setB} format={(v) => v.toFixed(2)} />
          <button
            onClick={() => setShowHM((s) => !s)}
            className="text-xs px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
          >
            {showHM ? "✓ " : ""}顺便看看调和平均
          </button>
        </>
      }
    >
      <svg viewBox="0 0 420 240" className="w-full select-none">
        {/* 地平线 */}
        <line x1={10} y1={baseY} x2={410} y2={baseY} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={1} />
        {/* 半圆 */}
        <path
          d={`M ${x0} ${baseY} A ${am * scale} ${am * scale} 0 0 1 ${xB} ${baseY}`}
          fill="none"
          className="stroke-zinc-400 dark:stroke-zinc-600"
          strokeWidth={1.5}
        />
        {/* 直径的两段 */}
        <line x1={x0} y1={baseY} x2={xD} y2={baseY} stroke="#38bdf8" strokeWidth={5} strokeLinecap="round" />
        <line x1={xD} y1={baseY} x2={xB} y2={baseY} stroke="#a78bfa" strokeWidth={5} strokeLinecap="round" />
        <text x={(x0 + xD) / 2} y={baseY + 18} textAnchor="middle" fontSize="13" fill="#38bdf8" fontWeight="bold">a</text>
        <text x={(xD + xB) / 2} y={baseY + 18} textAnchor="middle" fontSize="13" fill="#a78bfa" fontWeight="bold">b</text>
        {/* 半径 = 算术平均 */}
        <line x1={midX} y1={baseY} x2={xD} y2={cy} stroke="#f472b6" strokeWidth={3.5} strokeLinecap="round" />
        <line x1={midX} y1={baseY} x2={midX} y2={topY} stroke="#f472b6" strokeWidth={1.5} strokeDasharray="3 4" opacity={0.7} />
        {/* 垂线 = 几何平均 */}
        <line x1={xD} y1={baseY} x2={xD} y2={cy} stroke="#34d399" strokeWidth={5} strokeLinecap="round" />
        {/* 直角标记 */}
        <polyline points={`${xD - 9},${baseY} ${xD - 9},${baseY - 9} ${xD},${baseY - 9}`} fill="none" className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.2} />
        {/* 调和平均：CF */}
        {showHM && (
          <>
            {/* 从分点 D 向半径 OC 作垂线，垂足 F；线段 CF 就是调和平均 */}
            <line x1={xD} y1={baseY} x2={fx} y2={fy} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.2} strokeDasharray="3 3" />
            <line x1={fx} y1={fy} x2={xD} y2={cy} stroke="#facc15" strokeWidth={4} strokeLinecap="round" opacity={0.9} />
          </>
        )}
        {/* 圆心与分点 */}
        <circle cx={midX} cy={baseY} r={3.5} className="fill-zinc-500" />
        <circle cx={xD} cy={baseY} r={3.5} className="fill-zinc-500" />
        <circle cx={xD} cy={cy} r={4} fill="#34d399" />
        <text x={midX} y={baseY + 32} textAnchor="middle" fontSize="11" className="fill-zinc-500">圆心</text>
        <text x={xD} y={cy - 10} textAnchor="middle" fontSize="12" fill="#34d399" fontWeight="bold">C</text>
        {equal && (
          <g>
            <rect x={midX - 92} y={10} width={184} height={26} rx={13} fill="#facc15" opacity={0.9} />
            <text x={midX} y={28} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#3f3f46">a = b，垂线正好等于半径</text>
          </g>
        )}
      </svg>
      <div className="px-4 pb-3 space-y-1 text-sm font-mono">
        <div>
          <span style={{ color: "#f472b6" }}>半径（算术平均）(a+b)/2 = {am.toFixed(3)}</span>
        </div>
        <div>
          <span style={{ color: "#34d399" }}>垂线（几何平均）√(ab) = {gm.toFixed(3)}</span>
          <span className={equal ? "ml-3 text-yellow-500 font-bold" : "ml-3 text-zinc-500"}>
            差 = {(am - gm).toFixed(3)} {equal ? "（取到等号）" : "≥ 0"}
          </span>
        </div>
        {showHM && (
          <div>
            <span style={{ color: "#eab308" }}>黄色段（调和平均）2ab/(a+b) = {hm.toFixed(3)}</span>
            <span className="ml-3 text-zinc-500">≤ 几何平均</span>
          </div>
        )}
      </div>
    </VizPanel>
  );
}

/** 沙盒二：周长固定的长方形，面积何时最大 */
function RectangleSandbox() {
  const [w, setW] = useState(2.5);
  const reset = () => setW(2.5);
  const h = 10 - w; // 周长固定为 20，所以 w + h = 10
  const area = w * h;
  const best = Math.abs(w - 5) < 0.08;

  const s = 15;
  const rx = 30;
  const ry = 200;
  // 右侧：面积随 w 变化的曲线
  const px = (x: number) => 235 + x * 16;
  const py = (A: number) => 200 - A * 6.4;
  const curve = Array.from({ length: 61 }, (_, i) => {
    const x = i / 6;
    return `${px(x).toFixed(1)},${py(x * (10 - x)).toFixed(1)}`;
  }).join(" ");

  return (
    <VizPanel
      title="周长锁死在 20，拖动一条边看面积"
      onReset={reset}
      controls={<Slider label="宽 w" value={w} min={0.5} max={9.5} step={0.05} onChange={setW} format={(v) => v.toFixed(2)} />}
    >
      <svg viewBox="0 0 420 230" className="w-full select-none">
        {/* 长方形 */}
        <rect x={rx} y={ry - h * s} width={w * s} height={h * s} fill={best ? "#facc15" : "#818cf8"} opacity={0.28} />
        <rect x={rx} y={ry - h * s} width={w * s} height={h * s} fill="none" stroke={best ? "#facc15" : "#818cf8"} strokeWidth={2.5} />
        <text x={rx + (w * s) / 2} y={ry + 17} textAnchor="middle" fontSize="12" className="fill-zinc-500">w = {w.toFixed(2)}</text>
        <text x={rx - 8} y={ry - (h * s) / 2} textAnchor="end" fontSize="12" className="fill-zinc-500">h = {h.toFixed(2)}</text>
        {/* 曲线坐标系 */}
        <line x1={235} y1={200} x2={405} y2={200} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.2} />
        <line x1={235} y1={200} x2={235} y2={20} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.2} />
        <polyline points={curve} fill="none" stroke="#34d399" strokeWidth={2} />
        <line x1={px(5)} y1={py(25)} x2={px(10)} y2={py(25)} stroke="#facc15" strokeWidth={1.2} strokeDasharray="3 3" />
        <text x={px(10)} y={py(25) - 6} textAnchor="end" fontSize="11" fill="#eab308">最高点 25</text>
        <circle cx={px(w)} cy={py(area)} r={5} fill={best ? "#facc15" : "#818cf8"} />
        <text x={318} y={222} textAnchor="middle" fontSize="11" className="fill-zinc-500">横轴 w，纵轴面积</text>
      </svg>
      <div className="px-4 pb-3 text-sm font-mono">
        <span className={best ? "text-yellow-500 font-bold" : ""}>
          面积 = w × h = {area.toFixed(2)} {best ? "（正方形，顶到天花板 25）" : "< 25"}
        </span>
      </div>
    </VizPanel>
  );
}

/** 沙盒三：柯西不等式的向量真相 */
function CauchySandbox() {
  const [angU, setAngU] = useState(70);
  const [lenU, setLenU] = useState(2);
  const [angV, setAngV] = useState(20);
  const [lenV, setLenV] = useState(1.7);
  const reset = () => {
    setAngU(70);
    setLenU(2);
    setAngV(20);
    setLenV(1.7);
  };

  const u: [number, number] = [lenU * Math.cos(angU * DEG), lenU * Math.sin(angU * DEG)];
  const v: [number, number] = [lenV * Math.cos(angV * DEG), lenV * Math.sin(angV * DEG)];
  const dot = u[0] * v[0] + u[1] * v[1];
  let theta = Math.abs(angU - angV) % 360;
  if (theta > 180) theta = 360 - theta;
  const proj = lenU * Math.cos(theta * DEG); // u 在 v 方向上的带符号投影长度
  const uv: [number, number] = [v[0] / lenV, v[1] / lenV];
  const foot: [number, number] = [uv[0] * proj, uv[1] * proj];
  const collinear = Math.abs(Math.sin(theta * DEG)) < 0.02;

  const lhs = dot * dot;
  const rhs = (u[0] * u[0] + u[1] * u[1]) * (v[0] * v[0] + v[1] * v[1]);
  const cross = u[0] * v[1] - u[1] * v[0];

  const scale = 52;
  const cx = 150;
  const cy = 165;
  const toSvg = (p: [number, number]): [number, number] => [cx + p[0] * scale, cy - p[1] * scale];
  const [ux, uy] = toSvg(u);
  const [fx, fy] = toSvg(foot);
  const l1 = toSvg([uv[0] * -2.6, uv[1] * -2.6]);
  const l2 = toSvg([uv[0] * 2.6, uv[1] * 2.6]);

  return (
    <VizPanel
      title="转动两支箭，投影永远追不上原长"
      onReset={reset}
      controls={
        <>
          <Slider label="u 的角度" value={angU} min={0} max={360} step={1} onChange={setAngU} format={(v0) => `${v0}°`} />
          <Slider label="u 的长度" value={lenU} min={0.4} max={2.4} step={0.05} onChange={setLenU} format={(v0) => v0.toFixed(2)} />
          <Slider label="v 的角度" value={angV} min={0} max={360} step={1} onChange={setAngV} format={(v0) => `${v0}°`} />
          <Slider label="v 的长度" value={lenV} min={0.4} max={2.4} step={0.05} onChange={setLenV} format={(v0) => v0.toFixed(2)} />
        </>
      }
    >
      <svg viewBox="0 0 420 300" className="w-full select-none">
        {[-2, -1, 0, 1, 2].map((i) => (
          <g key={i} className="stroke-zinc-200 dark:stroke-zinc-800">
            <line x1={cx + i * scale} y1={0} x2={cx + i * scale} y2={300} strokeWidth={i === 0 ? 1.5 : 1} />
            <line x1={0} y1={cy + i * scale} x2={420} y2={cy + i * scale} strokeWidth={i === 0 ? 1.5 : 1} />
          </g>
        ))}
        <line x1={l1[0]} y1={l1[1]} x2={l2[0]} y2={l2[1]} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} strokeDasharray="2 4" />
        {/* 圆弧半径 = |u|，说明投影不会超出这个圆 */}
        <circle cx={cx} cy={cy} r={lenU * scale} fill="none" className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} strokeDasharray="4 5" />
        <line x1={ux} y1={uy} x2={fx} y2={fy} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.5} strokeDasharray="4 4" />
        <line x1={cx} y1={cy} x2={fx} y2={fy} stroke={collinear ? "#facc15" : "#34d399"} strokeWidth={7} strokeLinecap="round" opacity={0.85} />
        <Arrow to={u} color="#818cf8" width={3.5} toSvg={toSvg} />
        <Arrow to={v} color="#f472b6" width={3.5} toSvg={toSvg} />
        <text x={ux + 14} y={uy - 8} fill="#818cf8" fontSize="15" fontWeight="bold">u</text>
        <text x={toSvg(v)[0] + 14} y={toSvg(v)[1] + 14} fill="#f472b6" fontSize="15" fontWeight="bold">v</text>
        {collinear && (
          <g>
            <rect x={cx - 96} y={10} width={192} height={26} rx={13} fill="#facc15" opacity={0.9} />
            <text x={cx} y={28} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#3f3f46">共线！柯西取到等号</text>
          </g>
        )}
        {/* 数值面板 */}
        <text x={300} y={216} fontSize="12" className="fill-zinc-500">θ = {theta.toFixed(0)}°</text>
        <text x={300} y={236} fontSize="12" className="fill-zinc-500">投影 = {proj.toFixed(2)}</text>
        <text x={300} y={256} fontSize="12" className="fill-zinc-500">|u| = {lenU.toFixed(2)}</text>
      </svg>
      <div className="px-4 pb-3 space-y-1 text-sm font-mono">
        <div className={collinear ? "text-yellow-500 font-bold" : ""}>
          |u·v| = {Math.abs(dot).toFixed(3)} ≤ |u||v| = {(lenU * lenV).toFixed(3)}
        </div>
        <div className="text-zinc-500">
          坐标形式：(u₁v₁+u₂v₂)² = {lhs.toFixed(3)} ≤ (u₁²+u₂²)(v₁²+v₂²) = {rhs.toFixed(3)}
        </div>
        <div className={collinear ? "text-yellow-500" : "text-zinc-500"}>
          差额 = (u₁v₂−u₂v₁)² = {(cross * cross).toFixed(3)}
        </div>
      </div>
    </VizPanel>
  );
}

/** 沙盒四：配方 = 把二次函数按下一个平方，判别式决定它够不够高 */
function CompleteSquareSandbox() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(2);
  const reset = () => {
    setA(1);
    setB(-2);
    setC(2);
  };

  const vx = -b / (2 * a);
  const vy = c - (b * b) / (4 * a);
  const disc = b * b - 4 * a * c;

  const px = (x: number) => 210 + x * 38;
  const py = (y: number) => 175 - y * 15;
  const pts = Array.from({ length: 121 }, (_, i) => {
    const x = -5 + i / 12;
    const y = a * x * x + b * x + c;
    return `${px(x).toFixed(1)},${Math.max(-40, Math.min(280, py(y))).toFixed(1)}`;
  }).join(" ");

  return (
    <VizPanel
      title="拖动 a、b、c，看顶点和判别式一起动"
      onReset={reset}
      controls={
        <>
          <Slider label="a" value={a} min={0.3} max={2.5} step={0.05} onChange={setA} format={(v) => v.toFixed(2)} />
          <Slider label="b" value={b} min={-6} max={6} step={0.1} onChange={setB} format={(v) => v.toFixed(1)} />
          <Slider label="c" value={c} min={-3} max={8} step={0.1} onChange={setC} format={(v) => v.toFixed(1)} />
        </>
      }
    >
      <svg viewBox="0 0 420 250" className="w-full select-none">
        <defs>
          <clipPath id="ineq-clip">
            <rect x={0} y={0} width={420} height={250} />
          </clipPath>
        </defs>
        <line x1={0} y1={py(0)} x2={420} y2={py(0)} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.5} />
        <line x1={px(0)} y1={0} x2={px(0)} y2={250} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.5} />
        <g clipPath="url(#ineq-clip)">
          <polyline points={pts} fill="none" stroke="#818cf8" strokeWidth={2.5} />
          {/* 顶点高度 */}
          <line x1={px(vx)} y1={py(0)} x2={px(vx)} y2={py(vy)} stroke={disc <= 0 ? "#34d399" : "#fb7185"} strokeWidth={4} strokeLinecap="round" opacity={0.85} />
          <circle cx={px(vx)} cy={py(vy)} r={5} fill={disc <= 0 ? "#34d399" : "#fb7185"} />
        </g>
        <text x={12} y={22} fontSize="12" className="fill-zinc-500">顶点 x = −b/(2a) = {vx.toFixed(2)}</text>
        <text x={12} y={40} fontSize="12" className="fill-zinc-500">最小值 = (4ac−b²)/(4a) = {vy.toFixed(2)}</text>
        <text x={12} y={58} fontSize="12" fill={disc <= 0 ? "#34d399" : "#fb7185"}>
          Δ = b²−4ac = {disc.toFixed(2)} {disc <= 0 ? "≤ 0，抛物线整条不低于 0" : "> 0，有一段掉到 0 以下"}
        </text>
      </svg>
    </VizPanel>
  );
}

export default function InequalityToolbox() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          大多数人对不等式的第一印象是「一堆要背的式子」：均值不等式、柯西不等式、排序不等式、
          幂平均……背了忘、忘了背，考场上还猜不到该用哪个。
        </p>
        <p>
          真相是：<b>它们各自只是一张图</b>。AM-GM 说的是「周长固定时正方形最胖」，
          柯西说的是「影子不会比原来长」。看懂了图，式子就不用背了——你甚至能自己把它默写出来，
          还顺手知道等号什么时候成立。这一页我们把这两张图画出来，摸一摸。
        </p>
      </Section>

      <Section title="核心沙盒：半圆里的 AM-GM">
        <p>
          先看这张两千年前就有的图。把一条线段分成 <TeX math="a" /> 和 <TeX math="b" /> 两段，
          以整条为直径画半圆。那么<b>半径</b>就是 <TeX math="\dfrac{a+b}{2}" />（算术平均），
          而从分点竖起来、够到圆周的那条<b>垂线</b>，长度恰好是 <TeX math="\sqrt{ab}" />（几何平均）。
        </p>
        <SemicircleSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 a 和 b 拉到差别很大，绿色垂线又矮又可怜；慢慢让它们靠近，垂线一路长高；
          直到 a = b（分点跑到圆心）时，垂线和半径重合。这就是 <TeX math="\frac{a+b}{2}\ge\sqrt{ab}" /> 的全部内容。
        </p>
        <p>
          垂线为什么是 <TeX math="\sqrt{ab}" />？连接垂足上方的点 C 与直径两端，
          直径所对的圆周角是直角，图里出现两个相似的直角三角形，于是{" "}
          <TeX math="\dfrac{a}{h}=\dfrac{h}{b}" />，即 <TeX math="h^2=ab" />。
          而垂线是直角三角形（圆心、分点、C）的一条直角边，半径是它的斜边——
          <b>直角边永远不超过斜边</b>，这就是不等式的来源，等号当且仅当分点就是圆心，也就是 <TeX math="a=b" />。
        </p>
      </Section>

      <Section title="同一件事的另一张脸：周长固定，正方形最胖">
        <p>
          把 <TeX math="a" />、<TeX math="b" /> 换个身份：当成长方形的两条边。
          <TeX math="a+b" /> 是半周长（固定），<TeX math="ab" /> 是面积。
          AM-GM 立刻变成一句生活话：<b>周长定死的时候，正方形的面积最大</b>。
        </p>
        <RectangleSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 w 从 0.5 一路拖到 9.5，右边那条曲线就是面积的全过程——它是一条抛物线，
          最高点稳稳落在 w = 5，也就是正方形。反过来也成立：<b>面积定死时，正方形的周长最小</b>
          （这就是为什么泡泡是圆的，圆是「正方形」的极限版本）。
        </p>
      </Section>

      <Section title="关键直觉：柯西 = 投影不会变长">
        <p>
          柯西不等式写成坐标的样子挺吓人：
        </p>
        <TeX block math="(a_1b_1+a_2b_2)^2 \le (a_1^2+a_2^2)(b_1^2+b_2^2)" />
        <p>
          但你在「点积」那一页已经见过它的真身。点积有两副面孔：{" "}
          <TeX math="\vec u\cdot\vec v = |\vec u||\vec v|\cos\theta" /> 和{" "}
          <TeX math="a_1b_1+a_2b_2" />。而 <TeX math="|\cos\theta|\le 1" /> 是白送的——
          于是 <TeX math="|\vec u\cdot\vec v|\le|\vec u||\vec v|" />，两边平方就是上面那个吓人的式子。
          换句话说：<b>柯西不等式只是「余弦的绝对值不超过 1」穿了件坐标的外套</b>。
          几何上它说：u 投在 v 上的影子，长度 <TeX math="|\vec u|\cos\theta" /> 不会超过 u 自己。
        </p>
      </Section>

      <Section title="动手操作：把柯西转到等号那一刻">
        <CauchySandbox />
        <p className="text-sm text-zinc-500">
          试试：转 u 的角度，让它和 v 同向（θ = 0°）或反向（θ = 180°），绿色投影段会顶到虚线圆上，
          两边数值瞬间相等。再看最下面那行——两边的差额恰好是{" "}
          <TeX math="(u_1v_2-u_2v_1)^2" />，一个平方数，所以永远 ≥ 0，而它为 0 正是「共线」。
          这条恒等式（拉格朗日恒等式）就是柯西不等式的代数证明：
        </p>
        <TeX block math="(u_1^2+u_2^2)(v_1^2+v_2^2)-(u_1v_1+u_2v_2)^2=(u_1v_2-u_2v_1)^2\ge 0" />
        <p>
          好消息是：这套东西<b>不挑维数</b>。三维、n 维都成立，只是画不出来了：
        </p>
        <TeX block math="\left(\sum_{i=1}^{n} a_ib_i\right)^{2}\le\left(\sum_{i=1}^{n} a_i^2\right)\left(\sum_{i=1}^{n} b_i^2\right)" />
        <p>
          等号条件也照搬：<TeX math="(a_1,\dots,a_n)" /> 与 <TeX math="(b_1,\dots,b_n)" /> 成比例（共线）。
          竞赛里绝大多数「柯西题」，难点不在用不等式，而在<b>凑出该拿谁当 u、谁当 v</b>。
        </p>
      </Section>

      <Section title="第三张图：配方法，把不等式压成一个平方">
        <p>
          还有一类不等式根本不用记名字，靠<b>配方</b>就能推倒。任何二次式都能写成：
        </p>
        <TeX block math="ax^2+bx+c=a\left(x+\frac{b}{2a}\right)^{2}+\frac{4ac-b^2}{4a}" />
        <p>
          右边第一项是「正数 × 平方」，永远 ≥ 0，所以当 <TeX math="a>0" /> 时最小值就是那个常数尾巴，
          在 <TeX math="x=-\frac{b}{2a}" /> 取到。要它对所有 x 都 ≥ 0，就要求尾巴 ≥ 0，
          也就是 <TeX math="\Delta=b^2-4ac\le 0" />——这正是<b>判别式法</b>证不等式的原理。
        </p>
        <CompleteSquareSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 c 调低，看抛物线整体下沉，顶点线由绿转红，Δ 同时由负变正。
          顺带一提，柯西不等式也能这么证：考察 <TeX math="f(t)=\sum (a_i t+b_i)^2\ge 0" />，
          它是关于 t 的二次函数且恒非负，所以判别式 ≤ 0，展开正好就是柯西。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="半圆图里，绿色垂线为什么永远不超过粉色半径？如果分点恰好落在圆心，会发生什么？"
          hint="把圆心、分点、圆周上的 C 三点连起来，看看得到一个什么三角形。"
        >
          连接圆心 O、分点 D、圆周点 C：因为 CD 垂直于直径，OCD 是一个<b>直角三角形</b>，
          直角在 D。OC 是半径也是斜边，CD 是直角边。勾股定理给出{" "}
          <TeX math="CD=\sqrt{OC^2-OD^2}\le OC" />，等号当且仅当 <TeX math="OD=0" />，
          也就是分点跑到圆心上。而 <TeX math="OD=\left|\frac{a+b}{2}-a\right|=\frac{|a-b|}{2}" />，
          它为 0 就是 <TeX math="a=b" />。所以「直角边不超过斜边」这一件小事，
          就是 AM-GM 与它的等号条件的全部。
        </Reveal>
        <Reveal
          question="柯西不等式取等号时两向量共线。可如果 v 是零向量呢，柯西还成立吗，等号又算不算成立？"
          hint="把 v = 0 直接代进两边算算看，别急着谈角度。"
        >
          代进去：左边 <TeX math="|\vec u\cdot\vec 0|=0" />，右边{" "}
          <TeX math="|\vec u|\cdot 0=0" />，两边都是 0，不等式成立且<b>取到等号</b>。
          注意这时「夹角」根本没有定义（零向量没方向），所以用 <TeX math="\cos\theta" /> 描述会卡住，
          但用<b>拉格朗日恒等式</b>看毫无问题：<TeX math="(u_1v_2-u_2v_1)^2=0" />。
          这也提醒我们等号条件的准确说法是「两向量<b>线性相关</b>」而不是「夹角为 0 或 180°」——
          零向量和谁都线性相关。竞赛里写解答时，正是这种边界情形最容易被扣分。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「不等式两边可以随便平方、随便取倒数」">
          都不行。平方只有在<b>两边都非负</b>时才保号：<TeX math="-3<2" /> 是对的，
          可平方后 <TeX math="9>4" />，方向翻了。取倒数在<b>同号</b>时会<b>反向</b>：
          <TeX math="2<3" /> 但 <TeX math="\frac12>\frac13" />；异号时更乱，
          <TeX math="-2<3" /> 而 <TeX math="-\frac12<\frac13" />，方向反倒没变。
          安全的做法：平方前先确认两边非负（或先取绝对值），取倒数前先确认同号并记得把不等号<b>掉头</b>。
          同理，两边同乘一个数要先问它是正是负，乘负数必须掉头。
        </Misconception>
        <Misconception wrong="「等号条件是附带说明，不重要」">
          等号条件往往就是答案本身。比如求 <TeX math="x\ge 2" /> 时 <TeX math="x+\frac1x" /> 的最小值，
          机械套 AM-GM 得 <TeX math="x+\frac1x\ge 2\sqrt{x\cdot\frac1x}=2" />，
          于是有人答「最小值 2」——<b>错</b>。因为等号要求 <TeX math="x=\frac1x" />，即 <TeX math="x=1" />，
          它<b>不在 </b><TeX math="x\ge 2" /><b> 范围内</b>，2 这个下界够不着。
          实际上 <TeX math="x+\frac1x" /> 在 <TeX math="x\ge 1" /> 上递增，最小值在端点取到，
          是 <TeX math="2+\frac12=2.5" />。<b>不等式只给下界，取不到就不是最值</b>；
          每次用完 AM-GM 或柯西，都要回头验一遍等号能否真的达成。
        </Misconception>
      </Section>

      <Section title="竞赛题精讲">
        <p>
          两道经典题，一道 AM-GM、一道柯西。先自己动手，再看切入点，最后看完整解答。
        </p>

        <p className="font-medium mt-6">
          <b>题 1.</b> 设 <TeX math="a,b,c" /> 为正实数，证明{" "}
          <TeX math="(a+b)(b+c)(c+a)\ge 8abc" />，并指出等号成立的条件。
        </p>
        <Reveal
          question="题 1 切入点：右边的 8 = 2×2×2，这个提示已经很响了，该怎么拆左边？"
          hint="左边正好是三个括号相乘，而 AM-GM 对每个括号说的话，恰好都带一个 2。"
        >
          <b>8 = 2 × 2 × 2</b> 说明我们该对<b>每个括号各用一次</b> AM-GM，再把三个结果相乘。
          对第一个括号：<TeX math="a+b\ge 2\sqrt{ab}" />。三个乘起来会出现{" "}
          <TeX math="8\sqrt{ab}\sqrt{bc}\sqrt{ca}" />，而根号里的东西相乘是{" "}
          <TeX math="a^2b^2c^2" />，开出来正好是 <TeX math="abc" />——严丝合缝。
          关键的合法性检查：三个不等式两边都是<b>正数</b>，所以可以放心相乘（同向不等式只有在两边为正时才能相乘）。
        </Reveal>
        <Reveal
          question="题 1 完整解答：把三步写清楚，包括为什么能相乘、等号什么时候成立。"
          hint="AM-GM 三次 → 相乘 → 化简根号 → 讨论等号。"
        >
          <div className="space-y-2">
          <p>因为 <TeX math="a,b,c>0" />，对每一对用二元 AM-GM：</p>
          <TeX block math="a+b\ge 2\sqrt{ab},\quad b+c\ge 2\sqrt{bc},\quad c+a\ge 2\sqrt{ca}" />
          <p>
            三个不等式的两边都是正数，同向且各项为正的不等式可以相乘，故
          </p>
          <TeX block math="(a+b)(b+c)(c+a)\ \ge\ 8\sqrt{ab}\cdot\sqrt{bc}\cdot\sqrt{ca}=8\sqrt{a^2b^2c^2}=8abc" />
          <p>
            （最后一步用到 <TeX math="a,b,c>0" />，所以 <TeX math="\sqrt{a^2b^2c^2}=abc" />。）
          </p>
          <p>
            <b>等号条件：</b>相乘后取等号，要求三个不等式<b>同时</b>取等号，即{" "}
            <TeX math="a=b" />、<TeX math="b=c" />、<TeX math="c=a" />，也就是{" "}
            <TeX math="a=b=c" />。反过来，当 <TeX math="a=b=c" /> 时左边{" "}
            <TeX math="=(2a)^3=8a^3" />，右边 <TeX math="=8a^3" />，确实相等。
            所以等号成立当且仅当 <TeX math="a=b=c" />。<b>证毕。</b>
          </p>
          </div>
        </Reveal>

        <p className="font-medium mt-8">
          <b>题 2.</b> 设 <TeX math="a,b,c" /> 为正实数且 <TeX math="a+b+c=1" />，证明{" "}
          <TeX math="\dfrac1a+\dfrac1b+\dfrac1c\ge 9" />，并指出等号成立的条件。
        </p>
        <Reveal
          question="题 2 切入点：条件是 a+b+c=1，结论里却是倒数之和。这两个东西怎么才能碰上面？"
          hint="9 = 3²。柯西不等式的右边是两个平方和相乘，左边是一个平方——试试让 (a+b+c) 当其中一个因子。"
        >
          把要证的式子改写成 <TeX math="(a+b+c)\left(\frac1a+\frac1b+\frac1c\right)\ge 9" />
          （因为 <TeX math="a+b+c=1" />，乘上去不改变左边的值）。
          现在两个因子都是<b>平方和</b>的样子：<TeX math="a=(\sqrt a)^2" />，{" "}
          <TeX math="\frac1a=\left(\frac{1}{\sqrt a}\right)^2" />。
          于是取 <TeX math="\vec u=(\sqrt a,\sqrt b,\sqrt c)" />、{" "}
          <TeX math="\vec v=\left(\frac{1}{\sqrt a},\frac{1}{\sqrt b},\frac{1}{\sqrt c}\right)" />，
          柯西的左边就是 <TeX math="(1+1+1)^2=9" />。这一步「把常数拆成两个根号相乘」是柯西题的标准动作。
        </Reveal>
        <Reveal
          question="题 2 完整解答：写出柯西的用法与等号条件，再给一个不用柯西的 AM-GM 版本。"
          hint="用 u=(√a,√b,√c) 和 v=(1/√a,1/√b,1/√c) 代入三维柯西。"
        >
          <div className="space-y-2">
          <p>
            <b>解法一（柯西）。</b>由 <TeX math="a,b,c>0" />，取{" "}
            <TeX math="\vec u=(\sqrt a,\sqrt b,\sqrt c)" /> 与{" "}
            <TeX math="\vec v=\left(\tfrac{1}{\sqrt a},\tfrac{1}{\sqrt b},\tfrac{1}{\sqrt c}\right)" />，
            代入三维柯西不等式 <TeX math="(\vec u\cdot\vec v)^2\le|\vec u|^2|\vec v|^2" />：
          </p>
          <TeX block math="\left(\sqrt a\cdot\tfrac{1}{\sqrt a}+\sqrt b\cdot\tfrac{1}{\sqrt b}+\sqrt c\cdot\tfrac{1}{\sqrt c}\right)^{2}\le (a+b+c)\left(\frac1a+\frac1b+\frac1c\right)" />
          <p>
            左边 <TeX math="=(1+1+1)^2=9" />，而 <TeX math="a+b+c=1" />，所以
          </p>
          <TeX block math="\frac1a+\frac1b+\frac1c\ \ge\ \frac{9}{a+b+c}=9" />
          <p>
            <b>等号条件：</b>柯西取等号要求 <TeX math="\vec u" /> 与 <TeX math="\vec v" /> 成比例，
            即存在 <TeX math="k>0" /> 使 <TeX math="\frac{1}{\sqrt a}=k\sqrt a" />，
            得 <TeX math="a=\frac1k" />，对 b、c 同理，故 <TeX math="a=b=c" />；
            再由 <TeX math="a+b+c=1" /> 得 <TeX math="a=b=c=\frac13" />。
            此时左边 <TeX math="=3+3+3=9" />，等号确实取到。
          </p>
          <p>
            <b>解法二（AM-GM）。</b>三元 AM-GM 给出{" "}
            <TeX math="a+b+c\ge 3\sqrt[3]{abc}" /> 与{" "}
            <TeX math="\frac1a+\frac1b+\frac1c\ge 3\sqrt[3]{\frac{1}{abc}}" />，
            两边都是正数，相乘得
          </p>
          <TeX block math="(a+b+c)\left(\frac1a+\frac1b+\frac1c\right)\ \ge\ 9\sqrt[3]{abc}\cdot\sqrt[3]{\frac{1}{abc}}=9" />
          <p>
            代入 <TeX math="a+b+c=1" /> 即得结论；两次 AM-GM 同时取等号仍然要求{" "}
            <TeX math="a=b=c=\frac13" />。<b>证毕。</b>
          </p>
          </div>
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              对正实数 <TeX math="x" />，<TeX math="x+\dfrac{9}{x}" /> 的最小值是多少？
            </>
          }
          options={[
            {
              text: "6",
              correct: true,
              explain:
                "AM-GM：x + 9/x ≥ 2√(x · 9/x) = 2×3 = 6。等号要求 x = 9/x，即 x = 3（正数），落在允许范围内，所以 6 真的取得到，是最小值。",
            },
            {
              text: "9",
              correct: false,
              explain: "代 x = 3 试试：3 + 3 = 6 < 9。9 不是下界，被反例直接否掉了。",
            },
            {
              text: "没有最小值，x 越小这个式子越小",
              correct: false,
              explain:
                "恰好相反：x 越小，9/x 就越大，式子会冲向无穷。x → 0 和 x → ∞ 两头都变大，谷底在中间的 x = 3。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              已知 <TeX math="a^2+b^2=1" />，那么 <TeX math="3a+4b" /> 的最大值是多少？
            </>
          }
          options={[
            {
              text: "25",
              correct: false,
              explain: "25 是 (3a+4b)² 的上界，别忘了开平方：3a+4b ≤ √25 = 5。",
            },
            {
              text: "5",
              correct: true,
              explain:
                "柯西：(3a+4b)² ≤ (3²+4²)(a²+b²) = 25×1 = 25，所以 3a+4b ≤ 5。等号要求 (a,b) 与 (3,4) 共线，取 a = 3/5、b = 4/5（正好满足 a²+b²=1），此时 9/5+16/5 = 5，最大值确实是 5。",
            },
            {
              text: "7",
              correct: false,
              explain:
                "7 = 3+4 是「a 和 b 同时取 1」才有的结果，但那样 a²+b² = 2 ≠ 1，违反了约束。约束把 (a,b) 锁在单位圆上，走不到那么远。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          你已经看到不等式的两条主线：AM-GM 来自「直角边不超过斜边」，柯西来自「投影不超过原长」，
          而配方法与判别式是同一件事的代数版本。往前走，这些图会一直跟着你：
          均值不等式的一般形式（幂平均、加权 AM-GM）背后是<b>凸函数</b>（琴生不等式），
          柯西在无穷维空间里变成积分形式，成为整个泛函分析与傅里叶理论的地基；
          而「等号何时成立」这个习惯，正是日后学最优化时「取到极值的必要条件」的雏形。
          下次再遇到一个陌生的不等式，先别背——先问它是哪张图。
        </p>
      </Section>
    </>
  );
}
