import { useEffect, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

const MAX_STEPS = 20;

/** 第 n 步之后的位置：0 → 1 → 1.5 → 1.75 → …（每次走剩余的一半） */
const posAfter = (n: number) => 2 - 2 * Math.pow(0.5, n);

function fmt(v: number): string {
  if (v === 0) return "0";
  if (v < 0.0001) return v.toExponential(2);
  return String(Math.round(v * 1e7) / 1e7);
}

// ── 沙盒一：芝诺走一半 ───────────────────────────────
function ZenoSandbox() {
  const [steps, setSteps] = useState(0);
  const [auto, setAuto] = useState(false);
  const timer = useRef(0);

  useEffect(() => {
    if (!auto) return;
    timer.current = window.setInterval(() => {
      setSteps((s) => {
        if (s >= MAX_STEPS) {
          setAuto(false);
          return s;
        }
        return s + 1;
      });
    }, 160);
    return () => window.clearInterval(timer.current);
  }, [auto]);

  const reset = () => {
    setAuto(false);
    setSteps(0);
  };

  const pos = posAfter(steps);
  const gap = 2 - pos;

  const X0 = 24, X1 = 416;
  const sx = (v: number) => X0 + (v / 2) * (X1 - X0);

  const marks: number[] = [];
  for (let i = 1; i <= steps; i++) marks.push(posAfter(i));

  const seq = marks.map((m) => fmt(m));
  const shown = seq.length <= 7 ? seq : [...seq.slice(0, 3), "…", ...seq.slice(-3)];

  return (
    <VizPanel
      title="从 0 出发去 2，每次只走剩余距离的一半"
      onReset={reset}
      controls={
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => { setAuto(false); setSteps((s) => Math.min(s + 1, MAX_STEPS)); }}
            className="px-3 py-1 rounded-lg border border-indigo-400/60 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-sm hover:bg-indigo-500/20 transition-colors"
          >
            👣 再走一半
          </button>
          <button
            onClick={() => setAuto((v) => !v)}
            className="px-3 py-1 rounded-lg border border-amber-400/60 bg-amber-500/10 text-amber-700 dark:text-amber-400 text-sm hover:bg-amber-500/20 transition-colors"
          >
            {auto ? "⏸ 暂停" : `▶ 自动播放到 ${MAX_STEPS} 步`}
          </button>
          <span className="text-xs text-zinc-500 ml-auto">已走 {steps} 步</span>
        </div>
      }
    >
      <div className="p-3 space-y-3">
        <svg viewBox="0 0 440 110" className="w-full">
          <line x1={X0} y1={55} x2={X1} y2={55} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={2} />
          {[0, 1, 2].map((v) => (
            <g key={v}>
              <line x1={sx(v)} y1={49} x2={sx(v)} y2={61} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.5} />
              <text x={sx(v)} y={78} textAnchor="middle" className="fill-zinc-500 text-[11px] font-mono">{v}</text>
            </g>
          ))}
          {/* 终点旗 */}
          <line x1={sx(2)} y1={55} x2={sx(2)} y2={22} stroke="#34d399" strokeWidth={2} />
          <polygon points={`${sx(2)},22 ${sx(2) + 16},28 ${sx(2)},34`} fill="#34d399" />
          {/* 剩余距离（红色段） */}
          {gap > 0.004 && (
            <line x1={sx(pos)} y1={55} x2={sx(2)} y2={55} stroke="#fb7185" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
          )}
          {/* 每一步的落点 */}
          {marks.map((m, i) => (
            <g key={i}>
              <circle cx={sx(m)} cy={55} r={3.5} fill="#818cf8" opacity={0.85} />
              {i < 3 && (
                <text x={sx(m)} y={40} textAnchor="middle" className="fill-indigo-400 text-[10px] font-mono">{fmt(m)}</text>
              )}
            </g>
          ))}
          {/* 行走者 */}
          <circle cx={sx(pos)} cy={55} r={7} fill="#facc15" />
          <text x={sx(pos)} y={98} textAnchor="middle" className="fill-yellow-500 text-[11px] font-mono">
            {fmt(pos)}
          </text>
        </svg>

        <div className="text-sm space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-zinc-500 text-xs">落点数列：</span>
            {shown.map((s, i) => (
              <span key={i} className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-mono text-xs">{s}</span>
            ))}
            {steps > 0 && <span className="text-zinc-400 text-xs">→ 2 ?</span>}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-zinc-500 text-xs shrink-0">距终点还差：</span>
            <div className="h-3 rounded-full bg-zinc-200 dark:bg-zinc-800 flex-1 overflow-hidden">
              <div className="h-full rounded-full bg-rose-400 transition-all" style={{ width: `${Math.max((gap / 2) * 100, gap > 0 ? 0.6 : 0)}%` }} />
            </div>
            <span className="font-mono text-xs text-rose-500 shrink-0 w-24 text-right">{fmt(gap)}</span>
          </div>
          <p className="text-xs text-zinc-500">
            差距 = <TeX math={`2\\times\\left(\\tfrac{1}{2}\\right)^{${steps}}`} />。它被反复砍半，越来越小，
            但每一步之后都<b>严格大于 0</b>。
          </p>
        </div>
      </div>
    </VizPanel>
  );
}

