import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：行 × 列的方格阵 */
function ArraySandbox() {
  const [a, setA] = useState(3); // 行
  const [b, setB] = useState(4); // 列
  const reset = () => {
    setA(3);
    setB(4);
  };
  const cell = 23;

  return (
    <VizPanel
      title="拖滑块搭一个方块阵"
      onReset={reset}
      controls={
        <>
          <Slider label="行数 a" value={a} min={1} max={12} step={1} onChange={setA} />
          <Slider label="列数 b" value={b} min={1} max={12} step={1} onChange={setB} />
          <div className="flex justify-center pt-1">
            <button
              onClick={() => {
                setA(b);
                setB(a);
              }}
              className="text-sm px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/25 transition-colors"
            >
              🔄 交换：把矩形转 90°
            </button>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 320 300" className="w-full max-h-80 mx-auto">
        {Array.from({ length: a * b }, (_, k) => {
          const i = Math.floor(k / b);
          const j = k % b;
          return (
            <rect
              key={k}
              x={16 + j * cell}
              y={10 + i * cell}
              width={cell - 2}
              height={cell - 2}
              rx={3}
              fill="#818cf8"
              className="transition-all duration-300"
            />
          );
        })}
        {/* 行、列标注 */}
        <text x={16 + (b * cell) / 2} y={10 + a * cell + 16} textAnchor="middle" fontSize={13} className="fill-zinc-500 dark:fill-zinc-400">
          每行 {b} 个
        </text>
        <text
          x={8}
          y={10 + (a * cell) / 2}
          textAnchor="middle"
          fontSize={13}
          className="fill-zinc-500 dark:fill-zinc-400"
          transform={`rotate(-90 8 ${10 + (a * cell) / 2})`}
        >
          共 {a} 行
        </text>
      </svg>
      <div className="px-4 pb-3 text-center text-lg font-medium">
        <TeX math={`${a} \\times ${b} = ${a * b}`} />
        <span className="text-sm text-zinc-500 ml-2">（{a} 行，每行 {b} 个，一共 {a * b} 个方格）</span>
      </div>
    </VizPanel>
  );
}

/** 沙盒二：分配律 —— 一刀切成两块 */
function DistributiveSandbox() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(5);
  const [c, setC] = useState(2);
  const reset = () => {
    setA(4);
    setB(5);
    setC(2);
  };
  const cell = 22;

  return (
    <VizPanel
      title="一刀下去，一个乘法变两个"
      onReset={reset}
      controls={
        <>
          <Slider label="行数 a" value={a} min={1} max={8} step={1} onChange={setA} />
          <Slider label="左边列数 b" value={b} min={1} max={6} step={1} onChange={setB} />
          <Slider label="右边列数 c" value={c} min={1} max={6} step={1} onChange={setC} />
        </>
      }
    >
      <svg viewBox="0 0 300 210" className="w-full max-h-64 mx-auto">
        {Array.from({ length: a * (b + c) }, (_, k) => {
          const i = Math.floor(k / (b + c));
          const j = k % (b + c);
          const left = j < b;
          return (
            <rect
              key={k}
              x={14 + j * cell + (left ? 0 : 6)}
              y={10 + i * cell}
              width={cell - 2}
              height={cell - 2}
              rx={3}
              fill={left ? "#f472b6" : "#38bdf8"}
              className="transition-all duration-300"
            />
          );
        })}
        {/* 切割线 */}
        <line
          x1={14 + b * cell + 2}
          y1={4}
          x2={14 + b * cell + 2}
          y2={16 + a * cell}
          strokeDasharray="4 4"
          strokeWidth={2}
          className="stroke-zinc-400 dark:stroke-zinc-500"
        />
        <text x={14 + (b * cell) / 2} y={30 + a * cell} textAnchor="middle" fontSize={13} fill="#f472b6" fontWeight="bold">
          {a}×{b} = {a * b}
        </text>
        <text x={20 + b * cell + (c * cell) / 2} y={30 + a * cell} textAnchor="middle" fontSize={13} fill="#38bdf8" fontWeight="bold">
          {a}×{c} = {a * c}
        </text>
      </svg>
      <div className="px-4 pb-3 text-center font-medium">
        <TeX math={`${a} \\times (${b} + ${c}) = ${a} \\times ${b} + ${a} \\times ${c} = ${a * b} + ${a * c} = ${a * (b + c)}`} />
      </div>
    </VizPanel>
  );
}

