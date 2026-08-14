import { useState } from "react";
import { Html } from "@react-three/drei";
import { Scene3D } from "../../components/viz/Scene3D";
import { VectorArrow } from "../../components/viz/VectorArrow";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

const f1 = (v: number) => v.toFixed(1);

// ── 沙盒一：空间中的点、阶梯路径与距离 ───────────────
function PointSandbox() {
  const [x, setX] = useState(2);
  const [y, setY] = useState(1.5);
  const [z, setZ] = useState(1);
  const reset = () => {
    setX(2);
    setY(1.5);
    setZ(1);
  };

  const d1 = Math.hypot(x, y); // 第一次勾股：地面斜线
  const d = Math.hypot(x, y, z); // 第二次勾股：真正的距离

  return (
    <VizPanel
      title="滑块控制点 P，黄色箭头是向量 OP（可拖动旋转视角）"
      onReset={reset}
      controls={
        <>
          <Slider label="x（红轴）" value={x} min={-3} max={3} step={0.1} onChange={setX} format={f1} />
          <Slider label="y（绿轴）" value={y} min={-3} max={3} step={0.1} onChange={setY} format={f1} />
          <Slider label="z（蓝轴）" value={z} min={-3} max={3} step={0.1} onChange={setZ} format={f1} />
        </>
      }
    >
      <Scene3D camera={[4.5, 3.5, 5.5]}>
        {/* 一步到位的向量 OP */}
        <VectorArrow vec={[x, y, z]} color="#facc15" thickness={0.05} />
        {/* 阶梯路径：先走 x，再走 y，再走 z */}
        <VectorArrow vec={[x, 0, 0]} color="#ef4444" thickness={0.018} opacity={0.7} />
        <VectorArrow vec={[0, y, 0]} color="#22c55e" thickness={0.018} opacity={0.7} origin={[x, 0, 0]} />
        <VectorArrow vec={[0, 0, z]} color="#3b82f6" thickness={0.018} opacity={0.7} origin={[x, y, 0]} />
        {/* 第一次勾股的斜边：O 到阶梯拐角 (x, y, 0) */}
        <VectorArrow vec={[x, y, 0]} color="#a78bfa" thickness={0.015} opacity={0.55} />
        <Html position={[x, y + 0.35, z]} center style={{ pointerEvents: "none" }}>
          <div className="px-2 py-0.5 rounded bg-zinc-900/85 text-yellow-300 text-xs font-mono whitespace-nowrap">
            P({f1(x)}, {f1(y)}, {f1(z)})
          </div>
        </Html>
        <Html position={[x / 2, y / 2 - 0.3, 0]} center style={{ pointerEvents: "none" }}>
          <div className="px-1.5 rounded bg-zinc-900/85 text-violet-300 text-[10px] font-mono whitespace-nowrap">
            √(x²+y²) = {d1.toFixed(2)}
          </div>
        </Html>
      </Scene3D>
      <div className="px-4 py-2 border-t border-zinc-200 dark:border-zinc-800 text-sm text-center">
        <TeX math={`|OP| = \\sqrt{${f1(x)}^2 + ${f1(y)}^2 + ${f1(z)}^2} = ${d.toFixed(2)}`} />
        <span className="ml-3 text-xs text-zinc-500">
          （紫杆 {d1.toFixed(2)} 与蓝杆 {f1(Math.abs(z))} 再来一次勾股）
        </span>
      </div>
    </VizPanel>
  );
}

// ── 沙盒二：两点之间的连接向量 ───────────────────────
const P_PRESETS: { label: string; p: [number, number, number] }[] = [
  { label: "P(1, 1, 1)", p: [1, 1, 1] },
  { label: "P(2, 0, 2)", p: [2, 0, 2] },
  { label: "P(−1, 2, 1)", p: [-1, 2, 1] },
];

