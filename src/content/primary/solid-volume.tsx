import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：长方体 —— 表面积 vs 体积 */
function BoxSandbox() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(3);
  const [c, setC] = useState(2);
  const [show, setShow] = useState<"solid" | "net">("solid");
  const reset = () => {
    setA(4);
    setB(3);
    setC(2);
    setShow("solid");
  };
  const S = 2 * (a * b + a * c + b * c);
  const V = a * b * c;
  const U = 22;

  return (
    <VizPanel
      title="核心沙盒：包装纸要多少，能装多少水"
      onReset={reset}
      controls={
        <>
          <Slider label="长 a" value={a} min={1} max={6} step={1} onChange={setA} format={(v) => String(v)} />
          <Slider label="宽 b" value={b} min={1} max={5} step={1} onChange={setB} format={(v) => String(v)} />
          <Slider label="高 c" value={c} min={1} max={5} step={1} onChange={setC} format={(v) => String(v)} />
          <div className="flex gap-2">
            {[["solid", "看立体"], ["net", "摊平（展开图）"]].map(([k, t]) => (
              <button key={k} onClick={() => setShow(k as "solid" | "net")}
                className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                  show === k ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" : "border-zinc-200 dark:border-zinc-800"
                }`}>{t}</button>
            ))}
          </div>
        </>
      }
    >
      <svg viewBox="0 0 420 230" className="w-full select-none">
        {show === "solid" ? (
          <g transform="translate(90,40)">
            {/* 斜二测画法 */}
            <polygon points={`0,${c * U} ${a * U},${c * U} ${a * U},0 0,0`} fill="#818cf866" stroke="#818cf8" strokeWidth={2} />
            <polygon points={`0,0 ${a * U},0 ${a * U + b * U * 0.5},${-b * U * 0.4} ${b * U * 0.5},${-b * U * 0.4}`} fill="#34d39966" stroke="#34d399" strokeWidth={2} />
            <polygon points={`${a * U},0 ${a * U},${c * U} ${a * U + b * U * 0.5},${c * U - b * U * 0.4} ${a * U + b * U * 0.5},${-b * U * 0.4}`} fill="#f472b666" stroke="#f472b6" strokeWidth={2} />
            <text x={a * U / 2 - 6} y={c * U + 18} fontSize={12} className="fill-zinc-500">a={a}</text>
            <text x={a * U + b * U * 0.5 + 6} y={c * U / 2} fontSize={12} className="fill-zinc-500">c={c}</text>
            <text x={a * U + b * U * 0.25 + 4} y={-b * U * 0.4 - 4} fontSize={12} className="fill-zinc-500">b={b}</text>
          </g>
        ) : (
          <g transform="translate(40,20)">
            {/* 展开图：十字形 */}
            <rect x={b * U} y={0} width={a * U} height={b * U} fill="#34d39966" stroke="#34d399" strokeWidth={1.6} />
            <rect x={0} y={b * U} width={b * U} height={c * U} fill="#f472b666" stroke="#f472b6" strokeWidth={1.6} />
            <rect x={b * U} y={b * U} width={a * U} height={c * U} fill="#818cf866" stroke="#818cf8" strokeWidth={1.6} />
            <rect x={b * U + a * U} y={b * U} width={b * U} height={c * U} fill="#f472b666" stroke="#f472b6" strokeWidth={1.6} />
            <rect x={b * U} y={b * U + c * U} width={a * U} height={b * U} fill="#34d39966" stroke="#34d399" strokeWidth={1.6} />
            <rect x={b * U} y={b * U + c * U + b * U} width={a * U} height={c * U} fill="#818cf866" stroke="#818cf8" strokeWidth={1.6} />
          </g>
        )}
      </svg>
      <div className="mt-2 text-center text-sm">
        <p className="text-emerald-600 dark:text-emerald-400">
          <b>表面积</b> = 2(ab + ac + bc) = 2({a * b} + {a * c} + {b * c}) = <b>{S}</b> 平方单位
        </p>
        <p className="text-indigo-600 dark:text-indigo-400 mt-1">
          <b>体积</b> = a × b × c = <b>{V}</b> 立方单位
        </p>
      </div>
      <p className="text-xs text-zinc-500 text-center mt-1">
        {show === "solid" ? "点「摊平」看看六个面各是多大" : "六个面两两相同：上下、前后、左右各一对"}
      </p>
    </VizPanel>
  );
}

/** 沙盒二：圆锥是圆柱的三分之一 */
function ConeSandbox() {
  const [pour, setPour] = useState(0); // 倒了几次
  const reset = () => setPour(0);
  const R = 40;
  const H = 110;
  const level = Math.min(pour / 3, 1);

  return (
    <VizPanel
      title="动手操作：等底等高，圆锥倒三次正好装满圆柱"
      onReset={reset}
      controls={
        <div className="flex gap-2">
          <button
            onClick={() => setPour((v) => Math.min(v + 1, 3))}
            className="text-sm px-4 py-1.5 rounded-lg bg-indigo-500 text-white hover:bg-indigo-600 transition-colors"
          >
            倒一次（已倒 {pour} 次）
          </button>
        </div>
      }
    >
      <svg viewBox="0 0 360 200" className="w-full select-none">
        {/* 圆锥 */}
        <g transform="translate(60,30)">
          <polygon points={`0,${H} ${2 * R},${H} ${R},0`} fill="#f472b666" stroke="#f472b6" strokeWidth={2} />
          <ellipse cx={R} cy={H} rx={R} ry={10} fill="#f472b644" stroke="#f472b6" strokeWidth={2} />
          <text x={R - 18} y={H + 32} fontSize={12} className="fill-zinc-500">圆锥</text>
        </g>
        <text x={170} y={95} fontSize={22} className="fill-zinc-400">→</text>
        {/* 圆柱 */}
        <g transform="translate(220,30)">
          <rect x={0} y={H * (1 - level)} width={2 * R} height={H * level} fill="#818cf877" />
          <ellipse cx={R} cy={0} rx={R} ry={10} fill="none" className="stroke-zinc-500" strokeWidth={2} />
          <line x1={0} y1={0} x2={0} y2={H} className="stroke-zinc-500" strokeWidth={2} />
          <line x1={2 * R} y1={0} x2={2 * R} y2={H} className="stroke-zinc-500" strokeWidth={2} />
          <ellipse cx={R} cy={H} rx={R} ry={10} fill="none" className="stroke-zinc-500" strokeWidth={2} />
          {level > 0 && level < 1 && (
            <ellipse cx={R} cy={H * (1 - level)} rx={R} ry={10} fill="#818cf8aa" stroke="#818cf8" strokeWidth={1.6} />
          )}
          <text x={R - 18} y={H + 32} fontSize={12} className="fill-zinc-500">圆柱</text>
        </g>
      </svg>
      <p className="mt-2 text-sm text-center text-zinc-600 dark:text-zinc-400">
        {pour === 0 && "圆锥和圆柱等底等高。用圆锥装满水倒进圆柱，要倒几次才满？"}
        {pour === 1 && "倒了 1 次，圆柱才装了三分之一。"}
        {pour === 2 && "倒了 2 次，三分之二。"}
        {pour === 3 && (
          <>
            <b>正好 3 次装满！</b>所以 <TeX math="V_{\text{圆锥}}=\frac13V_{\text{圆柱}}=\frac13\pi r^{2}h" />
          </>
        )}
      </p>
    </VizPanel>
  );
}

export default function SolidVolume() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          前面算的都是<b>平面</b>图形。可现实里的东西都是立体的：
          盒子、水杯、砖头、粮仓。
        </p>
        <p>
          立体图形要问两个<b>完全不同</b>的问题：
        </p>
        <p className="pl-4 border-l-2 border-indigo-400">
          <b>表面积</b>：包一个礼盒要多少包装纸？给房间刷漆要多少油漆？<br />
          <b>体积</b>：这个杯子能装多少水？这堆沙子有多少方？
        </p>
        <p>
          <b>一个量「皮有多大」，一个量「里面有多满」。</b>
          它们的公式不同、单位也不同（平方 vs 立方），
          <b>混淆这两个是本章最大的失分点</b>。
        </p>
      </Section>

      <Section title="核心沙盒：一个盒子，两个问题">
        <BoxSandbox />
        <p className="text-sm text-zinc-500">
          试试：<b>①</b> 拖动长宽高，看两个数字怎么变。
          <b>②</b> 点「摊平」，六个面就都露出来了——
          表面积就是把这六块面积加起来。
        </p>
        <p>
          <b>长方体</b>有六个面，两两相同（上下一对、前后一对、左右一对）：
        </p>
        <TeX block math="S=2(ab+ac+bc),\qquad V=abc." />
        <p>
          <b>正方体</b>是长宽高都相等的长方体，六个面全一样：
        </p>
        <TeX block math="S=6a^{2},\qquad V=a^{3}." />
        <p className="text-sm text-zinc-500">
          <b>体积公式 <TeX math="abc" /> 怎么来的？</b>
          想象往盒子里码小方块：一层能放 <TeX math="a\times b" /> 个，
          一共码 <TeX math="c" /> 层，所以是 <TeX math="abc" /> 个。
          <b>和「乘法就是面积」是同一个道理，只是多了一维。</b>
        </p>
      </Section>

      <Section title="关键直觉：圆柱其实就是「圆的柱子」">
        <p>
          <b>圆柱</b>的算法和长方体一模一样，只是底面从长方形换成了圆：
        </p>
        <TeX block math="V=\text{底面积}\times\text{高}=\pi r^{2}h." />
        <p>
          <b>表面积</b>要分成两部分：两个圆底 + 一个侧面。
          侧面摊平之后是什么？<b>一个长方形</b>——
        </p>
        <p className="pl-4">
          它的<b>长</b>就是底面圆的周长 <TeX math="2\pi r" />（绕一圈的长度），<br />
          它的<b>宽</b>就是圆柱的高 <TeX math="h" />。
        </p>
        <TeX block math="S_{\text{侧}}=2\pi rh,\qquad S_{\text{全}}=2\pi rh+2\pi r^{2}." />
        <p className="text-sm text-zinc-500">
          <b>不用背侧面积公式</b>——想象把易拉罐的商标撕下来摊平，
          它就是一张长方形纸，长是罐子一圈的周长，宽是罐子的高。
        </p>
        <p>
          <b>其实所有「柱体」都是同一个公式</b>：
        </p>
        <TeX block math="V_{\text{柱}}=\text{底面积}\times\text{高}." />
        <p className="text-sm text-zinc-500">
          长方体、正方体、圆柱、三棱柱——只要是「上下一样粗的柱子」，
          体积都是底面积乘高。<b>记一个就够了。</b>
        </p>
      </Section>

      <Section title="动手操作：圆锥为什么要除以 3">
        <ConeSandbox />
        <p className="text-sm text-zinc-500">
          试试：点三次「倒一次」。<b>等底等高</b>的圆锥，
          装满水倒进圆柱，正好三次装满。
        </p>
        <TeX block math="V_{\text{圆锥}}=\frac13\pi r^{2}h." />
        <p>
          <b>「等底等高」这四个字缺一不可。</b>
          底面不一样大、或者高不一样，这个「三分之一」就不成立了。
        </p>
        <p className="text-sm text-zinc-500">
          这个 <TeX math="\frac13" /> 不是巧合，也不只对圆锥成立——
          <b>所有「锥体」</b>（圆锥、三棱锥、金字塔）都是同底同高柱体的三分之一。
          严格证明要用微积分，但用水倒一倒，小学生就能亲眼看见。
        </p>
        <p>
          <b>容积</b>和体积算法一样，区别只在<b>量的是里面还是外面</b>：
          体积按外面的尺寸算，容积按<b>里面</b>的尺寸算。
          一个厚壁水缸，容积会明显小于体积。
        </p>
        <p className="text-sm text-zinc-500">
          常用换算：<b>1 立方分米 = 1 升</b>，<b>1 立方厘米 = 1 毫升</b>。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="把一个西瓜完全浸入装满水的桶里，溢出来的水有多少？"
          hint="西瓜占了水原来待的地方。溢出来的水，体积和什么相等？"
        >
          <b>溢出的水的体积，正好等于西瓜的体积。</b>
          <p className="mt-2">
            这叫<b>排水法</b>——测量不规则物体体积的标准办法。
            石头、玩具、水果这些没法用公式算的东西，
            扔进水里量水位变化就行。
          </p>
          <p className="mt-2">
            实际做法：往量杯里装水记下刻度（比如 300 毫升），
            放入物体后水位升到 450 毫升，
            那么物体体积就是 <TeX math="450-300=150" /> 毫升 = 150 立方厘米。
          </p>
          <p className="mt-2">
            <b>传说阿基米德就是在洗澡时发现这一点的</b>，
            据说他兴奋地跳出浴缸喊「尤里卡（我找到了）」。
            他用这招判断出国王的王冠掺了假——
            同样重的纯金体积应该更小。
          </p>
          <p className="mt-2">
            <b>这是「把不会算的转化成会算的」在立体几何里的又一次应用</b>，
            和前面「割补法」是同一种思路。
          </p>
        </Reveal>
        <Reveal
          question="一个正方体的棱长扩大到 3 倍，表面积和体积各变成几倍？"
          hint="表面积公式里 a 出现了几次？体积公式呢？"
        >
          <b>表面积 9 倍，体积 27 倍。</b>
          <p className="mt-2">
            表面积 <TeX math="6a^2" />，a 变 3 倍 → <TeX math="3^2=9" /> 倍。<br />
            体积 <TeX math="a^3" />，a 变 3 倍 → <TeX math="3^3=27" /> 倍。
          </p>
          <p className="mt-2">
            <b>验算</b>：棱长 1 时 S=6、V=1；棱长 3 时 S=54、V=27。
            确实是 9 倍和 27 倍。
          </p>
          <p className="mt-2">
            <b>这条规律解释了好多现实里的事：</b>
          </p>
          <p className="mt-2 pl-4 text-sm">
            <b>为什么小动物怕冷、大动物怕热？</b>
            身体变大时，产热靠体积（27 倍），散热靠表面积（9 倍）——
            <b>大动物散热跟不上</b>。所以大象要有大耳朵散热，
            而北极的动物都长得又圆又胖（减少表面积）。<br />
            <b>为什么切碎的食物熟得快？</b>切碎后总表面积暴增，受热面积大。<br />
            <b>为什么没有蚂蚁大小的大象？</b>骨头能承受的重量按截面积（平方）增长，
            体重却按体积（立方）增长——放大到一定程度骨头就撑不住了。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「求一个无盖水箱要多少铁皮，用 2(ab+ac+bc)」">
          <b>无盖就只有五个面</b>，要减掉一个上底：
          <TeX block math="S=ab+2ac+2bc\quad(\text{少了一个}\ ab)." />
          <p className="mt-2">
            这类题变化很多：<b>无盖水箱</b>（5 个面）、
            <b>通风管道</b>（只有 4 个侧面）、
            <b>教室粉刷</b>（墙壁 + 天花板，不刷地面，
            还要减去门窗面积）。
          </p>
          <p className="mt-2">
            <b>做法只有一个：先在草稿上问自己「到底要算哪几个面」，
            一个一个数清楚，再动笔。</b>
            套公式之前先看题目，这一步省不得。
          </p>
        </Misconception>
        <Misconception wrong="「体积大的东西，表面积一定也大」">
          <b>不一定。</b>同样的体积，形状不同表面积可以差很多。
          <p className="mt-2">
            体积都是 27 的话：<br />
            <b>3×3×3 的正方体</b>：表面积 <TeX math="6\times9=54" />；<br />
            <b>1×1×27 的长条</b>：表面积{" "}
            <TeX math="2\times1+4\times27=110" />——差了一倍多。
          </p>
          <p className="mt-2">
            <b>越「方正」表面积越小，越「细长」表面积越大。</b>
            这和上一页平面里「周长固定时正方形面积最大」是同一条规律的立体版。
          </p>
          <p className="mt-2">
            所以包装盒都做成接近正方体的形状（省材料），
            而散热片故意做成薄片状（增大表面积）。
            至于体积固定时表面积最小的形状？<b>球</b>——
            所以水滴和泡泡都是圆的。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              一个长方体长 5 分米、宽 4 分米、高 3 分米。它的<b>体积</b>是？
            </>
          }
          options={[
            { text: "94 立方分米", correct: false, explain: "94 是表面积的数：2(5×4 + 5×3 + 4×3) = 2×47 = 94 平方分米。注意单位也不对。" },
            { text: "60 立方分米", correct: true, explain: "V = 5 × 4 × 3 = 60 立方分米。（也等于 60 升。）" },
            { text: "12 立方分米", correct: false, explain: "这只乘了两个数。体积要三个方向都乘上，长、宽、高一个都不能少。" },
          ]}
        />
        <Quiz
          question={
            <>
              一个圆柱和一个圆锥<b>等底等高</b>，圆柱体积是 45 立方厘米。圆锥体积是？
            </>
          }
          options={[
            { text: "135 立方厘米", correct: false, explain: "方向反了——圆锥比圆柱小，是它的三分之一，不是三倍。" },
            { text: "15 立方厘米", correct: true, explain: "V锥 = ⅓ V柱 = 45 ÷ 3 = 15 立方厘米。这正是沙盒里「倒三次才满」的意思。" },
            { text: "22.5 立方厘米", correct: false, explain: "这是一半。圆锥是三分之一不是二分之一——亲手倒三次就记住了。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          <b>「柱体 = 底面积 × 高」</b>这条规律会一直用到高中和大学。
          往后你会遇到各种奇形怪状的柱体，公式一个字都不用改。
        </p>
        <p>
          <b>「锥体是柱体的三分之一」</b>在高中要用<b>定积分</b>来证明，
          而证明的思路，正是把锥体切成无数薄片，
          每片当成一个小圆柱再加起来——
          <b>和你算圆面积时「切成小扇形」是同一招</b>。
        </p>
        <p>
          <b>「表面积按平方长、体积按立方长」</b>这条标度律，
          在生物学、工程学、材料学里都是核心：
          它决定了动物能长多大、大楼能盖多高、
          催化剂为什么要做成粉末。
        </p>
        <p>
          初中的<b>三视图与展开图</b>，
          高中的<b>立体几何</b>，都从这一页起步。
          而「把立体摊平」这个动作，
          最终会通向一个惊人的结论：<b>球面永远摊不平</b>——
          所以任何世界地图都必然失真。
        </p>
      </Section>
    </>
  );
}
