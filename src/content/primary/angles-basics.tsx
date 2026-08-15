import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：角的大小和边长无关 */
function AngleSandbox() {
  const [deg, setDeg] = useState(60);
  const [len, setLen] = useState(120);
  const reset = () => {
    setDeg(60);
    setLen(120);
  };
  const rad = (deg * Math.PI) / 180;
  const ox = 70;
  const oy = 210;

  const name =
    deg < 90 ? "锐角" : deg === 90 ? "直角" : deg < 180 ? "钝角" : "平角";
  const color =
    deg < 90 ? "#34d399" : deg === 90 ? "#38bdf8" : deg < 180 ? "#f472b6" : "#facc15";

  return (
    <VizPanel
      title="核心沙盒：把边拉长，角变大了吗"
      onReset={reset}
      controls={
        <>
          <Slider label="角的度数" value={deg} min={10} max={180} step={5} onChange={setDeg} format={(v) => `${v}°`} />
          <Slider label="边画多长" value={len} min={50} max={280} step={10} onChange={setLen} format={(v) => `${v}`} />
        </>
      }
    >
      <svg viewBox="0 0 380 250" className="w-full select-none">
        {/* 固定参考角（灰色，边很短） */}
        <line x1={ox} y1={oy} x2={ox + 50} y2={oy} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={2} />
        <line x1={ox} y1={oy} x2={ox + 50 * Math.cos(rad)} y2={oy - 50 * Math.sin(rad)}
          className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={2} />

        {/* 可调长度的角 */}
        <line x1={ox} y1={oy} x2={ox + len} y2={oy} stroke={color} strokeWidth={2.6} />
        <line x1={ox} y1={oy} x2={ox + len * Math.cos(rad)} y2={oy - len * Math.sin(rad)} stroke={color} strokeWidth={2.6} />

        {/* 角弧 */}
        <path
          d={`M ${ox + 38} ${oy} A 38 38 0 ${deg > 180 ? 1 : 0} 0 ${ox + 38 * Math.cos(rad)} ${oy - 38 * Math.sin(rad)}`}
          fill="none"
          stroke={color}
          strokeWidth={2.2}
        />
        {deg === 90 && <rect x={ox} y={oy - 16} width={16} height={16} fill="none" stroke={color} strokeWidth={1.6} />}
        <text x={ox + 46} y={oy - 16} fontSize={14} fill={color} fontWeight="600">{deg}°</text>
        <circle cx={ox} cy={oy} r={4} className="fill-zinc-600 dark:fill-zinc-300" />
        <text x={ox - 18} y={oy + 18} fontSize={12} className="fill-zinc-500">顶点</text>
      </svg>
      <p className="mt-2 text-center">
        <span className="text-lg font-medium" style={{ color }}>{name}</span>
        <span className="text-sm text-zinc-500 ml-3">
          {deg < 90 ? "小于 90°" : deg === 90 ? "正好 90°" : deg < 180 ? "大于 90° 小于 180°" : "正好 180°，两条边成一条直线"}
        </span>
      </p>
      <p className="text-xs text-zinc-500 text-center mt-1">
        拖「边画多长」——<b>边变长变短，角一点没变</b>。角量的是「张开多少」，不是「多长」。
      </p>
    </VizPanel>
  );
}

