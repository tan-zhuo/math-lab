import { useEffect, useRef, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/** 从离散分布中抽一次奖 */
function sample(values: number[], probs: number[]): number {
  const r = Math.random();
  let acc = 0;
  for (let i = 0; i < probs.length; i++) {
    acc += probs[i];
    if (r < acc) return values[i];
  }
  return values[values.length - 1];
}

const PRIZE_COLORS = ["#34d399", "#38bdf8", "#f472b6"];

/** 沙盒一：可编辑的彩票 + 杠杆图（期望 = 重心） */
function LotterySandbox() {
  const [v1, setV1] = useState(0);
  const [v2, setV2] = useState(8);
  const [v3, setV3] = useState(50);
  const [w1, setW1] = useState(70);
  const [w2, setW2] = useState(25);
  const [w3, setW3] = useState(5);
  const reset = () => {
    setV1(0);
    setV2(8);
    setV3(50);
    setW1(70);
    setW2(25);
    setW3(5);
  };

  const total = w1 + w2 + w3;
  const values = [v1, v2, v3];
  const probs = [w1 / total, w2 / total, w3 / total];
  const E = values[0] * probs[0] + values[1] * probs[1] + values[2] * probs[2];

  // 数轴：奖金 0..100 元 映射到 x 像素 30..370
  const px = (v: number) => 30 + (v / 100) * 340;
  const axisY = 88;

  return (
    <VizPanel
      title="三档奖金的彩票：调奖金和权重，看重心（支点）滑动"
      onReset={reset}
      controls={
        <>
          <Slider label="奖金一（元）" value={v1} min={0} max={100} step={1} onChange={setV1} />
          <Slider label="权重一" value={w1} min={1} max={100} step={1} onChange={setW1} format={() => `p=${(probs[0] * 100).toFixed(0)}%`} />
          <Slider label="奖金二（元）" value={v2} min={0} max={100} step={1} onChange={setV2} />
          <Slider label="权重二" value={w2} min={1} max={100} step={1} onChange={setW2} format={() => `p=${(probs[1] * 100).toFixed(0)}%`} />
          <Slider label="奖金三（元）" value={v3} min={0} max={100} step={1} onChange={setV3} />
          <Slider label="权重三" value={w3} min={1} max={100} step={1} onChange={setW3} format={() => `p=${(probs[2] * 100).toFixed(0)}%`} />
        </>
      }
    >
      <div className="p-4">
        <svg viewBox="0 0 400 130" className="w-full">
          {/* 数轴 */}
          <line x1={30} y1={axisY} x2={370} y2={axisY} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={2} />
          {[0, 25, 50, 75, 100].map((t) => (
            <g key={t}>
              <line x1={px(t)} y1={axisY} x2={px(t)} y2={axisY + 5} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} />
              <text x={px(t)} y={axisY + 16} textAnchor="middle" fontSize={9} className="fill-zinc-500 dark:fill-zinc-400">
                {t}元
              </text>
            </g>
          ))}
          {/* 三个砝码：位置 = 奖金，大小 = 概率 */}
          {values.map((v, i) => {
            const r = 5 + 16 * probs[i];
            return (
              <g key={i}>
                <line x1={px(v)} y1={axisY} x2={px(v)} y2={axisY - 2 - 2 * r} stroke={PRIZE_COLORS[i]} strokeWidth={1} opacity={0.5} />
                <circle cx={px(v)} cy={axisY - 2 - r} r={r} fill={PRIZE_COLORS[i]} opacity={0.85} />
                <text x={px(v)} y={axisY - 8 - 2 * r} textAnchor="middle" fontSize={9} fill={PRIZE_COLORS[i]}>
                  {v}元·{(probs[i] * 100).toFixed(0)}%
                </text>
              </g>
            );
          })}
          {/* 支点（重心） */}
          <polygon
            points={`${px(E)},${axisY + 2} ${px(E) - 8},${axisY + 22} ${px(E) + 8},${axisY + 22}`}
            fill="#facc15"
          />
          <text x={px(E)} y={axisY + 34} textAnchor="middle" fontSize={10} fontWeight="bold" className="fill-amber-600 dark:fill-yellow-300">
            E = {E.toFixed(2)} 元
          </text>
        </svg>
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
          <span>
            <TeX math="E = \sum_i x_i \, p_i" /> ={" "}
            <span className="font-mono">
              {values.map((v, i) => `${v}×${probs[i].toFixed(2)}`).join(" + ")} = {E.toFixed(2)}
            </span>{" "}
            元
          </span>
          <span
            className={
              E > 5
                ? "font-medium text-emerald-600 dark:text-emerald-400"
                : "font-medium text-rose-600 dark:text-rose-400"
            }
          >
            票价 5 元 → {E > 5 ? `值得买：长期平均每张赚 ${(E - 5).toFixed(2)} 元` : `不值得买：长期平均每张亏 ${(5 - E).toFixed(2)} 元`}
          </span>
        </div>
      </div>
    </VizPanel>
  );
}

