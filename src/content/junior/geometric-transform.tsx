import { useEffect, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 背景方格纸 */
function Grid({ w, h, step }: { w: number; h: number; step: number }) {
  const vLines = [];
  const hLines = [];
  for (let x = 0; x <= w; x += step) {
    vLines.push(
      <line key={`v${x}`} x1={x} y1={0} x2={x} y2={h} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={1} />
    );
  }
  for (let y = 0; y <= h; y += step) {
    hLines.push(
      <line key={`h${y}`} x1={0} y1={y} x2={w} y2={y} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={1} />
    );
  }
  return (
    <>
      {vLines}
      {hLines}
    </>
  );
}

/** L 形多边形（不对称，翻转后一眼能看出来），以自身中心为原点的局部坐标 */
const L_POINTS = "-16,-32 6,-32 6,10 26,10 26,32 -16,32";

/** 沙盒一：平移 + 旋转 + 翻转，形状大小始终不变（全等） */
function CongruenceSandbox() {
  const GRID = 20; // 1 格 = 20px
  const CX = 120;
  const CY = 150;
  const [dx, setDx] = useState(6);
  const [dy, setDy] = useState(0);
  const [angle, setAngle] = useState(0);
  const [mirror, setMirror] = useState(false);
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef<number | null>(null);

  const reset = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setPlaying(false);
    setDx(6);
    setDy(0);
    setAngle(0);
    setMirror(false);
  };

  // 组件卸载时取消动画
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const play = () => {
    if (playing) return;
    setPlaying(true);
    const duration = 5000; // 5 秒慢动作转一圈
    const start = performance.now();
    const from = angle;
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      setAngle(Math.round((from + 360 * t) % 360));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setAngle(from);
        setPlaying(false);
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const tx = CX + dx * GRID;
  const ty = CY - dy * GRID; // 屏幕 y 向下，所以减

  return (
    <VizPanel
      title="半透明的是原图形，实心的是变换后的图形"
      onReset={reset}
      controls={
        <>
          <Slider label="右移 dx" value={dx} min={-2} max={12} step={1} onChange={setDx} format={(v) => `${v} 格`} />
          <Slider label="上移 dy" value={dy} min={-5} max={5} step={1} onChange={setDy} format={(v) => `${v} 格`} />
          <Slider label="旋转角度" value={angle} min={0} max={360} step={5} onChange={setAngle} format={(v) => `${v}°`} />
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => setMirror((m) => !m)}
              className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                mirror
                  ? "border-pink-400 bg-pink-500/15 text-pink-600 dark:text-pink-400"
                  : "border-zinc-300 dark:border-zinc-700 hover:border-pink-400"
              }`}
            >
              {mirror ? "🪞 镜像：开" : "🪞 镜像：关"}
            </button>
            <button
              onClick={play}
              disabled={playing}
              className="text-xs px-2.5 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 disabled:opacity-50 transition-colors"
            >
              {playing ? "旋转中…" : "▶ 播放旋转过程"}
            </button>
            <span className="text-xs text-zinc-500 ml-auto">
              形状与大小：始终没变 ✔（全等）
            </span>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 460 300" className="w-full">
        <Grid w={460} h={300} step={GRID} />
        {/* 原图形：半透明留在原地 */}
        <polygon
          points={L_POINTS}
          transform={`translate(${CX} ${CY})`}
          fill="#818cf8"
          opacity={0.25}
          stroke="#818cf8"
          strokeWidth={1.5}
          strokeDasharray="4 3"
        />
        {/* 变换后的图形：先镜像、再旋转、最后平移（SVG transform 从右往左作用） */}
        <polygon
          points={L_POINTS}
          transform={`translate(${tx} ${ty}) rotate(${-angle}) scale(${mirror ? -1 : 1} 1)`}
          fill="#818cf8"
          opacity={0.9}
          stroke="#4f46e5"
          strokeWidth={2}
        />
        {/* 两个中心之间的连线，提示“搬运”路径 */}
        <line x1={CX} y1={CY} x2={tx} y2={ty} stroke="#f472b6" strokeWidth={1.5} strokeDasharray="3 4" opacity={0.7} />
        <circle cx={CX} cy={CY} r={3} fill="#f472b6" opacity={0.7} />
        <circle cx={tx} cy={ty} r={3} fill="#f472b6" />
      </svg>
    </VizPanel>
  );
}

/** 沙盒二：相似缩放，边长 ×k，面积 ×k² */
function SimilaritySandbox() {
  const GRID = 40; // 1 单位 = 40px
  const OX = 60;
  const OY = 230; // 左下角固定不动
  const BASE_W = 3; // 底 3
  const BASE_H = 2; // 高 2
  const [k, setK] = useState(1.5);
  const reset = () => setK(1.5);

  const w = BASE_W * k * GRID;
  const h = BASE_H * k * GRID;
  const area = BASE_W * BASE_H * k * k;

  return (
    <VizPanel
      title="矩形放大 k 倍（左下角固定）"
      onReset={reset}
      controls={
        <Slider label="缩放比例 k" value={k} min={0.5} max={2.5} step={0.1} onChange={setK} format={(v) => `×${v.toFixed(1)}`} />
      }
    >
      <svg viewBox="0 0 460 260" className="w-full">
        <Grid w={460} h={260} step={GRID} />
        {/* 放大后的矩形 */}
        <rect x={OX} y={OY - h} width={w} height={h} fill="#34d399" opacity={0.55} stroke="#059669" strokeWidth={2} />
        {/* 原矩形：虚线轮廓留在原地 */}
        <rect
          x={OX}
          y={OY - BASE_H * GRID}
          width={BASE_W * GRID}
          height={BASE_H * GRID}
          fill="none"
          stroke="#818cf8"
          strokeWidth={2}
          strokeDasharray="5 4"
        />
        {/* 底边标注 */}
        <text x={OX + w / 2} y={OY + 18} textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400" fontSize={13}>
          底 = {(BASE_W * k).toFixed(1)}
        </text>
        <text x={OX + w + 10} y={OY - h / 2} className="fill-emerald-600 dark:fill-emerald-400" fontSize={13}>
          高 = {(BASE_H * k).toFixed(1)}
        </text>
        <text x={OX + 8} y={OY - h - 8} className="fill-zinc-500" fontSize={12}>
          虚线 = 原图（底 3、高 2、面积 6）
        </text>
      </svg>
      <div className="px-4 pb-3 grid grid-cols-3 gap-2 text-center text-sm">
        <div className="rounded-lg bg-zinc-100 dark:bg-zinc-800 py-2">
          <div className="text-xs text-zinc-500">边长倍数</div>
          <div className="font-mono font-bold text-indigo-500">×{k.toFixed(1)}</div>
        </div>
        <div className="rounded-lg bg-zinc-100 dark:bg-zinc-800 py-2">
          <div className="text-xs text-zinc-500">面积</div>
          <div className="font-mono font-bold">{area.toFixed(2)}</div>
        </div>
        <div className="rounded-lg bg-zinc-100 dark:bg-zinc-800 py-2">
          <div className="text-xs text-zinc-500">面积倍数</div>
          <div className="font-mono font-bold text-emerald-500">×{(k * k).toFixed(2)}</div>
        </div>
      </div>
    </VizPanel>
  );
}

export default function GeometricTransform() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          小学时你判断两个图形「一样不一样」，靠的是眼睛。但眼睛会骗人：一个图形转了个角度、翻了个面，
          看起来就「变了」。数学的办法是<b>把图形动起来</b>——如果能通过平移、旋转、翻转把一个图形
          <b>严丝合缝地搬到</b>另一个上面，它们就是同一个形状，叫<b>全等</b>。
        </p>
        <p>
          再加上「放大缩小」这一招，就得到<b>相似</b>。全等和相似是初中几何证明题的两大主角，
          而「用变换看图形」这个视角，会一直用到大学的线性代数。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：搬得动，就是全等">
        <p>
          下面这个 L 形，半透明的留在原地当「底片」。拖动滑块把实心的那个<b>平移</b>（dx、dy）、
          <b>旋转</b>，或点开<b>镜像</b>把它翻个面。注意看：不管你怎么折腾，
          它盖住的格子数、每条边的长度<b>一格都没变</b>。
        </p>
        <CongruenceSandbox />
        <p className="text-sm text-zinc-500">
          试试：点「▶ 播放旋转过程」看慢动作转一整圈——图形一路上一直是同一个 L 形。
          再把镜像打开，试着只用平移和旋转把它转回原来的样子，能做到吗？
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          平移、旋转、翻转（轴对称）有个共同的名字：<b>刚体变换</b>——「刚」就是硬邦邦、不变形。
          它们只改变图形<b>在哪、朝哪</b>，绝不改变图形<b>是什么</b>：
          边长、角度、周长、面积，全都原封不动。
        </p>
        <p>
          所以「全等」的判断可以翻译成一句大白话：<b>能不能把一个搬到另一个上，完全重合？</b>
          能搬（允许翻面）就全等。刚才沙盒里你已经亲手「搬」过了。
          唯一的例外是镜像：翻过面的图形，如果本身不对称（比如 L 形），
          只靠平移旋转是转不回去的——它是原图的「镜中兄弟」，但仍然全等。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：缩放与相似">
        <p>
          现在允许图形<b>放大缩小</b>：每条边都乘同一个倍数 <TeX math="k" />，形状不变、大小改变，
          这就是<b>相似</b>。重点盯着下面的<b>面积倍数</b>——它和边长倍数<b>不一样</b>！
        </p>
        <SimilaritySandbox />
        <p className="text-sm text-zinc-500">
          试试：把 k 调到 2，底和高各变 2 倍，面积却从 6 变成 24——是 4 倍！
          因为长和宽<b>各自</b>乘了 2，面积乘了 <TeX math="2\times 2 = 4" />。
          一般地：边长 <TeX math="\times k" />，面积 <TeX math="\times k^2" />。
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="把一个图形先旋转 90°，再平移 5 格，它和原图形还全等吗？"
          hint="想想「搬运」：两次搬运连起来，还是一次搬运吗？"
        >
          全等。旋转不改变形状大小，平移也不改变，两步接力做完当然还是不变。
          刚体变换<b>随便串多少个</b>，结果仍然是刚体变换——这也是为什么证全等时可以「先转再搬」自由组合。
        </Reveal>
        <Reveal
          question="一张地图的比例尺是 1:10000（长度缩小一万倍）。地图上 1 平方厘米，对应实际多大面积？"
          hint="面积倍数不是 k，是 k²。"
        >
          长度缩小 <TeX math="10^4" /> 倍，面积就缩小 <TeX math="(10^4)^2 = 10^8" /> 倍。
          所以 1 平方厘米对应 <TeX math="10^8" /> 平方厘米 = 1 万平方米，差不多一个半足球场。
          直接用 1:10000 算面积会少算一万倍——地图和模型问题最容易栽在这里。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「相似比是 k，面积也是 k 倍」">
          反例就在沙盒里：k = 2 时，3×2 的矩形变成 6×4，面积从 6 变成 24，是 <b>4 倍</b>不是 2 倍。
          面积是「长 × 宽」，两个方向<b>各</b>放大 k 倍，所以面积是 <TeX math="k^2" /> 倍。
          同理，体积（三个方向）是 <TeX math="k^3" /> 倍。
        </Misconception>
        <Misconception wrong="「旋转以后图形就变了，和原来不是同一个形状」">
          转动的只是<b>摆放方向</b>，不是形状本身。把 ▲ 转成 ▼，每条边还是那么长，每个角还是那么大，
          两者完全重合得上——全等。判断形状时永远别被「摆得正不正」迷惑：
          考试里故意斜着放的三角形，和摆正的可能是同一个。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question={
            <>
              把一个三角形按 <TeX math="k=3" /> 放大（每条边变 3 倍），面积变成原来的几倍？
            </>
          }
          options={[
            { text: "3 倍", correct: false, explain: "3 是边长的倍数。面积在两个方向上各放大 3 倍，要相乘。" },
            { text: "6 倍", correct: false, explain: "3+3=6 是把两个方向的倍数加起来了，面积倍数要相乘：3×3。" },
            { text: "9 倍", correct: true, explain: "对！面积倍数 = k² = 3² = 9。底变 3 倍、高也变 3 倍，面积 = ½×底×高，变 9 倍。" },
          ]}
        />
        <Quiz
          question="一个图形先平移 4 格，再翻转（镜像）一次，得到的新图形与原图形的关系是？"
          options={[
            { text: "全等", correct: true, explain: "平移和翻转都是刚体变换，边长角度全不变，能完全重合——全等（镜像也算全等）。" },
            { text: "相似但不全等", correct: false, explain: "「相似但不全等」需要大小改变。这里没有缩放，大小没变。" },
            { text: "既不全等也不相似", correct: false, explain: "形状和大小都没变，怎么会「不像」呢？只是位置和朝向变了。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          往回看，小学的「轴对称图形」就是翻转变换的特例：对称图形是<b>翻转后能和自己重合</b>的图形。
          往前看，高中会用坐标把变换写成公式，而到了大学线性代数，旋转、镜像、缩放统统变成
          <b>矩阵乘法</b>——你今天拖的每一个滑块，将来都对应一个矩阵。「变换是看几何的第二双眼睛」，
          这双眼睛会越用越亮。
        </p>
      </Section>
    </>
  );
}
