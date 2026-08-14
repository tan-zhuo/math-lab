import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { Scene3D } from "../../../components/viz/Scene3D";
import { VectorArrow } from "../../../components/viz/VectorArrow";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

const f1 = (v: number) => v.toFixed(1);
const f2 = (v: number) => v.toFixed(2);

// ── 地形函数：一座山峰 + 一深一浅两个谷 ──────────────
// f(x,y) = Σ aᵢ·exp(−((x−cxᵢ)² + (y−cyᵢ)²)/sᵢ)
const BUMPS = [
  { a: 1.5, cx: 1.2, cy: 1.0, s: 1.8 }, // 山峰
  { a: -1.0, cx: -1.4, cy: -0.6, s: 1.6 }, // 深谷
  { a: -0.5, cx: 0.6, cy: -1.6, s: 1.0 }, // 浅谷
];

function f(x: number, y: number): number {
  let v = 0;
  for (const b of BUMPS) {
    v += b.a * Math.exp(-((x - b.cx) ** 2 + (y - b.cy) ** 2) / b.s);
  }
  return v;
}

/** 解析梯度 ∇f = (∂f/∂x, ∂f/∂y) */
function grad(x: number, y: number): [number, number] {
  let gx = 0;
  let gy = 0;
  for (const b of BUMPS) {
    const e = b.a * Math.exp(-((x - b.cx) ** 2 + (y - b.cy) ** 2) / b.s);
    gx += e * (-2 * (x - b.cx)) / b.s;
    gy += e * (-2 * (y - b.cy)) / b.s;
  }
  return [gx, gy];
}

// ── 沙盒一：3D 山形曲面 + 梯度箭头 ───────────────────
const LOW = new THREE.Color("#38bdf8");
const MID = new THREE.Color("#34d399");
const HIGH = new THREE.Color("#facc15");

