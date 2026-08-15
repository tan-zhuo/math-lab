import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：配方法的面积演示 —— x²+bx 补成一个完整正方形 */
function CompleteSquareSandbox() {
  const [b, setB] = useState(6);
  const [split, setSplit] = useState(true);
  const reset = () => {
    setB(6);
    setSplit(true);
  };

  const U = 26;
  const X = 4 * U;
  const H = (b / 2) * U; // 半条 b
  const pad = 44;
  const W = pad + X + H + 40;
  const HH = pad + X + H + 30;

  return (
    <VizPanel
      title="核心沙盒：配方法就是「把缺的角补上」"
      onReset={reset}
      controls={
        <>
          <Slider label="b" value={b} min={2} max={10} step={2} onChange={setB} format={(v) => String(v)} />
          <button
            onClick={() => setSplit((v) => !v)}
            className="text-sm px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
          >
            {split ? "把 bx 劈成两半" : "合回一条"}
          </button>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${HH}`} className="w-full select-none">
        {/* x² */}
        <rect x={pad} y={pad} width={X} height={X} fill="#818cf855" stroke="#818cf8" strokeWidth={1.6} />
        <text x={pad + X / 2} y={pad + X / 2 + 5} textAnchor="middle" fontSize={16} className="fill-zinc-700 dark:fill-zinc-200" fontWeight="600">x²</text>

        {split ? (
          <>
            {/* 右边半条 */}
            <rect x={pad + X} y={pad} width={H} height={X} fill="#f472b655" stroke="#f472b6" strokeWidth={1.6} />
            <text x={pad + X + H / 2} y={pad + X / 2 + 5} textAnchor="middle" fontSize={12} className="fill-zinc-700 dark:fill-zinc-200">{b / 2}x</text>
            {/* 下边半条 */}
            <rect x={pad} y={pad + X} width={X} height={H} fill="#f472b655" stroke="#f472b6" strokeWidth={1.6} />
            <text x={pad + X / 2} y={pad + X + H / 2 + 5} textAnchor="middle" fontSize={12} className="fill-zinc-700 dark:fill-zinc-200">{b / 2}x</text>
            {/* 缺的角 */}
            <rect x={pad + X} y={pad + X} width={H} height={H} fill="none" stroke="#facc15" strokeWidth={2.2} strokeDasharray="5 4" />
            <text x={pad + X + H / 2} y={pad + X + H / 2 + 4} textAnchor="middle" fontSize={11} fill="#facc15" fontWeight="600">
              缺
            </text>
            <text x={pad + X + H / 2} y={pad + X + H / 2 + 18} textAnchor="middle" fontSize={11} fill="#facc15">
              {(b / 2) ** 2}
            </text>
          </>
        ) : (
          <>
            {/* 一整条 bx 放右边 */}
            <rect x={pad + X} y={pad} width={2 * H} height={X} fill="#f472b655" stroke="#f472b6" strokeWidth={1.6} />
            <text x={pad + X + H} y={pad + X / 2 + 5} textAnchor="middle" fontSize={13} className="fill-zinc-700 dark:fill-zinc-200">{b}x</text>
          </>
        )}

        <text x={pad + X / 2} y={pad - 12} textAnchor="middle" fontSize={12} className="fill-zinc-500">x</text>
        <text x={pad - 14} y={pad + X / 2 + 4} textAnchor="middle" fontSize={12} className="fill-zinc-500">x</text>
      </svg>

      <div className="mt-2 text-center text-sm">
        {split ? (
          <>
            <TeX math={`x^2+${b}x+${(b / 2) ** 2}=\\left(x+${b / 2}\\right)^2`} />
            <p className="mt-1 text-zinc-500 text-xs">
              把 {b}x 劈成两个 {b / 2}x 贴在两条边上，右下角就缺一个 {b / 2}×{b / 2} 的小方块。
              补上 {(b / 2) ** 2}，整个图形正好是边长 x+{b / 2} 的大正方形。
            </p>
          </>
        ) : (
          <p className="text-zinc-500 text-xs">
            <TeX math={`x^2+${b}x`} /> 现在是一个长方形，不是正方形。点上面的按钮把 {b}x 劈开试试。
          </p>
        )}
      </div>
    </VizPanel>
  );
}

/** 沙盒二：判别式滑块 —— 抛物线和 x 轴的三种关系 */
function DiscriminantSandbox() {
  const [c, setC] = useState(0);
  const a = 1;
  const b = -2;
  const reset = () => setC(0);
  const D = b * b - 4 * a * c;

  const mx = (v: number) => 210 + v * 42;
  const my = (v: number) => 250 - v * 30;

  const pts: string[] = [];
  for (let i = 0; i <= 200; i++) {
    const x = -4 + (i / 200) * 8;
    const y = a * x * x + b * x + c;
    pts.push(`${mx(x)},${my(y)}`);
  }

  const roots =
    D > 0
      ? [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)]
      : D === 0
        ? [-b / (2 * a)]
        : [];

  return (
    <VizPanel
      title="动手操作：判别式决定抛物线扎不扎进 x 轴"
      onReset={reset}
      controls={
        <>
          <Slider label="c" value={c} min={-3} max={3} step={0.25} onChange={setC} format={(v) => v.toFixed(2)} />
          <div className="text-sm font-mono text-zinc-600 dark:text-zinc-400 pt-1">
            <TeX math={`x^2-2x+${c.toFixed(2)}=0`} />
          </div>
        </>
      }
    >
      <svg viewBox="0 0 420 330" className="w-full select-none">
        <clipPath id="qe-clip">
          <rect x={mx(-4)} y={my(6)} width={mx(4) - mx(-4)} height={my(-2) - my(6)} />
        </clipPath>
        {/* 网格 */}
        {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => (
          <line key={`v${v}`} x1={mx(v)} y1={my(6)} x2={mx(v)} y2={my(-2)}
            className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"} strokeWidth={v === 0 ? 1.6 : 0.8} />
        ))}
        {[-2, -1, 0, 1, 2, 3, 4, 5, 6].map((v) => (
          <line key={`h${v}`} x1={mx(-4)} y1={my(v)} x2={mx(4)} y2={my(v)}
            className={v === 0 ? "stroke-zinc-400 dark:stroke-zinc-500" : "stroke-zinc-200 dark:stroke-zinc-800"} strokeWidth={v === 0 ? 1.6 : 0.8} />
        ))}
        <g clipPath="url(#qe-clip)">
          <polyline points={pts.join(" ")} fill="none" stroke="#818cf8" strokeWidth={2.6} />
        </g>
        {roots.map((r, i) => (
          <circle key={i} cx={mx(r)} cy={my(0)} r={6} fill="#34d399" stroke="#fff" strokeWidth={1.5} />
        ))}
      </svg>

      <div className="mt-2 text-center text-sm">
        <p className="font-mono">
          <TeX math={`\\Delta=b^2-4ac=${D.toFixed(2)}`} />
        </p>
        {D > 0 && (
          <p className="text-emerald-600 dark:text-emerald-400 mt-1">
            <TeX math="\Delta>0" />：抛物线穿过 x 轴两次，<b>两个不相等的实根</b>{" "}
            <TeX math={`x=${roots[0].toFixed(3)},\\ ${roots[1].toFixed(3)}`} />
          </p>
        )}
        {D === 0 && (
          <p className="text-amber-600 dark:text-amber-400 mt-1">
            <TeX math="\Delta=0" />：抛物线正好<b>擦着</b> x 轴，<b>两个相等的实根</b>{" "}
            <TeX math={`x=${roots[0].toFixed(2)}`} />
          </p>
        )}
        {D < 0 && (
          <p className="text-rose-600 dark:text-rose-400 mt-1">
            <TeX math="\Delta<0" />：抛物线整个悬在 x 轴上方，<b>没有实根</b>
          </p>
        )}
      </div>
    </VizPanel>
  );
}

export default function QuadraticEquations() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          一元<b>一</b>次方程 <TeX math="2x-6=0" /> 你早就会了：移项、除系数，
          一个答案，收工。
        </p>
        <p>
          可现实里一冒出「面积」「乘积」「平方」，未知数就带上了平方：
        </p>
        <p className="pl-4 border-l-2 border-indigo-400 text-zinc-600 dark:text-zinc-400">
          一块长方形菜地，长比宽多 3 米，面积 40 平方米，宽是多少？<br />
          （设宽为 x，则 <TeX math="x(x+3)=40" />，即 <TeX math="x^2+3x-40=0" />。）
        </p>
        <p>
          这就是<b>一元二次方程</b>，标准形式是
        </p>
        <TeX block math="ax^{2}+bx+c=0\quad(a\ne0)." />
        <p>
          它和一次方程有一个本质区别：<b>可能有两个解，也可能一个都没有</b>。
          这一页要解决三件事：怎么解、有没有解、以及不解也能知道的信息。
        </p>
      </Section>

      <Section title="核心沙盒：配方法——把缺的角补上">
        <p>
          <TeX math="x^2=9" /> 你会解（<TeX math="x=\pm3" />）。
          <TeX math="(x+3)^2=9" /> 你也会（<TeX math="x+3=\pm3" />）。
          <b>难点在于把 <TeX math="x^2+bx+c" /> 变成 <TeX math="(x+?)^2" /> 的样子</b>——
          这个动作叫<b>配方</b>，而它其实是个几何问题：
        </p>
        <CompleteSquareSandbox />
        <p className="text-sm text-zinc-500">
          试试：点「把 bx 劈成两半」。<TeX math="x^2+bx" /> 是一个 x 乘以（x+b）的长方形，
          但如果把 bx 那一条<b>劈成两半</b>贴在正方形的两条边上，
          就差<b>右下角一个小方块</b>才能凑成大正方形。
          那个小方块的边长是 <TeX math="b/2" />，面积是 <TeX math="(b/2)^2" />。
        </p>
        <TeX block math="x^{2}+bx+\left(\frac b2\right)^{2}=\left(x+\frac b2\right)^{2}." />
        <p>
          <b>「一次项系数除以 2 再平方」</b>——配方法的全部秘密就这一句，
          而它的来源就是那个缺掉的角。
        </p>
        <p>完整的解题过程（以 <TeX math="x^2+6x+5=0" /> 为例）：</p>
        <TeX block math="x^{2}+6x=-5\ \Rightarrow\ x^{2}+6x+9=-5+9\ \Rightarrow\ (x+3)^{2}=4\ \Rightarrow\ x+3=\pm2\ \Rightarrow\ x=-1\ \text{或}\ -5." />
        <p className="text-sm text-zinc-500">
          注意 <b>左边加 9，右边也必须加 9</b>——天平两边要同步，这是解方程的老规矩。
        </p>
      </Section>

      <Section title="关键直觉：三种解法，其实是同一条路">
        <p>
          <b>① 因式分解法（最快，但不总能用）。</b>
          能分解就分解，然后用零因子律：
        </p>
        <TeX block math="x^{2}-5x+6=0\ \Rightarrow\ (x-2)(x-3)=0\ \Rightarrow\ x=2\ \text{或}\ 3." />
        <p className="text-sm text-zinc-500">
          什么时候能用？根是「好看的整数或分数」的时候。
          <b>先花五秒试试十字相乘，试不出来立刻换下一种</b>，别死磕。
        </p>
        <p>
          <b>② 配方法（万能，但计算量大）。</b>就是沙盒里那一招，任何方程都能解。
        </p>
        <p>
          <b>③ 公式法（万能，最常用）。</b>
          它<b>不是</b>第三种方法——它就是<b>对一般的 <TeX math="ax^2+bx+c=0" /> 配一次方，
          把结果记下来</b>：
        </p>
        <TeX block math="x=\frac{-b\pm\sqrt{b^{2}-4ac}}{2a}." />
        <p>
          推导只有四行（自己动手推一遍，比背十遍管用）：
        </p>
        <TeX block math="ax^{2}+bx+c=0\ \Rightarrow\ x^{2}+\frac bax=-\frac ca\ \Rightarrow\ \left(x+\frac b{2a}\right)^{2}=\frac{b^{2}-4ac}{4a^{2}}" />
        <TeX block math="\Rightarrow\ x+\frac b{2a}=\pm\frac{\sqrt{b^{2}-4ac}}{2a}\ \Rightarrow\ x=\frac{-b\pm\sqrt{b^{2}-4ac}}{2a}." />
        <p>
          <b>所以三种解法本质上是一种：配方。</b>
          分解法是配方的「碰巧走捷径」，公式法是配方的「结果打包」。
        </p>
      </Section>

      <Section title="动手操作：判别式看一眼就知道有没有根">
        <p>
          公式里根号下面那一坨 <TeX math="b^2-4ac" />，
          决定了整件事的成败——它叫<b>判别式</b>，记作 <TeX math="\Delta" />。
        </p>
        <DiscriminantSandbox />
        <p className="text-sm text-zinc-500">
          试试：把 c 从 −3 慢慢拖到 3。抛物线整体往上抬，
          先是穿过 x 轴两次（两个根），到 <TeX math="c=1" /> 时正好擦一下（一个根），
          再往上就完全离开 x 轴（没有实根）。
          <b>注意 Δ 的数值和这三种状态是同步变化的。</b>
        </p>
        <div className="overflow-x-auto my-3">
          <table className="text-sm border-collapse w-full">
            <tbody>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><TeX math="\Delta>0" /></td>
                <td className="py-2">两个不相等的实根</td>
                <td className="py-2 text-zinc-500">抛物线穿过 x 轴两次</td>
              </tr>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-4"><TeX math="\Delta=0" /></td>
                <td className="py-2">两个相等的实根</td>
                <td className="py-2 text-zinc-500">抛物线与 x 轴相切</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><TeX math="\Delta<0" /></td>
                <td className="py-2">没有实根</td>
                <td className="py-2 text-zinc-500">抛物线与 x 轴不相交</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <b>为什么是这样？</b>因为 <TeX math="\sqrt\Delta" /> 出现在公式里：
          Δ 为正才开得出根号（得到两个不同的 ±）；
          Δ 为 0 时 ± 没差别（两根重合）；
          Δ 为负数在实数范围内根本开不了平方（<b>这正是上一页「实数」那一课的直接应用</b>）。
        </p>
      </Section>

      <Section title="韦达定理：不解方程也能知道两根的和与积">
        <p>
          把公式法的两个根加起来、乘起来，会有惊喜：
        </p>
        <TeX block math="x_1+x_2=\frac{-b+\sqrt\Delta}{2a}+\frac{-b-\sqrt\Delta}{2a}=\frac{-2b}{2a}=-\frac ba," />
        <TeX block math="x_1x_2=\frac{(-b)^{2}-(\sqrt\Delta)^{2}}{4a^{2}}=\frac{b^{2}-(b^{2}-4ac)}{4a^{2}}=\frac ca." />
        <p>
          <b>根号全消失了。</b>两根的和与积只跟系数有关，不用解方程就能算出来。这就是<b>韦达定理</b>：
        </p>
        <TeX block math="x_1+x_2=-\frac ba,\qquad x_1x_2=\frac ca." />
        <p className="text-sm text-zinc-500">
          第二行用了平方差公式 <TeX math="(m+n)(m-n)=m^2-n^2" />——
          又一次，两页之前学的东西在这里派上用场。
        </p>
        <p>
          本站训练线里有一道专门练它的题（「不解方程求两根的对称式」），
          做完这一页正好去练。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="解「长比宽多 3 米、面积 40 平方米」这道题，会得到两个根。两个都要吗？"
          hint="列出方程解一解，然后想想 x 在题目里代表什么。"
        >
          <TeX block math="x(x+3)=40\ \Rightarrow\ x^{2}+3x-40=0\ \Rightarrow\ (x+8)(x-5)=0\ \Rightarrow\ x=-8\ \text{或}\ 5." />
          <p>
            <b>只要 x = 5。</b>因为 x 是<b>宽度</b>，必须是正数，
            <TeX math="x=-8" /> 在数学上是方程的根，但在题目里没有意义，要<b>舍去</b>。
          </p>
          <p className="mt-2">
            所以宽 5 米、长 8 米，面积 40，对上了。
          </p>
          <p className="mt-2">
            <b>这是一元二次方程应用题的固定套路：解出两个根，然后根据实际意义舍去一个。</b>
            常见的舍根理由有：长度/人数/时间不能为负、
            人数必须是整数、速度不能超过某个上限、
            或者「x 表示的天数不能大于总天数」。
            <b>写完答案前一定回头检查每个根是否合理。</b>
          </p>
        </Reveal>
        <Reveal
          question="Δ < 0 时真的「没有根」吗？还是只是我们看不见？"
          hint="回想上一页：√2 曾经也「不存在」，直到我们把数轴上的洞补上。"
        >
          准确的说法是<b>「没有实根」</b>——在<b>实数范围内</b>没有解。
          <p className="mt-2">
            这和历史上 <TeX math="\sqrt2" /> 的遭遇一模一样：
            在有理数里它「不存在」，扩充到实数就存在了。
          </p>
          <p className="mt-2">
            数学家又干了同样的事：规定一个新数 <TeX math="i" /> 满足{" "}
            <TeX math="i^2=-1" />，把数系扩充成<b>复数</b>。
            这样一来 <TeX math="\Delta<0" /> 也能开根号了，
            <b>任何一元二次方程都恰好有两个根</b>（重根算两个）。
          </p>
          <p className="mt-2">
            比如 <TeX math="x^2+1=0" /> 的根是 <TeX math="x=\pm i" />。
            高中会正式学复数，那时你会发现更漂亮的结论
            （<b>代数基本定理</b>）：n 次方程在复数范围内恰好有 n 个根。
          </p>
          <p className="mt-2">
            <b>「无解」在数学里常常只是「还没扩充到该扩充的地方」。</b>
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「x² = 9，所以 x = 3」">
          <b>丢了一半的解。</b>正确答案是 <TeX math="x=\pm3" />，
          因为 <TeX math="(-3)^2" /> 也等于 9。
          <p className="mt-2">
            混淆的根源是把「方程 <TeX math="x^2=9" />」和「记号 <TeX math="\sqrt9" />」
            搞成了一回事。<TeX math="\sqrt9" /> 按规定只表示 3（非负那个），
            但方程 <TeX math="x^2=9" /> 问的是「谁的平方是 9」，答案有两个。
          </p>
          <p className="mt-2">
            <b>开平方解方程时，永远记得写 ±。</b>
            这个错误在配方法的最后一步（<TeX math="(x+3)^2=4" /> 那一步）
            尤其高发。
          </p>
        </Misconception>
        <Misconception wrong="「x² − 3x = 0，两边约掉 x 得 x = 3」">
          又是这个坑（上一页因式分解里出现过，这里会再犯一次）。
          <b>约掉 x 就等于假定 x ≠ 0</b>，而 <TeX math="x=0" /> 恰恰是一个根。
          <TeX block math="x^{2}-3x=0\ \Rightarrow\ x(x-3)=0\ \Rightarrow\ x=0\ \text{或}\ x=3." />
          <p className="mt-2">
            <b>解方程时永远不要两边除以含未知数的式子。</b>
            要么因式分解，要么分情况讨论。这条规则值得抄在草稿纸最上面。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              方程 <TeX math="x^{2}-4x+5=0" /> 的根的情况是？
            </>
          }
          options={[
            { text: "两个不相等的实根", correct: false, explain: "算一下 Δ = 16 − 20 = −4 < 0，根号开不出来。" },
            { text: "没有实根", correct: true, explain: "Δ = (−4)² − 4·1·5 = 16 − 20 = −4 < 0。配方也能看出来：x²−4x+5 = (x−2)²+1 ≥ 1，永远大于 0。" },
            { text: "两个相等的实根", correct: false, explain: "那需要 Δ 恰好等于 0。这里 Δ = −4，是负的不是零。" },
          ]}
        />
        <Quiz
          question={
            <>
              已知 <TeX math="x^{2}+kx+9=0" /> 有两个相等的实根，k 等于？
            </>
          }
          options={[
            { text: "k = 6", correct: false, explain: "只找到一半。Δ = k²−36 = 0 给出 k² = 36，k 可以是 6 也可以是 −6。" },
            { text: "k = ±6", correct: true, explain: "两根相等意味着 Δ = 0，即 k² − 4·1·9 = 0，k² = 36，k = ±6。（k=6 时方程是 (x+3)²=0，k=−6 时是 (x−3)²=0，都成立。）" },
            { text: "k = 36", correct: false, explain: "把 k² = 36 直接当成了 k = 36。别忘了开方，而且要带 ±。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          一元二次方程是初中代数的<b>终点站</b>，也是高中的<b>起点站</b>。
        </p>
        <p>
          紧接着的<b>二次函数</b>会把它翻译成图像语言：
          方程的根就是抛物线与 x 轴的交点，判别式就是「扎不扎进去」，
          配方法就是「找顶点」。<b>你在这一页做的每一步代数，
          在下一页都有一个图形版本。</b>
        </p>
        <p>
          再往上，判别式会出现在圆锥曲线的相交问题里，
          韦达定理会出现在解析几何的「设而不求」技巧里
          （甚至出现在本站的 IMO 1988 压轴题中），
          配方法会变成高中求最值的标准动作、变成大学里二次型的化简。
        </p>
        <p>
          而 <TeX math="\Delta<0" /> 留下的那个缺口，会在高中被<b>复数</b>填上——
          又一次「补洞」，和当年无理数补上数轴的洞是同一个故事。
        </p>
      </Section>
    </>
  );
}
