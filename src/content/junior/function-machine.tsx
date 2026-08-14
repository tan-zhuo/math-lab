import { useEffect, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 四台可切换的机器。say 是给初学者看的大白话规则。 */
const RULES = [
  { label: "+3", say: "把输入加上 3", tex: "x + 3", apply: (x: number) => x + 3 },
  { label: "×2", say: "把输入乘以 2", tex: "2x", apply: (x: number) => 2 * x },
  { label: "平方", say: "把输入自己乘自己", tex: "x^2", apply: (x: number) => x * x },
  { label: "×2 再减 1", say: "先乘以 2，再减去 1", tex: "2x - 1", apply: (x: number) => 2 * x - 1 },
];

const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** 机器选择器：两个沙盒共用 */
function RuleButtons({ ri, onPick }: { ri: number; onPick: (i: number) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-zinc-600 dark:text-zinc-400 w-24 shrink-0">换一台机器</span>
      {RULES.map((r, i) => (
        <button
          key={r.label}
          onClick={() => onPick(i)}
          className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
            i === ri
              ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-medium"
              : "border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-indigo-400"
          }`}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}

/** 沙盒一：漏斗机器 + 自动积累的输入输出对照表 */
function MachineSandbox() {
  const [ri, setRi] = useState(0);
  const [x, setX] = useState(2);
  const [t, setT] = useState<number | null>(null);
  const [records, setRecords] = useState<{ x: number; y: number }[]>([]);
  const [dup, setDup] = useState(false);
  const raf = useRef(0);
  const DUR = 1700;

  const rule = RULES[ri];
  const y = rule.apply(x);

  const play = () => {
    cancelAnimationFrame(raf.current);
    const xv = x;
    const yv = y;
    const already = records.some((r) => r.x === xv);
    let logged = false;
    const start = performance.now();
    const step = (now: number) => {
      const el = Math.min((now - start) / DUR, 1);
      setT(el);
      if (!logged && el >= 0.62) {
        logged = true;
        setDup(already);
        if (!already) setRecords((prev) => [...prev, { x: xv, y: yv }].sort((a, b) => a.x - b.x));
      }
      if (el < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const pick = (i: number) => {
    cancelAnimationFrame(raf.current);
    setRi(i);
    setRecords([]);
    setT(null);
    setDup(false);
  };
  const reset = () => {
    cancelAnimationFrame(raf.current);
    setRi(0);
    setX(2);
    setT(null);
    setRecords([]);
    setDup(false);
  };

  // 动画位置：输入球下落 → 机器工作 → 输出球掉出
  let inY: number | null = 25;
  let outY: number | null = null;
  let working = false;
  if (t !== null) {
    inY = t < 0.42 ? lerp(25, 110, t / 0.42) : null;
    working = t >= 0.42 && t < 0.62;
    if (t >= 0.62) outY = lerp(250, 292, (t - 0.62) / 0.38);
  }

  return (
    <VizPanel
      title="选一个输入，按下按钮，看它出来变成什么"
      onReset={reset}
      controls={
        <>
          <RuleButtons ri={ri} onPick={pick} />
          <Slider label="输入" value={x} min={-5} max={5} step={1} onChange={(v) => { setX(v); setT(null); setDup(false); }} />
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={play}
              className="text-sm px-4 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/25 transition-colors font-medium"
            >
              ▶ 把 {x} 放进机器
            </button>
            <span className="text-sm text-zinc-500">这台机器的规则：{rule.say}</span>
          </div>
        </>
      }
    >
      <div className="flex flex-col sm:flex-row gap-2 p-4">
        <svg viewBox="0 0 300 320" className="w-full sm:w-[46%] max-w-[300px] mx-auto select-none">
          {/* 入口与出口的提示 */}
          <text x={92} y={31} textAnchor="end" className="text-[13px] fill-zinc-500">输入</text>
          <text x={92} y={297} textAnchor="end" className="text-[13px] fill-zinc-500">输出</text>
          {/* 漏斗 */}
          <polygon points="35,118 265,118 200,178 100,178"
            fill="#818cf8" opacity={working ? 0.55 : 0.3}
            className="transition-opacity" />
          {/* 机身 */}
          <rect x={100} y={178} width={100} height={58} rx={10}
            fill={working ? "#a5b4fc" : "#818cf8"} />
          <text x={150} y={200} textAnchor="middle" className="text-[11px] fill-white" opacity={0.85}>规则</text>
          <text x={150} y={222} textAnchor="middle" className="text-[15px] font-mono font-bold fill-white">
            {rule.label}
          </text>
          {/* 出料口 */}
          <rect x={130} y={236} width={40} height={14} rx={4} fill="#6366f1" />
          {/* 工作指示 */}
          {working && (
            <text x={150} y={262} textAnchor="middle" className="text-[12px] font-mono fill-amber-500">
              加工中……
            </text>
          )}
          {/* 输入球 */}
          {inY !== null && (
            <g>
              <circle cx={150} cy={inY} r={18} fill="#facc15" />
              <text x={150} y={inY + 5} textAnchor="middle" className="text-[14px] font-mono font-bold fill-amber-900">
                {x}
              </text>
            </g>
          )}
          {/* 输出球 */}
          {outY !== null && (
            <g>
              <circle cx={150} cy={outY} r={18} fill="#34d399" />
              <text x={150} y={outY + 5} textAnchor="middle" className="text-[14px] font-mono font-bold fill-emerald-950">
                {fmt(y)}
              </text>
            </g>
          )}
          {outY === null && !working && (
            <text x={150} y={297} textAnchor="middle" className="text-[14px] font-mono fill-zinc-400">?</text>
          )}
        </svg>

        {/* 这台机器的档案 */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2">
            这台机器的档案（试过的都记下来了）
          </p>
          {records.length === 0 ? (
            <p className="text-sm text-zinc-500">
              还是一张白纸。拖动滑块选个输入，再按左边的按钮。
            </p>
          ) : (
            <table className="text-sm font-mono border-collapse">
              <thead>
                <tr className="text-zinc-500">
                  <th className="px-4 py-1 border-b border-zinc-300 dark:border-zinc-700 font-medium">输入</th>
                  <th className="px-4 py-1 border-b border-zinc-300 dark:border-zinc-700 font-medium">输出</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.x} className={r.x === x ? "bg-amber-400/20 font-bold" : ""}>
                    <td className="px-4 py-0.5 text-center">{r.x}</td>
                    <td className="px-4 py-0.5 text-center">{fmt(r.y)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {dup && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 leading-relaxed">
              这个输入你刚才试过了，出来的东西一模一样，所以表格没有多出一行。
              机器不会看心情——同一个输入，永远同一个输出。
            </p>
          )}
          {records.length >= 3 && !dup && (
            <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
              看这张表：左边一列是你丢进去的，右边一列是掉出来的。
              这张表就是这台机器的全部秘密。
            </p>
          )}
        </div>
      </div>
    </VizPanel>
  );
}

/** 沙盒二：把表格里的数对搬到坐标系上 */
function GraphSandbox() {
  const [ri, setRi] = useState(2);
  const [n, setN] = useState(3);
  const [connect, setConnect] = useState(false);
  const rule = RULES[ri];
  const reset = () => { setRi(2); setN(3); setConnect(false); };

  const xs = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  const shown = xs.slice(0, n);

  const mx = (v: number) => 220 + v * 38;
  const my = (v: number) => 335 - v * 11;

  const grid = [];
  for (let v = -5; v <= 5; v++) {
    grid.push(
      <line key={`v${v}`} x1={mx(v)} y1={my(17)} x2={mx(v)} y2={my(-9)}
        className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"}
        strokeWidth={v === 0 ? 1.8 : 1} />
    );
  }
  for (let v = -8; v <= 16; v += 2) {
    grid.push(
      <line key={`h${v}`} x1={mx(-5)} y1={my(v)} x2={mx(5)} y2={my(v)}
        className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"}
        strokeWidth={v === 0 ? 1.8 : 1} />
    );
  }

  // 密集采样的「真正的图像」
  const dense: string[] = [];
  for (let v = -4.6; v <= 4.6; v += 0.1) dense.push(`${mx(v)},${my(rule.apply(v))}`);

  const last = shown.length > 0 ? shown[shown.length - 1] : null;

  return (
    <VizPanel
      title="把「输入-输出对」一个一个画到坐标系上"
      onReset={reset}
      controls={
        <>
          <RuleButtons ri={ri} onPick={(i) => setRi(i)} />
          <Slider label="已画出几个点" value={n} min={0} max={9} step={1} onChange={setN} />
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => setConnect((c) => !c)}
              className={`text-sm px-4 py-1.5 rounded-lg transition-colors font-medium ${
                connect
                  ? "bg-pink-500/20 text-pink-700 dark:text-pink-300"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
              }`}
            >
              {connect ? "✓ 已把点连起来" : "把点连起来"}
            </button>
            <span className="text-sm text-zinc-500">规则：{rule.say}</span>
          </div>
        </>
      }
    >
      <div className="flex flex-col sm:flex-row gap-2 p-4">
        <svg viewBox="0 0 440 360" className="w-full sm:flex-1 select-none">
          <g transform="translate(0, -85)">
            {grid}
            {/* 轴标注 */}
            <text x={mx(5) - 4} y={my(0) - 8} textAnchor="end" className="text-[13px] fill-zinc-500">输入</text>
            <text x={mx(0) + 8} y={my(16)} className="text-[13px] fill-zinc-500">输出</text>
            {[-4, -2, 2, 4].map((v) => (
              <text key={`tx${v}`} x={mx(v)} y={my(0) + 16} textAnchor="middle" className="text-[11px] font-mono fill-zinc-400">{v}</text>
            ))}
            {[-8, -4, 4, 8, 12, 16].map((v) => (
              <text key={`ty${v}`} x={mx(0) - 8} y={my(v) + 4} textAnchor="end" className="text-[11px] font-mono fill-zinc-400">{v}</text>
            ))}
            {/* 连线：先是折线，再显出真正的曲线 */}
            {connect && shown.length >= 2 && (
              <polyline
                points={shown.map((v) => `${mx(v)},${my(rule.apply(v))}`).join(" ")}
                fill="none" stroke="#f472b6" strokeWidth={2.5} strokeLinejoin="round"
              />
            )}
            {connect && n === 9 && (
              <polyline points={dense.join(" ")} fill="none" stroke="#818cf8" strokeWidth={2} opacity={0.55} />
            )}
            {/* 点 + 竖直虚线（把「输入」和它的点挂起来） */}
            {shown.map((v) => (
              <g key={v}>
                <line x1={mx(v)} y1={my(0)} x2={mx(v)} y2={my(rule.apply(v))}
                  stroke="#facc15" strokeWidth={1.2} strokeDasharray="3 3" opacity={0.6} />
                <circle cx={mx(v)} cy={my(rule.apply(v))} r={5.5} fill="#facc15" />
              </g>
            ))}
            {last !== null && (
              <text x={mx(last) + 10} y={my(rule.apply(last)) - 8} className="text-[12px] font-mono fill-zinc-600 dark:fill-zinc-300">
                ({last}, {fmt(rule.apply(last))})
              </text>
            )}
          </g>
        </svg>

        <div className="sm:w-40 shrink-0">
          <table className="text-sm font-mono border-collapse">
            <thead>
              <tr className="text-zinc-500">
                <th className="px-4 py-1 border-b border-zinc-300 dark:border-zinc-700 font-medium">输入</th>
                <th className="px-4 py-1 border-b border-zinc-300 dark:border-zinc-700 font-medium">输出</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((v) => (
                <tr key={v} className={v === last ? "bg-amber-400/20 font-bold" : ""}>
                  <td className="px-4 py-0.5 text-center">{v}</td>
                  <td className="px-4 py-0.5 text-center">{fmt(rule.apply(v))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
            表格里的每一行，就是图上的一个点：横着走「输入」那么远，竖着走「输出」那么高。
          </p>
        </div>
      </div>
    </VizPanel>
  );
}

/** 沙盒三：坏机器（一个输入两个输出）与垂线检验 */
function VerticalLineSandbox() {
  const [broken, setBroken] = useState(true);
  const [a, setA] = useState(9);
  const reset = () => { setBroken(true); setA(9); };

  const mx = (v: number) => 40 + v * 23;
  const my = (v: number) => 132 - v * 26;
  const r = Math.sqrt(a);

  const curve: string[] = [];
  const from = broken ? -4 : 0;
  for (let t = from; t <= 4.001; t += 0.08) curve.push(`${mx(t * t)},${my(t)}`);

  return (
    <VizPanel
      title="用一条竖线检验：同一个输入，会不会掉出两个东西"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-zinc-600 dark:text-zinc-400 w-24 shrink-0">机器</span>
            {[true, false].map((b) => (
              <button
                key={String(b)}
                onClick={() => setBroken(b)}
                className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                  broken === b
                    ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-medium"
                    : "border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-indigo-400"
                }`}
              >
                {b ? "坏机器：输出的平方等于输入" : "修好的机器：只要正的那一支"}
              </button>
            ))}
          </div>
          <Slider label="输入" value={a} min={0} max={16} step={1} onChange={setA} />
        </>
      }
    >
      <svg viewBox="0 0 440 270" className="w-full select-none">
        {/* 网格 */}
        {[0, 2, 4, 6, 8, 10, 12, 14, 16].map((v) => (
          <line key={`v${v}`} x1={mx(v)} y1={my(4.6)} x2={mx(v)} y2={my(-4.6)}
            className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"}
            strokeWidth={v === 0 ? 1.8 : 1} />
        ))}
        {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => (
          <line key={`h${v}`} x1={mx(0)} y1={my(v)} x2={mx(17)} y2={my(v)}
            className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"}
            strokeWidth={v === 0 ? 1.8 : 1} />
        ))}
        {[4, 9, 16].map((v) => (
          <text key={`tx${v}`} x={mx(v)} y={my(0) + 16} textAnchor="middle" className="text-[11px] font-mono fill-zinc-400">{v}</text>
        ))}
        <text x={mx(17) - 4} y={my(0) - 8} textAnchor="end" className="text-[12px] fill-zinc-500">输入</text>
        <text x={mx(0) + 8} y={my(4.3)} className="text-[12px] fill-zinc-500">输出</text>
        {/* 曲线 */}
        <polyline points={curve.join(" ")} fill="none" stroke="#818cf8" strokeWidth={2.5} />
        {/* 竖线检验 */}
        <line x1={mx(a)} y1={my(4.6)} x2={mx(a)} y2={my(-4.6)}
          stroke={broken && a > 0 ? "#f472b6" : "#34d399"} strokeWidth={2} strokeDasharray="6 4" />
        <circle cx={mx(a)} cy={my(r)} r={6} fill={broken && a > 0 ? "#f472b6" : "#34d399"} />
        <text x={mx(a) + 10} y={my(r) - 6} className="text-[12px] font-mono fill-zinc-600 dark:fill-zinc-300">
          {fmt(r)}
        </text>
        {broken && a > 0 && (
          <>
            <circle cx={mx(a)} cy={my(-r)} r={6} fill="#f472b6" />
            <text x={mx(a) + 10} y={my(-r) + 16} className="text-[12px] font-mono fill-zinc-600 dark:fill-zinc-300">
              −{fmt(r)}
            </text>
          </>
        )}
      </svg>
      <div className="px-4 pb-4">
        {broken ? (
          a > 0 ? (
            <p className="text-sm text-pink-600 dark:text-pink-400">
              竖线穿过了两个点：输入 {a}，输出可以是 {fmt(r)}，也可以是 −{fmt(r)}。
              问它「到底给我哪个」，它答不上来——这不是一台合格的机器，不是函数。
            </p>
          ) : (
            <p className="text-sm text-zinc-500">
              输入 0 时碰巧只有一个输出。但只要把滑块往右拖一格，两个输出就冒出来了——
              一次例外就够判它出局。
            </p>
          )
        ) : (
          <p className="text-sm text-emerald-600 dark:text-emerald-400">
            规定「只要正的那一支」之后，竖线到哪儿都只穿过一个点：输入 {a}，输出只有 {fmt(r)}。
            机器修好了，这才是函数。
          </p>
        )}
      </div>
    </VizPanel>
  );
}