export default function MultiplicationArea() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          教室里的座位、巧克力上的小格、瓷砖铺的地板——它们都是<b>一行一行、整整齐齐</b>排好的。
          要数清一共有多少，一个一个点太慢了！
        </p>
        <p>
          乘法就是为这种「排成方阵的东西」发明的快捷键。它不是一张要死背的口诀表，
          而是一幅<b>能看见的图</b>：一块长方形。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：搭一个方块阵">
        <p>
          <TeX math="3 \times 4" /> 的意思是「3 行，每行 4 个」。拖动滑块，注意看：
          方块阵永远是一个<b>长方形</b>，乘积就是它包含的方格总数——也就是这块长方形的
          <b>面积</b>！
        </p>
        <ArraySandbox />
        <p className="text-sm text-zinc-500">
          试试：摆出 6×2，再按「交换」。矩形躺下变站起，方格总数变了吗？再试试 a 和 b 一样大——你搭出了一个正方形！
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          为什么 <TeX math="3 \times 4 = 4 \times 3" />？不用背！把长方形<b>转 90°</b>：
          「3 行 4 列」变成「4 行 3 列」，可它还是原来那块长方形，一个方格都没多没少。
          <b>交换律不是规定，是转个身就能看见的事实</b>。
        </p>
        <p>
          口诀表里的每一句，其实都是一块长方形的面积。忘了 7×8？没关系，
          你随时可以在心里把那块 7 行 8 列的长方形搭出来。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：一刀切出分配律">
        <p>
          大长方形可以<b>切成两块小的</b>：沿一条竖线切开，粉色一块 + 蓝色一块 = 整块。
          这就是分配律——听起来高深，看起来就是切蛋糕。
        </p>
        <DistributiveSandbox />
        <p className="text-sm text-zinc-500">
          试试：摆出 7×(5+1)。这说明 7×6 可以拆成 7×5 + 7×1 = 35 + 7 = 42——忘了口诀也能自己算出来！
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="7×9 有点难记。能用切长方形的办法，把它变成两个简单乘法吗？"
          hint="9 离哪个整十数最近？切成 10 列再「去掉」1 列，或者切成 5 列加 4 列。"
        >
          好几种切法！比如 7×9 = 7×5 + 7×4 = 35 + 28 = 63。
          更妙的是「反着切」：7×9 就是 7×10 的长方形<b>去掉一列</b>，70 − 7 = 63。
          会切长方形的人，永远不怕忘口诀。
        </Reveal>
        <Reveal
          question="12 个方格能摆成几种不同的长方形？"
          hint="试试 1 行、2 行、3 行……每行还能整整齐齐吗？"
        >
          1×12、2×6、3×4，再加上转过来的 12×1、6×2、4×3。
          有的数很「随和」（12 能摆好多种），有的数很「倔强」——比如 7，只能摆成 1×7 一长条。
          这种倔强的数，以后你会认识它们的大名：<b>质数</b>。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「乘法会让数变大」">
          不一定哦！5×1 = 5，一点没变大；5×0 = 0，直接清零了——0 行的方块阵就是空空的地板。
          乘法是「按行数复制」，复制 1 次还是原样，复制 0 次就什么都没有。
          以后学了分数你还会看到：乘 <TeX math="\frac{1}{2}" /> 反而会变小。
        </Misconception>
        <Misconception wrong="「3×4 和 4×3 是两道不同的题，要分别背」">
          它们是<b>同一块长方形</b>，只是躺着看和站着看的区别。在沙盒里按一下「交换」就明白了。
          所以口诀表其实只需要记一半——知道 3×4 = 12，就免费获得 4×3 = 12。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question="教室里的座位有 5 行，每行 6 个，一共多少个座位？"
          options={[
            { text: "11 个", correct: false, explain: "5+6=11 是加法。可这里是 5 行「每行都有」6 个，要用乘法：5×6。" },
            { text: "30 个", correct: true, explain: "对！5 行 6 列的长方形，面积是 5×6 = 30。" },
            { text: "56 个", correct: false, explain: "56 是把 5 和 6 拼在一起，不是乘。摆成方块阵数一数：是 30。" },
          ]}
        />
        <Quiz
          question={
            <>
              要算 <TeX math="7 \times 12" />，下面哪种「切法」是对的？
            </>
          }
          options={[
            { text: "7×10 + 7×2 = 70 + 14 = 84", correct: true, explain: "对！把 12 列切成 10 列和 2 列，两块面积一加就行。" },
            { text: "7×10 + 2 = 72", correct: false, explain: "差一点！切下来的那块是 7 行 2 列，有 7×2 = 14 个格子，不是 2 个。" },
            { text: "7×1 + 7×2 = 21", correct: false, explain: "12 拆成了 1 和 2？那是把「12」的数字拆开了，12 = 10 + 2 才对。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          「乘法是面积」这个眼光会一直陪着你：接下来<b>分数</b>要切的长条和披萨、
          初中<b>勾股定理</b>里三个正方形的面积游戏，甚至大学里矩阵的「面积缩放率」，
          全都从这块小小的长方形出发。
        </p>
      </Section>
    </>
  );
}
