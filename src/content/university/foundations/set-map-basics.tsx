import { useRef, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/* ==================== 沙盒一：亲手连一个映射 ==================== */

const PEOPLE = ["小明", "小红", "小刚", "小美"];
const seatName = (j: number) => `${j + 1} 号椅`;

type Link = { a: number; b: number };

type Preset = { name: string; seats: number; links: Link[] };

const PRESETS: Preset[] = [
  { name: "一人一椅", seats: 4, links: [{ a: 0, b: 0 }, { a: 1, b: 1 }, { a: 2, b: 2 }, { a: 3, b: 3 }] },
  { name: "两人挤一椅", seats: 4, links: [{ a: 0, b: 0 }, { a: 1, b: 0 }, { a: 2, b: 2 }, { a: 3, b: 3 }] },
  { name: "椅子多出一张", seats: 5, links: [{ a: 0, b: 0 }, { a: 1, b: 1 }, { a: 2, b: 2 }, { a: 3, b: 3 }] },
  { name: "椅子只有三张", seats: 3, links: [{ a: 0, b: 0 }, { a: 1, b: 0 }, { a: 2, b: 1 }, { a: 3, b: 2 }] },
  { name: "有人没安排", seats: 4, links: [{ a: 0, b: 0 }, { a: 1, b: 1 }, { a: 2, b: 2 }] },
  { name: "有人坐两张椅", seats: 4, links: [{ a: 0, b: 0 }, { a: 0, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 3 }] },
];

/** 判定结果指示灯 */
function Light({
  label,
  state,
  note,
}: {
  label: string;
  state: "yes" | "no" | "wait";
  note: string;
}) {
  const tone =
    state === "yes"
      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
      : state === "no"
        ? "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-400"
        : "border-zinc-300 dark:border-zinc-700 bg-zinc-500/5 text-zinc-500";
  const mark = state === "yes" ? "✓" : state === "no" ? "✗" : "—";
  return (
    <div className={`rounded-xl border px-3 py-2 ${tone}`}>
      <div className="text-sm font-medium">
        <span className="font-bold mr-1.5">{mark}</span>
        {label}
      </div>
      <div className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400 leading-snug">{note}</div>
    </div>
  );
}

function MapSandbox() {
  const [seats, setSeats] = useState(4);
  const [links, setLinks] = useState<Link[]>(PRESETS[0].links);
  const [sel, setSel] = useState<number | null>(null);

  const loadPreset = (p: Preset) => {
    setSeats(p.seats);
    setLinks(p.links);
    setSel(null);
  };
  const changeSeats = (n: number) => {
    setSeats(n);
    setLinks((ls) => ls.filter((l) => l.b < n));
    setSel(null);
  };
  const clickA = (i: number) => setSel((s) => (s === i ? null : i));
  const clickB = (j: number) => {
    if (sel === null) return;
    const a = sel;
    setLinks((ls) =>
      ls.some((l) => l.a === a && l.b === j)
        ? ls.filter((l) => !(l.a === a && l.b === j))
        : [...ls, { a, b: j }]
    );
    setSel(null);
  };
  const removeLink = (l: Link) =>
    setLinks((ls) => ls.filter((x) => !(x.a === l.a && x.b === l.b)));

  // 判定
  const out = PEOPLE.map((_, i) => links.filter((l) => l.a === i).length);
  const inc = Array.from({ length: seats }, (_, j) => links.filter((l) => l.b === j).length);
  const multi = out.findIndex((d) => d > 1);
  const missing = out.findIndex((d) => d === 0);
  const isMap = multi === -1 && missing === -1;
  const doubled = inc.findIndex((d) => d > 1);
  const emptySeat = inc.findIndex((d) => d === 0);
  const isInj = isMap && doubled === -1;
  const isSur = isMap && emptySeat === -1;

  const mapNote =
    multi >= 0
      ? `「${PEOPLE[multi]}」射出了两条箭：问他去哪，答案不唯一。`
      : missing >= 0
        ? `「${PEOPLE[missing]}」还没射出箭：问他去哪，没有答案。`
        : "左边每个人都恰好射出一条箭，规则是完整的。";
  const injNote = !isMap
    ? "先把它变成映射，再谈单不单射。"
    : doubled >= 0
      ? `${seatName(doubled)}被两个人同时占了：不同的人撞到了同一处。`
      : "不同的人去了不同的地方，没有撞车。";
  const surNote = !isMap
    ? "先把它变成映射，再谈满不满射。"
    : emptySeat >= 0
      ? `${seatName(emptySeat)}空着，右边有位置没人到达。`
      : "右边每张椅子都有人坐，一个不落。";
  const bijNote =
    isInj && isSur
      ? "既不撞车也不落空：左右被完美配对，箭还能反着走回来。"
      : !isMap
        ? "先把它变成映射。"
        : "一一对应要求单射和满射同时成立。";

  // 几何
  const VW = 660, VH = 300;
  const AX = 140, BX = 520, CY = 150, RX = 92, RY = 128;
  const ys = (n: number, i: number) => CY + (i - (n - 1) / 2) * 52;

  return (
    <VizPanel
      title="点左边的人，再点右边的椅子，就连出一条箭"
      onReset={() => loadPreset(PRESETS[0])}
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                onClick={() => loadPreset(p)}
                className="text-xs px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-500/20 transition-colors"
              >
                {p.name}
              </button>
            ))}
            <button
              onClick={() => { setLinks([]); setSel(null); }}
              className="text-xs px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-rose-500/20 transition-colors"
            >
              清空所有箭
            </button>
          </div>
          <Slider
            label="右边椅子数"
            value={seats}
            min={3}
            max={5}
            step={1}
            onChange={changeSeats}
            format={(v) => `${v} 张`}
          />
        </>
      }
    >
      <svg viewBox={`0 0 ${VW} ${VH}`} className="w-full select-none">
        <defs>
          <marker id="smb-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="#818cf8" />
          </marker>
        </defs>

        <ellipse cx={AX} cy={CY} rx={RX} ry={RY} className="fill-sky-500/5 stroke-sky-400/60" strokeWidth={2} />
        <ellipse cx={BX} cy={CY} rx={RX} ry={RY} className="fill-pink-500/5 stroke-pink-400/60" strokeWidth={2} />
        <text x={AX} y={20} textAnchor="middle" className="fill-sky-600 dark:fill-sky-300 text-[13px] font-medium">
          集合 A（四个人）
        </text>
        <text x={BX} y={20} textAnchor="middle" className="fill-pink-600 dark:fill-pink-300 text-[13px] font-medium">
          集合 B（{seats} 张椅子）
        </text>

        {/* 箭 */}
        {links.map((l) => {
          const y1 = ys(PEOPLE.length, l.a);
          const y2 = ys(seats, l.b);
          return (
            <g key={`${l.a}-${l.b}`} className="cursor-pointer" onClick={() => removeLink(l)}>
              <line x1={AX + 14} y1={y1} x2={BX - 16} y2={y2} stroke="transparent" strokeWidth={16} />
              <line
                x1={AX + 14}
                y1={y1}
                x2={BX - 16}
                y2={y2}
                stroke="#818cf8"
                strokeWidth={2.2}
                markerEnd="url(#smb-head)"
                opacity={0.9}
              />
            </g>
          );
        })}

        {/* A 的元素 */}
        {PEOPLE.map((name, i) => {
          const y = ys(PEOPLE.length, i);
          const active = sel === i;
          return (
            <g key={name} className="cursor-pointer" onClick={() => clickA(i)}>
              <circle cx={AX} cy={y} r={20} fill="transparent" />
              {active && <circle cx={AX} cy={y} r={15} fill="none" stroke="#facc15" strokeWidth={2.5} />}
              <circle cx={AX} cy={y} r={9} fill={active ? "#facc15" : "#38bdf8"} />
              <text
                x={AX - 18}
                y={y + 4}
                textAnchor="end"
                className="fill-zinc-700 dark:fill-zinc-200 text-[13px]"
              >
                {name}
              </text>
            </g>
          );
        })}

        {/* B 的元素 */}
        {Array.from({ length: seats }, (_, j) => {
          const y = ys(seats, j);
          const hot = sel !== null;
          return (
            <g key={j} className={hot ? "cursor-pointer" : "cursor-default"} onClick={() => clickB(j)}>
              <circle cx={BX} cy={y} r={20} fill="transparent" />
              {hot && <circle cx={BX} cy={y} r={15} fill="none" stroke="#facc15" strokeWidth={1.5} opacity={0.6} />}
              <circle cx={BX} cy={y} r={9} fill={inc[j] > 0 ? "#f472b6" : "#a1a1aa"} />
              <text
                x={BX + 18}
                y={y + 4}
                className="fill-zinc-700 dark:fill-zinc-200 text-[13px]"
              >
                {seatName(j)}
              </text>
            </g>
          );
        })}

        <text x={VW / 2} y={VH - 6} textAnchor="middle" className="fill-zinc-400 text-[11px]">
          {sel === null ? "先点一个人" : `已选中「${PEOPLE[sel]}」，现在点一张椅子（点箭可以删掉它）`}
        </text>
      </svg>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 px-4 pb-4">
        <Light label="是映射吗" state={isMap ? "yes" : "no"} note={mapNote} />
        <Light label="是单射吗" state={!isMap ? "wait" : isInj ? "yes" : "no"} note={injNote} />
        <Light label="是满射吗" state={!isMap ? "wait" : isSur ? "yes" : "no"} note={surNote} />
        <Light
          label="是一一对应吗"
          state={!isMap ? "wait" : isInj && isSur ? "yes" : "no"}
          note={bijNote}
        />
      </div>
    </VizPanel>
  );
}

