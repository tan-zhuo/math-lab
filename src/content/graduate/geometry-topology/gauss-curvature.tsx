import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { Scene3D } from "../../../components/viz/Scene3D";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

// ── 三种曲面：球面 / 鞍面 / 圆柱面 ───────────────────────────────
type SurfaceKind = "sphere" | "saddle" | "cylinder";

const R_SPH = 1.5; // 球面半径
const SAD_A = 2.4; // 鞍面 y = (x² − z²)/SAD_A
const CYL_R = 1.3; // 圆柱半径
const CYL_H = 1.8; // 圆柱半高

const saddleY = (x: number, z: number) => (x * x - z * z) / SAD_A;

/** 各曲面在点 p 处的高斯曲率（解析公式，非近似） */
function gaussK(kind: SurfaceKind, p: THREE.Vector3): number {
  if (kind === "sphere") return 1 / (R_SPH * R_SPH);
  if (kind === "cylinder") return 0;
  // 图像 y = f(x,z)：K = (f_xx f_zz − f_xz²) / (1 + f_x² + f_z²)²
  const fx = (2 * p.x) / SAD_A;
  const fz = (-2 * p.z) / SAD_A;
  const w = 1 + fx * fx + fz * fz;
  return -(4 / (SAD_A * SAD_A)) / (w * w);
}

/** 把空间点投影到曲面上（球/柱为精确最近点；鞍面做 4 步牛顿迭代的最近点） */
function project(kind: SurfaceKind, p: THREE.Vector3): THREE.Vector3 {
  if (kind === "sphere") return p.clone().multiplyScalar(R_SPH / p.length());
  if (kind === "cylinder") {
    const rad = Math.hypot(p.x, p.z) || 1;
    return new THREE.Vector3((p.x * CYL_R) / rad, p.y, (p.z * CYL_R) / rad);
  }
  let x = p.x;
  let z = p.z;
  for (let i = 0; i < 4; i++) {
    const fx = (2 * x) / SAD_A;
    const fz = (-2 * z) / SAD_A;
    const d = saddleY(x, z) - p.y;
    x -= (x - p.x + d * fx) / (1 + fx * fx);
    z -= (z - p.z + d * fz) / (1 + fz * fz);
  }
  return new THREE.Vector3(x, saddleY(x, z), z);
}

/** 曲面单位法向量 */
function normalAt(kind: SurfaceKind, p: THREE.Vector3): THREE.Vector3 {
  if (kind === "sphere") return p.clone().normalize();
  if (kind === "cylinder") return new THREE.Vector3(p.x, 0, p.z).normalize();
  return new THREE.Vector3(-(2 * p.x) / SAD_A, 1, (2 * p.z) / SAD_A).normalize();
}

// ── 按局部 K 给顶点着色：正红 / 零灰 / 负蓝 ─────────────────────
const C_GRAY = new THREE.Color("#8b8b95");
const C_RED = new THREE.Color("#ef4444");
const C_BLUE = new THREE.Color("#3b82f6");

function colorForK(K: number, out: THREE.Color) {
  const t = Math.max(-1, Math.min(1, K / 0.5));
  if (t >= 0) out.lerpColors(C_GRAY, C_RED, t);
  else out.lerpColors(C_GRAY, C_BLUE, -t);
}

/** 参数网格 → BufferGeometry（position + color + index + 法线） */
function buildSurface(kind: SurfaceKind): THREE.BufferGeometry {
  const N = 72;
  const pos = new Float32Array((N + 1) * (N + 1) * 3);
  const col = new Float32Array((N + 1) * (N + 1) * 3);
  const idx = new Uint32Array(N * N * 6);
  const c = new THREE.Color();
  const p = new THREE.Vector3();
  let k = 0;
  for (let j = 0; j <= N; j++) {
    for (let i = 0; i <= N; i++) {
      if (kind === "sphere") {
        const u = (Math.PI * j) / N;
        const v = (2 * Math.PI * i) / N;
        p.set(R_SPH * Math.sin(u) * Math.cos(v), R_SPH * Math.cos(u), R_SPH * Math.sin(u) * Math.sin(v));
      } else if (kind === "cylinder") {
        const th = (2 * Math.PI * i) / N;
        p.set(CYL_R * Math.cos(th), -CYL_H + (2 * CYL_H * j) / N, CYL_R * Math.sin(th));
      } else {
        const x = -1.9 + (3.8 * i) / N;
        const z = -1.9 + (3.8 * j) / N;
        p.set(x, saddleY(x, z), z);
      }
      pos[k] = p.x;
      pos[k + 1] = p.y;
      pos[k + 2] = p.z;
      colorForK(gaussK(kind, p), c);
      col[k] = c.r;
      col[k + 1] = c.g;
      col[k + 2] = c.b;
      k += 3;
    }
  }
  let q = 0;
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const a = j * (N + 1) + i;
      const b = a + 1;
      const d = a + N + 1;
      idx[q++] = a; idx[q++] = d; idx[q++] = b;
      idx[q++] = b; idx[q++] = d; idx[q++] = d + 1;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals();
  return g;
}

