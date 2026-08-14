import { useEffect, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

const PINK = "#f472b6"; // a
const SKY = "#38bdf8"; // b
const YELLOW = "#facc15"; // c
const INDIGO = "#818cf8"; // 三角形

/** 沙盒一：三边上各画一个正方形，实时看 a²+b² 与 c² */
function SquaresSandbox() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const reset = () => {
    setA(3);
    setB(4);
  };

  // 数学坐标 → SVG。直角顶点在原点，a 沿 x 轴，b 沿 y 轴
  const S = 27;
  const mx = (v: number) => (v + 6) * S;
  const my = (v: number) => 459 - (v + 6) * S;

  const c2 = a * a + b * b;

  const grid = [];
  for (let v = -6; v <= 11; v++) {
    grid.push(
      <line key={`v${v}`} x1={mx(v)} y1={my(-6)} x2={mx(v)} y2={my(11)}
        className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={1} />,
      <line key={`h${v}`} x1={mx(-6)} y1={my(v)} x2={mx(11)} y2={my(v)}
        className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={1} />
    );
  }

  // 斜边上的正方形：A=(0,b) → B=(a,0)，向外推 (b,a)（长度恰好是 c）
  const hyp = `${mx(0)},${my(b)} ${mx(a)},${my(0)} ${mx(a + b)},${my(a)} ${mx(b)},${my(a + b)}`;

  return (
    <VizPanel
      title="拖动两条直角边，看三个正方形"
      onReset={reset}
      controls={
        <>
          <Slider label="直角边 a" value={a} min={1} max={5} step={0.5} onChange={setA} format={(v) => v.toFixed(1)} />
          <Slider label="直角边 b" value={b} min={1} max={5} step={0.5} onChange={setB} format={(v) => v.toFixed(1)} />
          <div className="pt-1 text-sm font-mono tabular-nums">
            <span style={{ color: PINK }}>a² = {(a * a).toFixed(1)}</span>
            <span className="text-zinc-400"> + </span>
            <span style={{ color: SKY }}>b² = {(b * b).toFixed(1)}</span>
            <span className="text-zinc-400">，加起来 {c2.toFixed(1)}；而 </span>
            <span style={{ color: YELLOW }}>c² = {c2.toFixed(1)}</span>
            <span className="text-emerald-600 dark:text-emerald-400"> —— 永远一模一样 ✓</span>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 460 460" className="w-full select-none">
        {grid}
        {/* a 边上的正方形（向下） */}
        <polygon points={`${mx(0)},${my(0)} ${mx(a)},${my(0)} ${mx(a)},${my(-a)} ${mx(0)},${my(-a)}`}
          fill={PINK} opacity={0.28} stroke={PINK} strokeWidth={2} />
        {/* b 边上的正方形（向左） */}
        <polygon points={`${mx(0)},${my(0)} ${mx(0)},${my(b)} ${mx(-b)},${my(b)} ${mx(-b)},${my(0)}`}
          fill={SKY} opacity={0.28} stroke={SKY} strokeWidth={2} />
        {/* c 边上的正方形（向外） */}
        <polygon points={hyp} fill={YELLOW} opacity={0.28} stroke={YELLOW} strokeWidth={2} />
        {/* 直角三角形本体 */}
        <polygon points={`${mx(0)},${my(0)} ${mx(a)},${my(0)} ${mx(0)},${my(b)}`}
          fill={INDIGO} opacity={0.45} stroke={INDIGO} strokeWidth={2} />
        {/* 直角标记 */}
        <path d={`M ${mx(0.35)} ${my(0)} L ${mx(0.35)} ${my(0.35)} L ${mx(0)} ${my(0.35)}`}
          fill="none" className="stroke-zinc-500" strokeWidth={1.5} />
        {/* 面积标签 */}
        <text x={mx(a / 2)} y={my(-a / 2)} textAnchor="middle" className="text-[15px] font-mono font-bold" fill={PINK}>a²</text>
        {a >= 2 && (
          <text x={mx(a / 2)} y={my(-a / 2) + 17} textAnchor="middle" className="text-[11px] font-mono" fill={PINK}>{(a * a).toFixed(1)}</text>
        )}
        <text x={mx(-b / 2)} y={my(b / 2)} textAnchor="middle" className="text-[15px] font-mono font-bold" fill={SKY}>b²</text>
        {b >= 2 && (
          <text x={mx(-b / 2)} y={my(b / 2) + 17} textAnchor="middle" className="text-[11px] font-mono" fill={SKY}>{(b * b).toFixed(1)}</text>
        )}
        <text x={mx((a + b) / 2)} y={my((a + b) / 2)} textAnchor="middle" className="text-[15px] font-mono font-bold" fill={YELLOW}>c²</text>
        <text x={mx((a + b) / 2)} y={my((a + b) / 2) + 17} textAnchor="middle" className="text-[11px] font-mono" fill={YELLOW}>{c2.toFixed(1)}</text>
      </svg>
    </VizPanel>
  );
}

/** 三角形的位姿：直角顶点 + 朝向角。两条腿分别指向 θ 和 θ+90°，保证不翻面 */
type Pose = { x: number; y: number; deg: number };

function triVerts(p: Pose, a: number, b: number): [number, number][] {
  const r = (p.deg * Math.PI) / 180;
  const ux = Math.cos(r), uy = Math.sin(r);
  return [
    [p.x, p.y],
    [p.x + a * ux, p.y + a * uy],
    [p.x - b * uy, p.y + b * ux],
  ];
}

/** 沙盒二：弦图重排证明。四个三角形在 (a+b)² 的大正方形里换一种摆法 */
function RearrangeProof() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const [t, setT] = useState(0); // 0 = 摆法一（露出 c²），1 = 摆法二（露出 a²+b²）
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef(0);
  const targetRef = useRef(0);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const animateTo = (target: number, from: number) => {
    cancelAnimationFrame(rafRef.current);
    const dur = 1800 * Math.abs(target - from) + 1;
    const start = performance.now();
    setPlaying(true);
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      setT(from + (target - from) * p);
      if (p < 1) rafRef.current = requestAnimationFrame(step);
      else setPlaying(false);
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const play = () => {
    const next = targetRef.current === 1 ? 0 : 1;
    targetRef.current = next;
    animateTo(next, t);
  };

  const reset = () => {
    cancelAnimationFrame(rafRef.current);
    targetRef.current = 0;
    setPlaying(false);
    setT(0);
    setA(2);
    setB(3);
  };

  const s = a + b;
  const k = 400 / s;
  const mx = (v: number) => 20 + v * k;
  const my = (v: number) => 420 - v * k;
  // 缓动：位置和透明度都用平滑后的进度
  const te = t * t * (3 - 2 * t);

  // 摆法一 / 摆法二 里四个三角形的位姿（朝向不变 → 动画是纯平移，不变形）
  const posesA: Pose[] = [
    { x: 0, y: 0, deg: 0 },
    { x: s, y: 0, deg: 90 },
    { x: s, y: s, deg: 180 },
    { x: 0, y: s, deg: 270 },
  ];
  const posesB: Pose[] = [
    { x: b, y: 0, deg: 0 },
    { x: b, y: b, deg: 90 },
    { x: s, y: b, deg: 180 },
    { x: 0, y: s, deg: 270 }, // 这一块根本不用动
  ];

  const tris = posesA.map((pa, i) => {
    const pb = posesB[i];
    return triVerts({ x: pa.x + (pb.x - pa.x) * te, y: pa.y + (pb.y - pa.y) * te, deg: pa.deg }, a, b);
  });

  const toPts = (vs: [number, number][]) => vs.map(([x, y]) => `${mx(x)},${my(y)}`).join(" ");

  return (
    <VizPanel
      title="同一批三角形，两种摆法，同一块空白"
      onReset={reset}
      controls={
        <>
          <Slider label="直角边 a" value={a} min={1} max={4} step={0.5} onChange={setA} format={(v) => v.toFixed(1)} />
          <Slider label="直角边 b" value={b} min={1} max={4} step={0.5} onChange={setB} format={(v) => v.toFixed(1)} />
          <button
            onClick={play}
            className="w-full text-sm px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/25 transition-colors"
          >
            {playing ? "⏵ 慢动作重排中…" : targetRef.current === 1 ? "◀ 摆回去（变回 c²）" : "▶ 播放重排（变出 a² + b²）"}
          </button>
        </>
      }
    >
      <svg viewBox="0 0 440 440" className="w-full select-none">
        {/* 空白区域：摆法一露出斜置的 c²，摆法二露出 a² 和 b² 两个正方形 */}
        <g opacity={1 - te}>
          <polygon points={`${mx(a)},${my(0)} ${mx(s)},${my(a)} ${mx(b)},${my(s)} ${mx(0)},${my(b)}`}
            fill={YELLOW} opacity={0.3} />
          <text x={mx(s / 2)} y={my(s / 2) + 6} textAnchor="middle" className="text-[20px] font-mono font-bold" fill={YELLOW}>c²</text>
        </g>
        <g opacity={te}>
          <polygon points={`${mx(0)},${my(0)} ${mx(b)},${my(0)} ${mx(b)},${my(b)} ${mx(0)},${my(b)}`}
            fill={SKY} opacity={0.3} />
          <polygon points={`${mx(b)},${my(b)} ${mx(s)},${my(b)} ${mx(s)},${my(s)} ${mx(b)},${my(s)}`}
            fill={PINK} opacity={0.3} />
          <text x={mx(b / 2)} y={my(b / 2) + 6} textAnchor="middle" className="text-[18px] font-mono font-bold" fill={SKY}>b²</text>
          <text x={mx(b + a / 2)} y={my(b + a / 2) + 6} textAnchor="middle" className="text-[18px] font-mono font-bold" fill={PINK}>a²</text>
        </g>
        {/* 四个全等直角三角形 */}
        {tris.map((vs, i) => (
          <polygon key={i} points={toPts(vs)} fill={INDIGO} opacity={0.75}
            stroke="#6366f1" strokeWidth={1.5} strokeLinejoin="round" />
        ))}
        {/* 大正方形边框 */}
        <rect x={mx(0)} y={my(s)} width={s * k} height={s * k} fill="none"
          className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={2} />
        <text x={mx(s / 2)} y={my(s) - 8} textAnchor="middle" className="text-[12px] font-mono fill-zinc-500">
          边长 a + b 的大正方形
        </text>
      </svg>
    </VizPanel>
  );
}

/** 小应用：平面上两点的距离，就是造一个直角三角形 */
function DistanceViz() {
  const [bx, setBx] = useState(4);
  const [by, setBy] = useState(5);
  const reset = () => {
    setBx(4);
    setBy(5);
  };

  const ax = 1, ay = 1;
  const mx = (v: number) => (v + 5) * 30;
  const my = (v: number) => (7.6 - v) * 30;

  const dx = Math.abs(bx - ax);
  const dy = Math.abs(by - ay);
  const dist = Math.hypot(dx, dy);
  const isTriple = dx > 0 && dy > 0 && Number.isInteger(dist);

  const grid = [];
  for (let v = -4; v <= 10; v++) {
    grid.push(
      <line key={`v${v}`} x1={mx(v)} y1={my(-4.4)} x2={mx(v)} y2={my(7.6)}
        className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"}
        strokeWidth={v === 0 ? 1.5 : 1} />
    );
  }
  for (let v = -4; v <= 7; v++) {
    grid.push(
      <line key={`h${v}`} x1={mx(-5)} y1={my(v)} x2={mx(10.2)} y2={my(v)}
        className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"}
        strokeWidth={v === 0 ? 1.5 : 1} />
    );
  }

  return (
    <VizPanel
      title="移动 B 点，距离永远是一次勾股"
      onReset={reset}
      controls={
        <>
          <Slider label="B 的横坐标" value={bx} min={-4} max={9} step={1} onChange={setBx} />
          <Slider label="B 的纵坐标" value={by} min={-4} max={7} step={1} onChange={setBy} />
          <div className="pt-1 text-sm font-mono tabular-nums">
            AB = √(<span style={{ color: PINK }}>{dx}²</span> + <span style={{ color: SKY }}>{dy}²</span>) = √{dx * dx + dy * dy} ={" "}
            <span style={{ color: YELLOW }}>{Number.isInteger(dist) ? dist : dist.toFixed(2)}</span>
            {isTriple && (
              <span className="ml-2 text-emerald-600 dark:text-emerald-400">
                ✨ 整数！{Math.min(dx, dy)}-{Math.max(dx, dy)}-{dist} 是一组勾股数
              </span>
            )}
          </div>
        </>
      }
    >
      <svg viewBox="0 0 456 360" className="w-full select-none">
        {grid}
        {/* 两条直角边（脚手架） */}
        <line x1={mx(ax)} y1={my(ay)} x2={mx(bx)} y2={my(ay)} stroke={PINK} strokeWidth={2.5} strokeDasharray="6 4" />
        <line x1={mx(bx)} y1={my(ay)} x2={mx(bx)} y2={my(by)} stroke={SKY} strokeWidth={2.5} strokeDasharray="6 4" />
        {/* 斜边：真正的距离 */}
        <line x1={mx(ax)} y1={my(ay)} x2={mx(bx)} y2={my(by)} stroke={YELLOW} strokeWidth={3.5} strokeLinecap="round" />
        {dx > 0 && (
          <text x={mx((ax + bx) / 2)} y={my(ay) + (by >= ay ? 18 : -10)} textAnchor="middle" className="text-[13px] font-mono" fill={PINK}>{dx}</text>
        )}
        {dy > 0 && (
          <text x={mx(bx) + (bx >= ax ? 10 : -10)} y={my((ay + by) / 2) + 4}
            textAnchor={bx >= ax ? "start" : "end"} className="text-[13px] font-mono" fill={SKY}>{dy}</text>
        )}
        <circle cx={mx(ax)} cy={my(ay)} r={6} fill={INDIGO} />
        <text x={mx(ax) - 10} y={my(ay) - 10} textAnchor="end" className="text-[13px] font-mono fill-zinc-500">A(1, 1)</text>
        <circle cx={mx(bx)} cy={my(by)} r={6} fill={YELLOW} />
        <text x={mx(bx) + 10} y={my(by) - 10} className="text-[13px] font-mono fill-zinc-500">B({bx}, {by})</text>
      </svg>
    </VizPanel>
  );
}

export default function Pythagorean() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          有些长度你没法直接去量：斜靠在墙上的梯子有多长？电视机的「55 英寸」对角线是怎么算出来的？
          斜穿操场的近路到底省了几步？这些「斜着的距离」都藏在一个直角三角形里——
          两条能量的直角边，加一条量不到的斜边。
        </p>
        <p>
          三千多年前，古埃及人拉一条打了 12 个等距绳结的绳子，围成边长 3、4、5 的三角形，
          就能得到一个标准的直角，用来盖房子、修金字塔。为什么偏偏是 3、4、5？
          因为直角三角形的三条边之间，藏着一个精确到毫厘的约定：<TeX math="a^2 + b^2 = c^2" />。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：三个正方形">
        <p>
          这个公式说的<b>不是数字戏法，而是面积</b>：在直角三角形的三条边上各立一个正方形，
          两条直角边上的<span style={{ color: PINK }}>粉色</span>、<span style={{ color: SKY }}>蓝色</span>正方形，
          面积加起来<b>恰好</b>等于斜边上那个<span style={{ color: YELLOW }}>黄色</span>大正方形。
          不多一点，不少一点。
        </p>
        <SquaresSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 a、b 调成 3 和 4，数一数黄色正方形盖住多少个格子（提示：25 个）。
          再把 a、b 调成一样大，看看 c² 是 a² 的几倍。
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          勾股定理是一句<b>面积语言</b>，不是长度语言。<TeX math="a^2" /> 不该念成「a 的平方」这么抽象——
          它就是一块边长为 a 的正方形地砖。定理说的是：两块小地砖敲碎了，恰好能铺满那块大的。
          正因为是面积在相加，边长才要先「平方」再相加，最后开一个根号才能变回长度：
          <TeX math="c = \sqrt{a^2 + b^2}" />。
        </p>
        <p>
          它还有一个隐藏身份：<b>距离的度量衣</b>。平面上任何两点，只要横着走几步、竖着走几步，
          就自动围出一个直角三角形——两点间的直线距离就是那条斜边。试试下面这个：
        </p>
        <DistanceViz />
        <p className="text-sm text-zinc-500">
          试试：找到别的「三边都是整数」的位置——把 B 移到 (9, 7) 看看（6-8-10），
          或者让 B 和 A 一样高，距离会变成什么？
        </p>
      </Section>

      <Section icon="➕" title="动手操作：弦图——不用一个字的证明">
        <p>
          「恰好相等」不能光靠量，得<b>证明</b>。中国古代的「弦图」给了一个漂亮的办法：
          拿 4 个完全相同的直角三角形，放进一个边长为 <TeX math="a+b" /> 的大正方形里。
          三角形斜着摆，中间露出的空白是一个边长为 c 的正方形——面积 <TeX math="c^2" />。
        </p>
        <p>
          现在<b>只是把三角形滑到别的位置</b>（大正方形没变，三角形一个没少），
          空白就变成了两个小正方形：<TeX math="a^2" /> 和 <TeX math="b^2" />。
          同一个大正方形，减去同样的 4 个三角形，剩下的空白面积当然相等——所以
          <TeX math="c^2 = a^2 + b^2" />。证毕，全程不用算一步。
        </p>
        <RearrangeProof />
        <p className="text-sm text-zinc-500">
          试试：点「▶ 播放重排」看慢动作——注意左下角那个三角形从头到尾没动过。
          再把 a、b 调成别的值重放一遍：证明对任何直角三角形都成立。
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="不用尺子量，你能从 a² + b² = c² 直接说明「斜边一定是三边中最长的」吗？"
          hint="c² 等于 a² 加上一个正数，那 c² 和 a² 谁大？"
        >
          <TeX math="c^2 = a^2 + b^2" />，而 <TeX math="b^2" /> 是个正数，所以 <TeX math="c^2 > a^2" />，
          于是 <TeX math="c > a" />；同理 <TeX math="c > b" />。
          斜边最长不是巧合，是公式里白纸黑字写着的。
        </Reveal>
        <Reveal
          question="如果把三条边上的正方形都换成半圆（直径就是边长），两个小半圆的面积之和还等于大半圆吗？"
          hint="直径为 a 的半圆面积是多少？把它写成「某个固定系数 × a²」的形式。"
        >
          还等于！直径为 a 的半圆面积是 <TeX math="\tfrac{1}{2}\pi\left(\tfrac{a}{2}\right)^2 = \tfrac{\pi}{8}a^2" />——
          每个半圆都是「同一个系数 <TeX math="\tfrac{\pi}{8}" /> 乘上边长的平方」。
          给 <TeX math="a^2 + b^2 = c^2" /> 两边同乘 <TeX math="\tfrac{\pi}{8}" />，等式照样成立。
          换成半圆、等边三角形、甚至任何相似的图形都行——勾股定理真正在乎的只有「平方」。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「任何三角形都满足 a² + b² = c²」">
          只有<b>直角</b>三角形才行。反例：边长 3、4、6 的三角形，<TeX math="3^2 + 4^2 = 25" /> 可
          <TeX math="6^2 = 36" />，不相等——因为 3 和 4 的夹角被「掰开」成了钝角。
          实际上这是个灵敏的直角检测器：<TeX math="a^2+b^2 > c^2" /> 说明夹角是锐角，
          <TeX math="a^2+b^2 < c^2" /> 说明是钝角，恰好相等时才是直角。
          古埃及人的绳子量的就是这个。
        </Misconception>
        <Misconception wrong="「两条直角边加起来就是斜边：a + b = c」">
          差得远。3 + 4 = 7，但斜边是 5，不是 7。相加的是<b>面积</b>（<TeX math="9 + 16 = 25" />），
          不是边长。而且 a + b 永远<b>大于</b> c——沿两条直角边绕过去，一定比斜着直穿要远，
          这正是「抄近路斜穿操场」能省路的原因（三角形两边之和大于第三边）。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question="一个直角三角形，两条直角边是 6 和 8，斜边是多少？"
          options={[
            { text: "14", correct: false, explain: "6 + 8 = 14 是把边长直接相加了。要加的是面积：先平方，再相加，最后开根号。" },
            { text: "10", correct: true, explain: "√(6² + 8²) = √(36 + 64) = √100 = 10。这是 3-4-5 每边翻倍的结果，也是一组勾股数。" },
            { text: "48", correct: false, explain: "6 × 8 = 48 是两条直角边围成的长方形面积，和斜边长度无关。" },
          ]}
        />
        <Quiz
          question="下面哪组边长能围成一个直角三角形？"
          options={[
            { text: "4、5、6", correct: false, explain: "4² + 5² = 41，而 6² = 36。41 > 36，最大角是锐角，不是直角。" },
            { text: "5、12、13", correct: true, explain: "5² + 12² = 25 + 144 = 169 = 13²，恰好相等。这是仅次于 3-4-5 的著名勾股数。" },
            { text: "2、3、4", correct: false, explain: "2² + 3² = 13，而 4² = 16。13 < 16，最大角被撑成了钝角。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          你已经用到了它最重要的推广：<b>距离公式</b>。往后学空间向量时，长方体的体对角线只是「勾股用两次」：
          <TeX math="d = \sqrt{a^2 + b^2 + c^2}" />，向量的长度也是同一个根号。
          而当你想知道直角三角形里<b>角度</b>和边的关系时（斜坡多陡？影子多长？），
          就轮到三角函数登场了——它和勾股定理的关系近到 <TeX math="\sin^2\theta + \cos^2\theta = 1" />
          本身就是一句勾股定理。
        </p>
      </Section>
    </>
  );
}