function TwoPointSandbox() {
  const [pi, setPi] = useState(0);
  const [qx, setQx] = useState(-1.5);
  const [qy, setQy] = useState(2);
  const [qz, setQz] = useState(-1);
  const reset = () => {
    setPi(0);
    setQx(-1.5);
    setQy(2);
    setQz(-1);
  };

  const p = P_PRESETS[pi].p;
  const dx = qx - p[0];
  const dy = qy - p[1];
  const dz = qz - p[2];
  const dist = Math.hypot(dx, dy, dz);

  return (
    <VizPanel
      title="黄色箭头 = 向量 Q − P：从 P 出发，怎么走到 Q"
      onReset={reset}
      controls={
        <>
          <div className="flex items-center gap-2 text-sm">
            <span className="w-24 shrink-0 text-zinc-600 dark:text-zinc-400">P 的位置</span>
            {P_PRESETS.map((pr, i) => (
              <button
                key={pr.label}
                onClick={() => setPi(i)}
                className={`px-3 py-1 rounded-lg border font-mono text-xs transition-colors ${
                  pi === i
                    ? "border-pink-400 bg-pink-500/15 text-pink-700 dark:text-pink-300"
                    : "border-zinc-200 dark:border-zinc-700 hover:border-pink-400"
                }`}
              >
                {pr.label}
              </button>
            ))}
          </div>
          <Slider label="Q 的 x" value={qx} min={-3} max={3} step={0.1} onChange={setQx} format={f1} />
          <Slider label="Q 的 y" value={qy} min={-3} max={3} step={0.1} onChange={setQy} format={f1} />
          <Slider label="Q 的 z" value={qz} min={-3} max={3} step={0.1} onChange={setQz} format={f1} />
        </>
      }
    >
      <Scene3D camera={[4.5, 3.5, 5.5]}>
        <VectorArrow vec={p} color="#f472b6" thickness={0.025} opacity={0.55} />
        <VectorArrow vec={[qx, qy, qz]} color="#38bdf8" thickness={0.025} opacity={0.55} />
        <VectorArrow vec={[dx, dy, dz]} color="#facc15" thickness={0.05} origin={p} />
        <Html position={[p[0], p[1] + 0.3, p[2]]} center style={{ pointerEvents: "none" }}>
          <div className="px-1.5 rounded bg-zinc-900/85 text-pink-300 text-xs font-mono">P</div>
        </Html>
        <Html position={[qx, qy + 0.3, qz]} center style={{ pointerEvents: "none" }}>
          <div className="px-1.5 rounded bg-zinc-900/85 text-sky-300 text-xs font-mono">Q</div>
        </Html>
      </Scene3D>
      <div className="px-4 py-2 border-t border-zinc-200 dark:border-zinc-800 text-sm text-center">
        <TeX math={`\\overrightarrow{PQ} = (${f1(dx)},\\; ${f1(dy)},\\; ${f1(dz)})`} />
        <span className="mx-3 text-zinc-400">·</span>
        <TeX math={`|PQ| = ${dist.toFixed(2)}`} />
      </div>
    </VizPanel>
  );
}

