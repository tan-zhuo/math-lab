import { useEffect, useRef, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/* ── 页面内私有的 2D SVG 工具（与「线性变换」页保持同一画法） ── */

type Vec = [number, number];
/** 按列存储 [a, b, c, d]：矩阵 [[a, c], [b, d]]，î→(a,b)，ĵ→(c,d)，det = ad − bc */
type Mat = [number, number, number, number];

const I: Mat = [1, 0, 0, 1];
const S = 36;
const P = (v: Vec): Vec => [v[0] * S, -v[1] * S];
const apply = (m: Mat, v: Vec): Vec => [m[0] * v[0] + m[2] * v[1], m[1] * v[0] + m[3] * v[1]];
const det = (m: Mat) => m[0] * m[3] - m[1] * m[2];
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
    <g className={faint ? "stroke-zinc-200 dark:stroke-zinc-800" : "stroke-sky-400/50"}>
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

function Arrow({ v, color, w = 3, label }: { v: Vec; color: string; w?: number; label?: string }) {
  const [tx, ty] = P(v);
  const len = Math.hypot(tx, ty);
  if (len < 1e-4) return null;
  const ux = tx / len;
  const uy = ty / len;
  const hs = Math.min(10, len * 0.5);
  const bx = tx - ux * hs;
  const by = ty - uy * hs;
  return (
    <g>
      <line x1={0} y1={0} x2={bx} y2={by} stroke={color} strokeWidth={w} />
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

/** 把一个（网格坐标下的）方形区域画成变换后的四边形，det 的符号决定颜色 */
function Region({ m, corners, d }: { m: Mat; corners: Vec[]; d: number }) {
  const pts = corners.map((c) => P(apply(m, c)).join(",")).join(" ");
  const squashed = Math.abs(d) < 0.02;
  const fill = squashed ? "#facc15" : d > 0 ? "#818cf8" : "#f472b6";
  return (
    <polygon
      points={pts}
      fill={fill}
      fillOpacity={squashed ? 0.9 : 0.4}
      stroke={fill}
      strokeWidth={squashed ? 3 : 1.5}
      style={{ transition: "fill 0.25s, stroke 0.25s" }}
    />
  );
}

/** 显示 det 数值 + 状态标签的小仪表 */
function DetReadout({ d }: { d: number }) {
  const squashed = Math.abs(d) < 0.02;
  const state = squashed
    ? { label: "det = 0：被压扁成一条线（降维！）", cls: "text-amber-600 dark:text-amber-400" }
    : d > 0
      ? { label: "det > 0：定向不变（î 转到 ĵ 仍是逆时针）", cls: "text-indigo-600 dark:text-indigo-400" }
      : { label: "det < 0：空间被翻面（定向反转）", cls: "text-pink-600 dark:text-pink-400" };
  return (
    <p className="text-sm font-mono pt-1">
      <span className="text-zinc-700 dark:text-zinc-300">
        det = ad − bc = <b>{d.toFixed(2)}</b>　平行四边形面积 = |det| = <b>{Math.abs(d).toFixed(2)}</b>
      </span>
      <span className={`block text-xs mt-1 ${state.cls}`}>{state.label}</span>
    </p>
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

const UNIT_SQ: Vec[] = [[0, 0], [1, 0], [1, 1], [0, 1]];
/** 远处的另一块 1×1 区域，用来演示「缩放率对任何区域都一样」 */
const FAR_SQ: Vec[] = [[1.5, 1], [2.5, 1], [2.5, 2], [1.5, 2]];

/* ── 沙盒一：拨动矩阵，看单位正方形的命运 ─────────── */

function DetSandbox() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(0.3);
  const [c, setC] = useState(0.4);
  const [d, setD] = useState(1.2);
  const reset = () => {
    setA(1); setB(0.3); setC(0.4); setD(1.2);
  };
  const m: Mat = [a, b, c, d];
  const dv = det(m);

  return (
    <VizPanel
      title="î、ĵ 张成的单位正方形 → 平行四边形，面积就是 |det|"
      onReset={reset}
      controls={
        <>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
            <Slider label="a（î 的 x）" value={a} min={-2} max={2} step={0.1} onChange={setA} format={(x) => x.toFixed(1)} />
            <Slider label="b（î 的 y）" value={b} min={-2} max={2} step={0.1} onChange={setB} format={(x) => x.toFixed(1)} />
            <Slider label="c（ĵ 的 x）" value={c} min={-2} max={2} step={0.1} onChange={setC} format={(x) => x.toFixed(1)} />
            <Slider label="d（ĵ 的 y）" value={d} min={-2} max={2} step={0.1} onChange={setD} format={(x) => x.toFixed(1)} />
          </div>
          <DetReadout d={dv} />
        </>
      }
    >
      <svg viewBox="-234 -166 468 332" className="w-full select-none">
        <Grid faint />
        <Grid m={m} />
        {/* 变换前的单位正方形（虚线轮廓，作为参照） */}
        <polygon
          points={UNIT_SQ.map((p) => P(p).join(",")).join(" ")}
          fill="none"
          strokeDasharray="4 4"
          strokeWidth={1.2}
          className="stroke-zinc-400 dark:stroke-zinc-500"
        />
        {/* 远处的另一块区域：面积同样被缩放 |det| 倍 */}
        <Region m={m} corners={FAR_SQ} d={dv} />
        {/* 主角：单位正方形的新模样 */}
        <Region m={m} corners={UNIT_SQ} d={dv} />
        <Arrow v={apply(m, [1, 0])} color="#ef4444" label="î" />
        <Arrow v={apply(m, [0, 1])} color="#22c55e" label="ĵ" />
      </svg>
    </VizPanel>
  );
}

/* ── 沙盒二：各类变换的体检报告 ───────────────────── */

const PRESETS: { name: string; m: Mat }[] = [
  { name: "旋转 45°", m: [Math.SQRT1_2, Math.SQRT1_2, -Math.SQRT1_2, Math.SQRT1_2] },
  { name: "剪切", m: [1, 0, 1, 1] },
  { name: "缩放 1.5×", m: [1.5, 0, 0, 1.5] },
  { name: "沿 x 轴反射", m: [1, 0, 0, -1] },
  { name: "奇异矩阵", m: [1, 0.5, 2, 1] },
];

function PresetSandbox() {
  const [pi, setPi] = useState(0);
  const { t, setT, play } = usePlayT(1600);
  const reset = () => { setPi(0); setT(1); };

  const target = PRESETS[pi].m;
  const m = lerpI(target, t);
  const dv = det(m);

  return (
    <VizPanel
      title="给五类变换各做一次「体检」"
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
            目标矩阵 [[{target[0].toFixed(2)}, {target[2].toFixed(2)}], [{target[1].toFixed(2)}, {target[3].toFixed(2)}]]　目标 det = {det(target).toFixed(2)}
          </p>
          <DetReadout d={dv} />
        </>
      }
    >
      <svg viewBox="-234 -166 468 332" className="w-full select-none">
        <Grid faint />
        <Grid m={m} />
        <polygon
          points={UNIT_SQ.map((p) => P(p).join(",")).join(" ")}
          fill="none"
          strokeDasharray="4 4"
          strokeWidth={1.2}
          className="stroke-zinc-400 dark:stroke-zinc-500"
        />
        <Region m={m} corners={UNIT_SQ} d={dv} />
        <Arrow v={apply(m, [1, 0])} color="#ef4444" label="î" />
        <Arrow v={apply(m, [0, 1])} color="#22c55e" label="ĵ" />
      </svg>
    </VizPanel>
  );
}

/* ── 页面正文 ─────────────────────────────────────── */

export default function Determinant() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          上一页我们学会了：矩阵 = 空间变换。但每次都盯着整张网格看太累了——
          能不能用<b>一个数</b>给变换做个体检？比如：空间被放大了几倍？
          有没有被翻面？有没有被压扁成一条线？
        </p>
        <p>
          这个数就是行列式。课本把它介绍成一条计算口诀 <TeX math="ad - bc" />，
          却很少说清它量的到底是什么。这一页只建立一件事的感觉：
          <b>行列式 = 变换对面积的缩放率</b>。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：盯住那个正方形">
        <p>
          虚线框是变换前由 î、ĵ 张成的<b>单位正方形</b>，面积正好是 1。
          变换后它变成一个平行四边形（两条边就是新的 î 和 ĵ），
          新面积就是 <TeX math="|\det M| = |ad - bc|" />。
          远处还有另一块 1×1 的区域陪它一起变——注意看它们的面积<b>始终被缩放同样的倍数</b>。
        </p>
        <DetSandbox />
        <p className="text-sm text-zinc-500">
          试试：① 慢慢把 d 从 1.2 拉到 0.4——什么时候平行四边形恰好被压成一条黄线？
          （提示：让 ad = bc。）② 继续往下拉，让 det 变成负数——颜色变粉的那一刻，
          注意 ĵ 绕到了 î 的<b>另一侧</b>，整个平面像纸一样被翻了个面。
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          为什么只量一个单位正方形就够了？因为线性变换对网格<b>一视同仁</b>：
          任何图形都可以用小方格拼出来（拼不严的边角用更小的方格逼近），
          每个小方格的面积都被缩放同样的 |det| 倍，所以<b>任何区域</b>——圆、三角形、
          随手画的一坨——面积都乘以同一个 |det|。det 是整个变换的统一缩放率，
          不是某个图形的私有属性。
        </p>
        <p>
          符号和零各有含义：<b>det &lt; 0 表示空间被翻面</b>（像把一张纸翻过来，
          「逆时针」变成了「顺时针」），面积缩放率仍是 |det|；
          <b>det = 0 表示空间被压扁</b>——二维塌成一维（甚至零维），
          面积全部归零。压扁是单行道：无穷多个点挤到了同一个位置，
          没有任何变换能把它们重新分开——所以 <b>det = 0 的矩阵不可逆</b>。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：五类变换的体检报告">
        <p>
          逐个点开五个预设，按「▶ 慢动作播放」，看每类变换的 det 各是多少。
        </p>
        <PresetSandbox />
        <p className="text-sm text-zinc-500">
          试试：哪些变换 det = 1？（旋转和剪切——它们都<b>不偷不抢面积</b>：
          旋转显然不变，剪切像推歪一摞扑克牌，底和高都没变。）
          反射的 det = −1：面积也没变，但空间被翻了面。
          奇异矩阵播放到最后，正方形被压成一条黄线——这就是「奇异」的含义。
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="先做变换 A（det = 3），再做变换 B（det = 2），合成变换的 det 是多少？"
          hint="det 是面积缩放率。面积先被乘 3，再被乘 2……"
        >
          是 6。面积缩放率是<b>连乘</b>的：先放大 3 倍再放大 2 倍，总共 6 倍。
          这就是公式 <TeX math="\det(BA) = \det(B)\det(A)" /> 的几何本质——
          不用展开任何 ad − bc，一句「缩放率相乘」就懂了。
          顺便可以推出：矩阵乘法虽然不满足交换律（BA ≠ AB），但两者的 det 一定相等。
        </Reveal>
        <Reveal
          question="如果 det M = 5，那 M 的逆变换的 det 是多少？"
          hint="逆变换要把「放大 5 倍」这件事撤销掉。"
        >
          是 <TeX math="\tfrac{1}{5}" />。逆变换必须把面积恢复原状：
          <TeX math="\det(M^{-1}) = \tfrac{1}{\det M}" />。
          这也解释了 det = 0 为什么不可逆——你没法用任何数乘 0 得回 1，
          正如没法把一条线「解压缩」回一个平面。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「行列式是矩阵的大小/长度」">
          矩阵没有「长度」，行列式量的是<b>面积缩放率</b>，和矩阵里数字的大小可以完全脱钩。
          反例：剪切矩阵 [[1, 100], [0, 1]] 里有个 100，看起来「很大」，det 却只是 1×1 − 100×0 = 1
          ——它把网格推得歪到天边，面积一点没变。
          反过来，[[0.1, 0], [0, 0.1]] 里的数字都很「小」，det = 0.01，把面积压缩了 100 倍。
        </Misconception>
        <Misconception wrong="「det < 0 说明空间被缩小了」">
          负号和缩放倍数是<b>两条独立的信息</b>：负号说「翻面了」，|det| 才说「缩放几倍」。
          反例：矩阵 [[−3, 0], [0, 1]] 的 det = −3，空间被翻面的同时面积<b>放大</b>到 3 倍。
          在沙盒里把 a 拉到 −2 试试：平行四边形变粉（翻面），但明显比原来的正方形更大。
          真正表示「缩小」的是 |det| &lt; 1。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question="某 2×2 矩阵的 det = 0，这意味着什么？"
          options={[
            {
              text: "整个平面被压扁到一条线（或一个点）上，变换不可逆",
              correct: true,
              explain: "面积缩放率为 0 = 所有面积归零 = 二维塌成一维或零维。无穷多个点被挤到同一处，无法还原，所以不可逆。",
            },
            {
              text: "矩阵的四个元素全是 0",
              correct: false,
              explain: "不必全零：[[1, 2], [2, 4]] 的 det = 1×4 − 2×2 = 0。只要两列共线（î 和 ĵ 的落点在同一条直线上）就会压扁。",
            },
            {
              text: "变换把所有向量的长度都变成 0",
              correct: false,
              explain: "被压扁 ≠ 被消灭。[[1, 0], [0, 0]] 把 (3, 5) 送到 (3, 0)，长度还是 3，只是所有点都挤到了 x 轴上。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              已知 <TeX math="\det A = 2" />，<TeX math="\det B = -3" />，那么 <TeX math="\det(AB)" /> 是多少？
            </>
          }
          options={[
            { text: "−1", correct: false, explain: "2 + (−3) = −1 是相加。但连做两次变换，面积缩放率是相乘的，不是相加。" },
            { text: "−6", correct: true, explain: "det(AB) = det(A)·det(B) = 2 × (−3) = −6：面积先缩放 3 倍并翻面，再放大 2 倍——总缩放 6 倍，翻了一次面所以是负的。" },
            { text: "6", correct: false, explain: "倍数 6 对，但符号丢了：翻了奇数次面（B 翻了一次，A 没翻），合成变换仍是翻面的，det 为负。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          体检报告拿到了，下一个问题更有意思：变换把整张网格搅得天翻地覆时，
          有没有一些方向<b>纹丝不动</b>——变换前后始终躺在自己原来的直线上，只被伸缩了一下？
          这就是下一页的主角：特征向量与特征值。而找它们的方程里，
          你会再次遇到老朋友——<TeX math="\det(M - \lambda I) = 0" />，
          那个「= 0」正是本页说的「压扁」。
        </p>
      </Section>
    </>
  );
}