/** 沙盒二：平行与垂直 */
function ParallelPerpSandbox() {
  const [deg, setDeg] = useState(0);
  const reset = () => setDeg(0);
  const rad = (deg * Math.PI) / 180;
  const cx = 200;
  const cy = 120;
  const L = 150;

  const isParallel = deg === 0 || deg === 180;
  const isPerp = deg === 90;

  return (
    <VizPanel
      title="动手操作：两条直线的三种关系"
      onReset={reset}
      controls={
        <Slider label="转动上面那条线" value={deg} min={0} max={180} step={5} onChange={setDeg} format={(v) => `${v}°`} />
      }
    >
      <svg viewBox="0 0 400 240" className="w-full select-none">
        {/* 固定的横线 */}
        <line x1={30} y1={cy + 55} x2={370} y2={cy + 55} className="stroke-zinc-500" strokeWidth={2.6} />
        {/* 可转的线 */}
        <line
          x1={cx - L * Math.cos(rad)}
          y1={cy - 55 + L * Math.sin(rad)}
          x2={cx + L * Math.cos(rad)}
          y2={cy - 55 - L * Math.sin(rad)}
          stroke={isPerp ? "#38bdf8" : isParallel ? "#34d399" : "#f472b6"}
          strokeWidth={2.6}
        />
        {isPerp && (
          <>
            <line x1={cx} y1={cy - 55} x2={cx} y2={cy + 55} stroke="#38bdf8" strokeWidth={2.6} strokeDasharray="4 4" />
            <rect x={cx} y={cy + 39} width={16} height={16} fill="none" stroke="#38bdf8" strokeWidth={1.6} />
          </>
        )}
        <text x={30} y={cy + 78} fontSize={12} className="fill-zinc-500">固定的直线</text>
      </svg>
      <p className="mt-2 text-center text-sm">
        {isParallel ? (
          <span className="text-emerald-600 dark:text-emerald-400">
            <b>平行</b>：两条线方向完全一样，无论延长多远都不会相交。
          </span>
        ) : isPerp ? (
          <span className="text-sky-600 dark:text-sky-400">
            <b>垂直</b>：相交而且交角正好是 90°。这时那条虚线段是两条线之间<b>最短</b>的连接。
          </span>
        ) : (
          <span className="text-pink-600 dark:text-pink-400">
            <b>相交</b>（夹角 {Math.min(deg, 180 - deg)}°）：延长下去一定会碰上。
          </span>
        )}
      </p>
    </VizPanel>
  );
}