function TerrainSurface() {
  const geometry = useMemo(() => {
    const N = 64; // 每边网格数
    const pos = new Float32Array((N + 1) * (N + 1) * 3);
    const col = new Float32Array((N + 1) * (N + 1) * 3);
    const idx = new Uint32Array(N * N * 6);
    const c = new THREE.Color();
    let p = 0;
    for (let j = 0; j <= N; j++) {
      for (let i = 0; i <= N; i++) {
        const x = -3 + (6 * i) / N;
        const y = -3 + (6 * j) / N;
        const h = f(x, y);
        pos[p] = x;
        pos[p + 1] = h; // 数学的高度 → three.js 的 y 轴（向上）
        pos[p + 2] = y; // 数学的 y → three.js 的 z 轴
        const t = Math.min(1, Math.max(0, (h + 1.05) / 2.6));
        if (t < 0.5) c.lerpColors(LOW, MID, t * 2);
        else c.lerpColors(MID, HIGH, t * 2 - 1);
        col[p] = c.r;
        col[p + 1] = c.g;
        col[p + 2] = c.b;
        p += 3;
      }
    }
    let q = 0;
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i;
        const b = a + 1;
        const cIdx = a + N + 1;
        const d = cIdx + 1;
        idx[q++] = a; idx[q++] = cIdx; idx[q++] = b;
        idx[q++] = b; idx[q++] = cIdx; idx[q++] = d;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        vertexColors
        side={THREE.DoubleSide}
        roughness={0.85}
        metalness={0}
        transparent
        opacity={0.92}
      />
    </mesh>
  );
}

function SurfaceSandbox() {
  const [x0, setX0] = useState(0.3);
  const [y0, setY0] = useState(0.2);
  const reset = () => {
    setX0(0.3);
    setY0(0.2);
  };

  const h = f(x0, y0);
  const [gx, gy] = grad(x0, y0);
  const gm = Math.hypot(gx, gy);

  return (
    <VizPanel
      title="山形曲面：黄箭头 = 梯度（画在地面输入平面里），绿箭头 = 贴着坡面的最陡上坡"
      onReset={reset}
      controls={
        <>
          <Slider label="站立点 x₀" value={x0} min={-3} max={3} step={0.1} onChange={setX0} format={f1} />
          <Slider label="站立点 y₀" value={y0} min={-3} max={3} step={0.1} onChange={setY0} format={f1} />
        </>
      }
    >
      <Scene3D camera={[5.5, 4.5, 6.5]}>
        <TerrainSurface />
        {/* 曲面上的站立点 */}
        <mesh position={[x0, h, y0]}>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshStandardMaterial color="#f472b6" />
        </mesh>
        {/* 站立点到地面的细杆：提醒「输入平面」和「山上的点」是两回事 */}
        <VectorArrow vec={[0, h, 0]} color="#f472b6" origin={[x0, 0, y0]} thickness={0.012} opacity={0.4} />
        {/* 梯度本体：住在地面（输入平面）上的 2D 向量 */}
        <VectorArrow vec={[gx, 0, gy]} color="#facc15" origin={[x0, 0.02, y0]} thickness={0.045} />
        {/* 贴着坡面的最陡上坡方向（沿梯度方向走 1 单位，高度上升 |∇f|） */}
        {gm > 0.02 && (
          <VectorArrow
            vec={[(gx / gm) * 0.9, gm * 0.9, (gy / gm) * 0.9]}
            color="#34d399"
            origin={[x0, h, y0]}
            thickness={0.03}
          />
        )}
        <Html position={[x0, h + 0.4, y0]} center style={{ pointerEvents: "none" }}>
          <div className="px-2 py-0.5 rounded bg-zinc-900/85 text-pink-300 text-xs font-mono whitespace-nowrap">
            ({f1(x0)}, {f1(y0)}) 高度 {f2(h)}
          </div>
        </Html>
      </Scene3D>
      <div className="px-4 py-2 border-t border-zinc-200 dark:border-zinc-800 text-sm text-center">
        <TeX math={`\\nabla f = \\left(\\tfrac{\\partial f}{\\partial x},\\, \\tfrac{\\partial f}{\\partial y}\\right) = (${f2(gx)},\\; ${f2(gy)})`} />
        <span className="mx-3 text-zinc-400">·</span>
        <TeX math={`|\\nabla f| = ${f2(gm)}`} />
        <span className="ml-2 text-xs text-zinc-500">（= 最陡方向上的坡度）</span>
      </div>
    </VizPanel>
  );
}

// ── 沙盒二：等高线 + 梯度场 + 梯度下降动画 ───────────
const W = 400;
const px = (x: number) => ((x + 3) / 6) * W;
const py = (y: number) => W - ((y + 3) / 6) * W;

/** 用 marching squares 提取一条等高线的所有线段，拼成 SVG path */
function buildContours(): { d: string; level: number }[] {
  const N = 60;
  const vals: number[][] = [];
  for (let j = 0; j <= N; j++) {
    const row: number[] = [];
    for (let i = 0; i <= N; i++) {
      row.push(f(-3 + (6 * i) / N, -3 + (6 * j) / N));
    }
    vals.push(row);
  }
  const coord = (k: number) => -3 + (6 * k) / N;
  const levels = [-0.85, -0.65, -0.45, -0.25, -0.1, 0.05, 0.2, 0.4, 0.7, 1.0, 1.3];
  return levels.map((level) => {
    let d = "";
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        // 单元格四角（按边遍历），线性插值出等高线穿过的位置
        const corners = [
          { x: coord(i), y: coord(j), v: vals[j][i] },
          { x: coord(i + 1), y: coord(j), v: vals[j][i + 1] },
          { x: coord(i + 1), y: coord(j + 1), v: vals[j + 1][i + 1] },
          { x: coord(i), y: coord(j + 1), v: vals[j + 1][i] },
        ];
        const pts: { x: number; y: number }[] = [];
        for (let e = 0; e < 4; e++) {
          const a = corners[e];
          const b = corners[(e + 1) % 4];
          if ((a.v - level) * (b.v - level) < 0) {
            const t = (level - a.v) / (b.v - a.v);
            pts.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
          }
        }
        if (pts.length >= 2) {
          d += ` M${px(pts[0].x).toFixed(1)} ${py(pts[0].y).toFixed(1)} L${px(pts[1].x).toFixed(1)} ${py(pts[1].y).toFixed(1)}`;
        }
        if (pts.length === 4) {
          d += ` M${px(pts[2].x).toFixed(1)} ${py(pts[2].y).toFixed(1)} L${px(pts[3].x).toFixed(1)} ${py(pts[3].y).toFixed(1)}`;
        }
      }
    }
    return { d, level };
  });
}