/** 累计平均折线图（可画一条或两条线） */
function AvgChart({
  series,
  E,
  ymaxFloor,
}: {
  series: { data: number[]; color: string; label: string }[];
  E: number;
  ymaxFloor: number;
}) {
  const W = 400;
  const H = 170;
  const L = 36;
  const R = 8;
  const T = 12;
  const B = 20;
  const n = Math.max(...series.map((s) => s.data.length));
  const xmax = Math.max(n, 50);
  let ymax = ymaxFloor;
  for (const s of series) for (const y of s.data) ymax = Math.max(ymax, y);
  ymax *= 1.08;
  const xpx = (i: number) => L + (i / (xmax - 1)) * (W - L - R);
  const ypx = (y: number) => T + (1 - y / ymax) * (H - T - B);

  const toPoints = (data: number[]) => {
    const step = Math.max(1, Math.floor(data.length / 400));
    const pts: string[] = [];
    for (let i = 0; i < data.length; i += step) pts.push(`${xpx(i).toFixed(1)},${ypx(data[i]).toFixed(1)}`);
    if ((data.length - 1) % step !== 0) pts.push(`${xpx(data.length - 1).toFixed(1)},${ypx(data[data.length - 1]).toFixed(1)}`);
    return pts.join(" ");
  };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {/* 坐标轴 */}
      <line x1={L} y1={T} x2={L} y2={H - B} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} />
      <line x1={L} y1={H - B} x2={W - R} y2={H - B} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} />
      <text x={L - 4} y={T + 4} textAnchor="end" fontSize={9} className="fill-zinc-500 dark:fill-zinc-400">
        {ymax.toFixed(0)}
      </text>
      <text x={L - 4} y={H - B + 3} textAnchor="end" fontSize={9} className="fill-zinc-500 dark:fill-zinc-400">
        0
      </text>
      <text x={W - R} y={H - 6} textAnchor="end" fontSize={9} className="fill-zinc-500 dark:fill-zinc-400">
        第 {n} 次抽奖 →
      </text>
      {/* 期望虚线 */}
      <line x1={L} y1={ypx(E)} x2={W - R} y2={ypx(E)} stroke="#facc15" strokeWidth={1.5} strokeDasharray="6 4" />
      <text x={W - R} y={ypx(E) - 4} textAnchor="end" fontSize={9} className="fill-amber-600 dark:fill-yellow-300">
        E = {E.toFixed(2)}
      </text>
      {/* 累计平均折线 */}
      {series.map(
        (s, i) =>
          s.data.length > 1 && (
            <polyline key={i} points={toPoints(s.data)} fill="none" stroke={s.color} strokeWidth={1.5} />
          )
      )}
      {/* 图例 */}
      {series.length > 1 &&
        series.map((s, i) => (
          <g key={`lg${i}`}>
            <line x1={L + 8} y1={T + 8 + i * 13} x2={L + 26} y2={T + 8 + i * 13} stroke={s.color} strokeWidth={2} />
            <text x={L + 31} y={T + 11 + i * 13} fontSize={9} className="fill-zinc-600 dark:fill-zinc-300">
              {s.label}
            </text>
          </g>
        ))}
    </svg>
  );
}