export default function AnglesBasics() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          两条线从同一个点出发，中间张开的那个口子，就是<b>角</b>。
        </p>
        <p>
          角在生活里到处都是：楼梯有多陡、屋顶有多尖、
          钟表的两根针叉开多少、汽车能拐多急、
          滑滑梯滑得快不快——<b>全都是角的问题</b>。
        </p>
        <p>
          这一页要讲清楚三件事：
          <b>角量的到底是什么</b>（很多人从一开始就理解错了）、
          <b>怎么用量角器</b>、以及两条直线的两种特殊关系：
          <b>平行</b>和<b>垂直</b>。
        </p>
      </Section>

      <Section title="核心沙盒：角和边的长短没关系">
        <AngleSandbox />
        <p className="text-sm text-zinc-500">
          试试：先把「角的度数」固定在 60°，然后<b>拖动「边画多长」</b>。
          边越画越长，可<b>那个口子张开的程度一点没变</b>。
        </p>
        <p>
          <b>这是关于角最重要的一句话：角量的是「转了多少」，不是「多长」。</b>
        </p>
        <p>
          想象你站在顶点上，从一条边转到另一条边——转得多就是大角，
          转得少就是小角。<b>边画到天边还是只画一点点，你转的度数是一样的。</b>
        </p>
        <p>
          角的单位是<b>度</b>，写作 <TeX math="°" />。
          把一整圈平均分成 360 份，一份就是 1 度。
        </p>
        <p className="text-sm text-zinc-500">
          为什么是 360 而不是 100？还是古巴比伦人定的。
          360 这个数特别好分——能被 2、3、4、5、6、8、9、10、12……整除，
          切成几份都是整数。
        </p>
        <p>按大小给角分类（拖动上面的滑块就能看到）：</p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>锐角</b></td>
                <td className="py-2">小于 90°</td>
                <td className="py-2 text-zinc-500">尖尖的</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>直角</b></td>
                <td className="py-2">正好 90°</td>
                <td className="py-2 text-zinc-500">书本的角、墙角</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>钝角</b></td>
                <td className="py-2">大于 90°、小于 180°</td>
                <td className="py-2 text-zinc-500">张得比直角开</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><b>平角</b></td>
                <td className="py-2">正好 180°</td>
                <td className="py-2 text-zinc-500">两条边成一条直线</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><b>周角</b></td>
                <td className="py-2">正好 360°</td>
                <td className="py-2 text-zinc-500">转了整整一圈</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="关键直觉：量角器怎么用">
        <p>量角器上有两圈刻度，这是最让人晕的地方。三步走：</p>
        <p className="pl-4">
          <b>① 中心对顶点</b>：量角器中间那个小点，压在角的顶点上。<br />
          <b>② 零线对一边</b>：让角的<b>一条边</b>压在 0 刻度线上。<br />
          <b>③ 看另一边</b>：另一条边指到哪个数，就是几度。
        </p>
        <p>
          <b>两圈刻度怎么选？</b>看你的边压在的是<b>哪一圈的 0</b>，
          就读<b>哪一圈</b>。
        </p>
        <p className="text-sm text-zinc-500">
          <b>还有一招保险</b>：先看这个角是锐角还是钝角。
          如果一眼看着是锐角（比直角小），读数就该小于 90°；
          要是读出来 120°，那准是读错圈了。
          <b>先判断类型，再读数——这个习惯能挡住大部分错误。</b>
        </p>
        <p>
          <b>画角</b>是反过来做：先画一条边并让它对准 0 刻度，
          在要的度数处点一个点，再把顶点和这个点连起来。
        </p>
      </Section>

      <Section title="动手操作：平行与垂直">
        <ParallelPerpSandbox />
        <p className="text-sm text-zinc-500">
          试试：转动滑块。0° 时两条线<b>平行</b>，
          90° 时<b>垂直</b>，其余角度就是普通的<b>相交</b>。
        </p>
        <p>
          <b>平行</b>：在同一个平面内，两条直线<b>永远不相交</b>。
          记作 <TeX math="a\parallel b" />。
        </p>
        <p className="text-sm text-zinc-500">
          注意「在同一个平面内」这句——教室里的一根横梁和一根竖柱
          可能既不相交也不平行（它们不在一个平面上），这叫「异面」，
          初中会讲。
        </p>
        <p>
          <b>垂直</b>：两条直线相交，而且交角是 90°。
          记作 <TeX math="a\perp b" />。
        </p>
        <p>
          垂直有一个特别有用的性质：
        </p>
        <p className="pl-4 border-l-2 border-indigo-400">
          从直线外一点到这条直线，<b>垂直的那条线段最短</b>。
          这个长度就叫「点到直线的<b>距离</b>」。
        </p>
        <p className="text-sm text-zinc-500">
          这解释了很多事：过马路走<b>垂直</b>的路线最短；
          量身高时尺子要<b>竖直</b>；跳远量成绩时量的是
          落点到起跳线的<b>垂直</b>距离。
        </p>
        <p>
          还要记住两条：<b>平行线之间的距离处处相等</b>（所以铁轨才能一直平行）；
          <b>过一点有且只有一条直线垂直于已知直线</b>。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="钟表上 3 点整，时针和分针的夹角是多少度？那 3 点 30 分呢？"
          hint="整个钟面 360°，分成 12 大格，每格多少度？3 点 30 分时，时针会不会正好在 3 上？"
        >
          钟面 360° 分成 12 大格，<b>每格 30°</b>。
          <p className="mt-2">
            <b>3 点整</b>：时针在 3，分针在 12，中间隔 3 格，
            所以是 <TeX math="3\times30°=90°" />——正好是直角。
          </p>
          <p className="mt-2">
            <b>3 点 30 分</b>：分针在 6。可<b>时针不在 3 上了</b>——
            半小时里它已经走过了半格，跑到 3 和 4 中间。
          </p>
          <p className="mt-2">
            时针从 3 走了 <TeX math="30°\times\frac12=15°" />，
            所以时针在 <TeX math="90°+15°=105°" /> 的位置
            （从 12 点算起），分针在 <TeX math="180°" />。
            夹角是 <TeX math="180°-105°=75°" />。
          </p>
          <p className="mt-2">
            <b>「时针也会动」是这类题唯一的坑。</b>
            很多人算成 3 格 × 30° = 90°，就是忘了时针那半格。
            <b>做钟表题，先问一句：时针跑到哪儿了？</b>
          </p>
        </Reveal>
        <Reveal
          question="用一副三角尺（一个 30-60-90，一个 45-45-90），能画出哪些角？"
          hint="除了三角尺上现成的角，还可以把两个角拼起来（相加），或者叠在一起（相减）。"
        >
          三角尺上现成的角：<b>30°、45°、60°、90°</b>。
          <p className="mt-2">
            两个角<b>拼起来</b>（相加）：
          </p>
          <p className="pl-4 text-sm">
            <TeX math="30+45=75°" />、<TeX math="30+60=90°" />、
            <TeX math="45+60=105°" />、<TeX math="45+90=135°" />、
            <TeX math="60+90=150°" />、<TeX math="90+90=180°" />
          </p>
          <p className="mt-2">
            两个角<b>叠起来</b>（相减）：
          </p>
          <p className="pl-4 text-sm">
            <TeX math="45-30=15°" />、<TeX math="60-45=15°" />、
            <TeX math="90-60=30°" />、<TeX math="90-45=45°" />
          </p>
          <p className="mt-2">
            所以能画出所有 <b>15° 的倍数</b>：15°、30°、45°、60°、75°、90°、
            105°、120°、135°、150°、165°、180°。
          </p>
          <p className="mt-2">
            <b>为什么偏偏是 15 的倍数？</b>因为 30、45、60、90 的
            <b>最大公因数是 15</b>——不管怎么加减，结果一定还是 15 的倍数。
            <b>这就是上一页学的「因数」在几何里露了一面。</b>
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「这个角的边画得长，所以它比较大」">
          <b>边的长短和角的大小完全无关。</b>
          回到沙盒把边拉长——那个口子张开的程度一点没变。
          <p className="mt-2">
            角量的是<b>「转了多少」</b>。
            你可以把角的两条边想成两根可以无限延长的射线，
            <b>它们本来就没有长度</b>，画多长只是为了看得见。
          </p>
          <p className="mt-2">
            <b>比较两个角谁大</b>，正确的办法是：
            用量角器量，或者把两个角<b>顶点对顶点、一边对一边</b>叠起来，
            看另一条边谁在外面。
          </p>
        </Misconception>
        <Misconception wrong="「两条不相交的直线就是平行线」">
          <b>还得「在同一个平面内」。</b>
          <p className="mt-2">
            举个例子：教室天花板上有一根横梁（东西方向），
            墙角有一根竖着的柱子。它们<b>永远不会相交</b>，
            但也<b>不平行</b>——因为它们根本不在同一个平面上。
          </p>
          <p className="mt-2">
            这种关系叫<b>异面直线</b>，初中学立体几何时会正式讲。
          </p>
          <p className="mt-2">
            所以平行的完整说法是：<b>「在同一平面内，不相交的两条直线」</b>。
            那个前提不是废话。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={<>一个角是 <TeX math="115°" />，它是什么角？</>}
          options={[
            { text: "锐角", correct: false, explain: "锐角要小于 90°。115° 比直角还大。" },
            { text: "钝角", correct: true, explain: "大于 90° 且小于 180°，正是钝角。" },
            { text: "平角", correct: false, explain: "平角正好是 180°，两条边要成一条直线。115° 还差得远。" },
          ]}
        />
        <Quiz
          question={
            <>
              下面哪句话是<b>错</b>的？
            </>
          }
          options={[
            { text: "把角的两条边延长，角会变大", correct: true, explain: "这句是错的——角的大小只看两边张开的程度，和边画多长没有任何关系。这正是本页的核心。" },
            { text: "从直线外一点到这条直线，垂线段最短", correct: false, explain: "这句是对的，它就是「点到直线距离」的定义。" },
            { text: "平角是 180°，周角是 360°", correct: false, explain: "这句也是对的。平角两边成一直线，周角转满一整圈。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          角是几何的<b>基本度量</b>，就像长度一样。
          往后学的图形，几乎都是靠角来分类的：
          三角形分锐角、直角、钝角三角形；
          平行四边形有一个直角就变成矩形。
        </p>
        <p>
          <b>平行和垂直</b>会在初中大展身手：
          「两直线平行，内错角相等」是几何证明的第一批工具；
          垂直会长出「垂线段最短」「垂直平分线」「勾股定理」。
        </p>
        <p>
          往更远处：角度会在初中变成<b>三角函数</b>——
          一个角能决定三条边的比，于是不用爬上去就能量出楼有多高。
          而「转了多少」这个直觉，
          最终会变成高中的<b>弧度制</b>和圆周运动。
        </p>
        <p>
          <b>顺带说一句</b>：你今天学的「一圈 360°」只在平面上成立。
          在球面上（比如地球表面），三角形的内角和会<b>超过</b> 180°——
          这件事本站的高年级内容里会讲，它是爱因斯坦描述宇宙的语言。
        </p>
      </Section>
    </>
  );
}
