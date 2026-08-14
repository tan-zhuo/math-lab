import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";

const COLS = 12;
const ROWS = 8;
const CELL = 30;
const CX = (COLS * CELL) / 2; // 180
const CY = (ROWS * CELL) / 2; // 120
const PALETTE = ["#818cf8", "#facc15", "#34d399"];

const DEFAULT_PATTERN = ["2,2", "3,2", "4,2", "2,3", "2,4", "3,4", "2,5"];

/** 沙盒一：会转的镜子 */
function MirrorSandbox() {
  const [cells, setCells] = useState<string[]>(DEFAULT_PATTERN);
  const [deg, setDeg] = useState(90); // 镜子线与水平方向的夹角
  const reset = () => {
    setCells(DEFAULT_PATTERN);
    setDeg(90);
  };

  const toggle = (x: number, y: number) => {
    const key = `${x},${y}`;
    setCells((cs) => (cs.includes(key) ? cs.filter((c) => c !== key) : [...cs, key]));
  };

  const rad = (deg * Math.PI) / 180;
  const c2 = Math.cos(2 * rad);
  const s2 = Math.sin(2 * rad);
  // 把点 (px,py) 沿过中心的镜子线翻过去
  const mirror = (px: number, py: number): [number, number] => {
    const dx = px - CX;
    const dy = py - CY;
    return [CX + dx * c2 + dy * s2, CY + dx * s2 - dy * c2];
  };
  const lx = Math.cos(rad) * 400;
  const ly = Math.sin(rad) * 400;

  return (
    <VizPanel
      title="点格子放色块，转动镜子看镜像"
      onReset={reset}
      controls={
        <Slider label="镜子角度" value={deg} min={0} max={180} step={5} onChange={setDeg} format={(v) => `${v}°`} />
      }
    >
      <svg viewBox={`0 0 ${COLS * CELL} ${ROWS * CELL}`} className="w-full">
        {/* 网格（可点击） */}
        {Array.from({ length: COLS * ROWS }, (_, k) => {
          const x = k % COLS;
          const y = Math.floor(k / COLS);
          return (
            <rect
              key={k}
              x={x * CELL}
              y={y * CELL}
              width={CELL}
              height={CELL}
              fill="transparent"
              className="stroke-zinc-200 dark:stroke-zinc-800 hover:fill-indigo-500/10 cursor-pointer"
              onClick={() => toggle(x, y)}
            />
          );
        })}
        {/* 原图案 */}
        {cells.map((key) => {
          const [x, y] = key.split(",").map(Number);
          return (
            <rect
              key={key}
              x={x * CELL + 2}
              y={y * CELL + 2}
              width={CELL - 4}
              height={CELL - 4}
              rx={4}
              fill={PALETTE[(x + y) % 3]}
              className="pointer-events-none"
            />
          );
        })}
        {/* 镜像（半透明幻影） */}
        {cells.map((key) => {
          const [x, y] = key.split(",").map(Number);
          const [mx, my] = mirror(x * CELL + CELL / 2, y * CELL + CELL / 2);
          return (
            <rect
              key={`m${key}`}
              x={mx - CELL / 2 + 2}
              y={my - CELL / 2 + 2}
              width={CELL - 4}
              height={CELL - 4}
              rx={4}
              fill={PALETTE[(x + y) % 3]}
              opacity={0.45}
              strokeDasharray="4 3"
              strokeWidth={1.5}
              className="stroke-zinc-500 dark:stroke-zinc-400 pointer-events-none"
              transform={`rotate(${(2 * deg) % 90} ${mx} ${my})`}
            />
          );
        })}
        {/* 镜子线 */}
        <line x1={CX - lx} y1={CY - ly} x2={CX + lx} y2={CY + ly} stroke="#f472b6" strokeWidth={2.5} strokeDasharray="8 5" className="pointer-events-none" />
        <circle cx={CX} cy={CY} r={4} fill="#f472b6" className="pointer-events-none" />
      </svg>
      <div className="px-4 pb-3 text-center text-sm text-zinc-500">
        实心的是你摆的图案，虚边半透明的是镜子里的它
      </div>
    </VizPanel>
  );
}