const LLN_VALUES = [0, 8, 50];
const LLN_PROBS = [0.7, 0.25, 0.05];
const LLN_E = 4.5;
const CAP = 2000;

/** 沙盒二：大数定律进行时 */
function LLNSandbox() {
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(5);
  const [, setTick] = useState(0);
  const avgRef = useRef<number[]>([]);
  const sumRef = useRef(0);
  const speedRef = useRef(speed);
  speedRef.current = speed;

  const restart = () => {
    avgRef.current = [];
    sumRef.current = 0;
    setRunning(false);
    setTick((t) => t + 1);
  };

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const step = () => {
      for (let k = 0; k < speedRef.current && avgRef.current.length < CAP; k++) {
        sumRef.current += sample(LLN_VALUES, LLN_PROBS);
        avgRef.current.push(sumRef.current / (avgRef.current.length + 1));
      }
      setTick((t) => t + 1);
      if (avgRef.current.length < CAP) raf = requestAnimationFrame(step);
      else setRunning(false);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const n = avgRef.current.length;
  const cur = n > 0 ? avgRef.current[n - 1] : null;

  return (
    <VizPanel
      title="连续抽同一张彩票（70% 中 0 元、25% 中 8 元、5% 中 50 元），画累计平均"
      onReset={restart}
      controls={
        <>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRunning((r) => !r)}
              disabled={n >= CAP}
              className="text-sm px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors disabled:opacity-40"
            >
              {running ? "暂停" : "▶ 抽起来"}
            </button>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              已抽 <span className="font-mono tabular-nums">{n}</span> 次
              {cur !== null && (
                <>
                  ，累计平均 <span className="font-mono tabular-nums">{cur.toFixed(2)}</span> 元
                </>
              )}
              {n >= CAP && "（已抽满，点重置再来）"}
            </span>
          </div>
          <Slider label="速度" value={speed} min={1} max={50} step={1} onChange={setSpeed} format={(v) => `${v} 次/帧`} />
        </>
      }
    >
      <div className="p-4">
        <AvgChart series={[{ data: avgRef.current, color: "#38bdf8", label: "累计平均" }]} E={LLN_E} ymaxFloor={12} />
      </div>
    </VizPanel>
  );
}

// 两个期望同为 10 元的转盘
const STABLE_VALUES = [8, 10, 12];
const STABLE_PROBS = [1 / 3, 1 / 3, 1 / 3];
const ALLIN_VALUES = [0, 100];
const ALLIN_PROBS = [0.9, 0.1];

