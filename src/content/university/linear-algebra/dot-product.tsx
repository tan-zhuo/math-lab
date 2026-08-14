import { useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

const DEG = Math.PI / 180;

/** 2D 数学坐标 → SVG 坐标的箭头（带箭头尖） */
function Arrow({
  from = [0, 0],
  to,
  color,
  width = 3,
  toSvg,
  dash,
  opacity = 1,
}: {
  from?: [number, number];
  to: [number, number];
  color: string;
  width?: number;
  toSvg: (p: [number, number]) => [number, number];
  dash?: string;
  opacity?: number;
}) {
  const [x1, y1] = toSvg(from);
  const [x2, y2] = toSvg(to);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return null;
  const ux = dx / len;
  const uy = dy / len;
  const head = Math.min(10, len * 0.5);
  // 箭杆略缩短，避免盖住箭头尖
  const bx = x2 - ux * head * 0.8;
  const by = y2 - uy * head * 0.8;
  return (
    <g opacity={opacity}>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />
      <polygon
        points={`${x2},${y2} ${x2 - ux * head - uy * head * 0.45},${y2 - uy * head + ux * head * 0.45} ${x2 - ux * head + uy * head * 0.45},${y2 - uy * head - ux * head * 0.45}`}
        fill={color}
      />
    </g>
  );
}

/** 沙盒一：投影与 |a||b|cosθ */
function ProjectionSandbox() {
  const [angA, setAngA] = useState(15);
  const [lenA, setLenA] = useState(2);
  const [angB, setAngB] = useState(65);
  const [lenB, setLenB] = useState(1.6);
  const reset = () => {
    setAngA(15);
    setLenA(2);
    setAngB(65);
    setLenB(1.6);
  };

  const a: [number, number] = [lenA * Math.cos(angA * DEG), lenA * Math.sin(angA * DEG)];
  const b: [number, number] = [lenB * Math.cos(angB * DEG), lenB * Math.sin(angB * DEG)];
  const dot = a[0] * b[0] + a[1] * b[1];
  // θ 取两向量夹角（0°~180°）
  let theta = Math.abs(angB - angA) % 360;
  if (theta > 180) theta = 360 - theta;
  const shadow = lenB * Math.cos(theta * DEG); // b 在 a 方向上的带符号影长
  const ua: [number, number] = [a[0] / lenA, a[1] / lenA];
  const foot: [number, number] = [ua[0] * shadow, ua[1] * shadow];
  const isZero = Math.abs(dot) < 0.05;
  const projColor = isZero ? "#facc15" : dot > 0 ? "#34d399" : "#fb7185";

  const scale = 60;
  const cx = 210;
  const cy = 150;
  const toSvg = (p: [number, number]): [number, number] => [cx + p[0] * scale, cy - p[1] * scale];
  const [bx, by] = toSvg(b);
  const [fx, fy] = toSvg(foot);
  // a 所在直线（延长线，方便看到反向投影落在哪）
  const lineA1 = toSvg([ua[0] * -3.4, ua[1] * -3.4]);
  const lineA2 = toSvg([ua[0] * 3.4, ua[1] * 3.4]);

  return (
    <VizPanel
      title="调整两支箭，看 b 落在 a 上的影子"
      onReset={reset}
      controls={
        <>
          <Slider label="a 的角度" value={angA} min={0} max={360} step={1} onChange={setAngA} format={(v) => `${v}°`} />
          <Slider label="a 的长度" value={lenA} min={0.5} max={2.2} step={0.05} onChange={setLenA} format={(v) => v.toFixed(2)} />
          <Slider label="b 的角度" value={angB} min={0} max={360} step={1} onChange={setAngB} format={(v) => `${v}°`} />
          <Slider label="b 的长度" value={lenB} min={0.5} max={2.2} step={0.05} onChange={setLenB} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <svg viewBox="0 0 420 300" className="w-full select-none">
        {/* 网格 */}
        {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
          <g key={i} className="stroke-zinc-200 dark:stroke-zinc-800">
            <line x1={cx + i * scale} y1={0} x2={cx + i * scale} y2={300} strokeWidth={i === 0 ? 1.5 : 1} />
            <line x1={0} y1={cy + i * scale} x2={420} y2={cy + i * scale} strokeWidth={i === 0 ? 1.5 : 1} />
          </g>
        ))}
        {/* a 的延长线 */}
        <line x1={lineA1[0]} y1={lineA1[1]} x2={lineA2[0]} y2={lineA2[1]} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1} strokeDasharray="2 4" />
        {/* 垂足虚线：从 b 的箭尖垂直落到 a 的方向线上 */}
        <line x1={bx} y1={by} x2={fx} y2={fy} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.5} strokeDasharray="4 4" />
        {/* 投影段（高亮） */}
        <line x1={cx} y1={cy} x2={fx} y2={fy} stroke={projColor} strokeWidth={7} strokeLinecap="round" opacity={0.85} />
        {/* 两支箭 */}
        <Arrow to={a} color="#818cf8" width={3.5} toSvg={toSvg} />
        <Arrow to={b} color="#f472b6" width={3.5} toSvg={toSvg} />
        {/* 标签 */}
        <text x={toSvg(a)[0] + ua[0] * 14} y={toSvg(a)[1] - ua[1] * 14} fill="#818cf8" fontSize="15" fontWeight="bold" textAnchor="middle">a</text>
        <text x={bx + 12 * Math.cos(angB * DEG)} y={by - 12 * Math.sin(angB * DEG)} fill="#f472b6" fontSize="15" fontWeight="bold" textAnchor="middle">b</text>
        {/* 垂直徽章 */}
        {isZero && (
          <g>
            <rect x={cx - 78} y={12} width={156} height={26} rx={13} fill="#facc15" opacity={0.9} />
            <text x={cx} y={30} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#3f3f46">垂直！点积 = 0</text>
          </g>
        )}
      </svg>
      <div className="px-4 pb-3 flex flex-wrap gap-x-6 gap-y-1 text-sm font-mono">
        <span className="text-zinc-500">θ = {theta.toFixed(0)}°</span>
        <span style={{ color: projColor }}>影长 = |b|cosθ = {shadow.toFixed(2)}</span>
        <span className={isZero ? "text-yellow-500 font-bold" : dot > 0 ? "text-emerald-500 font-bold" : "text-rose-500 font-bold"}>
          a·b = |a||b|cosθ = {lenA.toFixed(2)} × {lenB.toFixed(2)} × {Math.cos(theta * DEG).toFixed(2)} = {dot.toFixed(2)}
        </span>
      </div>
    </VizPanel>
  );
}

