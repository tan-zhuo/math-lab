import { useEffect, useRef, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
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
/** 矩阵乘法 B·A：先施加 A，再施加 B。结果的列 = B 作用在 A 的列上 */
const matMul = (b: Mat, a: Mat): Mat => {
  const c1 = apply(b, [a[0], a[1]]);
  const c2 = apply(b, [a[2], a[3]]);
  return [c1[0], c1[1], c2[0], c2[1]];
};
const lerpM = (m1: Mat, m2: Mat, t: number): Mat =>
  [0, 1, 2, 3].map((i) => m1[i] + (m2[i] - m1[i]) * t) as Mat;
const smooth = (p: number) => p * p * (3 - 2 * p);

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

function MatBox({ m, label }: { m: Mat; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs">
      <span className="text-zinc-500">{label} =</span>
      <span className="inline-grid grid-cols-2 gap-x-2.5 px-2 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 tabular-nums">
        <span>{m[0].toFixed(2)}</span>
        <span>{m[2].toFixed(2)}</span>
        <span>{m[1].toFixed(2)}</span>
        <span>{m[3].toFixed(2)}</span>
      </span>
    </span>
  );
}

const R2 = Math.SQRT2 / 2;
const PRESETS: { name: string; m: Mat }[] = [
  { name: "旋转 45°", m: [R2, R2, -R2, R2] },
  { name: "水平剪切", m: [1, 0, 1, 1] },
  { name: "x 轴翻转", m: [1, 0, 0, -1] },
  { name: "缩放 1.5", m: [1.5, 0, 0, 1.5] },
];

const playBtn =
  "text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors";
const stepBtn =
  "text-xs px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors";

function Chooser({ label, value, onChange }: { label: string; value: number; onChange: (i: number) => void }) {
  return (
    <label className="flex items-center gap-2 text-xs">
      <span className="text-zinc-500 shrink-0">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="px-2 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
      >
        {PRESETS.map((p, i) => (
          <option key={p.name} value={i}>{p.name}</option>
        ))}
      </select>
    </label>
  );
}

/** u ∈ [0, 2]：0 原样 → 1 施加完 A → 2 施加完 B。返回当前网格矩阵 */
const relayMat = (a: Mat, ba: Mat, u: number): Mat =>
  u <= 1 ? lerpM(I, a, smooth(u)) : lerpM(a, ba, smooth(u - 1));

/* ── 沙盒一：两步接力播放 ─────────────────────────── */

function RelaySandbox() {
  const [ia, setIa] = useState(0); // A：旋转 45°
  const [ib, setIb] = useState(1); // B：水平剪切
  const [u, setU] = useState(2);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const A = PRESETS[ia].m;
  const B = PRESETS[ib].m;
  const BA = matMul(B, A);
  const m = relayMat(A, BA, u);

  const play = () => {
    cancelAnimationFrame(raf.current);
    const t0 = performance.now();
    const ms = 3000;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      setU(p * 2);
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const reset = () => {
    cancelAnimationFrame(raf.current);
    setIa(0); setIb(1); setU(2);
  };

  const stage = u <= 0.02 ? "原始网格" : u < 1 ? "正在施加 A …" : u < 1.02 ? "A 作用完毕" : u < 2 ? "正在施加 B …" : "B 作用完毕：总效果 = BA";

  return (
    <VizPanel
      title="接力：先施加 A，再施加 B"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Chooser label="第一棒 A" value={ia} onChange={(i) => { setIa(i); setU(2); }} />
            <Chooser label="第二棒 B" value={ib} onChange={(i) => { setIb(i); setU(2); }} />
            <button onClick={play} className={playBtn}>▶ 播放接力</button>
            <button onClick={() => { cancelAnimationFrame(raf.current); setU(0); }} className={stepBtn}>原始</button>
            <button onClick={() => { cancelAnimationFrame(raf.current); setU(1); }} className={stepBtn}>A 之后</button>
            <button onClick={() => { cancelAnimationFrame(raf.current); setU(2); }} className={stepBtn}>B 之后</button>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <MatBox m={A} label="A" />
            <MatBox m={B} label="B" />
            <MatBox m={BA} label="BA" />
            <span className="text-xs text-emerald-600 dark:text-emerald-400">{stage}</span>
          </div>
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

/* ── 沙盒二：交换顺序对比 AB vs BA ─────────────────── */

function OrderSandbox() {
  const [ia, setIa] = useState(0);
  const [ib, setIb] = useState(1);
  const [u, setU] = useState(2);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const A = PRESETS[ia].m;
  const B = PRESETS[ib].m;
  const BA = matMul(B, A); // 左：先 A 后 B
  const AB = matMul(A, B); // 右：先 B 后 A
  const mL = relayMat(A, BA, u);
  const mR = relayMat(B, AB, u);
  const differ = BA.some((x, i) => Math.abs(x - AB[i]) > 1e-9);

  const play = () => {
    cancelAnimationFrame(raf.current);
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 3000);
      setU(p * 2);
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const reset = () => {
    cancelAnimationFrame(raf.current);
    setIa(0); setIb(1); setU(2);
  };

  const mini = (m: Mat, title: string) => (
    <div className="flex-1 min-w-[220px]">
      <p className="text-xs text-center text-zinc-500 mb-1">{title}</p>
      <svg viewBox="-126 -126 252 252" className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 select-none">
        <Grid faint range={3} />
        <Grid m={m} range={3} />
        <Arrow v={apply(m, [1, 0])} color="#ef4444" w={2.5} />
        <Arrow v={apply(m, [0, 1])} color="#22c55e" w={2.5} />
      </svg>
    </div>
  );

  return (
    <VizPanel
      title="同样两棒，交换出场顺序"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Chooser label="变换 A" value={ia} onChange={(i) => { setIa(i); setU(2); }} />
            <Chooser label="变换 B" value={ib} onChange={(i) => { setIb(i); setU(2); }} />
            <button onClick={play} className={playBtn}>▶ 两边同时播放</button>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <MatBox m={BA} label="BA" />
            <MatBox m={AB} label="AB" />
            <span className={`text-xs ${differ ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
              {differ ? "BA ≠ AB：顺序不同，结果不同！" : "这一对恰好可交换（试试旋转 + 剪切）"}
            </span>
          </div>
        </>
      }
    >
      <div className="flex flex-wrap gap-3 p-3">
        {mini(mL, `先 A 后 B（= BA）`)}
        {mini(mR, `先 B 后 A（= AB）`)}
      </div>
    </VizPanel>
  );
}

/* ── 页面正文 ─────────────────────────────────────── */

export default function MatrixComposition() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          图形要先旋转再拉伸，机器人手臂要一节接一节转动，神经网络要一层接一层变换——
          现实里的变换很少单独出现，总是<b>一棒接一棒</b>。
          于是自然要问：连做两次变换，合起来相当于哪<b>一次</b>变换？
        </p>
        <p>
          答案就是矩阵乘法。那套「行乘列」的规则不是谁的发明癖好，
          而是「变换接力」算出来的必然结果。这一页让你亲眼看到这场接力。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：三步看接力">
        <p>
          选两棒变换，按「▶ 播放接力」：网格先从原样变形到 <b>A 作用后</b>，
          再从那里继续变形到 <b>B 作用后</b>。注意写法：先发生的 A 写在<b>右边</b>，
          合成矩阵是 <TeX math="BA" />——因为作用到向量上是 <TeX math="B(A\vec{v})" />，
          A 先「贴」到 v 上。
        </p>
        <RelaySandbox />
        <p className="text-sm text-zinc-500">
          试试：选 A = 旋转 45°、B = 水平剪切，用「A 之后 / B 之后」两个按钮来回切换，
          对照下方 BA 的数值——最终网格里 î 的落点正是 BA 的第一列。
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          怎么算 BA 才不用背口诀？还是那句话：<b>追踪基向量</b>。
          î 先被 A 送到 A 的第一列，这个新位置再被 B 变换一次，落点就是 BA 的第一列；
          ĵ 同理。一句话：<b>BA 的列 = B 作用在 A 的列上</b>。
          「行乘列」只是这句话展开后的账目明细。
        </p>
        <p>
          所以矩阵乘法的本质是<b>函数复合</b>：<TeX math="BA" /> 读作「先 A 再 B」，
          就像 <TeX math="f(g(x))" /> 里先算 g。这也立刻解释了它为什么结合
          （<TeX math="(CB)A = C(BA)" />，接力棒怎么分组都是同一场接力），
          却不交换——下面就见分晓。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：交换顺序，结果不同">
        <p>
          同样两棒变换，左边「先 A 后 B」，右边「先 B 后 A」，同时播放。
          默认的例子：先旋转再剪切 vs 先剪切再旋转——盯住红绿箭头的最终落点。
        </p>
        <OrderSandbox />
        <p className="text-sm text-zinc-500">
          试试：换成「x 轴翻转」+「旋转 45°」，两边差得更远；
          再试「缩放 1.5」配任何变换——均匀缩放跟谁都可交换，想想为什么它这么特殊。
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="不动笔计算，先旋转 90° 再旋转 90°，合成矩阵是什么？"
          hint="两次各转 90°，合起来是一次转多少度的变换？î 最终指向哪里？"
        >
          合起来就是旋转 180°：î 从 (1,0) 掉头到 (-1,0)，ĵ 从 (0,1) 掉头到 (0,-1)，
          所以合成矩阵是 <TeX math="\begin{bmatrix} -1 & 0 \\ 0 & -1 \end{bmatrix}" />，
          也就是「所有向量取相反数」。用几何想 2 秒，比乘一遍矩阵快得多——
          这就是「矩阵 = 变换」思维的红利。
        </Reveal>
        <Reveal
          question="什么样的矩阵 B 能「撤销」矩阵 A 的变换？这样的 B 一定存在吗？"
          hint="撤销 = 接力之后网格恢复原样 = BA 等于哪个矩阵？想想「投影到 x 轴」能撤销吗？"
        >
          撤销要求 <TeX math="BA = I" />（单位矩阵），这样的 B 就是 <b>A 的逆矩阵</b>
          <TeX math="A^{-1}" />。但它不一定存在：如果 A 把平面拍扁成一条线（比如投影），
          不同的点被压成了同一个点，谁也无法把它们「分回去」——信息丢了就找不回来。
          什么时候会拍扁？下一页的行列式给出精确判据。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「矩阵乘法和数字乘法一样，AB = BA」">
          数字乘法可交换，变换接力不行。反例就在沙盒里：旋转 45° 和水平剪切，
          先转再剪 与 先剪再转，最终网格完全不同。生活版反例：先穿袜子再穿鞋，
          和先穿鞋再穿袜子，结果显然不是一回事。
        </Misconception>
        <Misconception wrong="「BA 表示先做 B，再做 A」">
          恰好相反：<b>靠近向量的先作用</b>。<TeX math="BA\vec{v} = B(A\vec{v})" />，
          v 先被右边的 A 抓住。这个「从右往左读」继承自函数记号
          <TeX math="f(g(x))" />——g 写在里面（右边），却先执行。
          读矩阵连乘时，从最右边那棒开始在脑中放动画，顺序就不会错。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              A 是「逆时针旋转 90°」，B 是「x 方向拉伸 2 倍」（<TeX math="\begin{bmatrix} 2 & 0 \\ 0 & 1 \end{bmatrix}" />）。
              先 A 后 B，î = (1,0) 最终落在哪？
            </>
          }
          options={[
            { text: "(0, 1)", correct: true, explain: "A 先把 î 转到 (0,1)；B 只拉伸 x 方向，而 (0,1) 的 x 分量是 0，不受影响。所以 BA 的第一列就是 (0,1)。" },
            { text: "(0, 2)", correct: false, explain: "B 拉伸的是 x 方向，不是 y 方向。中途站 (0,1) 的 x 分量为 0，B 对它无能为力。" },
            { text: "(2, 0)", correct: false, explain: "这是只做了 B、忘了 A 的结果。接力必须两棒都跑：先被 A 转到 (0,1)，再交给 B。" },
          ]}
        />
        <Quiz
          question="矩阵乘法满足结合律 (CB)A = C(BA)，但不满足交换律。用「变换接力」的眼光看，结合律为什么显然成立？"
          options={[
            { text: "因为接力的实际顺序始终是 A、B、C，加括号只是记账方式不同", correct: true, explain: "不管把哪两棒先「打包」成一个合成矩阵，向量经历的始终是同一场三棒接力，最终落点当然一样。" },
            { text: "因为矩阵里的数字相乘满足结合律", correct: false, explain: "理由太弱：数字乘法也满足交换律，可矩阵乘法不满足。真正的原因在于复合的顺序没变。" },
            { text: "结合律其实也不总成立，要看矩阵", correct: false, explain: "结合律对所有能相乘的矩阵都成立，这是函数复合的基本性质。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          接力时你可能注意到：有的变换让网格「变大」，有的把它「压扁」。
          能不能给每个变换配一个数，量化它对面积做了什么？能——那就是<b>行列式</b>。
          而且它对接力异常友好：<TeX math="\det(BA) = \det(B)\det(A)" />，
          两棒的缩放率直接相乘。下一页见。
        </p>
      </Section>
    </>
  );
}
