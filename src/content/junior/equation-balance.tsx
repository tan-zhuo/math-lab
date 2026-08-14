import { useEffect, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 一边盘子的内容：x 方块数量 + 砝码（1 克一个）数量 */
interface Side {
  x: number;
  c: number;
}
interface Eq {
  l: Side;
  r: Side;
}

const PRESETS: { label: string; eq: Eq }[] = [
  { label: "2x + 3 = 11", eq: { l: { x: 2, c: 3 }, r: { x: 0, c: 11 } } },
  { label: "3x + 2 = 2x + 6", eq: { l: { x: 3, c: 2 }, r: { x: 2, c: 6 } } },
  { label: "4x = 2x + 6", eq: { l: { x: 4, c: 0 }, r: { x: 2, c: 6 } } },
];

const sideTex = (s: Side) => {
  const parts: string[] = [];
  if (s.x > 0) parts.push(s.x === 1 ? "x" : `${s.x}x`);
  if (s.c > 0) parts.push(`${s.c}`);
  if (parts.length === 0) parts.push("0");
  return parts.join(" + ");
};

/** 画一个盘子及其内容物，cx 是盘子中心 */
function Pan({ cx, side }: { cx: number; side: Side }) {
  const items: ("x" | "w")[] = [
    ...Array<"x">(side.x).fill("x"),
    ...Array<"w">(side.c).fill("w"),
  ];
  const PER_ROW = 4;
  const nodes = items.map((kind, i) => {
    const row = Math.floor(i / PER_ROW);
    const rowStart = row * PER_ROW;
    const rowLen = Math.min(items.length - rowStart, PER_ROW);
    const col = i - rowStart;
    const x = cx - (rowLen * 28) / 2 + 14 + col * 28;
    const y = 182 - row * 27;
    return kind === "x" ? (
      <g key={i}>
        <rect x={x - 12} y={y - 12} width={24} height={24} rx={5} fill="#818cf8" />
        <text x={x} y={y + 5} textAnchor="middle" className="text-[14px] font-mono font-bold fill-white">
          x
        </text>
      </g>
    ) : (
      <g key={i}>
        <circle cx={x} cy={y} r={11} fill="#facc15" />
        <text x={x} y={y + 4} textAnchor="middle" className="text-[11px] font-mono fill-amber-900">
          1
        </text>
      </g>
    );
  });
  return (
    <g>
      {/* 吊绳 + 盘 */}
      <line x1={cx} y1={110} x2={cx - 52} y2={198} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.5} />
      <line x1={cx} y1={110} x2={cx + 52} y2={198} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.5} />
      <path d={`M ${cx - 58} 198 Q ${cx} 216 ${cx + 58} 198 Z`} className="fill-zinc-300 dark:fill-zinc-600" />
      {nodes}
    </g>
  );
}

