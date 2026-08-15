import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：平行四边形剪一刀变长方形 */
function ParaSandbox() {
  const [t, setT] = useState(1); // 0 原样 1 剪开 2 拼好
  const [slant, setSlant] = useState(60);
  const reset = () => {
    setT(0);
    setSlant(60);
  };
  const b = 200;
  const h = 100;
  const ox = 60;
  const oy = 180;
  const off = slant;

  return (
    <VizPanel
      title="核心沙盒：平行四边形，剪一刀就是长方形"
      onReset={reset}
      controls={
        <>
          <Slider label="歪斜程度" value={slant} min={0} max={110} step={10} onChange={setSlant} format={(v) => String(v)} />
          <div className="flex gap-2">
            {["① 原样", "② 剪下三角", "③ 挪到右边"].map((x, i) => (
              <button
                key={i}
                onClick={() => setT(i)}
                className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                  t === i ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" : "border-zinc-200 dark:border-zinc-800"
                }`}
              >
                {x}
              </button>
            ))}
          </div>
        </>
      }
    >
      <svg viewBox="0 0 400 220" className="w-full select-none">
        {t < 2 ? (
          <>
            {/* 主体：梯形部分 */}
            <polygon
              points={`${ox + off},${oy - h} ${ox + off + b},${oy - h} ${ox + b},${oy} ${ox + off},${oy}`}
              fill="#818cf855" stroke="#818cf8" strokeWidth={2} />
            {/* 左边小三角 */}
            <polygon
              points={`${ox + off},${oy - h} ${ox + off},${oy} ${ox},${oy}`}
              fill={t === 1 ? "#34d39988" : "#818cf855"}
              stroke={t === 1 ? "#34d399" : "#818cf8"} strokeWidth={2}
              strokeDasharray={t === 1 ? "5 4" : undefined} />
            {t === 1 && (
              <line x1={ox + off} y1={oy - h} x2={ox + off} y2={oy} stroke="#f43f5e" strokeWidth={2.4} strokeDasharray="6 4" />
            )}
          </>
        ) : (
          <>
            <polygon
              points={`${ox + off},${oy - h} ${ox + off + b},${oy - h} ${ox + off + b},${oy} ${ox + off},${oy}`}
              fill="#818cf855" stroke="#818cf8" strokeWidth={2} />
            <polygon
              points={`${ox + off + b},${oy - h} ${ox + off + b + off},${oy} ${ox + off + b},${oy}`}
              fill="#34d39988" stroke="#34d399" strokeWidth={2} opacity={0} />
          </>
        )}
        {/* 高 */}
        <line x1={ox + off + b + 14} y1={oy - h} x2={ox + off + b + 14} y2={oy}
          className="stroke-zinc-500" strokeWidth={1.4} strokeDasharray="4 3" />
        <text x={ox + off + b + 20} y={oy - h / 2} fontSize={12} className="fill-zinc-500">高</text>
        <text x={ox + off + b / 2} y={oy + 20} textAnchor="middle" fontSize={12} className="fill-zinc-500">底</text>
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        {t === 0 && "一个歪着的平行四边形。它的面积怎么算？"}
        {t === 1 && "沿着高剪下左边那个三角形（绿色）。"}
        {t === 2 && "把三角形挪到右边——正好补成一个长方形！面积一点没变。"}
      </p>
      <p className="text-center text-sm mt-1">
        <TeX math="S=\text{底}\times\text{高}" />
      </p>
    </VizPanel>
  );
}

/** 沙盒二：三角形和梯形 —— 两个拼一个 */
function TriTrapSandbox() {
  const [mode, setMode] = useState<"tri" | "trap">("tri");
  const [flip, setFlip] = useState(false);
  const reset = () => {
    setMode("tri");
    setFlip(false);
  };
  const ox = 70;
  const oy = 175;
  const b = 170;
  const h = 105;
  const a = 90; // 梯形上底

  return (
    <VizPanel
      title="动手操作：两个一模一样的，拼成一个平行四边形"
      onReset={reset}
      controls={
        <>
          <div className="flex gap-2">
            {(["tri", "trap"] as const).map((k) => (
              <button
                key={k}
                onClick={() => { setMode(k); setFlip(false); }}
                className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                  mode === k ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" : "border-zinc-200 dark:border-zinc-800"
                }`}
              >
                {k === "tri" ? "三角形" : "梯形"}
              </button>
            ))}
          </div>
          <button
            onClick={() => setFlip((v) => !v)}
            className="text-sm px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
          >
            {flip ? "拿走第二个" : "复制一个转 180° 拼上"}
          </button>
        </>
      }
    >
      <svg viewBox="0 0 400 210" className="w-full select-none">
        {mode === "tri" ? (
          <>
            <polygon points={`${ox},${oy} ${ox + b},${oy} ${ox + 55},${oy - h}`}
              fill="#818cf855" stroke="#818cf8" strokeWidth={2} />
            {flip && (
              <polygon points={`${ox + b},${oy} ${ox + 55},${oy - h} ${ox + b + 55},${oy - h}`}
                fill="#f472b655" stroke="#f472b6" strokeWidth={2} />
            )}
          </>
        ) : (
          <>
            <polygon points={`${ox},${oy} ${ox + b},${oy} ${ox + b - 30},${oy - h} ${ox + 40},${oy - h}`}
              fill="#818cf855" stroke="#818cf8" strokeWidth={2} />
            {flip && (
              <polygon points={`${ox + b},${oy} ${ox + b - 30},${oy - h} ${ox + b + a + 10},${oy - h} ${ox + b + a + 40},${oy}`}
                fill="#f472b655" stroke="#f472b6" strokeWidth={2} opacity={0.9} />
            )}
          </>
        )}
        <text x={ox} y={oy + 20} fontSize={12} className="fill-zinc-500">
          {mode === "tri" ? "底" : "下底"}
        </text>
        {mode === "trap" && <text x={ox + 40} y={oy - h - 8} fontSize={12} className="fill-zinc-500">上底</text>}
      </svg>
      <div className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        {mode === "tri" ? (
          flip ? (
            <>
              两个一样的三角形拼成一个<b>平行四边形</b>，
              底和高都没变。所以一个三角形是它的<b>一半</b>：
              <div className="mt-1"><TeX math="S=\frac{\text{底}\times\text{高}}{2}" /></div>
            </>
          ) : (
            "一个三角形。点上面的按钮，复制一个转过来拼上试试。"
          )
        ) : flip ? (
          <>
            两个一样的梯形拼成平行四边形，它的<b>底 = 上底 + 下底</b>，高不变。
            所以一个梯形是它的一半：
            <div className="mt-1"><TeX math="S=\frac{(\text{上底}+\text{下底})\times\text{高}}{2}" /></div>
          </>
        ) : (
          "一个梯形。同样的招数再用一次。"
        )}
      </div>
    </VizPanel>
  );
}

