import { TeX } from "../../components/ui/TeX";
import type { ProblemBody } from "../../lib/problems";

/**
 * 本科核心 · 数学分析 题库正文。
 * key 必须与 index.ts 里 PROBLEMS 的 id 一一对应。
 */
const BODIES: Record<string, ProblemBody> = {
  // ══════════════════════════════════════════════════
  "ana-monotone-bounded-e": {
    statement: (
      <>
        <p>
          <b>(a)</b> 用确界原理证明：单调递增且有上界的实数列必收敛，且极限等于它的上确界。
        </p>
        <p>
          <b>(b)</b> 令 <TeX math="a_n=\left(1+\tfrac1n\right)^n" />。证明{" "}
          <TeX math="\{a_n\}" /> 单调递增且有上界，从而极限{" "}
          <TeX math="e:=\lim_{n\to\infty}a_n" /> 存在。
        </p>
      </>
    ),
    hint: (
      <p>
        (a) 那个极限根本不用去找——它已经躺在那里了，就是上确界。上确界的定义里
        「比它小一点的数就不再是上界」这句话，正好造出你要的 <TeX math="N" />。
        (b) 把 <TeX math="a_n" /> 二项式展开，逐项和 <TeX math="a_{n+1}" /> 比。
      </p>
    ),
    skeleton: (
      <>
        <p>
          <b>(a) 三步。</b>① 集合 <TeX math="A=\{a_n\}" /> 非空有上界，由确界原理{" "}
          <TeX math="L=\sup A" /> 存在。② 任给 <TeX math="\varepsilon>0" />，
          <TeX math="L-\varepsilon" /> 不是上界，故存在某项 <TeX math="a_N>L-\varepsilon" />。
          ③ 单调性把这一项的好处传给了它后面所有项。
        </p>
        <p>
          <b>(b) 两步。</b>① 展开
        </p>
        <TeX
          block
          math="a_n=\sum_{k=0}^{n}\binom{n}{k}\frac{1}{n^k}=\sum_{k=0}^{n}\frac{1}{k!}\prod_{j=1}^{k-1}\Big(1-\frac{j}{n}\Big),"
        />
        <p>
          注意每个括号 <TeX math="1-j/n" /> 关于 n 是<b>增</b>的，而且 <TeX math="a_{n+1}" />{" "}
          还多出一项正的——单调性就出来了。② 上界：把每个括号放大成 1，再用{" "}
          <TeX math="k!\ge 2^{k-1}" />，几何级数一压就完事。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a)</b> 设 <TeX math="\{a_n\}" /> 单调递增且有上界。记{" "}
          <TeX math="A=\{a_n:n\ge1\}" />，A 非空且有上界，由<b>确界原理</b>，
          <TeX math="L=\sup A" /> 存在。
        </p>
        <p>
          任给 <TeX math="\varepsilon>0" />。因为 <TeX math="L-\varepsilon<L" />，而 L
          是<b>最小</b>的上界，所以 <TeX math="L-\varepsilon" /> 不是 A 的上界，
          即存在下标 N 使得
        </p>
        <TeX block math="a_N>L-\varepsilon." />
        <p>
          对一切 <TeX math="n\ge N" />，由单调递增有 <TeX math="a_n\ge a_N>L-\varepsilon" />；
          又由 L 是上界有 <TeX math="a_n\le L<L+\varepsilon" />。合起来
        </p>
        <TeX block math="L-\varepsilon<a_n\le L<L+\varepsilon\quad\Longrightarrow\quad |a_n-L|<\varepsilon\ \ (\forall n\ge N)." />
        <p>
          按定义 <TeX math="\lim a_n=L=\sup_n a_n" />。
        </p>

        <p className="mt-5">
          <b>(b) 单调性。</b>由二项式定理
        </p>
        <TeX
          block
          math="a_n=\sum_{k=0}^{n}\binom{n}{k}\frac{1}{n^{k}}=\sum_{k=0}^{n}\frac{n(n-1)\cdots(n-k+1)}{k!\,n^{k}}=\sum_{k=0}^{n}\frac{1}{k!}\Big(1-\frac1n\Big)\Big(1-\frac2n\Big)\cdots\Big(1-\frac{k-1}{n}\Big)."
        />
        <p>
          固定 k，每个因子 <TeX math="1-\frac{j}{n}" /> 关于 n 严格递增，故第 k 项关于 n
          不减；而 <TeX math="a_{n+1}" /> 的求和比 <TeX math="a_n" /> 多出 <TeX math="k=n+1" />{" "}
          这一项，且该项为正。于是 <TeX math="a_n<a_{n+1}" />，数列严格递增。
        </p>
        <p>
          <b>上界。</b>把每个因子 <TeX math="1-\frac{j}{n}" /> 放大成 1：
        </p>
        <TeX block math="a_n\le\sum_{k=0}^{n}\frac{1}{k!}." />
        <p>
          又对 <TeX math="k\ge1" /> 有 <TeX math="k!\ge 2^{k-1}" />（<TeX math="k=1" /> 时取等，
          此后每乘一次至少乘 2），所以
        </p>
        <TeX block math="a_n\le 1+\sum_{k=1}^{n}\frac{1}{2^{k-1}}<1+\frac{1}{1-\frac12}=3." />
        <p>
          综上 <TeX math="\{a_n\}" /> 单调递增且以 3 为上界，由 (a) 极限存在，
          记作 e，并且 <TeX math="2=a_1<e\le 3" />。<TeX math="\blacksquare" />
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "(a) 明确取 L = sup{aₙ}，并指出上确界的存在依据是确界原理（而非「显然」）" },
      { pts: 3, text: "(a) 用「L−ε 不是上界」造出 N，再用单调性把不等式传给所有 n ≥ N，完成 ε–N 论证" },
      { pts: 2, text: "(b) 写出二项式展开并化成 ∏(1−j/n) 的乘积形式" },
      { pts: 2, text: "(b) 说清单调性的两个来源：每一项关于 n 不减 + aₙ₊₁ 多出一个正项" },
      { pts: 1, text: "(b) 用 k! ≥ 2^{k−1} 与几何级数给出上界（得到 < 3 或任何有限上界均可）" },
    ],
    extensions: [
      {
        kind: "多解",
        title: "单调性用 AM-GM 一行搞定",
        body: (
          <>
            <p>
              对 n 个 <TeX math="1+\frac1n" /> 和一个 1 共 <TeX math="n+1" /> 个正数用算术–几何平均：
            </p>
            <TeX block math="\Big[\Big(1+\tfrac1n\Big)^{n}\cdot 1\Big]^{\frac{1}{n+1}}\le\frac{n\left(1+\frac1n\right)+1}{n+1}=\frac{n+2}{n+1}=1+\frac{1}{n+1}." />
            <p>
              两边同取 <TeX math="n+1" /> 次方，立刻得到{" "}
              <TeX math="\left(1+\frac1n\right)^{n}\le\left(1+\frac1{n+1}\right)^{n+1}" />。
              二项式展开那一大段全省了——这就是为什么值得把 AM-GM 当成反射动作。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "从上面夹住 e",
        body: (
          <p>
            证明 <TeX math="b_n=\left(1+\frac1n\right)^{n+1}" /> 单调<b>递减</b>，且{" "}
            <TeX math="b_n-a_n=\frac{a_n}{n}\to 0" />。于是 <TeX math="a_n<e<b_n" />{" "}
            给出 e 的双边估计——取 <TeX math="n=6" /> 就有{" "}
            <TeX math="2.52<e<2.94" />。这套「一升一降夹逼」的手法在数值分析里到处都是。
          </p>
        ),
      },
      {
        kind: "反问",
        title: "把 ℝ 换成 ℚ，这个定理还对吗",
        body: (
          <p>
            不对。<TeX math="a_n=(1+1/n)^n" /> 每一项都是<b>有理数</b>，单调递增，有上界 3——
            可是它的极限 e 是无理数，在 ℚ 里这个数列根本不收敛。
            所以「单调有界必收敛」不是排序性质、也不是代数性质，
            它<b>就是</b>实数的完备性。数学分析第一章那一堆定理（确界原理、单调有界、闭区间套、
            Bolzano–Weierstrass、Cauchy 收敛、有限覆盖）互相等价，正是因为它们说的是同一件事。
          </p>
        ),
      },
      {
        kind: "推广",
        title: "六个等价命题，随便挑一个当公理",
        body: (
          <p>
            确界原理 ⟺ 单调有界定理 ⟺ 闭区间套定理 ⟺ 有限覆盖定理 ⟺
            聚点（Bolzano–Weierstrass）定理 ⟺ Cauchy 收敛准则。
            实数系里任取其一作为公理，其余五个都能推出来。
            考试里常见的大题就是「用 X 证明 Y」，这六个两两组合有 30 种问法——
            与其背 30 个证明，不如记住它们的共同内核：<b>ℝ 上没有洞</b>。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "ana-uniform-continuity": {
    statement: (
      <>
        <p>
          <b>(a)</b> 设 f 在闭区间 <TeX math="[a,b]" /> 上连续。证明 f 在{" "}
          <TeX math="[a,b]" /> 上<b>一致连续</b>（Cantor 定理）。
        </p>
        <p>
          <b>(b)</b> 举例说明：把闭区间换成开区间 <TeX math="(0,1)" />，结论不再成立。
        </p>
        <p>
          <b>(c)</b> <TeX math="f(x)=x^2" /> 在整个 <TeX math="\mathbb{R}" />{" "}
          上一致连续吗？<TeX math="f(x)=\sin x" /> 呢？说明理由。
        </p>
      </>
    ),
    hint: (
      <p>
        连续是「每点各有各的 <TeX math="\delta" />」，一致连续是「一个{" "}
        <TeX math="\delta" /> 走遍全场」。要把「各有各的」升级成「统一的」，
        靠的一定是闭区间的紧致性。反证法开路：假设做不到，那就有一列越来越近却始终分得开的点对。
      </p>
    ),
    skeleton: (
      <>
        <p>
          <b>(a)</b> ① 写出一致连续的<b>否定</b>：存在 <TeX math="\varepsilon_0>0" />，
          对一切 <TeX math="\delta>0" /> 都有反例点对。② 取 <TeX math="\delta=1/n" />，
          得到两列 <TeX math="x_n,y_n\in[a,b]" />，<TeX math="|x_n-y_n|<1/n" /> 但{" "}
          <TeX math="|f(x_n)-f(y_n)|\ge\varepsilon_0" />。③ 用 Bolzano–Weierstrass
          从 <TeX math="\{x_n\}" /> 抽出收敛子列，注意 <TeX math="\{y_n\}" /> 的<b>同一</b>
          子列被夹着跑到同一个极限。④ 连续性让 f 的差趋于 0，与 <TeX math="\ge\varepsilon_0" />{" "}
          矛盾。
        </p>
        <p>
          <b>(b)(c)</b> 反例的套路都一样：造两列点，距离趋于 0 而函数值差不趋于 0。
          <TeX math="1/x" /> 在 0 附近太陡，<TeX math="x^2" /> 在无穷远太陡——
          「陡」在这里是可以量化的。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a)</b> 反证。若 f 在 <TeX math="[a,b]" /> 上不一致连续，则
        </p>
        <TeX block math="\exists\,\varepsilon_0>0,\ \forall\delta>0,\ \exists\,x,y\in[a,b]:\ |x-y|<\delta\ \text{且}\ |f(x)-f(y)|\ge\varepsilon_0." />
        <p>
          对每个 <TeX math="n\in\mathbb{N}" /> 取 <TeX math="\delta=1/n" />，得到{" "}
          <TeX math="x_n,y_n\in[a,b]" /> 满足
        </p>
        <TeX block math="|x_n-y_n|<\frac1n,\qquad |f(x_n)-f(y_n)|\ge\varepsilon_0." />
        <p>
          <TeX math="\{x_n\}\subset[a,b]" /> 有界，由 <b>Bolzano–Weierstrass 定理</b>
          存在子列 <TeX math="x_{n_k}\to c" />；又 <TeX math="[a,b]" /> 闭，故{" "}
          <TeX math="c\in[a,b]" />。由
        </p>
        <TeX block math="|y_{n_k}-c|\le|y_{n_k}-x_{n_k}|+|x_{n_k}-c|<\frac{1}{n_k}+|x_{n_k}-c|\longrightarrow 0" />
        <p>
          知 <TeX math="y_{n_k}\to c" /> 也成立（<b>关键：用的是同一个子列</b>）。
          f 在 c 处连续，于是
        </p>
        <TeX block math="|f(x_{n_k})-f(y_{n_k})|\le|f(x_{n_k})-f(c)|+|f(c)-f(y_{n_k})|\longrightarrow 0," />
        <p>
          这与 <TeX math="|f(x_{n_k})-f(y_{n_k})|\ge\varepsilon_0>0" /> 矛盾。故 f
          一致连续。<TeX math="\blacksquare" />
        </p>

        <p className="mt-5">
          <b>(b)</b> 取 <TeX math="f(x)=1/x" /> 在 <TeX math="(0,1)" /> 上，它连续。
          令 <TeX math="x_n=\frac1n,\ y_n=\frac1{n+1}" />，则{" "}
          <TeX math="|x_n-y_n|=\frac{1}{n(n+1)}\to0" />，而
        </p>
        <TeX block math="|f(x_n)-f(y_n)|=|n-(n+1)|=1\not\to 0." />
        <p>
          所以 <TeX math="1/x" /> 在 <TeX math="(0,1)" /> 上不一致连续。
          反证法证明里唯一用到「闭」的地方是 <TeX math="c\in[a,b]" />，这里 c 会跑到区间外的 0 去。
        </p>

        <p className="mt-5">
          <b>(c)</b> <TeX math="x^2" /> 在 <TeX math="\mathbb{R}" /> 上<b>不</b>一致连续：取{" "}
          <TeX math="x_n=n,\ y_n=n+\frac1n" />，则 <TeX math="|x_n-y_n|=\frac1n\to0" />，但
        </p>
        <TeX block math="|y_n^2-x_n^2|=\Big(2n+\frac1n\Big)\cdot\frac1n=2+\frac{1}{n^2}\ge 2." />
        <p>
          <TeX math="\sin x" /> 在 <TeX math="\mathbb{R}" /> 上<b>是</b>一致连续的：由中值定理{" "}
          <TeX math="|\sin x-\sin y|=|\cos\xi||x-y|\le|x-y|" />，取{" "}
          <TeX math="\delta=\varepsilon" /> 即可（它是 Lipschitz 的）。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "正确写出「一致连续」的否定命题（量词顺序不能错：ε₀ 在 δ 之前）" },
      { pts: 2, text: "取 δ = 1/n 构造出两列点 xₙ, yₙ，并写清它们满足的两条性质" },
      { pts: 3, text: "用 Bolzano–Weierstrass 抽子列，并论证 yₙ 的同一子列收敛到同一个 c（这一步最容易漏）" },
      { pts: 2, text: "用 f 在 c 处的连续性导出矛盾，并说明 c ∈ [a,b] 用到了区间的闭性" },
      { pts: 1, text: "(b)(c) 给出正确反例并完成验证" },
    ],
    extensions: [
      {
        kind: "多解",
        title: "换个证法：有限覆盖",
        body: (
          <>
            <p>
              任给 <TeX math="\varepsilon>0" />。对每个 <TeX math="x\in[a,b]" />，由连续性取{" "}
              <TeX math="\delta_x>0" /> 使 <TeX math="|t-x|<\delta_x\Rightarrow|f(t)-f(x)|<\varepsilon/2" />。
              开区间族 <TeX math="\{(x-\tfrac{\delta_x}{2},\,x+\tfrac{\delta_x}{2})\}_{x\in[a,b]}" /> 覆盖{" "}
              <TeX math="[a,b]" />，由 <b>Heine–Borel</b> 取有限子覆盖，对应{" "}
              <TeX math="\delta_{x_1},\dots,\delta_{x_m}" />，令{" "}
              <TeX math="\delta=\tfrac12\min_i\delta_{x_i}" />。
            </p>
            <p>
              任取 <TeX math="|u-v|<\delta" />：u 落在某个 <TeX math="(x_i-\tfrac{\delta_{x_i}}2,x_i+\tfrac{\delta_{x_i}}2)" /> 里，
              则 <TeX math="|v-x_i|\le|v-u|+|u-x_i|<\delta+\tfrac{\delta_{x_i}}2\le\delta_{x_i}" />，
              于是 u、v 都在 <TeX math="x_i" /> 的 <TeX math="\delta_{x_i}" /> 邻域内，
              <TeX math="|f(u)-f(v)|<\varepsilon" />。
            </p>
            <p>
              两个证法的分工值得记住：<b>子列法</b>顺手（B-W 几乎是条件反射），
              <b>覆盖法</b>能原样搬到一般拓扑空间——「紧致空间上的连续映射一致连续」用的就是它。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "三个强度依次减弱的条件",
        body: (
          <p>
            Lipschitz <TeX math="\Rightarrow" /> 一致连续 <TeX math="\Rightarrow" /> 连续，
            两个箭头都不可逆。<TeX math="\sqrt{x}" /> 在 <TeX math="[0,1]" /> 上一致连续
            （闭区间上连续）但<b>不</b> Lipschitz（在 0 附近斜率无界）；
            <TeX math="1/x" /> 在 <TeX math="(0,1)" /> 上连续但不一致连续。
            把这三个反例记牢，考试里问「举例说明」直接就能写。
          </p>
        ),
      },
      {
        kind: "反问",
        title: "无界区间上，什么条件能救回一致连续",
        body: (
          <p>
            若 f 在 <TeX math="[a,+\infty)" /> 上连续且 <TeX math="\lim_{x\to+\infty}f(x)" />{" "}
            存在（有限），则 f 在 <TeX math="[a,+\infty)" /> 上一致连续。
            证法：把无穷远那一段用极限的定义压住（那里函数几乎是常数），
            剩下的有限段用 Cantor 定理，两个 <TeX math="\delta" /> 取小的。
            这一下就解释清楚了 <TeX math="\sin x" />（有界振荡，Lipschitz）和{" "}
            <TeX math="x^2" />（斜率跑到无穷）为什么命运不同。
          </p>
        ),
      },
      {
        kind: "推广",
        title: "「紧致 ⟹ 一致」是一个反复出现的模式",
        body: (
          <p>
            紧致度量空间上的连续映射一致连续；<b>Dini 定理</b>：紧集上单调的连续函数列若逐点收敛到连续函数，
            则自动一致收敛；紧集上的连续函数必有界、必取到最值。
            这些定理长得不一样，内核是同一句话：<b>紧致性把「逐点的」升级成「整体的」</b>。
            以后再遇到「逐点性质想升级成一致性质」的题，第一反应就该是去找紧性。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "ana-uniform-convergence": {
    statement: (
      <>
        <p>
          设 <TeX math="f_n(x)=n\,x\,(1-x)^n" />，<TeX math="x\in[0,1]" />，
          <TeX math="n=1,2,\dots" />
        </p>
        <p>
          <b>(a)</b> 求 <TeX math="\{f_n\}" /> 在 <TeX math="[0,1]" /> 上的逐点极限 f。
        </p>
        <p>
          <b>(b)</b> 求 <TeX math="\sup_{x\in[0,1]}|f_n(x)-f(x)|" />，判断{" "}
          <TeX math="f_n" /> 是否一致收敛于 f。
        </p>
        <p>
          <b>(c)</b> 计算 <TeX math="\lim_{n\to\infty}\int_0^1 f_n" /> 与{" "}
          <TeX math="\int_0^1 f" />。它们相等吗？这与 (b) 的结论矛盾吗？
        </p>
      </>
    ),
    hint: (
      <p>
        (a) 固定 x，比一比 n 和 <TeX math="(1-x)^n" /> 谁跑得快。
        (b) 别只盯着「每个 x 上都趋于 0」——一致收敛管的是<b>最坏的那个 x</b>，
        而这个最坏点是会跑的。求个导，看它跑到哪儿去了。
      </p>
    ),
    skeleton: (
      <>
        <p>
          <b>(a)</b> <TeX math="x=0" /> 时恒为 0；<TeX math="x\in(0,1]" /> 时{" "}
          <TeX math="0<1-x<1" />，几何衰减压倒线性增长，故 <TeX math="f\equiv0" />。
        </p>
        <p>
          <b>(b)</b> 求 <TeX math="f_n'" /> 定驻点，会发现最大值点是{" "}
          <TeX math="x_n=\frac{1}{n+1}" />（<b>随 n 移动</b>——这正是一致收敛失败的机理）。
          代回去算出峰高，它趋于 <TeX math="1/e" /> 而不是 0。
        </p>
        <p>
          <b>(c)</b> 换元 <TeX math="u=1-x" /> 直接积出来。你会发现积分照样趋于 0——
          于是「非一致收敛」和「极限能进积分号」同时成立。想清楚这为什么不矛盾。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a) 逐点极限。</b><TeX math="f_n(0)=0" /> 对一切 n。对固定的{" "}
          <TeX math="x\in(0,1]" />，记 <TeX math="q=1-x\in[0,1)" />，则{" "}
          <TeX math="f_n(x)=x\cdot n q^{n}" />。由 <TeX math="0\le q<1" /> 知{" "}
          <TeX math="nq^n\to0" />（例如比值 <TeX math="\frac{(n+1)q^{n+1}}{nq^{n}}\to q<1" />）。
          故
        </p>
        <TeX block math="f(x)=\lim_{n\to\infty}f_n(x)=0\qquad(\forall x\in[0,1])." />

        <p className="mt-5">
          <b>(b) 上确界。</b>在 <TeX math="(0,1)" /> 上求导：
        </p>
        <TeX block math="f_n'(x)=n\big[(1-x)^n-nx(1-x)^{n-1}\big]=n(1-x)^{n-1}\big[(1-x)-nx\big]." />
        <p>
          令 <TeX math="(1-x)-nx=0" /> 得唯一驻点 <TeX math="x_n=\dfrac{1}{n+1}" />，
          且 <TeX math="f_n'>0" /> 在其左、<TeX math="f_n'<0" /> 在其右，故为最大值点。代入：
        </p>
        <TeX block math="\sup_{[0,1]}|f_n-f|=f_n\!\Big(\frac{1}{n+1}\Big)=n\cdot\frac{1}{n+1}\cdot\Big(1-\frac{1}{n+1}\Big)^{\!n}=\Big(\frac{n}{n+1}\Big)^{\!n+1}=\Big(1+\frac1n\Big)^{-(n+1)}." />
        <p>
          于是 <TeX math="\sup_{[0,1]}|f_n-f|\to e^{-1}\approx0.368\neq0" />，
          所以 <TeX math="f_n" /> 在 <TeX math="[0,1]" /> 上<b>不一致收敛</b>于 f。
        </p>
        <p>
          几何图像：<TeX math="f_n" /> 是一座高约 <TeX math="1/e" /> 的尖峰，
          峰顶位置 <TeX math="x_n=1/(n+1)" /> 一路向左滑向 0。
          对每个<b>固定</b>的 x，峰迟早滑过去、留下 0；但峰本身从没矮下来。
        </p>

        <p className="mt-5">
          <b>(c) 积分。</b>换元 <TeX math="u=1-x" />：
        </p>
        <TeX block math="\int_0^1 n\,x(1-x)^n\,\mathrm{d}x=\int_0^1 n(1-u)u^n\,\mathrm{d}u=n\Big(\frac{1}{n+1}-\frac{1}{n+2}\Big)=\frac{n}{(n+1)(n+2)}." />
        <p>
          故 <TeX math="\displaystyle\lim_{n\to\infty}\int_0^1 f_n=0=\int_0^1 f" />：
          <b>两者相等</b>。
        </p>
        <p>
          这与 (b) <b>不矛盾</b>。一致收敛只是「极限与积分可交换」的<b>充分</b>条件，不是必要条件。
          本题正是一个「不一致收敛但交换仍成立」的实例：尖峰虽然没矮下去，但它越来越<b>窄</b>，
          峰下面积 <TeX math="\sim\frac{1}{e}\cdot\frac{1}{n}\to0" />，
          搬不动积分值。<TeX math="\blacksquare" />
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "(a) 得出 f ≡ 0，并给出 n(1−x)ⁿ → 0 的理由（不能只说「显然」）" },
      { pts: 3, text: "(b) 求导定出最大值点 xₙ = 1/(n+1)，并说明它确实是最大值点" },
      { pts: 2, text: "(b) 算出峰高 (1+1/n)^{−(n+1)} → 1/e，据此判定非一致收敛" },
      { pts: 2, text: "(c) 正确算出 ∫₀¹fₙ = n/((n+1)(n+2)) → 0" },
      { pts: 1, text: "(c) 明确指出一致收敛只是充分条件，本题是「不一致但可交换」的例子" },
    ],
    extensions: [
      {
        kind: "多解",
        title: "判非一致收敛，其实不用求 sup",
        body: (
          <>
            <p>
              只要<b>找到一列</b> <TeX math="x_n" /> 使 <TeX math="f_n(x_n)\not\to0" /> 即可。
              取 <TeX math="x_n=\frac1n" />：
            </p>
            <TeX block math="f_n\Big(\frac1n\Big)=n\cdot\frac1n\cdot\Big(1-\frac1n\Big)^{\!n}=\Big(1-\frac1n\Big)^{\!n}\longrightarrow e^{-1}\neq0." />
            <p>
              一行完事，连求导都省了。考场上先试这一招，试不出来再老老实实求 sup。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "指数改成 n²，就翻车了",
        body: (
          <>
            <p>
              令 <TeX math="g_n(x)=n^2x(1-x)^n" />。逐点极限仍是 0（<TeX math="n^2q^n\to0" />），
              但
            </p>
            <TeX block math="\int_0^1 g_n=\frac{n^2}{(n+1)(n+2)}\longrightarrow 1\neq 0=\int_0^1\lim g_n." />
            <p>
              同一族函数，只把系数从 n 换成 <TeX math="n^2" />，「极限进积分号」就彻底失效。
              区别在哪？<TeX math="g_n" /> 的峰高约 <TeX math="n/e\to\infty" />，
              宽约 <TeX math="1/n" />，峰下面积不再消失——这就是 Lebesgue 说的
              「质量跑掉了」（mass escaping）。<b>你能构造出峰下面积趋于 <TeX math="+\infty" /> 的版本吗？</b>
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "更宽的充分条件：控制收敛定理",
        body: (
          <p>
            本题里 <TeX math="0\le f_n(x)\le e^{-1}<1" /> 对一切 n 和 x 成立，
            而常数 1 在 <TeX math="[0,1]" /> 上可积。于是<b>控制收敛定理（DCT）</b>直接给出
            交换的合法性，根本不需要一致收敛。
            对比变式里的 <TeX math="g_n" />：峰高 <TeX math="\to\infty" />，
            找不到可积控制函数，DCT 用不了，交换也确实失败。
            一致收敛在 Riemann 框架里是主力，到了 Lebesgue 框架里就该换成 DCT 和 Fatou 了。
          </p>
        ),
      },
      {
        kind: "反问",
        title: "反过来问：什么时候「不一致」一定会翻车",
        body: (
          <p>
            既然本题不一致却没事，那有没有一个判据能<b>肯定</b>会出事？
            有一个干净的正向结论（Dini）：若 <TeX math="f_n" /> 在紧集上连续、
            <b>单调</b>地逐点收敛到<b>连续</b>的 f，则收敛自动是一致的。
            本题的 <TeX math="f_n" /> 极限 <TeX math="f\equiv0" /> 连续，
            所以失败的只可能是单调性——确实，对固定的 x，<TeX math="f_n(x)" />{" "}
            是先升后降的。Dini 定理的三个前提（紧、单调、极限连续）缺一不可，
            本题恰好是「只缺单调」的标准反例。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "ana-cauchy-condensation": {
    statement: (
      <>
        <p>
          讨论级数
        </p>
        <TeX block math="\sum_{n=2}^{\infty}\frac{1}{n\,(\ln n)^{p}}\qquad(p\in\mathbb{R})" />
        <p>
          的敛散性。要求用 <b>Cauchy 凝聚判别法</b>完成，不得直接引用积分判别法。
        </p>
        <p className="text-zinc-500 text-sm">
          （凝聚判别法：若 <TeX math="a_n\ge0" /> 且单调递减，则{" "}
          <TeX math="\sum a_n" /> 与 <TeX math="\sum_{k}2^{k}a_{2^{k}}" /> 同敛散。）
        </p>
      </>
    ),
    hint: (
      <p>
        凝聚判别法的威力在于：<TeX math="a_{2^k}" /> 里的 <TeX math="\ln 2^k=k\ln2" />{" "}
        会把对数变成 k 的一次方，而外面乘的 <TeX math="2^k" /> 又正好和分母的{" "}
        <TeX math="2^k" /> 抵消。抵消之后你会认出一个老朋友。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① <b>先分类。</b><TeX math="p\le0" /> 时 <TeX math="(\ln n)^{p}\le1" />（<TeX math="n\ge3" />），
          故 <TeX math="a_n\ge\frac1n" />，与调和级数比较即得发散——这一段用不着凝聚。
        </p>
        <p>
          ② <TeX math="p>0" /> 时验证前提：<TeX math="a_n>0" /> 且单调递减（n 与{" "}
          <TeX math="\ln n" /> 都递增）。
        </p>
        <p>
          ③ 算 <TeX math="2^ka_{2^k}" />，把 <TeX math="\ln 2^k" /> 拆开。
        </p>
        <p>
          ④ 认出 p-级数，套结论，最后把三种情形 <TeX math="p>1" />、<TeX math="p=1" />、
          <TeX math="0<p\le1" />（再并上 <TeX math="p\le0" />）写成一句话。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>情形一：<TeX math="p\le0" />。</b>此时 <TeX math="-p\ge0" />，对 <TeX math="n\ge3" />{" "}
          有 <TeX math="\ln n>1" />，故
        </p>
        <TeX block math="a_n=\frac{(\ln n)^{-p}}{n}\ \ge\ \frac1n." />
        <p>
          调和级数发散，由比较判别法 <TeX math="\sum a_n" /> 发散。
        </p>

        <p className="mt-5">
          <b>情形二：<TeX math="p>0" />。</b>记 <TeX math="a_n=\dfrac{1}{n(\ln n)^p}" />
          （<TeX math="n\ge2" />）。显然 <TeX math="a_n>0" />；又 n 与 <TeX math="\ln n" />{" "}
          均随 n 递增且 <TeX math="p>0" />，故分母 <TeX math="n(\ln n)^p" /> 递增，
          <TeX math="\{a_n\}" /> 单调递减。凝聚判别法的前提齐备。
        </p>
        <p>计算凝聚级数的通项：</p>
        <TeX block math="2^{k}a_{2^{k}}=2^{k}\cdot\frac{1}{2^{k}\big(\ln 2^{k}\big)^{p}}=\frac{1}{(k\ln 2)^{p}}=\frac{1}{(\ln 2)^{p}}\cdot\frac{1}{k^{p}}." />
        <p>
          常数 <TeX math="(\ln2)^{-p}" /> 与 k 无关，不影响敛散。于是
        </p>
        <TeX block math="\sum_{k\ge1}2^{k}a_{2^{k}}=\frac{1}{(\ln2)^{p}}\sum_{k\ge1}\frac{1}{k^{p}}" />
        <p>
          是一个 <b>p-级数</b>：<TeX math="p>1" /> 时收敛，<TeX math="0<p\le1" /> 时发散。
          由凝聚判别法，原级数与之同敛散。
        </p>

        <p className="mt-5">
          <b>结论。</b>
        </p>
        <TeX block math="\sum_{n=2}^{\infty}\frac{1}{n(\ln n)^{p}}\ \ \begin{cases}\text{收敛},& p>1,\\[2pt]\text{发散},& p\le 1.\end{cases}" />
        <p>
          特别地 <TeX math="p=1" /> 时 <TeX math="\sum\frac{1}{n\ln n}" /> 发散——
          它比调和级数收敛得「更接近」，但仍然不够。<TeX math="\blacksquare" />
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "陈述凝聚判别法并逐条验证前提：aₙ ≥ 0 且单调递减（不能跳过）" },
      { pts: 1, text: "单独处理 p ≤ 0 的情形（与调和级数比较）" },
      { pts: 3, text: "正确算出 2ᵏa_{2ᵏ} = (ln2)^{−p}·k^{−p}，关键是把 ln 2ᵏ 拆成 k ln 2" },
      { pts: 2, text: "识别为 p-级数并正确引用其敛散性" },
      { pts: 2, text: "结论按 p > 1 与 p ≤ 1 完整叙述，且 p = 1 的边界情形交代清楚" },
    ],
    extensions: [
      {
        kind: "多解",
        title: "积分判别法：换元 u = ln x",
        body: (
          <>
            <p>
              <TeX math="f(x)=\frac{1}{x(\ln x)^p}" /> 在 <TeX math="[2,\infty)" /> 上正、连续、递减，
              令 <TeX math="u=\ln x" />：
            </p>
            <TeX block math="\int_2^{\infty}\frac{\mathrm{d}x}{x(\ln x)^p}=\int_{\ln2}^{\infty}\frac{\mathrm{d}u}{u^{p}}," />
            <p>
              同样在 <TeX math="p=1" /> 处分界。两个判别法给出同一答案不是巧合：
              凝聚判别法本质上就是「用 <TeX math="2^k" /> 做分点的积分判别法」，
              把 <TeX math="\sum" /> 按二进制分段打包，正是 <TeX math="\int" /> 的离散版本。
            </p>
          </>
        ),
      },
      {
        kind: "陷阱",
        title: "单调性不能省，这是个真反例",
        body: (
          <>
            <p>定义</p>
            <TeX block math="a_n=\begin{cases}0,& n=2^k\ (k\in\mathbb{N}),\\[2pt]\dfrac1n,&\text{否则}.\end{cases}" />
            <p>
              <TeX math="\sum a_n" /> 是调和级数去掉 <TeX math="\sum_k 2^{-k}=1" />，仍然<b>发散</b>；
              可是凝聚级数 <TeX math="\sum 2^k a_{2^k}=\sum 2^k\cdot 0=0" /> <b>收敛</b>。
              两者不同敛散——因为 <TeX math="\{a_n\}" /> 不单调。
            </p>
            <p>
              凝聚判别法的证明里，「用 <TeX math="a_{2^k}" /> 代表一整段 <TeX math="2^k" /> 项」
              全靠单调性撑着。前提不是装饰。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "一层套一层：Abel–Dini 阶梯",
        body: (
          <>
            <p>同样的手法可以再套一层、两层、任意层：</p>
            <TeX block math="\sum\frac{1}{n\ln n(\ln\ln n)^p},\qquad \sum\frac{1}{n\ln n\ln\ln n(\ln\ln\ln n)^{p}},\ \dots" />
            <p>
              每一个都在 <TeX math="p=1" /> 处分界。于是得到一列发散级数，
              后一个比前一个发散得<b>更慢</b>；同样也有一列收敛级数，后一个收敛得更慢。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "存在「最慢的收敛级数」吗",
        body: (
          <p>
            不存在。<b>Abel–Dini 定理</b>：对任意发散的正项级数 <TeX math="\sum a_n" />，
            记部分和 <TeX math="S_n" />，则 <TeX math="\sum \frac{a_n}{S_n}" /> 仍发散
            （发散得更慢）；对任意收敛的正项级数，记余项 <TeX math="r_n" />，
            则 <TeX math="\sum\frac{a_n}{\sqrt{r_{n-1}}}" /> 仍收敛（收敛得更慢）。
            推论很硬：<b>不存在能判定一切正项级数的万能判别法</b>——
            任何以「和某个固定级数比较」为原理的判别法，都必然漏掉一批级数。
            这也是为什么教材里判别法一个接一个，而不是只有一个。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "ana-second-derivative-bound": {
    statement: (
      <>
        <p>
          设 f 在 <TeX math="[0,1]" /> 上二阶可导，<TeX math="f(0)=f(1)=0" />，且{" "}
          <TeX math="|f''(x)|\le M" /> 对一切 <TeX math="x\in[0,1]" /> 成立。
        </p>
        <p>
          <b>(a)</b> 证明 <TeX math="|f'(x)|\le\dfrac{M}{2}" /> 对一切{" "}
          <TeX math="x\in[0,1]" /> 成立。
        </p>
        <p>
          <b>(b)</b> 说明常数 <TeX math="\dfrac M2" /> 不能再改小。
        </p>
      </>
    ),
    hint: (
      <p>
        你手上有两个已知点 <TeX math="f(0)=0" /> 和 <TeX math="f(1)=0" />，
        要估计的却是中间某个 x 处的<b>导数</b>。把 <TeX math="f(0)" /> 和{" "}
        <TeX math="f(1)" /> 都在 x 处展开，<TeX math="f'(x)" /> 会同时出现在两个式子里——
        然后想办法让 <TeX math="f(x)" /> 消失。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 在点 x 处对 <TeX math="f(0)" /> 与 <TeX math="f(1)" /> 分别做带 Lagrange
          余项的一阶 Taylor 展开，得到两个含 <TeX math="f(x),f'(x),f''(\xi_i)" /> 的等式。
        </p>
        <p>
          ② 两式<b>相减</b>：<TeX math="f(x)" /> 消掉，
          <TeX math="f'(x)" /> 的系数恰好是 <TeX math="(1-x)-(0-x)=1" />。
        </p>
        <p>
          ③ 解出 <TeX math="f'(x)" />，取绝对值，用 <TeX math="|f''|\le M" /> 放缩。
        </p>
        <p>
          ④ 最后只剩一个一元函数的最值：<TeX math="x^2+(1-x)^2" /> 在{" "}
          <TeX math="[0,1]" /> 上有多大？
        </p>
        <p>
          ⑤ (b) 反过来构造一个处处取等的 f——上面的放缩在哪一步不等，就在哪里做文章。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a)</b> 固定 <TeX math="x\in[0,1]" />。由带 Lagrange 余项的 Taylor 公式，
          存在 <TeX math="\xi_1" /> 介于 0 与 x 之间、<TeX math="\xi_2" /> 介于 x 与 1 之间，使
        </p>
        <TeX block math="f(0)=f(x)+f'(x)(0-x)+\tfrac12 f''(\xi_1)(0-x)^2=f(x)-xf'(x)+\tfrac12 f''(\xi_1)x^2," />
        <TeX block math="f(1)=f(x)+f'(x)(1-x)+\tfrac12 f''(\xi_2)(1-x)^2." />
        <p>
          由 <TeX math="f(0)=f(1)=0" />，两式相减（第二式减第一式）得
        </p>
        <TeX block math="0=f'(x)\big[(1-x)-(-x)\big]+\tfrac12 f''(\xi_2)(1-x)^2-\tfrac12 f''(\xi_1)x^2=f'(x)+\tfrac12 f''(\xi_2)(1-x)^2-\tfrac12 f''(\xi_1)x^2." />
        <p>于是</p>
        <TeX block math="f'(x)=\tfrac12\Big[f''(\xi_1)\,x^{2}-f''(\xi_2)\,(1-x)^{2}\Big]." />
        <p>取绝对值并用 <TeX math="|f''|\le M" />：</p>
        <TeX block math="|f'(x)|\le\frac{M}{2}\Big[x^{2}+(1-x)^{2}\Big]." />
        <p>
          最后，令 <TeX math="\varphi(x)=x^2+(1-x)^2=2x^2-2x+1" />。它在{" "}
          <TeX math="x=\frac12" /> 取最小值 <TeX math="\frac12" />，在端点取最大值{" "}
          <TeX math="\varphi(0)=\varphi(1)=1" />。故 <TeX math="\varphi(x)\le1" /> 于{" "}
          <TeX math="[0,1]" />，从而
        </p>
        <TeX block math="|f'(x)|\le\frac{M}{2}\qquad(\forall x\in[0,1]).\qquad\blacksquare" />

        <p className="mt-5">
          <b>(b) 常数最优。</b>取
        </p>
        <TeX block math="f(x)=\frac{M}{2}\,x(1-x)." />
        <p>
          则 <TeX math="f(0)=f(1)=0" />，<TeX math="f''(x)\equiv-M" />，
          满足 <TeX math="|f''|\le M" />；而
        </p>
        <TeX block math="f'(x)=\frac{M}{2}(1-2x),\qquad f'(0)=\frac M2,\quad f'(1)=-\frac M2." />
        <p>
          上界 <TeX math="M/2" /> 被取到，所以不能换成任何更小的常数。
        </p>
        <p className="text-zinc-500">
          顺带看清了 (a) 里放缩为什么恰好紧：<TeX math="\varphi(x)\le1" /> 的等号在端点取到，
          而这个 f 的最大导数也正好在端点。
        </p>
      </>
    ),
    rubric: [
      { pts: 3, text: "在一般点 x 处，对 f(0) 与 f(1) 各做一次带 Lagrange 余项的一阶 Taylor 展开（余项写对）" },
      { pts: 2, text: "两式相减消去 f(x)，并注意到 f′(x) 的系数正好是 1" },
      { pts: 2, text: "取绝对值、用 |f″| ≤ M 放缩，得到 |f′(x)| ≤ M[x²+(1−x)²]/2" },
      { pts: 2, text: "求出 x²+(1−x)² 在 [0,1] 上的最大值为 1（说明在端点取到）" },
      { pts: 1, text: "(b) 给出取等的例子并验证它满足全部条件" },
    ],
    extensions: [
      {
        kind: "陷阱",
        title: "「用 Rolle 更简单」——其实会更弱",
        body: (
          <>
            <p>
              很多人会这样想：由 <TeX math="f(0)=f(1)" /> 和 Rolle 定理，存在{" "}
              <TeX math="c\in(0,1)" /> 使 <TeX math="f'(c)=0" />；再对 <TeX math="f'" />{" "}
              用中值定理：
            </p>
            <TeX block math="|f'(x)|=|f'(x)-f'(c)|=|f''(\eta)||x-c|\le M|x-c|." />
            <p>
              看起来干净，但 <TeX math="|x-c|" /> 最坏可以逼近 1（c 靠近某一端、x 在另一端），
              只能得到 <TeX math="|f'(x)|\le M" />——<b>差了整整一倍</b>。
            </p>
            <p>
              症结在于：Rolle 只给你<b>一个</b>零点，而且位置不受控。
              双向 Taylor 之所以强，是因为它<b>同时</b>用上了两个端点条件，
              把误差摊成 <TeX math="x^2" /> 和 <TeX math="(1-x)^2" /> 两块——
              一块大的时候另一块必然小。凡是「两端有条件、要估中间」的题，都先想这一招。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "同样的条件能推出 |f(x)| ≤ M/8",
        body: (
          <>
            <p>
              对 <TeX math="g(t)=f(t)" /> 用两点间的 Taylor 估计（或直接考虑{" "}
              <TeX math="h(t)=f(t)\mp\frac M2 t(1-t)" /> 的凹凸性）可得
            </p>
            <TeX block math="|f(x)|\le\frac M2\,x(1-x)\le\frac M8," />
            <p>
              等号仍在 <TeX math="f(x)=\pm\frac M2x(1-x)" />、<TeX math="x=\frac12" /> 处取到。
              这一条是插值误差估计的原型：用直线插值一个二阶导有界的函数，
              误差不超过 <TeX math="\frac{M h^2}{8}" />（h 是步长）——数值分析里天天用。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "去掉一个端点条件会怎样",
        body: (
          <>
            <p>
              只保留 <TeX math="f(0)=0" />，取 <TeX math="f(x)=\frac M2x^2" />：
              <TeX math="|f''|=M" /> 合法，但 <TeX math="f'(1)=M>\frac M2" />。
              所以结论垮掉，两个端点条件<b>都</b>是必需的。
            </p>
            <p>
              再问一层：如果把区间 <TeX math="[0,1]" /> 换成 <TeX math="[0,L]" />，
              界会变成什么？（提示：做伸缩换元 <TeX math="x=Lt" />，看 <TeX math="f''" />{" "}
              和 <TeX math="f'" /> 各自被放大了几次。答案是 <TeX math="ML/2" />。）
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "Landau–Kolmogorov 不等式",
        body: (
          <p>
            把「两端为零」换成「函数本身有界」，就得到导数被<b>函数值</b>和
            <b>二阶导</b>共同控制的一族不等式：在半直线上{" "}
            <TeX math="\|f'\|_\infty^2\le 4\|f\|_\infty\|f''\|_\infty" />，
            在整条直线上常数可以改进到 2。
            一般形式（Kolmogorov）对任意阶导数 <TeX math="\|f^{(k)}\|" /> 都成立，
            是插值理论与逼近论的基石之一。本题可以看成它在「带边界条件的有限区间」上的
            最简特例。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "ana-dirichlet-integral": {
    statement: (
      <>
        <p>
          令 <TeX math="\displaystyle F(t)=\int_0^{+\infty}e^{-tx}\,\frac{\sin x}{x}\,\mathrm{d}x" />，
          <TeX math="t\ge0" />。
        </p>
        <p>
          <b>(a)</b> 证明该反常积分对每个 <TeX math="t\ge0" /> 都收敛，且 F 在{" "}
          <TeX math="[0,+\infty)" /> 上连续。
        </p>
        <p>
          <b>(b)</b> 对 <TeX math="t>0" /> 求 <TeX math="F'(t)" />（须论证求导与积分可交换），
          并解出 <TeX math="F(t)" />。
        </p>
        <p>
          <b>(c)</b> 由此证明 <TeX math="\displaystyle\int_0^{+\infty}\frac{\sin x}{x}\,\mathrm{d}x=\frac{\pi}{2}" />。
        </p>
      </>
    ),
    hint: (
      <p>
        直接算 <TeX math="\int_0^\infty\frac{\sin x}{x}" /> 无从下手，
        于是塞进一个「衰减因子」<TeX math="e^{-tx}" />——它让积分绝对收敛，好算得多；
        算完再让 <TeX math="t\to0^+" /> 把因子撤掉。
        全部难点集中在最后这一步<b>凭什么能撤</b>：那需要含参量积分在 <TeX math="t=0" />{" "}
        处的连续性，而这正是这道题真正考的东西。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① <b>收敛性。</b><TeX math="t>0" /> 时 <TeX math="\left|e^{-tx}\frac{\sin x}{x}\right|\le e^{-tx}" />，
          绝对收敛；<TeX math="t=0" /> 时用 <b>Dirichlet 判别法</b>（<TeX math="\int_0^A\sin x\,\mathrm dx" />{" "}
          一致有界，<TeX math="1/x" /> 单调趋 0）得条件收敛。
        </p>
        <p>
          ② <b>求导换序。</b>在 <TeX math="[t_0,+\infty)" />（<TeX math="t_0>0" />）上，
          <TeX math="\left|\partial_t\big(e^{-tx}\tfrac{\sin x}{x}\big)\right|=|e^{-tx}\sin x|\le e^{-t_0x}" />，
          由 Weierstrass 判别法一致收敛，故可在积分号下求导。
        </p>
        <p>
          ③ 算 <TeX math="\int_0^\infty e^{-tx}\sin x\,\mathrm dx" />（两次分部或用{" "}
          <TeX math="\operatorname{Im}\int e^{(i-t)x}" />），得 <TeX math="F'(t)=-\frac{1}{1+t^2}" />。
        </p>
        <p>
          ④ 积分得 <TeX math="F(t)=C-\arctan t" />；再用 <TeX math="t\to+\infty" /> 时{" "}
          <TeX math="|F(t)|\le 1/t\to0" /> 定出 <TeX math="C=\frac\pi2" />。
        </p>
        <p>
          ⑤ <b>最关键的一步：</b>证 F 在 <TeX math="t=0" /> 右连续（含参量积分在{" "}
          <TeX math="[0,+\infty)" /> 上一致收敛，用带参数的 Dirichlet 判别法），
          才能令 <TeX math="t\to0^+" />。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a) 收敛性与连续性。</b>
        </p>
        <p>
          <TeX math="t>0" />：<TeX math="\left|e^{-tx}\frac{\sin x}{x}\right|\le e^{-tx}" />
          （用了 <TeX math="|\sin x|\le x" />，<TeX math="x>0" />），而{" "}
          <TeX math="\int_0^\infty e^{-tx}\mathrm dx=1/t<\infty" />，故绝对收敛。
        </p>
        <p>
          <TeX math="t=0" />：被积函数 <TeX math="\frac{\sin x}{x}" /> 在 <TeX math="x\to0^+" />{" "}
          时补充定义为 1 后连续，无奇性；在无穷远处，由于{" "}
          <TeX math="\left|\int_0^A\sin x\,\mathrm dx\right|=|1-\cos A|\le2" /> 一致有界，
          且 <TeX math="1/x" /> 单调趋于 0，由 <b>Dirichlet 判别法</b>积分收敛（条件收敛）。
        </p>
        <p>
          <b>一致收敛。</b>更进一步：对 <TeX math="t\in[0,+\infty)" />，函数{" "}
          <TeX math="g(x,t)=\frac{e^{-tx}}{x}" /> 关于 x 单调递减且{" "}
          <TeX math="g(x,t)\le\frac1x\to0" />（关于 t <b>一致</b>地趋于 0），
          配合 <TeX math="\int_0^A\sin x\,\mathrm dx" /> 一致有界，
          由含参量形式的 Dirichlet 判别法，积分在 <TeX math="[0,+\infty)" /> 上
          <b>一致收敛</b>。一致收敛 + 被积函数连续 <TeX math="\Rightarrow" /> F 在{" "}
          <TeX math="[0,+\infty)" /> 上连续。
        </p>

        <p className="mt-5">
          <b>(b) 求导。</b>固定 <TeX math="t_0>0" />，在 <TeX math="t\in[t_0,+\infty)" /> 上
        </p>
        <TeX block math="\left|\frac{\partial}{\partial t}\Big(e^{-tx}\frac{\sin x}{x}\Big)\right|=\big|-e^{-tx}\sin x\big|\le e^{-t_0x},\qquad \int_0^\infty e^{-t_0x}\mathrm dx<\infty," />
        <p>
          由 <b>Weierstrass 判别法</b>，求导后的积分在 <TeX math="[t_0,+\infty)" /> 上一致收敛，
          故可在积分号下求导：
        </p>
        <TeX block math="F'(t)=-\int_0^{\infty}e^{-tx}\sin x\,\mathrm{d}x." />
        <p>由</p>
        <TeX block math="\int_0^{\infty}e^{-tx}\sin x\,\mathrm{d}x=\operatorname{Im}\int_0^\infty e^{-(t-i)x}\mathrm dx=\operatorname{Im}\frac{1}{t-i}=\operatorname{Im}\frac{t+i}{t^2+1}=\frac{1}{1+t^{2}}," />
        <p>得</p>
        <TeX block math="F'(t)=-\frac{1}{1+t^{2}}\quad\Longrightarrow\quad F(t)=C-\arctan t\qquad(t>0)." />
        <p>
          定常数：由 <TeX math="|F(t)|\le\int_0^\infty e^{-tx}\mathrm dx=\frac1t\to0" />{" "}
          （<TeX math="t\to+\infty" />），而 <TeX math="\arctan t\to\frac\pi2" />，故{" "}
          <TeX math="C-\frac\pi2=0" />，即
        </p>
        <TeX block math="F(t)=\frac{\pi}{2}-\arctan t\qquad(t>0)." />

        <p className="mt-5">
          <b>(c) 撤掉衰减因子。</b>由 (a)，F 在 <TeX math="t=0" /> 处<b>右连续</b>，因此
        </p>
        <TeX block math="\int_0^{\infty}\frac{\sin x}{x}\,\mathrm{d}x=F(0)=\lim_{t\to0^+}F(t)=\lim_{t\to0^+}\Big(\frac\pi2-\arctan t\Big)=\frac{\pi}{2}.\qquad\blacksquare" />
        <p className="text-zinc-500">
          注意逻辑顺序：<TeX math="F(t)=\frac\pi2-\arctan t" /> 只在 <TeX math="t>0" />{" "}
          上被证明；把它推到 <TeX math="t=0" /> 靠的<b>不是</b>公式本身，
          而是 (a) 里独立证明的连续性。漏掉这一步的解答是不完整的。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "t > 0 时说明绝对收敛；t = 0 时用 Dirichlet 判别法说明（条件）收敛" },
      { pts: 3, text: "求导换序的合法性：在 t ≥ t₀ > 0 上用 Weierstrass 判别法（不能只说「显然可换」）" },
      { pts: 2, text: "正确算出 ∫₀^∞ e^{−tx} sin x dx = 1/(1+t²)" },
      { pts: 2, text: "由 t → +∞ 时 |F(t)| ≤ 1/t → 0 定出积分常数 C = π/2" },
      { pts: 3, text: "证明含参量积分在 [0,+∞) 上一致收敛，从而 F 在 t = 0 右连续，才允许令 t → 0⁺（本题真正的分水岭）" },
    ],
    extensions: [
      {
        kind: "陷阱",
        title: "这个积分在 Lebesgue 意义下根本不存在",
        body: (
          <>
            <p>
              <TeX math="\frac{\sin x}{x}" /> 在 <TeX math="(0,\infty)" /> 上<b>不</b>是 Lebesgue 可积的：
              在每个区间 <TeX math="[k\pi,(k+1)\pi]" /> 上 <TeX math="\int|\sin x|\,\mathrm dx=2" />，故
            </p>
            <TeX block math="\int_0^{\infty}\frac{|\sin x|}{x}\,\mathrm dx\ \ge\ \sum_{k\ge1}\frac{2}{(k+1)\pi}=+\infty." />
            <p>
              后果很实在：<b>不能</b>用控制收敛定理，<b>不能</b>随便用 Fubini 交换二重积分次序，
              也<b>不能</b>说「因为 <TeX math="e^{-tx}\frac{\sin x}{x}\to\frac{\sin x}{x}" /> 逐点，
              所以极限进积分号」。<TeX math="\pi/2" /> 这个值只在<b>反常黎曼积分</b>
              （或主值）意义下成立。
            </p>
            <p>
              这正是本题非要绕一大圈证一致收敛的原因——绝对可积这条捷径被堵死了。
            </p>
          </>
        ),
      },
      {
        kind: "多解",
        title: "留数定理：绕过原点的半圆",
        body: (
          <p>
            考虑 <TeX math="\oint\frac{e^{iz}}{z}\mathrm dz" /> 沿上半平面的
            「大半圆 + 实轴 + 原点处小凹口」围道。<TeX math="e^{iz}/z" /> 在围道内解析，
            积分为 0；大半圆上由 <b>Jordan 引理</b>趋于 0；小半圆（顺时针绕过一阶极点）贡献{" "}
            <TeX math="-i\pi" />；实轴上取虚部即得{" "}
            <TeX math="2\int_0^\infty\frac{\sin x}{x}\mathrm dx=\pi" />。
            四行搞定，但代价是要先建立整套复分析——「引入参数再求导」的好处是全程只用实分析。
          </p>
        ),
      },
      {
        kind: "推广",
        title: "同一招还能算一大批积分",
        body: (
          <>
            <p>「引入参数 → 对参数求导 → 解 ODE → 让参数回到目标值」是个通用套路：</p>
            <TeX block math="\int_0^\infty\frac{\sin(ax)}{x}\mathrm dx=\frac\pi2\operatorname{sgn}(a),\qquad\int_0^{\infty}\frac{e^{-ax}-e^{-bx}}{x}\mathrm dx=\ln\frac ba," />
            <TeX block math="\int_0^{1}\frac{x^{b}-x^{a}}{\ln x}\,\mathrm dx=\ln\frac{b+1}{a+1},\qquad \int_0^\infty e^{-x^2}\cos(2ax)\,\mathrm dx=\frac{\sqrt\pi}{2}e^{-a^2}." />
            <p>
              每一个的骨架都一样，换的只是那个 ODE。物理和工程里这招叫「费曼积分技巧」。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "π/2 是从哪冒出来的",
        body: (
          <p>
            <TeX math="\frac{\sin x}{x}" /> 是<b>示性函数的 Fourier 变换</b>：
            <TeX math="\widehat{\mathbf 1}_{[-1,1]}(\xi)=\frac{2\sin\xi}{\xi}" />。
            于是 <TeX math="\int_{-\infty}^{\infty}\frac{\sin x}{x}\mathrm dx=\pi" /> 不过是
            Fourier 反演公式在 <TeX math="\xi=0" /> 处的取值——那个 <TeX math="\pi" />{" "}
            来自反演公式里的归一化常数 <TeX math="\frac{1}{2\pi}" />。
            换个角度：<TeX math="\frac{\sin x}{x}" /> 的部分积分 <TeX math="\int_0^A" />{" "}
            正是方波 Fourier 级数的部分和形状，它冲过头再回落的那点余量，就是<b>Gibbs 现象</b>。
            同一个 <TeX math="\pi/2" />，三张面孔。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "ana-basel-parseval": {
    statement: (
      <>
        <p>
          在 <TeX math="[-\pi,\pi]" /> 上考虑 <TeX math="f(x)=x" />。
        </p>
        <p>
          <b>(a)</b> 求 f 的 Fourier 系数 <TeX math="a_n,b_n" />。
        </p>
        <p>
          <b>(b)</b> 写出 Parseval 等式，并由此证明{" "}
          <TeX math="\displaystyle\sum_{n=1}^{\infty}\frac{1}{n^{2}}=\frac{\pi^{2}}{6}" />。
        </p>
        <p>
          <b>(c)</b> 对 <TeX math="g(x)=x^{2}" /> 重复上述过程，求出{" "}
          <TeX math="\displaystyle\sum_{n=1}^{\infty}\frac{1}{n^{4}}" />。
        </p>
      </>
    ),
    hint: (
      <p>
        Parseval 等式说的是：<b>函数的 <TeX math="L^2" /> 长度平方 = 各个 Fourier
        系数的平方和</b>——就是无穷维的勾股定理。
        左边是一个你会算的积分，右边是一个你想求的级数。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① <TeX math="f(x)=x" /> 是<b>奇函数</b>，所以 <TeX math="a_n\equiv0" />，
          只需算 <TeX math="b_n=\frac1\pi\int_{-\pi}^{\pi}x\sin nx\,\mathrm dx" />（分部积分）。
        </p>
        <p>
          ② Parseval：<TeX math="\frac1\pi\int_{-\pi}^{\pi}f^2=\frac{a_0^2}{2}+\sum_{n\ge1}(a_n^2+b_n^2)" />。
          左边算 <TeX math="\frac1\pi\int_{-\pi}^\pi x^2" />，右边只剩 <TeX math="\sum b_n^2" />。
        </p>
        <p>
          ③ (c) 换成偶函数 <TeX math="x^2" />：<TeX math="b_n\equiv0" />，
          算 <TeX math="a_0" /> 和 <TeX math="a_n" />（分部两次），
          再用 Parseval，注意左边变成 <TeX math="\int x^4" />，
          右边多了 <TeX math="a_0^2/2" /> 这一项，别漏。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a)</b> <TeX math="f(x)=x" /> 在 <TeX math="[-\pi,\pi]" /> 上是奇函数，
          而 <TeX math="\cos nx" /> 是偶函数，故
        </p>
        <TeX block math="a_n=\frac1\pi\int_{-\pi}^{\pi}x\cos nx\,\mathrm dx=0\qquad(n\ge0)." />
        <p>对 <TeX math="b_n" />，利用奇 × 奇 = 偶：</p>
        <TeX block math="b_n=\frac1\pi\int_{-\pi}^{\pi}x\sin nx\,\mathrm dx=\frac2\pi\int_{0}^{\pi}x\sin nx\,\mathrm dx." />
        <p>分部积分：</p>
        <TeX block math="\int_0^\pi x\sin nx\,\mathrm dx=\Big[-\frac{x\cos nx}{n}\Big]_0^\pi+\frac1n\int_0^\pi\cos nx\,\mathrm dx=-\frac{\pi\cos n\pi}{n}+0=\frac{\pi(-1)^{n+1}}{n}." />
        <p>故</p>
        <TeX block math="b_n=\frac{2(-1)^{n+1}}{n}\qquad(n\ge1)." />

        <p className="mt-5">
          <b>(b) Parseval。</b>对 <TeX math="f\in L^2[-\pi,\pi]" />，
        </p>
        <TeX block math="\frac1\pi\int_{-\pi}^{\pi}f(x)^2\,\mathrm dx=\frac{a_0^{2}}{2}+\sum_{n=1}^{\infty}\big(a_n^{2}+b_n^{2}\big)." />
        <p>左边：</p>
        <TeX block math="\frac1\pi\int_{-\pi}^{\pi}x^{2}\,\mathrm dx=\frac1\pi\cdot\frac{2\pi^{3}}{3}=\frac{2\pi^{2}}{3}." />
        <p>右边（<TeX math="a_n=0" />）：</p>
        <TeX block math="\sum_{n=1}^{\infty}b_n^{2}=\sum_{n=1}^{\infty}\frac{4}{n^{2}}." />
        <p>于是 <TeX math="\dfrac{2\pi^2}{3}=4\displaystyle\sum_{n\ge1}\frac{1}{n^2}" />，即</p>
        <TeX block math="\sum_{n=1}^{\infty}\frac{1}{n^{2}}=\frac{\pi^{2}}{6}.\qquad\blacksquare" />

        <p className="mt-5">
          <b>(c)</b> <TeX math="g(x)=x^2" /> 是偶函数，<TeX math="b_n=0" />。
        </p>
        <TeX block math="a_0=\frac1\pi\int_{-\pi}^{\pi}x^{2}\mathrm dx=\frac{2\pi^{2}}{3},\qquad a_n=\frac2\pi\int_0^\pi x^2\cos nx\,\mathrm dx=\frac{4(-1)^{n}}{n^{2}}\ \ (n\ge1)." />
        <p>Parseval 的左边：</p>
        <TeX block math="\frac1\pi\int_{-\pi}^{\pi}x^{4}\mathrm dx=\frac1\pi\cdot\frac{2\pi^{5}}{5}=\frac{2\pi^{4}}{5}." />
        <p>右边：</p>
        <TeX block math="\frac{a_0^2}{2}+\sum_{n\ge1}a_n^2=\frac12\Big(\frac{2\pi^2}{3}\Big)^{2}+\sum_{n\ge1}\frac{16}{n^{4}}=\frac{2\pi^{4}}{9}+16\sum_{n\ge1}\frac{1}{n^{4}}." />
        <p>相等解出：</p>
        <TeX block math="16\sum_{n\ge1}\frac{1}{n^{4}}=\frac{2\pi^{4}}{5}-\frac{2\pi^{4}}{9}=2\pi^4\cdot\frac{4}{45}=\frac{8\pi^{4}}{45}\ \Longrightarrow\ \sum_{n=1}^{\infty}\frac{1}{n^{4}}=\frac{\pi^{4}}{90}." />
      </>
    ),
    rubric: [
      { pts: 3, text: "(a) 由奇偶性说明 aₙ = 0，并用分部积分正确算出 bₙ = 2(−1)^{n+1}/n" },
      { pts: 2, text: "(b) 正确写出 Parseval 等式（a₀ 项的系数约定要与 aₙ 的定义一致）" },
      { pts: 2, text: "(b) 算出左边 (1/π)∫x² dx = 2π²/3" },
      { pts: 2, text: "(b) 解出 Σ1/n² = π²/6" },
      { pts: 1, text: "(c) 正确得到 π⁴/90（关键是没漏掉 a₀²/2 这一项）" },
    ],
    extensions: [
      {
        kind: "多解",
        title: "不用 Parseval，代一个点就够",
        body: (
          <>
            <p><TeX math="x^2" /> 在 <TeX math="[-\pi,\pi]" /> 上的 Fourier 级数是</p>
            <TeX block math="x^{2}=\frac{\pi^{2}}{3}+4\sum_{n=1}^{\infty}\frac{(-1)^{n}}{n^{2}}\cos nx." />
            <p>
              令 <TeX math="x=\pi" />（那里级数收敛到 <TeX math="\pi^2" />，因为周期延拓在此连续），
              <TeX math="\cos n\pi=(-1)^n" />：
            </p>
            <TeX block math="\pi^{2}=\frac{\pi^{2}}{3}+4\sum_{n\ge1}\frac{1}{n^{2}}\ \Longrightarrow\ \sum_{n\ge1}\frac{1}{n^{2}}=\frac{\pi^{2}}{6}." />
            <p>
              再令 <TeX math="x=0" /> 得交错版本 <TeX math="\sum\frac{(-1)^{n-1}}{n^2}=\frac{\pi^2}{12}" />。
              <b>逐点代入</b>和 <b>Parseval</b> 是两把不同的钥匙：前者给出交错和之类的等式，
              后者天然给出平方和。想求 <TeX math="\sum 1/n^4" /> 就必须用后者。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "Parseval 凭什么是等号，而不是 ≤",
        body: (
          <p>
            对任何正交系都有 <b>Bessel 不等式</b> <TeX math="\sum|\hat f_n|^2\le\|f\|^2" />；
            等号成立当且仅当这个正交系是<b>完备</b>的（张成的闭子空间就是整个{" "}
            <TeX math="L^2" />）。三角系 <TeX math="\{1,\cos nx,\sin nx\}" /> 在{" "}
            <TeX math="L^2[-\pi,\pi]" /> 中完备，这是一个需要证明的定理
            （通常经由 Weierstrass 逼近定理或 Fejér 定理）。
            如果只知道正交而不知道完备，本题只能得到 <TeX math="\sum\frac1{n^2}\le\frac{\pi^2}6" />——
            <b>不等号是拿不到 π²/6 的</b>。完备性不是套话，它是这道题的隐藏前提。
          </p>
        ),
      },
      {
        kind: "变式",
        title: "换个函数，掉出另一个著名常数",
        body: (
          <>
            <p>
              取 <TeX math="h(x)=\operatorname{sgn}(x)" />（方波）在 <TeX math="[-\pi,\pi]" /> 上，
              其 Fourier 级数为 <TeX math="\frac4\pi\sum_{k\ge0}\frac{\sin(2k+1)x}{2k+1}" />。
              在 <TeX math="x=\frac\pi2" /> 处代入得 <b>Leibniz 公式</b>
            </p>
            <TeX block math="\frac{\pi}{4}=1-\frac13+\frac15-\frac17+\cdots" />
            <p>
              而对同一个方波用 Parseval，则得到{" "}
              <TeX math="\sum_{k\ge0}\frac{1}{(2k+1)^2}=\frac{\pi^2}{8}" />。
              一个函数，两把钥匙，两个公式。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "偶数能算，奇数至今不会",
        body: (
          <>
            <p>
              重复本题手法（对 <TeX math="x^{2k}" /> 用 Parseval）可以算出全部{" "}
              <TeX math="\zeta(2),\zeta(4),\zeta(6),\dots" />。Euler 给出了统一公式
            </p>
            <TeX block math="\zeta(2k)=\frac{(-1)^{k+1}B_{2k}(2\pi)^{2k}}{2\,(2k)!}," />
            <p>
              其中 <TeX math="B_{2k}" /> 是 Bernoulli 数。于是{" "}
              <TeX math="\zeta(2k)" /> 总是 <TeX math="\pi^{2k}" /> 的有理数倍，
              特别地全都是无理数。
            </p>
            <p>
              <b>奇数处则是另一个世界。</b><TeX math="\zeta(3)" /> 没有已知的闭形式，
              它的无理性直到 1978 年才被 Apéry 证明（当时轰动到没人相信）；
              <TeX math="\zeta(5),\zeta(7),\dots" /> 是否无理至今<b>未知</b>——
              目前只知道 <TeX math="\zeta(5),\zeta(7),\zeta(9),\zeta(11)" /> 里至少有一个是无理数。
              一个高年级本科生就能算的 <TeX math="\zeta(2)" />，和一个至今悬而未决的{" "}
              <TeX math="\zeta(3)" />，中间只差一个指数。
            </p>
          </>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "ana-green-area": {
    statement: (
      <>
        <p>
          <b>(a)</b> 设 D 是平面上由分段光滑的简单闭曲线 C（取正向）围成的区域。
          用 Green 公式证明
        </p>
        <TeX block math="\operatorname{Area}(D)=\frac12\oint_{C}\big(x\,\mathrm dy-y\,\mathrm dx\big)." />
        <p>
          <b>(b)</b> 用它求椭圆 <TeX math="\frac{x^2}{a^2}+\frac{y^2}{b^2}=1" /> 围成的面积。
        </p>
        <p>
          <b>(c)</b> 用它求星形线 <TeX math="x=a\cos^3t,\ y=a\sin^3t\ (0\le t\le2\pi)" />{" "}
          围成的面积。
        </p>
      </>
    ),
    hint: (
      <p>
        Green 公式 <TeX math="\oint(P\,\mathrm dx+Q\,\mathrm dy)=\iint_D(Q_x-P_y)\,\mathrm dA" />{" "}
        把边界积分换成了区域积分。面积就是 <TeX math="\iint_D 1\,\mathrm dA" />——
        所以只要找一对 <TeX math="P,Q" /> 使 <TeX math="Q_x-P_y=1" />。
        这样的 <TeX math="(P,Q)" /> 有无穷多对，题目给的这一对只是最对称的一个。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 取 <TeX math="P=-\frac y2,\ Q=\frac x2" />，验证 <TeX math="Q_x-P_y=\frac12+\frac12=1" />。
        </p>
        <p>
          ② (b)(c) 都是纯计算：参数化后把 <TeX math="x\,\mathrm dy-y\,\mathrm dx" />{" "}
          写成 <TeX math="(\cdots)\,\mathrm dt" /> 再积。
        </p>
        <p>
          ③ 星形线那一步会出现 <TeX math="\cos^4t\sin^2t+\sin^4t\cos^2t" />，
          <b>先提公因式</b>再用 <TeX math="\sin^2+\cos^2=1" />，
          能把它化成 <TeX math="\cos^2t\sin^2t=\frac14\sin^2 2t" />，
          剩下的就是一个标准的三角积分。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a)</b> 取 <TeX math="P(x,y)=-\dfrac y2" />，<TeX math="Q(x,y)=\dfrac x2" />。
          二者在整个平面上有连续偏导，且
        </p>
        <TeX block math="\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}=\frac12-\Big(-\frac12\Big)=1." />
        <p>由 Green 公式（C 为正向，即逆时针，D 在左侧）：</p>
        <TeX block math="\frac12\oint_C(x\,\mathrm dy-y\,\mathrm dx)=\oint_C\big(P\,\mathrm dx+Q\,\mathrm dy\big)=\iint_D 1\,\mathrm dA=\operatorname{Area}(D).\qquad\blacksquare" />

        <p className="mt-5">
          <b>(b) 椭圆。</b>参数化 <TeX math="x=a\cos t,\ y=b\sin t,\ t\in[0,2\pi]" />（正向）。
        </p>
        <TeX block math="x\,\mathrm dy-y\,\mathrm dx=a\cos t\cdot b\cos t\,\mathrm dt-b\sin t\cdot(-a\sin t)\,\mathrm dt=ab(\cos^{2}t+\sin^{2}t)\,\mathrm dt=ab\,\mathrm dt." />
        <p>故</p>
        <TeX block math="\operatorname{Area}=\frac12\int_0^{2\pi}ab\,\mathrm dt=\pi ab." />
        <p className="text-zinc-500">
          <TeX math="a=b=r" /> 时退化成 <TeX math="\pi r^2" />，对得上。
        </p>

        <p className="mt-5">
          <b>(c) 星形线。</b>
        </p>
        <TeX block math="\mathrm dx=-3a\cos^{2}t\sin t\,\mathrm dt,\qquad \mathrm dy=3a\sin^{2}t\cos t\,\mathrm dt." />
        <TeX block math="\begin{aligned}x\,\mathrm dy-y\,\mathrm dx&=a\cos^{3}t\cdot3a\sin^{2}t\cos t\,\mathrm dt-a\sin^{3}t\cdot\big(-3a\cos^{2}t\sin t\big)\mathrm dt\\&=3a^{2}\big(\cos^{4}t\sin^{2}t+\sin^{4}t\cos^{2}t\big)\mathrm dt\\&=3a^{2}\cos^{2}t\sin^{2}t\big(\cos^{2}t+\sin^{2}t\big)\mathrm dt=3a^{2}\cos^{2}t\sin^{2}t\,\mathrm dt.\end{aligned}" />
        <p>
          再用 <TeX math="\cos t\sin t=\frac12\sin2t" />：
        </p>
        <TeX block math="x\,\mathrm dy-y\,\mathrm dx=\frac{3a^{2}}{4}\sin^{2}2t\,\mathrm dt." />
        <p>
          由 <TeX math="\int_0^{2\pi}\sin^{2}2t\,\mathrm dt=\pi" />，得
        </p>
        <TeX block math="\operatorname{Area}=\frac12\cdot\frac{3a^{2}}{4}\cdot\pi=\frac{3\pi a^{2}}{8}." />
        <p className="text-zinc-500">
          对照一下：星形线内接于边长 <TeX math="2a" /> 的正方形，
          面积只有它的 <TeX math="\frac{3\pi}{32}\approx0.295" />，四个凹角吃掉了大半。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "正确陈述 Green 公式并交代适用条件（分段光滑、简单闭、正向、P/Q 在闭区域 D 上有连续偏导）" },
      { pts: 2, text: "取 P = −y/2, Q = x/2 并验证 Qₓ − P_y = 1" },
      { pts: 2, text: "(b) 正确参数化并算出 x dy − y dx = ab dt，得 πab" },
      { pts: 3, text: "(c) 正确展开并提公因式化简为 3a²cos²t sin²t dt" },
      { pts: 1, text: "(c) 算出 3πa²/8" },
    ],
    extensions: [
      {
        kind: "陷阱",
        title: "少了「D 上处处有定义」，公式就骗人",
        body: (
          <>
            <p>令</p>
            <TeX block math="P=\frac{-y}{x^{2}+y^{2}},\qquad Q=\frac{x}{x^{2}+y^{2}}." />
            <p>
              直接算可得 <TeX math="Q_x=P_y=\dfrac{y^2-x^2}{(x^2+y^2)^2}" />，
              即 <TeX math="Q_x-P_y\equiv0" />（除原点外处处成立）。
              按 Green 公式「应该」得到沿单位圆的积分为 0。可是实际一算：
            </p>
            <TeX block math="\oint_{|z|=1}(P\,\mathrm dx+Q\,\mathrm dy)=\int_0^{2\pi}\mathrm dt=2\pi\neq0." />
            <p>
              哪儿错了？Green 公式要求 <TeX math="P,Q" /> 在<b>整个闭区域</b> D 上有连续偏导，
              而原点是奇点，不在定义域里。区域挖了个洞就不再单连通，公式失效。
            </p>
            <p>
              这个 <TeX math="2\pi" /> 不是误差，它是<b>绕数</b>——
              「闭形式未必是恰当形式」的最小例子，也是 de Rham 上同调{" "}
              <TeX math="H^1(\mathbb R^2\setminus\{0\})\cong\mathbb R" /> 的第一块砖。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "三个等价公式，挑好算的用",
        body: (
          <>
            <p>取不同的 <TeX math="(P,Q)" /> 同样满足 <TeX math="Q_x-P_y=1" />：</p>
            <TeX block math="\operatorname{Area}=\oint_C x\,\mathrm dy=-\oint_C y\,\mathrm dx=\frac12\oint_C(x\,\mathrm dy-y\,\mathrm dx)." />
            <p>
              前两个各用一半信息，第三个是它们的平均。哪个好算看曲线：
              <TeX math="y" /> 是常数的直线段用第一个（<TeX math="\mathrm dy=0" />，
              整段贡献为 0），多边形用第三个能得到著名的<b>鞋带公式</b>{" "}
              <TeX math="\frac12\left|\sum(x_iy_{i+1}-x_{i+1}y_i)\right|" />。
              机械式的<b>求积仪</b>（planimeter）——沿边界描一圈就读出面积的那种老仪器——
              量的正是 <TeX math="\oint x\,\mathrm dy" />。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "曲线自己和自己交叉了会怎样",
        body: (
          <>
            <p>
              公式不会失效，只是它给出的不再是「面积」，而是<b>按绕数加权的带符号面积</b>：
            </p>
            <TeX block math="\frac12\oint_C(x\,\mathrm dy-y\,\mathrm dx)=\iint_{\mathbb{R}^2}w_C(p)\,\mathrm dA(p)," />
            <p>
              其中 <TeX math="w_C(p)" /> 是曲线 C 绕点 p 的<b>绕数</b>（逆时针为正）。
              简单闭曲线的绕数在内部恒为 1、外部恒为 0，才退化成面积。
            </p>
            <p>
              拿一条「8」字形曲线试试：上下两个圈的绕数一正一负，
              积分给出的是两块面积之<b>差</b>，如果两圈一样大，结果就是 0。
              绕数这个整数值不随曲线连续形变而改变——它是拓扑不变量，
              也是同伦论和复分析里辐角原理的共同源头。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "Green、Stokes、Gauss 其实是同一个公式",
        body: (
          <>
            <p>把它们写成微分形式，三个定理坍缩成一行：</p>
            <TeX block math="\int_{M}\mathrm d\omega=\int_{\partial M}\omega." />
            <p>
              本题就是取 <TeX math="\omega=\frac12(x\,\mathrm dy-y\,\mathrm dx)" />，
              此时 <TeX math="\mathrm d\omega=\mathrm dx\wedge\mathrm dy" /> 正是面积元。
              取 <TeX math="M" /> 为三维曲面得 Stokes 公式，取 <TeX math="M" />{" "}
              为三维区域得 Gauss 散度公式。
              甚至微积分基本定理 <TeX math="\int_a^b f'=f(b)-f(a)" /> 也是它在{" "}
              <TeX math="M=[a,b]" />、<TeX math="\partial M=\{a,b\}" /> 时的特例。
              「<b>把 d 挪到边界上</b>」——整个多元微积分就这一句话。
            </p>
          </>
        ),
      },
    ],
  },
};

export default BODIES;
