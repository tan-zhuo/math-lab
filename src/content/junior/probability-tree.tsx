import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/* ---------------- 沙盒一：两枚骰子的 36 格结果表 ---------------- */

interface DiceEvent {
  key: string;
  label: string;
  test: (a: number, b: number) => boolean;
}

const EVENTS: DiceEvent[] = [
  { key: "sum7", label: "点数和 = 7", test: (a, b) => a + b === 7 },
  { key: "sum2", label: "点数和 = 2", test: (a, b) => a + b === 2 },
  { key: "bothEven", label: "两个都是偶数", test: (a, b) => a % 2 === 0 && b % 2 === 0 },
  { key: "hasSix", label: "至少一个 6", test: (a, b) => a === 6 || b === 6 },
];

function countCells(ev: DiceEvent): number {
  let n = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (ev.test(a, b)) n++;
  return n;
}

function DiceGridSandbox() {
  const [evKey, setEvKey] = useState("sum7");
  const [sim, setSim] = useState({ trials: 0, hits: 0 });
  const ev = EVENTS.find((e) => e.key === evKey) ?? EVENTS[0];
  const count = countCells(ev);

  const reset = () => {
    setEvKey("sum7");
    setSim({ trials: 0, hits: 0 });
  };

  const pickEvent = (key: string) => {
    setEvKey(key);
    setSim({ trials: 0, hits: 0 }); // 换事件后，旧的实验记录不再适用
  };

  const roll1000 = () => {
    setSim((prev) => {
      let hits = 0;
      for (let i = 0; i < 1000; i++) {
        const a = 1 + Math.floor(Math.random() * 6);
        const b = 1 + Math.floor(Math.random() * 6);
        if (ev.test(a, b)) hits++;
      }
      return { trials: prev.trials + 1000, hits: prev.hits + hits };
    });
  };

  const cell = 42;
  const ox = 52;
  const oy = 52;
  const theory = count / 36;
  const freq = sim.trials === 0 ? null : sim.hits / sim.trials;

  return (
    <VizPanel
      title="两枚骰子：36 种结果全部摊开"
      onReset={reset}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          {EVENTS.map((e) => (
            <button
              key={e.key}
              onClick={() => pickEvent(e.key)}
              className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${
                e.key === evKey
                  ? "bg-indigo-500 text-white"
                  : "bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-500/20 text-zinc-700 dark:text-zinc-300"
              }`}
            >
              {e.label}
            </button>
          ))}
          <button
            onClick={roll1000}
            className="text-sm px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25 transition-colors ml-auto"
          >
            ▶ 模拟投 1000 次
          </button>
        </div>
      }
    >
      <div className="flex flex-col sm:flex-row items-center gap-2 px-2 py-3">
        <svg viewBox="0 0 316 316" className="w-full max-w-80">
          <text x={ox + 3 * cell} y={20} textAnchor="middle" fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
            第二枚骰子 →
          </text>
          <text
            x={16}
            y={oy + 3 * cell}
            textAnchor="middle"
            fontSize={12}
            transform={`rotate(-90 16 ${oy + 3 * cell})`}
            className="fill-zinc-500 dark:fill-zinc-400"
          >
            第一枚骰子 →
          </text>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <g key={n}>
              <text
                x={ox + (n - 1) * cell + cell / 2 - 2}
                y={44}
                textAnchor="middle"
                fontSize={12}
                className="fill-zinc-500 dark:fill-zinc-400 font-mono"
              >
                {n}
              </text>
              <text
                x={40}
                y={oy + (n - 1) * cell + cell / 2 + 2}
                textAnchor="middle"
                fontSize={12}
                className="fill-zinc-500 dark:fill-zinc-400 font-mono"
              >
                {n}
              </text>
            </g>
          ))}
          {Array.from({ length: 6 }, (_, i) => i + 1).map((a) =>
            Array.from({ length: 6 }, (_, j) => j + 1).map((b) => {
              const hit = ev.test(a, b);
              return (
                <g key={`${a}-${b}`}>
                  <rect
                    x={ox + (b - 1) * cell}
                    y={oy + (a - 1) * cell}
                    width={cell - 4}
                    height={cell - 4}
                    rx={6}
                    className={
                      hit
                        ? "fill-indigo-500 transition-colors"
                        : "fill-zinc-200 dark:fill-zinc-700 transition-colors"
                    }
                  />
                  <text
                    x={ox + (b - 1) * cell + (cell - 4) / 2}
                    y={oy + (a - 1) * cell + (cell - 4) / 2 + 4}
                    textAnchor="middle"
                    fontSize={11}
                    className={hit ? "fill-white font-bold" : "fill-zinc-500 dark:fill-zinc-400"}
                  >
                    {a},{b}
                  </text>
                </g>
              );
            })
          )}
        </svg>
        <div className="shrink-0 sm:w-52 space-y-2 text-sm px-2">
          <p className="text-zinc-600 dark:text-zinc-300">
            事件「<b>{ev.label}</b>」
          </p>
          <p className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400 text-base">
            {count} / 36 ≈ {(theory * 100).toFixed(1)}%
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">高亮格数 ÷ 总格数，这就是理论概率。</p>
          {freq !== null && (
            <div className="rounded-lg bg-emerald-500/10 px-3 py-2">
              <p className="text-emerald-700 dark:text-emerald-400 font-mono tabular-nums">
                实验：{sim.hits} / {sim.trials} ≈ {(freq * 100).toFixed(1)}%
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                模拟出的频率会在理论值附近晃，投得越多贴得越紧——不用做实验，我们已经提前算出了它会停在哪。
              </p>
            </div>
          )}
        </div>
      </div>
    </VizPanel>
  );
}

/* ---------------- 沙盒二：抽球树状图（有放回 / 不放回） ---------------- */

type Ball = "红" | "蓝";

const BALL_COLOR: Record<Ball, string> = { 红: "#f87171", 蓝: "#38bdf8" };

interface Leaf {
  first: Ball;
  second: Ball;
  p1: string; // 第一段分数
  p2: string; // 第二段分数
  prod: string; // 相乘结果
  zero?: boolean; // 概率为 0 的分支
}

function leavesFor(replace: boolean): Leaf[] {
  if (replace) {
    return [
      { first: "红", second: "红", p1: "2/3", p2: "2/3", prod: "4/9" },
      { first: "红", second: "蓝", p1: "2/3", p2: "1/3", prod: "2/9" },
      { first: "蓝", second: "红", p1: "1/3", p2: "2/3", prod: "2/9" },
      { first: "蓝", second: "蓝", p1: "1/3", p2: "1/3", prod: "1/9" },
    ];
  }
  return [
    { first: "红", second: "红", p1: "2/3", p2: "1/2", prod: "1/3" },
    { first: "红", second: "蓝", p1: "2/3", p2: "1/2", prod: "1/3" },
    { first: "蓝", second: "红", p1: "1/3", p2: "1", prod: "1/3" },
    { first: "蓝", second: "蓝", p1: "1/3", p2: "0", prod: "0", zero: true },
  ];
}

function TreeSandbox() {
  const [replace, setReplace] = useState(true);
  const [step, setStep] = useState(1);
  const reset = () => {
    setReplace(true);
    setStep(1);
  };

  const leaves = leavesFor(replace);
  const l1y: Record<Ball, number> = { 红: 78, 蓝: 198 };
  const leafY = [46, 110, 166, 230];

  return (
    <VizPanel
      title="袋子里 2 个红球、1 个蓝球，连抽两次"
      onReset={reset}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setReplace(true)}
            className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${
              replace
                ? "bg-indigo-500 text-white"
                : "bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-500/20 text-zinc-700 dark:text-zinc-300"
            }`}
          >
            有放回（抽完放回去）
          </button>
          <button
            onClick={() => setReplace(false)}
            className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${
              !replace
                ? "bg-indigo-500 text-white"
                : "bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-500/20 text-zinc-700 dark:text-zinc-300"
            }`}
          >
            不放回（抽走就没了）
          </button>
          {step < 2 && (
            <button
              onClick={() => setStep(2)}
              className="text-sm px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25 transition-colors ml-auto"
            >
              ▶ 展开第二次抽球
            </button>
          )}
        </div>
      }
    >
      <svg viewBox="0 0 480 270" className="w-full">
        {/* 根：袋子 */}
        <rect x={10} y={116} width={58} height={44} rx={10} className="fill-zinc-200 dark:fill-zinc-700" />
        <circle cx={28} cy={132} r={7} fill={BALL_COLOR["红"]} />
        <circle cx={48} cy={132} r={7} fill={BALL_COLOR["红"]} />
        <circle cx={38} cy={148} r={7} fill={BALL_COLOR["蓝"]} />
        <text x={39} y={174} textAnchor="middle" fontSize={11} className="fill-zinc-500 dark:fill-zinc-400">
          袋子
        </text>

        {/* 第一层：两条树枝 */}
        {(["红", "蓝"] as Ball[]).map((b) => (
          <g key={b}>
            <line x1={68} y1={138} x2={158} y2={l1y[b]} strokeWidth={2} className="stroke-zinc-400 dark:stroke-zinc-500" />
            <text
              x={110}
              y={(138 + l1y[b]) / 2 + (b === "红" ? -8 : 16)}
              textAnchor="middle"
              fontSize={12}
              className="fill-zinc-600 dark:fill-zinc-300 font-mono"
            >
              {b === "红" ? "2/3" : "1/3"}
            </text>
            <circle cx={170} cy={l1y[b]} r={12} fill={BALL_COLOR[b]} />
            <text x={170} y={l1y[b] + 4} textAnchor="middle" fontSize={11} fill="#18181b" fontWeight="bold">
              {b}
            </text>
          </g>
        ))}
        <text x={170} y={258} textAnchor="middle" fontSize={11} className="fill-zinc-500 dark:fill-zinc-400">
          第一次
        </text>

        {/* 第二层：四条树枝 + 末端汇总 */}
        {step >= 2 && (
          <>
            {leaves.map((leaf, i) => {
              const y0 = l1y[leaf.first];
              const y1 = leafY[i];
              const fade = leaf.zero;
              return (
                <g key={i} opacity={fade ? 0.35 : 1}>
                  <line
                    x1={182}
                    y1={y0}
                    x2={272}
                    y2={y1}
                    strokeWidth={2}
                    strokeDasharray={fade ? "4 4" : undefined}
                    className="stroke-zinc-400 dark:stroke-zinc-500"
                  />
                  <text
                    x={226}
                    y={(y0 + y1) / 2 + (y1 < y0 ? -6 : 14)}
                    textAnchor="middle"
                    fontSize={12}
                    className="fill-zinc-600 dark:fill-zinc-300 font-mono"
                  >
                    {leaf.p2}
                  </text>
                  <circle cx={284} cy={y1} r={11} fill={BALL_COLOR[leaf.second]} />
                  <text x={284} y={y1 + 4} textAnchor="middle" fontSize={11} fill="#18181b" fontWeight="bold">
                    {leaf.second}
                  </text>
                  <text
                    x={306}
                    y={y1 + 4}
                    fontSize={12}
                    className="fill-zinc-600 dark:fill-zinc-300 font-mono"
                  >
                    {leaf.first}
                    {leaf.second}：{leaf.p1} × {leaf.p2} = {leaf.prod}
                  </text>
                </g>
              );
            })}
            <text x={284} y={258} textAnchor="middle" fontSize={11} className="fill-zinc-500 dark:fill-zinc-400">
              第二次
            </text>
            <text x={306} y={258} fontSize={11} className="fill-indigo-600 dark:fill-indigo-400">
              {replace ? "四条路径加起来 = 1" : "三条路径各 1/3，加起来 = 1"}
            </text>
          </>
        )}
        {step < 2 && (
          <text x={300} y={140} fontSize={12} className="fill-zinc-400 dark:fill-zinc-500">
            ← 点「展开第二次抽球」继续长出树枝
          </text>
        )}
      </svg>
      {step >= 2 && (
        <div className="px-4 pb-4 text-sm text-zinc-600 dark:text-zinc-300 space-y-1">
          <p>
            沿一条路走到底，把树枝上的分数<b>乘</b>起来，就是这条路的概率；一件事包含几条路，就把它们<b>加</b>
            起来。比如「恰好一红一蓝」= 红蓝 + 蓝红 = {replace ? "2/9 + 2/9 = 4/9" : "1/3 + 1/3 = 2/3"}。
          </p>
          {!replace && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              注意灰掉的那条路：蓝球只有一个，抽走不放回，第二次不可能再蓝——概率 0 的树枝就这样枯掉了。
            </p>
          )}
        </div>
      )}
    </VizPanel>
  );
}

/* ---------------- 页面正文 ---------------- */

export default function ProbabilityTree() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          在小学你见过：转盘转一千次，红色的占比会稳稳停在扇区大小附近。但真要转一千次才知道答案，也太累了——
          买彩票前总不能先中一千次试试。我们想要的是：<b>事情还没发生，就提前算出机会有多大</b>。
        </p>
        <p>
          办法出奇地朴素：把每一种可能的结果都摊在桌面上，一个不漏地列出来，然后<b>数一数你要的占几份</b>。
          不靠感觉，不靠运气，靠数。这就是概率。
        </p>
      </Section>

      <Section title="核心沙盒：36 个格子摊开数">
        <p>
          投两枚骰子，第一枚 6 种点数、第二枚 6 种，配起来一共 <TeX math="6 \times 6 = 36" /> 种结果——
          下面的表格把它们全摊开了，每个格子出现的机会一样大。点按钮选一个事件，符合的格子会亮起来。
        </p>
        <DiceGridSandbox />
        <p className="text-sm text-zinc-500">
          试试：先看「点数和 = 7」亮了几格，再切到「点数和 = 2」——都是「一种和」，格子数一样吗？
          最后按几次「模拟投 1000 次」，看看实验频率是不是乖乖贴着你数出来的理论值。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          当每种结果<b>机会均等</b>时，概率就是一个分数：
          <TeX block math="P(\text{事件}) = \frac{\text{你要的结果数}}{\text{所有结果的总数}}" />
          「和为 7」占 6 格，所以 <TeX math="P = \frac{6}{36} = \frac{1}{6}" />；「和为 2」只占 1 格，
          <TeX math="P = \frac{1}{36}" />。分子分母都是<b>数出来</b>的，没有半点猜测。
        </p>
        <p>
          注意一个陷阱：必须摊到「机会均等」的那一层才能数。36 个格子是均等的，但「和」不均等——
          和为 7 有 6 条路凑成，和为 2 只有 1 条。<b>先摊平，再数数</b>，顺序不能反。
          你在小学看到的「频率稳定」，稳定到的正是这个数出来的分数——沙盒里的模拟按钮就是证明。
        </p>
      </Section>

      <Section title="动手操作：让树帮你摊开">
        <p>
          事情分好几步发生时，表格不够用了，换一件更顺手的工具——<b>树状图</b>：每一步长出几根树枝，
          每根树枝标上概率。袋子里有 2 红 1 蓝三个球，连抽两次，看看树是怎么长的。
        </p>
        <TreeSandbox />
        <p className="text-sm text-zinc-500">
          试试：展开第二层后，切换「有放回 / 不放回」。第一层的树枝动了吗？第二层呢？想想为什么只有第二层在变。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="在 36 格表里，为什么「和为 7」恰好是格子最多的和？"
          hint="把和为 2、3、4……12 的格子分别是哪些找出来，它们在表格里排成了什么形状？"
        >
          每种「和」的格子在表格里排成一条斜线：和为 2 只有 (1,1) 一格，和为 3 有两格，一路增加到和为 7 的
          六格——(1,6)、(2,5)、(3,4)、(4,3)、(5,2)、(6,1) 是最长的对角线；再往上又一格格减少，到和为 12
          只剩 (6,6)。格子数排成一座金字塔，7 站在塔尖，所以它是最容易掷出的和。
        </Reveal>
        <Reveal
          question="「至少一个 6」为什么是 11 格，而不是第一枚 6 格加第二枚 6 格 = 12 格？"
          hint="有没有哪个格子被你数了两遍？"
        >
          (6,6) 这个格子既属于「第一枚是 6」也属于「第二枚是 6」，直接相加就把它数了两遍。
          正确的算法是 <TeX math="6 + 6 - 1 = 11" />。这提醒我们：概率相加只对<b>互不重叠</b>的情况有效——
          树状图上不同的路径天生互不重叠，所以「分支相加」才总是安全的。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「骰子和为 2 与和为 7 一样可能，反正都只是一种和。」">
          「和」不是机会均等的单位，格子才是。摊开 36 格：和为 2 只有 (1,1) 这一条路，和为 7 却有 6 条路。
          <TeX math="\frac{1}{36}" /> 对 <TeX math="\frac{6}{36}" />，差了整整 6 倍。
          在沙盒里切换这两个事件，再各模拟 1000 次，频率会把差距明明白白亮给你看。
          玩大富翁时七点最常见，不是骰子偏心，是路多。
        </Misconception>
        <Misconception wrong="「连抛两次硬币，至少一个正面的概率 = 1/2 + 1/2 = 1，稳出正面。」">
          真是这样的话，抛两次必出正面——可「反反」明明可能发生。错在两个「1/2」有重叠（两次都是正面的情况被算了两遍），
          不能直接加。老老实实摊开四种结果：正正、正反、反正、反反，机会均等，「至少一个正面」占 3 种，
          概率是 <TeX math="\frac{3}{4}" />，不是 1。
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question="连抛两枚硬币，「恰好一正一反」的概率是多少？"
          options={[
            {
              text: "1/3，因为结果只有「两正、两反、一正一反」三种",
              correct: false,
              explain:
                "这三种结果机会不均等，不能直接数。摊到底层是四格：正正、正反、反正、反反——「一正一反」占了两格。",
            },
            {
              text: "1/2，摊开四种等可能结果，正反和反正占两种",
              correct: true,
              explain: "对。先摊平到机会均等的四种结果，再数：2/4 = 1/2。顺序不同算不同的结果，这一步最容易漏。",
            },
            {
              text: "1/4",
              correct: false,
              explain: "1/4 是「正正」（或「反反」）这一种具体结果的概率。「一正一反」有两条路径，要把 1/4 + 1/4 加起来。",
            },
          ]}
        />
        <Quiz
          question="袋里 2 红 1 蓝，不放回连抽两次。第二次抽到红球的概率是多少？"
          options={[
            {
              text: "1/2，因为第一次可能抽走了一个红球",
              correct: false,
              explain:
                "只考虑了「第一次抽走红」这一半故事。第一次也可能抽走蓝，那时第二次必是红。两条路都要算。",
            },
            {
              text: "2/3，和第一次抽到红的概率一样",
              correct: true,
              explain:
                "沿树状图算：红后再红 2/3 × 1/2 = 1/3，蓝后再红 1/3 × 1 = 1/3，相加得 2/3。在不知道第一次结果时，第二次和第一次的机会一模一样。",
            },
            {
              text: "说不准，要看第一次抽到了什么",
              correct: false,
              explain:
                "如果已经看到第一次的结果，概率确实会更新（这正是以后要学的条件概率）。但在抽之前问「第二次是红」，把所有路径加权平均，答案是确定的 2/3。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          「摊开、相乘、相加」这三板斧会陪你走很远：把每条路径的概率乘上它的「奖金」再加总，就是<b>期望</b>——
          赌局值不值得玩，一算便知；把树状图倒过来问「已经看到结果，最初走的是哪条枝」，就是<b>贝叶斯定理</b>——
          医生看化验单、邮箱过滤垃圾邮件，用的都是它。到了大学你会发现：那棵小树，就是整个概率论的树苗。
        </p>
      </Section>
    </>
  );
}
