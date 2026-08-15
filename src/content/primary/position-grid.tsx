import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：数对 —— 两个数锁定一个位置 */
function PairSandbox() {
  const [col, setCol] = useState(3);
  const [row, setRow] = useState(2);
  const reset = () => {
    setCol(3);
    setRow(2);
  };
  const N = 6;
  const U = 46;
  const pad = 34;

  return (
    <VizPanel
      title="核心沙盒：先说列，再说行"
      onReset={reset}
      controls={
        <>
          <Slider label="第几列（横着数）" value={col} min={1} max={N} step={1} onChange={setCol} format={(v) => String(v)} />
          <Slider label="第几行（竖着数）" value={row} min={1} max={N} step={1} onChange={setRow} format={(v) => String(v)} />
        </>
      }
    >
      <svg viewBox={`0 0 ${pad + N * U + 20} ${pad + N * U + 20}`} className="w-full select-none">
        {Array.from({ length: N }, (_, r) =>
          Array.from({ length: N }, (_, c) => {
            const hit = c + 1 === col && N - r === row;
            const sameCol = c + 1 === col;
            const sameRow = N - r === row;
            return (
              <rect key={`${r}-${c}`} x={pad + c * U} y={r * U + 6} width={U - 3} height={U - 3} rx={4}
                fill={hit ? "#34d399" : sameCol || sameRow ? "#818cf833" : "transparent"}
                className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.2} />
            );
          })
        )}
        {/* 列号 */}
        {Array.from({ length: N }, (_, c) => (
          <text key={`c${c}`} x={pad + c * U + (U - 3) / 2} y={pad + N * U + 14} textAnchor="middle" fontSize={13}
            className={c + 1 === col ? "fill-emerald-600 dark:fill-emerald-400" : "fill-zinc-500"} fontWeight={c + 1 === col ? "700" : "400"}>
            {c + 1}
          </text>
        ))}
        {/* 行号 */}
        {Array.from({ length: N }, (_, r) => (
          <text key={`r${r}`} x={pad - 12} y={r * U + 6 + (U - 3) / 2 + 5} textAnchor="middle" fontSize={13}
            className={N - r === row ? "fill-emerald-600 dark:fill-emerald-400" : "fill-zinc-500"} fontWeight={N - r === row ? "700" : "400"}>
            {N - r}
          </text>
        ))}
      </svg>
      <p className="mt-2 text-center text-lg">
        数对 <b className="text-emerald-600 dark:text-emerald-400">({col}, {row})</b>
      </p>
      <p className="text-xs text-zinc-500 text-center mt-1">
        <b>先列后行</b>，顺序不能反——(3, 2) 和 (2, 3) 是<b>两个不同的位置</b>，试着对调看看。
      </p>
    </VizPanel>
  );
}