/* ==================== 沙盒二：韦恩图 ==================== */

const CLASS = [
  { name: "阿明", x: 150, y: 105 },
  { name: "小雨", x: 160, y: 215 },
  { name: "阿哲", x: 235, y: 255 },
  { name: "小美", x: 305, y: 135 },
  { name: "阿凯", x: 310, y: 195 },
  { name: "小柔", x: 455, y: 110 },
  { name: "阿俊", x: 480, y: 190 },
  { name: "小安", x: 395, y: 255 },
  { name: "阿轩", x: 60, y: 60 },
  { name: "小禾", x: 580, y: 60 },
  { name: "阿南", x: 575, y: 270 },
  { name: "小星", x: 75, y: 285 },
];

type Mode = "union" | "inter" | "diffAB" | "diffBA" | "compA";

const MODES: { key: Mode; label: string; tex: string; words: string }[] = [
  { key: "union", label: "并集", tex: "A \\cup B", words: "至少喜欢一样的人：数学、音乐，占一个就算。" },
  { key: "inter", label: "交集", tex: "A \\cap B", words: "两样都喜欢的人：必须同时站在两个圈里。" },
  { key: "diffAB", label: "差集", tex: "A - B", words: "喜欢数学但不喜欢音乐的人：在 A 里，且不在 B 里。" },
  { key: "diffBA", label: "差集", tex: "B - A", words: "喜欢音乐但不喜欢数学的人。注意它和 A−B 不一样，差集不能交换。" },
  { key: "compA", label: "补集", tex: "A^{c}", words: "全班里所有不喜欢数学的人。补集必须先说清「全班」是谁，也就是全集。" },
];

