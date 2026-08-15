import { TeX } from "../../components/ui/TeX";
import type { ProblemBody } from "../../lib/problems";

/**
 * 本科核心 · 高等代数 题库正文。
 * key 必须与 index.ts 里 PROBLEMS 的 id 一一对应。
 */
const BODIES: Record<string, ProblemBody> = {
  // ══════════════════════════════════════════════════
  "alg-sylvester-rank": {
    statement: (
      <>
        <p>
          设 A 是 <TeX math="m\times n" /> 矩阵，B 是 <TeX math="n\times p" /> 矩阵。证明
        </p>
        <TeX block math="\operatorname{rank}(AB)\ \ge\ \operatorname{rank}(A)+\operatorname{rank}(B)-n." />
        <p>并给出等号成立的一个充分条件。</p>
      </>
    ),
    hint: (
      <p>
        矩阵语言里这是个不等式，映射语言里它几乎是<b>废话</b>：
        <TeX math="AB" /> 就是先把 <TeX math="\mathbb F^p" /> 打到 <TeX math="\operatorname{Im}B" />，
        再让 A 作用上去。A 会「压扁」多少东西？只能压扁落在 <TeX math="\ker A" /> 里的那部分。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 把 A、B 看成线性映射 <TeX math="B:\mathbb F^{p}\to\mathbb F^{n}" />、
          <TeX math="A:\mathbb F^{n}\to\mathbb F^{m}" />，则{" "}
          <TeX math="\operatorname{rank}(AB)=\dim A(\operatorname{Im}B)" />。
        </p>
        <p>
          ② 对<b>限制映射</b> <TeX math="A|_{\operatorname{Im}B}" /> 用维数公式（秩–零化度）：
          它的核就是 <TeX math="\operatorname{Im}B\cap\ker A" />。
        </p>
        <p>
          ③ 把 <TeX math="\dim(\operatorname{Im}B\cap\ker A)" /> 放大成{" "}
          <TeX math="\dim\ker A=n-\operatorname{rank}A" />，整理即得。
        </p>
        <p>
          ④ 等号 <TeX math="\Leftrightarrow" /> 那一步放缩取等 <TeX math="\Leftrightarrow" />{" "}
          <TeX math="\ker A\subseteq\operatorname{Im}B" />。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          把矩阵视作线性映射 <TeX math="B:\mathbb F^{p}\to\mathbb F^{n}" />，
          <TeX math="A:\mathbb F^{n}\to\mathbb F^{m}" />。于是
        </p>
        <TeX block math="\operatorname{Im}(AB)=A\big(\operatorname{Im}B\big),\qquad \operatorname{rank}(AB)=\dim A\big(\operatorname{Im}B\big)." />
        <p>
          考虑 A 在子空间 <TeX math="\operatorname{Im}B" /> 上的限制
        </p>
        <TeX block math="A|_{\operatorname{Im}B}:\ \operatorname{Im}B\longrightarrow \mathbb F^{m}." />
        <p>它的核是 <TeX math="\operatorname{Im}B\cap\ker A" />，由维数公式</p>
        <TeX block math="\dim A(\operatorname{Im}B)=\dim\operatorname{Im}B-\dim\big(\operatorname{Im}B\cap\ker A\big)=\operatorname{rank}(B)-\dim\big(\operatorname{Im}B\cap\ker A\big)." />
        <p>
          而 <TeX math="\operatorname{Im}B\cap\ker A\subseteq\ker A" />，故
        </p>
        <TeX block math="\dim\big(\operatorname{Im}B\cap\ker A\big)\le\dim\ker A=n-\operatorname{rank}(A)." />
        <p>两式合起来：</p>
        <TeX block math="\operatorname{rank}(AB)\ \ge\ \operatorname{rank}(B)-\big(n-\operatorname{rank}(A)\big)=\operatorname{rank}(A)+\operatorname{rank}(B)-n.\qquad\blacksquare" />

        <p className="mt-5">
          <b>等号条件。</b>上面唯一一处放缩是{" "}
          <TeX math="\operatorname{Im}B\cap\ker A\subseteq\ker A" />，取等当且仅当
        </p>
        <TeX block math="\ker A\subseteq\operatorname{Im}B." />
        <p>
          两个常用的充分条件：<b>B 满秩行满（<TeX math="\operatorname{rank}B=n" />，即 <TeX math="\operatorname{Im}B=\mathbb F^n" />）</b>，
          此时 <TeX math="\operatorname{rank}(AB)=\operatorname{rank}A" />；
          或 <b>A 可逆</b>（<TeX math="\ker A=\{0\}" />），此时{" "}
          <TeX math="\operatorname{rank}(AB)=\operatorname{rank}B" />。
          这也正是「乘一个可逆矩阵不改变秩」的来源。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "把矩阵翻译成线性映射，明确写出 rank(AB) = dim A(Im B)" },
      { pts: 3, text: "对限制映射 A|_{Im B} 用维数公式，并正确指出它的核是 Im B ∩ ker A" },
      { pts: 2, text: "用 dim(Im B ∩ ker A) ≤ dim ker A = n − rank A 完成放缩" },
      { pts: 2, text: "整理出最终不等式，n 的位置没有写错" },
      { pts: 1, text: "给出等号成立的充分条件（ker A ⊆ Im B，或 A 可逆 / B 行满秩）" },
    ],
    extensions: [
      {
        kind: "多解",
        title: "分块矩阵：把不等式变成「删掉一块」",
        body: (
          <>
            <p>令</p>
            <TeX block math="M=\begin{pmatrix}AB&0\\0&I_n\end{pmatrix},\qquad \operatorname{rank}M=\operatorname{rank}(AB)+n." />
            <p>用可逆矩阵左右夹一下（初等分块变换不改变秩）：</p>
            <TeX block math="\begin{pmatrix}I_m&A\\0&I_n\end{pmatrix}\begin{pmatrix}AB&0\\0&I_n\end{pmatrix}\begin{pmatrix}I_p&0\\-B&I_n\end{pmatrix}=\begin{pmatrix}0&A\\-B&I_n\end{pmatrix}." />
            <p>
              右端矩阵里，A 与 <TeX math="-B" /> 占据<b>互不相交</b>的行与列，
              故 <TeX math="\operatorname{rank}\ge\operatorname{rank}A+\operatorname{rank}B" />。于是
            </p>
            <TeX block math="\operatorname{rank}(AB)+n\ \ge\ \operatorname{rank}A+\operatorname{rank}B." />
            <p>
              分块法的好处是<b>纯机械</b>，不用想；映射法的好处是能看出等号条件。
              两种都练一遍，考场上按题目给的信息挑。
            </p>
          </>
        ),
      },
      {
        kind: "陷阱",
        title: "两个方向的界，别记混",
        body: (
          <>
            <TeX block math="\operatorname{rank}A+\operatorname{rank}B-n\ \le\ \operatorname{rank}(AB)\ \le\ \min\{\operatorname{rank}A,\ \operatorname{rank}B\}." />
            <p>
              右边那个上界是「像不会变大、维数不会凭空长出来」；
              左边那个下界是「能压扁的东西最多 <TeX math="\dim\ker A" /> 维」。
              下界可能是<b>负数</b>（那时它没有信息量），上界永远有用。
              考试里问「估计 rank(AB)」，八成两边都要写。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "立刻能用的一个推论",
        body: (
          <>
            <p>
              设 A 是 n 阶方阵且 <TeX math="A^{2}=0" />，则{" "}
              <TeX math="\operatorname{rank}A\le\frac n2" />。
            </p>
            <p>
              证明只有一行：取 <TeX math="B=A" />，
              <TeX math="0=\operatorname{rank}(A^2)\ge 2\operatorname{rank}A-n" />。
            </p>
            <p>
              更一般地 <TeX math="A^{k}=0\Rightarrow\operatorname{rank}A\le\frac{(k-1)n}{k}" />。
              「幂零矩阵的秩不能太大」这件事，用 Jordan 形也能看出来，但 Sylvester 一步到位。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "Frobenius 秩不等式",
        body: (
          <>
            <TeX block math="\operatorname{rank}(ABC)\ \ge\ \operatorname{rank}(AB)+\operatorname{rank}(BC)-\operatorname{rank}(B)." />
            <p>
              取 <TeX math="B=I_n" /> 就退化成本题（Sylvester 是 Frobenius 的特例）。
              证明思路完全一样，只是把 <TeX math="\mathbb F^n" /> 换成{" "}
              <TeX math="\operatorname{Im}B" />——「在 B 的像里重做一遍维数公式」。
              先自己试着照搬上面的证法推一遍，这是检验你是否真的理解了那个维数公式的最好办法。
            </p>
          </>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "alg-solution-structure": {
    statement: (
      <>
        <p>
          设 A 是 <TeX math="m\times n" /> 实矩阵，<TeX math="b\in\mathbb R^{m}" />。
        </p>
        <p>
          <b>(a)</b> 证明 <TeX math="Ax=b" /> 有解{" "}
          <TeX math="\iff \operatorname{rank}(A)=\operatorname{rank}(A\,|\,b)" />。
        </p>
        <p>
          <b>(b)</b> 设方程有解、<TeX math="\operatorname{rank}(A)=r" />，
          且 <TeX math="x_0" /> 是一个特解。证明解集恰为{" "}
          <TeX math="x_0+N(A)" />，其中 <TeX math="N(A)" /> 是 <TeX math="n-r" /> 维子空间；
          并说明解唯一 <TeX math="\iff r=n" />。
        </p>
        <p>
          <b>(c)</b> 举例说明：即使 A 是<b>方阵</b>且秩条件成立，解也可以不唯一。
        </p>
      </>
    ),
    hint: (
      <p>
        <TeX math="Ax" /> 是 A 的各列的线性组合——所以「<TeX math="Ax=b" /> 有解」这句话，
        逐字翻译就是「<b>b 落在 A 的列空间里</b>」。剩下的全是这句话的改写。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① (a) 把 <TeX math="Ax" /> 写成列的线性组合，于是有解{" "}
          <TeX math="\iff b\in\operatorname{Col}(A)" />；再注意{" "}
          <TeX math="\operatorname{Col}(A\,|\,b)=\operatorname{Col}(A)+\operatorname{span}\{b\}" />，
          两者维数相等当且仅当 b 已经在里面。
        </p>
        <p>
          ② (b) 两个包含方向：<TeX math="Ax=b\iff A(x-x_0)=0" />。
          再用秩–零化度定理 <TeX math="\dim N(A)=n-r" />。
        </p>
        <p>
          ③ 唯一 <TeX math="\iff N(A)=\{0\}\iff n-r=0" />。
        </p>
        <p>
          ④ (c) 找一个<b>奇异</b>方阵，b 恰好落在列空间里。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a)</b> 记 A 的列为 <TeX math="\alpha_1,\dots,\alpha_n" />。则
        </p>
        <TeX block math="Ax=x_1\alpha_1+\cdots+x_n\alpha_n," />
        <p>
          故 <TeX math="Ax=b" /> 有解 <TeX math="\iff b\in\operatorname{Col}(A):=\operatorname{span}\{\alpha_1,\dots,\alpha_n\}" />。
        </p>
        <p>
          另一方面 <TeX math="\operatorname{Col}(A\,|\,b)=\operatorname{Col}(A)+\operatorname{span}\{b\}\supseteq\operatorname{Col}(A)" />，于是
        </p>
        <TeX block math="\operatorname{rank}(A\,|\,b)=\operatorname{rank}(A)\iff \operatorname{Col}(A\,|\,b)=\operatorname{Col}(A)\iff b\in\operatorname{Col}(A)." />
        <p>两个等价串起来即得结论。</p>
        <p className="text-zinc-500">
          顺带一提：加一列最多把秩提高 1，所以永远有{" "}
          <TeX math="\operatorname{rank}(A)\le\operatorname{rank}(A|b)\le\operatorname{rank}(A)+1" />，
          「无解」等价于后者严格大 1。
        </p>

        <p className="mt-5">
          <b>(b)</b> 设 <TeX math="Ax_0=b" />。对任意 x，
        </p>
        <TeX block math="Ax=b\iff Ax-Ax_0=0\iff A(x-x_0)=0\iff x-x_0\in N(A)\iff x\in x_0+N(A)." />
        <p>
          故解集 <TeX math="=x_0+N(A)" />，它是一个<b>仿射子空间</b>（把子空间 <TeX math="N(A)" />{" "}
          整体平移 <TeX math="x_0" />），一般<b>不是</b>子空间（除非 <TeX math="b=0" />）。
          由秩–零化度定理
        </p>
        <TeX block math="\dim N(A)=n-\operatorname{rank}(A)=n-r." />
        <p>
          于是解唯一 <TeX math="\iff N(A)=\{0\}\iff n-r=0\iff r=n" />
          （即 A 列满秩）。
        </p>

        <p className="mt-5">
          <b>(c)</b> 取
        </p>
        <TeX block math="A=\begin{pmatrix}1&0\\0&0\end{pmatrix},\qquad b=\begin{pmatrix}1\\0\end{pmatrix}." />
        <p>
          则 <TeX math="\operatorname{rank}(A)=\operatorname{rank}(A|b)=1" />，方程有解；
          但通解为 <TeX math="x=(1,\,t)^{\mathsf T},\ t\in\mathbb R" />，有无穷多个。
          原因是 <TeX math="r=1<2=n" />，<TeX math="N(A)" /> 是一维的。
        </p>
        <p className="text-zinc-500">
          对方阵而言，「解唯一」<TeX math="\iff" />「<TeX math="\det A\neq0" />」
          <TeX math="\iff" />「对<b>任意</b> b 都有唯一解」——这三件事是绑在一起的。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "(a) 把 Ax 写成列的线性组合，明确「有解 ⟺ b ∈ Col(A)」" },
      { pts: 2, text: "(a) 由 Col(A|b) = Col(A) + span{b} 完成秩条件的双向论证" },
      { pts: 2, text: "(b) 用 A(x−x₀)=0 证明解集 = x₀ + N(A)（两个包含方向都写到）" },
      { pts: 1, text: "(b) 引用秩–零化度定理得 dim N(A) = n − r，并给出唯一性判据 r = n" },
      { pts: 1, text: "(c) 给出正确反例并验证秩条件确实成立" },
    ],
    extensions: [
      {
        kind: "变式",
        title: "方程比未知数少，就一定有非零解",
        body: (
          <>
            <p>
              齐次方程 <TeX math="Ax=0" /> 中若 <TeX math="m<n" />（方程个数少于未知数），
              则 <TeX math="\operatorname{rank}(A)\le m<n" />，故{" "}
              <TeX math="\dim N(A)=n-\operatorname{rank}A\ge n-m>0" />，
              必有<b>非零解</b>。
            </p>
            <p>
              别小看这句话。它是无数存在性证明的引擎：
              「n+1 个 n 维向量必线性相关」「n 维空间里任意 n+1 个向量中总有一个能被其余表出」
              「多项式插值一定有解」，本质上都是它。竞赛里的线性代数题也常常就是它套一层壳。
            </p>
          </>
        ),
      },
      {
        kind: "陷阱",
        title: "解集不是子空间",
        body: (
          <p>
            <TeX math="b\ne0" /> 时解集 <TeX math="x_0+N(A)" /> <b>不</b>过原点，
            不是子空间——两个解相加不再是解（<TeX math="A(x_1+x_2)=2b\ne b" />），
            但两个解<b>相减</b>一定落在 <TeX math="N(A)" /> 里。
            这个区别在写「基础解系」时尤其要小心：基础解系是 <TeX math="N(A)" /> 的基，
            通解要写成「特解 + 基础解系的线性组合」，特解那一项前面<b>没有</b>自由系数。
          </p>
        ),
      },
      {
        kind: "反问",
        title: "为什么微分方程的通解长得一模一样",
        body: (
          <p>
            <TeX math="y''+y=\sin 2x" /> 的通解是「一个特解 + 齐次通解{" "}
            <TeX math="C_1\cos x+C_2\sin x" />」，和本题的 <TeX math="x_0+N(A)" />{" "}
            结构完全一致。这不是巧合：两者都是<b>线性算子方程</b> <TeX math="Lx=b" />，
            而线性算子的原像永远是「一个特解 + 核」。
            矩阵只是线性映射在选定基下的坐标表示，
            所以线性代数的定理天然适用于微分算子、差分算子、积分算子。
            这也是为什么「泛函分析」被叫做「无穷维的线性代数」。
          </p>
        ),
      },
      {
        kind: "推广",
        title: "无解的时候怎么办",
        body: (
          <p>
            <TeX math="\operatorname{rank}(A)<\operatorname{rank}(A|b)" /> 时方程无解，
            但实际问题里（数据拟合、测量误差）这才是常态。
            这时退一步求 <TeX math="\min_x\|Ax-b\|_2" />，
            得到<b>最小二乘解</b>与法方程 <TeX math="A^{\mathsf T}Ax=A^{\mathsf T}b" />——
            几何上就是把 b 投影到 <TeX math="\operatorname{Col}(A)" /> 上，
            投影点一定在列空间里，于是「有解」被强行恢复。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "alg-positive-definite": {
    statement: (
      <>
        <p>设实二次型</p>
        <TeX block math="f(x_1,x_2,x_3)=x_1^{2}+x_2^{2}+5x_3^{2}+2\lambda x_1x_2-2x_1x_3+4x_2x_3." />
        <p>
          求参数 <TeX math="\lambda" /> 的取值范围，使 f 正定。
        </p>
      </>
    ),
    hint: (
      <p>
        先把二次型写成 <TeX math="x^{\mathsf T}Ax" /> 里那个<b>对称</b>矩阵 A——
        交叉项 <TeX math="2cx_ix_j" /> 的系数要<b>对半分</b>给 <TeX math="a_{ij}" /> 和{" "}
        <TeX math="a_{ji}" />。然后 Hurwitz（顺序主子式）判据。
      </p>
    ),
    skeleton: (
      <>
        <p>① 写出对称矩阵</p>
        <TeX block math="A=\begin{pmatrix}1&\lambda&-1\\ \lambda&1&2\\ -1&2&5\end{pmatrix}." />
        <p>
          ② 正定 <TeX math="\iff" /> 三个顺序主子式 <TeX math="D_1,D_2,D_3" /> 全为正。
        </p>
        <p>
          ③ <TeX math="D_1=1>0" /> 自动成立；<TeX math="D_2=1-\lambda^{2}>0" /> 给一段区间；
          <TeX math="D_3=\det A" /> 展开后是关于 <TeX math="\lambda" /> 的二次式，
          解不等式再<b>取交集</b>。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>第一步：写出对称矩阵。</b>二次型 <TeX math="f=x^{\mathsf T}Ax" /> 中，
          <TeX math="x_i^2" /> 的系数放在 <TeX math="a_{ii}" />，
          <TeX math="x_ix_j" /> 的系数<b>对半分</b>给 <TeX math="a_{ij}=a_{ji}" />：
        </p>
        <TeX block math="A=\begin{pmatrix}1&\lambda&-1\\[2pt] \lambda&1&2\\[2pt] -1&2&5\end{pmatrix}." />

        <p className="mt-4">
          <b>第二步：Hurwitz 判据。</b>实对称矩阵 A 正定{" "}
          <TeX math="\iff" /> 全部顺序主子式为正。
        </p>
        <TeX block math="D_1=1>0\quad(\text{恒成立})." />
        <TeX block math="D_2=\begin{vmatrix}1&\lambda\\ \lambda&1\end{vmatrix}=1-\lambda^{2}>0\iff -1<\lambda<1." />
        <p>
          <TeX math="D_3=\det A" />，按第一行展开：
        </p>
        <TeX block math="\begin{aligned}D_3&=1\cdot(1\cdot5-2\cdot2)-\lambda\cdot\big(\lambda\cdot5-2\cdot(-1)\big)+(-1)\cdot\big(\lambda\cdot2-1\cdot(-1)\big)\\&=1\cdot 1-\lambda(5\lambda+2)-(2\lambda+1)\\&=1-5\lambda^{2}-2\lambda-2\lambda-1\\&=-5\lambda^{2}-4\lambda=-\lambda(5\lambda+4).\end{aligned}" />
        <p>于是</p>
        <TeX block math="D_3>0\iff \lambda(5\lambda+4)<0\iff -\frac45<\lambda<0." />

        <p className="mt-4">
          <b>第三步：取交集。</b>
        </p>
        <TeX block math="\Big(-1,\,1\Big)\ \cap\ \Big(-\tfrac45,\,0\Big)=\Big(-\tfrac45,\,0\Big)." />
        <p>
          故 f 正定 <TeX math="\iff \boxed{-\dfrac45<\lambda<0}" />。
        </p>
        <p className="text-zinc-500">
          验算一下端点：<TeX math="\lambda=0" /> 时{" "}
          <TeX math="D_3=0" />，A 奇异，f 只是半正定（存在非零的{" "}
          <TeX math="x" /> 使 <TeX math="f=0" />）；
          <TeX math="\lambda=-\frac45" /> 时同理。开区间是对的。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "正确写出二次型的对称矩阵（交叉项系数对半分，没有整个塞进一个位置）" },
      { pts: 2, text: "正确陈述顺序主子式（Hurwitz）判据：正定 ⟺ D₁,D₂,D₃ 全正" },
      { pts: 2, text: "正确算出 D₃ = −λ(5λ+4)" },
      { pts: 2, text: "解出三个不等式并取交集，得 −4/5 < λ < 0（区间开闭正确）" },
    ],
    extensions: [
      {
        kind: "多解",
        title: "配方法：直接把 f 拆成平方和",
        body: (
          <>
            <p>对 <TeX math="x_1" /> 配方：</p>
            <TeX block math="f=\big(x_1+\lambda x_2-x_3\big)^{2}+(1-\lambda^{2})x_2^{2}+4x_3^{2}+(4+2\lambda)x_2x_3," />
            <p>
              再对 <TeX math="x_2" /> 配方（需 <TeX math="1-\lambda^2\ne0" />）。
              最终得到三个平方项，正定 <TeX math="\iff" /> 三个系数全正——
              和顺序主子式给出的条件完全一致（<b>这不是巧合</b>：
              Lagrange 配方法的第 k 个系数恰是 <TeX math="D_k/D_{k-1}" />）。
            </p>
            <p>
              配方法的优势是<b>顺手给出可逆线性替换</b>，直接看出惯性指数；
              主子式法的优势是<b>只需算行列式</b>，参数题里更快。
            </p>
          </>
        ),
      },
      {
        kind: "陷阱",
        title: "判「半正定」不能只看顺序主子式",
        body: (
          <>
            <p>
              很多人以为「顺序主子式全 <TeX math="\ge0" /> <TeX math="\Rightarrow" /> 半正定」。<b>错。</b>取
            </p>
            <TeX block math="A=\begin{pmatrix}0&0\\0&-1\end{pmatrix},\qquad D_1=0,\ D_2=0," />
            <p>
              两个顺序主子式都 <TeX math="\ge0" />，可是 A 的特征值是 <TeX math="0" /> 和{" "}
              <TeX math="-1" />，根本不是半正定（<TeX math="x=(0,1)^{\mathsf T}" /> 时{" "}
              <TeX math="x^{\mathsf T}Ax=-1<0" />）。
            </p>
            <p>
              正确判据：<b>半正定 <TeX math="\iff" /> 所有主子式（不只是顺序主子式）都 <TeX math="\ge0" /></b>。
              严格正定的情形之所以只看顺序主子式就够，是因为严格不等号提供了额外的刚性。
              这是高代考试里的头号送分陷阱。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "负定与不定怎么判",
        body: (
          <>
            <p>
              f 负定 <TeX math="\iff -f" /> 正定 <TeX math="\iff" /> 顺序主子式<b>符号交错</b>：
            </p>
            <TeX block math="D_1<0,\quad D_2>0,\quad D_3<0,\ \dots\quad\text{即 }(-1)^kD_k>0." />
            <p>
              本题若问「f 负定的 <TeX math="\lambda" />」，答案是<b>空集</b>——
              <TeX math="D_1=1>0" /> 已经堵死了。
              至于「不定」，只要存在使 f 取正值和取负值的 x 即可，用特征值的符号最直接。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "正定的五张等价面孔",
        body: (
          <>
            <p>对实对称矩阵 A，下列彼此等价：</p>
            <p>
              ① <TeX math="x^{\mathsf T}Ax>0\ (\forall x\ne0)" />；
              ② 全部特征值 <TeX math=">0" />；
              ③ 全部顺序主子式 <TeX math=">0" />；
              ④ 存在可逆 P 使 <TeX math="A=P^{\mathsf T}P" />；
              ⑤ 存在唯一的下三角 L（对角元为正）使 <TeX math="A=LL^{\mathsf T}" />（Cholesky 分解）。
            </p>
            <p>
              ② 通向谱定理与最优化（Hessian 正定 <TeX math="\Rightarrow" /> 严格局部极小），
              ④ 通向内积（<TeX math="\langle x,y\rangle_A=x^{\mathsf T}Ay" /> 是内积当且仅当 A 正定），
              ⑤ 通向数值计算（解正定方程组的首选算法，比 LU 快一倍）。
              同一个概念在三个学科里各有一张脸。
            </p>
          </>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "alg-spectral-symmetric": {
    statement: (
      <>
        <p>设 A 是 n 阶<b>实对称</b>矩阵。</p>
        <p>
          <b>(a)</b> 证明 A 的特征值全是实数。
        </p>
        <p>
          <b>(b)</b> 证明属于<b>不同</b>特征值的特征向量必相互正交。
        </p>
        <p>
          <b>(c)</b> 由 (a)(b) 说明存在正交矩阵 Q 使 <TeX math="Q^{\mathsf T}AQ" /> 为对角阵
          （给出归纳步骤即可）。
        </p>
      </>
    ),
    hint: (
      <p>
        特征值一开始只能保证是<b>复数</b>（代数基本定理给的），所以 (a) 必须在复空间里做，
        用<b>共轭转置</b>。核心是造出一个「既等于 <TeX math="\lambda" /> 倍正数、又必须是实数」的量。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① (a) 设 <TeX math="A\xi=\lambda\xi" />，<TeX math="\xi\in\mathbb C^{n}\setminus\{0\}" />。
          考察标量 <TeX math="\xi^{*}A\xi" />：一方面它等于 <TeX math="\lambda\,\xi^{*}\xi=\lambda\|\xi\|^{2}" />，
          另一方面用 <TeX math="A^{*}=A" /> 说明它<b>等于自己的共轭</b>，故为实数。
        </p>
        <p>
          ② (b) 用「A 自伴」把 A 从内积的一边搬到另一边：
          <TeX math="\lambda\langle\xi,\eta\rangle=\langle A\xi,\eta\rangle=\langle\xi,A\eta\rangle=\mu\langle\xi,\eta\rangle" />。
        </p>
        <p>
          ③ (c) 对 n 归纳。取单位特征向量 <TeX math="q_1" /> 扩成标准正交基，
          验证 <TeX math="Q_1^{\mathsf T}AQ_1" /> 的第一行、第一列除对角元外全为 0
          （<b>第一行为 0 靠的是对称性</b>），剩下的是 <TeX math="n-1" /> 阶实对称阵。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a)</b> 由代数基本定理，A 在 <TeX math="\mathbb C" /> 上有特征值{" "}
          <TeX math="\lambda" /> 与非零特征向量 <TeX math="\xi\in\mathbb C^{n}" />：
          <TeX math="A\xi=\lambda\xi" />。记 <TeX math="\xi^{*}=\bar\xi^{\mathsf T}" />。
        </p>
        <p>一方面</p>
        <TeX block math="\xi^{*}A\xi=\xi^{*}(\lambda\xi)=\lambda\,\xi^{*}\xi=\lambda\|\xi\|^{2}." />
        <p>
          另一方面，<TeX math="\xi^{*}A\xi" /> 是 <TeX math="1\times1" /> 的标量，
          取共轭转置不变；而 A 实对称给出{" "}
          <TeX math="A^{*}=\bar A^{\mathsf T}=A^{\mathsf T}=A" />，故
        </p>
        <TeX block math="\overline{\xi^{*}A\xi}=(\xi^{*}A\xi)^{*}=\xi^{*}A^{*}\xi=\xi^{*}A\xi," />
        <p>
          即 <TeX math="\xi^{*}A\xi" /> 是<b>实数</b>。又 <TeX math="\|\xi\|^{2}>0" /> 是正实数，故
        </p>
        <TeX block math="\lambda=\frac{\xi^{*}A\xi}{\|\xi\|^{2}}\in\mathbb R.\qquad\blacksquare" />
        <p className="text-zinc-500">
          注意两处都用到了「A 是<b>实</b>的」和「A 是<b>对称</b>的」，缺一不可——
          见下面的反问。
        </p>

        <p className="mt-5">
          <b>(b)</b> 设 <TeX math="A\xi=\lambda\xi" />、<TeX math="A\eta=\mu\eta" />，
          <TeX math="\lambda\neq\mu" />（由 (a) 均为实数，特征向量可取实向量）。则
        </p>
        <TeX block math="\lambda\,\xi^{\mathsf T}\eta=(A\xi)^{\mathsf T}\eta=\xi^{\mathsf T}A^{\mathsf T}\eta=\xi^{\mathsf T}A\eta=\xi^{\mathsf T}(\mu\eta)=\mu\,\xi^{\mathsf T}\eta." />
        <p>
          于是 <TeX math="(\lambda-\mu)\,\xi^{\mathsf T}\eta=0" />，
          由 <TeX math="\lambda\ne\mu" /> 得 <TeX math="\xi^{\mathsf T}\eta=0" />，即两者正交。
          <TeX math="\blacksquare" />
        </p>

        <p className="mt-5">
          <b>(c)</b> 对 n 归纳。<TeX math="n=1" /> 平凡。设结论对 <TeX math="n-1" /> 成立。
        </p>
        <p>
          由 (a) 取实特征值 <TeX math="\lambda_1" /> 与<b>单位</b>实特征向量{" "}
          <TeX math="q_1" />。把 <TeX math="q_1" /> 扩充成 <TeX math="\mathbb R^{n}" /> 的标准正交基{" "}
          <TeX math="q_1,\dots,q_n" />，令 <TeX math="Q_1=(q_1,\dots,q_n)" />（正交矩阵）。
          考察 <TeX math="B=Q_1^{\mathsf T}AQ_1" />，其 <TeX math="(i,j)" /> 元为{" "}
          <TeX math="q_i^{\mathsf T}Aq_j" />。对 <TeX math="j\ge2" />：
        </p>
        <TeX block math="B_{1j}=q_1^{\mathsf T}Aq_j=(Aq_1)^{\mathsf T}q_j=\lambda_1q_1^{\mathsf T}q_j=0," />
        <p>
          （中间一步用了 <TeX math="A^{\mathsf T}=A" />）。又 <TeX math="B^{\mathsf T}=Q_1^{\mathsf T}A^{\mathsf T}Q_1=B" />{" "}
          仍对称，故第一列也全为 0。于是
        </p>
        <TeX block math="Q_1^{\mathsf T}AQ_1=\begin{pmatrix}\lambda_1&0\\0&A_1\end{pmatrix},\qquad A_1\ \text{是 }n-1\text{ 阶实对称阵}." />
        <p>
          由归纳假设存在 <TeX math="n-1" /> 阶正交阵 <TeX math="P" /> 使{" "}
          <TeX math="P^{\mathsf T}A_1P" /> 对角。令
        </p>
        <TeX block math="Q=Q_1\begin{pmatrix}1&0\\0&P\end{pmatrix}" />
        <p>
          （两个正交阵之积仍正交），则 <TeX math="Q^{\mathsf T}AQ" /> 为对角阵。
          <TeX math="\blacksquare" />
        </p>
      </>
    ),
    rubric: [
      { pts: 3, text: "(a) 在复空间中用共轭转置，说明 ξ*Aξ 等于自身的共轭因而是实数（明确用到 A 实且对称）" },
      { pts: 2, text: "(a) 由 λ = ξ*Aξ / ‖ξ‖² 得出 λ 实（分母为正这一点要交代）" },
      { pts: 3, text: "(b) 用 A 的自伴性把它从内积一边搬到另一边，得 (λ−μ)⟨ξ,η⟩=0 并完成结论" },
      { pts: 2, text: "(c) 归纳步骤：取单位特征向量扩成正交基，论证 Q₁ᵀAQ₁ 的第一行/列除对角元外为 0" },
    ],
    extensions: [
      {
        kind: "反问",
        title: "「实」字能不能去掉？复对称矩阵会怎样",
        body: (
          <>
            <p>
              有人会想：既然只用到 <TeX math="A^{\mathsf T}=A" />，那复数域上的对称矩阵
              是不是也一样好？<b>完全不一样。</b>取
            </p>
            <TeX block math="A=\begin{pmatrix}1&i\\ i&-1\end{pmatrix},\qquad A^{\mathsf T}=A." />
            <p>
              直接算得 <TeX math="A^{2}=0" />。所以 A 是非零的<b>幂零</b>矩阵：
              特征值全为 0，但 A <TeX math="\ne0" />，根本<b>不可对角化</b>，
              更谈不上正交对角化。
            </p>
            <p>
              正确的推广不是「复对称」<TeX math="A^{\mathsf T}=A" />，
              而是 <b>Hermite</b>：<TeX math="A^{*}=\bar A^{\mathsf T}=A" />。
              上面的证明里真正用到的其实一直是 <TeX math="A^{*}=A" />——
              对实矩阵它恰好退化成 <TeX math="A^{\mathsf T}=A" />，
              所以「实」这个字不是可有可无的修饰。
            </p>
          </>
        ),
      },
      {
        kind: "多解",
        title: "变分证法：最大化 Rayleigh 商",
        body: (
          <>
            <p>考虑 Rayleigh 商在单位球面上的最大值</p>
            <TeX block math="\lambda_1=\max_{\|x\|=1}x^{\mathsf T}Ax." />
            <p>
              单位球面紧、函数连续，故最大值必被取到，设在 <TeX math="q_1" /> 处。
              用 Lagrange 乘子法可证 <TeX math="Aq_1=\lambda_1q_1" />——
              最大值点自动是特征向量。再在 <TeX math="q_1^{\perp}" /> 上重复，得到{" "}
              <TeX math="\lambda_2" />，如此下去。
            </p>
            <p>
              这个证法完全不用代数基本定理，而且<b>能搬到无穷维</b>：
              紧自伴算子的谱定理、Courant–Fischer 极小极大原理、
              PCA 里「第一主成分是方差最大的方向」，用的都是它。
              代数证法快，变分证法能走得更远。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "反对称矩阵：特征值全是纯虚数",
        body: (
          <p>
            若 <TeX math="A^{\mathsf T}=-A" />（实反对称），
            同样的技巧给出 <TeX math="\xi^{*}A\xi" /> 是<b>纯虚数</b>，
            从而全部特征值形如 <TeX math="\pm i\theta_k" />（以及可能的 0）。
            相应地 A 实正交相似于分块对角阵，块是{" "}
            <TeX math="\begin{pmatrix}0&\theta\\-\theta&0\end{pmatrix}" />——
            即「一堆二维旋转的生成元」。这解释了为什么三维旋转的生成元
            （角速度）是反对称矩阵，也是李代数 <TeX math="\mathfrak{so}(n)" /> 的入口。
          </p>
        ),
      },
      {
        kind: "推广",
        title: "谱定理的完整版本",
        body: (
          <>
            <p>
              统一的判据是<b>正规</b>：<TeX math="AA^{*}=A^{*}A" />。
            </p>
            <TeX block math="A\ \text{正规}\iff A\ \text{酉相似于对角阵}." />
            <p>
              Hermite（<TeX math="A^*=A" />，特征值实）、
              斜 Hermite（特征值纯虚）、
              酉（<TeX math="A^*A=I" />，特征值模为 1）
              都是正规的特例，各自的特征值落在复平面的一条特定曲线上。
            </p>
            <p>
              再往上一层：Hilbert 空间上的有界自伴算子有谱定理的积分形式{" "}
              <TeX math="A=\int\lambda\,\mathrm dE_\lambda" />，
              「特征值」被「谱测度」取代。量子力学里可观测量必须是自伴算子，
              要的就是 (a) 这一条：<b>测量结果必须是实数</b>。
            </p>
          </>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "alg-ab-ba-eigen": {
    statement: (
      <>
        <p>
          <b>(a)</b> 设 A、B 都是 n 阶复方阵。证明 <TeX math="AB" /> 与{" "}
          <TeX math="BA" /> 有相同的特征多项式，从而特征值（连同代数重数）完全相同。
        </p>
        <p>
          <b>(b)</b> 设 A 是 <TeX math="m\times n" />、B 是 <TeX math="n\times m" />，
          <TeX math="m\neq n" />。<TeX math="AB" /> 与 <TeX math="BA" /> 的特征值有什么关系？
        </p>
      </>
    ),
    hint: (
      <p>
        如果 A <b>可逆</b>，一行就完事：<TeX math="BA=A^{-1}(AB)A" />，相似矩阵特征多项式相同。
        难的是 A 不可逆。两条路：把「可逆」当成<b>稠密</b>的情形做逼近，
        或者干脆造一个分块矩阵，让 <TeX math="AB" /> 和 <TeX math="BA" /> 同时出现在里面。
      </p>
    ),
    skeleton: (
      <>
        <p>
          <b>路线一（稠密性）。</b>① A 可逆时由相似性直接得证。
          ② 一般情形考虑 <TeX math="A+tI" />：<TeX math="\det(A+tI)" /> 是 t 的 n 次多项式，
          至多 n 个根，故除有限个 t 外 <TeX math="A+tI" /> 可逆。
          ③ 对这些 t 有 <TeX math="\det\big(\lambda I-(A+tI)B\big)=\det\big(\lambda I-B(A+tI)\big)" />；
          两边关于 t 都是<b>多项式</b>，在无穷多点相等 <TeX math="\Rightarrow" /> 恒等；令 <TeX math="t=0" />。
        </p>
        <p>
          <b>路线二（分块）。</b>取{" "}
          <TeX math="X=\begin{pmatrix}AB&0\\B&0\end{pmatrix}" />、
          <TeX math="Y=\begin{pmatrix}0&0\\B&BA\end{pmatrix}" />、
          <TeX math="P=\begin{pmatrix}I&A\\0&I\end{pmatrix}" />，验证{" "}
          <TeX math="XP=PY" />，即 X 与 Y 相似；再分别按分块三角形算它们的特征多项式。
          这条路<b>顺便解决 (b)</b>。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a) 路线一：先可逆，再稠密。</b>
        </p>
        <p>
          若 A 可逆，则 <TeX math="BA=A^{-1}(AB)A" />，二者相似，特征多项式相同。
        </p>
        <p>
          一般情形。<TeX math="\det(A+tI)" /> 是 t 的 n 次多项式，故至多有 n 个零点；
          取 <TeX math="t\notin\{t:\det(A+tI)=0\}" />（无穷多个），此时 <TeX math="A+tI" /> 可逆，由上段
        </p>
        <TeX block math="\det\!\big(\lambda I-(A+tI)B\big)=\det\!\big(\lambda I-B(A+tI)\big)." />
        <p>
          固定 <TeX math="\lambda" />，两边都是 t 的多项式（行列式是矩阵元的多项式，
          而矩阵元关于 t 是多项式）。两个多项式在无穷多个点取值相等，故<b>恒等</b>。
          令 <TeX math="t=0" /> 得
        </p>
        <TeX block math="\det(\lambda I-AB)=\det(\lambda I-BA).\qquad\blacksquare" />

        <p className="mt-5">
          <b>(b) 路线二：分块矩阵，一次搞定长方形情形。</b>
        </p>
        <p>令</p>
        <TeX block math="X=\begin{pmatrix}AB&0\\B&0\end{pmatrix},\quad Y=\begin{pmatrix}0&0\\B&BA\end{pmatrix},\quad P=\begin{pmatrix}I_m&A\\0&I_n\end{pmatrix}," />
        <p>
          其中 X、Y、P 都是 <TeX math="(m+n)" /> 阶方阵，且 P 可逆
          （<TeX math="P^{-1}=\begin{pmatrix}I_m&-A\\0&I_n\end{pmatrix}" />）。直接验证：
        </p>
        <TeX block math="XP=\begin{pmatrix}AB&0\\B&0\end{pmatrix}\begin{pmatrix}I&A\\0&I\end{pmatrix}=\begin{pmatrix}AB&ABA\\B&BA\end{pmatrix}=\begin{pmatrix}I&A\\0&I\end{pmatrix}\begin{pmatrix}0&0\\B&BA\end{pmatrix}=PY." />
        <p>
          故 <TeX math="X=PYP^{-1}" />，X 与 Y <b>相似</b>，特征多项式相同。
          而两者都是分块三角形：
        </p>
        <TeX block math="\det(\lambda I-X)=\det\begin{pmatrix}\lambda I_m-AB&0\\-B&\lambda I_n\end{pmatrix}=\lambda^{n}\det(\lambda I_m-AB)," />
        <TeX block math="\det(\lambda I-Y)=\det\begin{pmatrix}\lambda I_m&0\\-B&\lambda I_n-BA\end{pmatrix}=\lambda^{m}\det(\lambda I_n-BA)." />
        <p>于是得到一个漂亮的恒等式：</p>
        <TeX block math="\lambda^{n}\det(\lambda I_m-AB)=\lambda^{m}\det(\lambda I_n-BA)." />
        <p>
          <b>解读。</b>约去公共的 <TeX math="\lambda" /> 幂后可见：
          <TeX math="AB" /> 与 <TeX math="BA" /> 的<b>非零特征值完全相同，代数重数也相同</b>；
          差别只在特征值 0 上——它在 <TeX math="AB" /> 与 <TeX math="BA" /> 中的代数重数相差{" "}
          <TeX math="|m-n|" />（大的那个矩阵多出 <TeX math="|m-n|" /> 个 0）。
          取 <TeX math="m=n" /> 就退回 (a)。
        </p>
      </>
    ),
    rubric: [
      { pts: 3, text: "先解决 A 可逆的情形：明确写出 BA = A⁻¹(AB)A 并指出相似矩阵特征多项式相同" },
      { pts: 3, text: "把结论从可逆推广到一般：说明 det(A+tI) 只有有限个零点，且两边关于 t 是多项式，无穷多点相等即恒等" },
      { pts: 2, text: "得到 det(λI−AB) = det(λI−BA)，并指出这蕴含特征值连重数都相同" },
      { pts: 2, text: "(b) 得到 λⁿdet(λI_m−AB) = λ^m det(λI_n−BA)，并正确解读：非零特征值一致、零特征值重数差 |m−n|" },
    ],
    extensions: [
      {
        kind: "陷阱",
        title: "特征多项式相同 ≠ 相似",
        body: (
          <>
            <p>本题只证了特征多项式相同。<TeX math="AB" /> 与 <TeX math="BA" /> 未必相似。取</p>
            <TeX block math="A=\begin{pmatrix}0&1&0\\0&0&0\\0&0&0\end{pmatrix},\qquad B=\begin{pmatrix}0&0&0\\0&0&1\\0&0&0\end{pmatrix}." />
            <p>直接算：</p>
            <TeX block math="AB=\begin{pmatrix}0&0&1\\0&0&0\\0&0&0\end{pmatrix}\neq 0,\qquad BA=0." />
            <p>
              两者特征多项式都是 <TeX math="\lambda^{3}" />（都幂零），但{" "}
              <TeX math="\operatorname{rank}(AB)=1\ne0=\operatorname{rank}(BA)" />，
              秩不同当然不相似——它们的 Jordan 形不一样。
            </p>
            <p>
              一个正面结论作为补充：若 A 或 B 之一<b>可逆</b>，则 <TeX math="AB" /> 与{" "}
              <TeX math="BA" /> 确实相似（证明就在解答第一行）。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "tr(AB) = tr(BA) 只是它的一阶影子",
        body: (
          <p>
            特征多项式的系数是特征值的初等对称多项式。
            本题说的是<b>全部</b> n 个系数都相等；
            只看 <TeX math="\lambda^{n-1}" /> 的系数，得到的正是{" "}
            <TeX math="\operatorname{tr}(AB)=\operatorname{tr}(BA)" />；
            只看常数项，得到 <TeX math="\det(AB)=\det(BA)" />。
            平时最常用的那两条，其实是同一个定理的头和尾。
            顺带：<TeX math="\operatorname{tr}" /> 的交换性正是它能定义在
            「相似类」上（<TeX math="\operatorname{tr}(P^{-1}AP)=\operatorname{tr}A" />）的原因。
          </p>
        ),
      },
      {
        kind: "推广",
        title: "Sylvester 行列式恒等式",
        body: (
          <>
            <p>在恒等式里取 <TeX math="\lambda=-1" /> 并整理，得到</p>
            <TeX block math="\det(I_m+AB)=\det(I_n+BA)." />
            <p>
              左边是 <TeX math="m\times m" /> 行列式，右边是 <TeX math="n\times n" />。
              当 <TeX math="m=1" /> 时它就是<b>矩阵行列式引理</b>{" "}
              <TeX math="\det(I+uv^{\mathsf T})=1+v^{\mathsf T}u" />。
            </p>
            <p>
              这条在应用里价值极高：秩为 1 或低秩的更新只需算一个小行列式。
              统计里的协方差更新、卡尔曼滤波、机器学习里的 low-rank adaptation，
              省下的计算量就来自这一步。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "为什么零特征值这么特殊",
        body: (
          <p>
            因为非零特征值对应的是「A、B 之间来回搬运不会丢失的方向」：
            若 <TeX math="ABv=\lambda v" /> 且 <TeX math="\lambda\ne0" />，
            则 <TeX math="Bv\ne0" />（否则 <TeX math="\lambda v=0" />），
            且 <TeX math="BA(Bv)=B(ABv)=\lambda(Bv)" />——
            <b>用 B 把特征向量搬过去，特征值原样保留</b>。
            这个搬运在 <TeX math="\lambda\ne0" /> 时是可逆的（用 A 搬回来），
            于是建立起两边非零特征空间的一一对应。
            但 <TeX math="\lambda=0" /> 时 <TeX math="Bv" /> 可能变成 0，
            搬运通道断了——维数不匹配的那 <TeX math="|m-n|" /> 全部堆在这里。
            <b>试试看：能否把这个「搬运」论证补成 (a) 的第三种完整证法？</b>
            （提示：它直接给出特征空间的同构，但要处理重数需要再想一层。）
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "alg-nilpotent-trace": {
    statement: (
      <>
        <p>
          设 A 是 n 阶<b>复</b>方阵，且
        </p>
        <TeX block math="\operatorname{tr}(A^{k})=0\qquad\text{对一切 }k=1,2,\dots,n\ \text{成立}." />
        <p>
          证明 A 是幂零矩阵（即 <TeX math="A^{n}=0" />）。
        </p>
      </>
    ),
    hint: (
      <p>
        上三角化之后，<TeX math="\operatorname{tr}(A^{k})" /> 就是特征值的 k 次幂和。
        于是条件变成「若干个数的 1 到 n 次幂和全为零」。
        反设有非零特征值，把重数当<b>未知数</b>——你会得到一个线性方程组，
        它的系数矩阵长得非常眼熟。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 复方阵可上三角化（Schur 或 Jordan），对角线就是特征值，故{" "}
          <TeX math="\operatorname{tr}(A^{k})=\sum_i\lambda_i^{k}" />。
        </p>
        <p>
          ② 设互不相同的<b>非零</b>特征值为 <TeX math="\lambda_1,\dots,\lambda_r" />，
          代数重数 <TeX math="m_1,\dots,m_r\ge1" />。零特征值对幂和无贡献，于是条件成为
        </p>
        <TeX block math="\sum_{i=1}^{r}m_i\lambda_i^{k}=0,\qquad k=1,2,\dots,r\ (\le n)." />
        <p>
          ③ 把它看成关于 <TeX math="(m_1,\dots,m_r)" /> 的 r 元齐次线性方程组，
          算系数行列式——会分解成「对角阵 × Vandermonde」。
        </p>
        <p>
          ④ 行列式非零 <TeX math="\Rightarrow m_i=0" />，与 <TeX math="m_i\ge1" /> 矛盾，
          故 <TeX math="r=0" />；再用 Cayley–Hamilton 收尾。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>第一步：把迹换成幂和。</b>复方阵 A 酉相似于上三角阵 T（Schur 分解），
          T 的对角线是 A 的全部特征值 <TeX math="\mu_1,\dots,\mu_n" />（按重数计）。
          <TeX math="T^{k}" /> 仍上三角、对角线为 <TeX math="\mu_i^{k}" />，而迹在相似下不变，故
        </p>
        <TeX block math="\operatorname{tr}(A^{k})=\sum_{i=1}^{n}\mu_i^{k}." />

        <p className="mt-4">
          <b>第二步：反设并列方程组。</b>反设 A 有非零特征值。
          设互不相同的非零特征值为 <TeX math="\lambda_1,\dots,\lambda_r" />（<TeX math="r\ge1" />），
          代数重数依次为 <TeX math="m_1,\dots,m_r" />，均为正整数。
          零特征值满足 <TeX math="0^{k}=0" />（<TeX math="k\ge1" />），对幂和无贡献。于是假设给出
        </p>
        <TeX block math="\sum_{i=1}^{r}m_i\lambda_i^{k}=0,\qquad k=1,2,\dots,r" />
        <p>
          （因 <TeX math="r\le n" />，这 r 个方程都在已知条件之内）。
        </p>

        <p className="mt-4">
          <b>第三步：系数行列式。</b>把 <TeX math="(m_1,\dots,m_r)" /> 看作未知量，系数矩阵为{" "}
          <TeX math="M=\big(\lambda_i^{k}\big)_{k=1,\dots,r;\ i=1,\dots,r}" />。提出每列的公因子{" "}
          <TeX math="\lambda_i" />：
        </p>
        <TeX block math="\det M=\Big(\prod_{i=1}^{r}\lambda_i\Big)\cdot\det\big(\lambda_i^{\,k-1}\big)_{k,i}=\Big(\prod_{i=1}^{r}\lambda_i\Big)\prod_{1\le i<j\le r}\big(\lambda_j-\lambda_i\big)," />
        <p>
          最后一个因子是 <b>Vandermonde 行列式</b>。由于诸 <TeX math="\lambda_i" />
          <b>非零</b>且<b>互不相同</b>，两个乘积都非零，故 <TeX math="\det M\neq0" />。
        </p>

        <p className="mt-4">
          <b>第四步：导出矛盾。</b>齐次线性方程组 <TeX math="M\,m=0" /> 的系数行列式非零，
          故只有零解 <TeX math="m_1=\cdots=m_r=0" />，与 <TeX math="m_i\ge1" /> 矛盾。
          所以 <TeX math="r=0" />，即 A 的特征值<b>全为 0</b>。
        </p>

        <p className="mt-4">
          <b>第五步：收尾。</b>特征值全为 0 意味着特征多项式为{" "}
          <TeX math="p(\lambda)=\lambda^{n}" />，由 <b>Cayley–Hamilton 定理</b>{" "}
          <TeX math="p(A)=A^{n}=0" />。故 A 幂零。<TeX math="\blacksquare" />
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "说明可上三角化（Schur/Jordan），从而 tr(Aᵏ) = Σμᵢᵏ（不能默认「显然」）" },
      { pts: 3, text: "反设 r ≥ 1，把条件整理成关于重数 (m₁,…,m_r) 的 r 元齐次线性方程组，并说明 r ≤ n 所以这些方程都可用" },
      { pts: 3, text: "算出系数行列式 = (∏λᵢ)·Vandermonde，并明确指出「非零」和「互异」两个条件各保证了哪一个因子非零" },
      { pts: 2, text: "由行列式非零得 mᵢ = 0，与 mᵢ ≥ 1 矛盾，从而全部特征值为 0" },
      { pts: 2, text: "用 Cayley–Hamilton（或 Jordan 形）从「特征值全 0」推到 Aⁿ = 0" },
    ],
    extensions: [
      {
        kind: "反问",
        title: "换个域就不对了：特征 p 上的反例",
        body: (
          <>
            <p>
              在特征为 p 的域 <TeX math="\mathbb F_p" /> 上取 <TeX math="A=I_p" />（p 阶单位阵）。则
            </p>
            <TeX block math="\operatorname{tr}(A^{k})=\underbrace{1+1+\cdots+1}_{p\ \text{个}}=p=0\quad\text{在 }\mathbb F_p\text{ 中}," />
            <p>
              对一切 k 成立。但 <TeX math="A=I" /> 显然<b>不</b>幂零。
            </p>
            <p>
              为什么证明会垮？<b>重数 <TeX math="m_i" /> 是整数，
              而在特征 p 的域里「<TeX math="m_i=0" />」不再意味着重数为零</b>——
              它只说明 <TeX math="p\mid m_i" />。
              凡是用到「把重数当域中元素、由它为零推出它真为零」的论证，
              都默认了域的特征为 0（或至少大于 n）。
              这类「特征 p 反例」是抽象代数考试的常客，值得专门收集。
            </p>
          </>
        ),
      },
      {
        kind: "多解",
        title: "Newton 恒等式：把幂和翻译成特征多项式系数",
        body: (
          <>
            <p>
              记幂和 <TeX math="p_k=\sum_i\mu_i^{k}=\operatorname{tr}(A^k)" />，
              初等对称多项式 <TeX math="e_k=\sum_{i_1<\cdots<i_k}\mu_{i_1}\cdots\mu_{i_k}" />
              （它们就是特征多项式的系数，差个符号）。<b>Newton 恒等式</b>：
            </p>
            <TeX block math="k\,e_k=\sum_{j=1}^{k}(-1)^{j-1}e_{k-j}\,p_j." />
            <p>
              由 <TeX math="p_1=\cdots=p_n=0" /> 递推立得 <TeX math="e_1=\cdots=e_n=0" />，
              故特征多项式 <TeX math="=\lambda^{n}" />，再由 Cayley–Hamilton 收尾。
            </p>
            <p>
              这个证法更短，而且把上一条反问的原因<b>直接暴露在公式里</b>：
              递推要除以左边那个 k，特征 p 的域里 <TeX math="k=p" /> 时除不动。
              两种证法各有各的教益。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "条件能放宽到什么程度",
        body: (
          <p>
            条件只需对 <TeX math="k=1,\dots,n" /> 成立（证明里其实只用到 <TeX math="k\le r\le n" />）。
            反过来，只知道 <TeX math="\operatorname{tr}(A)=0" /> 什么也推不出——
            任何迹为零的矩阵都满足，比如 <TeX math="\operatorname{diag}(1,-1)" />，它可逆。
            甚至 <TeX math="\operatorname{tr}(A)=\operatorname{tr}(A^{2})=0" /> 也不够：
            取特征值 <TeX math="1,\omega,\omega^{2}" />（三次单位根），
            <TeX math="p_1=p_2=0" /> 但 <TeX math="p_3=3\ne0" />，A 可逆。
            <b>必须一路查到 n 次</b>——这就是 Vandermonde 需要 r 个方程的原因。
          </p>
        ),
      },
      {
        kind: "推广",
        title: "「矩确定分布」：同一个思想的极限版本",
        body: (
          <p>
            本题的内核是：<b>特征值的全部幂和确定了特征值本身</b>。
            把「n 个特征值」换成「谱的极限分布」，把「幂和」换成「矩」，
            就得到随机矩阵理论的<b>矩方法</b>：
            证明 <TeX math="n\times n" /> 随机矩阵的经验谱分布收敛到半圆律，
            做法正是算出 <TeX math="\frac1n\mathbb E\operatorname{tr}(A^{k})" /> 的极限
            （它数的是长度为 k 的闭路径数，落到 Catalan 数上），
            再引用「矩确定测度」的唯一性定理。
            概率论里的矩方法（Carleman 条件）与本题的 Vandermonde，
            是同一句话在有限维和无穷维的两个版本。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "alg-jordan-form": {
    statement: (
      <>
        <p>设</p>
        <TeX block math="A=\begin{pmatrix}3&-1&1\\ 1&1&-1\\ 0&0&2\end{pmatrix}." />
        <p>
          <b>(a)</b> 求 A 的特征多项式与全部特征值（含代数重数）。
        </p>
        <p>
          <b>(b)</b> 求特征值的几何重数，判断 A 是否可对角化，并写出 A 的 Jordan 标准形。
        </p>
        <p>
          <b>(c)</b> 记 <TeX math="N=A-2I" />。求 <TeX math="A^{k}" /> 的显式表达式，
          并说明 <TeX math="A^{k}" /> 的元素关于 k 的增长阶。
        </p>
      </>
    ),
    hint: (
      <p>
        第三行是 <TeX math="(0,0,2)" />，行列式可以直接按它展开。
        算出特征值后，<b>几何重数 = <TeX math="n-\operatorname{rank}(A-\lambda I)" /></b>——
        这一步决定了 Jordan 块的<b>个数</b>。
        (c) 里 <TeX math="A=2I+N" /> 且 <TeX math="2I" /> 与 N 可交换，二项式定理可以放心用。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 按第三行展开算 <TeX math="\det(\lambda I-A)" />，会得到一个完全立方。
        </p>
        <p>
          ② 算 <TeX math="\operatorname{rank}(A-2I)" />，用{" "}
          <TeX math="n-\operatorname{rank}" /> 得几何重数 = Jordan 块的个数；
          块的个数与总维数一起就唯一确定了这个 <TeX math="3\times3" /> 的 Jordan 形。
        </p>
        <p>
          ③ 验证 <TeX math="N^{2}\ne0" />、<TeX math="N^{3}=0" />（与结论自洽）。
        </p>
        <p>
          ④ 二项式展开 <TeX math="(2I+N)^{k}" />，因 <TeX math="N^{3}=0" /> 只剩三项。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a)</b> 按第三行展开：
        </p>
        <TeX block math="\det(\lambda I-A)=\begin{vmatrix}\lambda-3&1&-1\\ -1&\lambda-1&1\\ 0&0&\lambda-2\end{vmatrix}=(\lambda-2)\begin{vmatrix}\lambda-3&1\\ -1&\lambda-1\end{vmatrix}." />
        <TeX block math="\begin{vmatrix}\lambda-3&1\\ -1&\lambda-1\end{vmatrix}=(\lambda-3)(\lambda-1)+1=\lambda^{2}-4\lambda+4=(\lambda-2)^{2}." />
        <p>故</p>
        <TeX block math="\det(\lambda I-A)=(\lambda-2)^{3}." />
        <p>
          唯一特征值 <TeX math="\lambda=2" />，代数重数 3。
        </p>

        <p className="mt-5">
          <b>(b)</b>
        </p>
        <TeX block math="N:=A-2I=\begin{pmatrix}1&-1&1\\ 1&-1&-1\\ 0&0&0\end{pmatrix}." />
        <p>
          前两行不成比例（<TeX math="r_1-r_2=(0,0,2)\ne0" />），第三行为零，故{" "}
          <TeX math="\operatorname{rank}N=2" />。于是几何重数
        </p>
        <TeX block math="\dim\ker(A-2I)=3-\operatorname{rank}(A-2I)=3-2=1." />
        <p>
          几何重数 1 <TeX math="<" /> 代数重数 3，故 A <b>不可对角化</b>。
          Jordan 块的个数 = 几何重数 = 1，而总阶数为 3，因此只能是<b>一个 3 阶块</b>：
        </p>
        <TeX block math="J=\begin{pmatrix}2&1&0\\ 0&2&1\\ 0&0&2\end{pmatrix}=J_3(2)." />

        <p className="mt-5">
          <b>(c)</b> 先算 N 的幂：
        </p>
        <TeX block math="N^{2}=\begin{pmatrix}0&0&2\\ 0&0&2\\ 0&0&0\end{pmatrix}\neq0,\qquad N^{3}=N^{2}N=0." />
        <p>
          （与 <TeX math="J_3(2)" /> 的结论一致：3 阶块对应幂零指数恰为 3。）
        </p>
        <p>
          由于 <TeX math="2I" /> 与 N 可交换，二项式定理适用，且 <TeX math="N^{j}=0\ (j\ge3)" />：
        </p>
        <TeX block math="A^{k}=(2I+N)^{k}=\sum_{j=0}^{k}\binom kj 2^{k-j}N^{j}=2^{k}I+k\,2^{k-1}N+\frac{k(k-1)}{2}\,2^{k-2}N^{2}." />
        <p>代入具体矩阵（<TeX math="k\ge2" />）：</p>
        <TeX block math="A^{k}=2^{k-2}\begin{pmatrix}4+2k&-2k&2k+k(k-1)\\[2pt] 2k&4-2k&-2k+k(k-1)\\[2pt] 0&0&4\end{pmatrix}." />
        <p>
          <b>增长阶。</b>最高次项来自 <TeX math="N^{2}" /> 那一项，系数是{" "}
          <TeX math="\frac{k(k-1)}{2}2^{k-2}" />，故
        </p>
        <TeX block math="\|A^{k}\|=\Theta\big(k^{2}\,2^{k}\big)." />
        <p>
          即：<b>指数因子 <TeX math="2^{k}" /> 由特征值给出，多项式因子 <TeX math="k^{2}" />{" "}
          由 Jordan 块的大小给出</b>——s 阶块贡献 <TeX math="k^{s-1}" />。
          本题 <TeX math="s=3" />，所以是 <TeX math="k^{2}" />。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "正确算出特征多项式 (λ−2)³（按第三行展开或其他正确方法）" },
      { pts: 2, text: "算出 rank(A−2I) = 2，并由 n − rank 得几何重数 = 1" },
      { pts: 2, text: "判定不可对角化，并说明「块数 = 几何重数、总阶 = 3」如何唯一确定 Jordan 形 J₃(2)" },
      { pts: 2, text: "用 A = 2I + N 与 N³ = 0 做二项式展开，写出 Aᵏ 的三项表达式（并说明可交换才能用二项式）" },
      { pts: 2, text: "指出增长阶为 k²·2ᵏ，并解释多项式因子的次数 = 块长 − 1" },
    ],
    extensions: [
      {
        kind: "陷阱",
        title: "两个重数别搞混",
        body: (
          <>
            <p>
              <b>代数重数</b> = 特征多项式中 <TeX math="(\lambda-\lambda_0)" /> 的次数；
              <b>几何重数</b> = <TeX math="\dim\ker(A-\lambda_0I)=n-\operatorname{rank}(A-\lambda_0I)" />。
              永远有「几何 <TeX math="\le" /> 代数」，而
            </p>
            <TeX block math="A\ \text{可对角化}\iff \text{每个特征值的两个重数都相等}." />
            <p>
              更细的信息：<b>几何重数 = 该特征值的 Jordan 块个数</b>，
              <b>代数重数 = 这些块的阶数之和</b>。
              本题里 <TeX math="1" /> 个块、总阶 3，所以块长只能是 3。
              但要注意：一般情形下这两个数<b>不足以</b>确定 Jordan 形——
              比如代数重数 4、几何重数 2，块型可能是 <TeX math="3+1" /> 也可能是{" "}
              <TeX math="2+2" />，这时必须再算 <TeX math="\operatorname{rank}(A-\lambda I)^{2}" /> 才能区分。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "为什么微分方程里会冒出 t·eᵗ",
        body: (
          <>
            <p>
              解 <TeX math="\dot x=Ax" /> 得 <TeX math="x(t)=e^{At}x_0" />，而同样地
            </p>
            <TeX block math="e^{At}=e^{\lambda t}\Big(I+tN+\frac{t^{2}}{2}N^{2}+\cdots\Big)." />
            <p>
              于是重根 <TeX math="\lambda" /> 对应的解里会出现{" "}
              <TeX math="e^{\lambda t},\ te^{\lambda t},\ t^{2}e^{\lambda t},\dots" />，
              <b>最高次数正好是 Jordan 块长减一</b>。
              常微分方程课上「重根要乘 t」这条口诀，背后就是 Jordan 形。
            </p>
            <p>
              线性递推数列（如 Fibonacci）也完全一样：
              特征方程有重根时通项里会出现 <TeX math="n\cdot r^{n}" />。
              连续和离散，同一个矩阵结构。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "谱半径等于 1 的时候，结构才开始要紧",
        body: (
          <>
            <p>关于 <TeX math="A^{k}" /> 的渐近，有一条干净的判据：</p>
            <TeX block math="A^{k}\to0\iff \rho(A)<1\quad(\rho=\text{谱半径})," />
            <p>
              这时 Jordan 结构<b>无关紧要</b>——多项式因子打不过指数衰减。
            </p>
            <p>
              但 <TeX math="\rho(A)=1" /> 时结构就致命了：
              <TeX math="A^{k}" /> 有界 <TeX math="\iff" /> 模为 1 的特征值全是<b>半单</b>的
              （对应 1 阶 Jordan 块）。差一点就发散。
            </p>
            <p>
              这正是马尔可夫链理论的核心：转移矩阵的谱半径恒为 1（特征值 1 对应平稳分布），
              链收敛的速率由<b>第二大特征值模</b> <TeX math="|\lambda_2|" /> 决定；
              若 <TeX math="\lambda_2" /> 带一个 s 阶 Jordan 块，
              收敛速度就要慢一个 <TeX math="k^{s-1}" /> 的因子。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "自己造一个需要算二次幂的例子",
        body: (
          <p>
            构造一个 <TeX math="4\times4" /> 矩阵，特征值只有 <TeX math="\lambda=1" />，
            代数重数 4、几何重数 2。此时块型可能是 <TeX math="3+1" /> 或 <TeX math="2+2" />，
            光看这两个重数区分不了。
            请验证：<b><TeX math="\operatorname{rank}(A-I)^{2}=1" /> 对应 <TeX math="3+1" />，
            <TeX math="\operatorname{rank}(A-I)^{2}=0" /> 对应 <TeX math="2+2" /></b>。
            一般规律是：块长分布由数列{" "}
            <TeX math="r_j=\operatorname{rank}(A-\lambda I)^{j}" /> 的二阶差分完全决定，
            <TeX math="r_{j-1}-2r_j+r_{j+1}" /> 正是长度恰为 j 的块的个数。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "alg-least-squares": {
    statement: (
      <>
        <p>
          设 A 是 <TeX math="m\times n" /> 实矩阵，<TeX math="b\in\mathbb R^{m}" />，
          考虑最小二乘问题 <TeX math="\min_{x\in\mathbb R^{n}}\|Ax-b\|_2" />。
        </p>
        <p>
          <b>(a)</b> 用正交投影证明：<TeX math="x^{*}" /> 是最小值点{" "}
          <TeX math="\iff A^{\mathsf T}Ax^{*}=A^{\mathsf T}b" />（法方程）。
        </p>
        <p>
          <b>(b)</b> 证明法方程<b>总有解</b>——即使 <TeX math="Ax=b" /> 无解、
          即使 A 的列线性相关。
        </p>
        <p>
          <b>(c)</b> 证明 <TeX math="\operatorname{rank}(A)=n\iff A^{\mathsf T}A" /> 可逆{" "}
          <TeX math="\iff" /> 最小值点唯一，此时{" "}
          <TeX math="x^{*}=(A^{\mathsf T}A)^{-1}A^{\mathsf T}b" />。
        </p>
      </>
    ),
    hint: (
      <p>
        <TeX math="Ax" /> 跑遍的正是<b>列空间</b> <TeX math="\operatorname{Col}(A)" />。
        所以问题变成：在一个子空间里找离 b 最近的点。答案当然是<b>垂足</b>——
        而「垂」这个字翻译成矩阵语言，就是 <TeX math="A^{\mathsf T}(\text{残差})=0" />。
        (b) 的关键是一个漂亮的小引理：<TeX math="N(A^{\mathsf T}A)=N(A)" />。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① (a) 记 <TeX math="p=\operatorname{proj}_{\operatorname{Col}A}b" />。
          对任意 x 做<b>勾股分解</b>
        </p>
        <TeX block math="\|b-Ax\|^{2}=\|b-p\|^{2}+\|p-Ax\|^{2}," />
        <p>
          （因为 <TeX math="b-p\perp\operatorname{Col}A" /> 而 <TeX math="p-Ax\in\operatorname{Col}A" />）。
          于是最小 <TeX math="\iff Ax=p\iff b-Ax\perp\operatorname{Col}A\iff A^{\mathsf T}(b-Ax)=0" />。
        </p>
        <p>
          ② (b) 证 <TeX math="N(A^{\mathsf T}A)=N(A)" />（用{" "}
          <TeX math="x^{\mathsf T}A^{\mathsf T}Ax=\|Ax\|^{2}" />），
          从而 <TeX math="\operatorname{rank}(A^{\mathsf T}A)=\operatorname{rank}(A)=\operatorname{rank}(A^{\mathsf T})" />，
          再由 <TeX math="\operatorname{Col}(A^{\mathsf T}A)\subseteq\operatorname{Col}(A^{\mathsf T})" /> 与维数相等得两者<b>相等</b>。
        </p>
        <p>
          ③ (c) 三个条件全部归结到 <TeX math="N(A)=\{0\}" />。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>(a)</b> 记 <TeX math="V=\operatorname{Col}(A)\subseteq\mathbb R^{m}" />，
          <TeX math="p" /> 为 b 在 V 上的正交投影，即 <TeX math="p\in V" /> 且{" "}
          <TeX math="b-p\perp V" />。对任意 <TeX math="x\in\mathbb R^{n}" />，
          <TeX math="Ax\in V" />，故 <TeX math="p-Ax\in V" />，与 <TeX math="b-p" /> 正交。由勾股定理
        </p>
        <TeX block math="\|b-Ax\|^{2}=\|(b-p)+(p-Ax)\|^{2}=\|b-p\|^{2}+\|p-Ax\|^{2}\ \ge\ \|b-p\|^{2}," />
        <p>
          等号成立 <TeX math="\iff Ax=p" />。所以
        </p>
        <TeX block math="x^{*}\ \text{是最小值点}\iff Ax^{*}=p\iff b-Ax^{*}\perp\operatorname{Col}(A)." />
        <p>
          而「<TeX math="v\perp\operatorname{Col}(A)" />」<TeX math="\iff" /> v 与 A 的每一列正交{" "}
          <TeX math="\iff A^{\mathsf T}v=0" />。取 <TeX math="v=b-Ax^{*}" /> 得
        </p>
        <TeX block math="A^{\mathsf T}(b-Ax^{*})=0\iff A^{\mathsf T}Ax^{*}=A^{\mathsf T}b.\qquad\blacksquare" />

        <p className="mt-5">
          <b>(b) 引理：</b><TeX math="N(A^{\mathsf T}A)=N(A)" />。
        </p>
        <p>
          「<TeX math="\supseteq" />」显然。「<TeX math="\subseteq" />」：设{" "}
          <TeX math="A^{\mathsf T}Ax=0" />，两边左乘 <TeX math="x^{\mathsf T}" />：
        </p>
        <TeX block math="0=x^{\mathsf T}A^{\mathsf T}Ax=(Ax)^{\mathsf T}(Ax)=\|Ax\|^{2}\ \Longrightarrow\ Ax=0." />
        <p>
          （这一步<b>只在实数域</b>成立——复数域要换成 <TeX math="A^{*}A" />。）
        </p>
        <p>由秩–零化度定理，</p>
        <TeX block math="\operatorname{rank}(A^{\mathsf T}A)=n-\dim N(A^{\mathsf T}A)=n-\dim N(A)=\operatorname{rank}(A)=\operatorname{rank}(A^{\mathsf T})." />
        <p>
          又显然 <TeX math="\operatorname{Col}(A^{\mathsf T}A)\subseteq\operatorname{Col}(A^{\mathsf T})" />，
          二者维数相等，故
        </p>
        <TeX block math="\operatorname{Col}(A^{\mathsf T}A)=\operatorname{Col}(A^{\mathsf T})\ni A^{\mathsf T}b." />
        <p>
          即 <TeX math="A^{\mathsf T}b" /> 一定落在 <TeX math="A^{\mathsf T}A" /> 的列空间里，
          法方程<b>必有解</b>。<TeX math="\blacksquare" />
        </p>
        <p className="text-zinc-500">
          几何上这是显然的：投影点 p 一定存在，而 <TeX math="p\in\operatorname{Col}(A)" />{" "}
          意味着一定有 x 使 <TeX math="Ax=p" />。上面只是把这句话翻译成了矩阵语言。
        </p>

        <p className="mt-5">
          <b>(c)</b> 由引理，
        </p>
        <TeX block math="A^{\mathsf T}A\ \text{可逆}\iff N(A^{\mathsf T}A)=\{0\}\iff N(A)=\{0\}\iff \operatorname{rank}(A)=n." />
        <p>
          又由 (a)，最小值点集 <TeX math="=\{x:A^{\mathsf T}Ax=A^{\mathsf T}b\}" />，
          它是一个仿射子空间，唯一 <TeX math="\iff N(A^{\mathsf T}A)=\{0\}" />，
          与上面两条等价。此时
        </p>
        <TeX block math="x^{*}=(A^{\mathsf T}A)^{-1}A^{\mathsf T}b,\qquad p=Ax^{*}=\underbrace{A(A^{\mathsf T}A)^{-1}A^{\mathsf T}}_{=:P}\,b." />
        <p>
          容易验证 <TeX math="P^{2}=P" />、<TeX math="P^{\mathsf T}=P" />——它正是到{" "}
          <TeX math="\operatorname{Col}(A)" /> 的正交投影矩阵，
          回头印证了 (a) 的几何图像。
        </p>
      </>
    ),
    rubric: [
      { pts: 3, text: "(a) 写出勾股分解 ‖b−Ax‖² = ‖b−p‖² + ‖p−Ax‖²，并说清 b−p ⊥ Col(A) 与 p−Ax ∈ Col(A)" },
      { pts: 2, text: "(a) 把「残差 ⊥ 列空间」正确翻译成 Aᵀ(b−Ax) = 0" },
      { pts: 3, text: "(b) 证明引理 N(AᵀA) = N(A)（关键一步是 xᵀAᵀAx = ‖Ax‖²），并由维数推出 Col(AᵀA) = Col(Aᵀ)" },
      { pts: 2, text: "(c) 由引理串起三个等价条件，并写出唯一解与投影矩阵的公式" },
    ],
    extensions: [
      {
        kind: "陷阱",
        title: "理论上对，数值上千万别这么算",
        body: (
          <>
            <p>
              法方程在纸上完美，在计算机上是个坑：
            </p>
            <TeX block math="\operatorname{cond}_2(A^{\mathsf T}A)=\operatorname{cond}_2(A)^{2}." />
            <p>
              条件数<b>平方</b>了。A 的条件数是 <TeX math="10^{8}" /> 的话
              （工程里很常见），<TeX math="A^{\mathsf T}A" /> 就是 <TeX math="10^{16}" />——
              双精度的有效位数正好被吃光，结果全是噪声。
            </p>
            <p>
              实践中一律用 <b>QR 分解</b>（<TeX math="A=QR" />，解 <TeX math="Rx=Q^{\mathsf T}b" />，
              条件数不平方）或 <b>SVD</b>（最稳，还能处理秩亏）。
              「数学上等价」和「数值上等价」是两回事——这是数值线性代数的第一课。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "加一个正则项，两个毛病一起治",
        body: (
          <>
            <p>考虑</p>
            <TeX block math="\min_x\ \|Ax-b\|^{2}+\mu\|x\|^{2}\quad(\mu>0)\ \Longrightarrow\ (A^{\mathsf T}A+\mu I)x=A^{\mathsf T}b." />
            <p>
              <TeX math="A^{\mathsf T}A" /> 半正定，加上 <TeX math="\mu I" /> 后
              <b>严格正定，必可逆</b>。于是：
              解不唯一的问题没了，条件数也被压下来了
              （<TeX math="\operatorname{cond}\le(\sigma_{\max}^2+\mu)/\mu" />）。
            </p>
            <p>
              统计里这叫<b>岭回归</b>，反问题里叫 <b>Tikhonov 正则化</b>，
              机器学习里叫 <b>weight decay</b>——三个名字，一个式子。
              代价是引入了偏差：<TeX math="\mu" /> 越大越稳定，也越偏离真解。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "列不满秩时，挑哪一个解",
        body: (
          <p>
            <TeX math="\operatorname{rank}(A)<n" /> 时最小值点是一整个仿射子空间{" "}
            <TeX math="x^{*}+N(A)" />。习惯上挑<b>范数最小</b>的那一个，
            它由 <b>Moore–Penrose 伪逆</b>给出：<TeX math="x^{\dagger}=A^{+}b" />。
            用 SVD <TeX math="A=U\Sigma V^{\mathsf T}" /> 写出来就是
            「把非零奇异值取倒数，零奇异值仍留零」：
            <TeX math="A^{+}=V\Sigma^{+}U^{\mathsf T}" />。
            这个「取倒数但跳过零」的动作，同时解决了「无解」和「多解」两种病——
            前者靠投影，后者靠取最小范数。伪逆是最小二乘故事的完整结局。
          </p>
        ),
      },
      {
        kind: "反问",
        title: "凭什么是 2-范数",
        body: (
          <>
            <p>
              换成 <TeX math="\min\|Ax-b\|_1" />（最小绝对偏差）会怎样？
              <b>没有法方程，也没有闭形式解</b>——只能用线性规划迭代求。
              原因很实在：<TeX math="\ell_1" /> 的单位球是个菱形，不是圆，
              「投影」不再是线性运算，勾股分解那一步彻底失效。
            </p>
            <p>
              更深一层：<TeX math="\ell_p" /> 范数里<b>只有 <TeX math="p=2" /> 来自内积</b>。
              由平行四边形恒等式
            </p>
            <TeX block math="\|u+v\|^{2}+\|u-v\|^{2}=2\|u\|^{2}+2\|v\|^{2}" />
            <p>
              可以判定一个范数是否由内积诱导，而这条恒等式对 <TeX math="p\ne2" /> 全部失效。
              没有内积就没有「正交」，没有正交就没有投影，没有投影就没有法方程。
              最小二乘的整套优美结构，是 2-范数<b>独享</b>的。
            </p>
            <p>
              代价也很明确：2-范数对<b>离群点</b>极度敏感（误差平方后被放大），
              这正是稳健统计要退回 <TeX math="\ell_1" /> 或 Huber 损失的原因——
              放弃闭形式，换取抗污染能力。
            </p>
          </>
        ),
      },
    ],
  },
};

export default BODIES;
