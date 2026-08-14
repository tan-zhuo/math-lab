import { useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/* ───────────────────────── 沙盒一：装东西的盒子 ───────────────────────── */

/** 一个式子长这样：a 个盒子加 b。a=1 时不写系数，b=0 时不写常数。 */
interface Expr {
  a: number;
  b: number;
  label: string;
  story: string;
}

const EXPRS: Expr[] = [
  { a: 2, b: 3, label: "2x + 3", story: "笔 2 元一支，买 x 支，再加 3 元邮费" },
  { a: 5, b: 0, label: "5x", story: "笔 5 元一支，买 x 支" },
  { a: 1, b: 7, label: "x + 7", story: "你今年 x 岁，7 年后你多少岁" },
];

const X_MAX = 6;

function BoxSandbox() {
  const [ei, setEi] = useState(0);
  const [x, setX] = useState(2);
  const e = EXPRS[ei];
  const value = e.a * x + e.b;

  const reset = () => {
    setEi(0);
    setX(2);
  };

  /* 式子那一行：先把每段摆好，再整体居中 */
  const bigText = "text-[22px] font-mono fill-zinc-700 dark:fill-zinc-300";
  const parts: ReactElement[] = [];
  let cx = 0;
  if (e.a > 1) {
    parts.push(
      <text key="coef" x={cx} y={40} className={bigText}>
        {e.a} ×
      </text>
    );
    cx += 46;
  }
  const boxX = cx;
  parts.push(
    <g key="box">
      <rect x={boxX} y={12} width={52} height={40} rx={7} fill="#818cf8" />
      <rect x={boxX + 4} y={16} width={44} height={9} rx={3} fill="#a5b4fc" />
      <text x={boxX + 26} y={45} textAnchor="middle" className="text-[20px] font-mono font-bold fill-white">
        {x}
      </text>
      <text x={boxX + 26} y={70} textAnchor="middle" className="text-[13px] font-mono fill-indigo-500">
        x
      </text>
    </g>
  );
  cx += 52 + 12;
  if (e.b > 0) {
    parts.push(
      <text key="const" x={cx} y={40} className={bigText}>
        + {e.b}
      </text>
    );
    cx += 54;
  }
  parts.push(
    <text key="eq" x={cx} y={40} className={bigText}>
      =
    </text>
  );
  cx += 32;
  parts.push(
    <text key="val" x={cx} y={40} className="text-[24px] font-mono font-bold fill-emerald-500">
      {value}
    </text>
  );
  cx += 40;
  const rowShift = (600 - cx) / 2;

  /* 条形图：a 段长度为 x 的长条 + b 个小方块 */
  const unitW = Math.min(26, 460 / Math.max(e.a * X_MAX + e.b, 1));
  const barW = e.a * x * unitW + e.b * unitW + (e.b > 0 ? 10 : 0) + (e.a - 1) * 6;
  let bx = (600 - barW) / 2;
  const bars: ReactElement[] = [];
  for (let i = 0; i < e.a; i++) {
    const w = Math.max(x * unitW, 3);
    bars.push(
      <g key={`b${i}`}>
        <rect x={bx} y={112} width={w} height={34} rx={5} fill="#818cf8" />
        {x > 0 && (
          <text x={bx + w / 2} y={135} textAnchor="middle" className="text-[14px] font-mono fill-white">
            x
          </text>
        )}
      </g>
    );
    bx += w + 6;
  }
  if (e.b > 0) bx += 4;
  for (let j = 0; j < e.b; j++) {
    bars.push(
      <rect key={`c${j}`} x={bx} y={112 + (34 - unitW) / 2} width={Math.max(unitW - 3, 4)} height={unitW} rx={3} fill="#facc15" />
    );
    bx += unitW;
  }

  const tableXs = [1, 2, 3, 4, 5, 6];

  return (
    <VizPanel
      title="拖动滑块：盒子里装多少，式子就变成多少"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-500">换一个式子：</span>
            {EXPRS.map((p, i) => (
              <button
                key={i}
                onClick={() => setEi(i)}
                className={`text-xs px-2.5 py-1 rounded-lg font-mono transition-colors ${
                  i === ei
                    ? "bg-indigo-500 text-white"
                    : "bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <Slider
            label="盒子里装几"
            value={x}
            min={0}
            max={X_MAX}
            step={1}
            onChange={setX}
            format={(v) => `x = ${v}`}
          />
          <p className="text-xs text-zinc-500">这个式子在说：{e.story}。</p>
        </>
      }
    >
      <svg viewBox="0 0 600 175" className="w-full select-none">
        <g transform={`translate(${rowShift}, 8)`}>{parts}</g>
        {bars}
        <text x={300} y={168} textAnchor="middle" className="text-[12px] fill-zinc-400 dark:fill-zinc-500">
          {e.a > 1 ? `${e.a} 条一样长的 x` : "一条 x"}
          {e.b > 0 ? `，再加 ${e.b} 个 1` : ""}
        </text>
      </svg>
      <div className="px-4 pb-4 overflow-x-auto">
        <table className="w-full text-sm text-center font-mono tabular-nums">
          <tbody>
            <tr>
              <td className="py-1 text-xs text-zinc-500 text-left w-24">盒子里装</td>
              {tableXs.map((t) => (
                <td key={t} className={`py-1 rounded ${t === x ? "bg-indigo-500/20 font-bold text-indigo-600 dark:text-indigo-300" : ""}`}>
                  {t}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-1 text-xs text-zinc-500 text-left">式子的值</td>
              {tableXs.map((t) => (
                <td key={t} className={`py-1 rounded ${t === x ? "bg-emerald-500/20 font-bold text-emerald-600 dark:text-emerald-300" : "text-zinc-500"}`}>
                  {e.a * t + e.b}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </VizPanel>
  );
}

/* ─────────────────── 沙盒二：积木合并同类项 ─────────────────── */

type Kind = "x2" | "x" | "one";

interface Blk {
  id: number;
  kind: Kind;
}

interface Pile {
  label: string;
  kinds: Kind[];
}

const PILES: Pile[] = [
  {
    label: "3x + 2 + 2x + 5",
    kinds: ["x", "x", "x", "one", "one", "x", "x", "one", "one", "one", "one", "one"],
  },
  {
    label: "x² + 3x + 2 + 2x² + 1",
    kinds: ["x2", "x", "x", "x", "one", "one", "x2", "x2", "one"],
  },
];

const SIZE: Record<Kind, { w: number; h: number; fill: string; text: string }> = {
  x2: { w: 46, h: 46, fill: "#f472b6", text: "x²" },
  x: { w: 23, h: 46, fill: "#818cf8", text: "x" },
  one: { w: 23, h: 23, fill: "#facc15", text: "1" },
};

const BASE = 148; // 整理后所有积木的下边缘

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function LikeTermsSandbox() {
  const [pi, setPi] = useState(0);
  const [p, setP] = useState(0);
  const raf = useRef<number | null>(null);
  const start = useRef<number | null>(null);

  const pile = PILES[pi];

  const blocks: Blk[] = useMemo(
    () => pile.kinds.map((kind, id) => ({ id, kind })),
    [pile]
  );

  /** 散落位置：固定伪随机，刷新也一样 */
  const scattered = useMemo(
    () =>
      blocks.map((_, i) => ({
        x: 34 + ((i * 173 + 61) % 500),
        y: 26 + ((i * 97 + 13) % 86),
        rot: ((i * 53) % 31) - 15,
      })),
    [blocks]
  );

  /** 整理后的位置：同类靠在一起，底边对齐 */
  const tidied = useMemo(() => {
    const order: Kind[] = ["x2", "x", "one"];
    const groups = order.filter((k) => blocks.some((b) => b.kind === k));
    const width =
      groups.reduce(
        (acc, k) => acc + blocks.filter((b) => b.kind === k).length * (SIZE[k].w + 4),
        0
      ) +
      (groups.length - 1) * 38;
    let cursor = (600 - width) / 2;
    const pos: Record<number, { x: number; y: number; rot: number }> = {};
    for (const k of groups) {
      for (const b of blocks.filter((bb) => bb.kind === k)) {
        pos[b.id] = { x: cursor, y: BASE - SIZE[k].h, rot: 0 };
        cursor += SIZE[k].w + 4;
      }
      cursor += 34;
    }
    return pos;
  }, [blocks]);

  useEffect(() => {
    return () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    };
  }, []);

  const stop = () => {
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    raf.current = null;
    start.current = null;
  };

  const tidy = () => {
    if (p > 0) return;
    stop();
    const step = (ts: number) => {
      if (start.current === null) start.current = ts;
      const t = Math.min(1, (ts - start.current) / 900);
      setP(easeInOut(t));
      if (t < 1) raf.current = requestAnimationFrame(step);
      else {
        raf.current = null;
        start.current = null;
      }
    };
    raf.current = requestAnimationFrame(step);
  };

  const reset = () => {
    stop();
    setP(0);
  };

  const choose = (i: number) => {
    stop();
    setPi(i);
    setP(0);
  };

  const count = (k: Kind) => blocks.filter((b) => b.kind === k).length;
  const n2 = count("x2");
  const n1 = count("x");
  const n0 = count("one");
  const merged = [
    n2 > 0 ? (n2 === 1 ? "x²" : `${n2}x²`) : null,
    n1 > 0 ? (n1 === 1 ? "x" : `${n1}x`) : null,
    n0 > 0 ? `${n0}` : null,
  ]
    .filter(Boolean)
    .join(" + ");

  return (
    <VizPanel
      title="点「整理」，让同类积木自己走到一起"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-500">换一堆：</span>
            {PILES.map((q, i) => (
              <button
                key={i}
                onClick={() => choose(i)}
                className={`text-xs px-2.5 py-1 rounded-lg font-mono transition-colors ${
                  i === pi
                    ? "bg-indigo-500 text-white"
                    : "bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              onClick={tidy}
              disabled={p > 0}
              className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/25 transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
            >
              ▶ 整理
            </button>
            <span className="text-xs text-zinc-500">
              紫色是 x²，蓝色是 x，黄色是 1 —— 三种积木不一样大，所以不能混着数。
            </span>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 600 190" className="w-full select-none">
        {blocks.map((b, i) => {
          const s = scattered[i];
          const t = tidied[b.id];
          const px = s.x + (t.x - s.x) * p;
          const py = s.y + (t.y - s.y) * p;
          const rot = s.rot * (1 - p);
          const d = SIZE[b.kind];
          return (
            <g
              key={b.id}
              transform={`translate(${px}, ${py}) rotate(${rot}, ${d.w / 2}, ${d.h / 2})`}
            >
              <rect width={d.w} height={d.h} rx={4} fill={d.fill} />
              <text x={d.w / 2} y={d.h / 2 + 5} textAnchor="middle" className="text-[13px] font-mono font-bold fill-zinc-900">
                {d.text}
              </text>
            </g>
          );
        })}
        <text x={300} y={182} textAnchor="middle" className="text-[17px] font-mono fill-zinc-600 dark:fill-zinc-300">
          {p > 0.99 ? merged : pile.label}
        </text>
      </svg>
    </VizPanel>
  );
}

/* ─────────────────── 沙盒三：面积模型看分配律 ─────────────────── */

function AreaSandbox() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const [c, setC] = useState(2);
  const reset = () => {
    setA(3);
    setB(4);
    setC(2);
  };
  const U = 28;
  const x0 = 70;
  const y0 = 30;
  const h = a * U;

  return (
    <VizPanel
      title="把长方形切一刀：a(b + c) = ab + ac"
      onReset={reset}
      controls={
        <>
          <Slider label="高 a" value={a} min={1} max={6} step={1} onChange={setA} />
          <Slider label="左宽 b" value={b} min={1} max={6} step={1} onChange={setB} />
          <Slider label="右宽 c" value={c} min={1} max={6} step={1} onChange={setC} />
        </>
      }
    >
      <svg viewBox="0 0 600 240" className="w-full select-none">
        <rect x={x0} y={y0} width={b * U} height={h} fill="#38bdf8" opacity={0.75} />
        <rect x={x0 + b * U} y={y0} width={c * U} height={h} fill="#34d399" opacity={0.75} />
        <line
          x1={x0 + b * U} y1={y0} x2={x0 + b * U} y2={y0 + h}
          className="stroke-zinc-100 dark:stroke-zinc-900" strokeWidth={3} strokeDasharray="7 5"
        />
        {/* 高 a，以及上方的宽 b、c */}
        <text x={x0 - 16} y={y0 + h / 2 + 5} textAnchor="middle" className="text-[15px] font-mono fill-zinc-600 dark:fill-zinc-300">
          {a}
        </text>
        <text x={x0 + (b * U) / 2} y={y0 - 10} textAnchor="middle" className="text-[15px] font-mono fill-sky-600 dark:fill-sky-400">
          {b}
        </text>
        <text x={x0 + b * U + (c * U) / 2} y={y0 - 10} textAnchor="middle" className="text-[15px] font-mono fill-emerald-600 dark:fill-emerald-400">
          {c}
        </text>
        {/* 两块各自的面积 */}
        <text x={x0 + (b * U) / 2} y={y0 + h / 2 + 6} textAnchor="middle" className="text-[16px] font-mono font-bold fill-zinc-900">
          {a * b}
        </text>
        <text x={x0 + b * U + (c * U) / 2} y={y0 + h / 2 + 6} textAnchor="middle" className="text-[16px] font-mono font-bold fill-zinc-900">
          {a * c}
        </text>
        <text x={300} y={222} textAnchor="middle" className="text-[17px] font-mono fill-zinc-600 dark:fill-zinc-300">
          {a} × ({b} + {c}) = {a * b} + {a * c} = {a * (b + c)}
        </text>
      </svg>
    </VizPanel>
  );
}

/* ───────────────────────────── 正文 ───────────────────────────── */

export default function LetterAlgebra() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          你去买笔，一支 2 元，还要付 3 元邮费。买 4 支多少钱？<TeX math="2 \times 4 + 3 = 11" />。
          买 7 支呢？再算一遍。买 20 支呢？又算一遍。
          <b>每问一次，你就得从头算一次</b>——算了半天，你会的其实一直是同一招。
        </p>
        <p>
          那能不能把这一招本身写下来？可以，只要给「买几支」起个名字。就叫它 <TeX math="x" /> 吧。
          于是价钱是 <TeX math="2x + 3" />。注意，这不是一个答案，
          <b>这是一句话：不管买几支，都是「支数乘 2 再加 3」</b>。
          以后不管谁来问买几支，把数字塞进 <TeX math="x" /> 的位置就行了。
        </p>
        <p>
          这就是代数干的事：<b>算术在算答案，代数在写关系</b>。
          字母不神秘，它只是一个「还没决定装多少」的位置。
        </p>
      </Section>

      <Section title="核心沙盒：x 是一个装东西的盒子">
        <p>
          把 <TeX math="x" /> 想成一个盒子。盒子里可以装 1，可以装 5，可以装任何数。
          你一改盒子里的数，整个式子就跟着变——下面拖一拖就知道了。
          蓝色长条的长度就是盒子里的数，黄色小方块是那几个「不管买几支都要付」的固定的 1。
        </p>
        <BoxSandbox />
        <p className="text-sm text-zinc-500">
          试试：把盒子从 1 一路拖到 6，盯着下面那行结果。
          每次盒子里多 1，结果多几？换成 <TeX math="5x" /> 再看一次，这回每次多几？
          这个「每次多几」，就是 <TeX math="x" /> 前面那个数。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          一个式子里，<TeX math="x" /> 出现几次就得是同一个数。
          <TeX math="2x" /> 的意思是「同一个盒子里的东西，拿两份」，不是两个不同的盒子。
          所以只要你决定了盒子里装 5，式子里所有的 <TeX math="x" /> 就一起变成 5。
        </p>
        <p>
          还有个偷懒的写法要说清楚：<TeX math="2x" /> 中间那个乘号被省掉了，
          写全了是 <TeX math="2 \times x" />。为什么敢省？因为字母旁边不会跟着别的数字，
          不会看错。但数字和数字之间的乘号<b>不能省</b>——<TeX math="2 \times 3" /> 要是写成 23，
          那就成二十三了。
        </p>
        <p>
          最后，<b>字母不是「一个未知的答案」，而是「一个可以随便变的位置」</b>。
          在方程里它碰巧只有一个值能成立，但在式子里，它想是几就是几。
        </p>
      </Section>

      <Section title="动手操作：只有同类的东西才能合并">
        <p>
          手里一堆积木：几个 <TeX math="x" />、几个 1，还可能有几个 <TeX math="x^2" />。
          它们乱七八糟散着，看着像一长串加法。点「整理」，同色的自己走到一起——
          式子一下就短了。
        </p>
        <LikeTermsSandbox />
        <p className="text-sm text-zinc-500">
          试试：先整理第一堆，<TeX math="3x + 2 + 2x + 5" /> 变成了 <TeX math="5x + 7" />。
          再换第二堆，注意紫色的 <TeX math="x^2" /> 和蓝色的 <TeX math="x" /> 站到了两边，谁也没合并进谁。
        </p>
        <p>
          道理就一句话：<b>3 个苹果加 2 个苹果等于 5 个苹果，但苹果加橘子只能叫「苹果加橘子」</b>。
          <TeX math="x" /> 和 <TeX math="x^2" /> 是两种水果——积木大小都不一样，怎么可能凑成一堆数。
          注意看：合并时变的只是前面的个数，<TeX math="x" /> 自己一动没动。
        </p>
      </Section>

      <Section title="再看一眼：分配律其实是一块长方形">
        <p>
          <TeX math="a(b+c) = ab + ac" /> 背下来很容易忘，画出来就忘不掉了。
          一块高 <TeX math="a" />、宽 <TeX math="b+c" /> 的长方形，中间切一刀，就成了两块。
          <b>整块的面积，和两块面积之和，当然一样大</b>——它们本来就是同一块地。
        </p>
        <AreaSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 <TeX math="b" /> 和 <TeX math="c" /> 调成任意数，两边的结果永远相等。
          这也说明了为什么 <TeX math="2(x+3)" /> 等于 <TeX math="2x+6" />：
          把 <TeX math="b" /> 换成还没定下来的 <TeX math="x" />，那一刀照切不误。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="妈妈比你大 26 岁。你今年 x 岁，妈妈今年多少岁？10 年后呢？"
          hint="10 年后你是 x + 10 岁，妈妈也过了 10 个生日。"
        >
          妈妈今年 <TeX math="x + 26" /> 岁。10 年后你是 <TeX math="x + 10" /> 岁，
          妈妈是 <TeX math="x + 26 + 10 = x + 36" /> 岁。
          有意思的是：妈妈减你，<TeX math="(x+36) - (x+10) = 26" />，
          <TeX math="x" /> 自己消掉了。这说明<b>不管你今年几岁，你们永远差 26 岁</b>。
          这个结论是式子帮你看出来的——只算具体数字，你得试好多次才敢下结论。
        </Reveal>
        <Reveal
          question="式子 5 + x 和 x + 5 一样吗？5 - x 和 x - 5 呢？"
          hint="拿 x = 2 分别代进去，四个式子各得几？"
        >
          <TeX math="5 + x" /> 和 <TeX math="x + 5" /> 完全一样，加法可以换位置。
          但 <TeX math="5 - x" /> 和 <TeX math="x - 5" /> 不一样：代入 <TeX math="x=2" />，
          一个是 3，另一个是 −3。<b>减法看顺序</b>。
          这也是检验式子的通用办法：拿一个具体的数代进去试。
          代一个数不一样，就一定不相等；代很多数都一样，才敢相信它们真相等。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「x 一定代表某个特定的数，我的任务是把它猜出来」">
          在方程里确实要求 <TeX math="x" />，但式子不是方程。
          <TeX math="2x + 3" /> 里的 <TeX math="x" /> 想是几就是几：
          是 0 时式子是 3，是 100 时式子是 203。
          <b>它写的是一条规则，不是一道待解的谜题</b>。
          回到上面的沙盒拖一拖：盒子里的数一直在变，式子却始终成立——这才是字母的用处。
          正因为它能变，我们才能用它描述「关系」。
        </Misconception>
        <Misconception wrong="「3x 和 x³ 差不多，都是 3 和 x 凑一起」">
          差得远。<TeX math="3x" /> 是 <TeX math="x+x+x" />（3 个 x <b>相加</b>），
          <TeX math="x^3" /> 是 <TeX math="x \cdot x \cdot x" />（3 个 x <b>相乘</b>）。
          拿 <TeX math="x = 2" /> 一代就露馅了：<TeX math="3x = 6" />，而 <TeX math="x^3 = 8" />。
          换成 <TeX math="x=5" />：一个是 15，一个是 125，越拉越远。
          顺带一提，<TeX math="x^2" /> 也不是 <TeX math="2x" />——只有 <TeX math="x=0" /> 和{" "}
          <TeX math="x=2" /> 这两个巧合的地方它们才碰巧相等。
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              一本书 <TeX math="x" /> 元，一支笔比书便宜 4 元。买 3 支笔要多少钱？
            </>
          }
          options={[
            {
              text: <TeX math="3x - 4" />,
              correct: false,
              explain: "这是「3 本书的钱再便宜 4 元」。只减了一次 4，可你买了 3 支笔，每支都便宜 4 元。",
            },
            {
              text: <TeX math="3(x - 4)" />,
              correct: true,
              explain:
                "一支笔是 x − 4 元，3 支就是 3 个 (x − 4)。用分配律拆开是 3x − 12。代 x = 10 验一下：笔 6 元一支，3 支 18 元，两个式子都得 18。",
            },
            {
              text: <TeX math="x - 12" />,
              correct: false,
              explain: "这是「一本书的钱减 12」。你买的是笔不是书，而且买了 3 支，书价该乘 3 才对。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              把 <TeX math="4x + 3 + 2x^2 + x + 5" /> 整理到最简，得到什么？
            </>
          }
          options={[
            {
              text: <TeX math="2x^2 + 5x + 8" />,
              correct: true,
              explain:
                "同类归同类：x² 只有 2 个；x 有 4 个加 1 个共 5 个；常数 3 + 5 = 8。三种积木各成一堆，谁也不越界。",
            },
            {
              text: <TeX math="7x^2 + 8" />,
              correct: false,
              explain:
                "把 4x、2x²、x 全当成一类加起来了。它们不是同类：代 x = 1 试试，原式 = 4+3+2+1+5 = 15，而 7+8 = 15 碰巧相等；再代 x = 2，原式 = 8+3+8+2+5 = 26，但 7×4+8 = 36。不相等。",
            },
            {
              text: <TeX math="2x^2 + 5x + 15" />,
              correct: false,
              explain: "常数加错了：只有 3 和 5 是常数，和为 8。5x 里的 5 是 x 的个数，不能再算进常数堆。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          你现在会写关系了。下一步自然要问一句：<b>如果我知道结果，能不能倒推回去？</b>
          「买笔一共花了 11 元，买了几支？」就是 <TeX math="2x + 3 = 11" />——
          式子两边一挂上等号，它就成了<b>方程</b>，你要做的是让盒子自己开口说话。
          再往后，当你不满足于「x 取一个值」，而是想看着 <TeX math="x" /> 从小到大一路变、
          结果跟着画出一条线时，你就走到了<b>函数</b>。这两件事都从今天这一个盒子长出来。
        </p>
      </Section>
    </>
  );
}
