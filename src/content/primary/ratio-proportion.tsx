import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：比不变，量可以任意放大 */
function RatioSandbox() {
  const [k, setK] = useState(3);
  const reset = () => setK(3);
  const a = 3 * k;
  const b = 2 * k;
  const U = 16;

  return (
    <VizPanel
      title="核心沙盒：数量在变，比一直是 3 : 2"
      onReset={reset}
      controls={
        <Slider label="放大倍数" value={k} min={1} max={8} step={1} onChange={setK} format={(v) => `${v} 倍`} />
      }
    >
      <div className="py-4">
        <div className="mb-3">
          <p className="text-xs text-zinc-500 mb-1">男生 {a} 人</p>
          <div className="flex flex-wrap gap-1">
            {Array.from({ length: a }, (_, i) => (
              <div key={i} className="rounded" style={{ width: U, height: U, background: "#818cf8", opacity: 0.85 }} />
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs text-zinc-500 mb-1">女生 {b} 人</p>
          <div className="flex flex-wrap gap-1">
            {Array.from({ length: b }, (_, i) => (
              <div key={i} className="rounded" style={{ width: U, height: U, background: "#f472b6", opacity: 0.85 }} />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 text-center text-sm">
        <p className="font-mono text-zinc-600 dark:text-zinc-400">
          {a} : {b} = <b className="text-emerald-600 dark:text-emerald-400">3 : 2</b>
          <span className="mx-3 text-zinc-400">比值</span>
          <TeX math={`\\frac{${a}}{${b}}=\\frac32=1.5`} />
        </p>
        <p className="text-xs text-zinc-500 mt-1">
          总人数从 5 变到 {a + b}，可<b>男生永远是女生的 1.5 倍</b>——比只管相对关系，不管总量。
        </p>
      </div>
    </VizPanel>
  );
}

/** 沙盒二：按比分配 */
function ShareSandbox() {
  const [total, setTotal] = useState(60);
  const [r1, setR1] = useState(3);
  const [r2, setR2] = useState(2);
  const reset = () => {
    setTotal(60);
    setR1(3);
    setR2(2);
  };
  const parts = r1 + r2;
  const one = total / parts;
  const W = 400;

  return (
    <VizPanel
      title="动手操作：按比分配，先算「一份是多少」"
      onReset={reset}
      controls={
        <>
          <Slider label="一共多少" value={total} min={10} max={120} step={5} onChange={setTotal} format={(v) => String(v)} />
          <Slider label="比的前项" value={r1} min={1} max={6} step={1} onChange={setR1} format={(v) => String(v)} />
          <Slider label="比的后项" value={r2} min={1} max={6} step={1} onChange={setR2} format={(v) => String(v)} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 110`} className="w-full select-none">
        {Array.from({ length: parts }, (_, i) => (
          <rect key={i} x={(i * W) / parts + 1} y={20} width={W / parts - 2} height={44} rx={4}
            fill={i < r1 ? "#818cf8" : "#f472b6"} opacity={0.8} />
        ))}
        <text x={(r1 * W) / parts / 2} y={48} textAnchor="middle" fontSize={14} fill="#fff" fontWeight="600">
          {(one * r1).toFixed(one * r1 % 1 ? 1 : 0)}
        </text>
        <text x={(r1 * W) / parts + (r2 * W) / parts / 2} y={48} textAnchor="middle" fontSize={14} fill="#fff" fontWeight="600">
          {(one * r2).toFixed(one * r2 % 1 ? 1 : 0)}
        </text>
        <text x={2} y={14} fontSize={11} className="fill-zinc-500">
          一共切成 {parts} 份，每份 {one.toFixed(one % 1 ? 2 : 0)}
        </text>
        <text x={2} y={88} fontSize={12} className="fill-zinc-600 dark:fill-zinc-300">
          按 {r1} : {r2} 分配 {total}
        </text>
      </svg>
      <p className="mt-1 text-sm text-center text-zinc-600 dark:text-zinc-400">
        <b>三步：① 数出总份数 {r1}+{r2}={parts} ② 一份 = {total}÷{parts} = {one.toFixed(one % 1 ? 2 : 0)} ③ 各自乘份数</b>
      </p>
    </VizPanel>
  );
}

export default function RatioProportion() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          「班里男生 18 人、女生 12 人」——这告诉你<b>有多少</b>。<br />
          「男生和女生的比是 3 : 2」——这告诉你<b>谁是谁的几倍</b>。
        </p>
        <p>
          第二种说法<b>丢掉了总人数</b>，却保留了最有用的信息。
          好处是：不管这个班有 30 人还是 300 人，只要比是 3 : 2，
          <b>结构就是一样的</b>。
        </p>
        <p>
          正因为「比」不管总量，它才能描述那些<b>放大缩小都不变</b>的东西：
        </p>
        <p className="pl-4 text-sm">
          照片放大，长和宽的比不变；<br />
          地图上 1 厘米代表实际 5 千米，这个<b>比例尺</b>就是一个比；<br />
          配一杯糖水，糖和水的比决定甜度，跟你冲一杯还是一桶无关。
        </p>
      </Section>

      <Section title="核心沙盒：数量在变，比不变">
        <RatioSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖动放大倍数。方块越来越多，
          可<b>「3 : 2」这个比一直没变</b>，比值也一直是 1.5。
        </p>
        <p>把几个说法理清楚：</p>
        <p className="pl-4">
          <TeX math="18:12" /> 读作「18 比 12」，18 是<b>前项</b>，12 是<b>后项</b>。<br />
          <b>比值</b>是前项除以后项：<TeX math="18\div12=1.5" />，它是一个<b>数</b>。<br />
          <b>化简比</b>：前后项同时除以最大公因数 6，得 <TeX math="3:2" />。
        </p>
        <p>
          <b>比的基本性质</b>：前项后项<b>同时乘或除以同一个数</b>（0 除外），
          比值不变。
        </p>
        <p className="text-sm text-zinc-500">
          <b>这和分数的基本性质是同一句话</b>：
          <TeX math="\frac{18}{12}=\frac32" />，上下同除以 6。
          事实上「比」「分数」「除法」是同一件事的三种写法：
        </p>
        <TeX block math="a:b=\frac ab=a\div b." />
        <p className="text-sm text-zinc-500">
          （所以后项不能是 0——除数不能为 0 这条老规矩又出现了。）
        </p>
      </Section>

      <Section title="动手操作：按比分配">
        <p>
          最常考的一类题：「把 60 个按 3 : 2 分给两个人」。
        </p>
        <ShareSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖动三个滑块。<b>关键是先把总数切成「总份数」那么多份</b>，
          再看各自占几份。
        </p>
        <p>
          <b>三步法（不用列方程）：</b>
        </p>
        <p className="pl-4">
          ① 总份数 = <TeX math="3+2=5" /> 份<br />
          ② 一份 = <TeX math="60\div5=12" /><br />
          ③ 各自 = <TeX math="12\times3=36" /> 和 <TeX math="12\times2=24" />
        </p>
        <p className="text-sm text-zinc-500">
          <b>验算：<TeX math="36+24=60" /> ✓，<TeX math="36:24=3:2" /> ✓。</b>
          两个条件都要验——只验总数的话，分错比例也发现不了。
        </p>
        <p>
          三个数的比也一样：按 <TeX math="1:2:3" /> 分 120，
          总份数 6，一份 20，分别是 20、40、60。
        </p>
      </Section>

      <Section title="关键直觉：正比例与反比例">
        <p>
          两个量一起变化时，有两种最常见的关系：
        </p>
        <p>
          <b>正比例</b>：一个变大，另一个<b>按同样倍数</b>变大。
          <b>商不变</b>。
        </p>
        <TeX block math="\frac yx=k\ (\text{定值})\quad\Longleftrightarrow\quad y=kx." />
        <p className="pl-4 text-sm text-zinc-500">
          买苹果：斤数和总价（单价固定）；<br />
          走路：时间和路程（速度固定）；<br />
          正方形：边长和周长。
        </p>
        <p>
          <b>反比例</b>：一个变大，另一个<b>按同样倍数</b>变小。
          <b>积不变</b>。
        </p>
        <TeX block math="x\times y=k\ (\text{定值})\quad\Longleftrightarrow\quad y=\frac kx." />
        <p className="pl-4 text-sm text-zinc-500">
          修路：人数和天数（工作总量固定）；<br />
          开车：速度和时间（路程固定）；<br />
          长方形：长和宽（面积固定）。
        </p>
        <p>
          <b>怎么判断是哪一种？找出那个「不变的量」。</b>
        </p>
        <p className="pl-4 text-sm">
          不变的是<b>商</b>（单价、速度、每份的量）→ <b>正比例</b><br />
          不变的是<b>积</b>（总量、总路程、总面积）→ <b>反比例</b>
        </p>
        <p className="text-sm text-zinc-500">
          注意：<b>不是所有一起变的量都成比例。</b>
          比如年龄和身高，一起长但不成正比例（商不固定）；
          正方形的边长和面积也不是正比例（<TeX math="S=a^2" />，商是 a 不是定值）。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="地图上量得两地相距 3 厘米，比例尺是 1 : 500000。实际距离多远？"
          hint="比例尺 1:500000 的意思是「图上 1 厘米代表实际 500000 厘米」。先算出实际有多少厘米，再换成千米。"
        >
          <TeX block math="3\times500000=1500000\ \text{厘米}=15\ \text{千米}." />
          <p>
            （<TeX math="1500000" /> 厘米 <TeX math="\div100" /> = 15000 米{" "}
            <TeX math="\div1000" /> = 15 千米。）
          </p>
          <p className="mt-2">
            <b>比例尺就是「图上距离 : 实际距离」这个比。</b>
            1 : 500000 表示实际是图上的 50 万倍。
          </p>
          <p className="mt-2">
            <b>最容易错的是单位</b>：比例尺里的两个数<b>单位必须一样</b>
            （都是厘米）。算完之后再换成合适的单位（千米）。
            <b>看到答案是「1500000 千米」就该警觉——那都快到月球了。</b>
          </p>
          <p className="mt-2">
            另外注意<b>面积</b>：比例尺 1 : 500000 时，
            图上 1 平方厘米代表的实际面积是{" "}
            <TeX math="500000^2" /> 平方厘米，<b>要平方</b>。
            这和「相似图形面积比是相似比的平方」是同一回事。
          </p>
        </Reveal>
        <Reveal
          question="配糖水，糖和水的比是 1 : 9。现在有 200 克糖水，其中有多少克糖？"
          hint="小心：1:9 说的是「糖 : 水」，不是「糖 : 糖水」。糖水一共是几份？"
        >
          <b>20 克。</b>
          <p className="mt-2">
            糖 1 份、水 9 份，<b>糖水一共 10 份</b>。
            所以糖占糖水的 <TeX math="\frac1{10}" />：
          </p>
          <TeX block math="200\times\frac1{10}=20\ \text{克}." />
          <p className="mt-2">
            <b>常见错误是算成 <TeX math="200\times\frac19" />。</b>
            那是把「糖 : 水 = 1 : 9」误当成了「糖 : 糖水 = 1 : 9」。
          </p>
          <p className="mt-2">
            <b>分清「部分比部分」和「部分比整体」：</b>
          </p>
          <p className="mt-2 pl-4 text-sm">
            糖 : 水 = 1 : 9（<b>部分比部分</b>）<br />
            糖 : 糖水 = 1 : 10（<b>部分比整体</b>）<br />
            糖占糖水的 10%（也是部分比整体）
          </p>
          <p className="mt-2">
            <b>做题时先在草稿上画一条「总份数」的线段，
            标清每段是谁</b>，这个错误就犯不了。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「比就是分数，所以 3:2 可以写成 3/2 之后随便当分数用」">
          <b>比值确实等于分数，但「比」本身带着「谁和谁」的信息。</b>
          <p className="mt-2">
            <TeX math="3:2" /> 的比值是 <TeX math="\frac32" />，
            但这个 <TeX math="\frac32" /> <b>不是</b>「男生占全班的 3/2」
            （那超过 1 了，不可能）。它的意思是「男生是女生的 1.5 倍」。
          </p>
          <p className="mt-2">
            如果要说「男生占全班的几分之几」，答案是{" "}
            <TeX math="\frac{3}{3+2}=\frac35" />。
          </p>
          <p className="mt-2">
            <b>写完一个分数，一定说清楚它是「谁除以谁」。</b>
            这是比和分数之间最容易串的地方。
          </p>
        </Misconception>
        <Misconception wrong="「两个量一起变大，就是正比例」">
          <b>还得「按同样的倍数」变。</b>
          <p className="mt-2">
            正方形边长从 2 变到 4（2 倍），面积从 4 变到 16（<b>4 倍</b>）——
            一起变大，但不是正比例，因为 <TeX math="\frac{S}{a}=a" /> 不是定值。
          </p>
          <p className="mt-2">
            人的年龄和身高也一起长，但商完全不固定，
            而且长到一定岁数身高就不长了。
          </p>
          <p className="mt-2">
            <b>判断的唯一标准是：商（或积）是不是一个固定的数。</b>
            不确定的话，取两组数据算一下商，看看是否相等。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              一个长方形的长和宽的比是 5 : 3，周长是 64 厘米。长是多少？
            </>
          }
          options={[
            { text: "40 厘米", correct: false, explain: "这像是把 64 直接按 5:3 分了。但 64 是周长（两条长 + 两条宽），要先除以 2 得到「一条长 + 一条宽」。" },
            { text: "20 厘米", correct: true, explain: "长 + 宽 = 64 ÷ 2 = 32。按 5:3 分：总份数 8，一份 4，长 = 4×5 = 20，宽 = 4×3 = 12。验算：(20+12)×2 = 64 ✓，20:12 = 5:3 ✓。" },
            { text: "12 厘米", correct: false, explain: "12 是宽。题目问的是长，别把前项后项弄反了。" },
          ]}
        />
        <Quiz
          question={<>下面哪一组量成<b>反比例</b>？</>}
          options={[
            { text: "买同一种笔，支数和总价", correct: false, explain: "单价固定，总价 ÷ 支数 = 单价（定值），是「商不变」，属于正比例。" },
            { text: "一段固定的路，速度和所用时间", correct: true, explain: "速度 × 时间 = 路程（定值），是「积不变」，正是反比例。开得越快，用时越短。" },
            { text: "正方形的边长和面积", correct: false, explain: "面积 = 边长²，商是边长（会变），积也不固定，两种比例都不是。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          比是「<b>只看相对关系，不看绝对大小</b>」的第一课。
          下一页的<b>百分数</b>其实就是「后项固定为 100 的比」，
          为的是让不同的比能直接比大小。
        </p>
        <p>
          往上走，初中的<b>相似三角形</b>整章都建立在比上：
          对应边成比例、相似比、位似。
          <b>锐角三角函数</b>更是「一个角决定三条边的比」——
          正因为比不随大小改变，sin 30° 才能是一个固定的数。
        </p>
        <p>
          反比例会在初中长成<b>反比例函数</b> <TeX math="y=\frac kx" />，
          有自己的图像（双曲线）。
          而正比例 <TeX math="y=kx" /> 会变成<b>一次函数</b>里最简单的那种。
        </p>
        <p>
          再往远处：物理里的密度、速度、压强，
          化学里的浓度，经济里的汇率和利率，
          全都是「两个量的比」。<b>比是科学描述世界最常用的一种句式。</b>
        </p>
      </Section>
    </>
  );
}
