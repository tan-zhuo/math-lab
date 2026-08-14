import { useEffect, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 数轴坐标映射：数值 v → SVG 的 x 坐标 */
const X0 = 420;
const UNIT = 38;
const sx = (v: number) => X0 + v * UNIT;
const AXIS_Y = 110;

const smooth = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

/** 公用：画一条 -10 到 10 的数轴（刻度 + 标签 + 原点强调） */
function Axis() {
  const ticks = [];
  for (let v = -10; v <= 10; v++) ticks.push(v);
  return (
    <g>
      <line
        x1={sx(-10.6)}
        y1={AXIS_Y}
        x2={sx(10.6)}
        y2={AXIS_Y}
        className="stroke-zinc-400 dark:stroke-zinc-500"
        strokeWidth={2}
      />
      {/* 右端箭头：数轴有方向 */}
      <path
        d={`M ${sx(10.6)} ${AXIS_Y} l -10 -5 v 10 z`}
        className="fill-zinc-400 dark:fill-zinc-500"
      />
      {ticks.map((v) => (
        <g key={v}>
          <line
            x1={sx(v)}
            y1={AXIS_Y - (v === 0 ? 8 : 5)}
            x2={sx(v)}
            y2={AXIS_Y + (v === 0 ? 8 : 5)}
            className={
              v === 0
                ? "stroke-indigo-400"
                : "stroke-zinc-400 dark:stroke-zinc-500"
            }
            strokeWidth={v === 0 ? 2.5 : 1.5}
          />
          {v % 2 === 0 && (
            <text
              x={sx(v)}
              y={AXIS_Y + 24}
              textAnchor="middle"
              className={`text-[13px] font-mono ${
                v === 0
                  ? "fill-indigo-500 dark:fill-indigo-400"
                  : "fill-zinc-500 dark:fill-zinc-400"
              }`}
            >
              {v}
            </text>
          )}
        </g>
      ))}
    </g>
  );
}

/** 沙盒一：小球跳格子演示 a + b */
function JumpSandbox() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(-5);
  const [t, setT] = useState<number | null>(null); // 动画已进行的毫秒数
  const raf = useRef(0);

  const T1 = 900; // 第一跳（0 → a）
  const PAUSE = 350;
  const T2 = 340; // 每一小步
  const n = Math.abs(b);
  const sgn = Math.sign(b);
  const total = T1 + PAUSE + n * T2 + 100;

  const play = () => {
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const step = (now: number) => {
      const el = now - start;
      setT(el);
      if (el < total) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const changeA = (v: number) => { setA(v); setT(null); };
  const changeB = (v: number) => { setB(v); setT(null); };
  const reset = () => { cancelAnimationFrame(raf.current); setA(3); setB(-5); setT(null); };

  // 由时间算出小球的位置和跳起高度
  let pos = 0;
  let hop = 0;
  if (t !== null) {
    if (t < T1) {
      pos = a * smooth(t / T1);
      hop = 46 * Math.sin(Math.PI * (t / T1));
    } else if (t < T1 + PAUSE) {
      pos = a;
    } else {
      const t2 = t - T1 - PAUSE;
      const k = Math.floor(t2 / T2);
      if (k >= n) {
        pos = a + b;
      } else {
        const u = (t2 % T2) / T2;
        pos = a + sgn * (k + smooth(u));
        hop = 24 * Math.sin(Math.PI * u);
      }
    }
  }
  const done = t !== null && t >= total;

  // 路线预览：0→a 的大弧，之后 |b| 个单位小弧
  const bArcs = [];
  for (let k = 0; k < n; k++) {
    const from = a + sgn * k;
    const to = a + sgn * (k + 1);
    bArcs.push(
      <path
        key={k}
        d={`M ${sx(from)} ${AXIS_Y - 9} Q ${sx((from + to) / 2)} ${AXIS_Y - 46} ${sx(to)} ${AXIS_Y - 9}`}
        fill="none"
        stroke="#f472b6"
        strokeWidth={1.5}
        strokeDasharray="4 3"
        opacity={0.75}
      />
    );
  }
  const bStr = b < 0 ? `(${b})` : `${b}`;

  return (
    <VizPanel
      title="小球跳格子：先跳到 a，再跳 b 步"
      onReset={reset}
      controls={
        <>
          <Slider label="a（第一跳）" value={a} min={-10} max={10} step={1} onChange={changeA} />
          <Slider label="b（第二跳）" value={b} min={-10} max={10} step={1} onChange={changeB} />
          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={play}
              className="text-sm px-4 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/25 transition-colors font-medium"
            >
              ▶ 播放
            </button>
            <span className="text-sm font-mono text-zinc-600 dark:text-zinc-400">
              {a} + {bStr} = {done ? a + b : "?"}
            </span>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 840 150" className="w-full select-none">
        <Axis />
        {/* 路线预览 */}
        <path
          d={`M ${sx(0)} ${AXIS_Y - 9} Q ${sx(a / 2)} ${AXIS_Y - 92} ${sx(a)} ${AXIS_Y - 9}`}
          fill="none"
          stroke="#38bdf8"
          strokeWidth={1.5}
          strokeDasharray="5 4"
          opacity={0.75}
        />
        {bArcs}
        {/* 目的地标记 */}
        <line x1={sx(a)} y1={AXIS_Y - 8} x2={sx(a)} y2={AXIS_Y + 8} stroke="#38bdf8" strokeWidth={2.5} />
        <text x={sx(a)} y={AXIS_Y - 14} textAnchor="middle" className="text-[12px] font-mono" fill="#38bdf8">
          a
        </text>
        {done && (
          <text x={sx(a + b)} y={AXIS_Y + 42} textAnchor="middle" className="text-[14px] font-mono font-bold" fill="#34d399">
            {a + b}
          </text>
        )}
        {/* 小球 */}
        <circle
          cx={sx(pos)}
          cy={AXIS_Y - 10 - hop}
          r={9}
          fill="#facc15"
          className="stroke-amber-600/60"
          strokeWidth={1.5}
        />
      </svg>
    </VizPanel>
  );
}

/** 沙盒二：绝对值与相反数 */
function AbsSandbox() {
  const [x, setX] = useState(4);
  const reset = () => setX(4);
  const ax = Math.abs(x);

  return (
    <VizPanel
      title="x 与 −x：原点两侧的双胞胎"
      onReset={reset}
      controls={
        <Slider label="x" value={x} min={-8} max={8} step={0.5} onChange={setX} format={(v) => v.toFixed(1)} />
      }
    >
      <svg viewBox="0 0 840 150" className="w-full select-none">
        <Axis />
        {/* 两段到原点的距离：等长，一上一下 */}
        {x !== 0 && (
          <>
            <line x1={sx(0)} y1={AXIS_Y - 34} x2={sx(x)} y2={AXIS_Y - 34} stroke="#facc15" strokeWidth={5} strokeLinecap="round" />
            <line x1={sx(0)} y1={AXIS_Y - 52} x2={sx(-x)} y2={AXIS_Y - 52} stroke="#38bdf8" strokeWidth={5} strokeLinecap="round" />
            <text x={sx(x / 2)} y={AXIS_Y - 42} textAnchor="middle" className="text-[12px] font-mono" fill="#facc15">
              距离 {ax.toFixed(1)}
            </text>
            <text x={sx(-x / 2)} y={AXIS_Y - 60} textAnchor="middle" className="text-[12px] font-mono" fill="#38bdf8">
              距离 {ax.toFixed(1)}
            </text>
          </>
        )}
        <circle cx={sx(x)} cy={AXIS_Y} r={8} fill="#facc15" />
        <text x={sx(x)} y={AXIS_Y + 42} textAnchor="middle" className="text-[13px] font-mono font-bold" fill="#facc15">
          x = {x.toFixed(1)}
        </text>
        {x !== 0 && (
          <>
            <circle cx={sx(-x)} cy={AXIS_Y} r={8} fill="#38bdf8" />
            <text x={sx(-x)} y={AXIS_Y - 14} textAnchor="middle" className="text-[13px] font-mono font-bold" fill="#38bdf8">
              −x = {(-x).toFixed(1)}
            </text>
          </>
        )}
        <text x={sx(0)} y={30} textAnchor="middle" className="text-[14px] font-mono fill-emerald-500">
          |x| = {ax.toFixed(1)}
        </text>
      </svg>
    </VizPanel>
  );
}

export default function NumberLine() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          小学的数都是「有多少个」：3 个苹果、半张披萨。可是温度会降到零下，电梯会开到地下二层，
          账户里的钱会变成「欠 5 块」——这些光靠「个数」装不下。数学的办法很干脆：
          <b>画一条有方向的直线，给每个数分配一个位置</b>。0 坐中间，右边住正数，左边住负数。
        </p>
        <p>
          位置一旦排好，奇妙的事情就发生了：<b>加减法不再是「算个数」，而是「在线上走路」</b>。
          加正数向右走，加负数向左走——一个曾经要死记的规则，变成了能看见的动作。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：加法就是走路">
        <p>
          下面的小球演示 <TeX math="a + b" />：先从 0 一步跳到 <TeX math="a" />
          ，再一格一格地跳 <TeX math="b" /> 步。<b>b 是负数时，小球就朝左跳</b>
          ——这不是新规定，只是「负数住在左边」的自然结果。
        </p>
        <JumpSandbox />
        <p className="text-sm text-zinc-500">
          试试：a=3、b=−5，播放一遍，小球落在哪？再把 a 和 b 对调成 a=−5、b=3，落点变了吗？
          最后让 b=−a，看看小球是不是总回到 0。
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          在数轴上，<b>每个数有两个身份</b>：一个是「位置」（3 就是右边第 3 格那个点），
          一个是「移动指令」（+3 就是向右走 3 格，−5 就是向左走 5 格）。
          算 <TeX math="3 + (-5)" /> 时，3 是起点，−5 是指令：从 3 向左走 5 格，落在 −2。
          「减去一个数」和「加上它的相反数」是同一次移动，所以{" "}
          <TeX math="3 - 5" /> 和 <TeX math="3 + (-5)" /> 答案一样。
        </p>
        <p>
          「谁大谁小」也变简单了：<b>越靠右越大</b>。所以 <TeX math="-2 > -7" />
          ——别看 7 比 2 大，−7 住得更靠左，反而更小。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：绝对值与相反数">
        <p>
          把 x 和 −x 同时标在数轴上：它们永远在原点两侧对称的位置，像照镜子。
          <b>绝对值 <TeX math="|x|" /> 就是 x 到原点的距离</b>——距离没有方向，所以绝对值从不为负。
        </p>
        <AbsSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 x 拉到 −6，−x 跑到了哪里？黄蓝两段距离一样长吗？再把 x 拉到 0，双胞胎去哪了？
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="x 是负数时，−x 是正数还是负数？"
          hint="别盯着负号猜，去沙盒里把 x 拉到 −6，看 −x 标在哪一侧。"
        >
          是<b>正数</b>。−x 的意思不是「负的数」，而是「x 的相反数」：x 在左边时，
          它的镜像 −x 就在右边。比如 x = −6 时 −x = 6。所以看到 −x 别急着下结论，
          它的正负完全取决于 x 自己在哪一侧。
        </Reveal>
        <Reveal
          question="为什么 5 − 8 在小学「不够减」，到了数轴上却随便减？"
          hint="把 5 − 8 翻译成走路：从 5 出发，向左走 8 格。"
        >
          小学的减法是「拿走」：5 个苹果拿走 8 个，确实拿不出来。但数轴上的减法是
          <b>向左走</b>：从 5 出发向左走 8 格，路过 0 继续走，落在 −3。
          数轴把 0 左边的空间补齐了，走路就永远不会「走不了」。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「绝对值就是把负号去掉」">
          这个口诀对负数碰巧管用，但会让你在 <TeX math="|-x|" /> 这类式子上栽跟头：
          若 x = −3，「去掉负号」会让人误以为 <TeX math="|-x|" /> 就是 x，
          其实 <TeX math="|-x| = |3| = 3 = -x" />。记住本质：<b>绝对值是到原点的距离</b>，
          距离只问「多远」，不问「哪边」。
        </Misconception>
        <Misconception wrong="「−7 比 −2 大，因为 7 比 2 大」">
          比大小看的是<b>位置</b>，不是数字的「块头」。−7 在 −2 的左边，所以{" "}
          <TeX math="-7 < -2" />。生活里也一样：零下 7 度比零下 2 度<b>更冷</b>，
          欠 7 块钱比欠 2 块钱<b>更穷</b>。负数的世界里，「块头」越大反而越小。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              计算 <TeX math="-4 + 7" />，用「走路」来想，答案是？
            </>
          }
          options={[
            { text: "3", correct: true, explain: "从 −4 出发向右走 7 格：4 格走回 0，剩下 3 格走到 3。" },
            { text: "−11", correct: false, explain: "−11 是从 −4 向左走 7 格的结果，那算的是 −4 − 7。加正数要向右走。" },
            { text: "11", correct: false, explain: "11 是 4+7，把起点 −4 的负号弄丢了。起点在 0 的左边 4 格处。" },
          ]}
        />
        <Quiz
          question={
            <>
              满足 <TeX math="|x| = 5" /> 的 x 有几个？
            </>
          }
          options={[
            { text: "1 个，就是 5", correct: false, explain: "别忘了原点的另一侧：−5 到原点的距离也是 5。" },
            { text: "2 个，5 和 −5", correct: true, explain: "「到原点距离为 5」的点，左右各有一个。绝对值方程经常有两个解，就是这个原因。" },
            { text: "无数个", correct: false, explain: "距离恰好等于 5 的位置只有两处；|x| ≤ 5 那样的不等式才对应一整段。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          数轴是一切「数形结合」的起点：下一个概念「方程就是天平」里，解出来的 x
          就落在这条线上的某个位置；再往后，两条数轴垂直一搭，就成了坐标系，
          一次函数的图像会在那里等你。
        </p>
      </Section>
    </>
  );
}