// ── 沙盒二：吃掉一个正方形 ───────────────────────────
function SquareEater() {
  const [n, setN] = useState(3);
  const reset = () => setN(3);

  const SIZE = 220;
  const colors = ["#818cf8", "#f472b6", "#facc15", "#34d399", "#38bdf8", "#a78bfa"];

  // 交替竖切/横切，每次吃掉剩余部分的一半
  const rects: { x: number; y: number; w: number; h: number; i: number }[] = [];
  let x = 0, y = 0, w = SIZE, h = SIZE;
  for (let i = 1; i <= n; i++) {
    if (i % 2 === 1) {
      rects.push({ x, y, w: w / 2, h, i });
      x += w / 2;
      w /= 2;
    } else {
      rects.push({ x, y, w, h: h / 2, i });
      y += h / 2;
      h /= 2;
    }
  }
  const sum = 1 - Math.pow(0.5, n);

  return (
    <VizPanel
      title="一块面积为 1 的正方形，每次吃掉剩余的一半"
      onReset={reset}
      controls={
        <Slider label="吃到第 n 口" value={n} min={1} max={12} step={1} onChange={setN} />
      }
    >
      <div className="p-3 flex flex-wrap items-center gap-5">
        <svg viewBox={`-2 -2 ${SIZE + 4} ${SIZE + 4}`} className="w-56 max-w-full">
          <rect x={0} y={0} width={SIZE} height={SIZE} fill="none" className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={2} />
          {rects.map((r) => (
            <g key={r.i}>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={colors[(r.i - 1) % colors.length]} opacity={0.75} className="transition-opacity hover:opacity-100" />
              {r.i <= 4 && (
                <text x={r.x + r.w / 2} y={r.y + r.h / 2 + 4} textAnchor="middle" className="fill-zinc-900 text-[13px] font-mono">
                  {r.i === 1 ? "½" : r.i === 2 ? "¼" : r.i === 3 ? "⅛" : "1/16"}
                </text>
              )}
            </g>
          ))}
        </svg>
        <div className="text-sm space-y-2 min-w-48 flex-1">
          <TeX block math={`\\sum_{k=1}^{${n}}\\left(\\tfrac{1}{2}\\right)^{k} = 1-\\left(\\tfrac{1}{2}\\right)^{${n}} = ${fmt(sum)}`} />
          <p className="text-xs text-zinc-500">
            白色空隙 = 还没吃到的 <TeX math={`\\left(\\tfrac{1}{2}\\right)^{${n}}`} /> = {fmt(1 - sum)}。
            它永远存在，但你指定多小它就能多小——这就是「和的极限是 1」的意思。
          </p>
        </div>
      </div>
    </VizPanel>
  );
}

