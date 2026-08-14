import { useEffect, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

// ── 坐标系与绘图工具 ─────────────────────────────────
const W = 440;
const H = 320;
const XMIN = -5;
const XMAX = 5;
const YMIN = -4;
const YMAX = 4;
const toX = (x: number) => ((x - XMIN) / (XMAX - XMIN)) * W;
const toY = (y: number) => ((YMAX - y) / (YMAX - YMIN)) * H;

type BaseKey = "parabola" | "sine" | "abs";
const BASES: Record<BaseKey, { label: string; tex: string; fn: (x: number) => number }> = {
  parabola: { label: "x²", tex: "x^2", fn: (x) => x * x },
  sine: { label: "sin x", tex: "\\sin x", fn: Math.sin },
  abs: { label: "|x|", tex: "|x|", fn: Math.abs },
};

function curvePath(fn: (x: number) => number): string {
  let d = "";
  let pen = false;
  for (let x = XMIN; x <= XMAX + 1e-9; x += 0.05) {
    const y = fn(x);
    if (!Number.isFinite(y) || Math.abs(y) > 30) {
      pen = false;
      continue;
    }
    d += `${pen ? "L" : "M"}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`;
    pen = true;
  }
  return d;
}

/** 网格 + 坐标轴（深浅双主题可读） */
function Axes2D() {
  const vLines = [-4, -3, -2, -1, 1, 2, 3, 4];
  const hLines = [-3, -2, -1, 1, 2, 3];
  return (
    <g>
      {vLines.map((x) => (
        <line key={`v${x}`} x1={toX(x)} y1={0} x2={toX(x)} y2={H} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={1} />
      ))}
      {hLines.map((y) => (
        <line key={`h${y}`} x1={0} y1={toY(y)} x2={W} y2={toY(y)} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={1} />
      ))}
      <line x1={0} y1={toY(0)} x2={W} y2={toY(0)} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.5} />
      <line x1={toX(0)} y1={0} x2={toX(0)} y2={H} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1.5} />
      {[-4, -2, 2, 4].map((x) => (
        <text key={`tx${x}`} x={toX(x)} y={toY(0) + 14} textAnchor="middle" className="fill-zinc-500 text-[10px] font-mono">{x}</text>
      ))}
      {[-2, 2].map((y) => (
        <text key={`ty${y}`} x={toX(0) + 6} y={toY(y) + 3} className="fill-zinc-500 text-[10px] font-mono">{y}</text>
      ))}
    </g>
  );
}

function fmtFormula(a: number, b: number, c: number, d: number): string {
  const s = (v: number) => v.toFixed(1).replace(/\.0$/, "");
  const inner = `${s(d)}\\,(x ${a >= 0 ? "+" : "-"} ${s(Math.abs(a))})`;
  return `y = ${s(c)} \\cdot f\\big(${inner}\\big) ${b >= 0 ? "+" : "-"} ${s(Math.abs(b))}`;
}