/** 沙盒二：点积作为相似度 */
const PEOPLE: { name: string; vec: [number, number]; color: string }[] = [
  { name: "小糖", vec: [4.5, 1], color: "#f472b6" },
  { name: "老盐", vec: [1, 4.5], color: "#38bdf8" },
  { name: "阿均", vec: [3.2, 3.2], color: "#34d399" },
];

function SimilaritySandbox() {
  const [sweet, setSweet] = useState(4);
  const [salty, setSalty] = useState(2);
  const reset = () => {
    setSweet(4);
    setSalty(2);
  };

  const me: [number, number] = [sweet, salty];
  const meLen = Math.hypot(sweet, salty);
  const ranked = PEOPLE.map((p) => {
    const dot = p.vec[0] * me[0] + p.vec[1] * me[1];
    const cos = meLen < 1e-6 ? 0 : dot / (meLen * Math.hypot(p.vec[0], p.vec[1]));
    return { ...p, cos };
  }).sort((x, y) => y.cos - x.cos);

  const scale = 44;
  const ox = 46;
  const oy = 244;
  const toSvg = (p: [number, number]): [number, number] => [ox + p[0] * scale, oy - p[1] * scale];

  return (
    <VizPanel
      title="拖动滑块设定你的口味，看谁和你最像"
      onReset={reset}
      controls={
        <>
          <Slider label="你有多爱甜" value={sweet} min={0} max={5} step={0.1} onChange={setSweet} format={(v) => v.toFixed(1)} />
          <Slider label="你有多爱咸" value={salty} min={0} max={5} step={0.1} onChange={setSalty} format={(v) => v.toFixed(1)} />
        </>
      }
    >
      <div className="flex flex-col sm:flex-row items-stretch">
        <svg viewBox="0 0 290 270" className="w-full sm:w-3/5 select-none">
          {/* 坐标轴 */}
          <line x1={ox} y1={oy} x2={280} y2={oy} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.5} />
          <line x1={ox} y1={oy} x2={ox} y2={14} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.5} />
          <text x={262} y={oy + 16} fontSize="12" className="fill-zinc-500">甜 →</text>
          <text x={ox - 36} y={26} fontSize="12" className="fill-zinc-500">咸 ↑</text>
          {/* 三位朋友 */}
          {PEOPLE.map((p) => (
            <g key={p.name}>
              <Arrow to={p.vec} color={p.color} width={2.5} toSvg={(q) => toSvg(q)} opacity={0.85} />
              <text x={toSvg(p.vec)[0] + 6} y={toSvg(p.vec)[1] - 6} fill={p.color} fontSize="12" fontWeight="bold">
                {p.name}
              </text>
            </g>
          ))}
          {/* 你 */}
          {meLen > 0.05 && (
            <g>
              <Arrow to={me} color="#facc15" width={3.5} toSvg={toSvg} />
              <text x={toSvg(me)[0] + 6} y={toSvg(me)[1] + 14} fill="#eab308" fontSize="12" fontWeight="bold">你</text>
            </g>
          )}
        </svg>
        <div className="w-full sm:w-2/5 px-4 py-3 space-y-2 self-center">
          <p className="text-xs text-zinc-500 mb-1">余弦相似度排行（1 = 完全同向）</p>
          {meLen < 0.05 ? (
            <p className="text-sm text-zinc-500">你的口味向量是零向量——没有方向，谈不上和谁像。把滑块拉起来试试。</p>
          ) : (
            ranked.map((p, i) => (
              <div key={p.name} className="text-sm">
                <div className="flex justify-between font-mono">
                  <span style={{ color: p.color }}>
                    {i === 0 ? "▶ " : ""}
                    {p.name}
                  </span>
                  <span className="text-zinc-500">{p.cos.toFixed(3)}</span>
                </div>
                <div className="h-1.5 rounded bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                  <div className="h-full rounded transition-all" style={{ width: `${Math.max(0, p.cos) * 100}%`, backgroundColor: p.color }} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </VizPanel>
  );
}

export default function DotProduct() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          上一页我们学会了向量相加和伸缩，但还有一个更基本的问题没法回答：
          <b>两支箭的方向有多接近？</b>推箱子时力和位移是不是「使在一处」，
          两条数据的偏好是不是「口味相投」——都是同一个问题。
        </p>
        <p>
          点积就是这个问题的答案。它吃进两个向量，吐出<b>一个数</b>：
          正数表示大致同向，0 表示互相垂直，负数表示大致反向。
          它是「投影」，也是后来一切「相似度」的原型。
        </p>
      </Section>

      <Section title="核心沙盒：点积 = 影子的长度 × 底的长度">
        <p>
          想象一束光垂直照向 a 所在的直线，b 会在上面留下一道影子（高亮的粗线段）。
          点积就是 <TeX math="\vec{a}\cdot\vec{b} = |\vec{a}|\,|\vec{b}|\cos\theta" />
          ：影长 <TeX math="|\vec{b}|\cos\theta" /> 乘上 a 自己的长度。
        </p>
        <ProjectionSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 b 的角度慢慢转过 a 的角度 + 90°，注意影子先缩短、在垂直那一刻消失（点积恰好为
          0），越过之后掉头指向反面——点积由正转负。再把任意一支箭拉长，点积按比例变大。
        </p>
      </Section>

      <Section title="关键直觉：两副面孔，同一件事">
        <p>
          点积有两种算法。几何算法就是刚才的影子：
          <TeX math="|\vec{a}||\vec{b}|\cos\theta" />。坐标算法则简单粗暴——对应分量相乘再相加：
        </p>
        <TeX block math="\vec{a}\cdot\vec{b} = a_1 b_1 + a_2 b_2" />
        <p>
          它们为什么相等？把 b 拆成两部分：<b>沿着 a 的</b>和<b>垂直于 a 的</b>。
          垂直的那部分影子长度为 0，对点积毫无贡献；剩下的正是影长。
          再用坐标看：基向量之间 <TeX math="\vec{e}_1\cdot\vec{e}_1 = 1" />、
          <TeX math="\vec{e}_1\cdot\vec{e}_2 = 0" />（自己照自己影子全长，垂直的没影子），
          把 <TeX math="(a_1\vec{e}_1 + a_2\vec{e}_2)\cdot(b_1\vec{e}_1 + b_2\vec{e}_2)" />
          展开，交叉项全部消失，只剩 <TeX math="a_1b_1 + a_2b_2" />。
          坐标算法是几何事实按分量记账的结果——同一件事的两副面孔。
        </p>
        <p>
          顺便你也免费得到了一个判据：<b>不用量角度，只要算 </b>
          <TeX math="a_1b_1+a_2b_2" />
          <b> 是否为 0，就知道两支箭垂不垂直</b>。这在高维空间里是唯一可行的办法——四维的角度你画不出来，但乘法加法照算不误。
        </p>
      </Section>

      <Section title="动手操作：点积当尺子，量「谁和你最像」">
        <p>
          把每个人对 [甜, 咸] 的偏好写成一个向量，方向就是「口味」，
          两个口味向量夹角越小、越同向，两人越相投。为了不让「饭量大」的人占便宜，
          我们把点积除以两边的长度，得到<b>余弦相似度</b>{" "}
          <TeX math="\cos\theta = \dfrac{\vec{a}\cdot\vec{b}}{|\vec{a}||\vec{b}|}" />
          ——只比方向，不比大小。
        </p>
        <SimilaritySandbox />
        <p className="text-sm text-zinc-500">
          试试：把「甜」「咸」调到一样大，谁排第一？只留一个不为零呢？
          推荐系统猜你想看什么、词向量判断「国王」和「王后」有多近，本质都是在几百维空间里做这一步。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="点积满足 a·b = b·a，可是「b 在 a 上的影子」和「a 在 b 上的影子」明明长得不一样，为什么结果相等？"
          hint="别只盯着影子，把公式两边各自写成「影长 × 底长」看看。"
        >
          「b 投在 a 上」算的是 <TeX math="|\vec{a}|\times(|\vec{b}|\cos\theta)" />，
          「a 投在 b 上」算的是 <TeX math="|\vec{b}|\times(|\vec{a}|\cos\theta)" />。
          两个影子确实不一样长，但各自乘上对方的底长后，都等于{" "}
          <TeX math="|\vec{a}||\vec{b}|\cos\theta" />——乘法交换律替几何还了这笔账。
        </Reveal>
        <Reveal
          question="如果 a 是单位向量（|a| = 1），a·b 是什么？这为什么特别有用？"
          hint="把 |a| = 1 代入 |a||b|cosθ。"
        >
          <TeX math="\vec{a}\cdot\vec{b} = |\vec{b}|\cos\theta" />
          ——恰好就是 b 在 a 方向上的<b>带符号影长</b>，一个数都不多乘。
          所以「点乘一个单位向量」就是「量出某个方向上的分量」：物理里求力沿斜面的分量、
          图形学里算光照强度，用的全是这一招。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「点积算出来是一个向量」">
          点积的结果是<b>一个数</b>（标量），不是箭。比如 (1, 2)·(3, 4) = 1×3 + 2×4 =
          11——就是 11，没有方向。名字里的「积」容易让人联想到向量乘向量得向量，
          但点积是把方向信息「压缩」成一个数；真正得到向量的那种乘法（叉积）是另一回事。
        </Misconception>
        <Misconception wrong="「点积为负说明这两个向量没有关系」">
          恰恰相反：负数是很强的关系——<b>方向大致相反</b>。比如 (1, 0)·(-1, 0) = -1，
          两支箭针锋相对，关系不要太密切。真正的「无关」是<b>垂直</b>，点积恰好为
          0：a 在 b 的方向上完全没有影子，谁也不掺和谁。记住这条数轴：正 = 同向，0 = 无关，负 = 反向。
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question="两个互相垂直的非零向量，点积是多少？"
          options={[
            { text: "0", correct: true, explain: "垂直时 cosθ = cos90° = 0，影子长度为零。这正是「正交」的定义，与两个向量多长无关。" },
            { text: "1", correct: false, explain: "1 是两个同向单位向量的点积（cos0° = 1），不是垂直的情况。" },
            { text: "取决于两个向量的长度", correct: false, explain: "长度再长也没用：|a||b|cos90° 里的 cos90° = 0，乘出来永远是 0。" },
          ]}
        />
        <Quiz
          question={
            <>
              固定 <TeX math="|\vec{a}|" /> 和 <TeX math="|\vec{b}|" />，只改变夹角 θ，
              <TeX math="|\vec{a}\cdot\vec{b}|" />（点积的绝对值）什么时候最大？
            </>
          }
          options={[
            { text: "θ = 90°，两向量垂直时", correct: false, explain: "垂直时点积是 0，是绝对值最小的时候，不是最大。" },
            { text: "θ = 0° 或 180°，两向量共线时", correct: true, explain: "|cosθ| 在 0° 和 180° 时达到最大值 1，此时 |a·b| = |a||b|——影子完全不打折。这也是柯西不等式 |a·b| ≤ |a||b| 取等号的时刻。" },
            { text: "θ = 45°，不偏不倚时", correct: false, explain: "45° 时 |cosθ| ≈ 0.71，影子打了七一折，不是最大。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          点积给了向量世界一把「尺子和量角器」：长度是{" "}
          <TeX math="|\vec{a}| = \sqrt{\vec{a}\cdot\vec{a}}" />，角度藏在 cosθ 里。
          接下来的「线性组合与张成空间」回答几支箭能到达哪里，而再往后学矩阵与线性变换时你会发现：
          矩阵乘向量的每一行，本质上就是做一次点积——它从没离开过你的视线。
        </p>
      </Section>
    </>
  );
}
