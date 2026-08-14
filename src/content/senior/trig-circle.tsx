import { useEffect, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

const TAU = Math.PI * 2;

// ── 沙盒一：转圈 + 展开 sin 曲线 ─────────────────────
function CircleUnroll() {
  const [theta, setTheta] = useState(Math.PI / 3);
  const [playing, setPlaying] = useState(false);
  const raf = useRef(0);
  const last = useRef(0);

  useEffect(() => {
    if (!playing) return;
    const step = (now: number) => {
      if (last.current) {
        const dt = (now - last.current) / 1000;
        setTheta((v) => (v + dt * 0.9) % (2 * TAU));
      }
      last.current = now;
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf.current);
      last.current = 0;
    };
  }, [playing]);

  const reset = () => {
    setPlaying(false);
    setTheta(Math.PI / 3);
  };

  // 布局：左圆 + 右曲线，共用一张 SVG 才能画「同高连线」
  const CX = 130, CY = 150, R = 90;      // 单位圆
  const GX0 = 280, GX1 = 700;            // 曲线区横向范围（θ: 0 → 4π）
  const gx = (th: number) => GX0 + (th / (2 * TAU)) * (GX1 - GX0);
  const gy = (v: number) => CY - v * R;

  const px = CX + R * Math.cos(theta);
  const py = CY - R * Math.sin(theta);

  let curve = "";
  for (let th = 0; th <= theta + 1e-9; th += 0.02) {
    curve += `${curve ? "L" : "M"}${gx(th).toFixed(1)},${gy(Math.sin(th)).toFixed(1)}`;
  }

  const piTicks = [
    { th: Math.PI, label: "π" },
    { th: TAU, label: "2π" },
    { th: 3 * Math.PI, label: "3π" },
    { th: 2 * TAU, label: "4π" },
  ];

  return (
    <VizPanel
      title="点 P 绕圆转动，右边同步记录它的高度"
      onReset={reset}
      controls={
        <>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPlaying((v) => !v)}
              className="px-3 py-1 rounded-lg border border-amber-400/60 bg-amber-500/10 text-amber-700 dark:text-amber-400 text-sm hover:bg-amber-500/20 transition-colors"
            >
              {playing ? "⏸ 暂停" : "▶ 匀速转动"}
            </button>
            <span className="text-xs text-zinc-500">
              sin θ = <span className="text-pink-500 font-mono">{Math.sin(theta).toFixed(3)}</span>
              　cos θ = <span className="text-sky-500 font-mono">{Math.cos(theta).toFixed(3)}</span>
            </span>
          </div>
          <Slider label="角度 θ" value={theta} min={0} max={2 * TAU} step={0.01} onChange={(v) => { setPlaying(false); setTheta(v); }} format={(v) => `${(v / Math.PI).toFixed(2)}π`} />
        </>
      }
    >
      <svg viewBox="0 0 720 300" className="w-full">
        {/* 圆的坐标轴 */}
        <line x1={CX - R - 18} y1={CY} x2={CX + R + 18} y2={CY} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
        <line x1={CX} y1={CY - R - 18} x2={CX} y2={CY + R + 18} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
        <circle cx={CX} cy={CY} r={R} fill="none" className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.5} />
        {/* 半径 */}
        <line x1={CX} y1={CY} x2={px} y2={py} className="stroke-zinc-500 dark:stroke-zinc-400" strokeWidth={1.5} />
        {/* 投影虚线 */}
        <line x1={px} y1={py} x2={px} y2={CY} stroke="#f472b6" strokeWidth={1} strokeDasharray="3 3" opacity={0.6} />
        <line x1={px} y1={py} x2={CX} y2={py} stroke="#38bdf8" strokeWidth={1} strokeDasharray="3 3" opacity={0.6} />
        {/* cos：x 轴上的影子；sin：y 轴上的影子 */}
        <line x1={CX} y1={CY} x2={px} y2={CY} stroke="#38bdf8" strokeWidth={4} strokeLinecap="round" />
        <line x1={CX} y1={CY} x2={CX} y2={py} stroke="#f472b6" strokeWidth={4} strokeLinecap="round" />
        <text x={(CX + px) / 2} y={CY + 16} textAnchor="middle" className="fill-sky-500 text-[11px] font-mono">cos θ</text>
        <text x={CX - 8} y={(CY + py) / 2} textAnchor="end" className="fill-pink-500 text-[11px] font-mono">sin θ</text>
        <circle cx={px} cy={py} r={6} fill="#facc15" />
        <text x={px + 10} y={py - 8} className="fill-yellow-500 text-[11px] font-bold">P</text>

        {/* 曲线区坐标轴 */}
        <line x1={GX0} y1={CY} x2={GX1 + 10} y2={CY} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
        <line x1={GX0} y1={CY - R - 12} x2={GX0} y2={CY + R + 12} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
        {piTicks.map((t) => (
          <g key={t.label}>
            <line x1={gx(t.th)} y1={CY - 3} x2={gx(t.th)} y2={CY + 3} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} />
            <text x={gx(t.th)} y={CY + 16} textAnchor="middle" className="fill-zinc-500 text-[10px] font-mono">{t.label}</text>
          </g>
        ))}
        <text x={GX0 - 6} y={gy(1) + 3} textAnchor="end" className="fill-zinc-500 text-[10px] font-mono">1</text>
        <text x={GX0 - 6} y={gy(-1) + 3} textAnchor="end" className="fill-zinc-500 text-[10px] font-mono">−1</text>

        {/* 已画出的 sin 曲线 */}
        <path d={curve} fill="none" stroke="#f472b6" strokeWidth={2.5} />
        {/* 同高连线：圆上的高度 = 曲线上的高度 */}
        <line x1={px} y1={py} x2={gx(theta)} y2={gy(Math.sin(theta))} stroke="#f472b6" strokeWidth={1.2} strokeDasharray="5 4" opacity={0.7} />
        <circle cx={gx(theta)} cy={gy(Math.sin(theta))} r={5} fill="#facc15" />
        <text x={GX1 - 40} y={28} className="fill-pink-500 text-[11px] font-mono">y = sin θ</text>
      </svg>
    </VizPanel>
  );
}

