import { useMemo, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/* ------------------------------------------------------------------ */
/* 小工具：可复现的伪随机（同一个 seed 永远给同一种摆法）              */
/* ------------------------------------------------------------------ */

function lcg(seed: number) {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/* ------------------------------------------------------------------ */
/* 沙盒一：鸽子与笼子                                                  */
/* ------------------------------------------------------------------ */

/** 把 n 只鸽子随机丢进 m 个笼子，返回每只鸽子所在的笼号 */
function placePigeons(n: number, m: number, seed: number): number[] {
  const rand = lcg(seed * 7919 + 13);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    out.push(Math.min(m - 1, Math.floor(rand() * m)));
  }
  return out;
}

function countsOf(place: number[], m: number): number[] {
  const c = new Array<number>(m).fill(0);
  for (const p of place) c[p] = (c[p] ?? 0) + 1;
  return c;
}

function maxLoad(n: number, m: number, seed: number): number {
  return Math.max(...countsOf(placePigeons(n, m, seed), m));
}

const CAGE_GAP = 6;
const VW = 400;

function PigeonSandbox() {
  const [m, setM] = useState(5);
  const [n, setN] = useState(9);
  const [seed, setSeed] = useState(1);
  const [tries, setTries] = useState(1);
  const [loosest, setLoosest] = useState(() => maxLoad(9, 5, 1));

  const place = useMemo(() => placePigeons(n, m, seed), [n, m, seed]);
  const counts = useMemo(() => countsOf(place, m), [place, m]);
  const need = Math.ceil(n / m); // 保证存在的下界
  const busiest = Math.max(...counts);

  /** 换一批随机摆法，并记录「这么多次里最松的一次」 */
  const shuffle = (times: number) => {
    let s = seed;
    let worst = loosest;
    for (let t = 0; t < times; t++) {
      s += 1;
      worst = Math.min(worst, maxLoad(n, m, s));
    }
    setSeed(s);
    setTries((k) => k + times);
    setLoosest(worst);
  };

  const restart = (nextN: number, nextM: number, nextSeed: number) => {
    setN(nextN);
    setM(nextM);
    setSeed(nextSeed);
    setTries(1);
    setLoosest(maxLoad(nextN, nextM, nextSeed));
  };

  // 版面：笼子宽度、每行能塞几只鸽子、笼子多高，全部随 m、n 自适应
  const cageW = (VW - CAGE_GAP * (m + 1)) / m;
  const perRow = Math.max(1, Math.floor((cageW - 6) / 13));
  const rows = Math.max(3, Math.ceil(busiest / perRow));
  const cageH = Math.max(78, rows * 13 + 16);
  const top = 14;
  const VH = top + cageH + 42;

  const btn =
    "text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors";

  return (
    <VizPanel
      title="鸽子与笼子：无论怎么放，总有一个笼子挤"
      onReset={() => restart(9, 5, 1)}
      controls={
        <>
          <Slider label="笼子数 m" value={m} min={2} max={12} onChange={(v) => restart(n, v, seed + 1)} />
          <Slider label="鸽子数 n" value={n} min={2} max={20} onChange={(v) => restart(v, m, seed + 1)} />
          <div className="flex flex-wrap gap-2">
            <button onClick={() => shuffle(1)} className={btn}>
              ▶ 重新随机放一次
            </button>
            <button onClick={() => shuffle(20)} className={btn}>
              连试 20 次
            </button>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {n} 只鸽子、{m} 个笼子 ⟹ 保证有一个笼子至少{" "}
            <span className="font-mono text-rose-600 dark:text-rose-400">⌈{n}/{m}⌉ = {need}</span> 只。
            本次最挤的一笼装了{" "}
            <span className="font-mono">{busiest}</span> 只
            {busiest >= need ? " ✓ 不小于下界" : ""}。
            {tries > 1 && (
              <>
                {" "}这组参数已经随机摆了 <span className="font-mono">{tries}</span> 次，
                其中最「均匀」的一次，最挤的笼子也有 <span className="font-mono">{loosest}</span> 只 —— 一次也没能低于 {need}。
              </>
            )}
            {need === 1 && " 鸽子没比笼子多，所以理论上允许每笼至多一只（但随机摆通常还是会撞车）。"}
          </p>
        </>
      }
    >
      <svg viewBox={`0 0 ${VW} ${VH}`} className="w-full">
        {counts.map((cnt, c) => {
          const x = CAGE_GAP + c * (cageW + CAGE_GAP);
          const alarm = need >= 2 && cnt >= need;
          const crowded = !alarm && cnt >= 2;
          const stroke = alarm ? "#f472b6" : crowded ? "#facc15" : "#52525b";
          const fill = alarm ? "#f472b6" : crowded ? "#facc15" : "#71717a";
          // 这一笼里的鸽子逐行从底部往上码放
          const dots = [];
          for (let j = 0; j < cnt; j++) {
            const row = Math.floor(j / perRow);
            const col = j % perRow;
            const inRow = Math.min(perRow, cnt - row * perRow);
            const cx = x + cageW / 2 + (col - (inRow - 1) / 2) * 13;
            const cy = top + cageH - 9 - row * 13;
            dots.push(
              <g key={j}>
                <ellipse cx={cx} cy={cy} rx="4.6" ry="3.8" fill="#818cf8" fillOpacity="0.95" />
                <circle cx={cx + 3.6} cy={cy - 3.4} r="2.3" fill="#818cf8" />
                <circle cx={cx + 4.4} cy={cy - 3.9} r="0.6" fill="#18181b" />
              </g>
            );
          }
          return (
            <g key={c}>
              <rect
                x={x}
                y={top}
                width={cageW}
                height={cageH}
                rx="4"
                fill={fill}
                fillOpacity={alarm ? 0.14 : crowded ? 0.1 : 0.05}
                stroke={stroke}
                strokeWidth={alarm ? 1.8 : 1.2}
              />
              <line
                x1={x + 2}
                y1={top + 9}
                x2={x + cageW - 2}
                y2={top + 9}
                stroke={stroke}
                strokeWidth="1"
                strokeOpacity="0.5"
              />
              {dots}
              <text
                x={x + cageW / 2}
                y={top + cageH + 15}
                textAnchor="middle"
                fontSize="10"
                fill={alarm ? "#f472b6" : crowded ? "#facc15" : "#a1a1aa"}
                fontWeight={alarm ? "bold" : "normal"}
              >
                {cnt}
              </text>
              <text
                x={x + cageW / 2}
                y={top + cageH + 28}
                textAnchor="middle"
                fontSize="8"
                className="fill-zinc-400 dark:fill-zinc-500"
              >
                {c + 1}
              </text>
              {alarm && (
                <text x={x + cageW / 2} y={top - 3} textAnchor="middle" fontSize="8" fill="#f472b6">
                  挤
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </VizPanel>
  );
}

/* ------------------------------------------------------------------ */
/* 沙盒二：余数抽屉 —— 必有两数之差被 m 整除                           */
/* ------------------------------------------------------------------ */

const HUES = ["#818cf8", "#f472b6", "#facc15", "#34d399", "#38bdf8", "#fb923c", "#a78bfa", "#f87171"];
const MAXV = 40;

function pickNumbers(k: number, seed: number): number[] {
  const rand = lcg(seed * 104729 + 7);
  const pool = Array.from({ length: MAXV }, (_, i) => i + 1);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const a = pool[i]!;
    pool[i] = pool[j]!;
    pool[j] = a;
  }
  return pool.slice(0, k).sort((a, b) => a - b);
}

function RemainderSandbox() {
  const [m, setM] = useState(5);
  const [k, setK] = useState(7);
  const [seed, setSeed] = useState(2);

  const nums = useMemo(() => pickNumbers(k, seed), [k, seed]);
  const groups = useMemo(() => {
    const g: number[][] = Array.from({ length: m }, () => []);
    for (const v of nums) g[v % m]!.push(v);
    return g;
  }, [nums, m]);

  // 同一个余数抽屉里，把相邻的两个数连起来
  const pairs = useMemo(() => {
    const ps: Array<[number, number]> = [];
    for (const g of groups) {
      for (let i = 0; i + 1 < g.length; i++) ps.push([g[i]!, g[i + 1]!]);
    }
    return ps;
  }, [groups]);

  const xOf = (v: number) => 22 + (v / MAXV) * 356;

  return (
    <VizPanel
      title="余数抽屉：同色的两个数，差一定被 m 整除"
      onReset={() => {
        setM(5);
        setK(7);
        setSeed(2);
      }}
      controls={
        <>
          <Slider label="模 m（抽屉数）" value={m} min={2} max={8} onChange={setM} />
          <Slider label="取几个数 k" value={k} min={2} max={12} onChange={setK} />
          <button
            onClick={() => setSeed((s) => s + 1)}
            className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
          >
            ▶ 换一组数
          </button>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {k > m ? (
              <>
                <span className="font-mono">{k}</span> 个数塞进{" "}
                <span className="font-mono">{m}</span> 个余数抽屉（余 0 到余 {m - 1}），{k} &gt; {m}，
                <b>必然</b>有抽屉里躺着两个数 —— 它们同色，差被 {m} 整除。多按几次「换一组数」，这个结论从没失手过。
              </>
            ) : (
              <>
                现在 <span className="font-mono">{k}</span> 个数、
                <span className="font-mono">{m}</span> 个抽屉，鸽子没比笼子多，可能全部异色（也可能碰巧撞上）。
                把「取几个数」调到大于 {m} 试试。
              </>
            )}
          </p>
        </>
      }
    >
      <div className="p-4 space-y-3">
        <svg viewBox="0 0 400 74" className="w-full">
          <line x1="14" y1="36" x2="388" y2="36" className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="1.2" />
          {[0, 10, 20, 30, 40].map((t) => (
            <line
              key={t}
              x1={xOf(t)}
              y1="33"
              x2={xOf(t)}
              y2="39"
              className="stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth="1"
            />
          ))}
          {/* 同色对：从数轴下方拉一道弧连起来 */}
          {pairs.map(([a, b], i) => (
            <path
              key={`${a}-${b}`}
              d={`M ${xOf(a)} 40 Q ${(xOf(a) + xOf(b)) / 2} ${62 + (i % 3) * 12} ${xOf(b)} 40`}
              fill="none"
              stroke={HUES[a % m]!}
              strokeWidth="1.3"
              strokeDasharray="3 2"
              opacity="0.9"
            />
          ))}
          {nums.map((v, i) => (
            <g key={v}>
              <circle cx={xOf(v)} cy="36" r="4.2" fill={HUES[v % m]!} />
              <text
                x={xOf(v)}
                y={i % 2 === 0 ? 24 : 14}
                textAnchor="middle"
                fontSize="9"
                fill={HUES[v % m]!}
                className="font-mono"
              >
                {v}
              </text>
            </g>
          ))}
        </svg>

        <div className="flex flex-wrap gap-2">
          {groups.map((g, r) => (
            <div
              key={r}
              className="rounded-lg border px-2.5 py-1.5 text-xs"
              style={{
                borderColor: HUES[r]!,
                backgroundColor: g.length >= 2 ? `${HUES[r]!}22` : "transparent",
              }}
            >
              <span className="text-zinc-500 dark:text-zinc-400">余 {r}：</span>
              <span className="font-mono" style={{ color: HUES[r]! }}>
                {g.length > 0 ? g.join(", ") : "空"}
              </span>
              {g.length >= 2 && <span className="ml-1 text-rose-600 dark:text-rose-400">挤</span>}
            </div>
          ))}
        </div>

        {pairs.length > 0 ? (
          <div className="space-y-1">
            {pairs.slice(0, 4).map(([a, b]) => (
              <p key={`${a}-${b}`} className="text-xs font-mono text-zinc-700 dark:text-zinc-300">
                {b} − {a} = {b - a} = {m} × {(b - a) / m} ✓ 被 {m} 整除
              </p>
            ))}
            {pairs.length > 4 && (
              <p className="text-xs text-zinc-500">…… 还有 {pairs.length - 4} 对同色的，都一样。</p>
            )}
          </div>
        ) : (
          <p className="text-xs text-zinc-500">这一组恰好每个抽屉至多一个数，没有同色对。</p>
        )}
      </div>
    </VizPanel>
  );
}

/* ------------------------------------------------------------------ */
/* 竞赛题 2 的配图：六点图，边染两色                                   */
/* ------------------------------------------------------------------ */

const NAMES = ["A", "B", "C", "D", "E", "F"];
const KNOW = "#34d399"; // 认识
const STRANGE = "#f472b6"; // 不认识

function RamseyGraph() {
  const [n, setN] = useState(6);
  const [seed, setSeed] = useState(3);
  const [edits, setEdits] = useState<Record<string, number>>({});

  const base = useMemo(() => {
    const rand = lcg(seed * 31 + 5);
    const map: Record<string, number> = {};
    for (let i = 0; i < 6; i++) {
      for (let j = i + 1; j < 6; j++) map[`${i}-${j}`] = rand() < 0.5 ? 0 : 1;
    }
    return map;
  }, [seed]);

  const colorOf = (i: number, j: number) => {
    const key = i < j ? `${i}-${j}` : `${j}-${i}`;
    return edits[key] ?? base[key] ?? 0;
  };

  // 点数最多 6，三元组最多 20 个，每次渲染直接算
  const edges: Array<[number, number]> = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) edges.push([i, j]);

  const mono: Array<[number, number, number]> = [];
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      for (let k = j + 1; k < n; k++) {
        const c = colorOf(i, j);
        if (colorOf(i, k) === c && colorOf(j, k) === c) mono.push([i, j, k]);
      }

  const cx = 120;
  const cy = 106;
  const R = 82;
  const pos = (i: number) => {
    const a = (-Math.PI / 2) + (2 * Math.PI * i) / n;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)] as const;
  };

  const loadPentagon = () => {
    const e: Record<string, number> = {};
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) e[`${i}-${j}`] = 1;
    for (let i = 0; i < 5; i++) {
      const j = (i + 1) % 5;
      e[`${Math.min(i, j)}-${Math.max(i, j)}`] = 0; // 五边形的边 = 认识
    }
    setN(5);
    setEdits(e);
  };

  const chip = (on: boolean) =>
    `text-xs px-3 py-1.5 rounded-lg border transition-colors ${
      on
        ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-400"
        : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 dark:hover:border-indigo-500"
    }`;

  return (
    <VizPanel
      title="点击任意一条线，切换「认识 / 不认识」"
      onReset={() => {
        setN(6);
        setSeed(3);
        setEdits({});
      }}
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setN(5)} className={chip(n === 5)}>
              5 个人
            </button>
            <button onClick={() => setN(6)} className={chip(n === 6)}>
              6 个人
            </button>
            <button
              onClick={() => {
                setSeed((s) => s + 1);
                setEdits({});
              }}
              className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
            >
              ▶ 随机重排
            </button>
            <button
              onClick={loadPentagon}
              className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25 transition-colors"
            >
              载入 5 人反例
            </button>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            绿实线 = 认识，粉虚线 = 不认识。同色三角形现在有{" "}
            <span className="font-mono">{mono.length}</span> 个。
            {n === 6
              ? " 6 个人时，随你怎么点 —— 这个数字永远归不了零。"
              : " 5 个人时可以归零：按「载入 5 人反例」，每人只认识两个邻居，认识关系是个五边形，不认识关系是个五角星，两边都没有三角形。"}
          </p>
        </>
      }
    >
      <svg viewBox="0 0 240 212" className="w-full max-w-md mx-auto">
        {mono.map(([i, j, k]) => {
          const [x1, y1] = pos(i);
          const [x2, y2] = pos(j);
          const [x3, y3] = pos(k);
          return (
            <polygon
              key={`t${i}${j}${k}`}
              points={`${x1},${y1} ${x2},${y2} ${x3},${y3}`}
              fill={colorOf(i, j) === 0 ? KNOW : STRANGE}
              fillOpacity="0.13"
            />
          );
        })}
        {edges.map(([i, j]) => {
          const [x1, y1] = pos(i);
          const [x2, y2] = pos(j);
          const c = colorOf(i, j);
          return (
            <g key={`e${i}-${j}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={c === 0 ? KNOW : STRANGE}
                strokeWidth="1.8"
                strokeDasharray={c === 0 ? undefined : "4 3"}
              />
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="transparent"
                strokeWidth="11"
                className="cursor-pointer"
                onClick={() => setEdits((e) => ({ ...e, [`${i}-${j}`]: 1 - c }))}
              />
            </g>
          );
        })}
        {Array.from({ length: n }, (_, i) => {
          const [x, y] = pos(i);
          return (
            <g key={`p${i}`}>
              <circle cx={x} cy={y} r="11" fill="#18181b" fillOpacity="0.08" stroke="#818cf8" strokeWidth="1.6" />
              <text x={x} y={y + 3.5} textAnchor="middle" fontSize="10" fill="#818cf8" fontWeight="bold">
                {NAMES[i]}
              </text>
            </g>
          );
        })}
      </svg>
    </VizPanel>
  );
}

/* ------------------------------------------------------------------ */

export default function Pigeonhole() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          随便找 13 个人，一定有两个人生日在同一个月。你不需要问他们是谁，不需要统计，
          也不需要任何巧合 —— 一年只有 12 个月，13 个人往里放，必然有一个月「装了两个」。
          这就是<b>抽屉原理</b>（也叫鸽巢原理）：<b>物品比抽屉多，就一定有抽屉装了不止一件</b>。
        </p>
        <p>
          听上去像句废话。但它是奥数里最会「以小博大」的一把武器：
          很多题目要你证明<b>某个东西一定存在</b>，而你根本不知道它长什么样、在哪里。
          正面构造走不通的时候，抽屉原理让你不用找到它，就能断定它在。
          这一页要练的不是这条原理本身（它三秒就能懂），而是它真正的难点：
          <b>抽屉该怎么造</b>。
        </p>
      </Section>

      <Section title="核心沙盒：鸽子与笼子">
        <p>
          下面 <TeX math="n" /> 只鸽子会被随机丢进 <TeX math="m" /> 个笼子。
          只要 <TeX math="n > m" />，就一定有笼子里挤了两只以上 —— 会被标成粉色。
          反复按「重新随机」，你会发现这不是运气：粉色笼子从来没有消失过。
        </p>
        <PigeonSandbox />
        <p className="text-sm text-zinc-500">
          试试：把笼子数调到 3、鸽子数调到 7，按「连试 20 次」。
          注意读数里那句「最均匀的一次，最挤的笼子也有 3 只」——
          <TeX math="7/3 \approx 2.33" />，但笼子里装的是整只鸽子，
          所以真正的保证是 <TeX math="\lceil 7/3 \rceil = 3" />。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          先把原理写成能用的样子。<b>基本版</b>：<TeX math="n" /> 只鸽子放进{" "}
          <TeX math="m" /> 个笼子，若 <TeX math="n > m" />，则至少有一个笼子里有两只以上。
          <b>加强版（真正常用的那个）</b>：
        </p>
        <TeX block math="n \text{ 只鸽子放进 } m \text{ 个笼子} \;\Longrightarrow\; \text{必有一笼至少 } \left\lceil \frac{n}{m} \right\rceil \text{ 只}" />
        <p>
          为什么？用反证法，一行就完事：假如<b>每个</b>笼子都不超过{" "}
          <TeX math="\lceil n/m \rceil - 1" /> 只，那么鸽子总数最多是{" "}
          <TeX math="m\left(\lceil n/m \rceil - 1\right) < m \cdot \frac{n}{m} = n" />
          （因为 <TeX math="\lceil x \rceil - 1 < x" /> 恒成立），
          可是我们明明有 <TeX math="n" /> 只鸽子 —— 矛盾。
        </p>
        <p>
          注意这个证明的味道：它<b>没有指出</b>是哪个笼子挤了。这正是抽屉原理的性格 ——
          它是一台<b>存在性机器</b>，只回答「有没有」，从不回答「是哪个」。
          解题时你要做的，是把题目里的对象当成鸽子、<b>自己发明一组笼子</b>，
          让「同一个笼子里的两只鸽子」恰好就是题目想要的那种关系。
        </p>
      </Section>

      <Section title="动手操作：余数抽屉">
        <p>
          来看第一个真正的应用：<b>任取 <TeX math="m+1" /> 个整数，其中必有两个数之差被{" "}
          <TeX math="m" /> 整除。</b>
          鸽子是那些数，笼子是什么？关键一步：一个整数除以 <TeX math="m" />，
          余数只可能是 <TeX math="0, 1, \dots, m-1" /> 这 <TeX math="m" /> 种。
          <b>余数就是抽屉</b>。
        </p>
        <p>
          下面把每个数按「模 <TeX math="m" /> 的余数」染色，<TeX math="m" /> 种颜色{" "}
          <TeX math="=" /> <TeX math="m" /> 个抽屉。同色的两个数会被虚线连起来，
          旁边算给你看：它们的差确实被 <TeX math="m" /> 整除。
        </p>
        <RemainderSandbox />
        <p className="text-sm text-zinc-500">
          试试：先把 m 调到 6、数的个数调到 5，多换几组 —— 有时能全部异色。
          再把个数调到 7，然后疯狂换组：连线再也甩不掉了。
          想想为什么同色就意味着「差能整除」：<TeX math="a = q_1 m + r" />、
          <TeX math="b = q_2 m + r" />，相减余数正好抵消，
          <TeX math="b - a = (q_2 - q_1)m" />。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="平面上任取 5 个格点（横纵坐标都是整数的点），证明其中必有两个点，它们连线的中点也是格点。抽屉该怎么造？"
          hint="中点 ((x₁+x₂)/2, (y₁+y₂)/2) 是格点，等价于什么？两个坐标的和都得是偶数。那你只需要关心坐标的什么？"
        >
          中点是格点 <TeX math="\iff" /> <TeX math="x_1 + x_2" /> 和{" "}
          <TeX math="y_1 + y_2" /> 都是偶数 <TeX math="\iff" /> <TeX math="x_1, x_2" /> 奇偶性相同，
          且 <TeX math="y_1, y_2" /> 奇偶性相同。
          <br />
          所以坐标本身是多少完全不重要，<b>只有奇偶性重要</b>。
          按 <TeX math="(x \bmod 2,\; y \bmod 2)" /> 给点分类，一共{" "}
          <TeX math="(\text{偶},\text{偶}),(\text{偶},\text{奇}),(\text{奇},\text{偶}),(\text{奇},\text{奇})" />{" "}
          四个抽屉。5 个点放进 4 个抽屉，必有两点同类；同类的两点两个坐标分别同奇偶，
          中点就是格点。证毕。
          <br />
          这题的全部难度就在「<b>把点扔掉，只留奇偶性</b>」这一下 —— 抽屉造对了，证明只剩一行。
          顺带一提，4 个点是不够的：<TeX math="(0,0),(0,1),(1,0),(1,1)" /> 两两的中点都不是格点。
        </Reveal>
        <Reveal
          question="加强版说「必有一笼至少 ⌈n/m⌉ 只」。这个下界能不能再往上提一点，比如改成 ⌈n/m⌉+1？"
          hint="要推翻一个「保证」，只需要造出一种摆法，让它不成立。怎么摆最不容易出现拥挤的笼子？"
        >
          不能，<TeX math="\lceil n/m \rceil" /> 已经是最好的了。
          反过来造一个「尽量平均」的摆法就行：把 <TeX math="n" /> 写成{" "}
          <TeX math="n = qm + r" />（<TeX math="0 \le r < m" />），
          让 <TeX math="r" /> 个笼子各放 <TeX math="q+1" /> 只，其余{" "}
          <TeX math="m - r" /> 个笼子各放 <TeX math="q" /> 只。
          这时最挤的笼子恰好是 <TeX math="\lceil n/m \rceil" /> 只，
          任何更大的下界都被这个摆法当场推翻。
          <br />
          比如 7 只鸽子 3 个笼，摆成 3、2、2：确实有笼子达到{" "}
          <TeX math="\lceil 7/3 \rceil = 3" />，但没有任何笼子有 4 只。
          所以「至少 3 只」是能保证的最强结论。
          <br />
          这件事在竞赛里很实用：<b>当你算出的界恰好能被一个均匀构造达到，就说明你的界是紧的</b>，
          题目多半也就到此为止了。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「抽屉原理只能证明存在，没法用来算，所以没什么用」">
          前半句是对的：它<b>确实</b>只给存在性。13 个人里必有两人同月生日 ——
          是哪两个人、哪个月，抽屉原理一个字都不说。
          <br />
          但「没法算」正是它的力量来源。数学里有大量问题，答案本身就是「存在」：
          证明必有两个数互质、必有三人两两认识、必有一段连续项之和被 <TeX math="n" /> 整除……
          这些东西你去<b>构造</b>会极其困难（要对所有取法都成立），
          而抽屉原理绕开了构造，直接给出结论。
          <br />
          而且它常常给出<b>精确到最优</b>的边界。下面那道「1 到 100 取 51 个」的题，
          抽屉原理证明了 51 个够用，而 <TeX math="51,52,\dots,100" /> 这 50 个数说明 50 个不够 ——
          51 一个都不能少。这已经不是「模糊的存在性」，而是精确答案。
        </Misconception>
        <Misconception wrong="「n 只鸽子 m 个笼，必有一个笼子有 n/m 只」">
          <TeX math="n/m" /> 通常不是整数，而笼子里装的是<b>整只</b>鸽子。
          7 只鸽子 3 个笼，<TeX math="7/3 \approx 2.33" /> ——
          世上没有装了 2.33 只鸽子的笼子。
          <br />
          正确的说法是<b>上取整</b>：必有一笼至少{" "}
          <TeX math="\lceil 7/3 \rceil = 3" /> 只。你可以在沙盒里把参数调成 7 和 3 验证：
          无论怎么随机，最挤的一笼从来不少于 3。
          <br />
          方向也别搞反：结论是「<b>至少</b>有一笼<b>不少于</b>{" "}
          <TeX math="\lceil n/m \rceil" />」，不是「每一笼都有这么多」，
          也不是「恰好有一笼」。摆法 3、2、2 里，另外两个笼子只有 2 只，
          而摆法 7、0、0 里，达标的笼子装了 7 只 —— 它们都不违反结论。
          <br />
          还有一个反方向的孪生版本，同样好用：<b>必有一笼至多{" "}
          <TeX math="\lfloor n/m \rfloor" /> 只</b>（下取整）。7 只 3 笼时，
          必有一笼不超过 2 只。求「最少」的题就靠它。
        </Misconception>
      </Section>

      <Section title="竞赛题精讲">
        <p>
          下面两道题都是抽屉原理的经典款。请<b>先读题、自己想几分钟</b>再展开 ——
          第一个折叠框只给「怎么想到用抽屉、抽屉怎么造」，第二个才是完整解答。
        </p>

        <div className="rounded-xl border border-indigo-300/50 dark:border-indigo-500/30 px-4 py-3">
          <p className="text-sm font-medium text-indigo-700 dark:text-indigo-400">题 1（经典数论）</p>
          <p className="mt-1">
            从 <TeX math="1, 2, \dots, 100" /> 中任意取出 51 个数。证明：
            <br />
            (a) 其中必有两个数互质；
            <br />
            (b) 其中必有一个数整除另一个。
          </p>
        </div>

        <Reveal
          question="题 1：51 这个数字在提示什么？两小问的抽屉分别该怎么造？"
          hint="51 = 50 + 1，恰好是「鸽子比笼子多一个」的样子。所以抽屉应该正好有 50 个。在 1 到 100 里，什么东西恰好有 50 个？"
        >
          <b>第一个信号</b>：题目给的是 51，不是 50 也不是 60。
          51 比 50 多 1 —— 这是抽屉原理最典型的指纹：<b>数量上刚好富余一点点</b>。
          它几乎是在明说：请你造出 50 个抽屉来。
          <br />
          <br />
          <b>(a) 互质</b>。先问自己：什么样的两个数<b>一定</b>互质？
          最省事的答案是<b>相邻整数</b> —— <TeX math="n" /> 和 <TeX math="n+1" /> 的公因数必须整除它们的差 1。
          于是抽屉自己就跳出来了：把 1 到 100 按相邻两个一组，
          <TeX math="\{1,2\},\{3,4\},\dots,\{99,100\}" />，恰好 50 组。
          <br />
          <br />
          <b>(b) 整除</b>。相邻数这时没用了（相邻两数几乎从不互相整除），要换一套抽屉。
          问题变成：什么样的两个数<b>一定</b>有整除关系？
          <TeX math="x" /> 和 <TeX math="2x" />、<TeX math="4x" />、<TeX math="8x" />……
          也就是<b>只差若干个 2 倍</b>的两个数。
          这提示我们把每个数 <TeX math="n" /> 拆成 <TeX math="n = 2^a \cdot q" />（<TeX math="q" /> 为奇数），
          <b>按奇数部分 <TeX math="q" /> 分抽屉</b>。1 到 100 里的奇数恰好 50 个 —— 又是 50 个抽屉，
          而落在同一个抽屉里的两个数，形状是 <TeX math="2^a q" /> 和 <TeX math="2^b q" />，天然有整除关系。
          <br />
          <br />
          <b>这道题的教训</b>：同一批鸽子、同一个 51，两小问要的关系不同，抽屉就得重造。
          <b>抽屉的设计目标永远是：让「同一抽屉」直接翻译成题目要的那个关系。</b>
        </Reveal>

        <Reveal
          question="题 1：完整解答（含「为什么 51 不能再少」）"
          hint="写证明时要说清三件事：抽屉是什么、为什么它们不重不漏、同一抽屉里的两个数为什么满足要求。"
        >
          <b>(a)</b> 把 <TeX math="\{1,2,\dots,100\}" /> 分成 50 个抽屉
          <TeX block math="A_i = \{2i-1,\; 2i\},\qquad i = 1,2,\dots,50" />
          它们互不相交，且并起来正好是全体 100 个数。
          现在取出的 51 个数是 51 只鸽子，抽屉只有 50 个，由抽屉原理，
          必有某个 <TeX math="A_i" /> 中被取走了两个数，即 <TeX math="2i-1" /> 与{" "}
          <TeX math="2i" /> 同时被取。设 <TeX math="d" /> 是它们的公因数，则{" "}
          <TeX math="d \mid 2i - (2i-1) = 1" />，故 <TeX math="d = 1" />，两数互质。
          <br />
          <br />
          <b>(b)</b> 任何正整数 <TeX math="n" /> 都能唯一写成{" "}
          <TeX math="n = 2^{a} q" />，其中 <TeX math="a \ge 0" />，<TeX math="q" /> 为奇数
          （不断除以 2 直到变成奇数为止）。
          当 <TeX math="1 \le n \le 100" /> 时 <TeX math="q" /> 是 1 到 99 之间的奇数，
          共 50 种可能。以 <TeX math="q" /> 为抽屉，取出的 51 个数中必有两个的奇数部分相同：
          <TeX block math="x = 2^{a} q,\qquad y = 2^{b} q,\qquad a \ne b" />
          不妨设 <TeX math="a < b" />，则 <TeX math="y = x \cdot 2^{\,b-a}" />，
          而 <TeX math="2^{\,b-a}" /> 是正整数，故 <TeX math="x \mid y" />。
          <br />
          <br />
          <b>51 一个都不能少。</b> 取 50 个数是不行的：
          <br />
          对 (a)，取全部偶数 <TeX math="2, 4, 6, \dots, 100" />（正好 50 个），
          任意两个都有公因数 2，没有一对互质。
          <br />
          对 (b)，取 <TeX math="51, 52, \dots, 100" />（正好 50 个）。
          若其中 <TeX math="x \mid y" /> 且 <TeX math="x < y" />，则 <TeX math="y \ge 2x \ge 102 > 100" />，
          矛盾，所以没有一对有整除关系。
          <br />
          <br />
          两边一夹：51 是使结论成立的<b>最小</b>数目。抽屉原理给出的界在这里是紧的 ——
          这也说明前面那句「抽屉原理只能给模糊结论」有多不公平。
        </Reveal>

        <div className="rounded-xl border border-indigo-300/50 dark:border-indigo-500/30 px-4 py-3">
          <p className="text-sm font-medium text-indigo-700 dark:text-indigo-400">
            题 2（拉姆齐定理最小情形，IMO 风格的老朋友）
          </p>
          <p className="mt-1">
            任意 6 个人的聚会上，证明：必有 3 个人两两认识，或者必有 3 个人两两不认识。
            （认识是相互的：<TeX math="A" /> 认识 <TeX math="B" /> 就意味着{" "}
            <TeX math="B" /> 认识 <TeX math="A" />。）
          </p>
        </div>

        <p>
          先玩一下。6 个点两两连线，绿实线表示认识、粉虚线表示不认识 ——
          点击任意一条线可以切换颜色。<b>试着构造一个反例</b>：让绿色和粉色都不出现三角形。
        </p>
        <RamseyGraph />
        <p className="text-sm text-zinc-500">
          试试：在 6 个人的图上随便折腾，看同色三角形的个数能不能归零（做不到）。
          再切到 5 个人、按「载入 5 人反例」—— 归零了。6 是这件事的临界点。
        </p>

        <Reveal
          question="题 2：6 个人之间有 15 条关系，每条两种可能，共 32768 种情形。总不能一个个查吧 —— 抽屉在哪里？"
          hint="别盯着整张图，盯住一个人。他和其余 5 个人之间有 5 条关系，而关系只有两种颜色。"
        >
          <b>切入点：从「看整张图」缩小到「看一个人」。</b>
          随便固定一个人 <TeX math="A" />，他与其余 5 人之间有 5 条关系。
          这 5 条关系是鸽子，「认识 / 不认识」两种颜色是笼子：
          <TeX block math="\left\lceil \frac{5}{2} \right\rceil = 3" />
          所以 <TeX math="A" /> 必定与其中<b>至少 3 个人有同一种关系</b>。
          这一步是全题的枢纽：它把杂乱的 5 条边压成了一句干净的话
          ——「不妨设 <TeX math="A" /> 认识 <TeX math="B, C, D" />」。
          <br />
          <br />
          <b>关键设计</b>：注意抽屉在这里不是「人」，而是「<b>关系的颜色</b>」，
          鸽子也不是人，而是「<b>从 A 出发的边</b>」。
          初学者常常本能地把人当鸽子，就卡住了 —— 因为人和人之间没有天然的分类。
          <br />
          <br />
          剩下的就轻松了：只需要看 <TeX math="B, C, D" /> 之间那 3 条边。
          它们要么有一条是绿的（和 <TeX math="A" /> 凑成绿三角形），
          要么全是粉的（<TeX math="B, C, D" /> 自己凑成粉三角形）。
          两种情况，没有第三种。
          <br />
          <br />
          顺便体会一下「不妨设」的分量：因为两种颜色的地位完全对称，
          我们只要写一种颜色的论证，另一种把颜色对调即可 —— 又省掉一半工作。
        </Reveal>

        <Reveal
          question="题 2：完整解答（含「为什么 5 个人不够」）"
          hint="用图论语言写更清楚：6 个点的完全图，每条边染绿或粉，要证必有同色三角形。"
        >
          把 6 个人看成 6 个点，两两连一条边，得到完全图{" "}
          <TeX math="K_6" />（共 <TeX math="\binom{6}{2} = 15" /> 条边）。
          认识染绿，不认识染粉。要证：必存在<b>同色三角形</b>。
          <br />
          <br />
          <b>第一步（抽屉原理）。</b> 取定一点 <TeX math="A" />。
          从 <TeX math="A" /> 出发有 5 条边，每条染绿或粉两种颜色之一。
          5 只鸽子放进 2 个笼子，必有一种颜色至少出现{" "}
          <TeX math="\lceil 5/2 \rceil = 3" /> 次。
          由绿粉对称，不妨设有 3 条绿边，记它们通向的点为{" "}
          <TeX math="B, C, D" />，即 <TeX math="AB, AC, AD" /> 全绿。
          <br />
          <br />
          <b>第二步（分两种情况）。</b> 考察 <TeX math="B, C, D" /> 之间的三条边{" "}
          <TeX math="BC, BD, CD" />：
          <br />
          情况一：其中至少有一条是绿边，不妨设 <TeX math="BC" /> 为绿。
          那么 <TeX math="AB, AC, BC" /> 三条边全绿，
          <TeX math="\triangle ABC" /> 是绿色三角形 —— <TeX math="A, B, C" /> 三人两两认识。
          <br />
          情况二：三条边一条绿的都没有，即 <TeX math="BC, BD, CD" /> 全是粉边。
          那么 <TeX math="\triangle BCD" /> 是粉色三角形 —— <TeX math="B, C, D" /> 三人两两不认识。
          <br />
          两种情况必居其一，结论成立。若第一步得到的是 3 条粉边，
          把上述论证中的绿粉互换即可。证毕。
          <br />
          <br />
          <b>为什么 5 个人不够。</b> 把 5 人排成正五边形，
          规定每个人只认识<b>相邻</b>的两位。那么：
          认识关系构成一个五边形（5 圈），任意三点中总有两点不相邻，所以没有绿三角形；
          不认识关系恰好是那个五角星，它也是一个 5 圈，同样没有粉三角形。
          所以 5 个人时结论不成立 —— 这正是可视化里「载入 5 人反例」的那张图。
          <br />
          <br />
          综合两边：6 是保证结论成立的最小人数，这个事实记作{" "}
          <TeX math="R(3,3) = 6" />，是<b>拉姆齐理论</b>的起点。
          拉姆齐理论一句话概括就是：<b>足够大的混乱里，必然藏着秩序</b>。
          顺带说个吓人的事实：<TeX math="R(5,5)" /> 至今没人算得出来，
          只知道它在 43 到 46 之间。
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question="抽屉里胡乱堆着黑、白、灰三种颜色的袜子（每种都很多）。闭着眼睛至少要摸出几只，才能保证有两只同色？"
          options={[
            {
              text: "3 只",
              correct: false,
              explain:
                "不够。运气差的时候恰好摸到黑、白、灰各一只 —— 3 只鸽子 3 个抽屉，可以刚好一人一间，没有同色对。",
            },
            {
              text: "4 只",
              correct: true,
              explain:
                "对。颜色是抽屉，共 3 个；摸 4 只就是 4 只鸽子进 3 个抽屉，必有一个抽屉装了 2 只，即两只同色。而 3 只不够（见上一个选项），所以 4 是最小值。注意「保证」的意思是最坏情况也成立。",
            },
            {
              text: "6 只（每种颜色 2 只）",
              correct: false,
              explain:
                "这算的是「凑齐每种颜色各两只」，题目只要求存在某一种颜色有两只，用不着这么多。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              题 1 里，如果把「取 51 个数」改成「取 50 个数」，
              「必有一个数整除另一个」还成立吗？
            </>
          }
          options={[
            {
              text: "仍然成立，50 个也够",
              correct: false,
              explain:
                "不成立。抽屉恰好有 50 个（奇数部分 1, 3, …, 99），50 只鸽子完全可能一人一间。下面的选项就给出了具体反例。",
            },
            {
              text: "不成立，取 51, 52, …, 100 这 50 个数就没有整除关系",
              correct: true,
              explain:
                "对。若这 50 个数中 x 整除 y 且 x < y，则 y ≥ 2x ≥ 102 > 100，矛盾。这说明 51 是最小的、能保证结论的数目 —— 抽屉原理给的界在这里是紧的。",
            },
            {
              text: "不成立，取 2, 4, 6, …, 100 这 50 个数就没有整除关系",
              correct: false,
              explain:
                "这组数是「没有互质对」的反例（两两都有公因数 2），但整除关系照样存在：2 整除 4，4 整除 8……。构造反例时要盯准自己要否定的到底是哪个结论。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          抽屉原理是奥数里第一件「<b>不靠算、靠论证</b>」的武器：它不构造答案，
          只逼出答案必须存在。记住它的使用节奏 —— 看到「必有」「至少有两个」
          「无论怎样都……」，看到数量上刚好多出一点点，就该问自己：<b>谁是鸽子，我要造什么笼子？</b>
          难的从来不是原理，是笼子。
        </p>
        <p>
          往下走，<b>不变量</b>会用同样的思路证明「做不到」（找一个操作中永不改变的量），
          <b>染色论证</b>其实就是把棋盘格子分进颜色抽屉，
          <b>同余</b>则把这一页的「余数抽屉」发展成一整套运算体系。
          再往远处看，题 2 里的 <TeX math="R(3,3)=6" /> 通向拉姆齐理论，
          而「必有一笼至少平均数那么多」这句话，在概率论里会重新出现，
          名字叫<b>期望论证</b>：随机变量必定有一个取值不小于它的期望。
        </p>
      </Section>
    </>
  );
}
