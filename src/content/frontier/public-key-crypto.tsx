import { useEffect, useMemo, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/* ---------------------------------------------------------------- 工具 */

/** 快速幂取模。全程 BigInt，绝不溢出。 */
function powMod(base: bigint, exp: bigint, mod: bigint): bigint {
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  let r = 1n;
  while (e > 0n) {
    if (e & 1n) r = (r * b) % mod;
    b = (b * b) % mod;
    e >>= 1n;
  }
  return r;
}

/** 快速幂的每一步（从最高位开始：平方，遇到 1 再乘一次底数）。 */
function powModTrace(base: number, exp: number, mod: number) {
  const bits = exp.toString(2).split("");
  const rows: { bit: string; afterSquare: number; afterMul: number }[] = [];
  let r = 1n;
  const b = BigInt(base);
  const m = BigInt(mod);
  for (const bit of bits) {
    r = (r * r) % m;
    const afterSquare = Number(r);
    if (bit === "1") r = (r * b) % m;
    rows.push({ bit, afterSquare, afterMul: Number(r) });
  }
  return { rows, result: Number(r) };
}

/** 扩展欧几里得：返回除法步骤，以及满足 a·x + b·y = gcd 的系数。 */
function extendedEuclid(a: number, b: number) {
  const steps: { a: number; b: number; q: number; r: number }[] = [];
  let oldR = a;
  let r = b;
  let oldX = 1;
  let x = 0;
  let oldY = 0;
  let y = 1;
  while (r !== 0) {
    const q = Math.floor(oldR / r);
    steps.push({ a: oldR, b: r, q, r: oldR - q * r });
    const nr = oldR - q * r;
    oldR = r;
    r = nr;
    const nx = oldX - q * x;
    oldX = x;
    x = nx;
    const ny = oldY - q * y;
    oldY = y;
    y = ny;
  }
  return { g: oldR, x: oldX, y: oldY, steps };
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

const fmt = (v: number) => v.toLocaleString("en-US");

/* ------------------------------------------------- 沙盒一：相乘 vs 分解 */

/** 从两位数到八位数的素数，两两相乘覆盖 4 到 16 位十进制数 */
const BIG_PRIMES = [
  89, 97, 991, 997, 9967, 9973, 99989, 99991, 999979, 999983, 9999973,
  9999991, 49999921, 49999991, 93999979, 93999989,
];

function OneWayDoor() {
  return (
    <svg viewBox="0 0 620 130" className="w-full">
      <rect x="18" y="20" width="120" height="38" rx="8" className="fill-emerald-500/15 stroke-emerald-500/60" strokeWidth="1.5" />
      <text x="78" y="44" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[14px] font-mono">p, q</text>
      <rect x="480" y="20" width="120" height="38" rx="8" className="fill-sky-500/15 stroke-sky-500/60" strokeWidth="1.5" />
      <text x="540" y="44" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[14px] font-mono">n = p × q</text>
      <path d="M150 39 L468 39" className="stroke-emerald-500" strokeWidth="3" markerEnd="url(#pk-arrow-ok)" />
      <text x="309" y="26" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[12px]">一次乘法，微秒级</text>
      <path d="M468 84 L150 84" className="stroke-rose-500" strokeWidth="3" strokeDasharray="8 6" markerEnd="url(#pk-arrow-no)" />
      <text x="309" y="106" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[12px]">反过来拆开：没人知道快办法</text>
      <circle cx="309" cy="84" r="13" className="fill-rose-500/20 stroke-rose-500" strokeWidth="1.5" />
      <text x="309" y="89" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[14px] font-bold">?</text>
      <defs>
        <marker id="pk-arrow-ok" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
          <path d="M0 0 L9 4.5 L0 9 z" className="fill-emerald-500" />
        </marker>
        <marker id="pk-arrow-no" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
          <path d="M0 0 L9 4.5 L0 9 z" className="fill-rose-500" />
        </marker>
      </defs>
    </svg>
  );
}

function FactorSandbox() {
  const [pi, setPi] = useState(9);
  const [qi, setQi] = useState(8);
  const p = BIG_PRIMES[pi];
  const q = BIG_PRIMES[qi];
  const n = p * q;

  const [running, setRunning] = useState(false);
  const [tries, setTries] = useState(0);
  const [cur, setCur] = useState(3);
  const [ms, setMs] = useState(0);
  const [found, setFound] = useState<number | null>(null);
  const work = useRef({ d: 3, tries: 1, t0: 0 });

  const stop = () => setRunning(false);
  const reset = () => {
    setRunning(false);
    setTries(0);
    setCur(3);
    setMs(0);
    setFound(null);
    setPi(9);
    setQi(8);
  };
  const start = () => {
    work.current = { d: 3, tries: 1, t0: performance.now() };
    setFound(null);
    setTries(1);
    setCur(3);
    setMs(0);
    setRunning(true);
  };

  // 换了素数就把上一次的分解结果清掉
  useEffect(() => {
    setRunning(false);
    setFound(null);
    setTries(0);
    setCur(3);
    setMs(0);
  }, [n]);

  useEffect(() => {
    if (!running) return;
    let alive = true;
    let handle = 0;
    const step = () => {
      if (!alive) return;
      const frameStart = performance.now();
      let d = work.current.d;
      let t = work.current.tries;
      let hit: number | null = null;
      while (performance.now() - frameStart < 12) {
        for (let i = 0; i < 20000; i++) {
          if (d * d > n) {
            hit = n;
            break;
          }
          if (n % d === 0) {
            hit = d;
            break;
          }
          d += 2;
          t++;
        }
        if (hit !== null) break;
      }
      work.current.d = d;
      work.current.tries = t;
      setTries(t);
      setCur(d);
      setMs(performance.now() - work.current.t0);
      if (hit !== null) {
        setFound(hit);
        setRunning(false);
        return;
      }
      handle = requestAnimationFrame(step);
    };
    handle = requestAnimationFrame(step);
    return () => {
      alive = false;
      cancelAnimationFrame(handle);
    };
  }, [running, n]);

  const limit = Math.sqrt(n);
  const progress = Math.min(1, cur / limit);
  const digits = String(n).length;
  const estTotal = progress > 0.002 && !found ? ms / progress : null;

  return (
    <VizPanel
      title="左边一步到位，右边一步一步试"
      onReset={reset}
      controls={
        <>
          <Slider label="素数 p" value={pi} min={0} max={BIG_PRIMES.length - 1} step={1} onChange={setPi} format={(v) => fmt(BIG_PRIMES[v])} />
          <Slider label="素数 q" value={qi} min={0} max={BIG_PRIMES.length - 1} step={1} onChange={setQi} format={(v) => fmt(BIG_PRIMES[v])} />
        </>
      }
    >
      <div className="px-4 pt-3">
        <OneWayDoor />
      </div>
      <div className="grid md:grid-cols-2 gap-3 p-4 pt-0">
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-3">
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-2">正向：相乘</div>
          <div className="font-mono text-sm break-all">
            {fmt(p)} × {fmt(q)}
          </div>
          <div className="font-mono text-lg break-all mt-1 text-emerald-700 dark:text-emerald-300">= {fmt(n)}</div>
          <div className="text-xs text-zinc-500 mt-2">
            {digits} 位十进制数。用时 0.000 毫秒——就是一次乘法，位数再翻十倍也照样瞬间完成。
          </div>
        </div>

        <div className="rounded-xl border border-rose-500/40 bg-rose-500/5 p-3">
          <div className="text-xs font-medium text-rose-700 dark:text-rose-400 mb-2">反向：试除法分解</div>
          <div className="flex gap-2 mb-2">
            <button
              onClick={running ? stop : start}
              className="text-xs px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25 transition-colors"
            >
              {running ? "■ 停止" : "▶ 开始分解"}
            </button>
            <span className="text-xs text-zinc-500 self-center">依次试 3, 5, 7, 9, …</span>
          </div>
          <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
            <div className="h-full bg-rose-500 transition-[width] duration-100" style={{ width: `${progress * 100}%` }} />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs font-mono">
            <span className="text-zinc-500">已试次数</span>
            <span className="text-right">{fmt(tries)}</span>
            <span className="text-zinc-500">当前除数</span>
            <span className="text-right">{fmt(cur)}</span>
            <span className="text-zinc-500">已用时间</span>
            <span className="text-right">{(ms / 1000).toFixed(2)} 秒</span>
            <span className="text-zinc-500">要试到</span>
            <span className="text-right">{fmt(Math.round(limit))}</span>
          </div>
          {found !== null && found !== n && (
            <div className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
              找到了：{fmt(found)} × {fmt(n / found)}，共试了 {fmt(tries)} 次。
            </div>
          )}
          {estTotal !== null && (
            <div className="mt-2 text-xs text-zinc-500">按当前速度，跑完大约还要 {((estTotal - ms) / 1000).toFixed(1)} 秒。</div>
          )}
        </div>
      </div>
      <div className="px-4 pb-4 -mt-1 text-xs text-zinc-500">
        试试：先用两个 6 位素数（乘出 12 位），几乎瞬间就分解完了；再把两个滑块都推到最右（8 位素数，乘出 16 位），
        同一台机器要跑好几秒。每给 n 多添两位十进制数，试除法的耗时就乘以 10。
      </div>
    </VizPanel>
  );
}

/** 位数与分解代价的对照表 */
function ScaleTable() {
  const rows: [string, string, string, string][] = [
    ["64 位", "20", "约 10^9.6", "笔记本一秒内"],
    ["128 位", "39", "约 10^10", "几分钟到几小时"],
    ["256 位", "77", "约 10^14", "单机数天"],
    ["512 位", "154", "约 10^19", "1999 年首次被分解；今天租云算力几小时、几十美元"],
    ["768 位", "232", "约 10^23", "2009 年被分解，耗费约 2000 个 CPU 核·年"],
    ["1024 位", "309", "约 10^26", "无公开分解记录，但已被视为不够安全，全面淘汰中"],
    ["2048 位", "617", "约 10^35", "今天的主流。单机每秒 10 亿步也要约 3×10^18 年"],
  ];
  return (
    <div className="my-5 overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
      <table className="w-full text-sm">
        <thead className="bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400">
          <tr>
            <th className="text-left font-medium px-3 py-2">n 的长度</th>
            <th className="text-left font-medium px-3 py-2">十进制位数</th>
            <th className="text-left font-medium px-3 py-2">最好算法所需操作数</th>
            <th className="text-left font-medium px-3 py-2">现实状况</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-t border-zinc-200 dark:border-zinc-800">
              <td className="px-3 py-2 font-mono whitespace-nowrap">{r[0]}</td>
              <td className="px-3 py-2 font-mono">{r[1]}</td>
              <td className="px-3 py-2 font-mono whitespace-nowrap">{r[2]}</td>
              <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">{r[3]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------------------------- 沙盒二：亲手跑 RSA */

const SMALL_PRIMES = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61];

function RsaLab() {
  const [pi, setPi] = useState(11); // 53
  const [qi, setQi] = useState(13); // 61
  const [ei, setEi] = useState(2); // 默认 e = 17，教科书里最经典的一组
  const [m, setM] = useState(65);
  const [cracked, setCracked] = useState(false);

  const p = SMALL_PRIMES[pi];
  const q = SMALL_PRIMES[qi];
  const same = p === q;
  const n = p * q;
  const phi = (p - 1) * (q - 1);

  const eList = useMemo(() => {
    const out: number[] = [];
    for (let e = 3; e < phi; e += 2) if (gcd(e, phi) === 1) out.push(e);
    return out;
  }, [phi]);
  const e = eList[Math.min(ei, eList.length - 1)] ?? 3;

  const euclid = useMemo(() => extendedEuclid(phi, e), [phi, e]);
  const d = ((euclid.y % phi) + phi) % phi;

  const mm = Math.min(m, n - 1);
  const enc = useMemo(() => powModTrace(mm, e, n), [mm, e, n]);
  const c = enc.result;
  const back = Number(powMod(BigInt(c), BigInt(d), BigInt(n)));

  const reset = () => {
    setPi(11);
    setQi(13);
    setEi(2);
    setM(65);
    setCracked(false);
  };

  const stepBox = "rounded-xl border border-zinc-200 dark:border-zinc-800 p-3";
  const stepTag = "text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1.5";

  return (
    <VizPanel
      title="从选素数到解密，每一步的真实数值"
      onReset={reset}
      controls={
        <>
          <Slider label="素数 p" value={pi} min={0} max={SMALL_PRIMES.length - 1} step={1} onChange={setPi} format={(v) => String(SMALL_PRIMES[v])} />
          <Slider label="素数 q" value={qi} min={0} max={SMALL_PRIMES.length - 1} step={1} onChange={setQi} format={(v) => String(SMALL_PRIMES[v])} />
          <Slider label="公开指数 e" value={Math.min(ei, eList.length - 1)} min={0} max={Math.max(0, eList.length - 1)} step={1} onChange={setEi} format={(v) => String(eList[v] ?? 3)} />
          <Slider label="消息 m" value={mm} min={0} max={Math.max(1, n - 1)} step={1} onChange={setM} format={(v) => String(v)} />
        </>
      }
    >
      <div className="p-4 space-y-3">
        {same && (
          <div className="text-xs text-amber-700 dark:text-amber-400">
            注意：p 和 q 取成了同一个素数，此时 <TeX math="\varphi(n)=p(p-1)" /> 而不是 <TeX math="(p-1)(q-1)" />，
            下面的公式会失效——RSA 要求两个<b>不同</b>的素数。挪一下滑块。
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-3">
          <div className={stepBox}>
            <div className={stepTag}>第 1 步　选两个素数（这是全部秘密）</div>
            <div className="font-mono text-sm">
              p = {p}　q = {q}
            </div>
          </div>
          <div className={stepBox}>
            <div className={stepTag}>第 2 步　算 n 和 φ(n)</div>
            <div className="font-mono text-sm">
              n = {p} × {q} = <b className="text-sky-600 dark:text-sky-400">{n}</b>
            </div>
            <div className="font-mono text-sm">
              φ(n) = {p - 1} × {q - 1} = <b>{phi}</b>
            </div>
            <div className="text-xs text-zinc-500 mt-1">φ(n) 是 1 到 n 中与 n 互质的个数。知道 p、q 一秒算出；只知道 n 就得先分解。</div>
          </div>
        </div>

        <div className={stepBox}>
          <div className={stepTag}>第 3 步　选公开指数 e，要与 φ(n) 互质</div>
          <div className="font-mono text-sm">
            e = <b className="text-sky-600 dark:text-sky-400">{e}</b>，gcd({e}, {phi}) = 1 ✓
          </div>
        </div>

        <div className={stepBox}>
          <div className={stepTag}>第 4 步　用扩展欧几里得算私钥 d，使 e·d ≡ 1 (mod φ)</div>
          <div className="font-mono text-xs space-y-0.5 text-zinc-600 dark:text-zinc-400">
            {euclid.steps.map((s, i) => (
              <div key={i}>
                {s.a} = {s.q} × {s.b} + {s.r}
              </div>
            ))}
          </div>
          <div className="font-mono text-sm mt-2">
            倒推回去得 d = <b className="text-rose-600 dark:text-rose-400">{d}</b>
          </div>
          <div className="font-mono text-xs text-zinc-500 mt-1">
            验算：{e} × {d} = {e * d} = {Math.floor((e * d) / phi)} × {phi} + 1 ✓
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-sky-500/40 bg-sky-500/5 p-3">
            <div className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-1.5">公钥（贴到网上都行）</div>
            <div className="font-mono text-sm">(n, e) = ({n}, {e})</div>
          </div>
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/5 p-3">
            <div className="text-xs font-medium text-rose-700 dark:text-rose-400 mb-1.5">私钥（只有你有）</div>
            <div className="font-mono text-sm">d = {d}　（p、q、φ 用完就该销毁）</div>
          </div>
        </div>

        <div className={stepBox}>
          <div className={stepTag}>第 5 步　加密：c = m^e mod n（快速幂，每步取模）</div>
          <div className="font-mono text-sm mb-2">
            m = {mm}，e = {e} = {e.toString(2)}（二进制）
          </div>
          <div className="overflow-x-auto">
            <table className="text-xs font-mono">
              <thead className="text-zinc-500">
                <tr>
                  <th className="text-left pr-4 pb-1">当前位</th>
                  <th className="text-left pr-4 pb-1">先平方 mod n</th>
                  <th className="text-left pb-1">位是 1 就再乘 m</th>
                </tr>
              </thead>
              <tbody>
                {enc.rows.map((r, i) => (
                  <tr key={i} className="text-zinc-600 dark:text-zinc-400">
                    <td className="pr-4">{r.bit}</td>
                    <td className="pr-4">{r.afterSquare}</td>
                    <td>{r.bit === "1" ? r.afterMul : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="font-mono text-sm mt-2">
            密文 c = <b className="text-sky-600 dark:text-sky-400">{c}</b>
          </div>
        </div>

        <div className={stepBox}>
          <div className={stepTag}>第 6 步　解密：m = c^d mod n（同样的快速幂，{d.toString(2).length} 步）</div>
          <div className="font-mono text-sm">
            {c}^{d} mod {n} = <b className="text-emerald-600 dark:text-emerald-400">{back}</b>
          </div>
          <div className={`mt-1 text-sm ${back === mm ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
            {back === mm ? `✓ 和原文 ${mm} 对上了` : `✗ 没对上（p 和 q 相同时会这样）`}
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-amber-500/50 bg-amber-500/5 p-3">
          <div className="text-xs font-medium text-amber-700 dark:text-amber-400 mb-1.5">窃听者视角</div>
          <div className="text-xs text-zinc-600 dark:text-zinc-400 mb-2">
            他手里有 n = {n}、e = {e}、c = {c}。想解密就得有 d，想有 d 就得有 φ(n)，想有 φ(n) 就得把 n 拆开。
          </div>
          <button
            onClick={() => setCracked((v) => !v)}
            className="text-xs px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-400 hover:bg-amber-500/25 transition-colors"
          >
            {cracked ? "收起" : "▶ 以窃听者身份硬拆 n"}
          </button>
          {cracked && (
            <div className="mt-2 font-mono text-xs text-zinc-600 dark:text-zinc-400 space-y-0.5">
              <div>试除 3, 5, 7, … 第 {Math.max(1, Math.ceil((Math.min(p, q) - 1) / 2))} 次命中：n = {Math.min(p, q)} × {Math.max(p, q)}</div>
              <div>于是 φ(n) = {phi}，反推出 d = {d}，明文 = {back}</div>
              <div className="text-rose-600 dark:text-rose-400">耗时 0.00 秒。这就是为什么真实的 n 有 617 位十进制数。</div>
            </div>
          )}
        </div>
      </div>
      <div className="px-4 pb-4 text-xs text-zinc-500">
        试试：固定 p、q，把 e 换成另一个值——d 完全变了，但加密解密照样对上。再把 m 调到 n−1 附近，密文毫无规律地乱跳。
      </div>
    </VizPanel>
  );
}

/* --------------------------------------- 沙盒三：迪菲-赫尔曼的调色板比喻 */

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const k = (m: number) => (m + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (m: number) => l - a * Math.max(-1, Math.min(k(m) - 3, Math.min(9 - k(m), 1)));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}
type RGB = [number, number, number];
/** 颜料混合 = 逐分量相乘。它满足交换律，正好对应 (g^a)^b = (g^b)^a。 */
function mix(x: RGB, y: RGB): RGB {
  return [(x[0] * y[0]) / 255, (x[1] * y[1]) / 255, (x[2] * y[2]) / 255].map(Math.round) as RGB;
}
const css = (c: RGB) => `rgb(${c[0]},${c[1]},${c[2]})`;

function Swatch({ x, y, c, label, sub }: { x: number; y: number; c: RGB; label: string; sub?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r="26" fill={css(c)} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth="1.5" />
      <text x={x} y={y + 45} textAnchor="middle" className="fill-zinc-600 dark:fill-zinc-300 text-[11px]">{label}</text>
      {sub && (
        <text x={x} y={y + 59} textAnchor="middle" className="fill-zinc-500 dark:fill-zinc-400 text-[11px] font-mono">{sub}</text>
      )}
    </g>
  );
}

function DiffieHellman() {
  const [a, setA] = useState(6);
  const [b, setB] = useState(15);
  const P = 23n;
  const G = 5n;
  const A = Number(powMod(G, BigInt(a), P));
  const B = Number(powMod(G, BigInt(b), P));
  const sA = Number(powMod(BigInt(B), BigInt(a), P));
  const sB = Number(powMod(BigInt(A), BigInt(b), P));

  const base: RGB = [250, 214, 90];
  const privA = hslToRgb((a * 47) % 360, 0.75, 0.55);
  const privB = hslToRgb((b * 83 + 140) % 360, 0.75, 0.55);
  const pubA = mix(base, privA);
  const pubB = mix(base, privB);
  const shared = mix(pubA, privB);

  return (
    <VizPanel
      title="混色 = 求幂：混进去容易，拆出来难"
      onReset={() => {
        setA(6);
        setB(15);
      }}
      controls={
        <>
          <Slider label="Alice 私钥 a" value={a} min={1} max={22} step={1} onChange={setA} />
          <Slider label="Bob 私钥 b" value={b} min={1} max={22} step={1} onChange={setB} />
        </>
      }
    >
      <svg viewBox="0 0 640 465" className="w-full">
        <text x="105" y="22" textAnchor="middle" className="fill-zinc-700 dark:fill-zinc-200 text-[13px] font-medium">Alice</text>
        <text x="535" y="22" textAnchor="middle" className="fill-zinc-700 dark:fill-zinc-200 text-[13px] font-medium">Bob</text>
        <text x="320" y="22" textAnchor="middle" className="fill-zinc-500 text-[12px]">公开信道（谁都看得见）</text>

        <Swatch x={320} y={64} c={base} label="公开起点" sub="p = 23, g = 5" />

        <path d="M300 80 L142 158" className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d="M340 80 L498 158" className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth="1.5" strokeDasharray="4 4" />
        <Swatch x={105} y={172} c={privA} label="私有颜色（不外传）" sub={`a = ${a}`} />
        <Swatch x={535} y={172} c={privB} label="私有颜色（不外传）" sub={`b = ${b}`} />

        <Swatch x={105} y={282} c={pubA} label="混好，公开寄出" sub={`A = 5^a mod 23 = ${A}`} />
        <Swatch x={535} y={282} c={pubB} label="混好，公开寄出" sub={`B = 5^b mod 23 = ${B}`} />
        <path d="M138 274 L500 274" className="stroke-sky-500" strokeWidth="2" markerEnd="url(#pk-dh-a)" />
        <path d="M502 292 L140 292" className="stroke-pink-500" strokeWidth="2" markerEnd="url(#pk-dh-b)" />

        <Swatch x={105} y={392} c={shared} label="再混进自己的私色" sub={`B^a mod 23 = ${sA}`} />
        <Swatch x={535} y={392} c={shared} label="再混进自己的私色" sub={`A^b mod 23 = ${sB}`} />
        <text x="320" y="398" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[20px] font-bold">=</text>
        <text x="320" y="422" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[11px]">共享密钥 {sA}</text>

        <rect x="226" y="140" width="188" height="88" rx="10" className="fill-rose-500/5 stroke-rose-500/50" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x="320" y="162" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[11px]">窃听者拿到 5, 23, {A}, {B}</text>
        <text x="320" y="181" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[11px]">要还原 a 就得解</text>
        <text x="320" y="200" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[11px] font-mono">5^a ≡ {A} (mod 23)</text>
        <text x="320" y="219" textAnchor="middle" className="fill-rose-500 text-[11px]">这就是离散对数问题</text>

        <defs>
          <marker id="pk-dh-a" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
            <path d="M0 0 L9 4.5 L0 9 z" className="fill-sky-500" />
          </marker>
          <marker id="pk-dh-b" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
            <path d="M0 0 L9 4.5 L0 9 z" className="fill-pink-500" />
          </marker>
        </defs>
      </svg>
      <div className="px-4 pb-4 text-xs text-zinc-500">
        混色为什么能对上？因为「混」在这里是逐分量相乘，先混 a 后混 b 和先混 b 后混 a 结果一样——
        和 <TeX math="(g^a)^b = (g^b)^a" /> 是同一件事。试试：换任意 a、b，两边的最终色块和数字永远相同。
      </div>
    </VizPanel>
  );
}

/* ----------------------------------------------- 椭圆曲线弦切法加法示意 */

/** 示意曲线 y² = x³ − 2x + 2，以及它到 SVG 坐标的映射 */
const f = (x: number) => x * x * x - 2 * x + 2;
const sx = (x: number) => ((x + 2.2) / 4.6) * 420;
const sy = (y: number) => 150 - (y / 2.6) * 132;

function EllipticAddition() {
  const path = useMemo(() => {
    // 二分找出曲线最左端（f(x)=0 的实根），再用 t² 采样把点集中在鼻尖处
    let lo = -3;
    let hi = 2;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (f(mid) < 0) lo = mid;
      else hi = mid;
    }
    const root = hi;
    const pts: [number, number][] = [];
    for (let t = 0; t <= 1.0001; t += 0.002) {
      const x = root + (2.02 - root) * t * t;
      pts.push([x, Math.sqrt(Math.max(0, f(x)))]);
    }
    const up = pts.map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(" L ");
    const down = [...pts].reverse().map(([x, y]) => `${sx(x).toFixed(1)},${sy(-y).toFixed(1)}`).join(" L ");
    return `M ${down} L ${up}`;
  }, []);

  const x1 = -1.5;
  const y1 = Math.sqrt(f(x1));
  const x2 = 0.5;
  const y2 = Math.sqrt(f(x2));
  const lam = (y2 - y1) / (x2 - x1);
  const x3 = lam * lam - x1 - x2;
  const y3 = lam * (x1 - x3) - y1; // 第三个交点的 y（在 x 轴下方）

  return (
    <svg viewBox="0 0 420 300" className="w-full max-w-lg mx-auto">
      <line x1={sx(-2.2)} y1={sy(0)} x2={sx(2.4)} y2={sy(0)} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="1" />
      <line x1={sx(0)} y1="12" x2={sx(0)} y2="288" className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="1" />
      <path d={path} fill="none" className="stroke-indigo-500" strokeWidth="2" />
      <line x1={sx(-2.1)} y1={sy(lam * (-2.1 - x1) + y1)} x2={sx(2.2)} y2={sy(lam * (2.2 - x1) + y1)} className="stroke-amber-500" strokeWidth="1.5" strokeDasharray="5 4" />
      <line x1={sx(x3)} y1={sy(y3)} x2={sx(x3)} y2={sy(-y3)} className="stroke-emerald-500" strokeWidth="1.5" strokeDasharray="4 4" />
      <circle cx={sx(x1)} cy={sy(y1)} r="4.5" className="fill-pink-500" />
      <text x={sx(x1) - 4} y={sy(y1) - 10} textAnchor="end" className="fill-pink-500 text-[12px] font-medium">P</text>
      <circle cx={sx(x2)} cy={sy(y2)} r="4.5" className="fill-sky-500" />
      <text x={sx(x2) + 8} y={sy(y2) - 8} className="fill-sky-500 text-[12px] font-medium">Q</text>
      <circle cx={sx(x3)} cy={sy(y3)} r="4" className="fill-zinc-400" />
      <text x={sx(x3) + 8} y={sy(y3) + 6} className="fill-zinc-500 text-[11px]">第三个交点</text>
      <circle cx={sx(x3)} cy={sy(-y3)} r="5" className="fill-emerald-500" />
      <text x={sx(x3) + 8} y={sy(-y3) + 4} className="fill-emerald-500 text-[12px] font-medium">P + Q</text>
      <text x="14" y="286" className="fill-zinc-500 text-[11px] font-mono">y² = x³ − 2x + 2</text>
    </svg>
  );
}

/* ---------------------------------------------------------------- 正文 */

export default function PublicKeyCrypto() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          在 1976 年之前，加密都有个绕不开的死结：要通信，双方得先<b>共享同一把钥匙</b>。
          可钥匙本身怎么送过去？派人送、走保密信道——那如果本来就有保密信道，还加什么密。
          几千年里，密码学一直卡在这个循环上。
        </p>
        <p>
          现在你打开一个网站，浏览器和一台素未谋面的服务器在几十毫秒里就商量出了一把只有它俩知道的钥匙，
          全程在完全公开的信道上，旁边有人全程录音也没用。这件事之所以可能，靠的不是更巧的机械，
          而是一类特别的数学函数：<b>正着算轻而易举，倒着算没人会</b>。
        </p>
      </Section>

      <Section title="核心沙盒：相乘一瞬间，分解跑不动">
        <p>
          下面左边给两个素数，立刻得到乘积；右边把这个乘积交给最朴素的分解算法（试除法：从 3 开始一个一个试），
          真的在你的浏览器里跑。注意看两边的时间差怎么随位数拉开。
        </p>
        <FactorSandbox />
        <p>
          你刚才感受到的是<b>指数级的不对称</b>。人类目前最好的通用分解算法叫「数域筛法」，比试除法快得多，
          但它的代价仍然随位数急速膨胀。把两边放在一张表里对照：
        </p>
        <ScaleTable />
        <p className="text-sm text-zinc-500">
          表里的操作数是数量级估算，用来感受增长速度，不是精确值。要记住的只有一件事：
          乘法的代价随位数<b>平方</b>增长，分解的代价随位数<b>接近指数</b>增长——中间那道缝，就是全部安全性的来源。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          这类函数叫<b>单向函数</b>：正向便宜，反向昂贵。但只有单向还不够——如果谁都解不开，那加密的人自己也解不开，
          就成了粉碎机而不是保险箱。真正需要的是<b>带陷门的单向函数</b>：
          门只能从外面往里推（任何人都能加密），但握着那把「陷门钥匙」的人可以直接从里面打开。
        </p>
        <p>
          RSA 里的陷门就是<b>那两个素数</b>。所有人都看得到 <TeX math="n" />，
          但只有你知道 <TeX math="n = p \times q" /> 里的 <TeX math="p" /> 和 <TeX math="q" />，
          于是只有你能算出 <TeX math="\varphi(n) = (p-1)(q-1)" />，
          进而算出解密指数 <TeX math="d" />。别人想走同一条路，第一步就卡在分解上。
        </p>
        <p>
          还有一点特别反直觉，但它是现代密码学的地基：<b>算法本身完全公开</b>。
          RSA 的每一行公式、AES 的每一张替换表，都印在标准文件里任人下载。
          安全性一分一毫都不来自「别人不知道我怎么加密」，只来自那个数学难题。这叫<b>柯克霍夫原则</b>。
        </p>
      </Section>

      <Section title="动手操作：亲手跑一遍 RSA">
        <p>
          用真实的、小到能心算的数字走完全流程。默认是教科书里最有名的一组：
          <TeX math="p=53,\ q=61" />。每一步都显示实际数值，最后加密再解密，看它是不是真的回到原文。
        </p>
        <RsaLab />
        <p>
          注意第 4 步：<TeX math="d" /> 是 <TeX math="e" /> 在模 <TeX math="\varphi(n)" /> 下的乘法逆元，
          用扩展欧几里得算出来，代价极低——<b>前提是你知道 φ(n)</b>。
          而知道 <TeX math="\varphi(n)" /> 和知道 <TeX math="p, q" /> 是同一件事：
          有了 <TeX math="n" /> 和 <TeX math="\varphi(n)" />，
          由 <TeX math="p + q = n - \varphi(n) + 1" /> 与 <TeX math="pq = n" /> 解一个二次方程就能把 p、q 挖出来。
          所以「算 φ(n)」不比「分解 n」容易。
        </p>
      </Section>

      <Section title="另一条路：迪菲-赫尔曼密钥交换">
        <p>
          RSA 解决的是「用公钥加密」。而历史上更早出现的想法是：两个人在<b>全公开</b>的信道上聊几句，
          就能各自算出同一个只有他俩知道的数。用颜料来比喻最直观：各自往公开的底色里混一点私有颜色，
          交换混好的颜料，再各自混进自己那份私色——两边得到完全一样的颜色，而旁观者手上只有两桶混合色，
          没法把颜料再分离出来。
        </p>
        <DiffieHellman />
        <p>
          背后的数学是<b>离散对数问题</b>：已知 <TeX math="g" />、<TeX math="p" /> 和{" "}
          <TeX math="g^a \bmod p" />，反求 <TeX math="a" />。
          模 23 这种玩具规模一试就出来，但当 <TeX math="p" /> 有几百位时，同样没人知道快办法。
          今天你访问网站时协商会话密钥用的就是它的椭圆曲线版本，而且每次连接都换一组新的临时私钥——
          这样即使多年后服务器的长期私钥泄露，之前录下的流量也解不开。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="公钥是公开的，那窃听者完全可以把所有可能的明文都用公钥加密一遍，做成一张对照表来反查密文。为什么这没能攻破 RSA？"
          hint="想想 m 的取值范围有多大——但也想想，如果这条消息只可能是「同意」或「拒绝」呢？"
        >
          对 2048 位的 <TeX math="n" />，<TeX math="m" /> 有大约 <TeX math="2^{2048}" /> 种可能，
          这张表宇宙里放不下，所以对随机的长消息确实没威胁。
          <b>但你的直觉完全正确</b>：只要明文空间小，这个攻击就是真的。加密一次投票（同意／拒绝）、
          一个 4 位验证码、一个已知格式的会话密钥，攻击者一试就中。
          这正是为什么真实的 RSA <b>绝不能</b>直接加密原始明文——必须先做随机填充（OAEP）：
          同一条消息每次加密都掺入不同的随机数，密文每次都不一样，对照表就彻底失效了。
          「教科书 RSA」和「能用的 RSA」差的就是这一步。
        </Reveal>
        <Reveal
          question="为什么消息 m 必须小于 n？如果我要发一封 10 KB 的邮件怎么办？"
          hint="模运算下，m 和 m + n 有什么区别？"
        >
          模 <TeX math="n" /> 的世界里 <TeX math="m" /> 和 <TeX math="m+n" /> 是同一个东西，
          解密只能给出 <TeX math="0" /> 到 <TeX math="n-1" /> 之间的那个代表元。超出去的信息在加密的一瞬间就丢了。
          现实中的做法叫<b>混合加密</b>：先随机生成一把 AES 对称密钥（256 位，远小于 n），
          用 RSA 或迪菲-赫尔曼把这把小钥匙安全送过去，正文全部用又快又省的 AES 加密。
          公钥密码在整个体系里其实只干一件事——<b>把对称密钥送到对面</b>。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「公钥密码安全，是因为算法保密」">
          恰恰相反。RSA 的公式写在这一页上，AES 的标准文档谁都能下载，TLS 的每个字节格式都是公开 RFC。
          柯克霍夫原则说：系统的安全性应当<b>只</b>依赖密钥，即使敌人知道系统的一切设计也不能被攻破。
          反例一大把：DVD 的 CSS 加密（40 位私有算法）1999 年被逆向后当场崩盘；
          门禁卡里的 MIFARE Classic 用私有的 Crypto-1 算法，2008 年被公开后几秒就能破。
          「保密的算法」通常意味着它从没经受过公开审查——那才是最危险的状态。
        </Misconception>
        <Misconception wrong="「大数分解已经被证明是困难的」">
          没有。<b>一个下界证明都没有。</b>我们只知道「至今没人找到快算法」，
          这和「不存在快算法」在数学上差了十万八千里。分解问题甚至不像是 NP-完全的
          （它落在 NP 与 co-NP 的交集里，这通常被视为它<b>不太可能</b>是 NP-完全的证据）。
          如果哪天 <TeX math="\mathrm{P} = \mathrm{NP}" />，分解一定落进多项式时间，RSA 当场作废；
          就算 <TeX math="\mathrm{P} \neq \mathrm{NP}" />，也完全可能有人明天就发明出一个快速分解算法。
          我们每天的银行转账，押的是一个<b>没有被证明的猜想</b>——这是现代文明最大胆的一笔赌注。
        </Misconception>
      </Section>

      <Section title="深入一层">
        <p className="font-medium text-zinc-800 dark:text-zinc-200">话题一：为什么绕一圈能回到原文</p>
        <Reveal
          question="e·d ≡ 1 (mod φ(n)) 这一个条件，凭什么就能保证 m^(ed) ≡ m (mod n)？"
          hint="把 ed 写成 1 + kφ(n)，然后回忆欧拉定理：gcd(m, n) = 1 时 m^φ(n) ≡ 1 (mod n)。"
        >
          <p>
            条件 <TeX math="ed \equiv 1 \pmod{\varphi(n)}" /> 的意思就是存在整数{" "}
            <TeX math="k" /> 使得 <TeX math="ed = 1 + k\varphi(n)" />。代进去：
          </p>
          <TeX block math="m^{ed} = m^{1 + k\varphi(n)} = m \cdot \left(m^{\varphi(n)}\right)^{k}" />
          <p>
            欧拉定理说：只要 <TeX math="\gcd(m, n) = 1" />，就有{" "}
            <TeX math="m^{\varphi(n)} \equiv 1 \pmod n" />。于是括号里那一整块塌缩成 1：
          </p>
          <TeX block math="m^{ed} \equiv m \cdot 1^{k} = m \pmod n" />
          <p>
            关键在于：<b>指数是在模 <TeX math="\varphi(n)" /> 的世界里算的，而底数是在模 <TeX math="n" /> 的世界里算的</b>，
            这是两层不同的模。所以想从 <TeX math="e" /> 找到 <TeX math="d" />，
            你必须先拿到通往「指数世界」的入场券 <TeX math="\varphi(n)" />——而它锁在 p、q 里。
            用上面的沙盒验证：e=17, φ=3120 时 d=2753，ed = 46801 = 15×3120 + 1，那个 k 就是 15。
          </p>
        </Reveal>
        <Reveal
          question="欧拉定理要求 gcd(m, n) = 1。可万一这条消息 m 恰好是 p 的倍数呢？RSA 这时候会出错吗？"
          hint="别在模 n 下想，拆成模 p 和模 q 两个世界分别看，最后用中国剩余定理拼回来。"
        >
          <p>
            不会出错——对 <TeX math="0 \le m \lt n" /> 的<b>每一个</b> m 都正确。分开看：
          </p>
          <p>
            <b>模 p 这一侧。</b>若 <TeX math="p \nmid m" />，费马小定理给出{" "}
            <TeX math="m^{p-1} \equiv 1 \pmod p" />，而 <TeX math="(p-1) \mid \varphi(n)" />，
            所以 <TeX math="m^{ed} = m \cdot (m^{p-1})^{k(q-1)} \equiv m \pmod p" />。
            若 <TeX math="p \mid m" />，那么 <TeX math="m \equiv 0" /> 且{" "}
            <TeX math="m^{ed} \equiv 0 \pmod p" />，两边都是 0，同样相等。<b>两种情况都成立。</b>
          </p>
          <p>
            <b>模 q 这一侧</b>完全对称，同样得到 <TeX math="m^{ed} \equiv m \pmod q" />。
          </p>
          <p>
            于是 <TeX math="m^{ed} - m" /> 同时被 p 和 q 整除。因为 p、q 是<b>不同</b>的素数，
            由中国剩余定理（或直接说：互素的两个数都整除它，乘积也整除它）得{" "}
            <TeX math="pq = n" /> 整除 <TeX math="m^{ed} - m" />，即 <TeX math="m^{ed} \equiv m \pmod n" />。
            这也解释了沙盒里的那句警告：一旦 p = q，n 不再是两个不同素数之积，这条推理和 φ 的公式一起垮掉。
          </p>
        </Reveal>

        <p className="font-medium text-zinc-800 dark:text-zinc-200 pt-2">话题二：椭圆曲线与量子威胁</p>
        <Reveal
          question="椭圆曲线密码用 256 位密钥，就能达到 RSA 3072 位的安全强度。凭什么能省这么多？"
          hint="比的不是密钥长度，而是「已知最好的攻击算法有多好」。"
        >
          <p>
            椭圆曲线上可以定义一种「加法」：过 P、Q 作一条直线，它与曲线必定还有第三个交点，
            把这个交点关于 x 轴翻折过去，就定义为 <TeX math="P + Q" />（若 P = Q 就改用切线）。
          </p>
          <EllipticAddition />
          <p>
            这个加法满足结合律和交换律，于是「把 P 自加 a 次」<TeX math="aP" /> 就成了幂运算的类比。
            实际使用时曲线定义在有限域上（坐标是模某个大素数的整数，图像是一堆离散的点，不再是连续曲线），
            难题变成：<b>已知 P 和 aP，求 a</b>——椭圆曲线离散对数问题。
          </p>
          <p>
            差别就在这里：RSA 面对的分解问题有<b>亚指数</b>算法（数域筛法），它利用了整数的乘法结构，
            所以必须把 n 加得很长才能把攻击者的代价推上去。而精心挑选的椭圆曲线上，
            至今只有<b>通用</b>攻击可用（Pollard rho 之类），代价约为群阶的平方根，即{" "}
            <TeX math="2^{128}" /> 步——没有捷径可钻。于是 256 位曲线 ≈ 3072 位 RSA ≈ 128 位安全强度。
            密钥短、签名小、算得快，这就是移动设备和 TLS 早已默认用椭圆曲线的原因。
          </p>
        </Reveal>
        <Reveal
          question="量子计算机会在一夜之间废掉 RSA 吗？现在到底该多担心？"
          hint="分清三件事：算法上行不行、硬件上到没到、以及「现在录下来，以后再解密」。"
        >
          <p>
            <b>算法上：确实致命。</b>1994 年 Shor 给出的量子算法能在<b>多项式时间</b>内分解大整数，
            也能解离散对数。这意味着 RSA、迪菲-赫尔曼、椭圆曲线密码——今天公钥体系的全部三根支柱——
            会被同一把锤子一起打碎。（对称密码如 AES 受影响小得多：Grover 算法只提供平方根加速，把密钥加长一倍即可。）
          </p>
          <p>
            <b>硬件上：还差得很远。</b>要分解一个 2048 位的 n，需要的是数百万个高质量物理量子比特来支撑
            几千个纠错后的逻辑比特，且要维持极长的相干运算。目前公开的量子处理器规模远远不够，
            <b>至今没有任何量子计算机分解过一个有实际意义的 RSA 模数</b>。
            那些「量子破解 RSA」的新闻，仔细读通常是精心构造的玩具实例或退火启发式，不构成通用威胁。
          </p>
          <p>
            <b>但迁移已经开始，而且理由很硬。</b>攻击者可以<b>今天</b>录下你的加密流量，存起来，
            等十几年后有了量子计算机再解密——「先收割，后解密」。任何需要保密二十年的东西（病历、国家机密、
            长期身份凭证）现在就已经暴露了。所以 NIST 在 2024 年正式发布了首批后量子标准
            （基于格问题的 ML-KEM 用于密钥封装、ML-DSA 用于签名，以及基于哈希的 SLH-DSA），
            主流浏览器和服务器已经在用「经典 + 后量子」的混合模式握手：两把锁串起来，
            任何一把还站得住，连接就仍然安全。
          </p>
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              公钥 <TeX math="(n, e) = (3233, 17)" /> 是完全公开的。为什么攻击者不能直接算出私钥{" "}
              <TeX math="d" />？
            </>
          }
          options={[
            {
              text: "因为算 d 需要先知道 φ(n)，而算 φ(n) 和分解 n 一样难",
              correct: true,
              explain:
                "正是如此。有了 φ(n)，扩展欧几里得几步就给出 d；而由 n 和 φ(n) 反过来也能立刻解出 p、q。两件事等价地难。（当然 3233 这么小，秒破，所以真实的 n 有 617 位。）",
            },
            {
              text: "因为 d 的计算方法是保密的",
              correct: false,
              explain:
                "计算方法就写在这一页上，没有任何秘密。柯克霍夫原则：安全性只能依赖密钥，不能依赖算法保密。",
            },
            {
              text: "因为 17 在模 3120 下没有逆元",
              correct: false,
              explain:
                "它有逆元，就是 2753（17 × 2753 = 46801 = 15 × 3120 + 1）。e 与 φ(n) 互质正是选 e 时的要求，逆元必然存在。",
            },
          ]}
        />
        <Quiz
          question="假设明天有人公布了一个能在几秒内分解 2048 位整数的经典算法（不需要量子计算机）。会发生什么？"
          options={[
            {
              text: "把密钥换成 4096 位就能继续用",
              correct: false,
              explain:
                "如果新算法是多项式时间的，加长密钥只是把代价从「几秒」推到「几十秒」，挡不住任何人。加长密钥只对亚指数算法有效。",
            },
            {
              text: "RSA 立刻失效，必须换成基于其他难题的方案",
              correct: true,
              explain:
                "对。RSA 的安全性完全押在分解困难上，这个假设一破，一切都破。这也是为什么密码学界始终在储备基于不同数学难题的备胎（格、哈希、编码、多变量），后量子标准正是这种储备的成果。",
            },
            {
              text: "不影响，因为具体实现的源代码是保密的",
              correct: false,
              explain:
                "OpenSSL 等主流实现全是开源的，任何人都能读。安全性从来不来自代码保密。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          你已经看到，同余不只是竞赛里的技巧，它是一整套数字文明的承重墙：
          模幂建起了 RSA，离散对数撑起了密钥交换，同样的模运算再往前一步就是<b>纠错码</b>——
          让数据在噪声里自己发现并修复错误。而这一页真正的余味在别处：
          RSA 的安全性等价于「分解没有快速算法」，这正是 <b>P vs NP</b> 那一页里问题的一个具体化身。
          有意思的是，密码学恰恰是<b>希望</b>某些问题永远难解的领域——它把「计算困难」这件坏事，
          变成了整个世界赖以运转的好事。
        </p>
      </Section>
    </>
  );
}