// ── 沙盒一：四个旋钮 ─────────────────────────────────
function TransformSandbox() {
  const [base, setBase] = useState<BaseKey>("parabola");
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [c, setC] = useState(1);
  const [d, setD] = useState(1);
  const [tracking, setTracking] = useState(false);
  const [t, setT] = useState(0);
  const raf = useRef(0);
  const last = useRef(0);

  useEffect(() => {
    if (!tracking) return;
    const step = (now: number) => {
      if (last.current) setT((v) => (v + (now - last.current) / 4000) % 1);
      last.current = now;
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf.current);
      last.current = 0;
    };
  }, [tracking]);

  const reset = () => {
    setA(0); setB(0); setC(1); setD(1); setTracking(false); setT(0);
  };

  const f = BASES[base].fn;
  const g = (x: number) => c * f(d * (x + a)) + b;

  // 同值追踪：基函数在 x0 处的值，出现在新图像的 x0/d − a 处
  const x0 = -2 + 4 * t;
  const y0 = f(x0);
  const tx = Math.abs(d) > 0.1 ? x0 / d - a : null;
  const ty = c * y0 + b;

  return (
    <VizPanel
      title="调四个旋钮，看图像怎么动（虚线是原函数 f）"
      onReset={reset}
      controls={
        <>
          <div className="flex items-center gap-2 text-sm">
            <span className="w-24 shrink-0 text-zinc-600 dark:text-zinc-400">基函数 f</span>
            {(Object.keys(BASES) as BaseKey[]).map((k) => (
              <button
                key={k}
                onClick={() => setBase(k)}
                className={`px-3 py-1 rounded-lg border text-sm transition-colors ${
                  base === k
                    ? "border-indigo-400 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                    : "border-zinc-200 dark:border-zinc-700 hover:border-indigo-400"
                }`}
              >
                {BASES[k].label}
              </button>
            ))}
            <button
              onClick={() => setTracking((v) => !v)}
              className="ml-auto px-3 py-1 rounded-lg border border-amber-400/60 bg-amber-500/10 text-amber-700 dark:text-amber-400 text-sm hover:bg-amber-500/20 transition-colors"
            >
              {tracking ? "⏸ 停止追踪" : "▶ 同值追踪"}
            </button>
          </div>
          <Slider label="a · 左右平移" value={a} min={-3} max={3} step={0.1} onChange={setA} format={(v) => v.toFixed(1)} />
          <Slider label="b · 上下平移" value={b} min={-3} max={3} step={0.1} onChange={setB} format={(v) => v.toFixed(1)} />
          <Slider label="c · 纵向伸缩" value={c} min={-2} max={2} step={0.1} onChange={setC} format={(v) => v.toFixed(1)} />
          <Slider label="d · 横向伸缩" value={d} min={-3} max={3} step={0.1} onChange={setD} format={(v) => v.toFixed(1)} />
        </>
      }
    >
      <div className="p-3">
        <div className="text-center text-sm mb-1">
          <TeX math={fmtFormula(a, b, c, d)} />
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
          <Axes2D />
          <path d={curvePath(f)} fill="none" stroke="#818cf8" strokeWidth={2} strokeDasharray="6 5" opacity={0.75} />
          <path d={curvePath(g)} fill="none" stroke="#facc15" strokeWidth={2.5} />
          {tracking && Math.abs(y0) < 5 && (
            <g>
              {tx !== null && Math.abs(ty) < 5 && (
                <line x1={toX(x0)} y1={toY(y0)} x2={toX(tx)} y2={toY(ty)} stroke="#f472b6" strokeWidth={1.5} strokeDasharray="4 4" />
              )}
              <circle cx={toX(x0)} cy={toY(y0)} r={6} fill="#818cf8" />
              {tx !== null && Math.abs(ty) < 5 && <circle cx={toX(tx)} cy={toY(ty)} r={6} fill="#facc15" />}
              <text x={toX(x0)} y={toY(y0) - 10} textAnchor="middle" className="fill-zinc-500 text-[10px] font-mono">
                f({x0.toFixed(1)})
              </text>
            </g>
          )}
        </svg>
        {tracking && (
          <p className="text-xs text-center text-pink-500 dark:text-pink-400 mt-1">
            粉色虚线连着「同一个函数值」：它在原曲线的 x = {x0.toFixed(1)}，在新曲线却搬到了 x = {tx === null ? "—" : tx.toFixed(1)}
          </p>
        )}
      </div>
    </VizPanel>
  );
}

// ── 沙盒二：对准目标曲线 ─────────────────────────────
interface Level {
  name: string;
  base: BaseKey;
  target: { a: number; b: number; c: number; d: number };
  hint: string;
}
const LEVELS: Level[] = [
  { name: "关卡 1", base: "parabola", target: { a: 2, b: 1, c: 1, d: 1 }, hint: "只用平移就够了" },
  { name: "关卡 2", base: "sine", target: { a: 0, b: 0, c: 2, d: 2 }, hint: "波浪更高、更密了——两个伸缩旋钮" },
  { name: "关卡 3", base: "abs", target: { a: -1, b: -2, c: 1.5, d: 1 }, hint: "V 形搬了家，还变陡了" },
];