// ── 沙盒二：勾股恒等式 ───────────────────────────────
function IdentitySandbox() {
  const [theta, setTheta] = useState(0.9);
  const reset = () => setTheta(0.9);

  const CX = 110, CY = 125, R = 90;
  const px = CX + R * Math.cos(theta);
  const py = CY - R * Math.sin(theta);
  const c2 = Math.cos(theta) ** 2;
  const s2 = Math.sin(theta) ** 2;

  const BAR_X = 260, BAR_W = 180, BAR_Y = 96, BAR_H = 26;

  return (
    <VizPanel
      title="两个影子的平方和，永远是 1"
      onReset={reset}
      controls={
        <Slider label="角度 θ" value={theta} min={0} max={TAU} step={0.01} onChange={setTheta} format={(v) => `${(v / Math.PI).toFixed(2)}π`} />
      }
    >
      <svg viewBox="0 0 480 250" className="w-full">
        <line x1={CX - R - 12} y1={CY} x2={CX + R + 12} y2={CY} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
        <line x1={CX} y1={CY - R - 12} x2={CX} y2={CY + R + 12} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} />
        <circle cx={CX} cy={CY} r={R} fill="none" className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.5} />
        {/* 直角三角形：横边 cos，竖边 sin，斜边 = 半径 = 1 */}
        <polygon points={`${CX},${CY} ${px},${CY} ${px},${py}`} fill="#818cf8" opacity={0.15} />
        <line x1={CX} y1={CY} x2={px} y2={CY} stroke="#38bdf8" strokeWidth={4} strokeLinecap="round" />
        <line x1={px} y1={CY} x2={px} y2={py} stroke="#f472b6" strokeWidth={4} strokeLinecap="round" />
        <line x1={CX} y1={CY} x2={px} y2={py} stroke="#facc15" strokeWidth={2.5} />
        <circle cx={px} cy={py} r={5} fill="#facc15" />
        <text x={(CX + px) / 2} y={CY + (Math.sin(theta) >= 0 ? 16 : -8)} textAnchor="middle" className="fill-sky-500 text-[11px] font-mono">cos θ</text>
        <text x={px + (Math.cos(theta) >= 0 ? 8 : -8)} y={(CY + py) / 2 + 3} textAnchor={Math.cos(theta) >= 0 ? "start" : "end"} className="fill-pink-500 text-[11px] font-mono">sin θ</text>
        <text x={(CX + px) / 2 - 12} y={(CY + py) / 2 - 6} className="fill-yellow-500 text-[11px] font-mono">1</text>

        {/* 平方和条：两段拼起来永远填满 */}
        <text x={BAR_X} y={BAR_Y - 34} className="fill-zinc-500 text-[12px]">cos²θ + sin²θ</text>
        <rect x={BAR_X} y={BAR_Y} width={BAR_W} height={BAR_H} fill="none" className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={1} />
        <rect x={BAR_X} y={BAR_Y} width={BAR_W * c2} height={BAR_H} fill="#38bdf8" opacity={0.85} />
        <rect x={BAR_X + BAR_W * c2} y={BAR_Y} width={BAR_W * s2} height={BAR_H} fill="#f472b6" opacity={0.85} />
        <text x={BAR_X} y={BAR_Y + BAR_H + 20} className="fill-sky-500 text-[11px] font-mono">cos²θ = {c2.toFixed(3)}</text>
        <text x={BAR_X} y={BAR_Y + BAR_H + 38} className="fill-pink-500 text-[11px] font-mono">sin²θ = {s2.toFixed(3)}</text>
        <text x={BAR_X} y={BAR_Y + BAR_H + 58} className="fill-emerald-500 text-[12px] font-mono font-bold">和 = {(c2 + s2).toFixed(3)}</text>
      </svg>
    </VizPanel>
  );
}