/** 正 n 边形顶点（顶点朝上） */
function polyPoints(n: number, cx: number, cy: number, r: number): string {
  return Array.from({ length: n }, (_, i) => {
    const a = ((-90 + (i * 360) / n) * Math.PI) / 180;
    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
  }).join(" ");
}

const SHAPES = [
  { n: 3, name: "正三角形", color: "#34d399" },
  { n: 4, name: "正方形", color: "#818cf8" },
  { n: 5, name: "正五边形", color: "#facc15" },
];

/** 沙盒二：转一转，什么时候和幻影重合？ */
function RotationSandbox() {
  const [n, setN] = useState(4);
  const [angle, setAngle] = useState(0);
  const reset = () => {
    setN(4);
    setAngle(0);
  };
  const shape = SHAPES.find((s) => s.n === n) ?? SHAPES[1];
  const step = 360 / n;
  const off = angle % step;
  const snapped = Math.min(off, step - off) <= 4; // 离重合角 ±4° 以内
  const pts = polyPoints(n, 110, 112, 78);

  return (
    <VizPanel
      title="旋转对称：转多少度还是它自己？"
      onReset={reset}
      controls={
        <>
          <div className="flex items-center gap-2 text-sm">
            <span className="w-24 shrink-0 text-zinc-600 dark:text-zinc-400">选图形</span>
            {SHAPES.map((s) => (
              <button
                key={s.n}
                onClick={() => {
                  setN(s.n);
                  setAngle(0);
                }}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  n === s.n
                    ? "bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-medium"
                    : "bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
          <Slider label="旋转角度" value={angle} min={0} max={360} step={1} onChange={setAngle} format={(v) => `${v}°`} />
        </>
      }
    >
      <svg viewBox="0 0 220 224" className="w-full max-h-72 mx-auto">
        {/* 幻影：留在原地的它 */}
        <polygon points={pts} fill={shape.color} opacity={0.2} />
        <polygon points={pts} fill="none" strokeWidth={2} strokeDasharray="5 4" stroke={shape.color} opacity={0.6} />
        {/* 旋转中的它 */}
        <g transform={`rotate(${angle} 110 112)`}>
          <polygon
            points={pts}
            fill={shape.color}
            opacity={0.55}
            stroke={snapped ? "#f472b6" : shape.color}
            strokeWidth={snapped ? 5 : 2}
          />
          {/* 顶点小标记，看得出真的在转 */}
          <circle cx={110} cy={112 - 78} r={5} fill="#f472b6" />
        </g>
        <circle cx={110} cy={112} r={3} className="fill-zinc-500 dark:fill-zinc-400" />
      </svg>
      <div className="px-4 pb-3 text-center font-medium">
        {snapped && angle > 2 ? (
          <span className="text-pink-600 dark:text-pink-400">
            咔哒！重合了 ✨ {shape.name}每转 {step}° 就和幻影重合一次
          </span>
        ) : (
          <span className="text-sm text-zinc-500">
            慢慢转……盯着粉色小点，找到让图形和虚线幻影完全重合的角度（提示：360° ÷ {n} = {step}°）
          </span>
        )}
      </div>
    </VizPanel>
  );
}

export default function ShapesSymmetry() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          蝴蝶的翅膀、雪花的花纹、剪纸窗花……为什么它们让人觉得「好看」？
          偷偷告诉你：<b>好看是有数学原因的</b>。
        </p>
        <p>
          这个原因叫<b>对称</b>：沿一条线对折能完全重合，或者转一转还是原来的样子。
          今天我们造一面数学镜子，亲手玩一玩对称。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：会转的镜子">
        <p>
          粉色虚线是一面镜子。你在格子里摆的每个色块，镜子里都有一个「双胞胎」。
          <b>点击格子</b>可以增删色块，拖滑块可以把镜子转到任何角度——注意看双胞胎怎么跟着跑！
        </p>
        <MirrorSandbox />
        <p className="text-sm text-zinc-500">
          试试：把色块摆在镜子线上会怎样？把镜子转到 0°（横躺），镜像去哪了？
          能不能摆出一个图案，让它和自己的镜像<b>正好重合</b>？（那你就造出了一个轴对称图形！）
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          <b>轴对称</b>的意思是：图形里藏着一条「折痕线」，沿它对折，左右两半严丝合缝。
          镜子做的事就是「翻过去」：每个点跳到镜子线的另一边，跳的距离和原来一样远。
        </p>
        <p>
          对称轴不止竖着一种！它可以横着、斜着、任何角度——重要的不是方向，
          而是<b>「折过去能不能重合」</b>这一件事。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：转一转还是它">
        <p>
          对称还有另一种玩法：不折，<b>转</b>。把图形绕中心慢慢转，转到某个角度，
          它会「咔哒」一声和原来的自己重合——好像根本没动过！
        </p>
        <RotationSandbox />
        <p className="text-sm text-zinc-500">
          试试：正方形转到 90°、180°、270°、360° 各响一次「咔哒」。换成正五边形呢？
          边越多的图形，是不是「咔哒」得越勤快？
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="圆有多少条对称轴？"
          hint="随便挑一条穿过圆心的直线，沿它对折试试。再挑一条呢？"
        >
          <b>无数条</b>！任何一条穿过圆心的直线都是对称轴，怎么折都重合。
          而且随便转多少度，圆还是那个圆。圆是对称界的冠军——这也是为什么车轮、井盖都做成圆的。
        </Reveal>
        <Reveal
          question="正方形转 90° 就重合，长方形（长宽不同的）为什么要转 180° 才行？"
          hint="转 90° 后，原来横着的长边变成竖着的了……"
        >
          转 90° 后，长方形的长边站了起来：本来是「躺着的胖子」，变成了「站着的瘦子」，
          当然对不上！要转满 180°，长边重新躺平，才能重合。
          正方形四条边一样长，横竖没区别，所以 90° 就够了。<b>越「平等」的图形，对称本领越强</b>。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「平行四边形沿对角线对折能重合，所以它有对称轴」">
          剪一个普通的平行四边形（不是菱形、不是长方形），沿对角线真的折一下——
          两半会岔开，根本对不齐！它骗过了很多人的眼睛。
          平行四边形的本事是<b>转 180° 重合</b>（旋转对称），但一条对称轴都没有。
        </Misconception>
        <Misconception wrong="「对称轴都是竖着的一条线」">
          课本上的例子常画成竖的，但对称轴可以朝任何方向。
          去沙盒里把镜子转到 45° 看看！正方形就有 4 条对称轴：横的、竖的，还有两条斜着走对角线的。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question="正五边形绕中心旋转，最少转多少度能和原来重合？"
          options={[
            { text: "90°", correct: false, explain: "90° 是正方形的「咔哒角」。五边形要用 360° 除以 5 算。" },
            { text: "72°", correct: true, explain: "对！360° ÷ 5 = 72°。5 个一模一样的顶点轮流坐庄，每转 1/5 圈就换一次班。" },
            { text: "120°", correct: false, explain: "120° 是正三角形的（360° ÷ 3）。五边形的顶点更多，「咔哒」得更快。" },
          ]}
        />
        <Quiz
          question="下面哪个图形的对称轴最多？"
          options={[
            { text: "等边三角形", correct: false, explain: "它有 3 条（每个顶点到对边中点一条），已经很不错了，但还有更强的。" },
            { text: "正方形", correct: false, explain: "它有 4 条（2 条横竖 + 2 条对角线），可惜冠军另有其人。" },
            { text: "圆", correct: true, explain: "对！圆有无数条对称轴——穿过圆心的每一条直线都算。没有图形能赢过它。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          「翻过去」「转一转」其实是图形的两种<b>运动</b>。到了初中，你会给它们起正式的名字——
          轴对称、旋转、平移，还会发现「全等」就是「搬得动」：几何变换是看图形的第二双眼睛。
        </p>
      </Section>
    </>
  );
}
