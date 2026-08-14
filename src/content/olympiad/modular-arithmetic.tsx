import { useEffect, useMemo, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/* ------------------------------------------------------------------ */
/* 公用：时钟几何 + 小工具                                              */
/* ------------------------------------------------------------------ */

const CX = 120;
const CY = 120;
const RING = 84;

/** 第 k 格（0 在正上方，顺时针）在半径 r 上的坐标 */
function tickPos(k: number, n: number, r: number) {
  const th = ((-90 + (k * 360) / n) * Math.PI) / 180;
  return { x: CX + r * Math.cos(th), y: CY + r * Math.sin(th) };
}

const gcd = (p: number, q: number): number => (q === 0 ? p : gcd(q, p % q));

function isPrime(m: number): boolean {
  if (m < 2) return false;
  for (let i = 2; i * i <= m; i++) if (m % i === 0) return false;
  return true;
}

function powMod(base: number, exp: number, m: number): number {
  let r = 1 % m;
  for (let i = 0; i < exp; i++) r = (r * base) % m;
  return r;
}

const btnCls = (on: boolean) =>
  `text-xs px-3 py-1.5 rounded-lg border transition-colors ${
    on
      ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-400"
      : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 dark:hover:border-indigo-500"
  }`;

/* ------------------------------------------------------------------ */
/* 沙盒一：模 n 的时钟                                                  */
/* ------------------------------------------------------------------ */

type Mode = "a" | "sum" | "prod";

function ModClock() {
  const [n, setN] = useState(7);
  const [a, setA] = useState(23);
  const [b, setB] = useState(11);
  const [mode, setMode] = useState<Mode>("a");
  const [angle, setAngle] = useState(0); // 已经转过的连续角度（度）
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef<number | null>(null);

  const N = mode === "a" ? a : mode === "sum" ? a + b : a * b;
  const stepDeg = 360 / n;
  const total = N * stepDeg;

  // 任何参数一变，直接停在终点（滑动时实时看结果）
  useEffect(() => {
    setPlaying(false);
    setAngle(total);
  }, [total]);

  useEffect(() => {
    if (!playing) return;
    const DUR = 2400;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / DUR);
      setAngle(total * t);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setPlaying(false);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [playing, total]);

  const reset = () => {
    setPlaying(false);
    setN(7);
    setA(23);
    setB(11);
    setMode("a");
  };

  const walked = angle / stepDeg; // 已走的格数
  const laps = Math.floor(walked / n);
  const here = ((Math.round(walked) % n) + n) % n;
  const q = Math.floor(N / n);
  const r = N % n;

  const ra = a % n;
  const rb = b % n;
  const sumDirect = (a + b) % n;
  const sumFirst = (ra + rb) % n;
  const prodDirect = (a * b) % n;
  const prodFirst = (ra * rb) % n;

  const modeLabel =
    mode === "a" ? `${a}` : mode === "sum" ? `${a} + ${b} = ${N}` : `${a} × ${b} = ${N}`;

  const row = (
    title: string,
    left: string,
    leftVal: number,
    right: string,
    rightVal: number
  ) => (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs">
      <span className="w-14 shrink-0 text-zinc-500">{title}</span>
      <span className="font-mono text-zinc-600 dark:text-zinc-400">
        {left} = <span className="text-indigo-600 dark:text-indigo-400">{leftVal}</span>
      </span>
      <span className="text-emerald-600 dark:text-emerald-400">
        {leftVal === rightVal ? "✓ 相同" : "✗"}
      </span>
      <span className="font-mono text-zinc-600 dark:text-zinc-400">
        {right} = <span className="text-indigo-600 dark:text-indigo-400">{rightVal}</span>
      </span>
    </div>
  );

  return (
    <VizPanel
      title={`模 ${n} 的时钟：走 ${N} 格之后停在哪`}
      onReset={reset}
      controls={
        <>
          <Slider label="模数 n" value={n} min={3} max={12} onChange={setN} />
          <Slider label="数 A" value={a} min={0} max={30} onChange={setA} />
          <Slider label="数 B" value={b} min={0} max={30} onChange={setB} />
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setMode("a")} className={btnCls(mode === "a")}>
              只走 A
            </button>
            <button onClick={() => setMode("sum")} className={btnCls(mode === "sum")}>
              走 A + B
            </button>
            <button onClick={() => setMode("prod")} className={btnCls(mode === "prod")}>
              走 A × B
            </button>
            <button
              onClick={() => {
                setAngle(0);
                setPlaying(true);
              }}
              className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
            >
              ▶ 从 0 出发慢慢走
            </button>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-mono">
            {modeLabel} = {q} × {n} + {r}　→　绕了 {laps} 圈，停在 {here}
          </p>
          <div className="space-y-1 pt-1 border-t border-zinc-200 dark:border-zinc-800">
            <p className="text-xs text-zinc-500">
              先算再取余　vs　先取余再算（{a} ≡ {ra}，{b} ≡ {rb}，模 {n}）
            </p>
            {row("加法", `(${a}+${b}) mod ${n}`, sumDirect, `(${ra}+${rb}) mod ${n}`, sumFirst)}
            {row("乘法", `(${a}×${b}) mod ${n}`, prodDirect, `(${ra}×${rb}) mod ${n}`, prodFirst)}
          </div>
        </>
      }
    >
      <svg viewBox="0 0 240 240" className="w-full max-w-[300px] mx-auto block">
        <circle
          cx={CX}
          cy={CY}
          r={RING}
          fill="none"
          className="stroke-zinc-200 dark:stroke-zinc-800"
          strokeWidth="1.5"
        />
        {Array.from({ length: n }, (_, k) => {
          const p = tickPos(k, n, RING);
          const lp = tickPos(k, n, RING + 20);
          const on = k === here;
          return (
            <g key={k}>
              <circle
                cx={p.x}
                cy={p.y}
                r={on ? 6 : 3.2}
                fill={on ? "#facc15" : k === 0 ? "#34d399" : "#818cf8"}
                fillOpacity={on ? 1 : 0.75}
              />
              <text
                x={lp.x}
                y={lp.y + 3.5}
                textAnchor="middle"
                fontSize="11"
                className={
                  on
                    ? "fill-yellow-600 dark:fill-yellow-400 font-bold"
                    : "fill-zinc-400 dark:fill-zinc-500"
                }
              >
                {k}
              </text>
            </g>
          );
        })}
        <g transform={`rotate(${angle}, ${CX}, ${CY})`}>
          <line
            x1={CX}
            y1={CY}
            x2={CX}
            y2={CY - RING + 14}
            stroke="#facc15"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <polygon
            points={`${CX - 5},${CY - RING + 16} ${CX + 5},${CY - RING + 16} ${CX},${CY - RING + 4}`}
            fill="#facc15"
          />
        </g>
        <circle cx={CX} cy={CY} r="4.5" fill="#facc15" />
        <text
          x={CX}
          y={CY + 34}
          textAnchor="middle"
          fontSize="26"
          className="fill-zinc-700 dark:fill-zinc-200 font-bold"
        >
          {here}
        </text>
        <text
          x={CX}
          y={CY + 50}
          textAnchor="middle"
          fontSize="10"
          className="fill-zinc-400 dark:fill-zinc-500"
        >
          已走 {Math.floor(walked)} 格 / 绕了 {laps} 圈
        </text>
      </svg>
    </VizPanel>
  );
}