function MatchGame() {
  const [li, setLi] = useState(0);
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [c, setC] = useState(1);
  const [d, setD] = useState(1);
  const reset = () => { setA(0); setB(0); setC(1); setD(1); };
  const pick = (i: number) => { setLi(i); reset(); };

  const lv = LEVELS[li];
  const f = BASES[lv.base].fn;
  const user = (x: number) => c * f(d * (x + a)) + b;
  const goal = (x: number) => lv.target.c * f(lv.target.d * (x + lv.target.a)) + lv.target.b;

  let maxDiff = 0;
  for (let x = -4; x <= 4; x += 0.25) maxDiff = Math.max(maxDiff, Math.abs(user(x) - goal(x)));
  const matched = maxDiff < 0.2;

  return (
    <VizPanel
      title="把黄色实线对准绿色目标虚线"
      onReset={reset}
      controls={
        <>
          <div className="flex items-center gap-2 text-sm">
            {LEVELS.map((l, i) => (
              <button
                key={l.name}
                onClick={() => pick(i)}
                className={`px-3 py-1 rounded-lg border transition-colors ${
                  li === i
                    ? "border-emerald-400 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "border-zinc-200 dark:border-zinc-700 hover:border-emerald-400"
                }`}
              >
                {l.name}
              </button>
            ))}
            <span className="text-xs text-zinc-500 ml-2">基函数：{BASES[lv.base].label} · 提示：{lv.hint}</span>
          </div>
          <Slider label="a · 左右平移" value={a} min={-3} max={3} step={0.5} onChange={setA} format={(v) => v.toFixed(1)} />
          <Slider label="b · 上下平移" value={b} min={-3} max={3} step={0.5} onChange={setB} format={(v) => v.toFixed(1)} />
          <Slider label="c · 纵向伸缩" value={c} min={-3} max={3} step={0.5} onChange={setC} format={(v) => v.toFixed(1)} />
          <Slider label="d · 横向伸缩" value={d} min={0.5} max={3} step={0.5} onChange={setD} format={(v) => v.toFixed(1)} />
        </>
      }
    >
      <div className="p-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
          <Axes2D />
          <path d={curvePath(goal)} fill="none" stroke="#34d399" strokeWidth={2.5} strokeDasharray="7 5" opacity={0.9} />
          <path d={curvePath(user)} fill="none" stroke="#facc15" strokeWidth={2.5} />
        </svg>
        <p className={`text-center text-sm mt-1 font-medium ${matched ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400"}`}>
          {matched ? "🎉 对上了！（参数不唯一也算——只要曲线重合，就是同一个函数）" : "还没对齐，继续调……"}
        </p>
      </div>
    </VizPanel>
  );
}

