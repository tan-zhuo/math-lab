import { useState, type ReactNode } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 一块披萨的扇形路径（第 i 份，共 d 份，从正上方开始顺时针） */
function slicePath(cx: number, cy: number, r: number, i: number, d: number): string {
  const a0 = ((-90 + (i * 360) / d) * Math.PI) / 180;
  const a1 = ((-90 + ((i + 1) * 360) / d) * Math.PI) / 180;
  const large = 360 / d > 180 ? 1 : 0;
  const x0 = cx + r * Math.cos(a0);
  const y0 = cy + r * Math.sin(a0);
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
}

/** 一个可等分、可高亮的披萨 */
function Pizza({
  cx,
  cy,
  r,
  d,
  taken,
  faded,
}: {
  cx: number;
  cy: number;
  r: number;
  d: number;
  taken: number; // 这张披萨上被取走的份数（0..d）
  faded: boolean;
}) {
  const slices: ReactNode[] = [];
  if (d === 1) {
    slices.push(
      <circle
        key="whole"
        cx={cx}
        cy={cy}
        r={r}
        fill={taken >= 1 ? "#f472b6" : "none"}
        className={taken >= 1 ? "" : "fill-zinc-200 dark:fill-zinc-700"}
      />
    );
  } else {
    for (let i = 0; i < d; i++) {
      slices.push(
        <path
          key={i}
          d={slicePath(cx, cy, r, i, d)}
          fill={i < taken ? "#f472b6" : undefined}
          className={i < taken ? "" : "fill-zinc-200 dark:fill-zinc-700"}
        />
      );
    }
  }
  return (
    <g opacity={faded ? 0.35 : 1}>
      {slices}
      <g fill="none" className="stroke-white dark:stroke-zinc-900" strokeWidth={1.5}>
        {d > 1 &&
          Array.from({ length: d }, (_, i) => {
            const a = ((-90 + (i * 360) / d) * Math.PI) / 180;
            return <line key={i} x1={cx} y1={cy} x2={cx + r * Math.cos(a)} y2={cy + r * Math.sin(a)} />;
          })}
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" strokeWidth={2} className="stroke-zinc-400 dark:stroke-zinc-500" />
    </g>
  );
}

/** 沙盒一：分披萨 + 数轴上的位置 */
function PizzaSandbox() {
  const [d, setD] = useState(4);
  const [n, setN] = useState(3);
  const reset = () => {
    setD(4);
    setN(3);
  };
  const X = (t: number) => 30 + t * 210; // 数轴：0..2 → 30..450
  const val = n / d;

  return (
    <VizPanel
      title="切披萨，然后在数轴上找到它"
      onReset={reset}
      controls={
        <>
          <Slider
            label="切成几份 (分母)"
            value={d}
            min={1}
            max={12}
            step={1}
            onChange={(v) => {
              setD(v);
              setN(Math.min(n, 2 * v));
            }}
          />
          <Slider label="取走几份 (分子)" value={n} min={0} max={2 * d} step={1} onChange={setN} />
        </>
      }
    >
      <svg viewBox="0 0 480 215" className="w-full">
        <Pizza cx={100} cy={72} r={56} d={d} taken={Math.min(n, d)} faded={false} />
        <Pizza cx={250} cy={72} r={56} d={d} taken={Math.max(0, n - d)} faded={n <= d} />
        <text x={100} y={145} textAnchor="middle" fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
          第 1 张
        </text>
        <text x={250} y={145} textAnchor="middle" fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
          {n > d ? "不够分，再开一张！" : "第 2 张（备用）"}
        </text>

        {/* 数轴：分数是数轴上的一个点！ */}
        <line x1={X(0) - 12} y1={180} x2={X(2) + 18} y2={180} strokeWidth={2} className="stroke-zinc-400 dark:stroke-zinc-500" />
        {Array.from({ length: 2 * d + 1 }, (_, k) => (
          <line
            key={k}
            x1={X(k / d)}
            y1={180}
            x2={X(k / d)}
            y2={180 - (k % d === 0 ? 10 : 5)}
            strokeWidth={k % d === 0 ? 2 : 1}
            className="stroke-zinc-400 dark:stroke-zinc-500"
          />
        ))}
        {[0, 1, 2].map((k) => (
          <text key={k} x={X(k)} y={198} textAnchor="middle" fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
            {k}
          </text>
        ))}
        <circle cx={X(val)} cy={180} r={6} fill="#f472b6" className="transition-all duration-200" />
        <text x={X(val)} y={165} textAnchor="middle" fontSize={13} fontWeight="bold" fill="#f472b6" className="transition-all duration-200">
          {n}/{d}
        </text>
      </svg>
      <div className="px-4 pb-3 text-center font-medium">
        <TeX math={`\\frac{${n}}{${d}}`} /> ＝ 把 1 切成 {d} 份，取 {n} 份
        {n % d === 0 ? (
          <span className="text-emerald-600 dark:text-emerald-400">，正好是整数 {n / d}！</span>
        ) : (
          <span className="text-zinc-500">（≈ {val.toFixed(2)}）</span>
        )}
      </div>
    </VizPanel>
  );
}