// ── 测地三角形：离散测地线松弛 + 切平面内量内角 ─────────────────
/** 三角形中心与该点切平面的正交标架（选在朝向相机的一侧） */
function frame(kind: SurfaceKind): { c: THREE.Vector3; e1: THREE.Vector3; e2: THREE.Vector3 } {
  if (kind === "sphere") {
    const n0 = new THREE.Vector3(4.2, 3.0, 5.2).normalize();
    const e1 = new THREE.Vector3(0, 1, 0).cross(n0).normalize();
    const e2 = n0.clone().cross(e1).normalize();
    return { c: n0.multiplyScalar(R_SPH), e1, e2 };
  }
  if (kind === "cylinder") {
    const th = Math.atan2(5.2, 4.2);
    const n0 = new THREE.Vector3(Math.cos(th), 0, Math.sin(th));
    const e1 = new THREE.Vector3(0, 1, 0);
    const e2 = n0.clone().cross(e1).normalize();
    return { c: n0.clone().multiplyScalar(CYL_R), e1, e2 };
  }
  return { c: new THREE.Vector3(0, 0, 0), e1: new THREE.Vector3(1, 0, 0), e2: new THREE.Vector3(0, 0, 1) };
}

/** 从顶点 v 沿折线出发的第一段方向，投影进切平面（测地线在面内不转弯，故这就是内角的边） */
function tangentDir(q: THREE.Vector3, v: THREE.Vector3, n: THREE.Vector3): THREE.Vector3 {
  const d = q.clone().sub(v);
  d.addScaledVector(n, -d.dot(n));
  return d.normalize();
}

const EDGE_PTS = 25;

/**
 * 构造测地三角形：顶点 = 切平面内 120° 对称放置后投影到曲面；
 * 每条边先用直线段初始化，再做「取中点 → 投影回曲面」的松弛。
 * 收敛的不动点满足离散测地线条件（折线的转折完全落在法向），
 * 球面上恰好收敛到大圆弧，圆柱上收敛到螺旋测地线。
 */
function buildTriangle(kind: SurfaceKind, size: number) {
  const { c, e1, e2 } = frame(kind);
  const verts = [0, 1, 2].map((k) => {
    const a = Math.PI / 2 + (k * 2 * Math.PI) / 3;
    return project(kind, c.clone().addScaledVector(e1, size * Math.cos(a)).addScaledVector(e2, size * Math.sin(a)));
  });
  const edges = [0, 1, 2].map((j) => {
    const a = verts[j];
    const b = verts[(j + 1) % 3];
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < EDGE_PTS; i++) {
      pts.push(project(kind, a.clone().lerp(b, i / (EDGE_PTS - 1))));
    }
    for (let it = 0; it < 220; it++) {
      for (let i = 1; i < EDGE_PTS - 1; i++) {
        pts[i] = project(kind, pts[i - 1].clone().add(pts[i + 1]).multiplyScalar(0.5));
      }
    }
    return pts;
  });
  let angleSum = 0;
  for (let j = 0; j < 3; j++) {
    const v = verts[j];
    const n = normalAt(kind, v);
    const t1 = tangentDir(edges[j][1], v, n); // 边 j：v_j → v_{j+1}
    const t2 = tangentDir(edges[(j + 2) % 3][EDGE_PTS - 2], v, n); // 边 j−1 的另一端
    angleSum += Math.acos(Math.max(-1, Math.min(1, t1.dot(t2))));
  }
  return { verts, edges, angleSum };
}

const SURFACES: { kind: SurfaceKind; label: string }[] = [
  { kind: "sphere", label: "球面 K > 0" },
  { kind: "saddle", label: "鞍面 K < 0" },
  { kind: "cylinder", label: "圆柱面 K = 0" },
];

