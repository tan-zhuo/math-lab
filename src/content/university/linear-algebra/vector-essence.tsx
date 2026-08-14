import { useState } from "react";
import { Html } from "@react-three/drei";
import { Scene3D } from "../../../components/viz/Scene3D";
import { VectorArrow } from "../../../components/viz/VectorArrow";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/** 沙盒一：拖动分量，看向量本身 */
function VectorSandbox() {
  const [x, setX] = useState(2);
  const [y, setY] = useState(1.5);
  const [z, setZ] = useState(1);
  const reset = () => {
    setX(2);
    setY(1.5);
    setZ(1);
  };

  return (
    <VizPanel
      title="拖动滑块，改变向量的三个分量"
      onReset={reset}
      controls={
        <>
          <Slider label="x 分量（红轴）" value={x} min={-3} max={3} step={0.1} onChange={setX} format={(v) => v.toFixed(1)} />
          <Slider label="y 分量（绿轴）" value={y} min={-3} max={3} step={0.1} onChange={setY} format={(v) => v.toFixed(1)} />
          <Slider label="z 分量（蓝轴）" value={z} min={-3} max={3} step={0.1} onChange={setZ} format={(v) => v.toFixed(1)} />
        </>
      }
    >
      <Scene3D camera={[4.5, 3.5, 5.5]}>
        <VectorArrow vec={[x, y, z]} color="#facc15" thickness={0.05} />
        {/* 分量的「脚手架」：投影虚线感由细杆表现 */}
        <VectorArrow vec={[x, 0, 0]} color="#ef4444" thickness={0.018} opacity={0.6} />
        <VectorArrow vec={[0, y, 0]} color="#22c55e" thickness={0.018} opacity={0.6} origin={[x, 0, 0]} />
        <VectorArrow vec={[0, 0, z]} color="#3b82f6" thickness={0.018} opacity={0.6} origin={[x, y, 0]} />
        <Html position={[x, y + 0.35, z]} center style={{ pointerEvents: "none" }}>
          <div className="px-2 py-0.5 rounded bg-zinc-900/85 text-yellow-300 text-xs font-mono whitespace-nowrap">
            ({x.toFixed(1)}, {y.toFixed(1)}, {z.toFixed(1)})
          </div>
        </Html>
      </Scene3D>
    </VizPanel>
  );
}

/** 沙盒二：向量加法 —— 首尾相接 */
function AdditionSandbox() {
  const [ax, setAx] = useState(2);
  const [ay, setAy] = useState(0.5);
  const [bx, setBx] = useState(-0.8);
  const [by, setBy] = useState(1.8);
  const reset = () => {
    setAx(2);
    setAy(0.5);
    setBx(-0.8);
    setBy(1.8);
  };

  return (
    <VizPanel
      title="向量加法：把 b 的尾巴接到 a 的头上"
      onReset={reset}
      controls={
        <>
          <Slider label="a 的 x" value={ax} min={-3} max={3} step={0.1} onChange={setAx} format={(v) => v.toFixed(1)} />
          <Slider label="a 的 y" value={ay} min={-3} max={3} step={0.1} onChange={setAy} format={(v) => v.toFixed(1)} />
          <Slider label="b 的 x" value={bx} min={-3} max={3} step={0.1} onChange={setBx} format={(v) => v.toFixed(1)} />
          <Slider label="b 的 y" value={by} min={-3} max={3} step={0.1} onChange={setBy} format={(v) => v.toFixed(1)} />
        </>
      }
    >
      <Scene3D camera={[0.5, 1.5, 7]} grid={false}>
        {/* 在 xy 平面演示（z=0），旋转视角可确认它是平面操作 */}
        <VectorArrow vec={[ax, ay, 0]} color="#f472b6" thickness={0.045} />
        <VectorArrow vec={[bx, by, 0]} color="#38bdf8" thickness={0.045} origin={[ax, ay, 0]} />
        <VectorArrow vec={[ax + bx, ay + by, 0]} color="#facc15" thickness={0.05} />
        <Html position={[ax / 2, ay / 2 - 0.35, 0]} center style={{ pointerEvents: "none" }}>
          <div className="px-1.5 rounded bg-zinc-900/85 text-pink-300 text-xs font-mono">a</div>
        </Html>
        <Html position={[ax + bx / 2 + 0.3, ay + by / 2, 0]} center style={{ pointerEvents: "none" }}>
          <div className="px-1.5 rounded bg-zinc-900/85 text-sky-300 text-xs font-mono">b</div>
        </Html>
        <Html position={[(ax + bx) / 2 - 0.3, (ay + by) / 2 + 0.3, 0]} center style={{ pointerEvents: "none" }}>
          <div className="px-1.5 rounded bg-zinc-900/85 text-yellow-300 text-xs font-mono">a+b</div>
        </Html>
      </Scene3D>
    </VizPanel>
  );
}