export default function PolygonArea() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          长方形的面积你早就会了：<b>长 × 宽</b>，因为它就是一个方块阵。
        </p>
        <p>
          可现实里的地不都是方的：三角形的地块、梯形的堤坝、
          平行四边形的花坛。<b>这些怎么算？</b>
        </p>
        <p>
          好消息是：<b>不用记新公式，全都能变回长方形</b>。
          办法只有两招——<b>剪一刀挪过去</b>（割补），
          或者<b>复制一个拼上去</b>（倍拼）。
        </p>
        <p>
          <b>这一页真正要学的不是三个公式，是「把不会的变成会的」这个动作。</b>
          它是整个几何最核心的思维方式。
        </p>
      </Section>

      <Section title="核心沙盒：平行四边形，剪一刀就完事">
        <ParaSandbox />
        <p className="text-sm text-zinc-500">
          试试：点 ① ② ③ 走一遍，再拖动「歪斜程度」看不同的形状。
          <b>剪下来的三角形挪到右边，正好补上缺口。</b>
        </p>
        <TeX block math="S_{\text{平行四边形}}=\text{底}\times\text{高}." />
        <p>
          <b>注意这里的「高」不是斜边！</b>高是<b>两条底边之间的垂直距离</b>，
          也就是沙盒里那条虚线。
        </p>
        <p className="text-sm text-zinc-500">
          拖「歪斜程度」到很大：<b>形状越来越扁，可高一直没变，所以面积也没变</b>。
          这说明周长和面积是两回事——歪得越厉害，斜边越长（周长变大），
          面积却纹丝不动。
        </p>
      </Section>

      <Section title="动手操作：三角形和梯形">
        <p>
          第二招更简单：<b>复制一个，转 180° 拼上去</b>。
        </p>
        <TriTrapSandbox />
        <p className="text-sm text-zinc-500">
          试试：先选「三角形」点拼接按钮，再切到「梯形」试一次。
          <b>两个一模一样的图形，总能拼成一个平行四边形。</b>
        </p>
        <p>
          <b>三角形</b>：两个拼成的平行四边形，底和高都和原三角形一样。
          所以一个三角形是它的一半：
        </p>
        <TeX block math="S_{\text{三角形}}=\frac{\text{底}\times\text{高}}{2}." />
        <p>
          <b>梯形</b>：两个拼起来时上底和下底接在了一起，
          所以新平行四边形的底是 <TeX math="(\text{上底}+\text{下底})" />：
        </p>
        <TeX block math="S_{\text{梯形}}=\frac{(\text{上底}+\text{下底})\times\text{高}}{2}." />
        <p className="text-sm text-zinc-500">
          <b>「除以 2」的来历现在很清楚了</b>——因为你拼了<b>两个</b>，
          最后要还回去一半。不是老师规定要除以 2，是你自己多算了一倍。
        </p>
      </Section>

      <Section title="关键直觉：一张表，一个来源">
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <td className="py-2 pr-4">图形</td>
                <td className="py-2">公式</td>
                <td className="py-2">怎么来的</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">长方形</td>
                <td className="py-2"><TeX math="ab" /></td>
                <td className="py-2 text-zinc-500">方块阵，数格子</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">正方形</td>
                <td className="py-2"><TeX math="a^2" /></td>
                <td className="py-2 text-zinc-500">长宽相等的长方形</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">平行四边形</td>
                <td className="py-2"><TeX math="ah" /></td>
                <td className="py-2 text-zinc-500">剪一刀，变长方形</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">三角形</td>
                <td className="py-2"><TeX math="\frac{ah}{2}" /></td>
                <td className="py-2 text-zinc-500">两个拼成平行四边形</td>
              </tr>
              <tr>
                <td className="py-2 pr-4">梯形</td>
                <td className="py-2"><TeX math="\frac{(a+b)h}{2}" /></td>
                <td className="py-2 text-zinc-500">两个拼成平行四边形</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <b>五个公式，一个源头</b>：长方形。其余四个全是它变出来的。
        </p>
        <p>
          <b>还有个漂亮的发现</b>：梯形公式其实是万能的。
          把上底变成 0，梯形就塌成三角形：
        </p>
        <TeX block math="\frac{(0+b)h}{2}=\frac{bh}{2}\quad\text{——正是三角形公式}." />
        <p>
          把上底和下底变成一样长，梯形就变成平行四边形：
        </p>
        <TeX block math="\frac{(a+a)h}{2}=ah\quad\text{——正是平行四边形公式}." />
        <p className="text-sm text-zinc-500">
          <b>这就是数学里常有的事：看起来更复杂的公式，
          往往是更一般的那个。</b>记一个梯形公式，另外两个是它的特例。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="两个三角形，底一样长、高也一样，但形状完全不同（一个又高又尖，一个歪得厉害）。面积一样吗？"
          hint="面积公式里只有底和高两个量，别的都没出现。"
        >
          <b>一模一样。</b>
          <p className="mt-2">
            面积 <TeX math="=\frac{\text{底}\times\text{高}}{2}" />，
            公式里<b>只有底和高</b>。至于顶点在哪儿、三条边多长、
            三个角多大——<b>统统不影响</b>。
          </p>
          <p className="mt-2">
            画面感是这样的：把三角形的顶点沿着<b>一条平行于底的直线</b>左右滑动，
            高始终不变，所以面积也始终不变。
            三角形从正的变成歪的，面积一点没动。
          </p>
          <p className="mt-2">
            <b>这条叫「等底等高的三角形面积相等」，
            是小学几何最有用的一条结论。</b>很多看起来很难的面积题，
            关键就在于发现「这两个三角形等底等高」。
          </p>
          <p className="mt-2">
            顺带：如果两个三角形<b>底相等</b>，面积比就等于<b>高的比</b>；
            <b>高相等</b>，面积比就等于<b>底的比</b>。
          </p>
        </Reveal>
        <Reveal
          question="一个平行四边形的两条边分别是 6 和 8，对应的两条高分别是多少？"
          hint="面积只有一个，但底可以选两条不同的边。选不同的底，高也跟着变。"
        >
          这题<b>信息不够</b>——还需要知道其中一条高。
          <p className="mt-2">
            但有一条关系是确定的：<b>面积只有一个</b>，所以
          </p>
          <TeX block math="6\times h_6=8\times h_8=S." />
          <p>
            比如已知 6 这条边上的高是 4，那么 <TeX math="S=24" />，
            于是 8 那条边上的高是 <TeX math="24\div8=3" />。
          </p>
          <p className="mt-2">
            <b>关键点：底和高必须「配对」。</b>
            6 要配 6 对应的高，不能配 8 对应的高。
          </p>
          <p className="mt-2">
            <b>而且边越长，对应的高就越短</b>——因为它们的乘积（面积）是固定的。
            这正是上一页学过的<b>反比例</b>。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「平行四边形的面积 = 两条邻边相乘」">
          <b>那是长方形才对。</b>平行四边形要用<b>底 × 高</b>，
          而高是<b>垂直距离</b>，比斜边短。
          <p className="mt-2">
            <b>反例最直观</b>：拿一个长方形框架（比如可以活动的相框），
            把它推歪。<b>四条边一点没变，可它变扁了，面积明显变小。</b>
            如果面积等于邻边相乘，那推歪面积就不会变了——显然不对。
          </p>
          <p className="mt-2">
            推到极限：一直推到几乎压平，面积趋近 0，
            可四条边还是原来那么长。
          </p>
          <p className="mt-2">
            <b>记住：面积公式里的「高」永远是垂直的那一段，不是斜边。</b>
          </p>
        </Misconception>
        <Misconception wrong="「三角形面积算完忘了除以 2」">
          这是小学最高频的计算失误。
          <p className="mt-2">
            <b>防错办法：先在草稿上画一下「两个拼成平行四边形」的图。</b>
            你拼了两个，当然要还一半回去。
          </p>
          <p className="mt-2">
            <b>另一招是估一估</b>：三角形肯定比同底同高的长方形<b>小</b>，
            而且看上去差不多是一半。如果你算出来的数和长方形一样大，
            那准是漏了除以 2。
          </p>
          <p className="mt-2">
            梯形也一样容易漏。<b>凡是公式里带分母 2 的，
            写完先扫一眼分母还在不在。</b>
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              一个三角形的底是 12 厘米，这条底边上的高是 5 厘米。面积是？
            </>
          }
          options={[
            { text: "60 平方厘米", correct: false, explain: "忘了除以 2。60 是同底同高的平行四边形的面积，三角形只有它的一半。" },
            { text: "30 平方厘米", correct: true, explain: "12 × 5 ÷ 2 = 30 平方厘米。别忘了单位是「平方厘米」。" },
            { text: "17 平方厘米", correct: false, explain: "这是把底和高加起来了（12+5）。面积是「底乘高」，不是相加。" },
          ]}
        />
        <Quiz
          question={
            <>
              一个梯形，上底 4 米、下底 10 米、高 6 米。面积是？
            </>
          }
          options={[
            { text: "42 平方米", correct: true, explain: "(4+10) × 6 ÷ 2 = 14 × 6 ÷ 2 = 42 平方米。三步都要做到：先加两底、再乘高、最后除以 2。" },
            { text: "84 平方米", correct: false, explain: "忘了除以 2。(4+10)×6 = 84 是两个梯形拼成的平行四边形的面积。" },
            { text: "120 平方米", correct: false, explain: "这是把上底、下底、高三个数直接相乘了（4×10×6÷2）。梯形公式里两底是「相加」不是相乘。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          <b>「割补」和「倍拼」</b>这两招，会跟着你走很远。
        </p>
        <p>
          <b>下一页的圆</b>就要用它：把圆剪成很多细扇形，
          交错着拼起来，会越来越像一个长方形——
          圆面积公式 <TeX math="\pi r^2" /> 就是这么来的。
        </p>
        <p>
          初中证明<b>勾股定理</b>的经典方法（弦图），
          用的还是「拼一拼、面积不变」；
          高中求不规则图形面积要用<b>定积分</b>，
          它的想法也是「切成无数细长条，每条当成长方形」——
          <b>和你今天做的事一模一样，只是切得更碎。</b>
        </p>
        <p>
          <b>「等底等高面积相等」</b>这条结论，
          在初中会长成「同底等高的三角形面积比」，
          在中考压轴题里几乎每年都要用一次。
        </p>
      </Section>
    </>
  );
}
