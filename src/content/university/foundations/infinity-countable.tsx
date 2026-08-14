import { useEffect, useRef, useState, type ReactNode } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/* ================= 通用小工具 ================= */

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function Btn({
  onClick,
  children,
  tone = "indigo",
  disabled = false,
}: {
  onClick: () => void;
  children: ReactNode;
  tone?: "indigo" | "pink" | "zinc";
  disabled?: boolean;
}) {
  const tones = {
    indigo:
      "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/25",
    pink: "bg-pink-500/15 text-pink-700 dark:text-pink-300 hover:bg-pink-500/25",
    zinc: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-500/25",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`text-xs px-3 py-1.5 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${tones[tone]}`}
    >
      {children}
    </button>
  );
}

/* ================= 沙盒一：希尔伯特旅馆 ================= */

const ROOMS = 15;
const RW = 44;
const RX0 = 12;
const roomX = (n: number) => RX0 + (n - 1) * RW;
const roomCx = (n: number) => roomX(n) + RW / 2;

interface Guest {
  id: number;
  from: number;
  to: number;
  /** 后来的客人（粉色），用于区分「原住客」 */
  newcomer: boolean;
  /** 这一步刚入住，用淡入表现 */
  fresh: boolean;
}

const initialGuests = (): Guest[] =>
  Array.from({ length: 40 }, (_, i) => ({
    id: i + 1,
    from: i + 1,
    to: i + 1,
    newcomer: false,
    fresh: false,
  }));

function HilbertHotel() {
  const [guests, setGuests] = useState<Guest[]>(initialGuests);
  const [t, setT] = useState(1);
  const [rule, setRule] = useState("旅馆开张：第 n 位客人住 n 号房，一个房间都不剩");
  const [note, setNote] = useState("每个房间都住满了。接下来，试试让新客人住进来。");
  const rafRef = useRef<number | null>(null);
  const nextId = useRef(1000);

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    []
  );

  /** 换上新的座位表，并把「搬家动画」从 0 播到 1 */
  const run = (next: Guest[], r: string, n: string) => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setGuests(next);
    setRule(r);
    setNote(n);
    setT(0);
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 1000);
      setT(p);
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
      else rafRef.current = null;
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const oneMore = () => {
    const moved = guests.map((g) => ({
      ...g,
      from: g.to,
      to: g.to + 1,
      fresh: false,
    }));
    moved.push({ id: nextId.current++, from: 1, to: 1, newcomer: true, fresh: true });
    run(
      moved,
      "每位客人：n → n + 1",
      "来了 1 位新客：所有人往后挪一间，1 号房空出来了。旅馆照样住满，一位客人都没赶走。"
    );
  };

  const infinitelyMore = () => {
    const moved: Guest[] = guests.map((g) => ({
      ...g,
      from: g.to,
      to: g.to * 2,
      fresh: false,
    }));
    for (let r = 1; r <= ROOMS + 2; r += 2) {
      moved.push({ id: nextId.current++, from: r, to: r, newcomer: true, fresh: true });
    }
    run(
      moved,
      "每位老客：n → 2n",
      "来了无穷多位新客：老客全搬到偶数房，所有奇数房一次性空出来——无穷多个空房，正好一人一间。"
    );
  };

  const reset = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    nextId.current = 1000;
    setGuests(initialGuests());
    setT(1);
    setRule("旅馆开张：第 n 位客人住 n 号房，一个房间都不剩");
    setNote("每个房间都住满了。接下来，试试让新客人住进来。");
  };

  const e = ease(t);
  const occupied = new Set(guests.map((g) => g.to));

  return (
    <VizPanel
      title="希尔伯特旅馆：无穷多个房间，全部客满"
      onReset={reset}
      controls={
        <div className="flex flex-wrap gap-2">
          <Btn onClick={oneMore}>来了 1 位新客</Btn>
          <Btn onClick={infinitelyMore} tone="pink">
            来了无穷多位新客
          </Btn>
        </div>
      }
    >
      <div className="px-3 pt-3">
        <svg viewBox="0 0 700 152" className="w-full">
          <text x={12} y={20} fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
            {rule}
          </text>
          {/* 房间 */}
          {Array.from({ length: ROOMS }, (_, i) => i + 1).map((n) => (
            <rect
              key={n}
              x={roomX(n) + 2}
              y={52}
              width={RW - 4}
              height={48}
              rx={6}
              className={
                occupied.has(n)
                  ? "fill-indigo-500/10 stroke-indigo-400/50"
                  : "fill-transparent stroke-zinc-300 dark:stroke-zinc-700"
              }
              strokeDasharray={occupied.has(n) ? undefined : "4 3"}
            />
          ))}
          {/* 客人 */}
          {guests
            .filter((g) => Math.min(g.from, g.to) <= ROOMS + 2)
            .map((g) => {
              const x = roomCx(g.from) + (roomCx(g.to) - roomCx(g.from)) * e;
              const lift = g.from === g.to ? 0 : -Math.sin(Math.PI * e) * 14;
              const op = g.fresh ? Math.max(0, (t - 0.45) / 0.55) : 1;
              return (
                <g key={g.id} opacity={op}>
                  <circle
                    cx={x}
                    cy={76 + lift}
                    r={14}
                    fill={g.newcomer ? "#f472b6" : "#818cf8"}
                    fillOpacity={0.85}
                  />
                  <text
                    x={x}
                    y={80 + lift}
                    fontSize={11}
                    textAnchor="middle"
                    className="fill-white font-mono"
                  >
                    {g.newcomer ? "新" : g.id}
                  </text>
                </g>
              );
            })}
          {/* 房号 */}
          {Array.from({ length: ROOMS }, (_, i) => i + 1).map((n) => (
            <text
              key={n}
              x={roomCx(n)}
              y={118}
              fontSize={11}
              textAnchor="middle"
              className="fill-zinc-500 dark:fill-zinc-400 font-mono"
            >
              {n}
            </text>
          ))}
          <text x={686} y={118} fontSize={13} textAnchor="middle" className="fill-zinc-400">
            …
          </text>
          <text x={12} y={142} fontSize={11} className="fill-zinc-500 dark:fill-zinc-400">
            蓝色 = 原住客（圈里是他的编号）　粉色 = 后来的新客　虚线框 = 空房
          </text>
        </svg>
        <p className="pb-3 pt-1 text-sm text-zinc-600 dark:text-zinc-400">{note}</p>
      </div>
    </VizPanel>
  );
}

