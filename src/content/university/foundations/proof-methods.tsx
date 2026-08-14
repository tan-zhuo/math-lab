import { useEffect, useRef, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/* ------------------------------------------------------------------ */
/* 沙盒一：多米诺骨牌 —— 数学归纳法的两个条件                          */
/* ------------------------------------------------------------------ */

const N = 9; // 骨牌张数
const BREAK = 4; // 链条断在第 4 张之后（索引 0..3 能倒）
const GAP = 30; // 正常间距
const EXTRA = 34; // 断口处额外拉开的距离
const W = 9; // 骨牌宽
const H = 46; // 骨牌高
const BASE = 118; // 地面 y
const MAXANG = 75; // 倒下后的倾角

function DominoInduction() {
  const [pushFirst, setPushFirst] = useState(false);
  const [chainOk, setChainOk] = useState(false);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef<number | null>(null);

  const maxFall = chainOk ? N : BREAK;
  const cap = pushFirst ? maxFall : 0; // 最终能倒下的张数

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setProgress((p) => Math.min(p + dt * 3, cap + 1));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [playing, cap]);

  useEffect(() => {
    if (playing && progress >= cap + 1) setPlaying(false);
  }, [playing, progress, cap]);

  const setCondition = (which: "first" | "chain", v: boolean) => {
    setPlaying(false);
    setProgress(0);
    if (which === "first") setPushFirst(v);
    else setChainOk(v);
  };

  const reset = () => {
    setPlaying(false);
    setProgress(0);
    setPushFirst(false);
    setChainOk(false);
  };

  const xOf = (i: number) => 22 + i * GAP + (chainOk ? 0 : i >= BREAK ? EXTRA : 0);
  const angleOf = (i: number) => {
    if (!pushFirst || i >= maxFall) return 0;
    return Math.max(0, Math.min(1, progress - i)) * MAXANG;
  };

  const fallenCount = pushFirst
    ? Math.max(0, Math.min(maxFall, Math.floor(progress)))
    : 0;

  const verdict = !pushFirst
    ? chainOk
      ? "链条完整，但没人推第一张 —— 整排一动不动。递推步再漂亮，也需要有人起头。"
      : "两个条件都没满足，当然什么也不会发生。"
    : chainOk
      ? "两个条件都满足：第一张倒了，而且每张倒了都能撞倒下一张 —— 于是全部倒下。"
      : "推了第一张，但链条断在第 4 张和第 5 张之间 —— 倒到第 4 张就停了，后面永远轮不到。";

  const toggleCls = (on: boolean) =>
    `text-xs px-3 py-1.5 rounded-lg border transition-colors ${
      on
        ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
        : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 dark:hover:border-indigo-500"
    }`;

  return (
    <VizPanel
      title="多米诺骨牌：数学归纳法的两个条件"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCondition("first", !pushFirst)}
              className={toggleCls(pushFirst)}
            >
              {pushFirst ? "✓ " : ""}起始步：推倒第一张
            </button>
            <button
              onClick={() => setCondition("chain", !chainOk)}
              className={toggleCls(chainOk)}
            >
              {chainOk ? "✓ " : ""}递推步：每张倒了都能撞倒下一张
            </button>
            <button
              onClick={() => {
                setProgress(0);
                setPlaying(true);
              }}
              className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
            >
              ▶ 播放
            </button>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            已倒下 <span className="font-mono">{fallenCount}</span> / {N} 张。{verdict}
          </p>
        </>
      }
    >
      <svg viewBox="0 0 360 150" className="w-full">
        {/* 地面 */}
        <line
          x1="6"
          y1={BASE}
          x2="354"
          y2={BASE}
          className="stroke-zinc-300 dark:stroke-zinc-700"
          strokeWidth="1.5"
        />
        {/* 推第一张的手势 */}
        {pushFirst && (
          <g>
            <line
              x1="6"
              y1={BASE - H / 2}
              x2="18"
              y2={BASE - H / 2}
              stroke="#facc15"
              strokeWidth="2"
            />
            <polygon
              points={`18,${BASE - H / 2 - 4} 24,${BASE - H / 2} 18,${BASE - H / 2 + 4}`}
              fill="#facc15"
            />
          </g>
        )}
        {/* 断口标记 */}
        {!chainOk && (
          <g>
            <line
              x1={xOf(BREAK - 1) + W + 4}
              y1={BASE - 6}
              x2={xOf(BREAK) - 4}
              y2={BASE - 6}
              stroke="#f472b6"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <text
              x={(xOf(BREAK - 1) + W + xOf(BREAK)) / 2}
              y={BASE + 26}
              textAnchor="middle"
              fontSize="9"
              fill="#f472b6"
            >
              链条断在这里
            </text>
          </g>
        )}
        {Array.from({ length: N }, (_, i) => {
          const x = xOf(i);
          const ang = angleOf(i);
          const down = ang > 60;
          const color = down ? "#34d399" : ang > 0 ? "#facc15" : "#818cf8";
          return (
            <g key={i}>
              <rect
                x={x}
                y={BASE - H}
                width={W}
                height={H}
                rx="1.5"
                fill={color}
                fillOpacity={0.85}
                stroke={color}
                strokeWidth="1"
                transform={`rotate(${ang}, ${x + W}, ${BASE})`}
              />
              <text
                x={x + W / 2}
                y={BASE + 13}
                textAnchor="middle"
                fontSize="9"
                className="fill-zinc-400 dark:fill-zinc-500"
              >
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
    </VizPanel>
  );
}

/* ------------------------------------------------------------------ */
/* 沙盒二：反证法推理机 —— √2 是无理数                                 */
/* ------------------------------------------------------------------ */

interface Step {
  label: string;
  tex: string;
  plain: string;
}

const PROOF_STEPS: Step[] = [
  {
    label: "假设它是分数 p/q（且已约到最简）",
    tex: "\\sqrt{2} = \\frac{p}{q},\\qquad \\gcd(p,q) = 1",
    plain:
      "先假装我们要证的结论是错的：假设 √2 真能写成分数。p、q 是整数，q 不为 0。任何分数都能先约到最简，所以不妨设 p 和 q 已经没有公因数了 —— 这句话是整个证明的埋伏。",
  },
  {
    label: "两边平方",
    tex: "2 = \\frac{p^2}{q^2} \\;\\Longrightarrow\\; p^2 = 2q^2",
    plain:
      "根号很难摆弄，平方一下就变成了干净的整数等式。现在的信息是：p 的平方恰好是某个整数的 2 倍。",
  },
  {
    label: "推出 p 是偶数",
    tex: "p^2 = 2q^2 \\;\\Longrightarrow\\; p = 2k",
    plain:
      "p² 等于 2q²，所以 p² 是偶数。而奇数乘奇数还是奇数 —— 如果 p 是奇数，p² 就必须是奇数。所以 p 只能是偶数，写成 p = 2k。",
  },
  {
    label: "推出 q 也是偶数",
    tex: "4k^2 = 2q^2 \\;\\Longrightarrow\\; q^2 = 2k^2 \\;\\Longrightarrow\\; q = 2m",
    plain:
      "把 p = 2k 代回去：(2k)² = 2q²，即 4k² = 2q²，两边除以 2 得 q² = 2k²。同样的道理，q² 是偶数，所以 q 也只能是偶数。",
  },
  {
    label: "矛盾：说好已经约到最简了",
    tex: "2 \\mid p,\\; 2 \\mid q \\;\\Longrightarrow\\; \\gcd(p,q) \\ge 2 \\ne 1",
    plain:
      "p 和 q 都是偶数，那它们还有公因数 2，还能再约一次 —— 这和第一步「已经约到最简」正面撞车。推理每一步都没错，那错的只能是最开头的假设。所以 √2 写不成分数。",
  },
];

function ContradictionMachine() {
  const [shown, setShown] = useState(0);
  const done = shown >= PROOF_STEPS.length;

  return (
    <VizPanel
      title="反证法推理机：一路推到自相矛盾"
      onReset={() => setShown(0)}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShown((s) => Math.min(s + 1, PROOF_STEPS.length))}
            disabled={done}
            className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
              done
                ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
                : "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25"
            }`}
          >
            {shown === 0
              ? "▶ 假设它是分数 p/q"
              : done
                ? "推理完毕"
                : `下一步 → ${PROOF_STEPS[shown]!.label}`}
          </button>
          {shown > 0 && (
            <span className="text-xs text-zinc-500">
              第 {Math.min(shown, PROOF_STEPS.length)} / {PROOF_STEPS.length} 步
            </span>
          )}
        </div>
      }
    >
      <div className="p-4 space-y-3">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          要证：<TeX math="\sqrt{2}" /> 不是分数。直接找不到下手的地方 —— 那就反着来。
        </p>
        {PROOF_STEPS.slice(0, shown).map((s, i) => {
          const isLast = i === PROOF_STEPS.length - 1;
          return (
            <div
              key={i}
              className={`rounded-xl border px-4 py-3 ${
                isLast
                  ? "border-rose-400 dark:border-rose-500/60 bg-rose-500/10"
                  : "border-zinc-200 dark:border-zinc-800 bg-zinc-100/50 dark:bg-zinc-900/50"
              }`}
            >
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-xs text-zinc-400">
                  {i + 1}.
                </span>
                <span
                  className={`text-sm font-medium ${
                    isLast ? "text-rose-700 dark:text-rose-400" : ""
                  }`}
                >
                  {s.label}
                </span>
              </div>
              <TeX block math={s.tex} />
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {s.plain}
              </p>
            </div>
          );
        })}
        {done && (
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
            ✓ 假设推出了矛盾，所以假设是错的：<TeX math="\sqrt{2}" /> 是无理数。
          </p>
        )}
      </div>
    </VizPanel>
  );
}

/* ------------------------------------------------------------------ */
/* 小互动：一个反例就够了                                              */
/* ------------------------------------------------------------------ */

interface Card {
  n: number;
  ok: boolean;
  note: string;
}

const CARDS: Card[] = [
  { n: 1, ok: false, note: "1 既不是质数也不是合数 —— 严格说，它已经是一个反例了，只是太容易被忽略。" },
  { n: 3, ok: true, note: "3 只能被 1 和自己整除，是质数。命题暂时活着。" },
  { n: 5, ok: true, note: "5 是质数。命题还活着。" },
  { n: 7, ok: true, note: "7 是质数。连着三个都对，是不是开始想「那就是真的了」？" },
  { n: 9, ok: false, note: "9 = 3 × 3，是合数不是质数。命题当场倒塌 —— 一个就够。" },
  { n: 11, ok: true, note: "11 是质数。但已经不重要了：命题一旦被推翻，再多正例也救不回来。" },
];

function CounterexampleLab() {
  const [tested, setTested] = useState<number[]>([]);
  const broken = tested.some((n) => !CARDS.find((c) => c.n === n)!.ok);
  const last = tested.length > 0 ? tested[tested.length - 1]! : null;
  const lastCard = last === null ? null : CARDS.find((c) => c.n === last)!;

  return (
    <VizPanel
      title="命题：「所有奇数都是质数」"
      onReset={() => setTested([])}
      controls={
        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {broken
            ? "命题已被推翻。注意：证明一个全称命题要对无穷多个对象成立，推翻它只需要一个对象不成立。这种不对称，是数学里最省力的一件事。"
            : "点数字牌逐个检验。想一想：要点多少个「对」，你才敢说这个命题成立？"}
        </p>
      }
    >
      <div className="p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          {CARDS.map((c) => {
            const done = tested.includes(c.n);
            const cls = done
              ? c.ok
                ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                : "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-400"
              : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 dark:hover:border-indigo-500";
            return (
              <button
                key={c.n}
                onClick={() =>
                  setTested((t) => (t.includes(c.n) ? t : [...t, c.n]))
                }
                className={`w-16 h-16 rounded-xl border font-mono text-lg transition-colors ${cls}`}
              >
                <div>{c.n}</div>
                {done && (
                  <div className="text-xs">{c.ok ? "✓" : "✗"}</div>
                )}
              </button>
            );
          })}
        </div>
        {lastCard && (
          <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            <span className="font-mono">{lastCard.n}</span>：{lastCard.note}
          </p>
        )}
        {broken && (
          <p className="text-sm font-medium text-rose-700 dark:text-rose-400">
            ✗ 命题为假。顺带说一句：把它改成「所有大于 1 的奇数都是质数」也没用 —— 9 照样把它推翻。
          </p>
        )}
      </div>
    </VizPanel>
  );
}

/* ------------------------------------------------------------------ */

export default function ProofMethods() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          中学数学的任务是<b>算对</b>：给你一道题，你按步骤算出答案，对答案就完事了。
          大学数学换了一个任务：<b>说服人</b>。没有标准答案可对，你要写出一段话，
          让一个爱抬杠、专门找茬的人读完之后无话可说。
        </p>
        <p>
          这就是「证明」。它不是一种更难的计算，而是一副不同的脑子。
          这一页不教任何新知识点，只教三样最常用的工具：
          <b>数学归纳法</b>（管无穷多个情况）、<b>反证法</b>（正面攻不进就绕后）、
          <b>举反例</b>（推翻一句话最省力的办法）。往后所有抽象数学都踩着这个台阶。
        </p>
      </Section>

      <Section title="核心沙盒：多米诺骨牌">
        <p>
          先说归纳法。假设你要证明一句话对<b>每一个</b>正整数都成立 —— 有无穷多个数，
          一个个验显然验不完。归纳法的办法像摆多米诺骨牌：你不需要亲手推倒每一张，
          只需要保证两件事。
        </p>
        <p>
          第一，<b>把第一张推倒</b>（起始步：证明 <TeX math="n=1" /> 时成立）。
          第二，<b>每一张倒了都一定能撞倒下一张</b>（递推步：假设 <TeX math="n=k" /> 时成立，
          推出 <TeX math="n=k+1" /> 时也成立）。这两件事一旦都成立，整排骨牌必然全倒。
        </p>
        <DominoInduction />
        <p className="text-sm text-zinc-500">
          试试：先只开「推倒第一张」按 ▶，看看链条断掉一节会怎样；
          再只开「每张都能撞倒下一张」按 ▶，看看没人起头会怎样。
          最后两个都开 —— 这才是一个完整的归纳法证明。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          归纳法的递推步常常让人别扭：<b>「凭什么可以假设 n=k 时成立？那不是还没证吗？」</b>
          注意看骨牌 —— 递推步保证的不是「第 k 张真的倒了」，而是「<b>万一</b>第 k 张倒了，
          第 k+1 张一定跟着倒」。这是一句关于因果链的话，本身不需要谁真的倒下。
          真正让链条动起来的是起始步。
        </p>
        <p>
          再说另一件事：<b>证明一句全称命题，和推翻它，难度完全不对称。</b>
          「所有奇数都是质数」要成立，得对无穷多个奇数都成立；
          要它垮掉，只需要找到<b>一个</b>不成立的。下面这排数字牌就是这件事的现场。
        </p>
        <CounterexampleLab />
        <p className="text-sm text-zinc-500">
          试试：按 1、3、5、7 的顺序点，感受一下「越来越像是真的」；再点 9。
        </p>
      </Section>

      <Section title="动手操作：反证法推理机">
        <p>
          有些结论正面根本无从下手 —— 比如「<TeX math="\sqrt{2}" /> 不是分数」。
          「不是」这种否定的话，你连从哪开始算都不知道。
        </p>
        <p>
          侦探是这么办案的：<b>「假设他是凶手，那当晚他必须在现场；可监控拍到他在外地。
          所以他不是凶手。」</b>先假装对方说的对，顺着往下推，推到一个谁都不能接受的荒谬结论，
          那就说明最初的假设本身站不住。这就是反证法。
        </p>
        <ContradictionMachine />
        <p className="text-sm text-zinc-500">
          试试：一步步点下去，注意第 1 步埋下的那句「已经约到最简」—— 全部的火药都在那儿。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="归纳法的递推步里，我们「假设 n=k 时成立」。这算不算把要证的东西当成已知，是循环论证？"
          hint="把递推步单独读成一句话：它承诺了什么？它有没有承诺「n=k 时确实成立」？"
        >
          不算。递推步证明的是一个<b>条件句</b>：「如果 n=k 成立，那么 n=k+1 也成立」。
          条件句为真，不代表它的前提为真 —— 就像「如果下雨，地会湿」是真话，但并不宣称今天在下雨。
          我们从没声称 n=k 真的成立，只是把两个相邻的情况<b>拴在了一起</b>。
          真正让第一张倒下的是起始步。缺了起始步，你手里就只有一条谁也没启动的因果链
          （沙盒里第二个反例场景演的就是这个）。
        </Reveal>
        <Reveal
          question="命题「所有大于 2 的偶数都能写成两个质数之和」（哥德巴赫猜想），人们已经用计算机验证到了 10^18 以上都对。这算证明了吗？"
          hint="想想数字牌里的 1、3、5、7 —— 连对三个之后，你有多想说「那就是真的了」？"
        >
          不算。全称命题说的是<b>无穷多个</b>对象，而任何一次验证，哪怕验到 10 的 18 次方，
          也只是有限多个。有限永远盖不住无穷。
          数学史上有过惨痛教训：<TeX math="n^2+n+41" /> 对 <TeX math="n=0,1,\dots,39" /> 全都是质数，
          很多人以为找到了「质数公式」，可 <TeX math="n=40" /> 时它等于 1681，恰好是 <TeX math="41^2" />。
          所以哥德巴赫猜想至今仍叫「猜想」，不叫「定理」—— 差的正是一个证明。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「举很多例子，就算证明了」">
          例子只能推翻命题，不能证明命题。<b>费马</b>本人就栽过：他考察形如{" "}
          <TeX math="F_n = 2^{2^n}+1" /> 的数，算出{" "}
          <TeX math="F_0=3,\;F_1=5,\;F_2=17,\;F_3=257,\;F_4=65537" /> 全是质数，
          于是猜测所有 <TeX math="F_n" /> 都是质数。近百年后欧拉算出{" "}
          <TeX math="F_5 = 4294967297 = 641 \times 6700417" /> —— 是合数。
          <br />
          更狠的例子是前面提到的 <TeX math="n^2+n+41" />：连中 40 次（
          <TeX math="n=0" /> 到 <TeX math="39" />），第 41 次崩盘。
          反过来说，<b>一个反例就足以推翻一个全称命题，但一百万个例子也证明不了它</b>。
          这条不对称是全部证明工作的起点。
        </Misconception>
        <Misconception wrong="「反证法就是随便假设个反面」">
          反证法的第一步必须是<b>精确否定</b>原命题，多一点少一点都不行。
          关键在量词：「<b>所有</b>天鹅都是白的」的否定是「<b>存在一只</b>天鹅不是白的」，
          <b>不是</b>「所有天鹅都不是白的」。后者是一个强得多的说法，你假设了一件根本不需要假设的事，
          推出来的矛盾也就证不了你想要的东西。
          <br />
          规律很简单：否定时<b>量词要翻面，结论也要翻面</b>。
          「所有 x 都满足 P」<TeX math="\;\to\;" />「存在 x 不满足 P」；
          「存在 x 满足 P」<TeX math="\;\to\;" />「所有 x 都不满足 P」。
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question="命题「班上每个人都及格了」的否定是什么？"
          options={[
            {
              text: "班上每个人都没及格",
              correct: false,
              explain:
                "这是把「每个人」原封不动留着、只翻结论，翻过头了。原命题为假，只需要有一个人挂科，不需要全班都挂。",
            },
            {
              text: "班上至少有一个人没及格",
              correct: true,
              explain:
                "对。否定「所有…都…」得到「存在…不…」：量词翻面，结论也翻面。这正是反证法第一步要写对的东西。",
            },
            {
              text: "班上至少有一个人及格了",
              correct: false,
              explain:
                "这句话和原命题并不冲突 —— 全班都及格时它照样成立，所以它不可能是否定。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              要证明「对每个正整数 <TeX math="n" />，都有{" "}
              <TeX math="1+2+\cdots+n = \frac{n(n+1)}{2}" />」，哪种方法最自然？
            </>
          }
          options={[
            {
              text: "代入 n = 1, 2, 3, …, 100 逐个验证",
              correct: false,
              explain:
                "验一百个不能覆盖无穷多个 n。例子只有推翻命题的力量，没有证明命题的力量。",
            },
            {
              text: "数学归纳法",
              correct: true,
              explain:
                "对。命题形如「对每个正整数 n 都成立」，而且 n 的情形能直接推出 n+1 的情形（等式两边同加 n+1），正是骨牌链的形状：起始步验 n=1 得 1 = 1·2/2；递推步假设前 k 项和为 k(k+1)/2，则前 k+1 项和为 k(k+1)/2 + (k+1) = (k+1)(k+2)/2，恰好是把 k 换成 k+1 的样子。",
            },
            {
              text: "反证法：假设存在 n 使等式不成立",
              correct: false,
              explain:
                "不是不能用（配合「最小反例」的想法其实能走通），但绕远了。反证法适合结论本身带否定、或正面无从下手的情形，比如证明某个数不是分数；这里等式两边都摆在明面上，直接推更省力。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          「集合与映射」给了你说话的词汇，「用字母代替数」给了你说话的句式，
          这一页给的是<b>说服人的规矩</b>。有了它，下一站「可数与不可数」才成立 ——
          康托尔证明实数比自然数「更多」，用的正是这一页的反证法：假设能一一列举，
          再造出一个漏掉的数，矛盾。往后所有研究生内容里，你读到的每一个「定理」，
          背后都是这三把工具在轮流上场。
        </p>
      </Section>
    </>
  );
}