/** 一条等分长条 */
function FractionBar({ y, num, den, color }: { y: number; num: number; den: number; color: string }) {
  const W = 360;
  const H = 26;
  return (
    <g>
      <rect x={20} y={y} width={W} height={H} rx={4} fill="none" strokeWidth={2} className="stroke-zinc-400 dark:stroke-zinc-500" />
      {num > 0 && <rect x={20} y={y} width={(num / den) * W} height={H} rx={4} fill={color} className="transition-all duration-200" />}
      {Array.from({ length: den - 1 }, (_, k) => (
        <line
          key={k}
          x1={20 + ((k + 1) / den) * W}
          y1={y}
          x2={20 + ((k + 1) / den) * W}
          y2={y + H}
          className="stroke-white dark:stroke-zinc-900"
          strokeWidth={1.5}
        />
      ))}
      <text x={392} y={y + 18} fontSize={14} fontWeight="bold" fill={color}>
        {num}/{den}
      </text>
    </g>
  );
}

/** 沙盒二：长条比大小 + 等值分数 */
function CompareSandbox() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(2);
  const [c, setC] = useState(2);
  const [e, setE] = useState(3);
  const reset = () => {
    setA(1);
    setB(2);
    setC(2);
    setE(3);
  };
  const equal = a * e === c * b;
  const cmp = a * e - c * b;

  return (
    <VizPanel
      title="两条一样长的长条，谁涂得多？"
      onReset={reset}
      controls={
        <>
          <Slider label="粉条分子" value={Math.min(a, b)} min={0} max={b} step={1} onChange={setA} />
          <Slider label="粉条分母" value={b} min={1} max={12} step={1} onChange={(v) => { setB(v); setA(Math.min(a, v)); }} />
          <Slider label="蓝条分子" value={Math.min(c, e)} min={0} max={e} step={1} onChange={setC} />
          <Slider label="蓝条分母" value={e} min={1} max={12} step={1} onChange={(v) => { setE(v); setC(Math.min(c, v)); }} />
          <div className="flex flex-wrap items-center gap-2 pt-1 text-sm">
            <span className="text-zinc-500">魔法按钮（把蓝条变成）：</span>
            {[
              [1, 2],
              [2, 4],
              [3, 6],
            ].map(([cc, dd]) => (
              <button
                key={`${cc}-${dd}`}
                onClick={() => {
                  setA(1);
                  setB(2);
                  setC(cc);
                  setE(dd);
                }}
                className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-700 dark:text-sky-300 hover:bg-sky-500/25 transition-colors font-mono"
              >
                {cc}/{dd}
              </button>
            ))}
          </div>
        </>
      }
    >
      <svg viewBox="0 0 430 130" className="w-full">
        <FractionBar y={18} num={Math.min(a, b)} den={b} color="#f472b6" />
        <FractionBar y={70} num={Math.min(c, e)} den={e} color="#38bdf8" />
        {/* 对齐参考线 */}
        <line
          x1={20 + (Math.min(a, b) / b) * 360}
          y1={12}
          x2={20 + (Math.min(a, b) / b) * 360}
          y2={102}
          strokeDasharray="3 4"
          className="stroke-zinc-400 dark:stroke-zinc-500"
        />
      </svg>
      <div className="px-4 pb-3 text-center font-medium">
        {equal ? (
          <span className="text-emerald-600 dark:text-emerald-400">
            两条涂得一样多！<TeX math={`\\frac{${Math.min(a, b)}}{${b}} = \\frac{${Math.min(c, e)}}{${e}}`} /> 是等值分数 ✨
          </span>
        ) : (
          <span>
            <TeX math={`\\frac{${Math.min(a, b)}}{${b}} ${cmp > 0 ? ">" : "<"} \\frac{${Math.min(c, e)}}{${e}}`} />
            <span className="text-sm text-zinc-500 ml-2">（看涂色部分谁更长）</span>
          </span>
        )}
      </div>
    </VizPanel>
  );
}

