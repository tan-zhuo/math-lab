import { useEffect, useRef, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/* ── 页面内私有的 2D SVG 网格变换工具 ─────────────── */

type Vec = [number, number];
/** 按列存储 [a, b, c, d]：矩阵 [[a, c], [b, d]]，î→(a,b)，ĵ→(c,d) */
type Mat = [number, number, number, number];

const I: Mat = [1, 0, 0, 1];
const S = 36;
const P = (v: Vec): Vec => [v[0] * S, -v[1] * S];
const apply = (m: Mat, v: Vec): Vec => [m[0] * v[0] + m[2] * v[1], m[1] * v[0] + m[3] * v[1]];
/** M(t) = (1-t)I + tM：从原样到目标的线性插值 */
const lerpI = (m: Mat, t: number): Mat => [1 + (m[0] - 1) * t, m[1] * t, m[2] * t, 1 + (m[3] - 1) * t];

/** 一张（可被矩阵变形的）网格 */
function Grid({ m = I, faint = false, range = 6 }: { m?: Mat; faint?: boolean; range?: number }) {
  const lines: { p1: Vec; p2: Vec; axis: boolean }[] = [];
  for (let i = -range; i <= range; i++) {
    lines.push({ p1: [i, -range], p2: [i, range], axis: i === 0 });
    lines.push({ p1: [-range, i], p2: [range, i], axis: i === 0 });
  }
  return (
    <g className={faint ? "stroke-zinc-200 dark:stroke-zinc-800" : "stroke-sky-400/70"}>
      {lines.map((l, i) => {
        const a = P(apply(m, l.p1));
        const b = P(apply(m, l.p2));
        return (
          <line
            key={i}
            x1={a[0]}
            y1={a[1]}
            x2={b[0]}
            y2={b[1]}
            strokeWidth={l.axis ? (faint ? 1.6 : 2) : 0.8}
            className={l.axis && faint ? "stroke-zinc-400 dark:stroke-zinc-600" : undefined}
          />
        );
      })}
    </g>
  );
}

function Arrow({
  v,
  o = [0, 0],
  color,
  w = 3,
  opacity = 1,
  dash,
  label,
}: {
  v: Vec;
  o?: Vec;
  color: string;
  w?: number;
  opacity?: number;
  dash?: string;
  label?: string;
}) {
  const [ox, oy] = P(o);
  const [tx, ty] = P([o[0] + v[0], o[1] + v[1]]);
  const dx = tx - ox;
  const dy = ty - oy;
  const len = Math.hypot(dx, dy);
  if (len < 1e-4) return null;
  const ux = dx / len;
  const uy = dy / len;
  const hs = Math.min(10, len * 0.5);
  const bx = tx - ux * hs;
  const by = ty - uy * hs;
  return (
    <g opacity={opacity}>
      <line x1={ox} y1={oy} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeDasharray={dash} />
      <polygon
        points={`${tx},${ty} ${bx - uy * hs * 0.4},${by + ux * hs * 0.4} ${bx + uy * hs * 0.4},${by - ux * hs * 0.4}`}
        fill={color}
      />
      {label && (
        <text x={tx + ux * 13} y={ty + uy * 13 + 4} textAnchor="middle" fill={color} className="text-[11px] font-mono font-bold">
          {label}
        </text>
      )}
    </g>
  );
}

/** t 从 0→1 的插值播放（rAF，卸载时取消） */
function usePlayT(ms = 1500) {
  const [t, setT] = useState(1);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const play = () => {
    cancelAnimationFrame(raf.current);
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      setT(p * p * (3 - 2 * p)); // smoothstep 缓动
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  return { t, setT, play };
}

const playBtn =
  "text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors";
const presetBtn =
  "text-xs px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors";

/* ── 沙盒一：矩阵变形网格 ─────────────────────────── */

const PRESETS: { name: string; m: Mat }[] = [
  { name: "旋转 90°", m: [0, 1, -1, 0] },
  { name: "剪切", m: [1, 0, 1, 1] },
  { name: "缩放 1.5", m: [1.5, 0, 0, 1.5] },
  { name: "投影到 x 轴", m: [1, 0, 0, 0] },
];

function TransformSandbox() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(0.4);
  const [c, setC] = useState(-0.6);
  const [d, setD] = useState(1.2);
  const { t, setT, play } = usePlayT();
  const reset = () => {
    setA(1); setB(0.4); setC(-0.6); setD(1.2); setT(1);
  };
  const target: Mat = [a, b, c, d];
  const m = lerpI(target, t);

  const setPreset = (p: Mat) => {
    setA(p[0]); setB(p[1]); setC(p[2]); setD(p[3]);
    setT(0);
  };

  return (
    <VizPanel
      title="矩阵的四个数，决定整张网格的命运"
      onReset={reset}
      controls={
        <>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
            <Slider label="a（î 的 x）" value={a} min={-2} max={2} step={0.1} onChange={(v) => { setA(v); setT(1); }} format={(x) => x.toFixed(1)} />
            <Slider label="b（î 的 y）" value={b} min={-2} max={2} step={0.1} onChange={(v) => { setB(v); setT(1); }} format={(x) => x.toFixed(1)} />
            <Slider label="c（ĵ 的 x）" value={c} min={-2} max={2} step={0.1} onChange={(v) => { setC(v); setT(1); }} format={(x) => x.toFixed(1)} />
            <Slider label="d（ĵ 的 y）" value={d} min={-2} max={2} step={0.1} onChange={(v) => { setD(v); setT(1); }} format={(x) => x.toFixed(1)} />
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button onClick={play} className={playBtn}>▶ 从原样播放到目标（t: 0→1）</button>
            {PRESETS.map((p) => (
              <button key={p.name} onClick={() => setPreset(p.m)} className={presetBtn}>
                {p.name}
              </button>
            ))}
          </div>
          <p className="text-xs font-mono text-zinc-500 pt-1">
            M = [[{a.toFixed(1)}, {c.toFixed(1)}], [{b.toFixed(1)}, {d.toFixed(1)}]]　→　î ↦ ({a.toFixed(1)}, {b.toFixed(1)})，ĵ ↦ ({c.toFixed(1)}, {d.toFixed(1)})
          </p>
        </>
      }
    >
      <svg viewBox="-234 -166 468 332" className="w-full select-none">
        <Grid faint />
        <Grid m={m} />
        <Arrow v={apply(m, [1, 0])} color="#ef4444" label="î" />
        <Arrow v={apply(m, [0, 1])} color="#22c55e" label="ĵ" />
      </svg>
    </VizPanel>
  );
}

/* ── 沙盒二：一个向量如何「跟着基走」 ─────────────── */

function FollowSandbox() {
  const [pi, setPi] = useState(1); // 预设索引：默认剪切
  const { t, setT, play } = usePlayT(1800);
  const reset = () => { setPi(1); setT(1); };

  const target = PRESETS[pi].m;
  const m = lerpI(target, t);
  const vi = apply(m, [1, 0]); // î 的现状
  const vj = apply(m, [0, 1]); // ĵ 的现状
  const v = apply(m, [1.5, 1]); // 示例向量跟着走

  return (
    <VizPanel
      title="示例向量 v = 1.5î + 1ĵ：基变了，配方不变"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={play} className={playBtn}>▶ 慢动作播放</button>
            {PRESETS.map((p, i) => (
              <button
                key={p.name}
                onClick={() => { setPi(i); setT(0); }}
                className={`${presetBtn} ${i === pi ? "ring-1 ring-indigo-400" : ""}`}
              >
                {p.name}
              </button>
            ))}
          </div>
          <p className="text-xs font-mono text-zinc-500 pt-1">
            变换前 v = 1.5·î + 1·ĵ = (1.5, 1)　⟶　变换后 v′ = 1.5·î′ + 1·ĵ′ = ({v[0].toFixed(2)}, {v[1].toFixed(2)})
          </p>
        </>
      }
    >
      <svg viewBox="-234 -166 468 332" className="w-full select-none">
        <Grid faint />
        <Grid m={m} />
        {/* 脚手架：先走 1.5î′，再走 1ĵ′ */}
        <Arrow v={[vi[0] * 1.5, vi[1] * 1.5]} color="#ef4444" w={1.8} opacity={0.5} dash="4 4" />
        <Arrow v={vj} o={[vi[0] * 1.5, vi[1] * 1.5]} color="#22c55e" w={1.8} opacity={0.5} dash="4 4" />
        <Arrow v={vi} color="#ef4444" label="î" />
        <Arrow v={vj} color="#22c55e" label="ĵ" />
        <Arrow v={v} color="#facc15" w={3.5} label="v" />
      </svg>
    </VizPanel>
  );
}