/** 沙盒二：方向与距离 */
function DirectionSandbox() {
  const [deg, setDeg] = useState(30);
  const [dist, setDist] = useState(5);
  const [base, setBase] = useState<"N" | "E">("N");
  const reset = () => {
    setDeg(30);
    setDist(5);
    setBase("N");
  };
  const cx = 200;
  const cy = 150;
  const scale = 14;
  // 从正北顺时针 or 从正东逆时针
  const theta = base === "N" ? (90 - deg) * (Math.PI / 180) : deg * (Math.PI / 180);
  const px = cx + dist * scale * Math.cos(theta);
  const py = cy - dist * scale * Math.sin(theta);

  return (
    <VizPanel
      title="动手操作：方向 + 距离，也能锁定位置"
      onReset={reset}
      controls={
        <>
          <div className="flex gap-2">
            {[["N", "北偏东"], ["E", "东偏北"]].map(([k, t]) => (
              <button key={k} onClick={() => setBase(k as "N" | "E")}
                className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                  base === k ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" : "border-zinc-200 dark:border-zinc-800"
                }`}>{t}</button>
            ))}
          </div>
          <Slider label="偏转角度" value={deg} min={0} max={90} step={5} onChange={setDeg} format={(v) => `${v}°`} />
          <Slider label="距离（千米）" value={dist} min={1} max={9} step={1} onChange={setDist} format={(v) => `${v} km`} />
        </>
      }
    >
      <svg viewBox="0 0 400 280" className="w-full select-none">
        {/* 十字方向线 */}
        <line x1={cx} y1={20} x2={cx} y2={270} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.4} />
        <line x1={40} y1={cy} x2={370} y2={cy} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.4} />
        <text x={cx - 6} y={16} fontSize={13} className="fill-zinc-500" fontWeight="600">北</text>
        <text x={374} y={cy + 5} fontSize={13} className="fill-zinc-500" fontWeight="600">东</text>
        <text x={cx - 6} y={278} fontSize={13} className="fill-zinc-500">南</text>
        <text x={26} y={cy + 5} fontSize={13} className="fill-zinc-500">西</text>

        {/* 角度弧 */}
        <path
          d={
            base === "N"
              ? `M ${cx} ${cy - 44} A 44 44 0 0 1 ${cx + 44 * Math.cos(theta)} ${cy - 44 * Math.sin(theta)}`
              : `M ${cx + 44} ${cy} A 44 44 0 0 0 ${cx + 44 * Math.cos(theta)} ${cy - 44 * Math.sin(theta)}`
          }
          fill="none" stroke="#f472b6" strokeWidth={2} />
        <text x={cx + (base === "N" ? 14 : 34)} y={cy - (base === "N" ? 50 : 22)} fontSize={12} fill="#f472b6" fontWeight="600">{deg}°</text>

        {/* 射线和目标点 */}
        <line x1={cx} y1={cy} x2={px} y2={py} stroke="#34d399" strokeWidth={2.6} />
        <circle cx={px} cy={py} r={7} fill="#34d399" />
        <circle cx={cx} cy={cy} r={5} className="fill-zinc-600 dark:fill-zinc-300" />
        <text x={cx - 26} y={cy + 20} fontSize={12} className="fill-zinc-500">观测点</text>
        <text x={px + 10} y={py} fontSize={12} fill="#34d399" fontWeight="600">目标</text>
      </svg>
      <p className="mt-2 text-center text-sm text-zinc-600 dark:text-zinc-400">
        目标在观测点的<b>{base === "N" ? "北" : "东"}偏{base === "N" ? "东" : "北"} {deg}°</b>方向，
        距离 <b>{dist} 千米</b>
      </p>
      <p className="text-xs text-zinc-500 text-center mt-1">
        「北偏东 30°」的读法：<b>先站在正北，再朝东转 30°</b>。少了任何一个（方向或距离）都定不了位。
      </p>
    </VizPanel>
  );
}

export default function PositionGrid() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          「小明坐在哪儿？」——「他坐在那边。」<b>这句话没用。</b>
        </p>
        <p>
          要把位置说清楚，得有一套<b>大家都懂的规则</b>。生活里有两套：
        </p>
        <p className="pl-4">
          <b>网格式</b>：「第 3 列第 2 行」——教室座位、棋盘、电影院票、
          Excel 表格用的都是它。<br />
          <b>方向式</b>：「北偏东 30°，5 千米」——
          航海、导航、地图用的是它。
        </p>
        <p>
          两套办法看起来完全不同，但有个<b>共同点</b>：
          <b>都要用两个数才能锁定一个位置。</b>
        </p>
        <p>
          <b>一个数不够，三个数多余</b>——平面上的位置，
          刚好需要两个数。这件事看似平常，其实是「二维」这个概念的全部含义。
        </p>
      </Section>

      <Section title="核心沙盒：数对">
        <PairSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖动两个滑块，看绿格子怎么动。
          <b>再把 (3,2) 改成 (2,3)</b>——落到了完全不同的地方。
        </p>
        <p>
          用<b>数对</b>表示位置的规则：
        </p>
        <p className="pl-4">
          ① 写成 <TeX math="(\text{列},\ \text{行})" />，用括号括起来、逗号隔开；<br />
          ② <b>先说列（横着数第几个），再说行（竖着数第几个）</b>；<br />
          ③ 顺序<b>不能反</b>。
        </p>
        <p className="text-sm text-zinc-500">
          <b>为什么规定「先列后行」？</b>纯粹是约定——
          就像交通规则规定靠右行驶一样，本身没有道理，
          但<b>大家都照做，信息才不会乱</b>。
          （这个约定和初中的坐标 <TeX math="(x,y)" /> 是一致的：x 是横着的，y 是竖着的。）
        </p>
        <p>
          <b>有意思的规律：</b>
        </p>
        <p className="pl-4 text-sm">
          <b>同一列</b>的点，第一个数相同：(3,1)、(3,2)、(3,5)……<br />
          <b>同一行</b>的点，第二个数相同：(1,4)、(2,4)、(6,4)……
        </p>
        <p className="text-sm text-zinc-500">
          这条规律在初中会变成「直线的方程」——
          <TeX math="x=3" /> 表示一条竖线，<TeX math="y=4" /> 表示一条横线。
        </p>
      </Section>

      <Section title="动手操作：方向和距离">
        <DirectionSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖动角度和距离。<b>两个都要给</b>——
          只说「北偏东 30°」，目标可能在 1 千米外也可能在 100 千米外。
        </p>
        <p>
          <b>方向的读法有讲究</b>：「北偏东 30°」的意思是
          <b>从正北方向，朝东转 30°</b>。
        </p>
        <p className="pl-4 text-sm">
          <b>先说的是「基准方向」</b>（北或南），<b>后说的是「往哪边偏」</b>（东或西）。<br />
          「北偏东 30°」和「东偏北 60°」<b>指的是同一个方向</b>
          （因为北和东之间是 90°）——切换沙盒里的按钮就能验证。
        </p>
        <p className="text-sm text-zinc-500">
          <b>习惯上以南北为基准</b>（因为指南针指的是南北），
          所以更常见的说法是「北偏东 30°」。
          正好 45° 时可以直接说「东北方向」。
        </p>
        <p>
          <b>路线描述要一段一段说</b>：
        </p>
        <p className="pl-4 text-sm">
          「从学校出发，先向<b>北偏东 40° 走 500 米</b>到邮局，
          再向<b>正东走 300 米</b>到图书馆。」
        </p>
        <p className="text-sm text-zinc-500">
          <b>反过来走的时候方向要「掉头」</b>：
          去的时候是北偏东 40°，回来就是<b>南偏西 40°</b>。
          （方向词和偏转词<b>都要换成相反的</b>，角度不变。）
        </p>
      </Section>

      <Section title="关键直觉：两个数，两种说法">
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <td className="py-2 pr-4"></td>
                <td className="py-2">网格式</td>
                <td className="py-2">方向式</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">两个数是</td>
                <td className="py-2">列、行</td>
                <td className="py-2">角度、距离</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4">适合</td>
                <td className="py-2">整齐排列的东西</td>
                <td className="py-2">开阔场地、航行</td>
              </tr>
              <tr>
                <td className="py-2 pr-4">例子</td>
                <td className="py-2">座位、棋盘、屏幕像素</td>
                <td className="py-2">地图、雷达、GPS</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <b>两套说法可以互相转换</b>，而且描述的是同一个平面。
          这也是为什么它们都需要<b>正好两个数</b>：
        </p>
        <p className="pl-4">
          在一条<b>线</b>上定位，1 个数就够（数轴上的位置）；<br />
          在一个<b>平面</b>上定位，需要 <b>2</b> 个数；<br />
          在<b>空间</b>里定位，需要 <b>3</b> 个数（比如经度、纬度、海拔）。
        </p>
        <p className="text-sm text-zinc-500">
          <b>「需要几个数」就是「几维」。</b>
          这句话是整个数学里最重要的直觉之一——
          你现在只是在教室座位表上遇到它，
          往后它会一路通到高维空间和相对论的四维时空。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="国际象棋的棋盘用「e4」这样的记号表示位置。这和数对有什么关系？"
          hint="e 是什么？4 是什么？为什么不用「5,4」而要用字母？"
        >
          <b>完全是同一件事</b>，只是把列号换成了字母。
          <p className="mt-2">
            棋盘横着 8 列记作 a–h，竖着 8 行记作 1–8。
            「e4」就是<b>第 5 列第 4 行</b>，
            换成数对就是 <TeX math="(5,4)" />。
          </p>
          <p className="mt-2">
            <b>为什么用字母？</b>为了<b>一眼分清哪个是列哪个是行</b>——
            「e4」不会读错，「54」就分不出是 (5,4) 还是 (54, ?)。
            这是个很聪明的设计。
          </p>
          <p className="mt-2">
            同样的思路到处都是：
            <b>Excel 的单元格</b>叫 B3（B 列第 3 行）、
            <b>电影院座位</b>是 12 排 8 号、
            <b>围棋棋谱</b>用坐标记子。
            <b>本质全是「两个数确定一个位置」，只是外衣不同。</b>
          </p>
        </Reveal>
        <Reveal
          question="A 在 B 的北偏东 60° 方向，那 B 在 A 的什么方向？"
          hint="站在 A 往回看 B。方向要整个掉过来。"
        >
          <b>南偏西 60°。</b>
          <p className="mt-2">
            回头看的时候，<b>基准方向和偏转方向都要换成相反的</b>：
            北 → 南，东 → 西。<b>角度保持不变。</b>
          </p>
          <p className="mt-2">
            画个图最清楚：从 B 指向 A 的那条线，
            和从 A 指向 B 的那条线是<b>同一条线</b>，
            只是箭头掉了个头，所以角度当然一样。
          </p>
          <p className="mt-2">
            <b>常见错误</b>：只把「北」改成「南」，忘了「东」也要改成「西」，
            答成「南偏东 60°」——那就指到别的地方去了。
          </p>
          <p className="mt-2">
            <b>做这类题一定要画图。</b>在纸上标个十字，
            画出两点和连线，五秒钟就不会错。
            这个习惯到初中学向量时还在用。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「(2,5) 和 (5,2) 差不多，反正都是这两个数」">
          <b>它们是两个完全不同的位置。</b>
          <TeX math="(2,5)" /> 是第 2 列第 5 行，
          <TeX math="(5,2)" /> 是第 5 列第 2 行——
          回到沙盒对调一下就看得清清楚楚。
          <p className="mt-2">
            这就是「<b>有序</b>数对」里「有序」两个字的意思：
            <b>顺序本身携带信息</b>。
          </p>
          <p className="mt-2">
            <b>只有当两个数相同时（比如 (3,3)），对调才没影响</b>——
            这样的点正好落在对角线上。
          </p>
          <p className="mt-2">
            <b>写数对的固定动作：先看横着数是第几个，再看竖着数是第几个。</b>
            养成顺序，就不会串。
          </p>
        </Misconception>
        <Misconception wrong="「说清方向就够了，比如『他在北偏东 30°』」">
          <b>还差一个距离。</b>只说方向，目标可能在 1 米外，也可能在 1000 公里外——
          <b>那是一整条射线，不是一个点</b>。
          <p className="mt-2">
            回到沙盒：固定角度不动，只拖距离，绿点就沿着那条绿线跑了一大段。
          </p>
          <p className="mt-2">
            <b>这正好印证了那条规律：平面定位需要两个数，一个都不能少。</b>
            网格式要「列 + 行」，方向式要「角度 + 距离」。
          </p>
          <p className="mt-2">
            现实中的雷达和 GPS 也是这样：
            雷达报告目标必须同时给<b>方位角</b>和<b>距离</b>，
            少一个就锁定不了。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              小明的座位是数对 (4, 2)，小红坐在小明<b>正后方一排</b>
              （行号加 1）。小红的数对是？
            </>
          }
          options={[
            { text: "(5, 2)", correct: false, explain: "这把列号加了 1，人跑到旁边一列去了。「后一排」改的是行号，也就是第二个数。" },
            { text: "(4, 3)", correct: true, explain: "同一列（第一个数不变还是 4），行号从 2 变成 3。同列的点第一个数都相同。" },
            { text: "(2, 4)", correct: false, explain: "把两个数对调了。数对是有序的，(4,2) 和 (2,4) 是不同的位置。" },
          ]}
        />
        <Quiz
          question={
            <>
              灯塔在轮船的<b>南偏西 25°</b> 方向。那么轮船在灯塔的什么方向？
            </>
          }
          options={[
            { text: "北偏东 25°", correct: true, explain: "回头看，南↔北、西↔东都要换，角度不变。画个图，两点之间的连线是同一条，只是箭头反向。" },
            { text: "北偏西 25°", correct: false, explain: "只把「南」换成了「北」，忘了「西」也要换成「东」。两个词都要反。" },
            { text: "南偏东 25°", correct: false, explain: "只换了偏转方向，基准方向没换。这会指到完全不同的地方去。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          <b>数对就是坐标的雏形。</b>初中会把它正式化：
          画上 x 轴和 y 轴、加上负数和 0，
          于是有了<b>平面直角坐标系</b>，
          任何一个点都能用 <TeX math="(x,y)" /> 表示——
          规则和你今天学的一模一样，还是「先横后竖」。
        </p>
        <p>
          有了坐标，<b>几何问题就能变成代数问题</b>：
          「两点间的距离」可以用勾股定理算出来，
          「一条直线」可以写成一个方程。
          这就是<b>解析几何</b>，笛卡尔发明它的时候，
          据说灵感来自躺在床上看天花板上爬的一只苍蝇——
          他想：<b>怎么用数把这只苍蝇的位置说清楚？</b>
        </p>
        <p>
          <b>「需要几个数 = 几维」</b>这个直觉会带你走得更远：
          屏幕上的像素是二维的，
          房间里的位置是三维的（长、宽、高），
          而爱因斯坦说时空是<b>四维</b>的（三个空间加一个时间）。
          再往上，机器学习处理的数据动辄几百维——
          <b>看不见，但规则和你今天在座位表上用的完全一样。</b>
        </p>
      </Section>
    </>
  );
}
