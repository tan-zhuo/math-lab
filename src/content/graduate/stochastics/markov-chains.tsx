import { useEffect, useRef, useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/* ── 共用小工具 ─────────────────────────────────────── */

type Dist = [number, number, number];
type Row = [number, number, number];

const S_NAMES = ["晴", "阴", "雨"];
const S_COLORS = ["#facc15", "#818cf8", "#38bdf8"];
const W0: Row[] = [
  [0.6, 0.3, 0.1],
  [0.25, 0.5, 0.25],
  [0.15, 0.35, 0.5],
];
const T_MAX = 40; // 最多演化到 t = 40

const normRow = (r: Row): Row => {
  const s = r[0] + r[1] + r[2];
  if (s < 1e-9) return [1 / 3, 1 / 3, 1 / 3];
  return [r[0] / s, r[1] / s, r[2] / s];
};

/** 行向量演化：π_{t+1} = π_t P */
const stepDist = (pi: Dist, P: Row[]): Dist => [
  pi[0] * P[0][0] + pi[1] * P[1][0] + pi[2] * P[2][0],
  pi[0] * P[0][1] + pi[1] * P[1][1] + pi[2] * P[2][1],
  pi[0] * P[0][2] + pi[1] * P[1][2] + pi[2] * P[2][2],
];

const l1 = (a: Dist, b: Dist) =>
  Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);

/** 备用方案：Cesàro 时间平均（对周期链也收敛） */
function cesaro(P: Row[]): Dist {
  let pi: Dist = [1 / 3, 1 / 3, 1 / 3];
  const acc = [0, 0, 0];
  for (let t = 0; t < 600; t++) {
    pi = stepDist(pi, P);
    acc[0] += pi[0];
    acc[1] += pi[1];
    acc[2] += pi[2];
  }
  const s = acc[0] + acc[1] + acc[2];
  return [acc[0] / s, acc[1] / s, acc[2] / s];
}

/** 平稳分布：解 πP = π 且 Σπ = 1（Gauss–Jordan，退化时回退到时间平均） */
function stationary(P: Row[]): Dist {
  const M: number[][] = [
    [P[0][0] - 1, P[1][0], P[2][0], 0],
    [P[0][1], P[1][1] - 1, P[2][1], 0],
    [1, 1, 1, 1],
  ];
  for (let c = 0; c < 3; c++) {
    let piv = c;
    for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    const tmp = M[c];
    M[c] = M[piv];
    M[piv] = tmp;
    if (Math.abs(M[c][c]) < 1e-10) return cesaro(P);
    for (let r = 0; r < 3; r++) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      for (let c2 = c; c2 < 4; c2++) M[r][c2] -= f * M[c][c2];
    }
  }
  const raw = [M[0][3] / M[0][0], M[1][3] / M[1][1], M[2][3] / M[2][2]];
  if (raw.some((v) => !Number.isFinite(v) || v < -1e-6)) return cesaro(P);
  const c0 = Math.max(0, raw[0]);
  const c1 = Math.max(0, raw[1]);
  const c2 = Math.max(0, raw[2]);
  const s = c0 + c1 + c2 || 1;
  return [c0 / s, c1 / s, c2 / s];
}

const playBtn =
  "text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors";
const presetBtn =
  "text-xs px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors";

/* ── 沙盒一：三状态天气链 ───────────────────────────── */

const NODE: [number, number][] = [
  [0, -74],
  [-88, 60],
  [88, 60],
];
const NR = 24;
const CENTROID: [number, number] = [0, 15.3];

/** i → j 的有向弧 + 箭头 + 概率标注 */
function EdgeArc({ i, j, p }: { i: number; j: number; p: number }) {
  const [x1, y1] = NODE[i];
  const [x2, y2] = NODE[j];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const d = Math.hypot(dx, dy);
  const ux = dx / d;
  const uy = dy / d;
  const nx = uy;
  const ny = -ux; // i→j 与 j→i 各弯向自己那一侧
  const sx = x1 + ux * (NR + 2) + nx * 5;
  const sy = y1 + uy * (NR + 2) + ny * 5;
  const ex = x2 - ux * (NR + 7) + nx * 5;
  const ey = y2 - uy * (NR + 7) + ny * 5;
  const cx = (x1 + x2) / 2 + nx * 27;
  const cy = (y1 + y2) / 2 + ny * 27;
  const tl = Math.hypot(ex - cx, ey - cy) || 1;
  const ax = (ex - cx) / tl;
  const ay = (ey - cy) / tl;
  const hs = 7;
  const mx = (sx + 2 * cx + ex) / 4 + nx * 10;
  const my = (sy + 2 * cy + ey) / 4 + ny * 10;
  const color = S_COLORS[i];
  return (
    <g opacity={0.22 + 0.72 * p}>
      <path
        d={`M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`}
        fill="none"
        stroke={color}
        strokeWidth={1 + 2.6 * p}
      />
      <polygon
        points={`${ex},${ey} ${ex - ax * hs - ay * hs * 0.45},${ey - ay * hs + ax * hs * 0.45} ${
          ex - ax * hs + ay * hs * 0.45
        },${ey - ay * hs - ax * hs * 0.45}`}
        fill={color}
      />
      <text x={mx} y={my + 3} textAnchor="middle" fill={color} className="text-[9px] font-mono">
        {p.toFixed(2)}
      </text>
    </g>
  );
}