// ── 核心沙盒：本页唯一的 Scene3D ─────────────────────────────────
function CurvatureSandbox() {
  const [kind, setKind] = useState<SurfaceKind>("sphere");
  const [size, setSize] = useState(0.85);
  const reset = () => {
    setKind("sphere");
    setSize(0.85);
  };

  const surfGeo = useMemo(() => buildSurface(kind), [kind]);
  const tri = useMemo(() => buildTriangle(kind, size), [kind, size]);
  const tubeGeos = useMemo(
    () => tri.edges.map((pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.024, 8, false)),
    [tri]
  );
  const labelPos = useMemo(() => {
    const cen = tri.verts[0].clone().add(tri.verts[1]).add(tri.verts[2]).multiplyScalar(1 / 3);
    const onSurf = project(kind, cen);
    return onSurf.addScaledVector(normalAt(kind, onSurf), 0.5);
  }, [tri, kind]);

  const sumDeg = (tri.angleSum * 180) / Math.PI;
  const delta = sumDeg - 180;
  const deltaCls = delta > 0.5 ? "text-rose-500" : delta < -0.5 ? "text-sky-500" : "text-zinc-500";

  return (
    <VizPanel
      title="测地三角形实验台 · 顶点色：红 = K>0，灰 = K=0，蓝 = K<0"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            {SURFACES.map((s) => (
              <button
                key={s.kind}
                onClick={() => setKind(s.kind)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                  kind === s.kind
                    ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                    : "border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-indigo-400"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <Slider label="三角形大小" value={size} min={0.3} max={1.4} step={0.05} onChange={setSize} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <Scene3D camera={[4.2, 3.0, 5.2]} grid={false} axes={false}>
        <mesh geometry={surfGeo}>
          <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.85} metalness={0} transparent opacity={0.94} />
        </mesh>
        <group>
          {tubeGeos.map((g, i) => (
            <mesh key={i} geometry={g}>
              <meshStandardMaterial color="#facc15" />
            </mesh>
          ))}
        </group>
        <group>
          {tri.verts.map((v, i) => (
            <mesh key={i} position={v}>
              <sphereGeometry args={[0.055, 16, 16]} />
              <meshStandardMaterial color="#f472b6" />
            </mesh>
          ))}
        </group>
        <Html position={labelPos} center style={{ pointerEvents: "none" }}>
          <div className="px-2 py-0.5 rounded bg-zinc-900/85 text-yellow-300 text-xs font-mono whitespace-nowrap">
            Σ 内角 = {sumDeg.toFixed(1)}°
          </div>
        </Html>
      </Scene3D>
      <div className="px-4 py-2 border-t border-zinc-200 dark:border-zinc-800 text-sm text-center">
        内角和 = <span className="font-mono tabular-nums">{sumDeg.toFixed(1)}°</span>
        <span className="mx-3 text-zinc-400">·</span>
        内角和 − 180° ={" "}
        <span className={`font-mono tabular-nums ${deltaCls}`}>
          {delta >= 0 ? "+" : ""}
          {delta.toFixed(1)}°
        </span>
        <span className="mx-3 text-zinc-400">·</span>
        <span className="text-xs text-zinc-500">
          换算成弧度就是 <TeX math="\textstyle\iint_T K\,dA" />（局部 Gauss–Bonnet）
        </span>
      </div>
    </VizPanel>
  );
}

// ── 第二操作区：可展与不可展（2D SVG） ──────────────────────────
function DevelopableSandbox() {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef(0);
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const stop = () => {
    cancelAnimationFrame(rafRef.current);
    setPlaying(false);
  };
  const play = () => {
    cancelAnimationFrame(rafRef.current);
    setPlaying(true);
    const from = t >= 0.995 ? 0 : t;
    const t0 = performance.now();
    const tick = (now: number) => {
      const u = Math.min(1, from + (now - t0) / 2600);
      setT(u);
      if (u < 1) rafRef.current = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    rafRef.current = requestAnimationFrame(tick);
  };
  const reset = () => {
    stop();
    setT(0);
  };

  // 圆柱横截面：弧长恒为 L，总转角 Θ0(1−t) → 展开时曲率 κ 连续降到 0
  const basePts = useMemo(() => {
    const L = 240;
    const k = (4.2 * (1 - t)) / L;
    const pts: [number, number][] = [];
    for (let i = 0; i <= 48; i++) {
      const s = (i / 48) * L - L / 2;
      if (k < 1e-4) pts.push([230 + s, 196]);
      else pts.push([230 + Math.sin(k * s) / k, 196 - (1 - Math.cos(k * s)) / k]);
    }
    return pts;
  }, [t]);

  const DX = 40;
  const DY = 30;
  const basePath = "M" + basePts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L");
  const topPath = "M" + basePts.map((p) => `${(p[0] + DX).toFixed(1)} ${(p[1] - DY).toFixed(1)}`).join(" L");
  const fillPath =
    basePath +
    " L" +
    [...basePts].reverse().map((p) => `${(p[0] + DX).toFixed(1)} ${(p[1] - DY).toFixed(1)}`).join(" L") +
    " Z";
  const rulings = basePts.filter((_, i) => i % 4 === 0);
  const mid = basePts[24];

  // 橘皮瓣（gore）：宽度 ∝ cos(纬度)，压平后瓣与瓣在极区必然裂开
  const gore = (cx: number) => {
    const left: string[] = [];
    const right: string[] = [];
    for (let i = 0; i <= 20; i++) {
      const lam = -1 + (2 * i) / 20;
      const hw = 18 * Math.cos((lam * Math.PI) / 2);
      const y = 90 + lam * 62;
      left.push(`${(cx - hw).toFixed(1)},${y.toFixed(1)}`);
      right.push(`${(cx + hw).toFixed(1)},${y.toFixed(1)}`);
    }
    return left.concat(right.reverse()).join(" ");
  };

  return (
    <VizPanel
      title="可展 vs 不可展：柱面能摊平，球面注定失真"
      onReset={reset}
      controls={
        <div className="flex items-center gap-3">
          <button
            onClick={playing ? stop : play}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              playing
                ? "border-rose-400 bg-rose-500/15 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25"
                : "border-emerald-400 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25"
            }`}
          >
            {playing ? "停止" : "▶ 展开圆柱"}
          </button>
          <div className="flex-1">
            <Slider label="展开进度" value={t} min={0} max={1} step={0.01} onChange={(v) => { stop(); setT(v); }} format={(v) => `${Math.round(v * 100)}%`} />
          </div>
        </div>
      }
    >
      <div className="p-4 space-y-6">
        <div>
          <svg viewBox="0 0 460 236" className="w-full select-none">
            <path d={fillPath} className="fill-indigo-400/15" />
            {rulings.map((p, i) => (
              <line
                key={i}
                x1={p[0]}
                y1={p[1]}
                x2={p[0] + DX}
                y2={p[1] - DY}
                stroke={i === 6 ? "#34d399" : "#818cf8"}
                strokeWidth={i === 6 ? 2.4 : 1}
                opacity={i === 6 ? 1 : 0.45}
              />
            ))}
            <path d={basePath} fill="none" stroke="#818cf8" strokeWidth={2} />
            <path d={topPath} fill="none" stroke="#818cf8" strokeWidth={1.2} opacity={0.5} />
            <circle cx={mid[0]} cy={mid[1]} r={3} fill="#34d399" />
            <text x={mid[0] + DX + 8} y={mid[1] - DY - 6} fontSize="11" className="fill-emerald-600 dark:fill-emerald-400">
              母线：全程笔直（κ = 0 的方向）
            </text>
            <text x={230} y={226} textAnchor="middle" fontSize="11" className="fill-zinc-500">
              横截面越弯，母线方向就越被「锁直」：K = κ横 × κ纵 = κ横 × 0 = 0，展开不拉伸任何长度
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-medium text-zinc-500 mb-1">球面强行压平：橘子皮实验</p>
            <svg viewBox="0 0 460 180" className="w-full select-none">
              <circle cx="72" cy="90" r="56" fill="#fb923c" opacity="0.9" />
              <ellipse cx="72" cy="90" rx="20" ry="56" fill="none" stroke="#7c2d12" strokeWidth="1" opacity="0.35" />
              <ellipse cx="72" cy="90" rx="40" ry="56" fill="none" stroke="#7c2d12" strokeWidth="1" opacity="0.35" />
              <ellipse cx="72" cy="90" rx="56" ry="18" fill="none" stroke="#7c2d12" strokeWidth="1" opacity="0.35" />
              <text x="150" y="94" fontSize="12" className="fill-zinc-500">
                压平 →
              </text>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <polygon key={i} points={gore(216 + i * 41)} fill="#fb923c" opacity="0.9" stroke="#7c2d12" strokeWidth="0.6" />
              ))}
              <text x="320" y="20" textAnchor="middle" fontSize="10.5" className="fill-rose-600 dark:fill-rose-400">
                极区裂口 —— 撕不开就摊不平，摊得平就必起皱
              </text>
              <text x="320" y="172" textAnchor="middle" fontSize="10.5" className="fill-zinc-500">
                每瓣宽度 ∝ cos(纬度)：球面的「周长预算」比平面小
              </text>
            </svg>
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-500 mb-1">代价实测：墨卡托投影的面积失真</p>
            <svg viewBox="0 0 460 180" className="w-full select-none">
              <text x="14" y="26" fontSize="11" className="fill-zinc-500">
                真实面积（万 km²）
              </text>
              <rect x="110" y="36" width="300" height="16" rx="3" fill="#34d399" />
              <text x="116" y="48" fontSize="10" fill="#052e16">
                非洲 3040
              </text>
              <rect x="110" y="58" width="21" height="16" rx="3" fill="#38bdf8" />
              <text x="138" y="70" fontSize="10" className="fill-zinc-600 dark:fill-zinc-300">
                格陵兰 217（≈ 非洲的 1/14）
              </text>
              <text x="14" y="112" fontSize="11" className="fill-zinc-500">
                墨卡托地图上的观感
              </text>
              <rect x="110" y="122" width="300" height="16" rx="3" fill="#34d399" />
              <text x="116" y="134" fontSize="10" fill="#052e16">
                非洲（赤道附近，几乎不放大）
              </text>
              <rect x="110" y="144" width="268" height="16" rx="3" fill="#38bdf8" />
              <text x="116" y="156" fontSize="10" fill="#082f49">
                格陵兰（约 72°N，面积被放大 sec²φ ≈ 十余倍）
              </text>
              <text x="230" y="98" textAnchor="middle" fontSize="10.5" className="fill-zinc-500">
                墨卡托保角，代价是纬度 φ 处面积放大 sec²φ —— 总得牺牲点什么
              </text>
            </svg>
          </div>
        </div>
      </div>
    </VizPanel>
  );
}

// ── 页面正文 ─────────────────────────────────────────────────────
export default function GaussCurvature() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          「曲面弯不弯」其实是两个问题。一个是<b>外在的</b>：它在三维空间里怎么摆、怎么鼓出去——
          这需要站到曲面外面才看得见。另一个是<b>内在的</b>：一只被禁止抬头的蚂蚁，只靠在曲面里拉尺子量距离，
          能不能察觉自己不住在平面上？高斯 1827 年的答案是能——他定义的曲率{" "}
          <TeX math="K" /> 恰好是蚂蚁量得出的那种弯曲。他自己把这个结果叫{" "}
          <b>Theorema Egregium（绝妙定理）</b>。
        </p>
        <p>
          这不是文字游戏：它一锤定音地解释了为什么<b>任何世界地图都必然失真</b>——
          球面和平面的 <TeX math="K" /> 不同，所以两者之间连一小块的等距（保距离）映射都不存在。
          制图师两千年的挣扎，输给的是一条定理，不是技术。
        </p>
      </Section>

      <Section title="核心沙盒：让三角形替你量曲率">
        <p>
          蚂蚁的测量方案：在曲面上取三点，用<b>测地线</b>（面内最短路径）连成三角形，量内角和。
          平面上恒等于 180°；而局部 Gauss–Bonnet 公式说，偏差恰好是曲率在三角形上的积分：
        </p>
        <TeX block math="\alpha + \beta + \gamma - \pi \;=\; \iint_{T} K \, dA" />
        <p>
          下面的曲面按<b>局部高斯曲率</b>着色（红正、蓝负、灰零），黄色边是数值解出的测地线，
          实时读数在下方。<b>拖动旋转视角</b>，切换三种曲面对比。
        </p>
        <CurvatureSandbox />
        <p className="text-sm text-zinc-500">
          试试：① 球面上把三角形从最小拉到最大——偏差从近乎 0° 涨到几十度，正比于面积（因为 K 是常数
          1/R²）；② 鞍面上同样操作，偏差是负的且越来越负；③ 圆柱面上无论怎么拉，
          内角和钉死在 180.0°——它看着弯，蚂蚁却量不出任何异样。
        </p>
      </Section>

      <Section title="关键直觉：绝妙定理为什么绝妙">
        <p>
          在曲面一点处，用法平面去切，各方向截线的曲率里有最大值 <TeX math="\kappa_1" /> 和最小值{" "}
          <TeX math="\kappa_2" />（主曲率）。它们都是<b>外在量</b>——柱面的{" "}
          <TeX math="\kappa_1 = 1/r" /> 明明白白依赖于它在空间里卷的姿势。高斯发现的怪事是：乘积
        </p>
        <TeX block math="K = \kappa_1 \kappa_2" />
        <p>
          <b>只依赖曲面自身的度量</b>（第一基本形式 <TeX math="E, F, G" /> 及其导数——Brioschi
          公式把 <TeX math="K" /> 完全写成这些量的函数）。两个外在量的乘积竟是内在量，
          好比两个人各自看心情报数，乘积却永远相同——这就是「绝妙」的意思。
        </p>
        <p>
          等距弯折（不拉伸、不撕裂的变形）会改变 <TeX math="\kappa_1,\kappa_2" />，但乘积寸步不移：
          一张纸摊平时 <TeX math="\kappa_1 = \kappa_2 = 0" />；卷成半径 r 的筒，
          <TeX math="\kappa_1" /> 从 0 变成 <TeX math="1/r" />，而 <TeX math="\kappa_2" /> 被迫保持
          0——<TeX math="K \equiv 0" /> 纹丝不动。反过来，球面 <TeX math="K = 1/R^2 > 0" />，
          无论在空间里怎么摆、怎么转，这个数都跟着它——所以它永远不可能被等距地弄成{" "}
          <TeX math="K = 0" /> 的平面。
        </p>
      </Section>

      <Section title="动手操作：可展曲面与地图的宿命">
        <p>
          <TeX math="K \equiv 0" /> 的曲面叫<b>可展曲面</b>：因为 <TeX math="\kappa_1 \kappa_2 = 0" />
          ，每点至少有一个主方向的曲率为零——<b>平的东西无论怎么弯，都必须留一个方向保持笔直</b>
          （那就是柱面、锥面上的直母线）。按「▶ 展开圆柱」看这条绿色直线如何护送整张面无损摊平；
          再对比右边球面的下场。
        </p>
        <DevelopableSandbox />
        <p className="text-sm text-zinc-500">
          试试：把展开进度拖到一半停住——横截面的曲率变小了，但母线方向从头到尾没弯过一丝。
          这正是 K = κ₁κ₂ = 0 在动画里的样子：一个因子可以变，另一个被锁死在 0。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="吃披萨时为什么要把饼横向拗成 U 形，饼尖就不下垂了？"
          hint="披萨饼近似不可拉伸：等距变形保持 K = 0。横向拗弯之后，κ₁ 还剩多少自由？"
        >
          平放的披萨 <TeX math="K = 0" />。饼皮近似不可拉伸，所以怎么拿它都得维持{" "}
          <TeX math="K = \kappa_1\kappa_2 = 0" />。横向一拗，横截方向的主曲率{" "}
          <TeX math="\kappa_1 \neq 0" />，于是纵向（指向饼尖的方向）被绝妙定理判了{" "}
          <TeX math="\kappa_2 = 0" />：<b>那个方向必须保持笔直</b>，饼尖自然翘着不塌。
          你每次拿披萨，都在给 Theorema Egregium 做实验验证。
        </Reveal>
        <Reveal
          question="不许离开曲面、也不许看第三维的蚂蚁，具体怎么把 K 的数值量出来？"
          hint="除了测地三角形，还可以画一个测地半径为 ρ 的小圆，量它的周长 C(ρ)，和平面的 2πρ 比。"
        >
          Bertrand–Diguet–Puiseux 公式：
          <TeX block math="C(\rho) = 2\pi\rho\left(1 - \frac{K\rho^2}{6} + o(\rho^2)\right), \qquad K = \lim_{\rho \to 0} \frac{3\,(2\pi\rho - C(\rho))}{\pi \rho^3}" />
          <TeX math="K > 0" /> 时小圆周长「亏了」（球面上兜一圈比平面近），
          <TeX math="K < 0" /> 时「多了」（鞍面上圆周皱出富余）。测地三角形的内角和、
          小圆的周长亏损，本质是同一笔账：曲率 = 蚂蚁世界里「几何预算」的盈亏率。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「弯曲就是看起来弯：圆柱弯成那样，曲率怎么可能是零」">
          「看起来弯」是<b>外在曲率</b>（圆柱确实有 <TeX math="\kappa_1 = 1/r \neq 0" />，平均曲率也不为零）。
          但高斯曲率是内在的：圆柱能与平面<b>等距对应</b>（展开卷纸筒，任何面内距离都不变），
          所以柱面上的蚂蚁量三角形永远得 180°、量小圆永远得 <TeX math="2\pi\rho" />——沙盒里你已亲测。
          反例记牢：圆柱看着弯，<TeX math="K = 0" />；一张被捏出褶子的纸同理。
          「弯」这个字在微分几何里必须先问一句：外在的弯，还是内在的弯？
        </Misconception>
        <Misconception wrong="「地图失真是投影技术不行，总有一天能画出完全保真的世界地图」">
          这是数学上的不可能，不是工程上的没做到。等距映射保持高斯曲率，而球面{" "}
          <TeX math="K = 1/R^2 > 0" />、纸面 <TeX math="K = 0" />——所以<b>连一小块</b>球面都不存在到平面的等距映射。
          任何地图都必须撒谎，只能选择谎的种类：墨卡托保角度（航海友好）但把格陵兰吹成非洲大小；
          等积投影保面积但把形状拧歪。两千年制图史所有投影方案，都是在给同一条不可能定理支付利息。
        </Misconception>
      </Section>

      <Section title="研究生难题精讲">
        <p>
          两道经典计算，建议先自己动笔再展开。第一道把「球面 <TeX math="K = 1/R^2" />」从头算干净，
          第二道是 Gauss–Bonnet 在环面上的名场面。
        </p>

        <p>
          <b>题 1.</b> 设 <TeX math="S_R^2 = \{x \in \mathbb{R}^3 : |x| = R\}" />。
          (a) 计算它的高斯曲率（用主曲率或第一、第二基本形式均可，要求写全）；
          (b) 用全局 Gauss–Bonnet 定理 <TeX math="\int_{S} K \, dA = 2\pi\chi(S)" /> 验证结果。
        </p>
        <Reveal
          question="题 1 思路：先想 30 秒，哪条路最快？"
          hint="球面的对称性让每个法截面都是同一种曲线。它是什么？半径多大？"
        >
          <b>捷径</b>：过球面任一点、含法向的平面截球面，截线永远是<b>半径为 R 的大圆</b>——
          所以所有方向的法曲率都是 <TeX math="1/R" />（取指向球心的法向为正），主曲率{" "}
          <TeX math="\kappa_1 = \kappa_2 = 1/R" />，立得 <TeX math="K = 1/R^2" />。
          <b>正路</b>：写球坐标参数化，算第一基本形式 <TeX math="E, F, G" /> 和第二基本形式{" "}
          <TeX math="e, f, g" />，套 <TeX math="K = (eg - f^2)/(EG - F^2)" />。
          验证部分只需球面面积公式和 <TeX math="\chi(S^2) = 2" />。
        </Reveal>
        <Reveal question="题 1 完整推导" hint="参数化 x(θ, φ) = R(sin θ cos φ, sin θ sin φ, cos θ)，逐项算。">
          <p>
            (a) 取 <TeX math="\mathbf{x}(\theta,\varphi) = R(\sin\theta\cos\varphi,\ \sin\theta\sin\varphi,\ \cos\theta)" />
            ，<TeX math="\theta \in (0,\pi)" />。切向量：
          </p>
          <TeX block math="\mathbf{x}_\theta = R(\cos\theta\cos\varphi,\ \cos\theta\sin\varphi,\ -\sin\theta), \qquad \mathbf{x}_\varphi = R(-\sin\theta\sin\varphi,\ \sin\theta\cos\varphi,\ 0)" />
          <p>第一基本形式：</p>
          <TeX block math="E = \mathbf{x}_\theta\cdot\mathbf{x}_\theta = R^2, \qquad F = \mathbf{x}_\theta\cdot\mathbf{x}_\varphi = 0, \qquad G = \mathbf{x}_\varphi\cdot\mathbf{x}_\varphi = R^2\sin^2\theta" />
          <p>
            外法向就是径向：<TeX math="\mathbf{n} = \mathbf{x}/R" />。二阶导数与第二基本形式：
          </p>
          <TeX block math="\mathbf{x}_{\theta\theta} = -\mathbf{x} \ \Rightarrow\ e = \mathbf{x}_{\theta\theta}\cdot\mathbf{n} = -R, \qquad f = \mathbf{x}_{\theta\varphi}\cdot\mathbf{n} = 0, \qquad g = \mathbf{x}_{\varphi\varphi}\cdot\mathbf{n} = -R\sin^2\theta" />
          <TeX block math="K = \frac{eg - f^2}{EG - F^2} = \frac{(-R)(-R\sin^2\theta)}{R^4\sin^2\theta} = \frac{1}{R^2}" />
          <p>
            与 θ、φ 无关——常曲率，符合球的对称性。（若改用内法向，e、g 同时变号，K 不变：
            高斯曲率不依赖法向的取向，这也是它能是内在量的前提。）
          </p>
          <p>
            (b) 球面面积 <TeX math="4\pi R^2" />，故{" "}
            <TeX math="\int_{S_R^2} K\, dA = \frac{1}{R^2}\cdot 4\pi R^2 = 4\pi" />。 另一边{" "}
            <TeX math="2\pi\chi(S^2) = 2\pi\cdot 2 = 4\pi" />，两边相等。注意左边的 R 完全消掉了——
            几何量的积分只记得拓扑，这正是 Gauss–Bonnet 的精神。
          </p>
        </Reveal>

        <p className="pt-2">
          <b>题 2.</b> 设 <TeX math="T^2 \subset \mathbb{R}^3" /> 是标准环面（管半径{" "}
          <TeX math="r" />，中心圆半径 <TeX math="R > r" />）。 (a) 用两种方法证明{" "}
          <TeX math="\int_{T^2} K\, dA = 0" />：直接计算给出「外圈正、内圈负、恰好抵消」的几何图景；
          再用 Gauss–Bonnet 与 <TeX math="\chi(T^2) = 0" /> 一步到位。 (b) 解释为什么{" "}
          <TeX math="T^2" /> 上存在处处 <TeX math="K \equiv 0" /> 的抽象黎曼度量，而{" "}
          <TeX math="S^2" /> 上不存在。
        </p>
        <Reveal
          question="题 2 思路：先猜 K 在环面上的正负分布"
          hint="外圈（远离转轴的一侧）局部长得像球面还是鞍面？内圈呢？"
        >
          外圈的两个主曲率同号（那里像一段球面）——<TeX math="K > 0" />；
          内圈一个方向绕管子弯、另一个方向绕洞弯，方向相反（像鞍面）——<TeX math="K < 0" />。
          在核心沙盒的配色下，环面会是外红内蓝。直接计算的惊喜在于：面积元{" "}
          <TeX math="dA" /> 恰好是 <TeX math="K" /> 的分母，乘起来只剩{" "}
          <TeX math="\cos u" />，一个周期积分严格为零。第二种方法根本不用算：
          <TeX math="\chi(T^2) = 0" />，Gauss–Bonnet 对<b>任何</b>度量都判 0。
          (b) 问的钥匙也在这：<TeX math="\chi" /> 是平坦度量存在与否的障碍。
        </Reveal>
        <Reveal question="题 2 完整推导" hint="参数化 x(u,v) = ((R + r cos u) cos v, (R + r cos u) sin v, r sin u)。">
          <p>(a) 直接计算。取参数化</p>
          <TeX block math="\mathbf{x}(u,v) = \big((R + r\cos u)\cos v,\ (R + r\cos u)\sin v,\ r\sin u\big), \qquad u, v \in [0, 2\pi)" />
          <p>
            算得 <TeX math="E = r^2,\ F = 0,\ G = (R + r\cos u)^2" />；单位法向{" "}
            <TeX math="\mathbf{n} = (\cos u\cos v,\ \cos u\sin v,\ \sin u)" />，且{" "}
            <TeX math="e = -r,\ f = 0,\ g = -(R + r\cos u)\cos u" />。于是
          </p>
          <TeX block math="K = \frac{eg - f^2}{EG - F^2} = \frac{r(R + r\cos u)\cos u}{r^2 (R + r\cos u)^2} = \frac{\cos u}{r\,(R + r\cos u)}" />
          <p>
            符号完全由 <TeX math="\cos u" /> 决定：外圈 <TeX math="|u| < \pi/2" /> 为正，内圈为负，
            顶部与底部两条圆周（<TeX math="u = \pm\pi/2" />）上恰好为零。而面积元
          </p>
          <TeX block math="dA = \sqrt{EG - F^2}\; du\, dv = r\,(R + r\cos u)\, du\, dv" />
          <p>正是 K 的分母。相乘后奇迹发生：</p>
          <TeX block math="\int_{T^2} K\, dA = \int_0^{2\pi}\!\!\int_0^{2\pi} \cos u \; du\, dv = 2\pi \cdot 0 = 0" />
          <p>
            几何解读：外圈虽然 K 为正但面积元大、内圈 K 负得更狠但面积元小，加权之后每条经线圈上
            正负<b>严格</b>抵消——不是近似，是恒等式。
          </p>
          <p>
            拓扑方法：环面的欧拉示性数 <TeX math="\chi(T^2) = 2 - 2g = 0" />（亏格{" "}
            <TeX math="g = 1" />），Gauss–Bonnet 给出{" "}
            <TeX math="\int_{T^2} K\, dA = 2\pi\chi(T^2) = 0" />——对环面上<b>任意</b>黎曼度量成立，
            标准嵌入只是一个特例。
          </p>
          <p>
            (b) 平坦环面确实存在：取 <TeX math="T^2 = \mathbb{R}^2 / \mathbb{Z}^2" />，
            让平面的欧氏度量下降到商空间——平移是等距，所以商度量良定义，且局部与平面等距，
            <TeX math="K \equiv 0" /> 处处成立。这与 Gauss–Bonnet 无矛盾，因为{" "}
            <TeX math="0 = 2\pi\chi" /> 恰好允许。（它不能 <TeX math="C^2" /> 等距嵌入{" "}
            <TeX math="\mathbb{R}^3" />：紧曲面在离原点最远的点处必有 <TeX math="K > 0" />；
            但 Nash–Kuiper 定理说 <TeX math="C^1" /> 等距嵌入存在——一个布满褶皱的怪物。）
            球面则被拓扑判了死刑：若 <TeX math="S^2" /> 有平坦度量，则{" "}
            <TeX math="\int K\, dA = 0 \neq 4\pi = 2\pi\chi(S^2)" />，矛盾。
            <TeX math="\chi(S^2) = 2 > 0" /> 迫使任何度量都得在某处正弯曲——球没法被「拉直」，
            连抽象地都不行。
          </p>
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              把一张纸卷成半径 <TeX math="r" /> 的圆筒（不拉伸），筒壁上一点的高斯曲率是多少？
            </>
          }
          options={[
            {
              text: <TeX math="K = 1/r" />,
              correct: false,
              explain: "1/r 是绕筒方向的主曲率 κ₁（外在量），不是高斯曲率。顺带一提，平均曲率 H = (κ₁+κ₂)/2 = 1/(2r) 也不为零——圆柱「看起来弯」记录在 H 里，不在 K 里。",
            },
            {
              text: <TeX math="K = 0" />,
              correct: true,
              explain: "卷纸是等距变形，绝妙定理保证 K 不变：卷之前是平面，K = 0，卷完还是 0。逐点验证也一致：κ₁ = 1/r，但沿母线方向 κ₂ = 0，乘积为零。",
            },
            {
              text: <TeX math="K = 1/r^2" />,
              correct: false,
              explain: "1/r² 要求两个主曲率都是 1/r——那是半径 r 的球面。圆柱只在一个方向弯，另一个方向被 K = 0 锁得笔直，这正是它能展平而球面不能的原因。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              某紧致可定向闭曲面配上某个黎曼度量后算得 <TeX math="\int_S K \, dA = -4\pi" />
              。这个曲面是什么？
            </>
          }
          options={[
            {
              text: "球面",
              correct: false,
              explain: "球面 χ = 2，Gauss–Bonnet 强制 ∫K dA = 4π——不管你给它配多奇怪的度量，这个积分都动不了，更不可能是负数。",
            },
            {
              text: "环面",
              correct: false,
              explain: "环面 χ = 0，任何度量下 ∫K dA = 0（本页题 2 刚证过）。−4π 意味着「平均意义上负弯曲」，环面正负恰好持平，还不够负。",
            },
            {
              text: "双孔环面（亏格 2 曲面）",
              correct: true,
              explain: "Gauss–Bonnet：∫K dA = 2πχ = −4π 给出 χ = −2 = 2 − 2g，即亏格 g = 2。洞越多 χ 越负，曲面就被迫「平均越负弯」——双曲几何在高亏格曲面上安家，根源就在这。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          绝妙定理是「内蕴几何」的出生证明：既然曲率不需要外面的空间，黎曼就干脆扔掉嵌入，
          直接在流形上定义度量与曲率张量——本页的 <TeX math="K" /> 成为截面曲率的二维特例，
          Gauss–Bonnet 成为陈–Gauss–Bonnet 定理与指标定理的第一块多米诺。
          物理那头，广义相对论说引力就是时空的<b>内在</b>曲率：我们测量光线偏折、时钟变慢，
          正是宇宙尺度上的蚂蚁在量自己的测地三角形——不用探头，也探不了头。
        </p>
      </Section>
    </>
  );
}
