import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

// ── 汉明码 (7,4) 的骨架 ────────────────────────────────
// 位置 1..7 写成二进制：001 010 011 100 101 110 111
// 校验位放在 2 的幂位置 1、2、4；数据位在 3、5、6、7
const POS = [1, 2, 3, 4, 5, 6, 7];
const GROUP_A = [1, 3, 5, 7]; // 二进制末位为 1
const GROUP_B = [2, 3, 6, 7]; // 二进制中间位为 1
const GROUP_C = [4, 5, 6, 7]; // 二进制首位为 1
const NAME: Record<number, string> = {
  1: "p1", 2: "p2", 3: "d1", 4: "p4", 5: "d2", 6: "d3", 7: "d4",
};
// 三圆维恩图里每个位置该待的区域
const VENN: Record<number, { x: number; y: number }> = {
  1: { x: 215, y: 145 },
  2: { x: 455, y: 145 },
  3: { x: 335, y: 152 },
  4: { x: 335, y: 332 },
  5: { x: 286, y: 246 },
  6: { x: 384, y: 246 },
  7: { x: 335, y: 214 },
};

function encode(d: number[]): number[] {
  const c = [0, 0, 0, 0, 0, 0, 0, 0];
  c[3] = d[0]; c[5] = d[1]; c[6] = d[2]; c[7] = d[3];
  c[1] = c[3] ^ c[5] ^ c[7];
  c[2] = c[3] ^ c[6] ^ c[7];
  c[4] = c[5] ^ c[6] ^ c[7];
  return c;
}
const parityOf = (w: number[], g: number[]) => g.reduce((a, i) => a ^ w[i], 0);