export default function FractionEssence() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          两个小朋友分一块披萨，每人拿多少？「半块」！可是数字 0、1、2、3……里没有「半」呀。
          整数之间有大片大片的空隙，住着无数说不出名字的量。
        </p>
        <p>
          分数就是给这些量起名字的办法：<b>先把 1 切成同样大的几份，再取其中几份</b>。
          切法写在下面（分母），取法写在上面（分子）。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：切披萨，找位置">
        <p>
          上面是披萨：分母决定切几刀，分子决定拿几块。下面是<b>数轴</b>：注意那个粉色的点——
          每个分数都在数轴上有一个自己的家，<b>它自己就是一个数</b>，和 0、1、2 住在同一条街上。
        </p>
        <PizzaSandbox />
        <p className="text-sm text-zinc-500">
          试试：让分子超过分母（比如 5/4）——一张披萨不够了，点会跳过 1！再试试 8/4，点正好落在 2 上。
          分母不动、分子加 1，点每次跳的步子一样大吗？
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          <TeX math="\frac{3}{4}" /> 不是「3 和 4 摞在一起」，而是一个动作的结果：
          切 4 份、取 3 份。它是数轴上一个<b>确定的点</b>，比 0 大、比 1 小，
          离 1 只差一小步（差 <TeX math="\frac{1}{4}" />）。
        </p>
        <p>
          分母是「切多细」：切的份数越多，每份越小——所以 <TeX math="\frac{1}{8}" /> 反而比{" "}
          <TeX math="\frac{1}{2}" /> 小得多。分子是「拿几份」：拿得够多，
          分数完全可以超过 1（这就是假分数，一点也不假！）。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：长条比大小">
        <p>
          两个分数谁大？别看数字，<b>看长度</b>！两条一样长的长条，各自按分母切开、按分子涂色，
          谁涂得长谁就大。再按按「魔法按钮」：1/2、2/4、3/6……涂出来居然一样长！
        </p>
        <CompareSandbox />
        <p className="text-sm text-zinc-500">
          试试：把粉条调成 1/2，蓝条调成 6/12。切法完全不同，长度却分毫不差——
          <b>同一个点，可以有很多个名字</b>，这就是等值分数。
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="为什么分母越大，每份反而越小？"
          hint="同一块披萨，分给 2 个人和分给 8 个人，每人拿到的一样多吗？"
        >
          披萨总共就那么大！分的人越多（分母越大），每人分到的自然越少。
          所以 <TeX math="\frac{1}{8} < \frac{1}{2}" />——分母在下面「压着」，
          它越大，每一份就被压得越小。
        </Reveal>
        <Reveal
          question="1/2 和 2/4 数字明明不一样，为什么是同一个数？"
          hint="把切成 2 份的披萨，每份再对半切一刀，你拿到的披萨变多了吗？"
        >
          切成 2 份取 1 份，然后把每份再切一半：现在是 4 份里取 2 份——
          刀多切了一次，<b>你手里的披萨一克没变</b>。
          切得更细、取得更多，两边正好抵消。所以数轴上它们是同一个点，只是名字不同。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「1/3 比 1/2 大，因为 3 比 2 大」">
          恰恰相反！分母是「切几份」：切 3 份比切 2 份切得更碎，每份更小。
          去沙盒里摆一摆：1/3 的长条只涂到 0.33，1/2 涂到一半。
          <b>分子相同的时候，分母越大，分数越小</b>。
        </Misconception>
        <Misconception wrong="「分数只是两个数摞在一起，不是一个真正的数」">
          分数是货真价实的一个数！证据就是数轴：<TeX math="\frac{3}{4}" /> 在数轴上有一个确定的位置，
          能比大小（比 <TeX math="\frac{1}{2}" /> 大），能做加减（<TeX math="\frac{1}{4}+\frac{1}{2}=\frac{3}{4}" />）。
          写成上下两层只是它的「写法」，就像 12 要写成两个数字一样。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question="一块披萨切成 8 份，你吃了 3 份，剩下的是这块披萨的几分之几？"
          options={[
            { text: "3/8", correct: false, explain: "3/8 是你吃掉的部分。问的是剩下的哦。" },
            { text: "5/8", correct: true, explain: "对！8 份吃了 3 份，还剩 5 份，就是 5/8。吃掉的加剩下的正好是 8/8 = 1。" },
            { text: "5/3", correct: false, explain: "分母应该是「总共切了几份」，一直是 8，不会变成 3。" },
          ]}
        />
        <Quiz
          question={
            <>
              <TeX math="\frac{3}{4}" /> 和 <TeX math="\frac{2}{3}" />，谁大？
            </>
          }
          options={[
            { text: "3/4 大", correct: true, explain: "对！切成 12 份来看：3/4 = 9/12，2/3 = 8/12，9 份比 8 份多。也可以想：3/4 离 1 只差 1/4，2/3 离 1 差 1/3，差得少的更大。" },
            { text: "2/3 大", correct: false, explain: "通分试试：3/4 = 9/12，2/3 = 8/12。涂色长条也能看出 3/4 更长一点。" },
            { text: "一样大", correct: false, explain: "不是等值分数：3×3 = 9 和 2×4 = 8 不相等，所以两个点不在同一个位置。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          「分数是数轴上的点」这个想法，会在初中长成一整条<b>数轴世界</b>：负数、小数、有理数都要住进来。
          而「同一个数有很多名字」的魔法，就是以后<b>通分、约分</b>的全部秘密。
        </p>
      </Section>
    </>
  );
}