/** 沙盒三：期望相同、波动不同的两个转盘 */
function VarianceSandbox() {
  const [running, setRunning] = useState(false);
  const [, setTick] = useState(0);
  const aRef = useRef<number[]>([]);
  const bRef = useRef<number[]>([]);
  const sumA = useRef(0);
  const sumB = useRef(0);

  const restart = () => {
    aRef.current = [];
    bRef.current = [];
    sumA.current = 0;
    sumB.current = 0;
    setRunning(false);
    setTick((t) => t + 1);
  };

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const step = () => {
      for (let k = 0; k < 8 && aRef.current.length < CAP; k++) {
        sumA.current += sample(STABLE_VALUES, STABLE_PROBS);
        aRef.current.push(sumA.current / (aRef.current.length + 1));
        sumB.current += sample(ALLIN_VALUES, ALLIN_PROBS);
        bRef.current.push(sumB.current / (bRef.current.length + 1));
      }
      setTick((t) => t + 1);
      if (aRef.current.length < CAP) raf = requestAnimationFrame(step);
      else setRunning(false);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const n = aRef.current.length;

  return (
    <VizPanel
      title="转盘 A：稳拿 8/10/12 元；转盘 B：九成 0 元、一成 100 元。期望都是 10 元"
      onReset={restart}
      controls={
        <div className="flex items-center gap-2">
          <button
            onClick={() => setRunning((r) => !r)}
            disabled={n >= CAP}
            className="text-sm px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors disabled:opacity-40"
          >
            {running ? "暂停" : "▶ 两个一起转"}
          </button>
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            已各转 <span className="font-mono tabular-nums">{n}</span> 次
          </span>
        </div>
      }
    >
      <div className="p-4">
        <AvgChart
          series={[
            { data: aRef.current, color: "#34d399", label: "A：稳定小奖" },
            { data: bRef.current, color: "#f472b6", label: "B：一把梭哈" },
          ]}
          E={10}
          ymaxFloor={22}
        />
      </div>
    </VizPanel>
  );
}

export default function ExpectationLLN() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          抽一次奖、掷一次骰子、买一次保险——单次结果谁也说不准。但奇怪的是，赌场和保险公司
          年年稳定盈利，好像随机对它们不起作用。它们靠的不是预知未来，而是一个数：
          <b>期望</b>。它回答的不是「这次会出什么」，而是「<b>平均下来值多少</b>」。
        </p>
        <p>
          有了这个数，「要不要买这张彩票」「这份合同划不划算」就从玄学变成了算术。
          期望是整个概率论通往决策的第一座桥。
        </p>
      </Section>

      <Section title="核心沙盒：给随机称重">
        <p>
          下面是一张可以随意改装的彩票：三档奖金，各自有一个中奖概率（权重会自动归一化成
          总和为 1 的概率）。期望的算法很直接——每档奖金乘上它的概率，再加起来：
          <TeX math="E = \sum_i x_i p_i" />。
        </p>
        <p>
          注意看那个黄色三角：把每档奖金想成数轴上的一个砝码，<b>位置是奖金、重量是概率</b>，
          期望恰好就是让整根杠杆平衡的<b>支点</b>——随机变量的重心。
        </p>
        <LotterySandbox />
        <p className="text-sm text-zinc-500">
          试试：把奖金三拉到 100 元，支点动了多少？再把它的权重压到最低，支点为什么几乎不理它？
          你能调出一张恰好「值回票价」（E = 5 元）的彩票吗？
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          期望是<b>加权平均</b>：大概率的结果说话声音大，小概率的结果哪怕数值惊人，
          对重心的拉动也有限。这就是为什么「一亿分之一中五百万」听起来诱人，
          算出来的期望却常常连票价都不到。
        </p>
        <p>
          另一个关键：期望是个<b>确定的数</b>，不带一点随机。随机的是每次的结果，
          不随机的是它们的重心。概率论最漂亮的套路就在这里——不去预测单次，
          而是找出随机背后那些确定的量。
        </p>
      </Section>

      <Section title="动手操作：大数定律进行时">
        <p>
          期望说「平均下来值 4.5 元」，凭什么信它？按下按钮，让机器替你连抽两千次，
          盯住<b>累计平均值</b>那条线。
        </p>
        <LLNSandbox />
        <p className="text-sm text-zinc-500">
          试试：前几十次那条线上蹿下跳（撞上一次 50 元大奖就猛地弹起来），几百次之后却被
          虚线「吸」住了。重开几轮，每轮开头的路径都不一样，结局却一样——这就是<b>大数定律</b>：
          次数够多时，样本平均几乎必然收敛到期望。
        </p>
        <p>
          所以期望不是「你这次会得到的数」，而是<b>长跑的终点</b>。再看一个更微妙的现象：
          两个转盘期望都是 10 元，收敛的过程却完全是两种性格。
        </p>
        <VarianceSandbox />
        <p className="text-sm text-zinc-500">
          试试：绿线很快就贴住虚线，粉线却要抖上好一阵——每次 0 元、0 元、突然 100 元，
          平均值被反复拽来拽去。期望只管「重心在哪」，不管「晃得多凶」。
          描述这种晃动幅度的量，就是下一步要认识的<b>方差</b>的萌芽。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="一个标准骰子的期望是 3.5，可骰子永远掷不出 3.5。这个数还有意义吗？"
          hint="想想它对「掷 1000 次的总点数」能说什么。"
        >
          意义极大。它预言：掷 1000 次，总点数几乎必然在 3500 附近。期望的意义从来不在单次，
          而在长期——它是重心，不是某个具体砝码的位置。骰子上没有 3.5 这一面，
          就像跷跷板的支点处不必真的坐着一个人。
        </Reveal>
        <Reveal
          question="赌场某个游戏对玩家的期望是 -2 元/局。某晚一位玩家连赢十局，赌场慌吗？"
          hint="赌场一晚上要开多少局？大数定律替谁打工？"
        >
          不慌。赌场一晚开成千上万局，大数定律保证它的<b>总体</b>平均收益紧贴 +2 元/局。
          个别玩家的短期好运只是折线前段的「上蹿下跳」，抹不动重心。
          赌场的商业模式，本质上就是把大数定律当员工。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「期望就是最可能出现的结果」">
          完全是两码事。期望可以是任何一次都不会出现的值：骰子的期望是 3.5，骰面上根本没有；
          上面那张默认彩票期望 4.5 元，而单次最可能的结果其实是 0 元（概率 70%）。
          期望是重心，「最可能的结果」是最重的那个砝码——杠杆图上一眼就能看出它们不在同一处。
        </Misconception>
        <Misconception wrong="「连输几把之后，期望会补偿我，该赢了」">
          不会。每一次抽奖都是独立的，硬币和转盘没有记忆，也不欠账。大数定律说的是
          「平均值会收敛」，靠的不是未来「多赢几把补回来」，而是随着次数变大，
          早期的输赢<b>被分母稀释</b>：先输 10 元，之后每把期望照旧，只是 10 元摊到一万把里
          变得微不足道。认为「该赢了」的想法有个专名——赌徒谬误。
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              一张彩票：90% 中 0 元，9% 中 10 元，1% 中 200 元。它的期望是多少？
            </>
          }
          options={[
            {
              text: "70 元，三档奖金的平均 (0+10+200)/3",
              correct: false,
              explain: "直接平均等于假装三档概率相同。概率是砝码的重量，不能扔掉。",
            },
            {
              text: "2.9 元",
              correct: true,
              explain: "E = 0×0.9 + 10×0.09 + 200×0.01 = 0.9 + 2 = 2.9 元。大奖看着唬人，权重太小。",
            },
            {
              text: "0 元，因为最可能中 0 元",
              correct: false,
              explain: "「最可能的结果」不是期望。重心被 10 元和 200 元两个砝码拉离了 0。",
            },
          ]}
        />
        <Quiz
          question="用 5 元买「期望 4.5 元」的彩票，连买 10000 张，最可能的处境是？"
          options={[
            {
              text: "大约亏 5000 元",
              correct: true,
              explain: "每张平均亏 0.5 元，大数定律让总账几乎必然贴近 10000 × (-0.5) = -5000 元。",
            },
            {
              text: "说不准，随机的事没法估计",
              correct: false,
              explain: "单张说不准，一万张反而很准——这正是大数定律的威力：数量越大，平均越确定。",
            },
            {
              text: "基本打平，因为赢的和输的会互相抵消",
              correct: false,
              explain: "只有期望恰好等于票价才会打平。这里重心在 4.5 元，比票价低，抵消完还剩系统性的亏损。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          往回看，它接住了初中的「概率初步」：概率给每个结果称好了重，期望负责把它们拼成一个数。
          往前看，两条路都从这里出发——一条问「围绕重心晃得多凶」，通向<b>方差与标准差</b>
          （你已经在两个转盘的对比里见过它的影子）；另一条问「看到新证据后，该怎么更新对概率的估计」，
          通向<b>贝叶斯</b>。而「用一个确定的数概括随机」这个思想，会贯穿统计与机器学习的始终。
        </p>
      </Section>
    </>
  );
}