// ── 页面正文 ─────────────────────────────────────────
export default function VectorsSpace() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          立体几何常常变成「想象力比赛」：正方体里找异面直线的夹角，全靠在脑子里转积木，转错一步全盘皆输。
          有没有办法把「看空间」变成「算数字」？
        </p>
        <p>
          有——给空间装上第三根轴。平面上一个点用 (x, y) 定位，空间里只多一个坐标 (x, y, z)。
          点变成坐标、线段变成向量之后，角度和距离都成了<b>可以按公式算的东西</b>，想象力不够也没关系。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：三个数钉住一个点">
        <p>
          三根轴：x 红、y 绿、z 蓝。滑块控制点 P，细杆是「阶梯路径」——先沿红轴走 x，再沿绿轴走 y，
          再沿蓝轴走 z，就爬到了 P。黄色箭头 <TeX math="\overrightarrow{OP}" /> 是一步到位的捷径。
          <b>用鼠标拖动旋转视角</b>，滚轮缩放。
        </p>
        <PointSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 z 调到 0，P 落回「地面」，紫杆和黄箭重合——退化成平面情形。
          再把某个坐标调成负数，P 钻到了轴的哪一侧？
        </p>
      </Section>

      <Section icon="💡" title="关键直觉：距离 = 勾股定理用两次">
        <p>
          空间距离公式 <TeX math="|OP|=\sqrt{x^2+y^2+z^2}" /> 看着像新公式，其实是老朋友出场两次：
        </p>
        <p>
          <b>第一次</b>：在地面上，x 杆和 y 杆是直角边，紫色斜杆 <TeX math="d_1=\sqrt{x^2+y^2}" />——
          纯平面勾股。<b>第二次</b>：紫杆躺在地面，z 杆垂直竖起，它们又组成一个直角三角形，
          斜边 <TeX math="\sqrt{d_1^2+z^2}=\sqrt{x^2+y^2+z^2}" /> 正是黄箭的长度。
          没有任何新发明——<b>三维只是把二维的老办法叠着用了一层</b>。
          以后到四维、五维（数据科学里家常便饭），还是同一招：再多叠几层平方。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：从 P 到 Q 怎么走">
        <p>
          再放一个点 Q。「从 P 走到 Q」这段位移就是向量 <TeX math="\overrightarrow{PQ} = Q - P" />：
          坐标逐个相减，得到每个方向该走多少。它的长度就是两点距离。
        </p>
        <TwoPointSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 Q 调到与 P 重合，黄箭去哪了？再让 Q 只在 y 上与 P 不同，
          <TeX math="\overrightarrow{PQ}" /> 变成了什么样的向量？
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="为什么「Q − P」是从 P 指向 Q，而不是从 Q 指向 P？减法方向怎么记才不会错？"
          hint="位移的定义：终点减起点。验证一下 P + (Q − P) 等于什么？"
        >
          <p>
            向量加法说「起点 + 位移 = 终点」，移项就是「位移 = 终点 − 起点」。
            验证：<TeX math="P + (Q-P) = Q" />，从 P 出发加上这段位移恰好落在 Q——所以箭头指向 Q。
            记法：<b>减号后面的是出发点</b>。写反了得到 <TeX math="P-Q" />，长度一样、方向掉头，
            算距离没事，算方向就全错了。
          </p>
        </Reveal>
        <Reveal
          question="长方体的长宽高是 a、b、c，体对角线（一个角到最远的对角）有多长？"
          hint="正是沙盒一里紫杆 + 蓝杆的那两步。"
        >
          <p>
            <TeX math="\sqrt{a^2+b^2+c^2}" />。第一次勾股：底面对角线 <TeX math="\sqrt{a^2+b^2}" />；
            第二次勾股：它和高 c 组成直角三角形，斜边即体对角线。
            经典应用：一根长 1.3 米的棍子能不能放进 1×1×0.5 米的箱子？
            算体对角线 <TeX math="\sqrt{1+1+0.25}=1.5" /> 米——能放下，而且不用真的去试。
          </p>
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「三维距离是三个坐标差直接相加，或者随便把平面公式抄过来」">
          用点 (1, 1, 1) 检验：到原点的距离若按「相加」是 3，实际是 <TeX math="\sqrt{3}\approx 1.73" />——
          差得远。相加算的是「阶梯路径」的总路程（走折线），而距离是「一步到位」的直线。
          绕路当然比直线远，这正是沙盒一里细杆总长 ≥ 黄箭长度的原因。
        </Misconception>
        <Misconception wrong="「z 坐标相同的两个点，距离就等于平面距离，加了第三维要重新学一套」">
          前半句其实是对的，后半句才是误解——不用重新学！P(1, 2, 5) 和 Q(4, 6, 5) 的 z 相同，
          <TeX math="\overrightarrow{PQ}=(3,4,0)" />，距离 <TeX math="\sqrt{9+16+0}=5" />，
          和平面题一模一样：z 那一项自动变成 0 退场。三维公式<b>包含</b>二维公式，
          就像三维空间包含每一张平面——新知识是旧知识的扩建，不是拆迁。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              点 A(1, 2, 2) 到原点的距离是多少？
            </>
          }
          options={[
            { text: "5", correct: false, explain: "1+2+2=5 是坐标相加，那是走阶梯的总路程，不是直线距离。" },
            { text: "3", correct: true, explain: "√(1²+2²+2²) = √9 = 3。两次勾股：地面斜线 √5，再和高 2 组合成 √(5+4)=3。" },
            { text: "√5", correct: false, explain: "√5 只算了 x、y 两项——那是 A 在地面上的影子到原点的距离，忘了竖直方向那一步。" },
          ]}
        />
        <Quiz
          question={
            <>
              P(3, 1, 0)，Q(1, 4, 2)，向量 <TeX math="\overrightarrow{PQ}" /> 是多少？
            </>
          }
          options={[
            { text: "(−2, 3, 2)", correct: true, explain: "终点减起点：Q − P = (1−3, 4−1, 2−0) = (−2, 3, 2)。从 P 出发：x 退 2，y 进 3，z 升 2，正好到 Q。" },
            { text: "(2, −3, −2)", correct: false, explain: "这是 P − Q，方向从 Q 指向 P。长度没错，但箭头掉了个头。" },
            { text: "(4, 5, 2)", correct: false, explain: "这是 P + Q。两个点的坐标相加没有几何意义，位移要用减法。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          你已经握住了三维世界的坐标钥匙。高中接下来会用<b>数量积</b>算空间角、用法向量处理平行与垂直——
          立体几何从此变成代数题。再往前，大学的线性代数会追问一个更深的问题：
          <b>向量到底是什么？</b>答案（一支可以自由平移的箭）会把你带进矩阵与变换的世界。
        </p>
      </Section>
    </>
  );
}
