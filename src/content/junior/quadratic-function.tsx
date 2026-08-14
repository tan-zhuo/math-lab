import { useEffect, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：a、b、c 三个滑块，实时画抛物线 + 顶点 + 对称轴 */
function ParabolaSandbox() {
  const [a, setA] = useState(0.8);
  const [b, setB] = useState(-1.6);
  const [c, setC] = useState(-1);
  const reset = () => { setA(0.8); setB(-1.6); setC(-1); };

  // 坐标映射：数学 (-7..7) → SVG
  const mx = (v: number) => 280 + v * 28;
  const my = (v: number) => 210 - v * 28;

  const grid = [];
  for (let v = -7; v <= 7; v++) {
    grid.push(
      <line key={`v${v}`} x1={mx(v)} y1={my(-7)} x2={mx(v)} y2={my(7)}
        className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"}
        strokeWidth={v === 0 ? 1.8 : 1} />,
      <line key={`h${v}`} x1={mx(-7)} y1={my(v)} x2={mx(7)} y2={my(v)}
        className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"}
        strokeWidth={v === 0 ? 1.8 : 1} />
    );
  }

  const isLine = Math.abs(a) < 1e-9;
  const f = (x: number) => a * x * x + b * x + c;
  // 采样画曲线（a=0 时自然退化成直线）
  let d = "";
  for (let x = -7.3; x <= 7.31; x += 0.1) {
    d += `${d === "" ? "M" : "L"}${mx(x).toFixed(1)},${my(f(x)).toFixed(1)}`;
  }
  // 顶点与对称轴
  const vx = isLine ? 0 : -b / (2 * a);
  const vy = isLine ? 0 : c - (b * b) / (4 * a);

  const sign = (v: number) => (v >= 0 ? "+" : "−");

  return (
    <VizPanel
      title="拖动 a、b、c，看抛物线怎么变形"
      onReset={reset}
      controls={
        <>
          <Slider label="a（开口）" value={a} min={-2} max={2} step={0.1} onChange={setA} format={(v) => v.toFixed(1)} />
          <Slider label="b" value={b} min={-6} max={6} step={0.5} onChange={setB} format={(v) => v.toFixed(1)} />
          <Slider label="c（高低）" value={c} min={-5} max={5} step={0.5} onChange={setC} format={(v) => v.toFixed(1)} />
          <div className="text-sm font-mono text-zinc-600 dark:text-zinc-400 pt-1">
            y = {a.toFixed(1)}x² {sign(b)} {Math.abs(b).toFixed(1)}x {sign(c)} {Math.abs(c).toFixed(1)}
            {!isLine && (
              <span className="ml-4 text-amber-600 dark:text-amber-400">
                顶点 ({vx.toFixed(1)}, {vy.toFixed(1)})
              </span>
            )}
          </div>
        </>
      }
    >
      <svg viewBox="0 0 560 420" className="w-full select-none">
        <clipPath id="qf-clip">
          <rect x={mx(-7)} y={my(7)} width={mx(7) - mx(-7)} height={my(-7) - my(7)} />
        </clipPath>
        {grid}
        <text x={mx(7) - 14} y={my(0) - 8} className="text-[13px] fill-zinc-500">x</text>
        <text x={mx(0) + 8} y={my(7) + 14} className="text-[13px] fill-zinc-500">y</text>
        <g clipPath="url(#qf-clip)">
          {/* 对称轴（虚线） */}
          {!isLine && Math.abs(vx) <= 7 && (
            <>
              <line x1={mx(vx)} y1={my(-7)} x2={mx(vx)} y2={my(7)}
                stroke="#f472b6" strokeWidth={1.8} strokeDasharray="7 5" />
              <text x={mx(vx) + 6} y={my(-6.4)} className="text-[12px] font-mono" fill="#f472b6">
                x = {vx.toFixed(1)}
              </text>
            </>
          )}
          {/* 曲线本体 */}
          <path d={d} fill="none" stroke={isLine ? "#38bdf8" : "#818cf8"} strokeWidth={3} strokeLinecap="round" />
          {/* 顶点 */}
          {!isLine && (
            <>
              <circle cx={mx(vx)} cy={my(vy)} r={7} fill="#facc15" />
              <text x={mx(vx)} y={my(vy) + (a > 0 ? 24 : -14)} textAnchor="middle"
                className="text-[13px] font-mono font-bold" fill="#facc15">
                ({vx.toFixed(1)}, {vy.toFixed(1)})
              </text>
            </>
          )}
        </g>
      </svg>
      {isLine && (
        <div className="mx-4 mb-3 px-3 py-2 rounded-lg bg-sky-500/15 text-sky-700 dark:text-sky-300 text-sm">
          注意这一刻：a = 0，平方项消失了！抛物线「拉直」成了一次函数 y = {b.toFixed(1)}x {sign(c)} {Math.abs(c).toFixed(1)}。
          再把 a 往另一边滑一点点，开口就翻了个方向。
        </div>
      )}
    </VizPanel>
  );
}

/** 沙盒二：投篮/抛球动画 —— 抛出去的东西都走抛物线 */
function ProjectileSandbox() {
  const [v, setV] = useState(14); // 出手速度 m/s
  const [deg, setDeg] = useState(45); // 出手角度
  const [t, setT] = useState<number | null>(null); // 物理时间
  const raf = useRef(0);
  const g = 9.8;
  const SLOW = 2.4; // 慢放倍率

  const th = (deg * Math.PI) / 180;
  const T = (2 * v * Math.sin(th)) / g; // 落地总时长
  const range = (v * v * Math.sin(2 * th)) / g; // 落点距离
  const hMax = (v * v * Math.sin(th) * Math.sin(th)) / (2 * g); // 最高点

  const play = () => {
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const step = (now: number) => {
      const el = (now - start) / 1000 / SLOW;
      setT(Math.min(el, T));
      if (el < T) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const stop = () => { cancelAnimationFrame(raf.current); setT(null); };
  const reset = () => { stop(); setV(14); setDeg(45); };

  // 世界坐标 (米) → SVG，横纵同比例，抛物线才不骗人
  const s = 11.8;
  const mx = (x: number) => 24 + x * s;
  const my = (y: number) => 280 - y * s;

  // 轨迹预览
  let d = "";
  for (let x = 0; x <= range + 1e-6; x += range / 60) {
    const y = Math.tan(th) * x - (g * x * x) / (2 * v * v * Math.cos(th) * Math.cos(th));
    d += `${d === "" ? "M" : "L"}${mx(x).toFixed(1)},${my(Math.max(y, 0)).toFixed(1)}`;
  }
  // 小球当前位置
  const bt = t ?? 0;
  const bx = v * Math.cos(th) * bt;
  const by = Math.max(v * Math.sin(th) * bt - 0.5 * g * bt * bt, 0);
  const landed = t !== null && t >= T - 1e-9;

  return (
    <VizPanel
      title="抛一个小球：调速度和角度，看它落在哪"
      onReset={reset}
      controls={
        <>
          <Slider label="出手速度" value={v} min={8} max={20} step={0.5}
            onChange={(nv) => { stop(); setV(nv); }} format={(x) => `${x.toFixed(1)} 米/秒`} />
          <Slider label="出手角度" value={deg} min={15} max={75} step={1}
            onChange={(nd) => { stop(); setDeg(nd); }} format={(x) => `${x}°`} />
          <button
            onClick={play}
            className="text-sm px-4 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/25 transition-colors font-medium"
          >
            ▶ 抛出去（慢动作）
          </button>
        </>
      }
    >
      <svg viewBox="0 0 560 310" className="w-full select-none">
        {/* 地面 */}
        <line x1={10} y1={280} x2={550} y2={280} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={2} />
        {/* 出手方向箭头 */}
        <line x1={mx(0)} y1={my(0)} x2={mx(2.6 * Math.cos(th))} y2={my(2.6 * Math.sin(th))}
          stroke="#34d399" strokeWidth={2.5} strokeLinecap="round" />
        <text x={mx(3.2 * Math.cos(th)) + 2} y={my(3.2 * Math.sin(th))} className="text-[12px] font-mono" fill="#34d399">
          {deg}°
        </text>
        {/* 轨迹（虚线预览） */}
        <path d={d} fill="none" stroke="#818cf8" strokeWidth={2} strokeDasharray="5 5" opacity={0.8} />
        {/* 最高点标记 */}
        <circle cx={mx(range / 2)} cy={my(hMax)} r={3.5} fill="#f472b6" />
        <text x={mx(range / 2)} y={my(hMax) - 9} textAnchor="middle" className="text-[11px] font-mono" fill="#f472b6">
          最高 {hMax.toFixed(1)} 米
        </text>
        {/* 落点 */}
        <circle cx={mx(range)} cy={280} r={5} fill="#facc15" />
        <text x={Math.min(mx(range), 500)} y={300} textAnchor="middle" className="text-[12px] font-mono" fill="#facc15">
          落点 {range.toFixed(1)} 米
        </text>
        {/* 小球 */}
        <circle cx={mx(bx)} cy={my(by)} r={9} fill="#fb923c" className="stroke-orange-700/50" strokeWidth={1.5} />
        {landed && (
          <text x={mx(bx)} y={my(by) - 16} textAnchor="middle" className="text-[12px] font-mono font-bold" fill="#fb923c">
            落地！
          </text>
        )}
      </svg>
    </VizPanel>
  );
}

/** 沙盒三：对称性 —— 在抛物线上取一点，镜子里立刻有一个伙伴 */
function MirrorSandbox() {
  const [px, setPx] = useState(3.4);
  const reset = () => setPx(3.4);

  // 固定抛物线 y = 0.5(x-1)² − 2，对称轴 x = 1
  const A = 0.5, H = 1, K = -2;
  const f = (x: number) => A * (x - H) * (x - H) + K;
  const qx = 2 * H - px; // 镜像点

  const mx = (v: number) => 280 + (v - 1) * 40;
  const my = (v: number) => 250 - v * 26;

  let d = "";
  for (let x = -5.4; x <= 7.41; x += 0.1) {
    d += `${d === "" ? "M" : "L"}${mx(x).toFixed(1)},${my(f(x)).toFixed(1)}`;
  }

  return (
    <VizPanel
      title="拖动黄点，看镜子另一边的粉点"
      onReset={reset}
      controls={
        <>
          <Slider label="黄点位置" value={px} min={-3.5} max={5.5} step={0.1} onChange={setPx} format={(v) => `x=${v.toFixed(1)}`} />
          <div className="text-sm font-mono text-zinc-600 dark:text-zinc-400">
            黄点到对称轴 {Math.abs(px - H).toFixed(1)} 格 ＝ 粉点到对称轴 {Math.abs(qx - H).toFixed(1)} 格，
            两点一样高：y = {f(px).toFixed(2)}
          </div>
        </>
      }
    >
      <svg viewBox="0 0 560 340" className="w-full select-none">
        <clipPath id="qf-mirror-clip"><rect x={20} y={8} width={520} height={324} /></clipPath>
        {/* 坐标轴 */}
        <line x1={20} y1={my(0)} x2={540} y2={my(0)} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.5} />
        <line x1={mx(0)} y1={12} x2={mx(0)} y2={330} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.5} />
        <g clipPath="url(#qf-mirror-clip)">
          {/* 对称轴：镜子 */}
          <line x1={mx(H)} y1={12} x2={mx(H)} y2={330} stroke="#f472b6" strokeWidth={1.8} strokeDasharray="7 5" />
          <text x={mx(H) + 7} y={26} className="text-[12px] font-mono" fill="#f472b6">对称轴 x = 1</text>
          <path d={d} fill="none" stroke="#818cf8" strokeWidth={3} strokeLinecap="round" />
          {/* 两点之间的水平连线 */}
          <line x1={mx(px)} y1={my(f(px))} x2={mx(qx)} y2={my(f(qx))}
            stroke="#facc15" strokeWidth={1.5} strokeDasharray="4 4" opacity={0.8} />
          {/* 顶点 */}
          <circle cx={mx(H)} cy={my(K)} r={4} fill="#f472b6" />
          {/* 黄点与镜像粉点 */}
          <circle cx={mx(px)} cy={my(f(px))} r={8} fill="#facc15" />
          <circle cx={mx(qx)} cy={my(f(qx))} r={8} fill="#f472b6" opacity={0.9} />
          <text x={mx(px)} y={my(f(px)) - 13} textAnchor="middle" className="text-[12px] font-mono font-bold" fill="#facc15">
            ({px.toFixed(1)}, {f(px).toFixed(1)})
          </text>
          <text x={mx(qx)} y={my(f(qx)) + 24} textAnchor="middle" className="text-[12px] font-mono font-bold" fill="#f472b6">
            镜像 ({qx.toFixed(1)}, {f(qx).toFixed(1)})
          </text>
        </g>
      </svg>
    </VizPanel>
  );
}

export default function QuadraticFunction() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          一次函数的世界里一切都是匀速的：坡度定了就永远不变。可现实偏偏喜欢「变节奏」——
          抛出去的篮球先升后降，刹车的距离随速度越涨越快，围一块地的面积随边长先增后减。
          这些故事里都藏着一个<b>转折点</b>：先怎样、到某处、再反过来。直线讲不了带转折的故事。
        </p>
        <p>
          最简单的「变节奏」，就是让 x 自己乘自己。于是有了二次函数{" "}
          <TeX math="y = ax^2 + bx + c" />
          ——它的图像是一条抛物线，天生自带一个最高点（或最低点），还左右对称。
        </p>
      </Section>

      <Section title="核心沙盒：a 管开口，顶点是心脏">
        <p>
          下面就是 <TeX math="y = ax^2 + bx + c" />。黄色的点是<b>顶点</b>——整条曲线的转折处、
          最高或最低的位置；粉色虚线是<b>对称轴</b>，抛物线以它为镜子严格对称。
          注意 a：它管开口的方向和胖瘦。
        </p>
        <ParabolaSandbox />
        <p className="text-sm text-zinc-500">
          试试：只动 c，图像怎么动？只动 a 呢？再把 a 从正数慢慢滑过 0 到负数——
          经过 0 的一瞬间抛物线被「拉直」，然后开口整个翻了过来。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          三个系数各有分工，别把它们看成一锅粥：<b>a 管开口</b>——正数朝上开、负数朝下开，
          <TeX math="|a|" /> 越大曲线越瘦（不是越高！）；<b>c 管高低</b>——它只是把整条曲线上下平移，
          因为 x=0 时 <TeX math="y=c" />，所以 c 是曲线与 y 轴的交点；
          <b>b 不单干</b>——它和 a 联手决定顶点横坐标 <TeX math="x = -\frac{b}{2a}" />，
          也就是对称轴的位置。
        </p>
        <p>
          而抛物线最漂亮的天性是<b>对称</b>：在曲线上随便取一点，
          对称轴的另一边一定有个和它一样高的「镜像伙伴」。拖拖看——
        </p>
        <MirrorSandbox />
        <p className="text-sm text-zinc-500">
          试试：把黄点拖到对称轴上，两个点去哪了？这说明顶点是唯一「没有伙伴」的点——
          它就站在镜子里。
        </p>
      </Section>

      <Section title="动手操作：为什么抛出去的东西都走抛物线">
        <p>
          扔篮球、掷标枪、喷泉的水柱——轨迹全是抛物线，不是巧合。
          飞行中的球横向<b>匀速前进</b>（走过的水平距离和时间成正比），
          竖直方向却被重力<b>越拽越快</b>（下落量和时间的平方成正比）。
          「和平方成正比」翻译成函数，正是 <TeX math="y = ax^2 + bx + c" /> 里那个平方项。
        </p>
        <ProjectileSandbox />
        <p className="text-sm text-zinc-500">
          试试：角度固定 45°，加大速度，落点怎么变？速度固定，比较 30° 和 60° 的落点——
          居然一样远！这也是对称性在起作用（30 和 60 关于 45 对称）。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="对称轴的位置是 x = −b/(2a)，这个公式里为什么没有 c？"
          hint="回到核心沙盒：只动 c 的时候，曲线是怎么动的？对称轴挪了吗？"
        >
          因为 <b>c 只会把整条曲线竖直平移</b>。上下搬动一条抛物线，它的左右对称位置一点也不会变——
          就像电梯里的你无论到几楼，都还站在电梯正中间。所以对称轴（顶点的横坐标）只由 a 和 b 说了算，
          c 只影响顶点的<b>纵</b>坐标。
        </Reveal>
        <Reveal
          question="把 y = x² 整条曲线向右平移 3 格，新的函数式是什么？"
          hint="新曲线的顶点在 (3, 0)。想让 x=3 时平方项恰好等于 0，括号里应该写什么？"
        >
          是 <TeX math="y = (x-3)^2" />，不是 <TeX math="y = (x+3)^2" />！
          验证一下：把 x=3 代进去得 y=0，顶点果然在 (3, 0)。右移反而是「减」，
          因为新曲线要在<b>更大的 x</b> 处才做出原来 x=0 时做的事。
          展开它：<TeX math="y = x^2 - 6x + 9" />——这就是「顶点式」和「一般式」的换装游戏，
          高中的函数变换整章都在玩它。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「a 越大，抛物线越高」">
          a 管的是<b>胖瘦</b>，不是高矮。对比 <TeX math="y = 3x^2" /> 和 <TeX math="y = 0.1x^2" />：
          两条曲线的顶点都在原点，一样「高」；但 x=1 时前者已经爬到 3，后者才到 0.1——
          a 大的那条<b>瘦</b>，两壁陡得贴着对称轴往上冲。回沙盒把 a 从 0.1 拉到 2 看看：
          曲线是在收窄，顶点根本没动。
        </Misconception>
        <Misconception wrong="「顶点就是抛物线和 y 轴的交点」">
          这两个点各有各的身份：和 y 轴的交点是 <TeX math="(0, c)" />（x=0 的地方），
          顶点却在 <TeX math="x = -\frac{b}{2a}" />。它们重合<b>仅当 b=0</b>。
          反例：<TeX math="y = x^2 - 2x" /> 与 y 轴交于 (0, 0)，顶点却在 (1, −1)——
          差得远。在沙盒里把 b 从 0 拉开，你会看到顶点沿着曲线「滑走」，而 y 轴交点钉在原地。
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              一条抛物线开口向下（先升后降，有最高点），那么{" "}
              <TeX math="y = ax^2 + bx + c" /> 里 a 的符号是？
            </>
          }
          options={[
            { text: "a > 0", correct: false, explain: "a > 0 时开口向上，像个碗，顶点是最低点，不是最高点。" },
            { text: "a < 0", correct: true, explain: "对。a < 0 时开口向下，像倒扣的碗，顶点是最高点——抛出去的球正是这种。" },
            { text: "c < 0", correct: false, explain: "c 只管曲线整体的高低（y 轴交点位置），和开口朝哪个方向没有关系。" },
          ]}
        />
        <Quiz
          question="抛物线对称轴的位置，由哪些系数决定？"
          options={[
            { text: "只由 b 决定", correct: false, explain: "b 不单干：y = x²+2x 和 y = 0.5x²+2x 的 b 相同，对称轴却一个在 x=−1、一个在 x=−2。" },
            { text: "由 a 和 b 共同决定", correct: true, explain: "对称轴在 x = −b/(2a)，a、b 都在公式里。c 缺席——它只做上下平移，挪不动对称轴。" },
            { text: "a、b、c 都参与", correct: false, explain: "c 只把曲线上下平移，对称轴纹丝不动。回沙盒只拖 c 验证一下。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          从一次函数的「匀速」走到二次函数的「变速带转折」，你已经见识了函数世界的第二种性格。
          往前看：顶点式 <TeX math="y = a(x-h)^2 + k" /> 是高中<b>函数变换</b>的第一份教材——
          平移、伸缩、翻转的全部语法都能在抛物线上排练；而「节奏本身也在变」这个念头继续生长，
          就会遇到增长快得多的指数函数和它的镜子对数函数。抛物线是你告别直线世界的第一道弯。
        </p>
      </Section>
    </>
  );
}