export default function VectorEssence() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          物理里的力、速度，图形学里的位移，机器学习里的一条数据——它们的共同点是：
          <b>既有大小，又有方向</b>。只用一个数装不下这种信息，于是数学发明了向量。
        </p>
        <p>
          线性代数的一切（矩阵、变换、特征值……）都建立在「向量是什么」的感觉之上。
          这一页只做一件事：让你把向量从「一列数字」还原成「一支箭」。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：向量 = 一支箭">
        <p>
          下面是一个三维空间。黄色的箭就是向量{" "}
          <TeX math="\vec{v} = (x, y, z)" />
          。三个细杆是它的「脚手架」：先沿红轴走 x，再沿绿轴走 y，再沿蓝轴走 z，就到了箭尖。
          <b>用鼠标拖动画面可以旋转视角</b>，滚轮缩放。
        </p>
        <VectorSandbox />
        <p className="text-sm text-zinc-500">
          试试：把三个分量都变成负数，箭指向哪里？把某个分量调到 0，箭发生了什么？
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          坐标 <TeX math="(x, y, z)" /> 不是向量本身，只是向量在这套坐标轴下的
          <b>「地址」</b>。换一套坐标轴，同一支箭的地址就变了——但箭还是那支箭。
          这个区分在后面学「基变换」时会突然变得重要。
        </p>
        <p>
          向量只有两个真正属于自己的属性：<b>长度</b>和<b>方向</b>。
          它没有固定的位置——把箭平移到空间任何地方，它仍然是同一个向量。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：向量加法">
        <p>
          两个向量相加，就是<b>两段位移接力</b>：先走完 a，再从 a 的终点出发走完 b。
          黄色的 a+b 是「一步到位」的捷径。
        </p>
        <AdditionSandbox />
        <p className="text-sm text-zinc-500">
          试试：让 b 恰好等于 -a（比如 a=(2, 0.5)，b=(-2, -0.5)），a+b 去哪了？
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="为什么向量加法满足交换律 a + b = b + a？能从图上看出来吗？"
          hint="把「先走 a 再走 b」和「先走 b 再走 a」两条路线都画出来，它们围出了什么图形？"
        >
          两条路线围出一个<b>平行四边形</b>：一条路线走的是下边和右边，另一条走的是左边和上边。
          平行四边形对边平行且相等，所以两条路线的终点必然重合——这就是交换律的几何本质。
        </Reveal>
        <Reveal
          question="把向量乘以 -2，箭会发生什么？"
          hint="拆成两步：先乘 2，再乘 -1。"
        >
          长度变成原来的 2 倍，方向掉头 180°。数乘从不「弯折」向量——它只能伸缩和翻转，
          这正是「线性」这个词的味道。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「向量就是一列数字」">
          数字只是地址。GPS 坐标不是你家，只是告诉别人怎么找到你家。
          同一个向量在不同坐标系下有完全不同的数字表示——比如把坐标轴旋转 45°，
          (1, 0) 就变成了 (√2/2, -√2/2)，但箭本身一动没动。
        </Misconception>
        <Misconception wrong="「向量有固定的起点」">
          画图时我们习惯把箭尾放在原点，但那只是习惯。向量只记录「位移了多少、朝哪个方向」，
          不记录「从哪出发」。正因如此，加法才能「首尾相接」——我们随手把 b 平移到了 a 的头上。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              向量 <TeX math="\vec{a}=(3, 4)" /> 的长度是多少？
            </>
          }
          options={[
            { text: "7", correct: false, explain: "3+4=7 是分量之和，不是长度。长度要走「斜边」。" },
            { text: "5", correct: true, explain: "勾股定理：√(3²+4²) = √25 = 5。向量的长度就是那支箭的实际长短。" },
            { text: "12", correct: false, explain: "3×4=12 是乘积，与长度无关。" },
          ]}
        />
        <Quiz
          question="两个向量 a、b 首尾相接后回到了原点（a+b = 0），说明什么？"
          options={[
            { text: "a 和 b 长度相等、方向相反", correct: true, explain: "走出去又原路抵消，只能是等长反向：b = -a。" },
            { text: "a 和 b 都是零向量", correct: false, explain: "不必都是零：(2,1) + (-2,-1) = 0 也成立。" },
            { text: "a 和 b 互相垂直", correct: false, explain: "垂直的两个非零向量相加不可能回到原点（想想 L 形路线）。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          学会了「向量是箭」，下一步自然要问：<b>几支箭通过伸缩和相加，能到达空间的哪些地方？</b>
          这就是「线性组合与张成空间」——线性代数真正的第一块积木。
        </p>
      </Section>
    </>
  );
}