/* ================= 沙盒二 (a)：分数排队 ================= */

const N = 6;
const CS = 50;
const GX0 = 44;
const GY0 = 42;
const cellCx = (p: number) => GX0 + (p - 1) * CS + CS / 2;
const cellCy = (q: number) => GY0 + (q - 1) * CS + CS / 2;

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

interface Cell {
  p: number;
  q: number;
  keep: boolean;
  num: number;
}

const ORDER: Cell[] = (() => {
  const out: Cell[] = [];
  let num = 0;
  for (let s = 2; s <= 2 * N; s++) {
    const line: [number, number][] = [];
    for (let p = 1; p <= N; p++) {
      const q = s - p;
      if (q >= 1 && q <= N) line.push([p, q]);
    }
    if (s % 2 === 0) line.reverse();
    for (const [p, q] of line) {
      const keep = gcd(p, q) === 1;
      if (keep) num++;
      out.push({ p, q, keep, num: keep ? num : 0 });
    }
  }
  return out;
})();

function RationalSnake() {
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      acc += now - last;
      last = now;
      if (acc >= 340) {
        acc = 0;
        setK((v) => Math.min(ORDER.length, v + 1));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    if (k >= ORDER.length) setPlaying(false);
  }, [k]);

  const done = ORDER.slice(0, k);
  const cur = k > 0 ? ORDER[k - 1] : null;
  const issued = done.filter((c) => c.keep).length;
  const path = done.map((c) => `${cellCx(c.p)},${cellCy(c.q)}`).join(" ");

  return (
    <VizPanel
      title="所有正分数排成一队：沿对角线蛇形走"
      onReset={() => {
        setPlaying(false);
        setK(0);
      }}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <Btn onClick={() => setPlaying((v) => !v)} disabled={k >= ORDER.length}>
            {playing ? "暂停" : "▶ 播放"}
          </Btn>
          <Btn
            tone="zinc"
            onClick={() => {
              setPlaying(false);
              setK((v) => Math.min(ORDER.length, v + 1));
            }}
            disabled={k >= ORDER.length}
          >
            下一步
          </Btn>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
            已发号：{issued}
          </span>
        </div>
      }
    >
      <div className="px-3 py-3">
        <svg viewBox="0 0 352 356" className="w-full max-w-md mx-auto block">
          {/* 表头 */}
          {Array.from({ length: N }, (_, i) => i + 1).map((p) => (
            <text
              key={p}
              x={cellCx(p)}
              y={32}
              fontSize={11}
              textAnchor="middle"
              className="fill-zinc-500 dark:fill-zinc-400"
            >
              分子 {p}
            </text>
          ))}
          {Array.from({ length: N }, (_, i) => i + 1).map((q) => (
            <text
              key={q}
              x={36}
              y={cellCy(q) + 4}
              fontSize={11}
              textAnchor="end"
              className="fill-zinc-500 dark:fill-zinc-400"
            >
              /{q}
            </text>
          ))}
          {/* 格子 */}
          {Array.from({ length: N }, (_, i) => i + 1).map((p) =>
            Array.from({ length: N }, (_, j) => j + 1).map((q) => (
              <rect
                key={`${p}-${q}`}
                x={cellCx(p) - CS / 2 + 2}
                y={cellCy(q) - CS / 2 + 2}
                width={CS - 4}
                height={CS - 4}
                rx={6}
                className="fill-transparent stroke-zinc-200 dark:stroke-zinc-800"
              />
            ))
          )}
          {/* 蛇形路径 */}
          {done.length > 1 && (
            <polyline
              points={path}
              fill="none"
              stroke="#38bdf8"
              strokeWidth={2}
              strokeOpacity={0.55}
              strokeLinejoin="round"
            />
          )}
          {/* 已处理的格子内容 */}
          {done.map((c) => (
            <g key={`${c.p}-${c.q}-d`}>
              <rect
                x={cellCx(c.p) - CS / 2 + 2}
                y={cellCy(c.q) - CS / 2 + 2}
                width={CS - 4}
                height={CS - 4}
                rx={6}
                fill={c.keep ? "#34d399" : "#a1a1aa"}
                fillOpacity={c.keep ? 0.16 : 0.12}
              />
              <text
                x={cellCx(c.p)}
                y={cellCy(c.q) + 2}
                fontSize={13}
                textAnchor="middle"
                className="fill-zinc-700 dark:fill-zinc-200 font-mono"
              >
                {c.p}/{c.q}
              </text>
              {c.keep ? (
                <>
                  <circle
                    cx={cellCx(c.p) + 15}
                    cy={cellCy(c.q) - 15}
                    r={10}
                    fill="#34d399"
                    fillOpacity={0.9}
                  />
                  <text
                    x={cellCx(c.p) + 15}
                    y={cellCy(c.q) - 11}
                    fontSize={10}
                    textAnchor="middle"
                    className="fill-zinc-900 font-mono"
                  >
                    {c.num}
                  </text>
                </>
              ) : (
                <text
                  x={cellCx(c.p)}
                  y={cellCy(c.q) + 17}
                  fontSize={9}
                  textAnchor="middle"
                  className="fill-zinc-500"
                >
                  重复，跳过
                </text>
              )}
            </g>
          ))}
          {/* 未处理的格子内容 */}
          {ORDER.slice(k).map((c) => (
            <text
              key={`${c.p}-${c.q}-u`}
              x={cellCx(c.p)}
              y={cellCy(c.q) + 2}
              fontSize={13}
              textAnchor="middle"
              className="fill-zinc-400 dark:fill-zinc-600 font-mono"
            >
              {c.p}/{c.q}
            </text>
          ))}
          {/* 当前格子高亮 */}
          {cur && (
            <rect
              x={cellCx(cur.p) - CS / 2 + 2}
              y={cellCy(cur.q) - CS / 2 + 2}
              width={CS - 4}
              height={CS - 4}
              rx={6}
              fill="none"
              stroke="#facc15"
              strokeWidth={2.5}
            />
          )}
          <text x={8} y={350} fontSize={11} className="fill-zinc-500 dark:fill-zinc-400">
            {cur
              ? cur.keep
                ? `${cur.p}/${cur.q} 领到 ${cur.num} 号`
                : `${cur.p}/${cur.q} 和前面某个分数是同一个数，跳过`
              : "按 ▶ 播放，看每个分数怎么领号"}
          </text>
        </svg>
      </div>
    </VizPanel>
  );
}