/* ── 页面正文 ─────────────────────────────────────── */

export default function LinearTransformation() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          课本把矩阵介绍成一张数字表格，再配一条古怪的乘法规则——很多人背下来了，
          却从没被告知这些数字<b>在做什么</b>。答案其实非常几何：
          一个 2×2 矩阵就是一次<b>对整个平面的改造</b>——拉伸、旋转、剪切、压扁，
          整张网格一起动。
        </p>
        <p>
          这一页只建立一件事的感觉：矩阵 = 空间变换。有了它，
          矩阵乘法、行列式、特征向量……后面每一个概念都会突然变得「有画面」。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：拨动矩阵，网格变形">
        <p>
          矩阵 <TeX math="M = \begin{bmatrix} a & c \\ b & d \end{bmatrix}" /> 的读法只有一句：
          <b>第一列 (a, b) 是红色 î 的落点，第二列 (c, d) 是绿色 ĵ 的落点</b>。
          淡色网格是变换前的原样，彩色网格是变换后的世界。
          调好矩阵后按「▶ 播放」，慢动作看整张网格从原样变形到目标。
        </p>
        <TransformSandbox />
        <p className="text-sm text-zinc-500">
          试试：点「投影到 x 轴」再播放——整个平面被拍扁成一条线。
          再点「旋转 90°」，注意网格线在变形全程始终保持<b>平直、平行、等距</b>，
          原点一动不动——这就是「线性」的视觉定义。
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          为什么只需要 4 个数就能指挥无穷多个点？因为线性变换有铁律：
          网格线保持平行等距、原点不动。于是<b>只要知道 î 和 ĵ 去了哪里，
          整张网格的命运就完全定了</b>——其他每个点都只是「跟着基向量搬家」。
        </p>
        <p>
          所以矩阵根本不是表格，而是一份<b>搬家指南</b>：
          <b>矩阵的列，就是基向量的新家</b>。
          读矩阵时别一格一格扫，竖着看两列，脑中立刻浮现两支箭的新位置。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：向量跟着基走">
        <p>
          任何向量都是基的组合，比如 <TeX math="\vec{v} = 1.5\hat{\imath} + 1\hat{\jmath}" />。
          变换发生时，v 别无选择，只能跟着变成 <TeX math="1.5\hat{\imath}' + 1\hat{\jmath}'" />——
          <b>系数 1.5 和 1 全程一动不动</b>，虚线脚手架演示了这份不变的配方。
        </p>
        <FollowSandbox />
        <p className="text-sm text-zinc-500">
          试试：切换不同预设并播放，盯住虚线——「先走 1.5 个 î′，再走 1 个 ĵ′」
          这条路线在任何变换下都成立。这其实就是矩阵乘向量的公式：
          <TeX math="M\vec{v} = 1.5\,(\text{第一列}) + 1\,(\text{第二列})" />。
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="哪个矩阵能让平面「什么都不变」？它的列应该是什么？"
          hint="「什么都不变」意味着 î 和 ĵ 都留在原地。"
        >
          î 留在 (1, 0)，ĵ 留在 (0, 1)，所以矩阵是
          <TeX math="\begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix}" />——单位矩阵。
          它在矩阵世界的地位相当于数字 1：乘谁都不改变谁。
          沙盒里 t=0 的那一刻，你看到的正是它。
        </Reveal>
        <Reveal
          question="逆时针旋转 45° 的矩阵长什么样？不许查公式，从「列 = 基的新家」推出来。"
          hint="î = (1,0) 转 45° 后落在哪？ĵ = (0,1) 呢？"
        >
          î 转到 <TeX math="(\frac{\sqrt2}{2}, \frac{\sqrt2}{2})" />，
          ĵ 转到 <TeX math="(-\frac{\sqrt2}{2}, \frac{\sqrt2}{2})" />，竖着摆成两列：
          <TeX block math="R_{45°} = \begin{bmatrix} \frac{\sqrt2}{2} & -\frac{\sqrt2}{2} \\ \frac{\sqrt2}{2} & \frac{\sqrt2}{2} \end{bmatrix}" />
          所有旋转矩阵公式都是这么来的——不用背，问一句「基去哪了」就能现场造出来。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「矩阵乘向量是一套记忆口诀：行乘列再相加」">
          口诀没错，但它掩盖了含义。<TeX math="M\vec{v}" /> 真正在算的是：
          「v 的配方是 x 份 î 加 y 份 ĵ，现在按同样配方取 x 份新 î、y 份新 ĵ」。
          比如剪切矩阵 [[1,1],[0,1]] 乘 (2,1)：取 2 份 (1,0) 加 1 份 (1,1) = (3,1)。
          先懂这个，口诀才有灵魂。
        </Misconception>
        <Misconception wrong="「变换就是把图形移动一下，平移也算线性变换」">
          平移恰恰<b>不是</b>线性变换——它把原点搬走了，而线性变换的铁律是原点不动
          （<TeX math="M\vec{0}=\vec{0}" /> 永远成立）。
          反例：平移「+(1,1)」不满足可加性：0 应该映到 0，却跑到了 (1,1)。
          沙盒里你怎么调滑块，原点都钉在原地——这不是巧合，是定义。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              矩阵 <TeX math="\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}" /> 对平面做了什么？
            </>
          }
          options={[
            { text: "逆时针旋转 90°", correct: true, explain: "看列：î→(0,1) 是向上，ĵ→(-1,0) 是向左，正是整体逆时针转 90°。" },
            { text: "沿 y 轴翻转", correct: false, explain: "沿 y 轴翻转应是 î→(-1,0)、ĵ→(0,1)，即 [[-1,0],[0,1]]。" },
            { text: "把平面压扁成一条线", correct: false, explain: "压扁要求两列共线，这里 (0,1) 和 (-1,0) 互相垂直，平面完好无损。" },
          ]}
        />
        <Quiz
          question={
            <>
              某变换把 î 送到 (2, 0)，把 ĵ 送到 (1, 3)。那么向量 (1, 1) 被送到哪里？
            </>
          }
          options={[
            { text: "(3, 3)", correct: true, explain: "(1,1) = 1î + 1ĵ，变换后 = (2,0) + (1,3) = (3,3)。配方不变，基换新家。" },
            { text: "(2, 3)", correct: false, explain: "这是把两个落点的分量各取了一个，不是相加。要按配方把整支新 î 和新 ĵ 加起来。" },
            { text: "(1, 1)", correct: false, explain: "基都搬家了，(1,1) 不可能原地不动——除非矩阵是单位矩阵。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          既然一个矩阵是一次变换，那<b>连做两次变换</b>是什么？
          先旋转再剪切，合起来相当于哪一个矩阵？这就是下一页的主角——
          矩阵乘法。你会发现那条「古怪的乘法规则」不过是变换接力的忠实记录，
          而且顺序换了结果就不同。
        </p>
      </Section>
    </>
  );
}