/** 一行 7 个小方块，用来并排看「发的 / 收的 / 纠正后」 */
function BitBoxes({ label, bits, mark, tone }: {
  label: string; bits: number[]; mark: number[]; tone: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-16 shrink-0 text-xs text-zinc-500">{label}</span>
      <div className="flex gap-1">
        {POS.map((p) => (
          <span key={p}
            className={`w-7 h-7 rounded-md border flex items-center justify-center font-mono text-sm ${
              mark.includes(p) ? tone
                : "border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300"}`}>
            {bits[p]}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── 沙盒一：汉明码 (7,4) 的维恩图 ─────────────────────
function HammingSandbox() {
  const [data, setData] = useState([1, 0, 1, 1]);
  const [err, setErr] = useState<number[]>([]); // 被人为翻转的位置

  const code = encode(data);
  const recv = code.slice();
  err.forEach((p) => { recv[p] ^= 1; });

  const sA = parityOf(recv, GROUP_A);
  const sB = parityOf(recv, GROUP_B);
  const sC = parityOf(recv, GROUP_C);
  const syn = sC * 4 + sB * 2 + sA; // 症状读成二进制，正是出错位置

  const fixed = recv.slice();
  if (syn > 0) fixed[syn] ^= 1;
  const wrongBits = POS.filter((p) => fixed[p] !== code[p]);

  const toggleErr = (p: number) =>
    setErr((e) => (e.includes(p) ? e.filter((x) => x !== p) : [...e, p]));
  const reset = () => { setData([1, 0, 1, 1]); setErr([]); };

  const circles = [
    { cx: 270, cy: 175, color: "#f472b6", bad: sA, tag: "A", lx: 175, ly: 119 },
    { cx: 400, cy: 175, color: "#34d399", bad: sB, tag: "B", lx: 495, ly: 119 },
    { cx: 335, cy: 290, color: "#38bdf8", bad: sC, tag: "C", lx: 335, ly: 398 },
  ];

  return (
    <VizPanel
      title="汉明码 (7,4)：点任意一位制造传输错误，看它怎么被揪出来"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-zinc-500 text-xs w-16 shrink-0">数据位</span>
            {data.map((b, i) => (
              <button key={i}
                onClick={() => setData((d) => d.map((v, j) => (j === i ? 1 - v : v)))}
                className="px-2.5 py-1 rounded-lg border border-indigo-400/60 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-mono text-xs hover:bg-indigo-500/20 transition-colors">
                d{i + 1} = {b}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setErr([1 + Math.floor(Math.random() * 7)])}
              className="px-3 py-1 rounded-lg border border-rose-400/60 bg-rose-500/10 text-rose-700 dark:text-rose-400 text-xs hover:bg-rose-500/20 transition-colors">
              随机翻转一位
            </button>
            <button onClick={() => setErr([])}
              className="px-3 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              清除所有错误
            </button>
            <span className="text-xs text-zinc-500">也可以直接点维恩图里的圆点</span>
          </div>
          <div className="space-y-1.5 pt-1">
            <BitBoxes label="发出的" bits={code} mark={[]} tone="" />
            <BitBoxes label="收到的" bits={recv} mark={err}
              tone="border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold" />
            <BitBoxes label="纠正后" bits={fixed} mark={syn > 0 ? [syn] : []}
              tone="border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold" />
          </div>
          <p className="text-sm pt-1">
            症状（C B A）={" "}
            <span className="font-mono text-amber-600 dark:text-amber-400">{sC}{sB}{sA}</span>{" "}
            = 十进制 <span className="font-mono">{syn}</span>
            {syn === 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400">
                　三个圈都平衡，没检测到错误。
              </span>
            ) : (
              <span className="text-amber-600 dark:text-amber-400">
                　症状直接报出：错在第 {syn} 位，翻回来即可。
              </span>
            )}
          </p>
          <p className="text-sm">
            {wrongBits.length === 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400">
                ✓ 纠正后与原码字完全一致，信息毫发无损。
              </span>
            ) : (
              <span className="text-rose-600 dark:text-rose-400">
                ✗ 纠错失败：你翻了 {err.length} 位，超出了它的能力。
                纠正结果仍是一个合法码字，却不是原来那个，有 {wrongBits.length}{" "}
                位对不上——错得比不纠还离谱。
              </span>
            )}
          </p>
        </>
      }
    >
      <svg viewBox="140 55 400 385" className="w-full">
        {circles.map((c) => (
          <circle key={c.tag} cx={c.cx} cy={c.cy} r={105} fill={c.color} fillOpacity={0.09}
            stroke={c.bad ? "#fb7185" : c.color} strokeWidth={c.bad ? 4 : 2} />
        ))}
        {circles.map((c) => (
          <g key={`t${c.tag}`}>
            <rect x={c.lx - 36} y={c.ly - 14} width={72} height={26} rx={9}
              fill={c.bad ? "#fb7185" : c.color} fillOpacity={0.2}
              stroke={c.bad ? "#fb7185" : c.color} strokeWidth={1.2} />
            <text x={c.lx} y={c.ly + 4} textAnchor="middle" fontSize={13}
              className="fill-zinc-700 dark:fill-zinc-200">
              {c.tag} {c.bad ? "奇 ✗" : "偶 ✓"}
            </text>
          </g>
        ))}
        {POS.map((p) => {
          const v = VENN[p];
          const flipped = err.includes(p);
          return (
            <g key={p} onClick={() => toggleErr(p)} style={{ cursor: "pointer" }}>
              {syn === p && (
                <circle cx={v.x} cy={v.y} r={25} fill="none" stroke="#facc15" strokeWidth={3} />
              )}
              <circle cx={v.x} cy={v.y} r={17} strokeWidth={1.6}
                className={flipped ? "fill-rose-500 stroke-rose-600"
                  : "fill-white dark:fill-zinc-800 stroke-zinc-400 dark:stroke-zinc-500"} />
              <text x={v.x} y={v.y + 5} textAnchor="middle" fontSize={15} fontFamily="monospace"
                className={flipped ? "fill-white" : "fill-zinc-700 dark:fill-zinc-200"}>
                {recv[p]}
              </text>
              <text x={v.x} y={p === 3 ? v.y - 25 : v.y + 31} textAnchor="middle"
                fontSize={10} className="fill-zinc-500">
                {NAME[p]}·位{p}
              </text>
            </g>
          );
        })}
      </svg>
    </VizPanel>
  );
}

// ── 沙盒二：3 位立方体上的重复码 ───────────────────────
const CUBE = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => ({
  n,
  bits: `${(n >> 2) & 1}${(n >> 1) & 1}${n & 1}`,
  ones: ((n >> 2) & 1) + ((n >> 1) & 1) + (n & 1),
  x: 120 + (n & 1) * 150 + ((n >> 2) & 1) * 70,
  y: 250 - ((n >> 1) & 1) * 150 - ((n >> 2) & 1) * 55,
}));
const EDGES: [number, number][] = [];
for (let i = 0; i < 8; i++) {
  for (let b = 0; b < 3; b++) {
    const j = i ^ (1 << b);
    if (j > i) EDGES.push([i, j]);
  }
}

function CubeSandbox() {
  const [pick, setPick] = useState(3); // 收到 011
  const here = CUBE[pick];
  const near = here.ones <= 1 ? CUBE[0] : CUBE[7];
  const dTo0 = here.ones;
  const dTo7 = 3 - here.ones;

  return (
    <VizPanel
      title="重复码 000 / 111：点任意一个顶点，当作「收到的串」"
      onReset={() => setPick(3)}
      controls={
        <p className="text-sm">
          收到 <span className="font-mono text-amber-600 dark:text-amber-400">{here.bits}</span>
          ：离 <span className="font-mono">000</span> 有 {dTo0} 步，离{" "}
          <span className="font-mono">111</span> 有 {dTo7} 步 → 判成{" "}
          <span className="font-mono text-emerald-600 dark:text-emerald-400">
            {near.bits}
          </span>
          {here.ones === 0 || here.ones === 3 ? (
            <span className="text-zinc-500">（本来就是合法码字，无需改动）</span>
          ) : (
            <span className="text-zinc-500">（改动 {Math.min(dTo0, dTo7)} 位）</span>
          )}
        </p>
      }
    >
      <svg viewBox="40 0 400 300" className="w-full">
        {EDGES.map(([i, j], k) => (
          <line key={k} x1={CUBE[i].x} y1={CUBE[i].y} x2={CUBE[j].x} y2={CUBE[j].y}
            className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.5}
            strokeDasharray={((i ^ j) & 4) !== 0 ? "4 4" : undefined} />
        ))}
        {/* 两个半径 1 的「球」：把 8 个点不重不漏地分完 */}
        {CUBE.map((v) => (
          <circle key={`h${v.n}`} cx={v.x} cy={v.y} r={28} fillOpacity={0.14}
            fill={v.ones <= 1 ? "#34d399" : "#818cf8"} />
        ))}
        {/* 纠正动作：从收到的点连向最近的合法码字 */}
        {here.ones !== 0 && here.ones !== 3 && (
          <line x1={here.x} y1={here.y} x2={near.x} y2={near.y} stroke="#facc15" strokeWidth={3} />
        )}
        {CUBE.map((v) => {
          const legal = v.ones === 0 || v.ones === 3;
          return (
            <g key={v.n} onClick={() => setPick(v.n)} style={{ cursor: "pointer" }}>
              {pick === v.n && (
                <circle cx={v.x} cy={v.y} r={26} fill="none" stroke="#facc15" strokeWidth={3} />
              )}
              <circle cx={v.x} cy={v.y} r={20} strokeWidth={1.6}
                fill={legal ? (v.ones === 0 ? "#34d399" : "#818cf8") : "none"}
                fillOpacity={legal ? 0.85 : 0}
                className={legal ? "" : "fill-white dark:fill-zinc-800 stroke-zinc-400 dark:stroke-zinc-500"} />
              <text x={v.x} y={v.y + 5} textAnchor="middle" fontSize={13} fontFamily="monospace"
                className={legal ? "fill-zinc-900" : "fill-zinc-600 dark:fill-zinc-300"}>
                {v.bits}
              </text>
            </g>
          );
        })}
        <text x={120} y={290} textAnchor="middle" fontSize={11} className="fill-emerald-600 dark:fill-emerald-400">
          合法码字
        </text>
        <text x={340} y={22} textAnchor="middle" fontSize={11} className="fill-indigo-500 dark:fill-indigo-400">
          合法码字
        </text>
      </svg>
    </VizPanel>
  );
}

// ── 小图：球堆积（码字周围的球不许重叠）────────────────
function PackingPicture() {
  const words = [
    { x: 90, y: 70 }, { x: 250, y: 55 }, { x: 400, y: 95 },
    { x: 150, y: 175 }, { x: 330, y: 180 },
  ];
  const dots = [
    [130, 45], [60, 105], [115, 95], [285, 90], [215, 30], [230, 90],
    [370, 60], [435, 130], [415, 55], [120, 200], [180, 145], [190, 205],
    [300, 145], [365, 200], [305, 215], [255, 130], [40, 60], [470, 90],
  ];
  return (
    <svg viewBox="10 10 480 230" className="w-full max-w-2xl mx-auto my-3">
      {words.map((w, i) => (
        <circle key={i} cx={w.x} cy={w.y} r={52} fill="#818cf8" fillOpacity={0.13}
          stroke="#818cf8" strokeWidth={1.2} strokeDasharray="5 4" />
      ))}
      {dots.map((d, i) => (
        <circle key={i} cx={d[0]} cy={d[1]} r={3} className="fill-zinc-400 dark:fill-zinc-500" />
      ))}
      {words.map((w, i) => <circle key={`c${i}`} cx={w.x} cy={w.y} r={6} fill="#facc15" />)}
      <text x={250} y={228} textAnchor="middle" fontSize={12} className="fill-zinc-500">
        黄点是合法码字，虚线球是「离它不超过 t 位」的所有串；球不重叠 = 任何一个串都只属于一个码字
      </text>
    </svg>
  );
}

export default function ErrorCorrectingCodes() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          任何一条真实的信道都会出错：光盘上划一道口子、无线信号撞上一堵墙、
          内存里的一个电子被宇宙射线撞飞。你不能指望「传得更小心一点」——
          错误是物理事实，只能<b>在数学层面把它对付掉</b>。
        </p>
        <p>
          办法出人意料地朴素：<b>发送时故意多带几位</b>。多带的这几位不携带新信息，
          只负责让「合法的消息」在所有可能的比特串里彼此隔得远远的。
          于是接收方收到一个非法串时，只要看它离哪个合法串最近，就能把它认回去。
          1950 年汉明（Richard Hamming）在贝尔实验室被周末自动崩溃的计算机气到，
          发明了第一个真正能<b>定位</b>错误的码。
        </p>
      </Section>

      <Section title="核心沙盒：汉明码 (7,4)">
        <p>
          4 位数据 <TeX math="d_1 d_2 d_3 d_4" /> 放在位置 3、5、6、7；
          三个校验位 <TeX math="p_1 p_2 p_4" /> 放在位置 1、2、4。
          规则只有一条：<b>每个圆圈里的 1 的个数必须是偶数</b>。
          三个校验位的值就是为了凑出这个「偶数」而定的。
        </p>
        <HammingSandbox />
        <p className="text-sm text-zinc-500">
          试试：点圆点翻转任意一位，看哪几个圈变成「奇 ✗」。
          只有 A、C 变红时，错的一定在 A 和 C 的交集里、又不在 B 里——
          那正好只剩一个位置。再试试同时翻两位，看纠错怎么反而帮倒忙。
        </p>
        <p>
          最妙的地方在于：三个圈的检查结果（<b>症状</b>，syndrome）按 C B A 的顺序拼成一个
          三位二进制数，<b>它读出来就是出错位置的编号</b>。000 表示没错，
          <TeX math="101_2 = 5" /> 就表示错在第 5 位。不用搜索、不用比对，直接算出来。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          把每个 7 位串看成一个「点」，一共 <TeX math="2^7 = 128" /> 个点。
          两个串的<b>汉明距离</b>就是它们不同的位数，也就是从一个点走到另一个点最少要翻几位。
          汉明码只把其中 16 个点选为合法码字（<TeX math="2^4 = 16" /> 条消息），
          而且选得极讲究：任意两个码字之间至少相隔 3 步。
        </p>
        <p>
          于是每个码字周围「半径 1 的球」（它自己 + 翻一位得到的 7 个邻居，共 8 个点）
          互不重叠。收到任何一个点，它最多落在一个球里，归属唯一——这就是纠错的全部秘密。
        </p>
        <PackingPicture />
        <p>
          一般结论：<TeX math="d_{\min} \ge 2t + 1" /> 才能纠正 <TeX math="t" /> 位错误。
          码字之间隔得越远，能纠的错越多；但隔得远就意味着合法码字少，
          每次能传的信息也少。<b>纠错能力和传输效率是一对天生的冤家</b>，
          整个编码理论都在这条张力上做文章。
        </p>
      </Section>

      <Section title="动手操作：距离长什么样">
        <p>
          7 维不好画，我们退到 3 维。下面的立方体有 8 个顶点，正好是全部 8 个三位串。
          最笨的纠错码——<b>重复码</b>：想传 0 就发 000，想传 1 就发 111。
          这两个合法码字待在立方体的对角两端，距离 3。
        </p>
        <CubeSandbox />
        <p className="text-sm text-zinc-500">
          试试：点 011。它离 111 只有 1 步、离 000 有 2 步，于是被判成 111——
          可如果发送方原本发的是 000（路上错了 2 位），这一「纠」就把 3 位全弄错了。
          这就是超出纠错能力的样子。
        </p>
        <p>
          注意绿色和蓝色两个球把 8 个顶点<b>不重不漏</b>地分完了：
          <TeX math="2 \times 4 = 8" />。空间一点没浪费，这种码叫<b>完美码</b>。
          汉明码 (7,4) 也是完美的：<TeX math="16 \times 8 = 128 = 2^7" />。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="只加一位奇偶校验位（让整串的 1 的个数为偶数），为什么只能发现错误、不能纠正？"
          hint="第 3 位错和第 5 位错，检查出来的结果分别长什么样？"
        >
          因为症状只有一位，只能取 0 或 1，最多区分两种情况：「有奇数个错」和「看起来没错」。
          第 3 位错和第 5 位错产生的症状<b>完全一样</b>（都是「总数变成奇数」），
          接收方无从判断该改哪一位。<br />
          用距离说更干脆：加一位奇偶位得到的码，最小距离只有 2。
          由 <TeX math="2t+1 \le 2" /> 得 <TeX math="t = 0" />，
          一位错都纠不了——只能检测。要定位错误，症状必须携带足够的信息量：
          7 个可能的出错位置加上「没错」，一共 8 种情况，至少需要 3 位症状。
          汉明码的 3 个校验位，一位都不多。
        </Reveal>
        <Reveal
          question="为什么必须是「最小距离 ≥ 2t+1」才能纠 t 个错？差一点点（比如恰好等于 2t）为什么就不行？"
          hint="假设两个码字距离正好是 2t，想象一个「站在正中间」的串。"
        >
          若两个码字 <TeX math="c_1, c_2" /> 的距离恰好是 <TeX math="2t" />，
          就能构造出一个串 <TeX math="r" />，它离两者都恰好是 <TeX math="t" />
          （在两者不同的 <TeX math="2t" /> 个位置里，挑一半改成 <TeX math="c_2" /> 的样子）。
          接收到 <TeX math="r" /> 时，「发的是 <TeX math="c_1" /> 错了 t 位」和
          「发的是 <TeX math="c_2" /> 错了 t 位」完全等可能，无法判断。<br />
          反过来，若最小距离 <TeX math="\ge 2t+1" />，而实际错误不超过 t 位，
          那么真码字离 <TeX math="r" /> 不超过 t，任何别的码字 <TeX math="c'" /> 由三角不等式
          满足 <TeX math="d(c', r) \ge d(c', c) - d(c, r) \ge (2t+1) - t = t+1 > t" />，
          最近的码字唯一，且一定是原来那个。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「多发几遍不就行了吗，要什么校验位」">
          重复三遍确实能纠一位错，但效率低得吓人。传 4 位数据：
          重复码要发 <b>12 位</b>（效率 1/3），汉明码只要 <b>7 位</b>（效率 4/7 ≈ 0.57），
          两者纠错能力却相同（都是每块纠 1 位）。
          想纠 2 位错时差距更夸张：重复码得发 5 遍（20 位），
          而 BCH 码 (15,7) 用 15 位就能传 7 位数据并纠 2 位错。
          校验位之所以更划算，是因为它让每一位<b>同时参与多个检查</b>，
          信息被复用了，而重复码只是笨拙地抄写。
        </Misconception>
        <Misconception wrong="「有了纠错码，错多少位都能救回来」">
          每个码都有明确的设计上限 <TeX math="t" />。超过之后不是「纠不了」这么客气，
          而是<b>会自信地纠错到另一个码字上</b>，输出一个看起来完全合法、内容却全错的结果。
          上面的立方体演示得很清楚：发 000、路上错成 011（2 位错），
          系统判定它离 111 更近，输出 111——原本只错 2 位，纠完变成 3 位全错。
          现实系统因此常常宁可「检测到超限就报错重传」，也不硬纠。
        </Misconception>
      </Section>

      <Section title="深入一层">
        <p className="font-medium text-zinc-800 dark:text-zinc-200">
          话题一：汉明码为什么<b>恰好</b>能定位错误
        </p>
        <Reveal
          question="校验位为什么非要放在第 1、2、4 位这些 2 的幂位置上？换个地方放不行吗？"
          hint="把 1 到 7 写成三位二进制，看看哪些数的二进制里只有一个 1。"
        >
          先看设计：位置 1..7 写成二进制是 001、010、011、100、101、110、111。
          规定第 k 个校验位负责<b>所有二进制第 k 位为 1 的位置</b>，于是
          <br />
          圈 A（末位=1）= 位置 1,3,5,7；圈 B（中位=1）= 位置 2,3,6,7；圈 C（首位=1）= 位置 4,5,6,7。
          <br />
          而 1、2、4 的二进制分别是 001、010、100，<b>各自只含一个 1</b>——
          这意味着位置 1 只被圈 A 管，位置 2 只被圈 B 管，位置 4 只被圈 C 管。
          于是三个校验方程各自含有一个「专属未知数」，可以直接解出来、互不干扰：
          <TeX math="p_1 = d_1 \oplus d_2 \oplus d_4" />，
          <TeX math="p_2 = d_1 \oplus d_3 \oplus d_4" />，
          <TeX math="p_4 = d_2 \oplus d_3 \oplus d_4" />。
          如果把校验位放在位置 3（二进制 011，同时被 A、B 管），
          两个方程会互相牵扯，就没法这样一步定值了。
        </Reveal>
        <Reveal
          question="为什么三个校验结果拼起来，正好就是出错位置的二进制写法？而且 7 位的空间一点都不浪费？"
          hint="第 i 位出错时，哪些圈的奇偶性会翻转？"
        >
          若第 <TeX math="i" /> 位出错，圈 k 的奇偶性翻转{" "}
          <b>当且仅当</b> 位置 <TeX math="i" /> 属于圈 k，也就是当且仅当{" "}
          <TeX math="i" /> 的二进制第 k 位是 1。所以症状的第 k 位 = <TeX math="i" /> 的第 k 位——
          症状<b>就是</b> <TeX math="i" /> 的二进制表示，一位不差。
          用矩阵说更漂亮：校验矩阵 <TeX math="H" /> 的第 <TeX math="i" /> 列就是数字{" "}
          <TeX math="i" /> 的二进制向量，症状 <TeX math="Hr^{\mathsf T}" /> 恰好等于出错列。
          <br />
          再看空间账：16 个码字，每个周围有一个半径 1 的球，含
          <TeX math="1 + 7 = 8" /> 个点，
          <TeX math="16 \times 8 = 128 = 2^7" />——128 个点被 16 个球<b>严丝合缝</b>地分完，
          一个点都不剩。这达到了<b>汉明界</b>（球堆积界）
          <TeX math="M \cdot \sum_{j=0}^{t}\binom{n}{j} \le 2^n" /> 的等号，
          这样的码称为<b>完美码</b>。完美码极其稀有：除了平凡的重复码和汉明码族，
          就只剩两个格雷（Golay）码。
        </Reveal>

        <p className="font-medium text-zinc-800 dark:text-zinc-200 pt-2">
          话题二：香农定理——知道好码存在，却造不出来
        </p>
        <Reveal
          question="香农 1948 年的信道编码定理说了什么？为什么它当年既让人狂喜又让人绝望？"
          hint="定理保证的是「存在」，可它是怎么证出这个存在的？"
        >
          定理说：每条信道有一个<b>容量</b> <TeX math="C = \max_{p(x)} I(X;Y)" />，
          只要传输速率 <TeX math="R < C" />，就<b>存在</b>编码方案，把错误率压到任意接近 0；
          而 <TeX math="R > C" /> 时错误率必然不趋于 0。
          （二元对称信道的容量是 <TeX math="C = 1 - H(p)" />，
          <TeX math="H" /> 是二元熵函数。）
          <br />
          狂喜的是：在此之前人人以为「想更可靠就必须更慢」，
          而香农证明可靠性和速率<b>不是连续的交换关系</b>——只要没越过 C，
          可靠性可以白拿。绝望的是他的证法：
          <b>随机地</b>生成一大堆码，算出它们的<b>平均</b>错误率很小，
          于是断定至少存在一个码不比平均差。这个论证不告诉你那个好码长什么样，
          也不告诉你怎么在合理时间内译码。
        </Reveal>
        <Reveal
          question="「存在一个好东西」和「我能造出这个好东西」，差距有多大？"
          hint="从 1948 到真正逼近容量，人类花了多久？"
        >
          差了将近半个世纪。香农 1948 年给出目标，此后几十年里实用码
          （汉明码、里德-所罗门码、卷积码）离容量始终有一段明显的距离。
          转折点是 1993 年的 <b>Turbo 码</b>和被埋没三十年后于 1990 年代重新发现的{" "}
          <b>LDPC 码</b>（Gallager 1963 年的博士论文），它们靠迭代译码逼近容量到零点几分贝；
          2008 年 Arıkan 的<b>极化码</b>更是第一个被严格证明能达到容量、且有明确构造的码，
          如今用在 5G 控制信道里。
          <br />
          这正是<b>存在性证明与构造性证明</b>差别的绝佳实例：
          和奥数里「用抽屉原理证明一定存在两个同余的数，却指不出是哪两个」、
          「用极端原理证明最大元存在，却算不出它」是同一回事。
          存在性论证往往便宜又强大，但要把东西拿在手上，是另一场几十年的仗。
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              用上面的汉明码 (7,4) 规则，接收方收到 7 位{" "}
              <span className="font-mono">0110111</span>（第 1 位到第 7 位），
              已知最多错一位。错的是第几位？
            </>
          }
          options={[
            {
              text: "第 3 位",
              correct: false,
              explain:
                "如果错在第 3 位，圈 A 和圈 B 都会失衡、圈 C 平衡，症状会是 011=3。但这里圈 B 是平衡的，对不上。",
            },
            {
              text: "第 5 位",
              correct: true,
              explain:
                "圈 A{1,3,5,7} 上的位是 0,1,1,1，三个 1 → 奇，A=1；圈 B{2,3,6,7} 是 1,1,1,1，四个 1 → 偶，B=0；圈 C{4,5,6,7} 是 0,1,1,1 → 奇，C=1。症状 CBA=101₂=5，错在第 5 位。翻回去得 0110011，正是数据 d=1011 的码字。",
            },
            {
              text: "没有出错",
              correct: false,
              explain:
                "只有三个圈全部平衡（症状 000）才说明没检测到错误。这里 A 和 C 都是奇数，肯定出了问题。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              某个码的最小汉明距离是 5。它最多能<b>纠正</b>几位错误？
            </>
          }
          options={[
            {
              text: "2 位",
              correct: true,
              explain:
                "由 d ≥ 2t+1 得 5 ≥ 2t+1，即 t ≤ 2。每个码字周围半径 2 的球互不重叠，所以最多 2 位错还能唯一还原。顺带一提，它能「检测」到 4 位错误——因为 4 位错不可能刚好落到另一个码字上。",
            },
            {
              text: "4 位",
              correct: false,
              explain:
                "4 是它能检测的位数上限，不是能纠正的。错了 3 位时就可能离另一个码字更近，纠过去就错了。",
            },
            {
              text: "5 位",
              correct: false,
              explain:
                "错 5 位有可能正好把一个码字变成另一个合法码字，接收方连「出错了」都察觉不到，更谈不上纠正。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          纠错码是信息论最实用的一面：二维码用的是<b>里德-所罗门码</b>，
          最高纠错等级下大约 30% 的码字被遮住仍能扫出来，所以中间挖个洞放 logo 完全没问题；
          CD 用交叉交织的里德-所罗门码对付划痕；旅行者号从太阳系边缘发回的照片，
          靠的是格雷码和里德-所罗门码扛过几十亿公里的噪声。
          再往前走，同一套「距离 / 冗余」的思路会通向<b>公钥密码</b>
          （McEliece 密码系统的安全性正是建立在「一般线性码的译码是 NP 难的」上），
          也会通向计算复杂性里的 <b>P vs NP</b>：译码的难与易，本身就是一道复杂性问题。
        </p>
      </Section>
    </>
  );
}