/* ================= 沙盒二 (b)：康托对角线 ================= */

const TABLE: number[][] = [
  [3, 1, 4, 1, 5, 9, 2, 6],
  [7, 1, 8, 2, 8, 1, 8, 2],
  [4, 1, 4, 2, 1, 3, 5, 6],
  [6, 1, 8, 0, 3, 3, 9, 8],
  [5, 0, 0, 0, 0, 0, 0, 0],
  [2, 3, 6, 0, 6, 7, 9, 7],
  [9, 9, 9, 8, 7, 6, 5, 4],
  [0, 8, 3, 3, 3, 3, 3, 3],
];
const D = 8;
/** 换一个数字：+1；碰到 8 或 9 就回到 1（这样新数的每位都在 1~8，避开 0 和 9） */
const bump = (d: number) => (d >= 8 ? 1 : d + 1);

const rowY = (i: number) => 46 + i * 30;
const digX = (j: number) => 108 + j * 26;

function CantorDiagonal() {
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      acc += now - last;
      last = now;
      if (acc >= 900) {
        acc = 0;
        setK((v) => Math.min(D, v + 1));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    if (k >= D) setPlaying(false);
  }, [k]);

  return (
    <VizPanel
      title="康托对角线：任何一张「实数名单」都漏了人"
      onReset={() => {
        setPlaying(false);
        setK(0);
      }}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <Btn onClick={() => setPlaying((v) => !v)} tone="pink" disabled={k >= D}>
            {playing ? "暂停" : "▶ 播放"}
          </Btn>
          <Btn
            tone="zinc"
            onClick={() => {
              setPlaying(false);
              setK((v) => Math.min(D, v + 1));
            }}
            disabled={k >= D}
          >
            下一步
          </Btn>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            已取到第 {k} 位
          </span>
        </div>
      }
    >
      <div className="px-3 py-3">
        <svg viewBox="0 0 340 336" className="w-full max-w-md mx-auto block">
          <text x={8} y={22} fontSize={11} className="fill-zinc-500 dark:fill-zinc-400">
            假设有人真的把 (0,1) 里的实数全排成了一队：
          </text>
          {TABLE.map((row, i) => (
            <g key={i}>
              <text
                x={8}
                y={rowY(i)}
                fontSize={11}
                className="fill-zinc-500 dark:fill-zinc-400 font-mono"
              >
                第 {i + 1} 个
              </text>
              <text
                x={82}
                y={rowY(i)}
                fontSize={13}
                textAnchor="end"
                className="fill-zinc-700 dark:fill-zinc-200 font-mono"
              >
                0.
              </text>
              {row.map((d, j) => (
                <text
                  key={j}
                  x={digX(j)}
                  y={rowY(i)}
                  fontSize={13}
                  textAnchor="middle"
                  className={
                    i === j && j < k
                      ? "fill-pink-500 font-mono font-bold"
                      : "fill-zinc-700 dark:fill-zinc-200 font-mono"
                  }
                >
                  {d}
                </text>
              ))}
              <text
                x={digX(D) - 4}
                y={rowY(i)}
                fontSize={13}
                className="fill-zinc-400 font-mono"
              >
                …
              </text>
              {i < k && (
                <rect
                  x={digX(i) - 11}
                  y={rowY(i) - 13}
                  width={22}
                  height={18}
                  rx={4}
                  fill="none"
                  stroke="#f472b6"
                  strokeWidth={1.6}
                />
              )}
            </g>
          ))}
          {/* 对角线 */}
          {k > 1 && (
            <line
              x1={digX(0)}
              y1={rowY(0) - 4}
              x2={digX(k - 1)}
              y2={rowY(k - 1) - 4}
              stroke="#f472b6"
              strokeWidth={1.5}
              strokeOpacity={0.5}
              strokeDasharray="4 3"
            />
          )}
          {/* 新造的数 */}
          <line
            x1={8}
            y1={rowY(D) - 4}
            x2={332}
            y2={rowY(D) - 4}
            className="stroke-zinc-200 dark:stroke-zinc-800"
          />
          <text
            x={8}
            y={rowY(D) + 22}
            fontSize={11}
            className="fill-amber-600 dark:fill-amber-400 font-mono"
          >
            新造的
          </text>
          <text
            x={82}
            y={rowY(D) + 22}
            fontSize={13}
            textAnchor="end"
            className="fill-amber-600 dark:fill-amber-400 font-mono font-bold"
          >
            0.
          </text>
          {Array.from({ length: D }, (_, j) => (
            <text
              key={j}
              x={digX(j)}
              y={rowY(D) + 22}
              fontSize={13}
              textAnchor="middle"
              className={
                j < k
                  ? "fill-amber-600 dark:fill-amber-400 font-mono font-bold"
                  : "fill-zinc-300 dark:fill-zinc-700 font-mono"
              }
            >
              {j < k ? bump(TABLE[j][j]) : "?"}
            </text>
          ))}
          <text x={8} y={rowY(D) + 44} fontSize={11} className="fill-zinc-500 dark:fill-zinc-400">
            规则：把对角线上的数字 +1（碰到 8 或 9 就写 1）
          </text>
        </svg>

        <div className="mt-2 space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
          {Array.from({ length: k }, (_, i) => (
            <p key={i}>
              新数 ≠ 第 {i + 1} 个：第 {i + 1} 位上，它是 {bump(TABLE[i][i])}，
              名单第 {i + 1} 个是 {TABLE[i][i]}。
            </p>
          ))}
          {k >= D && (
            <p className="pt-1 text-amber-700 dark:text-amber-400">
              照这个规则一直做下去，新数和名单上<b>每一个</b>数都至少差了一位。
              可它明明是个正经实数——名单说「所有实数都在这」，却没有它。矛盾。
              所以这样的名单根本不存在。
            </p>
          )}
        </div>
      </div>
    </VizPanel>
  );
}