// ── 页面正文 ─────────────────────────────────────────
export default function TrigCircle() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          初中的 sin、cos 被关在直角三角形里，角度最多到 90°。可现实世界里到处是<b>转圈和振荡</b>：
          摩天轮、交流电、声波、四季气温……这些运动的角度会一直转下去，还会「转回来」。
          三角形装不下它们。
        </p>
        <p>
          于是换一个家：让 sin、cos 住到<b>单位圆</b>上。一个点绕圆转，它的影子自然地上下、左右摆动——
          这两个影子，就是 sin 和 cos 的真身。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：转圈时的影子记录仪">
        <p>
          左边：点 P 在半径为 1 的圆上，转过的角是 θ。它落在 y 轴上的影子（粉色）是{" "}
          <TeX math="\sin\theta" />，落在 x 轴上的影子（蓝色）是 <TeX math="\cos\theta" />。
          右边：把 P 的<b>高度</b>随 θ 的变化记录下来——这条曲线就是 <TeX math="y=\sin\theta" />。
        </p>
        <CircleUnroll />
        <p className="text-sm text-zinc-500">
          试试：点「▶ 匀速转动」，盯住那条粉色虚线——圆上的高度和曲线上的高度<b>始终一样</b>。
          sin 曲线不是什么神秘波形，它就是转圈时高度随时间的流水账。再把 θ 拖过 2π，看曲线怎么「复读」。
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          <b>sin θ 就是「转到角 θ 时的高度」，cos θ 就是「横向位置」</b>。
          一旦这样想，很多背诵项都变成了「看图说话」：
          sin 的正负？看 P 在 x 轴上方还是下方。sin 最大是 1？影子不可能伸出半径为 1 的圆。
          周期是 2π？转满一圈回到原地，影子当然从头再来。
        </p>
        <p>
          再看 cos：它是横向影子，而横向影子不过是「提前 π/2 的高度」——把 P 逆时针退回四分之一圈，
          高度就变成现在的横向位置。所以 <TeX math="\cos\theta=\sin\big(\theta+\tfrac{\pi}{2}\big)" />：
          cos 曲线只是 sin 曲线左移 π/2，正好接上上一页的函数平移。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：勾股恒等式的样子">
        <p>
          两个影子和半径围成一个直角三角形：横边 <TeX math="\cos\theta" />、竖边 <TeX math="\sin\theta" />、
          斜边是半径，长度永远是 1。勾股定理立刻给出：
        </p>
        <TeX block math="\sin^2\theta + \cos^2\theta = 1" />
        <IdentitySandbox />
        <p className="text-sm text-zinc-500">
          试试：拖动 θ，右边的蓝条和粉条此消彼长，但拼起来永远恰好填满——平方和纹丝不动地等于 1。
          θ 转到第二、三象限时，影子变负了，平方和为什么不受影响？
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="不用计算器，怎么从圆上直接看出 sin 150° 的值？"
          hint="150° 的点和 30° 的点，高度有什么关系？"
        >
          <p>
            150° 的点在第二象限，它和 30° 的点关于 y 轴<b>对称</b>——左右位置相反，但<b>高度相同</b>。
            所以 <TeX math="\sin 150^\circ=\sin 30^\circ=\tfrac{1}{2}" />。
            所有「诱导公式」都是这类对称：不用背 sin(180°−θ)=sin θ 这串符号，
            只要在圆上找到对称的两个点，答案自己浮现。
          </p>
        </Reveal>
        <Reveal
          question="如果 P 转得快一倍（角度用 2θ），记录出来的高度曲线会变成什么样？"
          hint="想想上一页的 f(2x)。"
        >
          <p>
            曲线变成 <TeX math="y=\sin 2\theta" />：同样的波形被<b>横向压缩一半</b>，周期从 2π 变成 π。
            转得快 → 波形密，这正是「频率」的含义。收音机调频、音高的高低，本质都是在调这个「转圈的快慢」。
            函数变换的 d 旋钮，在这里有了物理身份。
          </p>
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「sin 是对边比斜边，所以角度必须小于 90°，sin 也不可能是负数」">
          「对边比斜边」只是 sin 在 0°~90° 之间的<b>特例</b>。真正的定义是圆上的高度：
          转到 210° 时，P 在 x 轴下方，高度是负的，所以 <TeX math="\sin 210^\circ=-\tfrac{1}{2}" />，
          完全合法。三角形定义是港湾，单位圆定义才是大海——前者是后者的一小段。
        </Misconception>
        <Misconception wrong="「sin²θ + cos²θ = 1 是一条要背的公式」">
          它不是新知识，就是<b>勾股定理本身</b>：直角边² + 直角边² = 斜边²，而这个三角形的斜边是半径 1。
          反例检验：如果有人告诉你某个角满足 sin θ = 0.8 且 cos θ = 0.7，你应该立刻起疑——
          0.64 + 0.49 = 1.13 ≠ 1，这样的点根本不在单位圆上，这样的角不存在。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              点 P 转到 θ = π（半圈）时，(<TeX math="\cos\theta" />, <TeX math="\sin\theta" />) 是多少？
            </>
          }
          options={[
            { text: "(−1, 0)", correct: true, explain: "半圈后 P 落在圆的最左端：横向位置 −1，高度 0。所以 cos π = −1，sin π = 0。" },
            { text: "(0, −1)", correct: false, explain: "(0, −1) 是最底端，那是转 3π/2（四分之三圈）的位置。" },
            { text: "(1, 0)", correct: false, explain: "(1, 0) 是出发点 θ = 0。转半圈应该到正对面。" },
          ]}
        />
        <Quiz
          question={
            <>
              已知 <TeX math="\sin\theta=\tfrac{3}{5}" /> 且 θ 在第二象限，<TeX math="\cos\theta" /> 是多少？
            </>
          }
          options={[
            { text: "4/5", correct: false, explain: "大小对了，符号不对：第二象限的点在 y 轴左边，横向影子是负的。" },
            { text: "−4/5", correct: true, explain: "勾股恒等式给出 cos²θ = 1 − 9/25 = 16/25；第二象限横向为负，取 −4/5。恒等式给大小，圆上的位置给符号。" },
            { text: "2/5", correct: false, explain: "1 − 3/5 = 2/5 是直接相减，但恒等式说的是平方和为 1，不是和为 1。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          「转圈 → 波形」这座桥通向很远的地方：物理里的简谐振动和交流电、音乐里的音高与和声，
          都是 <TeX math="A\sin(\omega t+\varphi)" /> 的舞台——而这正是上一页四个变换旋钮的实战。
          再往后，大学里的傅里叶分析会告诉你：<b>任何复杂的波，都能拆成一堆转圈的影子之和</b>。
        </p>
      </Section>
    </>
  );
}