function VennSandbox() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [ax, setAx] = useState(235);
  const [ay, setAy] = useState(160);
  const [bx, setBx] = useState(400);
  const [by, setBy] = useState(160);
  const [ar, setAr] = useState(105);
  const [br, setBr] = useState(105);
  const [mode, setMode] = useState<Mode>("inter");
  const [drag, setDrag] = useState<"A" | "B" | null>(null);

  const reset = () => {
    setAx(235); setAy(160); setBx(400); setBy(160);
    setAr(105); setBr(105); setMode("inter"); setDrag(null);
  };

  const VW = 640, VH = 320;
  const RL = 12, RT = 12, RR = 628, RB = 308;

  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag || !svgRef.current) return;
    const r = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * VW;
    const y = ((e.clientY - r.top) / r.height) * VH;
    if (drag === "A") {
      setAx(clamp(x, RL + ar, RR - ar));
      setAy(clamp(y, RT + ar, RB - ar));
    } else {
      setBx(clamp(x, RL + br, RR - br));
      setBy(clamp(y, RT + br, RB - br));
    }
  };

  const inA = (p: { x: number; y: number }) => Math.hypot(p.x - ax, p.y - ay) <= ar;
  const inB = (p: { x: number; y: number }) => Math.hypot(p.x - bx, p.y - by) <= br;
  const picked = (p: { x: number; y: number }) => {
    switch (mode) {
      case "union": return inA(p) || inB(p);
      case "inter": return inA(p) && inB(p);
      case "diffAB": return inA(p) && !inB(p);
      case "diffBA": return inB(p) && !inA(p);
      case "compA": return !inA(p);
    }
  };
  const chosen = CLASS.filter(picked);
  const cur = MODES.find((m) => m.key === mode) ?? MODES[0];

  const HL = "#facc15";
  const region = (() => {
    switch (mode) {
      case "union":
        return (
          <g fill={HL} opacity={0.3}>
            <circle cx={ax} cy={ay} r={ar} />
            <circle cx={bx} cy={by} r={br} />
          </g>
        );
      case "inter":
        return (
          <g clipPath="url(#smb-clipA)">
            <circle cx={bx} cy={by} r={br} fill={HL} opacity={0.35} />
          </g>
        );
      case "diffAB":
        return <circle cx={ax} cy={ay} r={ar} fill={HL} opacity={0.32} mask="url(#smb-notB)" />;
      case "diffBA":
        return <circle cx={bx} cy={by} r={br} fill={HL} opacity={0.32} mask="url(#smb-notA)" />;
      case "compA":
        return (
          <rect
            x={RL} y={RT} width={RR - RL} height={RB - RT} rx={14}
            fill={HL} opacity={0.28} mask="url(#smb-notA)"
          />
        );
    }
  })();

  return (
    <VizPanel
      title="拖动两个圈，或调它们的大小，看看谁被圈进来了"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            {MODES.map((m) => (
              <button
                key={m.key}
                onClick={() => setMode(m.key)}
                className={`text-xs px-2.5 py-1 rounded-lg transition-colors ${
                  mode === m.key
                    ? "bg-indigo-500/25 text-indigo-700 dark:text-indigo-300"
                    : "bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-500/15"
                }`}
              >
                <TeX math={m.tex} />
              </button>
            ))}
          </div>
          <Slider label="A 圈半径" value={ar} min={60} max={130} step={1} onChange={(v) => { setAr(v); setAx((x) => clamp(x, RL + v, RR - v)); setAy((y) => clamp(y, RT + v, RB - v)); }} />
          <Slider label="B 圈半径" value={br} min={60} max={130} step={1} onChange={(v) => { setBr(v); setBx((x) => clamp(x, RL + v, RR - v)); setBy((y) => clamp(y, RT + v, RB - v)); }} />
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VW} ${VH}`}
        className="w-full select-none touch-none"
        onPointerMove={onMove}
        onPointerUp={() => setDrag(null)}
        onPointerLeave={() => setDrag(null)}
      >
        <defs>
          <clipPath id="smb-clipA">
            <circle cx={ax} cy={ay} r={ar} />
          </clipPath>
          <mask id="smb-notB">
            <rect x={0} y={0} width={VW} height={VH} fill="white" />
            <circle cx={bx} cy={by} r={br} fill="black" />
          </mask>
          <mask id="smb-notA">
            <rect x={0} y={0} width={VW} height={VH} fill="white" />
            <circle cx={ax} cy={ay} r={ar} fill="black" />
          </mask>
        </defs>

        {/* 全集：全班 */}
        <rect
          x={RL} y={RT} width={RR - RL} height={RB - RT} rx={14}
          className="fill-zinc-500/5 stroke-zinc-400/60" strokeWidth={1.5}
        />
        <text x={RL + 10} y={RT + 18} className="fill-zinc-500 text-[11px]">全集 U：全班 12 人</text>

        {region}

        <circle
          cx={ax} cy={ay} r={ar}
          className="fill-sky-500/10 stroke-sky-400 cursor-grab"
          strokeWidth={2}
          onPointerDown={() => setDrag("A")}
        />
        <circle
          cx={bx} cy={by} r={br}
          className="fill-pink-500/10 stroke-pink-400 cursor-grab"
          strokeWidth={2}
          onPointerDown={() => setDrag("B")}
        />
        <text x={ax} y={ay - ar + 18} textAnchor="middle" className="fill-sky-600 dark:fill-sky-300 text-[12px] font-medium pointer-events-none">
          A：喜欢数学
        </text>
        <text x={bx} y={by + br - 8} textAnchor="middle" className="fill-pink-600 dark:fill-pink-300 text-[12px] font-medium pointer-events-none">
          B：喜欢音乐
        </text>

        {CLASS.map((p) => {
          const on = picked(p);
          return (
            <g key={p.name} className="pointer-events-none">
              <circle cx={p.x} cy={p.y} r={on ? 7 : 5} fill={on ? HL : "#a1a1aa"} />
              <text
                x={p.x}
                y={p.y + 19}
                textAnchor="middle"
                className={on ? "fill-zinc-800 dark:fill-zinc-100 text-[11px] font-medium" : "fill-zinc-500 text-[11px]"}
              >
                {p.name}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="px-4 pb-4">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 px-3 py-2.5">
          <div className="text-sm">
            <TeX math={cur.tex} />
            <span className="mx-2 text-zinc-400">=</span>
            <span className="font-mono text-[13px] text-amber-600 dark:text-amber-300">
              {chosen.length ? `{ ${chosen.map((p) => p.name).join("、")} }` : "{ }（空集）"}
            </span>
            <span className="ml-2 text-zinc-500 text-xs">共 {chosen.length} 人</span>
          </div>
          <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 leading-snug">{cur.words}</div>
        </div>
      </div>
    </VizPanel>
  );
}

/* ==================== 正文 ==================== */

export default function SetMapBasics() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          中学数学谈的是具体的东西：数、方程、三角形。大学数学要谈的东西一下子变多了——
          向量、函数、变换、图形、概率事件……如果每样东西都发明一套说法，会乱成一团。
          于是数学家挑了两个最省事的词，把所有事情都用它们讲。
        </p>
        <p>
          第一个词是<b>集合</b>：一个袋子，里面装着一些东西。你只需要能回答一个问题——
          「这个东西在不在袋子里？」第二个词是<b>映射</b>：从一个袋子里的每样东西，
          都射出一支箭，指向另一个袋子里的某样东西。就这两样。真的就这两样。
        </p>
      </Section>

      <Section title="核心沙盒：亲手连一个映射">
        <p>
          左边袋子 A 装着四个人，右边袋子 B 装着几张椅子。你要做的事很日常：
          <b>给每个人安排一张椅子</b>。点一下左边的人，再点一下右边的椅子，就连出一支箭。
        </p>
        <p>
          下面四盏灯会实时告诉你，你刚连出来的这个对应关系「叫什么名字」。
          先别管名词，先动手连，看灯什么时候变绿、什么时候变红。
        </p>
        <MapSandbox />
        <p className="text-sm text-zinc-500">
          试试：先按「一人一椅」看四盏全绿；再点掉其中一支箭，看哪盏灯先塌；
          再把「右边椅子数」拉到 5，为什么无论怎么连都不可能满射？
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          刚才那四盏灯，就是四个正式名词，一句话一个：
        </p>
        <p>
          <b>映射</b>：A 里每个元素<b>恰好</b>射出一支箭。少一支不行（有人没着落，问他去哪没答案），
          多一支也不行（一个人不能同时坐两张椅，答案不唯一）。注意这个要求只管 A 这一头：
          B 里的椅子可以空着，也可以被挤，映射不介意。记法是 <TeX math="f: A \to B" />，
          <TeX math="f(x)" /> 就是「x 射出的那支箭落在哪」。
        </p>
        <p>
          <b>单射</b>：不同的人去不同的地方，没人撞车。<b>满射</b>：B 里没有空椅子，全都被射到。
          两个同时成立就是<b>一一对应</b>——这时候箭还能反着走回来，A 和 B 严丝合缝地配成对。
        </p>
        <p>
          现在说这一页真正想让你看见的事：<b>中学学的函数，就是映射的一个特例</b>。
          <TeX math="y = x^2" /> 无非是 A 和 B 都取成数集时的映射：每个实数 x 恰好射出一支箭，
          落在 <TeX math="x^2" /> 上。它不是单射（2 和 −2 撞车了），也不是满射（负数那些位置永远空着）。
        </p>
        <p>
          一旦把「函数」松绑成「任意两堆东西之间的对应」，突然什么都能谈了：
          从向量射到向量，就是<b>线性变换</b>；从图形射到图形，就是<b>几何变换</b>（旋转、平移都是映射）；
          从人射到他的生日，也是映射。这就是为什么大学数学从这一页往后，处处都是箭——
          几乎每一个新名词，本质上都是「某一种特别听话的映射」。
        </p>
      </Section>

      <Section title="动手操作：把两个圈叠起来">
        <p>
          有了集合这个袋子，自然要问：两个袋子能怎么合并、怎么相减？
          下面是全班 12 个人，蓝圈 A 是「喜欢数学的人」，粉圈 B 是「喜欢音乐的人」。
          <b>圈可以直接拖动</b>，也可以用滑块调大小——圈住谁，谁就属于这个集合。
        </p>
        <VennSandbox />
        <p className="text-sm text-zinc-500">
          试试：把两个圈拖到完全分开，<TeX math="A \cap B" /> 变成了什么？
          再把 A 整个拖进 B 里面（A 圈缩小一点），这时 <TeX math="A - B" /> 是什么？
          <TeX math="A \cup B" /> 又等于谁？
        </p>
        <p>
          顺手记住两条：<TeX math="A \cup B" /> 是「或」，<TeX math="A \cap B" /> 是「且」，
          补集是「非」。集合运算其实就是逻辑连词穿了件几何的外衣。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="为什么「每个人恰好射出一支箭」是硬性规定，而「每张椅子恰好被射到一次」却不是？"
          hint="想想映射是拿来干什么用的：你会拿着谁去问它问题？"
        >
          因为映射是一台<b>只从 A 这头进料的机器</b>。你拿一个 <TeX math="x \in A" /> 去问它：
          「x 去哪？」它必须给出答案（所以不能没箭），而且必须只给一个答案（所以不能有两支箭）。
          B 只是「候选答案的仓库」，仓库里有些货从来没被选中（不满射），
          或者两个问题得到同一个答案（不单射），都不影响这台机器正常工作。
          <br />
          反过来，如果你想让箭<b>倒着走</b>也是一台合法机器（也就是存在逆映射），
          那就必须要求 B 这头也「恰好一次」——这正是一一对应的意义。
        </Reveal>
        <Reveal
          question="A 和 B 都恰好有 4 个元素时，为什么「是单射」和「是满射」总是同时成立、同时失败？换成无穷集合还对吗？"
          hint="四支箭要盖住四张椅子。如果有两支箭挤到同一张椅子上，剩下的箭够用吗？"
        >
          有限的情况：4 个人一共射出 4 支箭。如果没人撞车（单射），4 支箭落在 4 张不同的椅子上，
          正好把 4 张椅子占满，所以一定满射；如果有两人撞车，就只用掉了 3 张以内的椅子，
          必然有椅子空着，所以一定不满射。数量卡死了，两件事就绑在了一起。
          <br />
          <b>换成无穷集合就断了。</b>取 A = B = 全体正整数，映射 <TeX math="n \mapsto 2n" />：
          不同的 n 去不同的地方（单射成立），但所有奇数的位置永远空着（不满射）。
          「部分可以和整体一样多」——这正是后面「可数与不可数」那一页要炸开的地方。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「集合里的元素有先后顺序，还能重复出现」">
          集合只回答一个问题：<b>在不在里面</b>。所以 <TeX math="\{1,2\} = \{2,1\}" />，
          写的顺序不算数；<TeX math="\{1,1,2\} = \{1,2\}" />，写两遍的 1 也只算一个。
          <br />
          真要记顺序，用的是另一种东西——<b>有序对</b> <TeX math="(1,2) \neq (2,1)" />，
          或者数列、数组。真要记「出现了几次」，用的是<b>多重集</b>。
          这三样是不同的工具，别把袋子当成排好队的名单。
        </Misconception>
        <Misconception wrong="「映射一定要能写成一个公式」">
          完全不需要。只要「A 里每个东西都有唯一去处」这件事说得清楚，它就是映射，
          哪怕是用一张表格、一张图、甚至一句大白话规定的。
          <br />
          具体反例：<b>「每个中国人对应他的生日」</b>是一个货真价实的映射（14 亿人到 366 个日期），
          但世上没有任何公式能算出某个人的生日。刚才沙盒里你手连的那堆箭，
          也没有公式，可它照样是映射。反过来，
          <TeX math="y^2 = x" /> 虽然有公式，却<b>不是</b>从 x 到 y 的映射——
          x = 4 时 y 可以是 2 也可以是 −2，答案不唯一。有公式不等于是映射，是映射不等于有公式。
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question="全班 40 人，规则是「每个同学对应他的生日（几月几日）」。这个规则是什么？"
          options={[
            {
              text: "是映射，但几乎肯定不是单射",
              correct: true,
              explain:
                "每个人都有生日、而且只有一个生日 → 是映射。40 个人挤 366 个日期，虽然不一定撞，但概率上非常可能有两人同天（生日悖论），一撞就不是单射了。它也肯定不是满射：366 个日期不可能全被 40 个人占满。",
            },
            {
              text: "不是映射，因为写不出公式",
              correct: false,
              explain:
                "映射不需要公式，只需要「每个元素有唯一去处」。查户口本就能确定每个人的去处，规则完全明确。",
            },
            {
              text: "一定是单射，因为每个人只有一个生日",
              correct: false,
              explain:
                "「每个人只有一个生日」保证的是它是映射，不是单射。单射说的是另一件事：不同的人必须落在不同的日期上。两个人同一天生日，映射照样成立，单射就没了。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              班上 30 人，喜欢数学的有 18 人，喜欢音乐的有 15 人，两样都喜欢的有 8 人。那么
              <TeX math="|A \cup B|" />（至少喜欢一样的人数）是多少？
            </>
          }
          options={[
            {
              text: "33",
              correct: false,
              explain:
                "18 + 15 = 33 超过了全班 30 人，说明重复算了。那 8 个「都喜欢」的人在两边各被数了一次。",
            },
            {
              text: "25",
              correct: true,
              explain:
                "18 + 15 − 8 = 25。这就是容斥原理：直接相加会把交集算两遍，减掉一次刚好。回到韦恩图上看，中间那块重叠区域只该涂一次颜色。剩下 5 人两样都不喜欢。",
            },
            {
              text: "23",
              correct: false,
              explain:
                "18 + 15 − 8 − 2 之类的算法没有依据。交集只被多算了一遍，所以只减一次 8。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          你已经拿到了整个大学数学的两个基本词。往前看，初中「函数是什么」那台机器，
          现在只是映射的一个小例子；往后看，<b>证明的方法</b>会教你怎么把「这个映射是单射」
          这类话真正说清楚、说服人（几乎每个证明的开头都是一个集合和一支箭）；
          再往后，<b>可数与不可数</b>会拿「有没有一一对应」当尺子去量无穷——
          两个无穷集合能配成对就一样大，配不成就真的分出了大小。
          从这里开始，你看到的每一个新对象，都值得先问一句：它的集合是什么？箭指向哪？
        </p>
      </Section>
    </>
  );
}