/* ================= 正文 ================= */

export default function InfinityCountable() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          「无穷」听起来像一个终点：多到数不完，就到头了。可数学家发现了一件让人后背发凉的事——
          <b>数不完的东西之间，还能再比大小</b>，而且差距是真实的、可以证明的。
        </p>
        <p>
          比较两堆有限的东西谁多，你可以数一遍。无穷的东西数不完，怎么办？
          这一页只用一个办法，从头贯穿到尾：<b>排队报数</b>。
          能排成一队、每个成员迟早都报到自己号码的，叫<b>可数</b>；
          怎么排都一定会漏掉人的，叫<b>不可数</b>。整数、分数属于前者，实数属于后者。
        </p>
      </Section>

      <Section title="核心沙盒：住满了，还能再住进来">
        <p>
          先热身。希尔伯特设想过一家旅馆，房间编号 1, 2, 3, …，<b>有无穷多间，而且全住满了</b>。
          门口来了新客——按常识，客满就是客满。但你按一下按钮试试。
        </p>
        <HilbertHotel />
        <p className="text-sm text-zinc-500">
          试试：连按几次「来了 1 位新客」，看 1 号房怎么一次次被腾出来；
          再按「来了无穷多位新客」，注意所有奇数房是怎么<b>同时</b>空出来的。
        </p>
        <p>
          关键在于：没有一位客人被赶走，每个人都拿到了一个具体的新房号（
          <TeX math="n \mapsto n+1" /> 或 <TeX math="n \mapsto 2n" />
          ），而空出来的房间又足够多。「住满」和「还能再进」在无穷这里并不矛盾——
          因为<b>无穷不是一个数量，它是一种「排得下」的能力</b>。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          既然数不完，比较多少的唯一靠谱办法就是回到映射：
          <b>能不能把两堆东西一一配对，不重不漏</b>。能配上，就说它们「一样多」。
          这条标准对有限集完全等价于「数一遍」，所以它是「数数」这件事唯一诚实的推广。
        </p>
        <p>
          于是「可数」有了准确含义：一个集合可数，就是它能和 <TeX math="1, 2, 3, \dots" />{" "}
          一一配对——也就是<b>能排成一队，每个成员在有限步之内报到自己的号</b>。
          希尔伯特旅馆的两次搬家，正是两个具体的一一配对：
        </p>
        <div className="text-sm">
          <TeX
            block
            math="\mathbb{N} \xrightarrow{\;n\mapsto n+1\;} \{2,3,4,\dots\},\qquad \mathbb{N} \xrightarrow{\;n\mapsto 2n\;} \{2,4,6,\dots\}"
          />
        </div>
        <p>
          第二个式子说的是：<b>偶数和全体正整数一样多</b>。偶数只占了一半位置，却一个不少地配上了号。
          这就是无穷集合的招牌怪癖：<b>它可以和自己的真子集一样多</b>。
          有限集永远做不到这件事，这恰恰是「有限」与「无穷」最干净的分界线。
        </p>
        <p>
          排队一旦成为标准，接下来的问题就非常尖锐了：<b>分数能排队吗？实数能排队吗？</b>
        </p>
      </Section>

      <Section title="动手操作：分数能排队，实数排不了">
        <p>
          <b>(a) 分数。</b>分数看起来比整数「密」得吓人：任意两个分数之间还夹着无穷多个分数，
          数轴上找不到一段空隙。直觉会喊「分数肯定比整数多」。但把每个正分数{" "}
          <TeX math="p/q" /> 摆到网格的第 p 列第 q 行，
          再<b>沿对角线蛇形走一遍</b>——每条对角线上只有有限个格子，所以这条路一定能走遍整张无穷网格。
          （同一个数的不同写法，比如 <TeX math="2/4" /> 和 <TeX math="1/2" />，只发一次号。）
        </p>
        <RationalSnake />
        <p className="text-sm text-zinc-500">
          试试：先用「下一步」手动走几格，确认路线是怎么拐弯的；再按 ▶ 播放看完全程。
          注意任意一个分数，比如 5/6，都出现在某条对角线上，所以它一定会被点到。
        </p>
        <p>
          于是：<b>正分数可数</b>。补上 0 和负分数也不影响——按「0, 正, 负, 正, 负, …」交错插进队伍就行。
          所以<b>全体有理数 <TeX math="\mathbb{Q}" /> 和整数一样多</b>。
          稠密得无孔不入，数量上却一点没多。
        </p>
        <p className="pt-2">
          <b>(b) 实数。</b>康托要证明的是：实数<b>排不成队</b>。这是反证法——
          先假设有人真的把 0 到 1 之间的实数全部排好了一张名单（下面这张表），
          然后当场造一个它一定漏掉的数：<b>沿对角线取数字，每一位都改掉</b>。
        </p>
        <CantorDiagonal />
        <p className="text-sm text-zinc-500">
          试试：一步一步按「下一步」，每一步都读一遍下方那句「新数 ≠ 第 k 个」。
          第 k 步只做一件事——保证新数和名单第 k 个在第 k 位上不一样，那它俩就必然是不同的数。
        </p>
        <p>
          这张表里的数字是随便填的，但论证与具体数字无关：<b>无论谁给出什么名单</b>，
          对角线手法都能就地造出一个漏网之数。所以覆盖全体实数的名单根本不存在——
          <b><TeX math="\mathbb{R}" /> 不可数</b>。
        </p>
        <p className="text-sm text-zinc-500">
          小心眼的细节：改数字时要躲开 0 和 9，因为 <TeX math="0.4999\ldots = 0.5000\ldots" />{" "}
          是同一个数的两种写法。沙盒里的规则「+1，碰到 8 或 9 就写 1」保证新数每一位都落在 1 到 8 之间，
          不会出现「看着不同、其实相等」的意外。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="旅馆客满时来了无穷多人还能安排。反过来：如果住奇数房的客人（无穷多位）集体退房了，旅馆还算「满」吗？"
          hint="剩下的是 2, 4, 6, … 号房的客人。让他们再搬一次家试试。"
        >
          走掉了无穷多人，剩下的还是无穷多人，而且让第 <TeX math="2n" /> 号房的客人搬到第{" "}
          <TeX math="n" /> 号房，旅馆<b>又住满了</b>，一间空房都没有。
          可如果退房的是 2 号房以外的所有人，剩下的就只有 1 位客人。
          同样是「无穷减无穷」，结果可以是无穷、可以是 1、可以是 0——
          这正是为什么<b>无穷不能当成一个数来做加减法</b>，只能谈配对。
        </Reveal>
        <Reveal
          question="对角线手法这么厉害，为什么不能用它证明「有理数也不可数」？"
          hint="把有理数排成一队，照样能沿对角线造一个新数。这个新数出了什么问题？"
        >
          能造出来，但造不出<b>矛盾</b>。对角线造出的新数，各位数字是我们逐位现编的，
          一般是个无限不循环小数——<b>它多半根本不是有理数</b>。
          名单只承诺「所有有理数都在这里」，漏掉一个无理数完全不违约，所以没有矛盾。
          对实数则不同：新数是逐位定义的小数，它<b>一定是实数</b>，名单却没有它，这才当场崩盘。
          反证法的力气全在这一步：造出来的东西必须属于名单声称覆盖的范围。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「偶数只有整数的一半，所以偶数比整数少」">
          「一半」是有限世界的直觉。按唯一靠谱的标准——能不能一一配对——{" "}
          <TeX math="n \leftrightarrow 2n" /> 把 1,2,3,4,… 和 2,4,6,8,… 完美配上了：
          不重不漏，谁也没剩下。所以它们<b>一样多</b>，都是可数无穷。
          这就是希尔伯特旅馆里「老客搬进偶数房」那一步做的事：
          全体客人搬进了「一半」的房间，一位都没落下。
        </Misconception>
        <Misconception wrong="「有理数比整数多，因为任何两个整数之间还塞着无穷多个分数」">
          你说的是<b>稠密</b>，不是<b>多</b>。稠密讲的是排布方式（数轴上没有空隙），
          多少讲的是能否配对，这是两把不同的尺子。
          蛇形路线已经给每个分数发了一个整数号码：<TeX math="1/1" /> 是 1 号，
          <TeX math="1/2" /> 是 2 号……你说得出的任何分数（比如 <TeX math="317/44" />）
          都在某条对角线上，早晚会被点到。所以 <TeX math="\mathbb{Q}" /> 可数。
          真正「更多」的是实数：它挤得连一张名单都装不下。
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question="下面哪个集合不可数？"
          options={[
            {
              text: "全体整数（含负数和 0）",
              correct: false,
              explain:
                "可数。按 0, 1, -1, 2, -2, … 交错排队，每个整数都在有限步内领到号。",
            },
            {
              text: "平面上横纵坐标都是整数的格点",
              correct: false,
              explain:
                "可数。和分数网格一样，沿对角线蛇形走一遍即可——每条对角线上只有有限个格点。",
            },
            {
              text: "区间 [0, 1] 里的全体实数",
              correct: true,
              explain:
                "不可数。这正是对角线论证的战场：任何一张名单都会被就地造出的新数打脸。别忘了 [0,1] 只是整条数轴的一小段，它已经比全体分数「多」了。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              用一串小区间把 [0, 1] 里的<b>全体有理数</b>盖住（每个有理数至少落在某个区间里），
              这些区间的总长度最少能做到多小？
            </>
          }
          options={[
            {
              text: "至少 1，因为有理数在 [0,1] 里处处稠密，密到没有空隙",
              correct: false,
              explain:
                "稠密不等于占地方。稠密说的是排布，长度说的是测度——又是两把不同的尺子。",
            },
            {
              text: "想多小有多小：任给 ε > 0，都能做到总长小于 ε",
              correct: true,
              explain:
                "有理数可数，先排成一队 q1, q2, q3, …，再把第 n 个盖进一个长 ε/2^n 的小区间。总长 ≤ ε/2 + ε/4 + ε/8 + … = ε，而 ε 随你挑多小。可数，正是能这么「按 2 的幂次分预算」的前提。",
            },
            {
              text: "恰好是 0",
              correct: false,
              explain:
                "方向对了但说法不准：每个具体的覆盖总长都严格大于 0（区间总得有长度），只是这些总长的下确界是 0。「测度为零」说的正是这个下确界，不是某个覆盖真能做到长度 0。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          最后那道题就是下一站的入场券。「有理数可数」在测度论里翻译成一句更狠的话：
          <b>可数集是零测集</b>——把第 n 个点盖进长 <TeX math="\varepsilon/2^n" /> 的区间，
          总长 <TeX math="\sum_{n\ge1}\varepsilon/2^n=\varepsilon" /> 要多小有多小。
          于是数轴上的分数虽然有无穷多个、还处处稠密，<b>却几乎「占不了地方」</b>；
          长度全被那些排不成队的无理数拿走了。
          <b>勒贝格积分</b>正是从这个落差起步的：既然零测集可以忽略不计，
          那么只在有理点上作怪的函数（狄利克雷函数）就不再是麻烦，而是一道送分题。
        </p>
      </Section>
    </>
  );
}