export default function FunctionMachine() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          自动售货机：投 3 块钱，掉出一瓶水；投 5 块钱，掉出一瓶可乐。
          你不用知道它肚子里有什么，只要知道<b>「放什么进去，会拿到什么出来」</b>。
          数学里有大量这样的东西：边长 3 的正方形面积是 9，边长 4 的是 16；
          打车 2 公里 12 块，3 公里 14 块。
        </p>
        <p>
          这些事情长得完全不一样，但骨架是同一个：<b>一个东西进去，一个东西出来</b>。
          数学家给这个骨架起了个名字，叫<b>函数</b>。学会它之后，
          你之后遇到的一切——直线、抛物线、正弦波、变化率——都只是不同型号的机器而已。
        </p>
      </Section>

      <Section title="核心沙盒：一台会算数的机器">
        <p>
          下面是一台机器。你从上面丢一个数进去，它按自己的规则加工，再从下面吐一个数出来。
          机器上写着它的规则（比如「+3」就是「进来的数加 3 再吐出去」）。
          <b>每加工一次，右边的表格就自动记一行</b>。
        </p>
        <MachineSandbox />
        <p className="text-sm text-zinc-500">
          试试：先用「+3」这台，把输入从 −5 一直试到 5，看右边的表怎么长出来。
          再试试<b>同一个输入连按两次</b>——出来的会不会不一样？
          然后换成「平方」，注意 −3 和 3 出来的东西。
        </p>
      </Section>

      <Section title="关键直觉：一个输入，只能有一个输出">
        <p>
          机器有一条铁律：<b>同一个输入，每次都必须给出同一个输出</b>。
          你刚才试过了——同一个数放进去一百次，出来的还是那个东西。
          这条规矩听起来像废话，却正是「函数」和「随便什么规则」的分界线。
        </p>
        <p>
          有些规则就通不过这一关。比如「给我一个数，我还你一个<b>平方等于它</b>的数」：
          你给 9，它可以还 3，也可以还 −3。两个答案，等于没答案。
          在图上一眼就能看出来：画一条<b>竖直的线</b>代表「同一个输入」，
          如果这条线穿过了两个点，就说明这个输入有两个输出，机器坏了。这叫<b>垂线检验</b>。
        </p>
        <VerticalLineSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖着输入滑块从左扫到右，粉色的竖线每次都会同时撞到上下两个点。
          再切到「修好的机器」——同一条竖线，现在只撞到一个点了。
        </p>
      </Section>

      <Section title="动手操作：从表格到图像">
        <p>
          刚才那张表有点长，看着累。有个更聪明的办法：<b>把每一行画成一个点</b>。
          横着走「输入」那么远，竖着走「输出」那么高，一行就变成一个点。
          把所有行都画上去，这台机器的全部脾气就摊在眼前了。
        </p>
        <GraphSandbox />
        <p className="text-sm text-zinc-500">
          试试：选「平方」，把滑块从 0 慢慢拉到 9，看点一个一个冒出来；
          再点「把点连起来」。图像不是什么新东西——<b>它就是那张表，一次性全画出来的样子</b>。
        </p>
        <p>
          现在可以给机器起个名字了。数学家嫌「这台机器」四个字太长，
          就用一个字母代表整台机器，通常用 <TeX math="f" />（function 的头一个字母）。
          于是「把 <TeX math="x" /> 放进机器 <TeX math="f" />，出来的那个东西」被缩写成
          <TeX math="f(x)" />——就这么回事，一个缩写而已。
        </p>
        <p>
          所以「+3」那台机器写作 <TeX block math="f(x) = x + 3" />
          读作「f 作用在 x 上，得到 x+3」。想知道输入 2 出来什么，就把 x 换成 2：
          <TeX math="f(2) = 2 + 3 = 5" />。表格里那一行「输入 2，输出 5」，
          现在只要写 <TeX math="f(2) = 5" /> 五个字符。<b>记号是为了偷懒，不是为了吓人。</b>
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="有一台机器，不管你丢什么进去，它永远吐出 7。这还算函数吗？"
          hint="回到那条铁律：它要求的到底是什么？有没有哪一条被违反了？"
        >
          <b>算</b>。铁律只要求「同一个输入不能有两个输出」，可从来没要求输出必须变来变去。
          这台机器写作 <TeX math="f(x) = 7" />，叫<b>常数函数</b>。
          它的表格是「输入 1 输出 7，输入 2 输出 7，输入 100 输出 7……」，
          画到图上就是一条<b>水平的直线</b>。用竖线去检验，每次只撞到一个点，完全合格。
        </Reveal>
        <Reveal
          question="「平方」机器里，输入 3 和输入 −3 都吐出 9。一个输出对应了两个输入，这违反铁律了吗？"
          hint="铁律说的是哪个方向？是「一个输入不能有两个输出」，还是反过来？"
        >
          <b>不违反</b>。铁律只管一个方向：<b>一个输入不能有两个输出</b>。
          反过来「好几个输入共用一个输出」完全合法——就像好几个人可以同一天生日。
          在图上看得最清楚：<b>竖线</b>（同一个输入）只能穿过一个点，这是硬要求；
          而<b>横线</b>（同一个输出）穿过两个点，一点问题也没有。
          去上面的图像沙盒选「平方」，横着比划一下就看到了。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「函数必须有一个公式」">
          公式只是描述机器的一种方式，不是唯一方式。
          <b>每天的最高气温</b>就是日期的函数——给一个日期，气温就唯一确定了，
          可谁也写不出它的公式，气象局只能给你一张表。
          再比如快递单号查到的物流状态、身份证号对应的出生日期，都是货真价实的函数。
          <b>一张表、一段规则、一条曲线，都能定义函数</b>；
          判断标准永远只有一条：输入定了，输出是不是就唯一定了。
        </Misconception>
        <Misconception wrong="「f(x) 就是 f 乘以 x」">
          <TeX math="f(x)" /> 是一个<b>不能拆开</b>的整体记号，读作「f 作用在 x 上」，
          括号在这里表示「喂给机器」，不是乘法。
          反例最直接：设 <TeX math="f(x) = x + 3" />，那么 <TeX math="f(2) = 5" />。
          如果真是乘法，那 <TeX math="f(1+1)" /> 应该等于 <TeX math="f(1) + f(1) = 4 + 4 = 8" />，
          可实际上 <TeX math="f(1+1) = f(2) = 5" />。5 ≠ 8，所以它绝不是乘法。
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              一台机器的规则是「先乘以 2，再减去 1」。把 5 放进去，掉出来的是？
            </>
          }
          options={[
            { text: "9", correct: true, explain: "按顺序走：5 先乘 2 得 10，再减 1 得 9。写成记号就是 f(5) = 2×5 − 1 = 9。" },
            { text: "8", correct: false, explain: "这是把顺序做反了：先减 1 再乘 2，(5−1)×2 = 8。机器的加工顺序不能调换。" },
            { text: "10", correct: false, explain: "只乘了 2，忘了后面那道「减 1」的工序。" },
          ]}
        />
        <Quiz
          question={
            <>
              下面哪一条规则<b>不是</b>函数？
            </>
          }
          options={[
            { text: "给一个人，返回他的出生日期", correct: false, explain: "是函数。每个人的出生日期唯一确定，不会今天问是这天、明天问是那天。（好几个人同一天生日？没关系，铁律不管这个方向。）" },
            { text: "给一个正数，返回所有平方等于它的数", correct: true, explain: "不是函数。给 9，它同时给你 3 和 −3，一个输入两个输出。用竖线一检验，穿过两个点，出局。" },
            { text: "给一个数，返回它的平方", correct: false, explain: "是函数。给 3 就是 9，给 −3 也是 9，每次问都只有一个答案，完全合格。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          从今往后你学的几乎每一样东西，都是在研究某一类特定的机器：
          <b>一次函数</b>是「匀速加工」的机器（输入每加 1，输出就固定变化那么多，图像是直线）；
          <b>二次函数</b>是「越走越快」的机器，图像弯成抛物线；
          高中的<b>三角函数</b>是会转圈的机器，输出来回摆动；
          再往后的<b>导数</b>更绝——它是一台以机器为输入的机器，专门测量「输出变化得多快」。
          它们的名字千奇百怪，骨架却始终是你今天见到的这一台：丢一个数进去，吐一个数出来。
        </p>
      </Section>
    </>
  );
}