// ── 页面正文 ─────────────────────────────────────────
export default function FunctionTransform() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          高中会遇到一大family的函数：<TeX math="y=(x-3)^2+1" />、<TeX math="y=2\sin(2x)" />、
          <TeX math="y=\frac{1}{2}|x+1|" />……如果每个都当新函数从头研究，学不完。
          好消息是：它们都只是几个「基础款」经过<b>平移和伸缩</b>加工出来的。
        </p>
        <p>
          掌握四个旋钮——左右移、上下移、竖着拉、横着压——你就能看着式子直接在脑子里「放电影」，
          不用一个点一个点地描图像。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：四个旋钮">
        <p>
          虚线是原函数 <TeX math="f" />，黄色实线是 <TeX math="y = c\cdot f\big(d(x+a)\big)+b" />。
          每次只动一个滑块，盯住图像的反应。
        </p>
        <TransformSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 a 调到 2——图像明明是 <TeX math="f(x+2)" />，为什么往<b>左</b>跑？点「▶ 同值追踪」，
          看同一个函数值的 x 是怎么搬家的。再试试 c 调成 −1，图像发生了什么？
        </p>
      </Section>

      <Section icon="💡" title="关键直觉：动 x 的都是反的">
        <p>
          <b>写在括号外面的（b、c），改的是输出 y</b>：算完 f 再加 b、再乘 c，图像就老老实实向上移、竖着拉——顺着直觉走。
        </p>
        <p>
          <b>写在括号里面的（a、d），改的是输入 x</b>——这就反直觉了。
          <TeX math="f(x+2)" /> 的意思是：「我先替你把 x 加 2，再去查 f」。
          原来要走到 <TeX math="x=5" /> 才能查到的值，现在站在 <TeX math="x=3" /> 就提前查到了。
          <b>每个值都提前 2 格报到，整条曲线就向左搬了 2</b>。
          同理 <TeX math="f(2x)" />：输入被预先放大 2 倍，你只要走一半的路，所以图像横向<b>压缩</b>到一半，而不是拉宽。
        </p>
        <p>
          一句话记住：<b>括号里的操作，图像做它的「逆操作」</b>。+a 向左，×d 压缩为 1/d。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：对准目标">
        <p>
          反过来玩：给你一条绿色目标曲线，你来当「变换工程师」，把黄色实线调到和它重合。
        </p>
        <MatchGame />
        <p className="text-sm text-zinc-500">
          试试：关卡 3 里，<TeX math="c=1.5, d=1" /> 能过关，<TeX math="c=0.5, d=3" /> 居然也能——想想为什么
          <TeX math="|x|" /> 会有这种「多解」？
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="y = f(2x + 4) 是把 f 先横向压缩一半再左移 4，还是先左移再压缩？两种顺序结果一样吗？"
          hint="把式子改写成 f(2(x+2)) 再看。"
        >
          <p>
            两种顺序结果<b>不一样</b>，所以必须说清楚。<TeX math="f(2x+4) = f\big(2(x+2)\big)" />，
            标准读法是：先把 <TeX math="f" /> 横向压缩为一半得到 <TeX math="f(2x)" />，再把它左移 2（不是 4！）。
            如果你想「先平移」，那得先左移 4 得到 <TeX math="f(x+4)" />，再压缩得 <TeX math="f(2x+4)" />——顺序不同，平移量也不同。
            这正是很多人算错的地方：<b>横向平移量要看提出系数之后括号里的数</b>。
          </p>
        </Reveal>
        <Reveal
          question="为什么纵向的 b、c 那么「听话」，横向的 a、d 却「反着来」？根源上它们差在哪？"
          hint="b、c 作用在 f 算完之后；a、d 作用在 f 算之前。"
        >
          <p>
            纵向操作发生在<b>输出端</b>：y 已经算出来了，加多少、乘多少，图像就直接跟着动，方向一致。
            横向操作发生在<b>输入端</b>：它抢在 f 之前把你的 x 改掉了。图像要维持「同样的输出」，
            x 就得反向补偿——你偷偷帮我 +2，我就得站到左边 2 格去抵消。
            输入端的修改总是被「反着」看到，这个道理以后在复合函数、反函数里还会反复出现。
          </p>
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「f(x+2) 里是加号，所以图像向右（正方向）移动」">
          反例摆在眼前：<TeX math="f(x)=x^2" /> 的最低点在 <TeX math="x=0" />；
          而 <TeX math="f(x+2)=(x+2)^2" /> 的最低点在 <TeX math="x=-2" />——在<b>左边</b>。
          原因：新函数在 <TeX math="x=-2" /> 处才凑出「老函数在 0 的输入」。
          括号里 +2，图像左移 2；括号里 −2，图像才右移 2。
        </Misconception>
        <Misconception wrong="「f(2x) 是把图像横向拉宽 2 倍」">
          拿 <TeX math="\sin x" /> 检验：<TeX math="\sin 2x" /> 的周期是 <TeX math="\pi" />，
          只有原来的<b>一半</b>——波形被<b>压密</b>了，不是拉宽。
          输入乘 2 等于「快进 2 倍」，同样的风景挤进一半的路程。
          想拉宽 2 倍，应该写 <TeX math="f\big(\tfrac{x}{2}\big)" />。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              把 <TeX math="y=\sin x" /> 变成 <TeX math="y=\sin(x-\frac{\pi}{2})" />，图像怎么动？
            </>
          }
          options={[
            { text: "向右移 π/2", correct: true, explain: "括号里是 −π/2，图像做逆操作：向右移 π/2。移完你会发现它和 −cos x 重合——这是 sin 与 cos 的亲戚关系。" },
            { text: "向左移 π/2", correct: false, explain: "向左对应括号里 +π/2。记住：括号里的符号和移动方向相反。" },
            { text: "向下移 π/2", correct: false, explain: "上下移动的量写在括号外面（…+b），这里改的是括号里的输入。" },
          ]}
        />
        <Quiz
          question={
            <>
              <TeX math="y=f(x)" /> 图像上有个点 <TeX math="(6, 5)" />。变换成 <TeX math="y=f(3x)" /> 后，对应的点在哪？
            </>
          }
          options={[
            { text: "(18, 5)", correct: false, explain: "这是「拉宽 3 倍」的想法。f(3x) 是压缩：x 会变小，不是变大。" },
            { text: "(2, 5)", correct: true, explain: "要让 3x = 6，只需 x = 2。横坐标缩为 1/3，纵坐标不变——整条曲线向 y 轴挤压。" },
            { text: "(6, 15)", correct: false, explain: "纵坐标乘 3 对应的是 3f(x)（写在外面），不是 f(3x)（写在里面）。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          这四个旋钮马上就要在<b>三角函数</b>里大显身手：<TeX math="y=A\sin(\omega x+\varphi)+k" />
          里的振幅、频率、相位、中线，正是 c、d、a、b 换了名字。往远处看，「改输入 vs 改输出」的对比，
          也是理解复合函数与反函数的第一把钥匙。
        </p>
      </Section>
    </>
  );
}