/* ------------------------------------------------------------------ */
/* 沙盒二：模幂的循环                                                   */
/* ------------------------------------------------------------------ */

interface Term {
  exp: number;
  val: number;
}

function PowerCycle() {
  const [n, setN] = useState(7);
  const [a, setA] = useState(3);
  const [shown, setShown] = useState(1);
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef<number | null>(null);

  const aa = Math.max(1, Math.min(a, n - 1));

  const { terms, startIdx } = useMemo(() => {
    const out: Term[] = [];
    let v = 1 % n;
    let start = -1;
    for (let e = 1; e <= 60; e++) {
      v = (v * aa) % n;
      const prev = out.findIndex((t) => t.val === v);
      out.push({ exp: e, val: v });
      if (prev >= 0) {
        start = prev;
        break;
      }
    }
    return { terms: out, startIdx: start };
  }, [aa, n]);

  const cycleLen = startIdx >= 0 ? terms.length - 1 - startIdx : terms.length;

  useEffect(() => {
    setShown(1);
    setPlaying(false);
  }, [aa, n]);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const tick = (now: number) => {
      if (now - last >= 520) {
        last = now;
        setShown((s) => Math.min(s + 1, terms.length));
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [playing, terms.length]);

  useEffect(() => {
    if (playing && shown >= terms.length) setPlaying(false);
  }, [playing, shown, terms.length]);

  const reset = () => {
    setPlaying(false);
    setN(7);
    setA(3);
    setShown(1);
  };

  const vis = terms.slice(0, shown);
  const prime = isPrime(n);
  const coprime = gcd(aa, n) === 1;
  const fermat = powMod(aa, n - 1, n);

  const note = prime
    ? `n = ${n} 是素数，1 ≤ a ≤ n−1 时必然互质。序列一定会回到 1，而且循环长度 ${cycleLen} 整除 n−1 = ${n - 1}（${(n - 1) % cycleLen === 0 ? "✓ 整除" : "?"}）。`
    : coprime
      ? `n = ${n} 不是素数，但 gcd(${aa}, ${n}) = 1，序列仍然会回到 1，是纯粹的循环，没有尾巴。`
      : `gcd(${aa}, ${n}) = ${gcd(aa, n)} > 1：余数只能落在这个公因数的倍数上，所以永远回不到 1。序列可能先走一段「尾巴」，再钻进循环。`;

  return (
    <VizPanel
      title={`${aa} 的各次幂在模 ${n} 下的轨迹`}
      onReset={reset}
      controls={
        <>
          <Slider label="模数 n" value={n} min={3} max={13} onChange={setN} />
          <Slider label="底数 a" value={aa} min={1} max={n - 1} onChange={setA} />
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShown((s) => Math.min(s + 1, terms.length))}
              disabled={shown >= terms.length}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                shown >= terms.length
                  ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
                  : "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25"
              }`}
            >
              下一个幂 →
            </button>
            <button
              onClick={() => {
                setShown(1);
                setPlaying(true);
              }}
              className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
            >
              ▶ 播放
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {vis.map((t, i) => {
              const closing = startIdx >= 0 && i === terms.length - 1;
              const inCycle = startIdx >= 0 && i >= startIdx && !closing;
              const cls = closing
                ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                : inCycle
                  ? "border-indigo-400 bg-indigo-500/10 text-indigo-700 dark:text-indigo-400"
                  : "border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400";
              return (
                <span
                  key={t.exp}
                  className={`px-2 py-1 rounded-lg border font-mono text-xs ${cls}`}
                >
                  {aa}^{t.exp} ≡ {t.val}
                </span>
              );
            })}
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {shown >= terms.length ? (
              <>
                第 {terms.length} 项回到了第 {startIdx + 1} 项的值{" "}
                <span className="font-mono">{terms[terms.length - 1]!.val}</span>，
                从此原样重复。循环长度 = <b>{cycleLen}</b>。{note}
              </>
            ) : (
              <>一步步点下去，看它什么时候开始重复。余数只有 {n} 种，抽屉原理保证它跑不掉。</>
            )}
          </p>
          {prime && (
            <p className="text-xs text-emerald-700 dark:text-emerald-400 font-mono">
              费马小定理：{aa}^{n - 1} ≡ {fermat} (mod {n})
            </p>
          )}
        </>
      }
    >
      <svg viewBox="0 0 240 240" className="w-full max-w-[300px] mx-auto block">
        <circle
          cx={CX}
          cy={CY}
          r={RING}
          fill="none"
          className="stroke-zinc-200 dark:stroke-zinc-800"
          strokeWidth="1.5"
        />
        {/* 轨迹线段 */}
        {vis.map((t, i) => {
          if (i === 0) return null;
          const p0 = tickPos(vis[i - 1]!.val, n, RING);
          const p1 = tickPos(t.val, n, RING);
          const last = i === vis.length - 1;
          const closing = startIdx >= 0 && i === terms.length - 1;
          return (
            <line
              key={t.exp}
              x1={p0.x}
              y1={p0.y}
              x2={p1.x}
              y2={p1.y}
              stroke={closing ? "#34d399" : last ? "#facc15" : "#818cf8"}
              strokeWidth={closing || last ? 2.2 : 1.4}
              strokeOpacity={closing || last ? 1 : 0.55}
              strokeDasharray={closing ? "4 3" : undefined}
            />
          );
        })}
        {/* 刻度 */}
        {Array.from({ length: n }, (_, k) => {
          const p = tickPos(k, n, RING);
          const lp = tickPos(k, n, RING + 20);
          const hit = vis.some((t) => t.val === k);
          const cur = vis.length > 0 && vis[vis.length - 1]!.val === k;
          const one = k === 1 % n;
          return (
            <g key={k}>
              <circle
                cx={p.x}
                cy={p.y}
                r={cur ? 6.5 : hit ? 4.5 : 2.6}
                fill={cur ? "#facc15" : hit ? "#818cf8" : "#a1a1aa"}
                fillOpacity={hit || cur ? 1 : 0.5}
              />
              {one && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="9"
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="1.4"
                />
              )}
              <text
                x={lp.x}
                y={lp.y + 3.5}
                textAnchor="middle"
                fontSize="11"
                className={
                  cur
                    ? "fill-yellow-600 dark:fill-yellow-400 font-bold"
                    : "fill-zinc-400 dark:fill-zinc-500"
                }
              >
                {k}
              </text>
            </g>
          );
        })}
        {vis.length > 0 && (
          <text
            x={CX}
            y={CY + 5}
            textAnchor="middle"
            fontSize="20"
            className="fill-zinc-700 dark:fill-zinc-200 font-bold"
          >
            {aa}^{vis[vis.length - 1]!.exp} ≡ {vis[vis.length - 1]!.val}
          </text>
        )}
        <text
          x={CX}
          y={CY + 26}
          textAnchor="middle"
          fontSize="10"
          className="fill-zinc-400 dark:fill-zinc-500"
        >
          绿圈标的是 1 的位置
        </text>
      </svg>
    </VizPanel>
  );
}

/* ------------------------------------------------------------------ */
/* 沙盒三：整除判别法的原理                                             */
/* ------------------------------------------------------------------ */

function DivisibilityRule() {
  const [d3, setD3] = useState(1);
  const [d2, setD2] = useState(2);
  const [d1, setD1] = useState(3);
  const [d0, setD0] = useState(4);
  const [m, setM] = useState(3);

  const digits = [d3, d2, d1, d0];
  const N = 1000 * d3 + 100 * d2 + 10 * d1 + d0;
  const wt = (k: number) => (m === 11 ? (k % 2 === 0 ? 1 : -1) : 1);
  const rows = digits.map((d, i) => {
    const k = 3 - i; // 位权指数
    return { k, d, w: wt(k), c: d * wt(k) };
  });
  const sum = rows.reduce((s, r) => s + r.c, 0);
  const resSum = ((sum % m) + m) % m;
  const resN = N % m;

  const reset = () => {
    setD3(1);
    setD2(2);
    setD1(3);
    setD0(4);
    setM(3);
  };

  return (
    <VizPanel
      title={`为什么看各位数字就能判断能不能被 ${m} 整除`}
      onReset={reset}
      controls={
        <>
          <Slider label="千位" value={d3} min={0} max={9} onChange={setD3} />
          <Slider label="百位" value={d2} min={0} max={9} onChange={setD2} />
          <Slider label="十位" value={d1} min={0} max={9} onChange={setD1} />
          <Slider label="个位" value={d0} min={0} max={9} onChange={setD0} />
          <div className="flex flex-wrap gap-2">
            {[3, 9, 11].map((v) => (
              <button key={v} onClick={() => setM(v)} className={btnCls(m === v)}>
                模 {v}
              </button>
            ))}
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {m === 11
              ? "10 ≡ −1 (mod 11)，所以位权在 +1 和 −1 之间跳 —— 判别法自然就变成了「奇偶位交错相减」。"
              : `10 ≡ 1 (mod ${m})，所以 10、100、1000 全都 ≡ 1：每一位的权重都塌成了 1，剩下的就只是把数字加起来。`}
          </p>
        </>
      }
    >
      <div className="p-4 space-y-2">
        <p className="text-center font-mono text-2xl text-zinc-700 dark:text-zinc-200">
          {N}
        </p>
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          {rows.map((r) => (
            <div
              key={r.k}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 py-2"
            >
              <div className="font-mono text-lg text-indigo-600 dark:text-indigo-400">
                {r.d}
              </div>
              <div className="text-zinc-400">
                位权 10<sup>{r.k}</sup>
              </div>
              <div className="font-mono text-zinc-500">
                ≡ {r.w === -1 ? "−1" : "1"}
              </div>
              <div className="font-mono text-zinc-600 dark:text-zinc-400">
                贡献 {r.c < 0 ? `−${-r.c}` : r.c}
              </div>
            </div>
          ))}
        </div>
        <p className="text-center text-sm font-mono text-zinc-600 dark:text-zinc-400">
          {rows.map((r, i) => (
            <span key={r.k}>
              {i === 0
                ? r.w === -1
                  ? "−"
                  : ""
                : r.w === -1
                  ? " − "
                  : " + "}
              {r.d}
            </span>
          ))}
          {" = "}
          <span className="text-indigo-600 dark:text-indigo-400">{sum}</span>
        </p>
        <p className="text-center text-sm">
          <span className="font-mono text-zinc-600 dark:text-zinc-400">
            {sum} mod {m} = {resSum}
          </span>
          <span className="mx-2 text-emerald-600 dark:text-emerald-400">
            {resSum === resN ? "✓ 相同" : "✗"}
          </span>
          <span className="font-mono text-zinc-600 dark:text-zinc-400">
            {N} mod {m} = {resN}
          </span>
        </p>
        <p className="text-center text-sm font-medium">
          {resN === 0 ? (
            <span className="text-emerald-700 dark:text-emerald-400">
              ✓ {N} 能被 {m} 整除
            </span>
          ) : (
            <span className="text-zinc-500">
              {N} 除以 {m} 余 {resN}
            </span>
          )}
        </p>
      </div>
    </VizPanel>
  );
}

/* ------------------------------------------------------------------ */

export default function ModularArithmetic() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          现在 10 点，再过 5 小时是几点？没人会回答 15 点 —— 是 3 点。
          你已经在做同余运算了：钟面只有 12 个数字，超过就绕回来，
          我们真正关心的从来不是「走了多少」，而是「<b>最后停在哪</b>」。
        </p>
        <p>
          数论里到处是这种问题。<TeX math="2^{100}" /> 是个 31 位的怪物，
          可要是只问它除以 7 余几，答案能在三行之内算完。
          秘诀就是：<b>把无穷多个整数按「除以 n 的余数」压缩成 n 类</b>，
          在这个只有 n 个元素的小世界里，加法乘法照样能做，而难题会突然缩小到能一眼看穿。
          这一页要建立的感觉是：取余数<b>不是</b>小学做完除法后剩下的边角料，
          而是一个自成一体、能加能乘的新数系。
        </p>
      </Section>

      <Section title="核心沙盒：模 n 的时钟">
        <p>
          下面是一个可以换刻度的钟：一圈只有 n 格，标着 0 到 <TeX math="n-1" />。
          指针从 0 出发，顺时针走 N 格。<b>绕了几圈不重要，停在哪一格才重要</b> ——
          那一格就是 <TeX math="N \bmod n" />。
        </p>
        <p>
          注意看下面那行式子：<TeX math="N = q \cdot n + r" />。
          绕的圈数 q 就是除法的商，停的位置 r 就是余数。
          原来「带余除法」画出来就是这么一件事。
        </p>
        <ModClock />
        <p className="text-sm text-zinc-500">
          试试：先按「走 A + B」，再按「▶ 从 0 出发慢慢走」，看指针怎么把 A 和 B 接力走完。
          然后盯住最下面两行 —— <b>「先加起来再取余」和「先各自取余再加」永远给出同一个格子</b>，
          乘法也一样。换任意 n、任意 A 和 B，都撼不动它。这条性质就是同余能当成一种「算术」用的全部理由。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          写 <TeX math="a \equiv b \pmod{n}" />（读作「a 与 b 模 n 同余」），意思是
          <b>a 和 b 停在同一格</b>，等价地说 <TeX math="n \mid a - b" />。
          于是全体整数被分成了 n 堆，同一堆里的数在模 n 的世界里<b>完全没有区别</b>，
          可以随便拿一个代表另一个。
        </p>
        <p>
          为什么可以随便替换？把 <TeX math="a = q_1 n + r_1" />、
          <TeX math="b = q_2 n + r_2" /> 代进去就明白了：
        </p>
        <TeX
          block
          math="a + b = (q_1+q_2)n + (r_1+r_2), \qquad ab = \big(q_1q_2 n + q_1 r_2 + q_2 r_1\big)n + r_1 r_2"
        />
        <p>
          所有带 n 的项在取余时全部蒸发，剩下的只有 <TeX math="r_1 + r_2" /> 和{" "}
          <TeX math="r_1 r_2" />。所以同余式可以像等式一样<b>相加、相减、相乘、乘方</b>：
        </p>
        <TeX
          block
          math="a \equiv b,\; c \equiv d \pmod n \;\Longrightarrow\; a \pm c \equiv b \pm d,\quad ac \equiv bd,\quad a^k \equiv b^k \pmod n"
        />
        <p>
          有了这条，很多「看上去要算大数」的问题就地解决。比如整除判别法：
          为什么 3 整除一个数当且仅当它整除各位数字之和？因为 <TeX math="10 \equiv 1 \pmod 3" />，
          所以 <TeX math="10^k \equiv 1^k = 1" /> —— 每一位的权重全都塌成 1，
          一个四位数 <TeX math="\overline{d_3d_2d_1d_0}" /> 直接就 <TeX math="\equiv d_3+d_2+d_1+d_0" />。
          下面这个小演示可以换模数看：模 9 也是同样道理，而模 11 因为{" "}
          <TeX math="10 \equiv -1" />，权重在 +1 和 −1 之间交替。
        </p>
        <DivisibilityRule />
        <p className="text-sm text-zinc-500">
          试试：切到「模 11」，看位权怎么变成 +1、−1 交替 —— 你从没背过的「奇位和减偶位和」判别法，
          原因就这一个。
        </p>
      </Section>

      <Section title="动手操作：模幂的循环">
        <p>
          真正让同余变成武器的是<b>幂</b>。固定 a 和 n，把{" "}
          <TeX math="a^1, a^2, a^3, \dots" /> 挨个取余，画到时钟上连成一条轨迹。
          你会看到一件必然发生的事：<b>它一定会开始重复</b>。
        </p>
        <p>
          理由简单到近乎耍赖：余数只有 n 种，而幂有无穷多个。
          抽屉原理说，前 <TeX math="n+1" /> 项里必然有两项落进同一格，
          <TeX math="a^i \equiv a^j" />。一旦撞上，后面就原样重演 —— 循环锁死了。
        </p>
        <PowerCycle />
        <p className="text-sm text-zinc-500">
          试试：保持 n = 7，把 a 从 1 拨到 6，记下每个 a 的循环长度：1、3、6、3、6、2。
          <b>全都整除 6 = n − 1</b>。这不是巧合，这是费马小定理：
          n 是素数、a 不被 n 整除时，<TeX math="a^{n-1} \equiv 1 \pmod n" />，
          而循环长度必整除 <TeX math="n-1" />。再把 n 拨到 8 这类合数试试，规律立刻乱掉。
        </p>
        <p className="text-sm text-zinc-500">
          再试试：n = 8、a = 2。序列是 2、4、0、0、0…… 它永远回不到 1，
          因为 2 和 8 有公因数。<b>能不能回到 1</b>，就是「有没有逆元」这件事的第一次露面。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="为什么模幂的序列 a^1, a^2, a^3, … 一定会进入循环？而且当 a 与 n 互质时，为什么它一定会回到 1，而不是绕开 1 循环？"
          hint="第一问用抽屉原理。第二问：撞上 a^i ≡ a^j 之后，能不能把两边的 a^i 约掉？约掉需要什么条件？"
        >
          <p>
            <b>必然循环</b>：模 n 下的余数只有 n 个（0 到 n−1），而 <TeX math="a^1" /> 到{" "}
            <TeX math="a^{n+1}" /> 有 n+1 项。抽屉原理：必有 <TeX math="i < j" /> 使{" "}
            <TeX math="a^i \equiv a^j \pmod n" />。而下一项由上一项乘 a 唯一决定，
            所以从 <TeX math="a^i" /> 之后的一切，会在 <TeX math="a^j" /> 之后原样重演。
          </p>
          <p>
            <b>必回到 1</b>：设 <TeX math="\gcd(a,n)=1" />。由{" "}
            <TeX math="a^i \equiv a^j" /> 得 <TeX math="n \mid a^i(a^{j-i}-1)" />。
            因为 a 与 n 互质，<TeX math="a^i" /> 也与 n 互质，n 的因子一个都进不了{" "}
            <TeX math="a^i" />，只能全落在 <TeX math="a^{j-i}-1" /> 上，即{" "}
            <TeX math="a^{j-i} \equiv 1 \pmod n" />。所以序列是<b>纯周期</b>的，没有尾巴，
            周期就是使 <TeX math="a^d \equiv 1" /> 成立的最小 d（叫 a 的「阶」）。
          </p>
          <p>
            反过来，若 <TeX math="\gcd(a,n)=d>1" />，则 <TeX math="a^k" /> 的余数永远是 d 的倍数，
            而 1 不是，所以永远回不到 1 —— 沙盒里 n = 8、a = 2 演的就是这一幕。
          </p>
        </Reveal>
        <Reveal
          question="任何一个整数的平方，除以 4 余几？除以 3 呢？这个「平方数不能是什么」的表，为什么在竞赛里比「平方数是什么」还有用？"
          hint="不要枚举无穷多个整数，只要按 n mod 4（或 mod 3）分成几类，每类算一次就够了。"
        >
          <p>
            <b>模 4</b>：偶数 <TeX math="n=2k" /> 时 <TeX math="n^2=4k^2 \equiv 0" />；
            奇数 <TeX math="n=2k+1" /> 时 <TeX math="n^2=4k^2+4k+1 \equiv 1" />。
            所以平方数模 4 只能是 <b>0 或 1</b>，2 和 3 永远不可能。
          </p>
          <p>
            <b>模 3</b>：<TeX math="n \equiv 0 \Rightarrow n^2 \equiv 0" />；
            <TeX math="n \equiv \pm 1 \Rightarrow n^2 \equiv 1" />。
            所以平方数模 3 只能是 <b>0 或 1</b>，永远不是 2。
          </p>
          <p>
            为什么这比正面刻画更有用？因为要<b>证明一个方程无解</b>，你需要的正是一句
            「左边能取的值集合，和右边能取的值集合，压根不相交」。
            平方数在模 3、模 4 下各自只占三分之一、四分之一的格子 ——
            这种「稀疏」就是漏洞。整数世界太大没法穷举，压缩到 3 格或 4 格的小世界，就能一眼扫完。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「同余式两边可以随便约分」">
          <p>
            加、减、乘都能照搬到同余式上，唯独<b>除法不行</b>。看这个反例，模 6：
          </p>
          <TeX block math="2 \cdot 3 = 6 \equiv 0 \equiv 2 \cdot 0 \pmod 6, \quad\text{但}\quad 3 \not\equiv 0 \pmod 6" />
          <p>
            两边都有因子 2，一约掉就得到假结论。原因是 2 和 6 不互质 —— 在模 6 的世界里，
            2 乘上某个非零的东西居然能得到 0，这种「零因子」会把约分毁掉。
          </p>
          <p>
            正确的规则是：<TeX math="ca \equiv cb \pmod n" /> 只能推出{" "}
            <TeX math="a \equiv b \pmod{n / \gcd(c,n)}" />。上面的例子里{" "}
            <TeX math="\gcd(2,6)=2" />，所以只能得到 <TeX math="3 \equiv 0 \pmod 3" /> —— 这倒是对的。
            特别地，当 <TeX math="\gcd(c,n)=1" /> 时，模数不变，可以放心约。
          </p>
        </Misconception>
        <Misconception wrong="「模运算就是小学学的『求余数』这个操作」">
          <p>
            求余数是一个<b>动作</b>；模运算是一个<b>数系</b>。
            在 <TeX math="\mathbb{Z}/n\mathbb{Z}" /> 里有加法、减法、乘法，
            满足交换律结合律分配律，还有一个你可能没想到的东西：<b>逆元</b>。
          </p>
          <p>
            模 7 之下，3 的逆元是 5，因为 <TeX math="3 \times 5 = 15 \equiv 1 \pmod 7" />。
            所以在这个世界里「除以 3」就是「乘以 5」。要解{" "}
            <TeX math="3x \equiv 2 \pmod 7" />？两边乘 5：
            <TeX math="x \equiv 10 \equiv 3 \pmod 7" />。验一下：
            <TeX math="3 \times 3 = 9 \equiv 2" />，对。
          </p>
          <p>
            当 n 是<b>素数</b>时，1 到 n−1 每一个都有逆元，于是模 n 成了一个完整的
            <b>域</b> —— 加减乘除四则运算全部齐备，和有理数一样好用，只是它只有有限个元素。
            这件事是后面纠错码和密码学能成立的地基。
          </p>
        </Misconception>
      </Section>

      <Section title="竞赛题精讲">
        <p className="text-sm text-zinc-500">
          先自己动笔想一想，再点开切入点；实在卡住了再看完整解答。
        </p>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <p className="font-medium mb-1">题 1</p>
          <p>
            求 <TeX math="2^{100}" /> 除以 7 的余数。
          </p>
        </div>
        <Reveal
          question="切入点：这题要不要真的算出 2^100？该盯住什么？"
          hint="别碰那个 31 位的大数。先算 2^1、2^2、2^3 模 7，看看有没有惊喜。"
        >
          <p>
            当然不算。同余的乘方规则说 <TeX math="a \equiv b \Rightarrow a^k \equiv b^k" />，
            所以我们可以一路在模 7 的小世界里做乘法，永远不让数字长大。
          </p>
          <p>
            算前几项：<TeX math="2^1 \equiv 2" />，<TeX math="2^2 \equiv 4" />，
            <TeX math="2^3 = 8 \equiv 1 \pmod 7" />。
            <b>撞上 1 了</b> —— 这是最好的运气：一旦某个幂等于 1，
            后面每乘 3 次就回到原点，指数的周期是 3。剩下的事只是问 100 除以 3 余几。
          </p>
        </Reveal>
        <Reveal
          question="完整解答：写出严格的推理过程。"
          hint="把 100 写成 3 的倍数加余数，然后用 (2^3)^33 这一步。"
        >
          <p>
            <b>解.</b> 先找周期：
          </p>
          <TeX block math="2^1 \equiv 2,\quad 2^2 \equiv 4,\quad 2^3 = 8 = 7+1 \equiv 1 \pmod 7." />
          <p>
            把指数按 3 分解：<TeX math="100 = 3 \times 33 + 1" />。于是
          </p>
          <TeX block math="2^{100} = 2^{3 \times 33 + 1} = \left(2^{3}\right)^{33} \cdot 2^{1} \equiv 1^{33} \cdot 2 = 2 \pmod 7." />
          <p>
            所以 <TeX math="2^{100}" /> 除以 7 的<b>余数是 2</b>。
          </p>
          <p>
            <b>换条路验算（费马小定理）</b>：7 是素数且 <TeX math="7 \nmid 2" />，故{" "}
            <TeX math="2^{6} \equiv 1 \pmod 7" />。由{" "}
            <TeX math="100 = 6 \times 16 + 4" /> 得{" "}
            <TeX math="2^{100} \equiv 2^{4} = 16 = 14 + 2 \equiv 2 \pmod 7" />，一致。
          </p>
          <p>
            注意两条路的关系：费马小定理给的周期 6 是<b>一个能用的周期</b>，
            真实的最小周期（2 的阶）是 3，而 3 整除 6 —— 这正是沙盒里那条规律。
            用哪个都不会错，用最小的那个更省事。
          </p>
        </Reveal>
        <p>
          <b>同一招的另一个用法</b>：证明 <TeX math="n^3 + 2n" /> 对任意整数 n 都能被 3 整除。
          不必碰 n 本身，只按 <TeX math="n \bmod 3" /> 分三种情况，每种算一次就穷尽了所有整数：
          <TeX math="n \equiv 0" /> 时 <TeX math="n^3+2n \equiv 0+0 = 0" />；
          <TeX math="n \equiv 1" /> 时 <TeX math="\equiv 1 + 2 = 3 \equiv 0" />；
          <TeX math="n \equiv 2" /> 时 <TeX math="\equiv 8 + 4 = 12 \equiv 0" />。
          三种情况全是 0，证毕。<b>无穷多个整数，三行话就查完了</b> —— 这就是压缩的威力。
        </p>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <p className="font-medium mb-1">题 2</p>
          <p>
            证明：方程 <TeX math="x^2 + y^2 = 3z^2" /> 在整数范围内只有平凡解{" "}
            <TeX math="x = y = z = 0" />。
          </p>
        </div>
        <Reveal
          question="切入点：这题的关键决策是「该模几」。你怎么知道要模 3 而不是模 7 或模 100？"
          hint="看方程里出现了什么：平方，和一个系数 3。再回想「想一想」里那张平方数的余数表。"
        >
          <p>
            选模数不是碰运气，有明确的线索：
          </p>
          <p>
            <b>线索一：看方程里的系数。</b>右边明晃晃写着 3z²，也就是说
            <b>右边一定是 3 的倍数</b>，模 3 之后右边直接变成 0。
            一个能让某一边坍缩成 0 的模数，是天生的候选。
          </p>
          <p>
            <b>线索二：看有没有平方。</b>平方数是「挑食」的：模 3 只能取 0 或 1（三格里只占两格），
            模 4 也只能取 0 或 1，模 8 只能取 0、1、4。
            <b>见到平方，先试 mod 3、mod 4、mod 8</b> —— 这是最值钱的经验之一。
          </p>
          <p>
            两条线索都指向 3。合起来看：左边 <TeX math="x^2+y^2" /> 模 3 的可能值只有{" "}
            <TeX math="0+0=0" />、<TeX math="0+1=1" />、<TeX math="1+1=2" />，
            而右边被钉死在 0。要相等，就<b>只剩 0+0 这一种可能</b> ——
            等于说 3 同时整除 x 和 y。这个约束强得离谱，接下来就该想「那再往下会怎样」。
          </p>
        </Reveal>
        <Reveal
          question="完整解答：把证明严格写出来。（提示：光证出 3 | x 和 3 | y 还不够，要用无穷递降。）"
          hint="反证：假设存在非平凡解，在所有非平凡解里挑一个使 x² + y² + z² 最小的，然后造出一个更小的。"
        >
          <p>
            <b>准备：平方数模 3 的取值。</b>任何整数 <TeX math="t" /> 满足{" "}
            <TeX math="t \equiv 0, 1" /> 或 <TeX math="2 \equiv -1 \pmod 3" />，于是{" "}
            <TeX math="t^2 \equiv 0" /> 或 <TeX math="1 \pmod 3" />。
            特别地，<TeX math="3 \mid t^2 \iff 3 \mid t" />（也可以直接用 3 是素数）。
          </p>
          <p>
            <b>证明（反证 + 无穷递降）.</b> 假设存在不全为零的整数解。
            对每组这样的解，<TeX math="x^2+y^2+z^2" /> 是一个正整数；
            由良序原理，可以取一组解 <TeX math="(x,y,z)" /> 使 <TeX math="S = x^2+y^2+z^2" />{" "}
            取到<b>最小的正值</b>。
          </p>
          <p>
            第一步，模 3。右边 <TeX math="3z^2 \equiv 0 \pmod 3" />，故{" "}
            <TeX math="x^2 + y^2 \equiv 0 \pmod 3" />。由于{" "}
            <TeX math="x^2, y^2 \in \{0,1\}" />（模 3），三种组合 0+0、0+1、1+1 分别给出 0、1、2，
            只有 <TeX math="x^2 \equiv y^2 \equiv 0" /> 能满足。于是{" "}
            <TeX math="3 \mid x" /> 且 <TeX math="3 \mid y" />。
          </p>
          <p>
            第二步，代回去。写 <TeX math="x = 3a" />、<TeX math="y = 3b" />：
          </p>
          <TeX block math="9a^2 + 9b^2 = 3z^2 \;\Longrightarrow\; 3(a^2+b^2) = z^2." />
          <p>
            所以 <TeX math="3 \mid z^2" />，从而 <TeX math="3 \mid z" />。写{" "}
            <TeX math="z = 3c" />：
          </p>
          <TeX block math="3(a^2+b^2) = 9c^2 \;\Longrightarrow\; a^2 + b^2 = 3c^2." />
          <p>
            第三步，收网。<TeX math="(a,b,c) = (x/3,\, y/3,\, z/3)" /> 也是原方程的整数解，
            而且它<b>不全为零</b>（否则 <TeX math="(x,y,z)" /> 也全为零）。但是
          </p>
          <TeX block math="a^2+b^2+c^2 = \frac{x^2+y^2+z^2}{9} = \frac{S}{9} < S," />
          <p>
            它仍是正整数，却比我们选定的最小值还小 —— 矛盾。
          </p>
          <p>
            所以非平凡解根本不存在，方程只有 <TeX math="x=y=z=0" />。<b>证毕。</b>
          </p>
          <p>
            <b>回头看这个套路</b>：模 3 只干了一件事 ——
            把「x、y 是任意整数」压成「x、y 都被 3 整除」。
            正是这个可以<b>反复使用</b>的结论造出了递降：每用一次，解就缩小 3 倍；
            而正整数不能无限缩小。这个「模分析 + 无穷递降」的组合，
            是费马大定理 n=4 情形、以及 <TeX math="\sqrt{2}" /> 无理性证明背后同一台机器。
          </p>
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              <TeX math="3^{100}" /> 除以 5 的余数是多少？
            </>
          }
          options={[
            {
              text: "1",
              correct: true,
              explain:
                "对。先找周期：3¹≡3，3²=9≡4，3³=27≡2，3⁴=81≡1 (mod 5)，周期是 4。而 100 = 4×25 整除得尽，所以 3¹⁰⁰ = (3⁴)²⁵ ≡ 1²⁵ = 1。也可以用费马小定理：5 是素数，3⁴ ≡ 1，同样结论。",
            },
            {
              text: "3",
              correct: false,
              explain:
                "这是余数落在 3¹ 位置的答案，对应 100 除以 4 余 1 的情形。但 100 = 4×25 余 0，恰好停在周期的终点 1 上，不是 3。",
            },
            {
              text: "4",
              correct: false,
              explain:
                "4 是 3² 的位置。要得到它，指数模 4 应当余 2；而 100 模 4 余 0。",
            },
            {
              text: "0",
              correct: false,
              explain:
                "不可能是 0：3 与 5 互质，3 的任何次幂都不含因子 5，永远不会被 5 整除。这个「一眼排除」的判断本身就很有用。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              已知 <TeX math="2x \equiv 2y \pmod{10}" />，下面哪个结论<b>一定</b>成立？
            </>
          }
          options={[
            {
              text: "x ≡ y (mod 10)",
              correct: false,
              explain:
                "这就是「随便约掉 2」的错误。反例：x = 0、y = 5 时，2×0 = 0 与 2×5 = 10 ≡ 0，模 10 确实同余，但 0 与 5 模 10 并不同余。",
            },
            {
              text: "x ≡ y (mod 5)",
              correct: true,
              explain:
                "对。2x ≡ 2y (mod 10) 意思是 10 | 2(x−y)，即 2(x−y) = 10k，两边除以 2 得 x−y = 5k，也就是 5 | x−y。这正是约分规则 n / gcd(c,n) = 10 / gcd(2,10) = 10/2 = 5：约掉因子 2 的代价是模数也要除以 2。",
            },
            {
              text: "x = y",
              correct: false,
              explain:
                "同余从来不意味着相等 —— 它只说两个数落在同一格。x = 0、y = 5 就是现成的反例。",
            },
            {
              text: "x 与 y 奇偶性相同",
              correct: false,
              explain:
                "x = 0（偶）、y = 5（奇）满足前提却奇偶不同。事实上前提给的是 5 | x−y，对奇偶完全不设限。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          你现在手里有一个有限的、能加能乘、素数模下还能除的数系，
          外加一条硬邦邦的事实：<TeX math="a^{n-1} \equiv 1 \pmod n" />，幂运算必然循环。
          这两样东西直接托起了两个现代专题。
        </p>
        <p>
          <b>公钥密码</b>：RSA 的加密就是模幂 <TeX math="m \mapsto m^e \bmod N" />，
          解密是再来一次 <TeX math="c^d \bmod N" />。之所以两次能抵消，
          靠的正是费马小定理的推广（欧拉定理）——
          你在沙盒里看到的「转一圈回到 1」，就是解密钥匙的原理。
          而它安全，是因为反过来的问题（已知 <TeX math="a^x \bmod n" /> 求 x，即离散对数）
          在时钟上没有任何捷径可走：位置看不出走了多少步。
        </p>
        <p>
          <b>纠错码</b>：如果模数取素数（最简单的是模 2），
          我们就得到了一个四则运算齐备的<b>有限域</b>。
          汉明码、里德-所罗门码全部是在这种有限域上做线性代数 ——
          校验位就是一堆模 p 的加权和，收到数据后一算余数，
          非零就说明出了错，而余数的具体值还能指出错在哪一位。
          从二维码被划掉一角还能扫出来，到深空探测器隔着几十亿公里传回照片，靠的都是这一页的算术。
        </p>
      </Section>
    </>
  );
}