// ── 页面正文 ─────────────────────────────────────────
export default function SequencesLimits() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          两千多年前，芝诺提出一个刁钻的问题：想走到终点，得先走一半；剩下的还得先走一半；
          再剩下的又得先走一半……<b>要完成无穷多个步骤，那不是永远到不了吗？</b>
          可现实里你抬脚就能走到终点。悖论出在哪？
        </p>
        <p>
          解开它需要一个新武器：<b>极限</b>——一种严肃对待「无限多步加起来是多少」的办法。
          它是整座微积分大厦的第一块砖。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：亲自走一遍芝诺的路">
        <p>
          从 0 出发去 2。规则：每按一次按钮，走<b>剩余距离的一半</b>。
          落点依次是 1, 1.5, 1.75, 1.875, …——注意看红色的「剩余距离」条。
        </p>
        <ZenoSandbox />
        <p className="text-sm text-zinc-500">
          试试：先手动走几步感受「差距砍半」，再点自动播放。走到 20 步时差距只剩约 0.000002——
          肉眼早已分不清你和终点，但数学上你<b>仍然没到</b>。这两件事居然能同时成立，就是本页的核心。
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          芝诺偷换了一个概念：「无穷多个步骤」不等于「无穷长的时间」。每一步花的时间也在减半，
          无穷多段时间加起来是<b>有限的</b>——就像无穷多段距离 <TeX math="1+\tfrac12+\tfrac14+\cdots" /> 加起来是 2。
        </p>
        <p>
          极限的说法很讲究：我们<b>不说</b>「数列最终到达 2」，而说「数列<b>收敛到</b> 2」——
          意思是：随便你提一个多小的误差（0.001？0.0000001？），走足够多步之后，
          差距就永远比它还小。<b>极限不问「到没到」，只问「能不能任意接近」</b>。
          2 不是数列的某一项，而是这串数唯一「拼命靠近」的目标。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：把无穷和「看」出来">
        <p>
          把 <TeX math="\tfrac12+\tfrac14+\tfrac18+\cdots" /> 画成吃正方形：每一口吃掉剩下的一半。
          所有的「口」都装在面积为 1 的正方形里，所以这个无穷和不可能超过 1；
          而空隙被无限压榨，所以它恰好<b>是</b> 1。
        </p>
        <SquareEater />
        <p className="text-sm text-zinc-500">
          试试：把 n 拉到 12，空隙已经小到看不见了——但式子告诉你它还是 1/4096。
          「看不见」和「等于零」的差别，正是极限要说清楚的事。
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="项越来越小的无穷和，是不是一定收敛？比如 1 + 1/2 + 1/3 + 1/4 + …（调和级数）？"
          hint="把它分组：1/3+1/4 加起来超过多少？1/5+1/6+1/7+1/8 呢？"
        >
          <p>
            不一定！调和级数的项也趋于 0，它的和却<b>发散</b>。分组看：
            <TeX math="\tfrac13+\tfrac14 > \tfrac14+\tfrac14 = \tfrac12" />，
            <TeX math="\tfrac15+\cdots+\tfrac18 > 4\times\tfrac18 = \tfrac12" />，
            接下来 16 项又超过 1/2……可以无限凑出「超过 1/2 的一包」，总和想多大有多大。
            关键差别：等比数列 <TeX math="(1/2)^n" /> 是<b>按比例</b>缩小，缩得够快；
            1/n 只是「慢吞吞地」变小，不够快。「项趋于 0」是收敛的必要条件，远不是充分条件。
          </p>
        </Reveal>
        <Reveal
          question="0.999…（9 无限循环）到底等于 1，还是只是「接近 1」？"
          hint="0.999… 正是数列 0.9, 0.99, 0.999, … 的极限。它和芝诺的落点数列像不像？"
        >
          <p>
            <b>严格等于 1</b>。0.9, 0.99, 0.999, … 每一项都不是 1，但记号「0.999…」指的不是某一项，
            而是这串数的<b>极限</b>——与 1 的差距是 0.1, 0.01, 0.001, …，可以任意小，极限只能是 1。
            也可以硬算：设 <TeX math="x=0.999\ldots" />，则 <TeX math="10x-x=9" />，得 <TeX math="x=1" />。
            觉得别扭，是因为把「无限小数」误当成了「写到某一位就停的数」。
          </p>
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「无穷多个正数加起来，肯定是无穷大」">
          沙盒二就是反例：<TeX math="\tfrac12+\tfrac14+\tfrac18+\cdots" /> 有无穷多个正数项，
          却全部装进一个面积为 1 的正方形，和恰好是 1。无穷多个项相加，结局取决于项缩小的<b>速度</b>：
          缩得快（等比），和有限；缩得慢（调和），和无穷。
        </Misconception>
        <Misconception wrong="「数列收敛到 2，意味着走到某一步就真的等于 2 了」">
          芝诺的落点 1, 1.5, 1.75, … 每一项都<b>严格小于 2</b>——第一百万步也不例外，
          差距 <TeX math="2^{1-n}" /> 永远是正数。「收敛到 2」描述的是整体趋势（任意接近），
          不是某一项的成绩。极限是数列的「目的地」，不必是它的「停靠站」。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              数列 <TeX math="a_n=\dfrac{n}{n+1}" />（即 <TeX math="\tfrac12,\tfrac23,\tfrac34,\ldots" />）的极限是多少？
            </>
          }
          options={[
            { text: "1", correct: true, explain: "与 1 的差距是 1/(n+1)，随 n 增大可以任意小。分子分母越来越「势均力敌」，比值贴向 1。" },
            { text: "0", correct: false, explain: "趋于 0 的是差距 1/(n+1)，不是数列本身。数列的值 0.5, 0.67, 0.75, … 一路上涨。" },
            { text: "不存在", correct: false, explain: "这个数列单调递增又永远小于 1，乖乖地挤向 1——极限存在且等于 1。" },
          ]}
        />
        <Quiz
          question={
            <>
              等比数列求和 <TeX math="1+\tfrac13+\tfrac19+\tfrac1{27}+\cdots" /> 的极限是多少？
            </>
          }
          options={[
            { text: "3/2", correct: true, explain: "公比 q=1/3，无穷和 = 首项/(1−q) = 1/(2/3) = 3/2。也可以模仿吃正方形：每次吃剩余的 1/3 也能画出来。" },
            { text: "2", correct: false, explain: "2 是公比为 1/2 时的答案（首项为 1）。这里每项缩得更快（×1/3），总和更小。" },
            { text: "无穷大", correct: false, explain: "公比 1/3 < 1，项按比例快速缩小，和是有限的——这正是等比与调和的分水岭。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          「差距可以任意小」这句话，到了大学会被打磨成著名的 ε-N 语言，成为极限的正式定义。
          而极限一旦站稳，微积分的两大主角就登场了：<b>导数</b>是「差距缩到极限」的斜率，
          <b>积分</b>是「无穷多薄片求和」的极限——你刚在正方形里吃过一次了。
        </p>
      </Section>
    </>
  );
}