const START0: [number, number] = [0.0, 0.6];

function ContourSandbox() {
  const [start, setStart] = useState<[number, number]>(START0);
  const [eta, setEta] = useState(0.3);
  const [trail, setTrail] = useState<[number, number][]>([]);
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef(0);
  const etaRef = useRef(eta);
  etaRef.current = eta;

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const contours = useMemo(buildContours, []);
  const field = useMemo(() => {
    const arrows: { x: number; y: number; gx: number; gy: number; m: number }[] = [];
    for (let x = -2.625; x <= 2.7; x += 0.75) {
      for (let y = -2.625; y <= 2.7; y += 0.75) {
        const [gx, gy] = grad(x, y);
        const m = Math.hypot(gx, gy);
        if (m > 0.02) arrows.push({ x, y, gx, gy, m });
      }
    }
    return arrows;
  }, []);

  const stop = () => {
    cancelAnimationFrame(rafRef.current);
    setPlaying(false);
  };

  const play = () => {
    cancelAnimationFrame(rafRef.current);
    let p: [number, number] = [start[0], start[1]];
    const pts: [number, number][] = [p];
    setTrail([p]);
    setPlaying(true);
    let last = performance.now();
    const tick = (now: number) => {
      if (now - last >= 110) {
        last = now;
        const [gx, gy] = grad(p[0], p[1]);
        p = [p[0] - etaRef.current * gx, p[1] - etaRef.current * gy];
        pts.push(p);
        setTrail([...pts]);
        const gm = Math.hypot(...grad(p[0], p[1]));
        if (pts.length > 120 || gm < 0.005 || Math.abs(p[0]) > 4.5 || Math.abs(p[1]) > 4.5) {
          setPlaying(false);
          return;
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const reset = () => {
    stop();
    setStart(START0);
    setEta(0.3);
    setTrail([]);
  };

  const pick = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 6 - 3;
    const y = 3 - ((e.clientY - r.top) / r.height) * 6;
    stop();
    setStart([Math.max(-3, Math.min(3, x)), Math.max(-3, Math.min(3, y))]);
    setTrail([]);
  };

  const [sgx, sgy] = grad(start[0], start[1]);
  const sgm = Math.hypot(sgx, sgy);
  const cur = trail.length > 0 ? trail[trail.length - 1] : start;
  const arrowScale = Math.min(60, 80 / (sgm + 0.6)); // 大箭头的像素缩放，防止过长

  return (
    <VizPanel
      title="俯视等高线图：点击任意位置选起点，黄箭头是该点梯度"
      onReset={reset}
      controls={
        <>
          <div className="flex items-center gap-3 text-sm">
            <button
              onClick={playing ? stop : play}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                playing
                  ? "border-rose-400 bg-rose-500/15 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25"
                  : "border-emerald-400 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25"
              }`}
            >
              {playing ? "⏹ 停止" : "▶ 梯度下降"}
            </button>
            <span className="text-xs text-zinc-500">
              小球反复执行 <TeX math="p \leftarrow p - \eta\,\nabla f(p)" />
              {trail.length > 1 && <span className="ml-2 font-mono">已走 {trail.length - 1} 步，f = {f2(f(cur[0], cur[1]))}</span>}
            </span>
          </div>
          <Slider label="学习率 η" value={eta} min={0.05} max={2} step={0.05} onChange={setEta} format={f2} />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${W} ${W}`}
        className="w-full cursor-crosshair select-none"
        onClick={pick}
      >
        <defs>
          <marker id="grad-fld" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#f472b6" />
          </marker>
          <marker id="grad-big" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#facc15" />
          </marker>
        </defs>
        {/* 等高线：低处偏蓝，高处偏橙 */}
        {contours.map((c) => (
          <path
            key={c.level}
            d={c.d}
            fill="none"
            stroke={c.level < -0.05 ? "#38bdf8" : c.level > 0.1 ? "#fb923c" : "#a1a1aa"}
            strokeWidth={1.1}
            opacity={0.55}
          />
        ))}
        {/* 地标 */}
        <text x={px(1.2)} y={py(1.0)} textAnchor="middle" fontSize="10" className="fill-orange-500">▲ 峰</text>
        <text x={px(-1.4)} y={py(-0.6)} textAnchor="middle" fontSize="10" className="fill-sky-500">深谷</text>
        <text x={px(0.6)} y={py(-1.6)} textAnchor="middle" fontSize="10" className="fill-sky-500">浅谷</text>
        {/* 梯度箭头场：每个点都指向各自的最陡上坡 */}
        {field.map((a, i) => {
          const L = 6 + 20 * Math.min(1, a.m);
          return (
            <line
              key={i}
              x1={px(a.x)}
              y1={py(a.y)}
              x2={px(a.x) + (a.gx / a.m) * L}
              y2={py(a.y) - (a.gy / a.m) * L}
              stroke="#f472b6"
              strokeWidth={1.3}
              opacity={0.5}
              markerEnd="url(#grad-fld)"
            />
          );
        })}
        {/* 下降轨迹 */}
        {trail.length > 1 && (
          <polyline
            points={trail.map((p) => `${px(p[0]).toFixed(1)},${py(p[1]).toFixed(1)}`).join(" ")}
            fill="none"
            stroke="#facc15"
            strokeWidth={1.6}
            opacity={0.75}
          />
        )}
        {trail.map((p, i) => (
          <circle key={i} cx={px(p[0])} cy={py(p[1])} r={2.2} fill="#facc15" opacity={0.55} />
        ))}
        {/* 起点处的梯度大箭头 */}
        {sgm > 0.01 && (
          <line
            x1={px(start[0])}
            y1={py(start[1])}
            x2={px(start[0]) + sgx * arrowScale}
            y2={py(start[1]) - sgy * arrowScale}
            stroke="#facc15"
            strokeWidth={2.5}
            markerEnd="url(#grad-big)"
          />
        )}
        {/* 小球（当前位置）与起点 */}
        <circle cx={px(start[0])} cy={py(start[1])} r={5} fill="none" stroke="#f472b6" strokeWidth={1.6} />
        <circle cx={px(cur[0])} cy={py(cur[1])} r={6} fill="#facc15" stroke="#78350f" strokeWidth={1.5} />
      </svg>
      <div className="px-4 py-2 border-t border-zinc-200 dark:border-zinc-800 text-sm text-center">
        <span className="text-xs text-zinc-500 mr-2">起点 ({f1(start[0])}, {f1(start[1])})：</span>
        <TeX math={`\\nabla f = (${f2(sgx)},\\; ${f2(sgy)})`} />
        <span className="ml-3 text-xs text-zinc-500">下降方向 = 反着黄箭头走</span>
      </div>
    </VizPanel>
  );
}

// ── 页面正文 ─────────────────────────────────────────
export default function Gradient() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          一元函数 <TeX math="f(x)" /> 的导数回答「往右走，f 涨多快」。可当输入变成两个数——
          <TeX math="f(x, y)" /> 是一张起伏的曲面——你站在山坡上，能走的方向就有无穷多个：
          东、北、东偏北 30°……<b>每个方向坡度都不一样</b>。「导数」这个词突然不够用了。
        </p>
        <p>
          梯度就是对这个尴尬的一次性解决：它把所有方向的坡度信息压缩成<b>一支箭</b>——
          指向最陡的上坡，长度等于那个方向的坡度。机器学习训练模型时「往误差减小最快的方向调参数」，
          用的正是这支箭（反着走）。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：站上这座山">
        <p>
          先解决「方向太多」的问题：<b>一次只放开一个方向</b>。把 y 冻结住，只沿 x 轴挪动，
          曲面就切出一条一元曲线，它的斜率叫偏导数 <TeX math="\partial f/\partial x" />；
          同理冻结 x 得到 <TeX math="\partial f/\partial y" />。把两个偏导数装进一个向量，就是梯度：
        </p>
        <TeX block math="\nabla f(x, y) = \left(\frac{\partial f}{\partial x},\ \frac{\partial f}{\partial y}\right)" />
        <p>
          下面的山有一座峰、一深一浅两个谷。粉球是你站的位置，<b>黄箭头是梯度</b>——注意它画在
          <b>地面（输入平面）</b>上，不在山坡上；绿箭头才是贴着坡面的「最陡上坡路线」，
          它是把黄箭头抬上山的结果。<b>拖动画面旋转视角</b>，滚轮缩放。
        </p>
        <SurfaceSandbox />
        <p className="text-sm text-zinc-500">
          试试：把站立点挪到峰顶 (1.2, 1.0) 或谷底 (−1.4, −0.6) 附近，黄箭头缩成一点——
          极值处梯度为零，「山顶四面都不再上坡」。再站到峰和深谷之间的陡坡上，箭头最长。
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          为什么「两个偏导数拼起来」恰好指向最陡方向？因为在放大镜下，任何光滑曲面局部都是一块
          <b>平坦的斜板</b>。斜板上往东走 1 步升 <TeX math="a" />，往北走 1 步升 <TeX math="b" />，
          那么往方向 <TeX math="(u, v)" /> 走的升高就是 <TeX math="au + bv" />——两个基本方向的贡献
          <b>线性叠加</b>。要让它最大，方向就得和 <TeX math="(a, b)" /> 完全对齐（点积的味道）。
          所以最陡方向不用逐个方向去试，两次「冻结测量」就唯一确定了。
        </p>
        <p>
          还有一件容易忽略的事：梯度是一个<b>二维向量，住在输入平面 (x, y) 里</b>。
          它说的是「在地图上往哪个方向挪」，而不是一条三维的爬坡路线——沙盒里黄箭头贴地、
          绿箭头上坡，就是在区分这两件事。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：等高线视角与梯度下降">
        <p>
          从正上方俯视这座山，就得到等高线图。粉色小箭头是各处的梯度——注意看：
          它们<b>永远垂直于脚下的等高线</b>，指向高处；等高线越密（坡越陡），箭头越长。
          点击图上任意位置选一个起点，然后按「▶ 梯度下降」：小球每一步走{" "}
          <TeX math="-\eta\,\nabla f" />（η 是学习率），像放开的弹珠一样滚向谷底。
        </p>
        <ContourSandbox />
        <p className="text-sm text-zinc-500">
          试试：① η=0.3 从默认起点出发，小球滚进深谷；② 把起点点在浅谷附近（比如 (1.0, −0.9)），
          它会停在浅谷——明明旁边还有更深的谷；③ 把 η 拉到 1.8 再下降，小球在谷两侧来回蹦，
          甚至被甩出去——这就是机器学习里「学习率调太大」的经典翻车现场。
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="为什么梯度总是垂直于等高线？"
          hint="沿着等高线走，高度变化是多少？再想想「斜板上升高 = au + bv」。"
        >
          沿等高线走，f 不增不减，所以那个方向的方向导数是 0，即梯度与它的点积为 0——
          这正是「垂直」。反过来想更直观：梯度方向是「每走一步赚最多高度」的方向，
          要是它还带有一点沿等高线的分量，那部分是白走的（不涨高度），砍掉它、
          把力气全用在垂直方向上，涨得更快——所以最优方向必然不含等高线分量。
        </Reveal>
        <Reveal
          question="学习率 η 太大时，小球为什么会来回震荡甚至飞出去？"
          hint="谷底附近两侧的梯度方向相反。一步迈得比「到谷底的距离」还远，会发生什么？"
        >
          谷是两面坡夹着的：左坡的梯度指左上，右坡的指右上。η 太大时，一步直接<b>跨过谷底</b>冲上对面坡，
          那里的梯度反向，下一步又跨回来——于是左右横跳。更糟的是，如果每次落点比上次还高，
          梯度反而更大，步子越迈越远，直接发散。深度学习里训练「loss 爆炸」，很多时候就是这个几何图景。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「梯度是曲面上的一个切线方向，是贴着山坡的三维箭头」">
          梯度住在<b>输入平面</b>里，是个二维向量 <TeX math="(\partial f/\partial x,\ \partial f/\partial y)" />——
          它是「地图上的指令」，不是「山上的路线」。反例：在峰顶，曲面的切平面是水平的，
          切方向有无穷多个且都存在；但梯度是唯一的零向量。要是梯度真是切线方向，这里就说不通了。
          沙盒一里黄箭头（梯度本体，贴地）和绿箭头（照它爬坡的结果）是两个不同的东西。
        </Misconception>
        <Misconception wrong="「顺着 −∇f 一直走，总能走到全局最低点」">
          梯度是<b>纯局部</b>的信息——它只看脚下的坡，看不见山那边有没有更深的谷。
          反例就在沙盒二里：起点选在浅谷附近，梯度下降老老实实停在浅谷（f ≈ −0.52），
          对旁边 f ≈ −1.0 的深谷毫无察觉。神经网络的损失曲面上遍布这样的局部低点和平原
          （梯度 ≈ 0 的平地同样让小球走不动），所以实际训练要靠随机初始化、动量、
          学习率调度这些技巧来「翻山」。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              <TeX math="f(x, y) = x^2 + y^2" />（一个圆碗），在点 (1, 2) 处的梯度是？
            </>
          }
          options={[
            {
              text: <TeX math="(2, 4)" />,
              correct: true,
              explain: "∂f/∂x = 2x = 2，∂f/∂y = 2y = 4。它从 (1,2) 沿半径向外指——圆碗的等高线是同心圆，最陡上坡正是径向，且垂直于圆周。",
            },
            {
              text: <TeX math="(1, 2)" />,
              correct: false,
              explain: "这是点的坐标本身。方向碰巧也是径向，但长度不对：梯度长度是 √20，代表那里的坡度，不是到原点的距离 √5。",
            },
            {
              text: <TeX math="2x + 2y = 6" />,
              correct: false,
              explain: "把两个偏导数加成了一个数。梯度必须是向量——丢掉方向，就回答不了「往哪走最陡」。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              你站的位置梯度是 <TeX math="\nabla f = (0, 2)" />。想让 f <b>下降</b>得最快，该往哪个方向走？
            </>
          }
          options={[
            {
              text: "(0, −1) 方向",
              correct: true,
              explain: "下降最快 = 反着梯度走，即 −∇f 的方向 (0, −2)，单位化就是 (0, −1)。梯度下降的每一步都是这个逻辑。",
            },
            {
              text: "(0, 1) 方向",
              correct: false,
              explain: "这是梯度自己的方向——上坡最陡的方向。照它走 f 涨得最快，正好和目标相反。",
            },
            {
              text: "(1, 0) 方向",
              correct: false,
              explain: "这个方向与梯度垂直，是沿着等高线走：f 既不涨也不跌。散步可以，下山不行。",
            },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          往回看，梯度是<b>导数</b>在多维输入上的自然升级，而它本身是一支<b>向量</b>——
          两条前置知识在这里合流。往前看，「方向导数 = 梯度与方向的点积」会把这页的直觉变成定理；
          再往前，把 <TeX math="f" /> 换成神经网络的损失函数、把 (x, y) 换成上亿个参数，
          沙盒二里那颗滚下山的小球就是<b>反向传播 + 梯度下降</b>在做的全部事情——
          机器学习的「学习」，几何上就是在超高维的山地里摸黑下山。
        </p>
      </Section>
    </>
  );
}