function BalanceSandbox() {
  const [preset, setPreset] = useState(0);
  const [eq, setEq] = useState<Eq>(PRESETS[0].eq);
  const [tilt, setTilt] = useState(0);
  const [warning, setWarning] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const { l, r } = eq;
  const solved = l.x === 1 && l.c === 0 && r.x === 0;

  const choosePreset = (i: number) => {
    setPreset(i);
    setEq(PRESETS[i].eq);
    setTilt(0);
    setWarning(false);
  };
  const reset = () => choosePreset(preset);

  const apply = (f: (s: Side) => Side) =>
    setEq((e) => ({ l: f(e.l), r: f(e.r) }));

  const canSub1 = l.c > 0 && r.c > 0;
  const canAdd1 = l.c < 14 && r.c < 14;
  const canSubX = l.x > 0 && r.x > 0;
  const canDiv2 =
    l.x % 2 === 0 && l.c % 2 === 0 && r.x % 2 === 0 && r.c % 2 === 0 &&
    l.x + l.c + r.x + r.c > 0;

  /** 违规演示：只减左边，天平立刻倾斜（不真正改状态） */
  const cheat = () => {
    if (l.c === 0 || warning) return;
    setTilt(7); // 左边变轻 → 左盘翘起、右盘下沉
    setWarning(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setTilt(0);
      setWarning(false);
    }, 1800);
  };

  const btn =
    "text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/25 transition-colors disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-indigo-500/15";

  return (
    <VizPanel
      title="用合法操作，让左盘只剩一个 x"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-500">选一道方程：</span>
            {PRESETS.map((p, i) => (
              <button
                key={i}
                onClick={() => choosePreset(i)}
                className={`text-xs px-2.5 py-1 rounded-lg font-mono transition-colors ${
                  i === preset
                    ? "bg-indigo-500 text-white"
                    : "bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button className={btn} disabled={!canSub1 || solved} onClick={() => apply((s) => ({ ...s, c: s.c - 1 }))}>
              两边同减 1
            </button>
            <button className={btn} disabled={!canAdd1 || solved} onClick={() => apply((s) => ({ ...s, c: s.c + 1 }))}>
              两边同加 1
            </button>
            <button className={btn} disabled={!canSubX || solved} onClick={() => apply((s) => ({ ...s, x: s.x - 1 }))}>
              两边同减一个 x
            </button>
            <button className={btn} disabled={!canDiv2 || solved} onClick={() => apply((s) => ({ x: s.x / 2, c: s.c / 2 }))}>
              两边同除以 2
            </button>
            <button
              onClick={cheat}
              disabled={l.c === 0}
              className="text-xs px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-400 hover:bg-rose-500/25 transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
            >
              ⚠ 只减左边的 1（违规对比）
            </button>
          </div>
        </>
      }
    >
      <div className="relative">
        <svg viewBox="0 0 600 270" className="w-full select-none">
          {/* 底座 + 立柱 */}
          <rect x={260} y={248} width={80} height={10} rx={4} className="fill-zinc-400 dark:fill-zinc-600" />
          <rect x={296} y={112} width={8} height={140} className="fill-zinc-400 dark:fill-zinc-600" />
          {/* 可倾斜部分：横梁 + 两个盘 */}
          <g
            style={{
              transform: `rotate(${tilt}deg)`,
              transformOrigin: "300px 110px",
              transition: "transform 0.7s cubic-bezier(0.34, 1.3, 0.5, 1)",
            }}
          >
            <rect x={138} y={105} width={324} height={10} rx={5} className="fill-zinc-500 dark:fill-zinc-400" />
            <Pan cx={160} side={l} />
            <Pan cx={440} side={r} />
          </g>
          <circle cx={300} cy={110} r={7} fill="#818cf8" />
          {/* 当前方程 */}
          <text x={300} y={34} textAnchor="middle" className="text-[19px] font-mono fill-zinc-700 dark:fill-zinc-300">
            {sideTex(l)} = {sideTex(r)}
          </text>
          {solved && (
            <text x={300} y={62} textAnchor="middle" className="text-[15px] font-mono font-bold fill-emerald-500">
              🎉 x 现身了：x = {r.c}
            </text>
          )}
        </svg>
        {warning && (
          <div className="absolute inset-x-0 bottom-2 text-center text-sm font-medium text-rose-600 dark:text-rose-400">
            ⚠ 只动了一边，两盘不一样重，天平歪了——等号已经不成立！
          </div>
        )}
      </div>
    </VizPanel>
  );
}

export default function EquationBalance() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          「一个数乘 2 再加 3 等于 11，这个数是几？」——靠凑当然能凑出来，但数字一大、
          式子一长，凑就没戏了。方程是更聪明的办法：<b>先把不知道的数叫 x，大大方方写出等式</b>，
          再想办法让 x 自己现身。
        </p>
        <p>
          关键在「想办法」这一步。很多人把解方程学成了背口诀：「移项要变号」「系数要除过去」。
          其实这些口诀背后只有一个画面：<b>一架必须保持水平的天平</b>。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：天平上的方程">
        <p>
          左盘放着 2 个装有相同神秘重量的「x 方块」和 3 个 1 克砝码，右盘放 11 个 1 克砝码，
          天平恰好水平——这就是 <TeX math="2x + 3 = 11" />。
          <b>只要两边永远做同样的事，天平就永远水平</b>。
          试着一步步把左盘清理到只剩一个 x 方块，右盘剩下的就是答案。
        </p>
        <BalanceSandbox />
        <p className="text-sm text-zinc-500">
          试试：先「两边同减 1」三次，再「两边同除以 2」——x 等于几？
          然后点红色的违规按钮，看看只动一边会发生什么。
          第二道方程两边都有 x，先用「两边同减一个 x」把 x 集中到一边。
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          等号不是「写出答案」的信号，而是一句宣言：<b>「左右两边一样重。」</b>
          既然一样重，两边同加、同减、同乘、同除（除数不为 0），照样一样重。
          解方程的全部合法动作，就这一条。
        </p>
        <p>
          「移项变号」的真相：<TeX math="2x + 3 = 11" /> 两边同减 3，左边的 +3 消掉了，
          右边凭空多出一个 −3，变成 <TeX math="2x = 11 - 3" />。
          看上去像是「+3 搬到右边变成了 −3」，其实<b>谁也没搬家，是两边同时减了 3</b>。
          口诀只是这个动作留下的影子。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：两边都有 x 怎么办">
        <p>
          切到第二道方程 <TeX math="3x + 2 = 2x + 6" />：两个盘里都有 x 方块。
          别慌——x 方块虽然不知道多重，但<b>每块一样重</b>，
          所以「两边各拿走一个 x 方块」也是合法操作，天平依然水平。
          先把 x 集中到一边，再照老办法收尾。这一步在课本里叫「移项」，在天平上只是「两边各拿走一块」。
        </p>
        <p className="text-sm text-zinc-500">
          试试：第三道 <TeX math="4x = 2x + 6" /> 有两条路——先减 2 个 x 再除以 2，
          或者先除以 2 再减 1 个 x。两条路殊途同归吗？
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="解方程时能不能「两边同乘 0」？天平上看会发生什么？"
          hint="两盘各自变成原来重量的 0 倍，天平还平吗？平——但你还剩下什么信息？"
        >
          天平确实还平：两边都空了，<TeX math="0 = 0" />。但坏就坏在这里——
          <b>不管 x 原来是几，乘 0 之后都变成 0=0</b>，x 的线索被彻底抹掉了。
          合法操作不仅要保持平衡，还得<b>可以倒着退回去</b>：加 1 能用减 1 撤销，
          乘 0 却没有任何办法撤销，所以它被开除了。同样的道理，除以 0 干脆没有意义。
        </Reveal>
        <Reveal
          question="为什么方程两边可以「同时交换」写成 11 = 2x + 3，答案却不变？"
          hint="天平的左盘和右盘互换位置，平衡会被打破吗？"
        >
          不会。等式说的是「两边一样重」，这句话没有方向——A 和 B 一样重，
          B 当然也和 A 一样重。把 <TeX math="2x+3=11" /> 写成 <TeX math="11=2x+3" />
          只是把天平原地转了个身，x 还是那个 x。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「移项就是把数字搬到另一边，记得变号就行」">
          把它当成「搬家规则」死记，就会出现 <TeX math="2x = 8" /> →{" "}
          <TeX math="x = 8 - 2" /> 这种经典错误：2 是乘在 x 上的，不是加上去的，
          「搬过去变号」根本轮不到它。回到天平就不会错：想消掉「乘 2」，
          该做的是<b>两边同除以 2</b>，得 <TeX math="x = 4" />。
        </Misconception>
        <Misconception wrong="「等号的意思是：接下来写出计算结果」">
          小学连等式写惯了，很多人把 = 当成计算器上的按键。于是写出{" "}
          <TeX math="3+5=8+2=10" /> 这种式子——可 3+5 明明不等于 10！
          在方程的世界里，<b>等号是天平，是一个可以为真也可以为假的判断</b>。
          正因为它是判断，「让它保持为真」才成了解方程的全部游戏规则。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              解 <TeX math="3x - 2 = 7" />，第一步做什么最自然？
            </>
          }
          options={[
            { text: "两边同加 2", correct: true, explain: "左边的 −2 被抵消，得 3x = 9，再两边同除以 3，x = 3。天平全程水平。" },
            { text: "两边同除以 3", correct: false, explain: "合法，但除完左边变成 x − 2/3，右边 7/3，冒出分数，路更难走。合法≠省事。" },
            { text: "只给左边加 2", correct: false, explain: "只动一边天平就歪了——等式被破坏，后面算出的都不是原方程的解。" },
          ]}
        />
        <Quiz
          question={
            <>
              小明解 <TeX math="5x = 3x" /> 时两边同除以 x，得 5 = 3，傻眼了。问题出在哪？
            </>
          }
          options={[
            { text: "应该先两边同减 3x，得 2x = 0，所以 x = 0", correct: true, explain: "x 恰好是 0，而除以 0 是非法操作。先减后除的路线避开了这个坑。" },
            { text: "5 = 3 说明方程无解", correct: false, explain: "方程有解：x = 0 代进去两边都是 0。得出荒谬结果，是因为中途做了一步非法操作。" },
            { text: "除以 x 时忘了变号", correct: false, explain: "除法没有「变号」一说。真正的问题是：x 可能等于 0，除以 0 没有意义。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          现在你手里有两件工具：数轴（数的位置）和天平（等式的操作）。把它们合起来问一个新问题——
          「当 x 不停变化时，<TeX math="2x + 3" /> 会怎样变化？」——答案画在坐标系里，
          就是下一个概念：一次函数。
        </p>
      </Section>
    </>
  );
}