/** 自环（留在原状态） */
function SelfLoop({ i, p }: { i: number; p: number }) {
  const [x, y] = NODE[i];
  const ox = x - CENTROID[0];
  const oy = y - CENTROID[1];
  const ol = Math.hypot(ox, oy) || 1;
  const dx = ox / ol;
  const dy = oy / ol;
  return (
    <g opacity={0.28 + 0.65 * p}>
      <circle
        cx={x + dx * (NR + 12)}
        cy={y + dy * (NR + 12)}
        r={10}
        fill="none"
        stroke={S_COLORS[i]}
        strokeWidth={1 + 2.6 * p}
      />
      <text
        x={x + dx * (NR + 33)}
        y={y + dy * (NR + 33) + 3}
        textAnchor="middle"
        fill={S_COLORS[i]}
        className="text-[9px] font-mono"
      >
        {p.toFixed(2)}
      </text>
    </g>
  );
}

function WeatherSandbox() {
  const [w, setW] = useState<Row[]>(() => W0.map((r) => [...r] as Row));
  const [hist, setHist] = useState<Dist[]>([[1, 0, 0]]);
  const [running, setRunning] = useState(false);
  const raf = useRef(0);
  const wRef = useRef(w);
  const histRef = useRef<Dist[]>([[1, 0, 0]]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const P = w.map(normRow) as Row[];
  const cur = hist[hist.length - 1];
  const piStar = stationary(P);
  const dist = l1(cur, piStar);
  const prevDist = hist.length > 1 ? l1(hist[hist.length - 2], piStar) : null;

  const commitHist = (h: Dist[]) => {
    histRef.current = h;
    setHist(h);
  };
  const setWeight = (i: number, j: number, v: number) => {
    const nw = w.map((r) => [...r] as Row);
    nw[i][j] = v;
    wRef.current = nw;
    setW(nw);
  };
  const stepOnce = (): boolean => {
    const h = histRef.current;
    if (h.length > T_MAX) return false;
    const Pn = wRef.current.map(normRow) as Row[];
    commitHist([...h, stepDist(h[h.length - 1], Pn)]);
    return histRef.current.length <= T_MAX;
  };
  const stop = () => {
    cancelAnimationFrame(raf.current);
    setRunning(false);
  };
  const play = () => {
    cancelAnimationFrame(raf.current);
    setRunning(true);
    let last = performance.now() - 400;
    const tick = (now: number) => {
      if (now - last >= 380) {
        last = now;
        if (!stepOnce()) {
          setRunning(false);
          return;
        }
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const restartFrom = (d: Dist) => {
    stop();
    commitHist([d]);
  };
  const randomStart = () => {
    const a = Math.random();
    const b = Math.random();
    const c = Math.random();
    const s = a + b + c || 1;
    restartFrom([a / s, b / s, c / s]);
  };
  const reset = () => {
    stop();
    const nw = W0.map((r) => [...r] as Row);
    wRef.current = nw;
    setW(nw);
    commitHist([[1, 0, 0]]);
  };

  const cw = 430 / (T_MAX + 1);

  return (
    <VizPanel
      title="三状态天气链：调转移概率，看分布 π_t 被 π* 接管"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => (running ? stop() : play())} className={playBtn}>
              {running ? "暂停" : "▶ 连播"}
            </button>
            <button
              onClick={() => {
                stop();
                stepOnce();
              }}
              className={presetBtn}
            >
              前进一步
            </button>
            <span className="text-xs text-zinc-500 ml-1">初始分布：</span>
            <button onClick={() => restartFrom([1, 0, 0])} className={presetBtn}>
              全在晴
            </button>
            <button onClick={() => restartFrom([0, 0, 1])} className={presetBtn}>
              全在雨
            </button>
            <button onClick={() => restartFrom([1 / 3, 1 / 3, 1 / 3])} className={presetBtn}>
              均匀
            </button>
            <button onClick={randomStart} className={presetBtn}>
              随机
            </button>
          </div>
          <p className="text-xs font-mono text-zinc-500">
            t = {hist.length - 1}　π_t = ({cur.map((v) => v.toFixed(3)).join(", ")})　‖π_t − π*‖₁ ={" "}
            {dist.toFixed(4)}
            {prevDist !== null && dist < prevDist - 1e-9 ? " ↓" : ""}　π* = (
            {piStar.map((v) => v.toFixed(3)).join(", ")})
          </p>
          <div className="grid md:grid-cols-3 gap-x-5 gap-y-1.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-1">
                <p className="text-xs text-zinc-500">
                  从<span style={{ color: S_COLORS[i] }}>{S_NAMES[i]}</span>出发（归一化后{" "}
                  {P[i].map((v) => v.toFixed(2)).join(" / ")}）
                </p>
                {[0, 1, 2].map((j) => (
                  <Slider
                    key={j}
                    label={`${S_NAMES[i]}→${S_NAMES[j]}`}
                    value={w[i][j]}
                    min={0}
                    max={1}
                    step={0.05}
                    onChange={(v) => setWeight(i, j, v)}
                    format={(v) => v.toFixed(2)}
                  />
                ))}
              </div>
            ))}
          </div>
        </>
      }
    >
      <div className="px-3 pt-3 pb-1">
        <svg viewBox="-168 -145 336 245" className="w-full select-none">
          {[0, 1, 2].map((i) =>
            [0, 1, 2].map((j) =>
              i === j ? (
                <SelfLoop key={`${i}${j}`} i={i} p={P[i][i]} />
              ) : (
                <EdgeArc key={`${i}${j}`} i={i} j={j} p={P[i][j]} />
              )
            )
          )}
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <circle
                cx={NODE[i][0]}
                cy={NODE[i][1]}
                r={NR}
                fill={S_COLORS[i]}
                fillOpacity={0.1 + 0.55 * cur[i]}
                stroke={S_COLORS[i]}
                strokeWidth={2}
              />
              <text
                x={NODE[i][0]}
                y={NODE[i][1] + 5}
                textAnchor="middle"
                className="text-[13px] font-bold fill-zinc-700 dark:fill-zinc-200"
              >
                {S_NAMES[i]}
              </text>
            </g>
          ))}
        </svg>
        <svg viewBox="0 0 480 142" className="w-full select-none mt-1">
          {[0, 1, 2].map((i) => {
            const y0 = i * 47;
            return (
              <g key={i}>
                <text x={2} y={y0 + 22} className="text-[11px] font-bold" fill={S_COLORS[i]}>
                  {S_NAMES[i]}
                </text>
                <text x={2} y={y0 + 35} className="text-[8px] font-mono fill-zinc-500">
                  π*≈{piStar[i].toFixed(2)}
                </text>
                <line
                  x1={46}
                  y1={y0 + 41}
                  x2={478}
                  y2={y0 + 41}
                  className="stroke-zinc-300 dark:stroke-zinc-700"
                  strokeWidth={1}
                />
                {hist.map((d, t) => (
                  <rect
                    key={t}
                    x={46 + t * cw}
                    y={y0 + 41 - d[i] * 33}
                    width={Math.max(1, cw - 1.2)}
                    height={Math.max(0.5, d[i] * 33)}
                    fill={S_COLORS[i]}
                    opacity={0.8}
                  />
                ))}
                <line
                  x1={46}
                  y1={y0 + 41 - piStar[i] * 33}
                  x2={478}
                  y2={y0 + 41 - piStar[i] * 33}
                  stroke={S_COLORS[i]}
                  strokeWidth={1.4}
                  strokeDasharray="5 4"
                  opacity={0.75}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </VizPanel>
  );
}

/* ── 沙盒二：赌徒破产 ───────────────────────────────── */

const GN = 10; // 目标资产 N
const BATCH = 30;

const ruinTheory = (p: number, k: number): number => {
  if (k <= 0) return 1;
  if (k >= GN) return 0;
  if (Math.abs(p - 0.5) < 1e-9) return 1 - k / GN;
  const r = (1 - p) / p;
  return (Math.pow(r, k) - Math.pow(r, GN)) / (1 - Math.pow(r, GN));
};

function GamblerSandbox() {
  const [k, setK] = useState(3);
  const [p, setP] = useState(0.5);
  const [paths, setPaths] = useState<number[][]>([]);
  const [revealT, setRevealT] = useState(0);
  const [running, setRunning] = useState(false);
  const [base, setBase] = useState({ ruin: 0, win: 0 });
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const tally = (ps: number[][]) => {
    let ruin = 0;
    let win = 0;
    for (const pa of ps) {
      const e = pa[pa.length - 1];
      if (e === 0) ruin++;
      else if (e === GN) win++;
    }
    return { ruin, win };
  };

  const stopAll = () => {
    cancelAnimationFrame(raf.current);
    setRunning(false);
    setPaths([]);
    setBase({ ruin: 0, win: 0 });
    setRevealT(0);
  };
  const changeK = (v: number) => {
    stopAll();
    setK(v);
  };
  const changeP = (v: number) => {
    stopAll();
    setP(v);
  };
  const reset = () => {
    stopAll();
    setK(3);
    setP(0.5);
  };

  const runBatch = () => {
    cancelAnimationFrame(raf.current);
    const done = tally(paths); // 把上一批全部结算进累计
    setBase((b0) => ({ ruin: b0.ruin + done.ruin, win: b0.win + done.win }));
    const np: number[][] = [];
    for (let i = 0; i < BATCH; i++) {
      const arr = [k];
      let x = k;
      while (x > 0 && x < GN && arr.length < 400) {
        x += Math.random() < p ? 1 : -1;
        arr.push(x);
      }
      np.push(arr);
    }
    setPaths(np);
    setRevealT(0);
    setRunning(true);
    const maxLen = Math.max(...np.map((a) => a.length));
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = ((now - t0) / 1000) * 30;
      if (t >= maxLen) {
        setRevealT(maxLen);
        setRunning(false);
        return;
      }
      setRevealT(t);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  // 实时统计：累计 + 当前批中已被吸收（且动画已画到）的路径
  const bat = paths.reduce(
    (acc, pa) => {
      if (pa.length - 1 <= revealT) {
        const e = pa[pa.length - 1];
        if (e === 0) acc.ruin++;
        else if (e === GN) acc.win++;
      }
      return acc;
    },
    { ruin: 0, win: 0 }
  );
  const ruin = base.ruin + bat.ruin;
  const win = base.win + bat.win;
  const finished = ruin + win;
  const theory = ruinTheory(p, k);

  const maxLen = paths.length > 0 ? Math.max(...paths.map((a) => a.length)) : 0;
  const tScale = Math.max(30, maxLen - 1);
  const xOf = (t: number) => 30 + (t / tScale) * 444;
  const yOf = (v: number) => 14 + (GN - v) * 19.6;
  const rt = Math.floor(revealT);

  return (
    <VizPanel
      title={`赌徒破产：本金 k，目标 N = ${GN}，每局 ±1`}
      onReset={reset}
      controls={
        <>
          <Slider label="本金 k" value={k} min={0} max={GN} step={1} onChange={changeK} />
          <Slider
            label="单局赢率 p"
            value={p}
            min={0.2}
            max={0.8}
            step={0.01}
            onChange={changeP}
            format={(v) => v.toFixed(2)}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={runBatch} className={playBtn}>
              ▶ {paths.length > 0 ? "再模拟一批" : "模拟一批"}（{BATCH} 条路径）
            </button>
            {running && <span className="text-xs text-zinc-500">播放中……</span>}
          </div>
          <p className="text-xs font-mono text-zinc-500">
            已结束 {finished} 条：破产 {ruin}
            {finished > 0 ? `（比例 ${(ruin / finished).toFixed(3)}）` : ""}｜达标 {win}
            　理论破产概率 h_k = {theory.toFixed(3)}
            {Math.abs(p - 0.5) < 1e-9 ? "（= 1 − k/N）" : ""}
          </p>
        </>
      }
    >
      <svg viewBox="0 0 480 230" className="w-full select-none">
        <line
          x1={30}
          y1={yOf(GN)}
          x2={476}
          y2={yOf(GN)}
          stroke="#34d399"
          strokeWidth={1.4}
          strokeDasharray="5 4"
          opacity={0.7}
        />
        <line
          x1={30}
          y1={yOf(0)}
          x2={476}
          y2={yOf(0)}
          stroke="#f472b6"
          strokeWidth={1.4}
          strokeDasharray="5 4"
          opacity={0.7}
        />
        <text x={2} y={yOf(GN) + 3} className="text-[9px] font-mono" fill="#34d399">
          N={GN}
        </text>
        <text x={2} y={yOf(0) + 3} className="text-[9px] font-mono" fill="#f472b6">
          0
        </text>
        {[2, 4, 6, 8].map((v) => (
          <line
            key={v}
            x1={30}
            y1={yOf(v)}
            x2={476}
            y2={yOf(v)}
            className="stroke-zinc-200 dark:stroke-zinc-800"
            strokeWidth={0.7}
          />
        ))}
        {paths.map((pa, i) => {
          const end = pa[pa.length - 1];
          const color = end === 0 ? "#f472b6" : end === GN ? "#34d399" : "#38bdf8";
          const pts = pa
            .slice(0, rt + 1)
            .map((v, t) => `${xOf(t).toFixed(1)},${yOf(v).toFixed(1)}`)
            .join(" ");
          return (
            <polyline
              key={i}
              points={pts}
              fill="none"
              stroke={color}
              strokeWidth={1.3}
              opacity={0.5}
            />
          );
        })}
        <circle cx={xOf(0)} cy={yOf(k)} r={3.5} fill="#facc15" />
        {paths.length === 0 && (
          <text
            x={253}
            y={118}
            textAnchor="middle"
            className="text-[11px] fill-zinc-400 dark:fill-zinc-600"
          >
            按 ▶ 开始模拟：粉色 = 破产于 0，绿色 = 达标于 N
          </text>
        )}
      </svg>
    </VizPanel>
  );
}

/* ── 页面正文 ───────────────────────────────────────── */

export default function MarkovChains() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          真实世界的随机序列大多带记忆：明天的天气和今天有关，下一步的股价和现价有关。
          完整建模「整个历史如何影响未来」是不可能的任务。马尔可夫在 1906 年提出一个激进的折中：
          假设<b>未来只依赖现在，不依赖来路</b>——
          <TeX math="P(X_{t+1}=j \mid X_t=i,\, X_{t-1},\dots,X_0) = P(X_{t+1}=j \mid X_t=i) = p_{ij}" />。
          整个随机系统被压缩进一张转移概率表 <TeX math="P = (p_{ij})" />。
        </p>
        <p>
          这个假设换来了惊人的回报：分布的演化变成纯粹的线性代数
          <TeX math="\pi_{t+1} = \pi_t P" />，于是你在特征向量那一页练出的全部直觉——幂迭代、主特征方向——
          都能直接搬过来用。长跑之后系统必被<b>平稳分布</b>接管，而它正是转移矩阵的特征向量。
        </p>
      </Section>

      <Section title="核心沙盒：三状态天气链">
        <p>
          三个状态：晴、阴、雨。上图是状态转移图，弧越粗越亮表示转移概率越大，圆点的填充深浅显示当前分布{" "}
          <TeX math="\pi_t" /> 在各状态的质量。下方三条色带是 <TeX math="\pi_t" /> 的三个分量随 t
          的演化，虚线是平稳分布 <TeX math="\pi^*" /> 的位置。按「前进一步」做一次{" "}
          <TeX math="\pi_{t+1} = \pi_t P" />，或按 ▶ 连播。
        </p>
        <WeatherSandbox />
        <p className="text-sm text-zinc-500">
          试试：先「全在晴」播到收敛，再换「全在雨」「随机」重来——三条色带每次都爬向<b>同一组虚线</b>，
          初始分布被彻底遗忘，且 ‖π_t − π*‖₁ 一路递减。再动几个滑块改转移概率（每行自动归一化）：
          虚线立刻挪到新位置，链继续演化又贴上去。注意 π* 满足{" "}
          <TeX math="\pi^* P = \pi^*" />，转置一下就是{" "}
          <TeX math="P^{\mathsf T}(\pi^*)^{\mathsf T} = 1\cdot(\pi^*)^{\mathsf T}" />
          ——π* 正是 Pᵀ 属于特征值 1 的特征向量，连播按钮做的就是幂迭代。
        </p>
      </Section>

      <Section title="关键直觉：无记忆、收敛条件与两大应用">
        <p>
          <b>无记忆性不是「过去没有影响」</b>，而是「过去的影响已全部压缩进当前状态」：
          当前状态是预测未来的充分统计量。给链算命，只需看它现在站在哪，不必问它怎么来的。
          这也意味着建模的艺术在于<b>选对状态空间</b>——如果「今天的天气」不够，
          就把「（昨天, 今天）」打包成状态，链又马尔可夫了。
        </p>
        <p>
          收敛到唯一 π* 需要两个条件，直白版是：<b>不可约</b>——从任何状态出发都能走到任何状态
          （没有进得去出不来的陷阱，也没有互不往来的孤岛）；<b>非周期</b>——不被固定节拍锁死
          （反例：两个状态每步必互换，分布永远振荡）。两条都满足时，无论从哪出发，
          <TeX math="\pi_t \to \pi^*" />，且 π* 唯一。沙盒里只要每个滑块都留一点正概率，两条自动成立。
        </p>
        <p>
          两大应用一句话：<b>PageRank</b> 把随机冲浪者（随机点链接）建成网页上的马尔可夫链，
          网页的排名就是这条链的平稳分布——你在特征向量页玩过的幂迭代，Google 拿它算了整个互联网。
          <b>MCMC</b> 则反着玩：想从一个复杂分布采样，就人工构造一条以它为平稳分布的链，
          跑够久之后沿途取样即可。
        </p>
      </Section>

      <Section title="动手操作：赌徒破产">
        <p>
          换一种没有平稳分布的链：本金 k，每局赢 +1（概率 p）输 −1（概率 1−p），撞到 0（破产）或 N=10
          （达标）就停——0 和 N 是<b>吸收态</b>。按 ▶ 批量模拟 30 条路径，统计破产比例并与理论值对照。
        </p>
        <GamblerSandbox />
        <p className="text-sm text-zinc-500">
          试试：p = 0.5、k = 3，多按几批「再模拟」攒样本——破产比例晃悠着贴向理论值 1 − k/N = 0.7。
          再把 p 调到 0.45：理论值跳到约 0.87；p = 0.4 时约 0.966——单局只吃一点点亏，
          整场几乎必破产（对无限深口袋的对手，p ≤ 1/2 时破产概率恰为 1）。这就是赌场的数学本质。
          完整推导在下面「研究生难题精讲」。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="两状态链 P = [[0,1],[1,0]]（每步必换状态）从「全在状态 1」出发，π_t 会收敛吗？它有平稳分布吗？"
          hint="先手算 π_0, π_1, π_2, …；再解 πP = π。两个答案会打架。"
        >
          <TeX math="\pi_t" /> 在 (1,0) 和 (0,1) 之间永远振荡，<b>不收敛</b>；但{" "}
          <TeX math="\pi P = \pi" /> 解出 (1/2, 1/2)，是货真价实的平稳分布——从它出发就永远停在它上面。
          两者不矛盾：<b>平稳分布的存在不需要非周期，收敛才需要</b>。这条链周期为
          2，被节拍锁死；只要给对角线加任意小的自留概率 ε &gt; 0，周期立刻打破，π_t 就乖乖收敛了。
          顺带一提：即使不收敛，时间平均（Cesàro 平均）仍然趋于
          (1/2, 1/2)——「各占一半时间」的解释始终成立。
        </Reveal>
        <Reveal
          question="沙盒里 ‖π_t − π*‖ 大约按固定比例逐步衰减。这个比例由矩阵的什么量决定？"
          hint="π_t = π_0 P^t。回想特征向量页的幂迭代：误差里衰减最慢的成分是谁？"
        >
          由 P 的<b>第二大特征值的模</b> <TeX math="|\lambda_2|" /> 决定。把 π_0 按特征向量分解：
          特征值 1 的成分就是 π*（它永远不动），其余成分每走一步各乘一次自己的特征值，于是误差{" "}
          <TeX math="\|\pi_t - \pi^*\| \approx C\,|\lambda_2|^t" />。谱隙{" "}
          <TeX math="1 - |\lambda_2|" /> 越大，链「混合」得越快。MCMC 的效率、洗牌要洗几次
          （著名结论：riffle 洗牌 7 次够）这类「混合时间」问题，本质上全是特征值问题——
          这正是本页与特征向量页最深的那条暗线。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「链跑久了会停在某个状态不动」">
          收敛的是<b>分布</b>，不是<b>轨迹</b>。天气链的 π_t 收敛之后，单条样本路径依然天天在晴阴雨之间跳，
          永远不会「定格」。π* 说的是两件事：任取遥远未来的一天，天气是晴的概率约为 π*(晴)；
          在无穷长的日历里，晴天占的时间比例约为 π*(晴)。沙盒里色带变平了，
          但如果你去掷骰子模拟一条具体路径，它跳个不停——「分布静止、轨迹狂奔」，
          这正是「平稳」二字的确切含义。
        </Misconception>
        <Misconception wrong="「平稳分布就是链待得最久的那个状态」">
          错了两重。第一，π* 是一整个<b>向量</b>（各状态的时间占比），不是某一个状态。第二，
          它由<b>全局转移结构</b>决定，绝不是「最大对角元获胜」。反例：三个状态 A、B、C，让 C
          的自留概率高达 0.9，但 A、B 之间高频往来、各自只有 0.01 的概率进入 C。流量平衡：进入 C
          的流量约 0.01，离开 C 的流量是 0.1·π(C)，解得 π(C) ≈ 0.09——自留概率全场最高，
          时间占比却不到一成，因为它太难被<b>进入</b>。π* 权衡的是「进的容易程度」和「出的难易程度」的全局账本。
        </Misconception>
      </Section>

      <Section title="研究生难题精讲">
        <p>
          <b>题 1（赌徒破产的完整解）.</b> 赌徒本金 k，每局以概率 p 赢 1、概率 q = 1 − p 输
          1，各局独立；到达 0 或 N 即停。设{" "}
          <TeX math="h_k = P(\text{从本金 } k \text{ 出发先到达 } 0)" />。求 <TeX math="h_k" />{" "}
          的显式表达式（分 <TeX math="p = q" /> 与 <TeX math="p \neq q" /> 两种情形）。
        </p>
        <Reveal
          question="第 1 步：先想思路——怎么从「无记忆」得到 h_k 满足的方程？"
          hint="站在第一局开打之前：一局过后，你的处境变成了什么？用全概率公式把 h_k 拆开。"
        >
          <p>
            这叫<b>首步分析</b>，是马尔可夫链解题的万能起手式。第一局要么赢（概率 p），
            之后你的处境和「一开始就拿着 k+1 的本金」<b>完全相同</b>——这正是无记忆性；要么输（概率
            q），处境变成「从 k−1 出发」。全概率公式给出差分方程与边界条件：
          </p>
          <TeX block math="h_k = p\,h_{k+1} + q\,h_{k-1} \quad (1 \le k \le N-1), \qquad h_0 = 1,\; h_N = 0." />
          <p>
            边界的含义：本金 0 已经破产（概率 1），本金 N 已经达标停止（破产概率 0）。
            剩下的就是解一个二阶常系数线性差分方程。
          </p>
        </Reveal>
        <Reveal
          question="第 2 步：完整解出 p ≠ q 的情形。"
          hint="试代 h_k = x^k，得到特征方程；也可以对相邻差 h_{k+1} − h_k 找等比结构。"
        >
          <p>
            <b>特征方程法。</b>代 <TeX math="h_k = x^k" /> 入方程：<TeX math="x = p x^2 + q" />，即
          </p>
          <TeX block math="p x^2 - x + q = 0 \;\Longrightarrow\; x = \frac{1 \pm \sqrt{1 - 4pq}}{2p} = \frac{1 \pm |p - q|}{2p}," />
          <p>
            其中用了 <TeX math="1 - 4pq = (p+q)^2 - 4pq = (p-q)^2" />。两根为{" "}
            <TeX math="x_1 = 1,\; x_2 = q/p" />（记 <TeX math="r = q/p" />，p ≠ q 时 r ≠
            1，两根相异）。通解 <TeX math="h_k = A + B r^k" />。代入边界：
          </p>
          <TeX block math="\begin{cases} A + B = 1 & (h_0 = 1) \\ A + B r^N = 0 & (h_N = 0) \end{cases} \;\Longrightarrow\; B = \frac{1}{1 - r^N},\quad A = \frac{-r^N}{1 - r^N}," />
          <p>（两式相减得 <TeX math="B(1 - r^N) = 1" />。）于是</p>
          <TeX block math="\boxed{\,h_k = \frac{(q/p)^k - (q/p)^N}{1 - (q/p)^N}\,}\qquad (p \neq q)." />
          <p>
            验算：k = 0 时分子等于分母，h = 1 ✓；k = N 时分子为 0 ✓。<b>解读：</b>当 p &lt; 1/2（r &gt;
            1）时，固定 k 令 N → ∞，分子分母同除 <TeX math="r^N" /> 得{" "}
            <TeX math="h_k \to (r^{k-N}-1)/(r^{-N}-1) \to 1" />
            ——对无限深口袋的对手<b>几乎必破产</b>；当 p &gt; 1/2（r &lt; 1）时{" "}
            <TeX math="h_k \to r^k" />，生还概率 <TeX math="1 - (q/p)^k > 0" />。
            这与沙盒里 p = 0.4 时的实证一致。
          </p>
        </Reveal>
        <Reveal
          question="第 3 步：p = q = 1/2 时上面的通解失效（r = 1，两根重合），怎么办？"
          hint="重根时通解要补一项 k·x^k；或者用等比数列法看相邻差。"
        >
          <p>
            <b>法一（重根）。</b>p = q = 1/2 时特征方程为{" "}
            <TeX math="\tfrac{1}{2}x^2 - x + \tfrac{1}{2} = \tfrac{1}{2}(x-1)^2 = 0" />，x = 1
            是二重根，通解为 <TeX math="h_k = A + Bk" />。边界 <TeX math="h_0 = 1" /> 给 A = 1，
            <TeX math="h_N = 0" /> 给 B = −1/N：
          </p>
          <TeX block math="\boxed{\,h_k = 1 - \frac{k}{N}\,}\qquad (p = q = \tfrac{1}{2})." />
          <p>
            <b>法二（等比数列法，对一般 p 也适用）。</b>把 <TeX math="h_k = (p+q)h_k" />{" "}
            代入差分方程并移项：
          </p>
          <TeX block math="p(h_{k+1} - h_k) = q(h_k - h_{k-1}) \;\Longrightarrow\; h_{k+1} - h_k = \frac{q}{p}(h_k - h_{k-1})," />
          <p>
            即相邻差构成公比 q/p 的等比数列；p = q 时公比为 1，差恒定，h 关于 k{" "}
            <b>线性</b>，配上边界立得同一结果。<b>解读：</b>公平赌局下破产概率随本金线性下降——k = 3、N =
            10 给 h = 0.7，正是沙盒里的理论线。更快的验证：公平时本金是鞅，由停时定理{" "}
            <TeX math="k = 0\cdot h_k + N(1 - h_k)" />，同样解出 <TeX math="h_k = 1 - k/N" />。
          </p>
        </Reveal>
        <p className="pt-2">
          <b>题 2（两状态链的平稳分布与 Kac 公式）.</b> 设状态空间 {"{1, 2}"}，
          <TeX math="0 < a, b < 1" />，转移矩阵
          <TeX block math="P = \begin{pmatrix} 1-a & a \\ b & 1-b \end{pmatrix}." />
          （i）求平稳分布 π；（ii）陈述 Kac 公式，并对本链直接计算从状态 1 出发的期望首次返回时间{" "}
          <TeX math="E_1[T_1^+]" />（其中 <TeX math="T_1^+ = \min\{t \ge 1 : X_t = 1\}" />
          ），验证它等于 <TeX math="1/\pi_1" />。
        </p>
        <Reveal
          question="第 1 步：先想思路——平稳方程 πP = π 在两状态时说了句什么大白话？"
          hint="把 πP = π 的第一个分量方程写出来，消掉能消的项，剩下的是一个「流量」等式。"
        >
          <p>
            第一个分量方程 <TeX math="\pi_1(1-a) + \pi_2 b = \pi_1" /> 消去 <TeX math="\pi_1" />{" "}
            后只剩：
          </p>
          <TeX block math="\pi_1 a = \pi_2 b." />
          <p>
            大白话：平稳时，每步从 1 流向 2 的概率质量（<TeX math="\pi_1 a" />）恰好等于从 2 流回 1 的（
            <TeX math="\pi_2 b" />）——<b>细致平衡</b>。第二个分量方程与它等价（P 行和为
            1，方程组必降一秩），所以真正定 π 的是这条流量等式加归一化条件。而 Kac
            公式的直觉是「时间占比 = 回访频率」：如果链有 π₁ 的时间待在状态 1，那平均每{" "}
            1/π₁ 步就该回来一次。
          </p>
        </Reveal>
        <Reveal
          question="第 2 步：完整推导（i）与（ii）。"
          hint="（ii）从状态 1 出发对第一步分情况；从 2 回到 1 的时间是几何分布。"
        >
          <p>
            <b>（i）</b>由 <TeX math="\pi_1 a = \pi_2 b" /> 与 <TeX math="\pi_1 + \pi_2 = 1" />：
            <TeX math="\pi_1 : \pi_2 = b : a" />，故
          </p>
          <TeX block math="\pi = \left(\frac{b}{a+b},\; \frac{a}{a+b}\right)." />
          <p>
            <b>（ii）Kac 公式：</b>不可约正常返链中，对每个状态 i 有{" "}
            <TeX math="E_i[T_i^+] = 1/\pi_i" />。本链验证：从 1 出发看第一步——以概率 1−a 留在
            1，此时 <TeX math="T_1^+ = 1" />；以概率 a 跳到 2，此后每步以概率 b 跳回 1，故从 2
            首达 1 的时间 G 服从几何分布 <TeX math="P(G = m) = (1-b)^{m-1}b" />，
            <TeX math="E[G] = 1/b" />，总时间为 1 + G。全期望公式：
          </p>
          <TeX block math="E_1[T_1^+] = (1-a)\cdot 1 + a\left(1 + \frac{1}{b}\right) = 1 + \frac{a}{b} = \frac{a+b}{b} = \frac{1}{\pi_1}. \checkmark" />
          <p>
            数值感受：a = 0.3、b = 0.6 时 π₁ = 2/3，平均 1.5 步回访一次；a = 0.9、b = 0.1 时 π₁ =
            0.1，平均 10 步——状态 1 难进易出，待的时间占比小，回访自然稀疏。Kac
            公式把「空间上的占比」和「时间上的回访节奏」焊成一件事，这是遍历理论的第一块砖。
          </p>
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              两状态链 <TeX math="P = \begin{pmatrix} 0.9 & 0.1 \\ 0.2 & 0.8 \end{pmatrix}" />{" "}
              的平稳分布是？
            </>
          }
          options={[
            {
              text: (
                <>
                  <TeX math="(2/3,\ 1/3)" />
                </>
              ),
              correct: true,
              explain: (
                <>
                  流量平衡 π₁·0.1 = π₂·0.2 给 π₁ : π₂ = 2 : 1，归一化得 (2/3, 1/3)。这正是公式 π =
                  (b/(a+b), a/(a+b)) 取 a = 0.1、b = 0.2。直觉：状态 1 更难离开（0.1 &lt;
                  0.2），长跑时间占比就高。
                </>
              ),
            },
            {
              text: (
                <>
                  <TeX math="(1/2,\ 1/2)" />
                </>
              ),
              correct: false,
              explain: (
                <>
                  均匀分布是平稳分布当且仅当 P 的<b>列</b>和也都为 1（双随机矩阵）。这里两列和是 1.1 和
                  0.9，不满足。可直接验算：(1/2, 1/2)P = (0.55, 0.45) ≠ (1/2, 1/2)。
                </>
              ),
            },
            {
              text: (
                <>
                  <TeX math="(1/3,\ 2/3)" />
                </>
              ),
              correct: false,
              explain: (
                <>
                  方向反了。定占比的是「离开的难度」：a = 0.1 说明状态 1 难离开，b = 0.2 说明状态 2
                  好离开，所以 1 占比更高。流量平衡 π₁a = π₂b 给 π₁ : π₂ = b : a = 2 : 1，不是 a : b。
                </>
              ),
            },
          ]}
        />
        <Quiz
          question={
            <>
              公平赌局（p = 1/2），N = 10，本金 k = 3。破产（先到 0）的概率是多少？
            </>
          }
          options={[
            {
              text: "0.5，因为每一局都是公平的",
              correct: false,
              explain: (
                <>
                  公平的是<b>每一局</b>，不是整场游戏的两种结局。你离 0 只有 3 步、离 N 有 7
                  步，随机游走撞上近的边界的概率更大。结局概率由位置决定：h_k = 1 − k/N。
                </>
              ),
            },
            {
              text: "0.7",
              correct: true,
              explain: (
                <>
                  h_k = 1 − k/N = 1 − 3/10 = 0.7。最快的看法：公平时本金是鞅，停时定理给 3 = 0·h +
                  10·(1 − h)，解出 h = 0.7。沙盒里 p = 0.5、k = 3 攒几批样本，破产比例就在 0.7 附近晃。
                </>
              ),
            },
            {
              text: "0.3",
              correct: false,
              explain: (
                <>
                  0.3 = k/N 是<b>先到 N（达标）</b>的概率，问的是破产。两者互补：公平游戏几乎必在有限时间
                  被吸收（不会永远晃下去），所以 0.7 + 0.3 = 1。
                </>
              ),
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          往回看，<TeX math="\pi_t = \pi_0 P^t" /> 把本页焊在特征向量与幂迭代上：收敛速度是谱隙，
          PageRank 是幂迭代的工业版。往前走有三条路：把「构造指定平稳分布的链」做成算法，就是{" "}
          <b>MCMC</b>（Metropolis–Hastings、Gibbs 采样），现代贝叶斯统计的发动机；把「时间平均 =
          空间平均」推到一般场合，就是<b>遍历定理</b>；把离散时间步长压到无穷小，
          就得到泊松过程、连续时间马尔可夫链，直至<b>布朗运动</b>——随机分析的大门就开在那里。
          而题 1 里悄悄出场的「鞅 + 停时定理」，正是下一段旅程的主角。
        </p>
      </Section>
    </>
  );
}
