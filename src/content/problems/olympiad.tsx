import { TeX } from "../../components/ui/TeX";
import type { ProblemBody } from "../../lib/problems";

/**
 * 竞赛真题 题库正文。
 * key 必须与 index.ts 里 PROBLEMS 的 id 一一对应。
 */
const BODIES: Record<string, ProblemBody> = {
  // ══════════════════════════════════════════════════
  "imo-1988-p6": {
    statement: (
      <>
        <p>
          设 <TeX math="a,b" /> 是正整数，且 <TeX math="ab+1" /> 整除{" "}
          <TeX math="a^{2}+b^{2}" />。证明
        </p>
        <TeX block math="\frac{a^{2}+b^{2}}{ab+1}" />
        <p>是一个完全平方数。</p>
        <p className="text-zinc-500 text-sm">
          （这道题当年是 IMO 史上最著名的难题之一：出题组里没人在四小时内做出来，
          仍被放进了试卷，最终只有 11 名选手完整解出。）
        </p>
      </>
    ),
    hint: (
      <p>
        令商为 k，条件就成了一个<b>二元二次方程</b>{" "}
        <TeX math="a^{2}+b^{2}=k(ab+1)" />。
        固定 k，把它当作关于 a 的<b>一元</b>二次方程——韦达定理会送你<b>另一个根</b>。
        然后问自己：能不能从一个解造出一个「更小」的解？
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 反设结论不成立：存在正整数解 <TeX math="(a,b)" /> 使{" "}
          <TeX math="k=\frac{a^2+b^2}{ab+1}" /> 不是完全平方。固定这个 k，
          在<b>所有</b>满足 <TeX math="a^{2}+b^{2}=k(ab+1)" /> 的正整数解中取 <TeX math="a+b" />{" "}
          最小的一组，不妨设 <TeX math="a\ge b" />。（<b>极端原理</b>）
        </p>
        <p>
          ② 视 a 为方程 <TeX math="x^{2}-kbx+(b^{2}-k)=0" /> 的一个根。
          由韦达定理，另一根 <TeX math="a'=kb-a=\frac{b^{2}-k}{a}" />。
          第一个表达式说明 <TeX math="a'" /> 是<b>整数</b>。
        </p>
        <p>
          ③ 证 <TeX math="a'\ge0" />：反设 <TeX math="a'\le-1" /> 代入方程，
          左边每一项都非负且至少有一项为正，矛盾。
        </p>
        <p>
          ④ 若 <TeX math="a'>0" />，则 <TeX math="(a',b)" /> 也是解，
          且由 <TeX math="a'=\frac{b^{2}-k}{a}<\frac{b^2}{a}\le a" /> 得{" "}
          <TeX math="a'+b<a+b" />——与最小性矛盾。
        </p>
        <p>
          ⑤ 所以只能 <TeX math="a'=0" />，代回方程直接读出 <TeX math="k=b^{2}" />。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          设 <TeX math="k=\dfrac{a^{2}+b^{2}}{ab+1}" /> 是正整数，即
        </p>
        <TeX block math="a^{2}+b^{2}=k(ab+1).\tag{$\ast$}" />
        <p>
          <b>第一步（极端原理）。</b>固定 k，考虑集合
        </p>
        <TeX block math="S_k=\{(a,b)\in\mathbb Z_{>0}^{2}:\ a^{2}+b^{2}=k(ab+1)\}." />
        <p>
          设 <TeX math="S_k\neq\varnothing" />。由于 <TeX math="a+b" /> 取值于正整数集，
          由良序性可取 <TeX math="(a,b)\in S_k" /> 使 <TeX math="a+b" /> <b>最小</b>；
          由对称性不妨设 <TeX math="a\ge b\ge1" />。
        </p>

        <p className="mt-4">
          <b>第二步（Vieta 跳跃）。</b>把 <TeX math="(\ast)" /> 看成关于 x 的二次方程
        </p>
        <TeX block math="x^{2}-(kb)\,x+(b^{2}-k)=0,\tag{$\ast\ast$}" />
        <p>
          <TeX math="x=a" /> 是它的一个根。设另一根为 <TeX math="a'" />，由韦达定理
        </p>
        <TeX block math="a+a'=kb,\qquad a\,a'=b^{2}-k." />
        <p>
          由第一式 <TeX math="a'=kb-a\in\mathbb Z" />（<b>整数</b>，因为 k、a、b 都是整数）；
          由第二式 <TeX math="a'=\dfrac{b^{2}-k}{a}" />。
        </p>

        <p className="mt-4">
          <b>第三步（<TeX math="a'\ge0" />）。</b>反设 <TeX math="a'\le-1" />。把 <TeX math="a'" />{" "}
          代入 <TeX math="(\ast\ast)" />：
        </p>
        <TeX block math="0=a'^{2}-kb\,a'+b^{2}-k\ \ge\ 1+kb+b^{2}-k=1+b^{2}+k(b-1)\ \ge\ 1+b^{2}>0," />
        <p>
          （用了 <TeX math="a'^2\ge1" />、<TeX math="-kba'=kb(-a')\ge kb" />、
          <TeX math="b\ge1" />、<TeX math="k>0" />），矛盾。故 <TeX math="a'\ge0" />。
        </p>

        <p className="mt-4">
          <b>第四步（排除 <TeX math="a'>0" />）。</b>若 <TeX math="a'>0" />，
          则 <TeX math="(a',b)" /> 也是 <TeX math="(\ast)" /> 的正整数解，即{" "}
          <TeX math="(a',b)\in S_k" />。但由 <TeX math="k\ge1" /> 与 <TeX math="b\le a" />，
        </p>
        <TeX block math="a'=\frac{b^{2}-k}{a}<\frac{b^{2}}{a}\le\frac{a^{2}}{a}=a," />
        <p>
          于是 <TeX math="a'+b<a+b" />，与 <TeX math="a+b" /> 的最小性矛盾。
        </p>

        <p className="mt-4">
          <b>第五步（收尾）。</b>综上只能 <TeX math="a'=0" />。代入{" "}
          <TeX math="a\,a'=b^{2}-k" /> 得
        </p>
        <TeX block math="0=b^{2}-k\quad\Longrightarrow\quad k=b^{2}." />
        <p>
          即 k 是完全平方数。<TeX math="\blacksquare" />
        </p>
        <p className="text-zinc-500">
          验算：取 <TeX math="b=n,\ a=n^{3}" />，则{" "}
          <TeX math="\frac{n^{6}+n^{2}}{n^{4}+1}=\frac{n^{2}(n^{4}+1)}{n^{4}+1}=n^{2}" />。
          所以每个完全平方数都<b>确实</b>取得到，结论是紧的。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "设商为 k，把条件写成二元二次方程 a² + b² = k(ab+1)" },
      { pts: 2, text: "用极端原理：在固定 k 的全体正整数解中取 a+b 最小者，并 WLOG a ≥ b" },
      { pts: 3, text: "把 a 看成 x² − kbx + (b²−k) = 0 的根，用韦达定理得另一根 a′ = kb − a = (b²−k)/a，并说明 a′ 是整数" },
      { pts: 3, text: "证明 a′ ≥ 0（反设 a′ ≤ −1 代入方程，逐项估计导出「正数 = 0」的矛盾）" },
      { pts: 3, text: "证明若 a′ > 0 则 a′ < a，从而 a′+b < a+b 与最小性矛盾（这里必须用到 b ≤ a）" },
      { pts: 2, text: "由 a′ = 0 代回得 k = b²，完成证明" },
    ],
    extensions: [
      {
        kind: "推广",
        title: "解的全貌：一条向上爬的梯子",
        body: (
          <>
            <p>
              第五步的验算给出了「梯子的最低一级」<TeX math="(n,n^{3})" />
              （对应 <TeX math="k=n^{2}" />）。把 Vieta 跳跃<b>反过来用</b>（往大里跳），
              从 <TeX math="(a,b)" /> 得到 <TeX math="(kb-a,\ b)" /> 再交换，
              就能沿着这条链一路爬上去：
            </p>
            <TeX block math="(n,\,n^{3})\ \to\ (n^{3},\,n^{5}-n)\ \to\ (n^{5}-n,\ \dots)\ \to\ \cdots" />
            <p>
              于是 <TeX math="k=n^{2}" /> 的全部正整数解恰好构成这一条链——
              本题的证明其实同时给出了<b>解的完整分类</b>，不只是「是完全平方」这一句。
              好的证明常常比题目要的更多，做完题不妨多问一句「我顺带证出了什么」。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "同一把钥匙开的另一把锁",
        body: (
          <>
            <p>
              IMO 2007 第 5 题：设 a、b 是正整数，若 <TeX math="4ab-1" /> 整除{" "}
              <TeX math="(4a^{2}-1)^{2}" />，证明 <TeX math="a=b" />。
            </p>
            <p>
              手法完全一样：反设 <TeX math="a\ne b" /> 的解存在，取某个量最小的一组，
              构造 Vieta 跳跃降下去。<b>凡是出现「对称的二元丢番图条件 + 要证某种刚性」</b>
              的题，先试 Vieta 跳跃。
            </p>
            <p>
              练手建议：先自己把 IMO 2007 P5 的方程整理成一个关于 a 的二次式，
              看看另一根长什么样。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "「取最小的那个」凭什么总能奏效",
        body: (
          <p>
            靠的是正整数集的<b>良序性</b>：任何非空的正整数集合都有最小元。
            于是「从任一解造出更小的解」就直接导致矛盾——
            因为不可能有无穷下降的正整数序列。
            这正是<b>费马的无穷递降法</b>，他用它证明了{" "}
            <TeX math="x^{4}+y^{4}=z^{4}" /> 无正整数解。
            换个域就完全失效：有理数、实数里都有无穷下降的正序列，
            所以这一招是<b>整数独有</b>的武器。
            凡是看到「正整数」三个字，就该把它放进候选工具箱。
          </p>
        ),
      },
      {
        kind: "陷阱",
        title: "第三步和第四步都不能省",
        body: (
          <p>
            很多人写到「另一根 <TeX math="a'=kb-a" /> 是整数，且 <TeX math="a'<a" />，
            与最小性矛盾」就收工了。<b>漏了两件事。</b>
            其一，必须先证 <TeX math="a'\ge0" />——否则 <TeX math="(a',b)" /> 根本不在{" "}
            <TeX math="S_k" /> 里（要求正整数解），最小性无从谈起。
            其二，<TeX math="a'=0" /> 是<b>合法</b>的出口而不是矛盾，
            恰恰是它给出了结论；如果不单独讨论，整个证明就是空的。
            这道题的分数大半就落在这两个边界情形上。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "imo-1959-p1": {
    statement: (
      <>
        <p>
          证明：对任意自然数 n，分数
        </p>
        <TeX block math="\frac{21n+4}{14n+3}" />
        <p>都是既约的（分子分母互素）。</p>
        <p className="text-zinc-500 text-sm">
          （第一届 IMO 的第一题。难度很低，但它示范的手法后面处处都要用。）
        </p>
      </>
    ),
    hint: (
      <p>
        要证两个数互素，最省事的办法是<b>造出一个整系数组合等于 1</b>：
        如果 <TeX math="d" /> 同时整除两个数，它就整除它们的任意整系数组合。
        试着消去 n。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 设 <TeX math="d=\gcd(21n+4,\ 14n+3)" />，则 d 整除二者的任意整系数组合。
        </p>
        <p>
          ② 消 n：<TeX math="21" /> 与 <TeX math="14" /> 的最小公倍数是 42，
          所以用 <TeX math="2\times(21n+4)" /> 和 <TeX math="3\times(14n+3)" /> 相减。
        </p>
        <p>③ 算出那个差，你会发现它正好是 1。</p>
      </>
    ),
    solution: (
      <>
        <p>
          设 <TeX math="d=\gcd(21n+4,\ 14n+3)" />，即 <TeX math="d\mid 21n+4" /> 且{" "}
          <TeX math="d\mid 14n+3" />。则 d 整除它们的任意整系数线性组合。取组合
        </p>
        <TeX block math="3(14n+3)-2(21n+4)=(42n+9)-(42n+8)=1." />
        <p>
          于是 <TeX math="d\mid 1" />，故 <TeX math="d=1" />。即分子分母互素，
          分数既约。<TeX math="\blacksquare" />
        </p>
        <p className="text-zinc-500">
          注意这个论证对<b>一切</b>整数 n 都成立，不需要 n 是自然数，
          也不需要分情况讨论——找到那个组合，题就结束了。
        </p>

        <p className="mt-5">
          <b>另写法（辗转相除）。</b>
        </p>
        <TeX block math="\gcd(21n+4,\,14n+3)=\gcd(7n+1,\,14n+3)=\gcd(7n+1,\,1)=1," />
        <p>
          第一步用 <TeX math="(21n+4)-(14n+3)=7n+1" />，
          第二步用 <TeX math="(14n+3)-2(7n+1)=1" />。
          辗转相除法把「找组合」这件事变成了机械流程——
          扩展欧几里得算法就是把这个过程反着回代，从而把那个组合<b>算出来</b>。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "明确目标是证 gcd(21n+4, 14n+3) = 1，并指出公因子整除任意整系数组合" },
      { pts: 3, text: "给出一个整系数线性组合等于 1（如 3(14n+3) − 2(21n+4) = 1），或完整写出辗转相除过程" },
      { pts: 1, text: "由 d | 1 得 d = 1 并作出结论（说明对一切 n 成立）" },
    ],
    extensions: [
      {
        kind: "推广",
        title: "一般的 (an+b)/(cn+d) 什么时候恒既约",
        body: (
          <>
            <p>
              设 <TeX math="e=\gcd(an+b,\ cn+d)" />。用组合消去 n：
            </p>
            <TeX block math="c(an+b)-a(cn+d)=bc-ad," />
            <p>
              故 <TeX math="e\mid ad-bc" />——这个「行列式」<TeX math="ad-bc" />{" "}
              是整个问题的关键量。
            </p>
            <p>
              本题中 <TeX math="ad-bc=21\cdot3-4\cdot14=63-56=7" />，
              所以先只能得到 <TeX math="e\mid 7" />。要排除 <TeX math="e=7" />，
              再看一步：<TeX math="21n+4\equiv 4\pmod 7" /> 永远不是 7 的倍数。
              于是 <TeX math="e=1" />。
            </p>
            <p>
              一般判据：<b><TeX math="\frac{an+b}{cn+d}" /> 对一切 n 既约{" "}
              <TeX math="\iff" /> <TeX math="ad-bc" /> 的每个素因子 p 都不能同时整除{" "}
              <TeX math="an+b" /> 与 <TeX math="cn+d" /> 的某个 n</b>。
              <TeX math="ad-bc=\pm1" /> 时自动成立（这正是模群{" "}
              <TeX math="\mathrm{SL}_2(\mathbb Z)" /> 的条件）。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "反过来问：什么时候能整除",
        body: (
          <>
            <p>
              求所有整数 n 使 <TeX math="\dfrac{n^{2}+1}{n+1}" /> 是整数。
            </p>
            <p>
              做法一样——制造一个不含 n 的余数：
            </p>
            <TeX block math="n^{2}+1=(n+1)(n-1)+2\ \Longrightarrow\ (n+1)\mid 2." />
            <p>
              故 <TeX math="n+1\in\{\pm1,\pm2\}" />，即{" "}
              <TeX math="n\in\{0,-2,1,-3\}" />。
              「<b>做带余除法，把变量赶出余数</b>」是整除类问题的第一反应。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "Bézout：这一招通向 RSA",
        body: (
          <p>
            「存在整数 u, v 使 <TeX math="ua+vb=1" />」<TeX math="\iff\gcd(a,b)=1" />——
            这就是 <b>Bézout 恒等式</b>，本题用的是它的「充分」方向。
            另一个方向（从互素<b>造出</b>组合）由扩展欧几里得算法给出，
            而它正是模逆元 <TeX math="a^{-1}\bmod m" /> 的计算方法。
            RSA 里由公钥指数 e 求私钥 d，解的就是{" "}
            <TeX math="ed\equiv1\pmod{\varphi(n)}" />，
            用的算法与本题的第二种写法逐字相同。
            IMO 的第一道题和现代密码学的基石，是同一件事。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "imo-1964-p2": {
    statement: (
      <>
        <p>
          设 <TeX math="a,b,c" /> 是某个三角形的三边长。证明
        </p>
        <TeX block math="a^{2}(b+c-a)+b^{2}(c+a-b)+c^{2}(a+b-c)\ \le\ 3abc." />
      </>
    ),
    hint: (
      <p>
        看到「三角形的三边」，第一反应应该是 <b>Ravi 换元</b>：
        令 <TeX math="a=y+z,\ b=z+x,\ c=x+y" />，
        则三角不等式恰好等价于 <TeX math="x,y,z>0" />。
        换完之后 <TeX math="b+c-a" /> 会变得极其干净。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① Ravi 换元：<TeX math="x=\frac{b+c-a}2" /> 等，则{" "}
          <TeX math="b+c-a=2x" />、<TeX math="c+a-b=2y" />、<TeX math="a+b-c=2z" />，
          且 <TeX math="x,y,z>0" />。
        </p>
        <p>
          ② 两边展开。左边是 <TeX math="2\big[x(y+z)^{2}+y(z+x)^{2}+z(x+y)^{2}\big]" />，
          右边是 <TeX math="3(x+y)(y+z)(z+x)" />。
        </p>
        <p>
          ③ 用恒等式 <TeX math="(x+y)(y+z)(z+x)=\sum_{\text{sym}}x^{2}y+2xyz" />{" "}
          把两边都写成 <TeX math="\sum_{\text{sym}}x^{2}y" /> 与 <TeX math="xyz" />{" "}
          的组合，一约，会只剩一个极简的不等式。
        </p>
        <p>④ 那个不等式是六项 AM-GM 的直接结论。</p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>第一步：Ravi 换元。</b>由三角形条件，令
        </p>
        <TeX block math="x=\frac{b+c-a}{2},\quad y=\frac{c+a-b}{2},\quad z=\frac{a+b-c}{2}," />
        <p>
          则 <TeX math="x,y,z>0" />，且 <TeX math="a=y+z,\ b=z+x,\ c=x+y" />，
          <TeX math="b+c-a=2x" /> 等。原不等式化为
        </p>
        <TeX block math="2\Big[x(y+z)^{2}+y(z+x)^{2}+z(x+y)^{2}\Big]\ \le\ 3(y+z)(z+x)(x+y).\tag{1}" />

        <p className="mt-4">
          <b>第二步：展开。</b>记{" "}
          <TeX math="\textstyle\sum_{\text{sym}}x^{2}y=x^{2}y+x^{2}z+y^{2}x+y^{2}z+z^{2}x+z^{2}y" />。左边：
        </p>
        <TeX block math="\begin{aligned}x(y+z)^{2}+y(z+x)^{2}+z(x+y)^{2}&=x(y^2+2yz+z^2)+y(z^2+2zx+x^2)+z(x^2+2xy+y^2)\\&=\sum_{\text{sym}}x^{2}y+6xyz,\end{aligned}" />
        <p>故 (1) 的左边 <TeX math="=2\sum_{\text{sym}}x^{2}y+12xyz" />。右边用恒等式</p>
        <TeX block math="(x+y)(y+z)(z+x)=\sum_{\text{sym}}x^{2}y+2xyz," />
        <p>得 (1) 的右边 <TeX math="=3\sum_{\text{sym}}x^{2}y+6xyz" />。于是 (1) 等价于</p>
        <TeX block math="2\sum_{\text{sym}}x^{2}y+12xyz\le 3\sum_{\text{sym}}x^{2}y+6xyz\iff 6xyz\le\sum_{\text{sym}}x^{2}y.\tag{2}" />

        <p className="mt-4">
          <b>第三步：AM-GM。</b>对 (2) 左端的六项用算术–几何平均：
        </p>
        <TeX block math="\frac{x^{2}y+x^{2}z+y^{2}x+y^{2}z+z^{2}x+z^{2}y}{6}\ \ge\ \sqrt[6]{x^{2}y\cdot x^{2}z\cdot y^{2}x\cdot y^{2}z\cdot z^{2}x\cdot z^{2}y}=\sqrt[6]{x^{6}y^{6}z^{6}}=xyz," />
        <p>
          即 <TeX math="\sum_{\text{sym}}x^{2}y\ge6xyz" />，正是 (2)。
          回溯即得原不等式。<TeX math="\blacksquare" />
        </p>

        <p className="mt-4">
          <b>等号条件。</b>AM-GM 取等当且仅当六项全相等，
          即 <TeX math="x=y=z" />，也就是 <TeX math="a=b=c" />——
          <b>等边三角形</b>。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "做 Ravi 换元，并明确指出 x,y,z > 0 恰恰等价于三角不等式（不能只写换元不说理由）" },
      { pts: 3, text: "正确展开左右两边，都化成 Σ_sym x²y 与 xyz 的组合" },
      { pts: 3, text: "约简得到 Σ_sym x²y ≥ 6xyz，并用六项 AM-GM 完成" },
      { pts: 2, text: "给出等号条件 x = y = z，即等边三角形" },
    ],
    extensions: [
      {
        kind: "反问",
        title: "「三角形」这个条件，其实是多余的",
        body: (
          <>
            <p>把原不等式直接展开（不换元）：</p>
            <TeX block math="3abc-\sum a^{2}(b+c-a)=a^{3}+b^{3}+c^{3}+3abc-\sum_{\text{sym}}a^{2}b." />
            <p>
              右端 <TeX math="\ge0" /> 正是 <b>Schur 不等式</b>（<TeX math="t=1" />）：
            </p>
            <TeX block math="a(a-b)(a-c)+b(b-a)(b-c)+c(c-a)(c-b)\ \ge\ 0," />
            <p>
              而 Schur 不等式对<b>一切非负实数</b> <TeX math="a,b,c" /> 成立，
              根本用不着三角形条件。
            </p>
            <p>
              所以这道 IMO 题的假设比需要的<b>强</b>。这不是出题失误——
              加上三角形条件反而给了选手一条更好走的路（Ravi + AM-GM），
              比直接证 Schur 容易得多。
            </p>
            <p>
              <b>这是个值得养成的习惯：做完题回头问一句「哪个条件我没用上」。</b>
              没用上的条件要么是路标（提示某种解法），要么说明结论可以加强。
            </p>
          </>
        ),
      },
      {
        kind: "多解",
        title: "Schur 的证法：不妨设 a ≥ b ≥ c",
        body: (
          <>
            <p>
              由对称性设 <TeX math="a\ge b\ge c\ge0" />。把 Schur 的左端配成
            </p>
            <TeX block math="(a-b)\big[a(a-c)-b(b-c)\big]+c(a-c)(b-c)." />
            <p>
              第二项显然 <TeX math="\ge0" />。第一项中 <TeX math="a-b\ge0" />，
              而 <TeX math="a(a-c)\ge b(b-c)" />（因 <TeX math="a\ge b\ge0" /> 且{" "}
              <TeX math="a-c\ge b-c\ge0" />），故也 <TeX math="\ge0" />。
            </p>
            <p>
              「<b>先排序，再配对</b>」是对称不等式的通用套路：
              一旦定下 <TeX math="a\ge b\ge c" />，每个因子的符号就都确定了。
              Schur 不能由 AM-GM 或 Cauchy 直接推出，值得单独记住。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "同一件事的另一张脸",
        body: (
          <>
            <p>另一条著名的三角形不等式是</p>
            <TeX block math="(a+b-c)(b+c-a)(c+a-b)\ \le\ abc." />
            <p>
              用 Ravi 换元它变成 <TeX math="8xyz\le(x+y)(y+z)(z+x)" />，
              而右边 <TeX math="=\sum_{\text{sym}}x^{2}y+2xyz" />，
              于是又化归到 <b>完全相同</b>的 <TeX math="\sum_{\text{sym}}x^{2}y\ge6xyz" />。
            </p>
            <p>
              两道看起来毫不相干的题，Ravi 换元之后是同一道。
              这就是好换元的价值：它不是技巧，是<b>换坐标系</b>——
              在新坐标里，三角形条件从一个约束变成了「都是正数」这句废话。
            </p>
          </>
        ),
      },
      {
        kind: "推广",
        title: "Schur 不等式的一般形式",
        body: (
          <>
            <p>对 <TeX math="a,b,c\ge0" /> 与任意 <TeX math="t>0" />：</p>
            <TeX block math="a^{t}(a-b)(a-c)+b^{t}(b-a)(b-c)+c^{t}(c-a)(c-b)\ \ge\ 0." />
            <p>
              <TeX math="t=1" /> 是本题；<TeX math="t=2" /> 给出另一条常用不等式。
              证明对每个 t 都一样：排序后配对。
            </p>
            <p>
              Schur 在竞赛不等式里的地位特殊，因为它是少数<b>不能</b>由
              AM-GM / Cauchy / 幂平均推出的基本不等式——
              它对应的是三元对称多项式锥的一个额外的面。
              见到 <TeX math="\sum a^{3}+abc" /> 形状的式子，就该想到它。
            </p>
          </>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "imo-1972-p1": {
    statement: (
      <>
        <p>
          给定十个互不相同的两位数（即 10 到 99 之间的整数）。证明：
          可以从中选出两个<b>互不相交</b>的非空子集，使得它们各自的元素之和相等。
        </p>
      </>
    ),
    hint: (
      <p>
        十个数能组成多少个非空子集？每个子集的和最大能有多大？
        把这两个数摆在一起比一比——你会发现<b>抽屉比鸽子少得多</b>。
        然后小心处理最后一步：抽屉原理给出的两个子集<b>可能相交</b>。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 数鸽子：十个数共有 <TeX math="2^{10}-1=1023" /> 个非空子集。
        </p>
        <p>
          ② 数抽屉：任一非空子集的和至少为 10，至多为十个最大两位数之和{" "}
          <TeX math="90+91+\cdots+99=945" />。故和的取值不超过{" "}
          <TeX math="945-10+1=936" /> 种。
        </p>
        <p>
          ③ <TeX math="1023>936" />，抽屉原理给出两个<b>不同</b>的非空子集 A、B 和相等。
        </p>
        <p>
          ④ <b>去掉公共元素</b>：令 <TeX math="A'=A\setminus B" />、
          <TeX math="B'=B\setminus A" />，它们不相交且和仍相等；
          再论证两者都<b>非空</b>。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>第一步：数子集。</b>设这十个数为 <TeX math="S=\{n_1,\dots,n_{10}\}" />。
          S 的非空子集共有
        </p>
        <TeX block math="2^{10}-1=1023\ \text{个}." />

        <p className="mt-4">
          <b>第二步：估计和的范围。</b>设 <TeX math="T\subseteq S" /> 非空，
          记 <TeX math="\sigma(T)=\sum_{x\in T}x" />。则
        </p>
        <TeX block math="\sigma(T)\ \ge\ 10\quad(\text{至少含一个两位数})," />
        <TeX block math="\sigma(T)\ \le\ \sigma(S)\ \le\ 90+91+\cdots+99=\frac{(90+99)\cdot10}{2}=945." />
        <p>
          故 <TeX math="\sigma(T)\in\{10,11,\dots,945\}" />，至多 <TeX math="936" /> 种取值。
        </p>

        <p className="mt-4">
          <b>第三步：抽屉原理。</b>把 1023 个非空子集按其和分类，
          抽屉数 <TeX math="936<1023" />，故存在两个<b>不同</b>的非空子集 A、B 使
        </p>
        <TeX block math="\sigma(A)=\sigma(B),\qquad A\ne B." />

        <p className="mt-4">
          <b>第四步：去掉公共元素。</b>令
        </p>
        <TeX block math="A'=A\setminus B,\qquad B'=B\setminus A." />
        <p>
          显然 <TeX math="A'\cap B'=\varnothing" />。又由
        </p>
        <TeX block math="\sigma(A')=\sigma(A)-\sigma(A\cap B),\qquad \sigma(B')=\sigma(B)-\sigma(A\cap B)," />
        <p>
          且 <TeX math="\sigma(A)=\sigma(B)" />，得 <TeX math="\sigma(A')=\sigma(B')" />。
        </p>
        <p>
          <b>还需说明 <TeX math="A',B'" /> 非空。</b>若 <TeX math="A'=\varnothing" />，
          则 <TeX math="A\subseteq B" />，于是
        </p>
        <TeX block math="\sigma(B')=\sigma(B)-\sigma(A)=0." />
        <p>
          但 <TeX math="B'\subseteq S" /> 中每个元素都 <TeX math="\ge10>0" />，
          和为 0 迫使 <TeX math="B'=\varnothing" />，即 <TeX math="B\subseteq A" />，
          从而 <TeX math="A=B" />，与 <TeX math="A\ne B" /> 矛盾。
          故 <TeX math="A'\ne\varnothing" />；同理 <TeX math="B'\ne\varnothing" />。
        </p>
        <p>
          于是 <TeX math="A',B'" /> 就是所求的两个不相交非空子集。
          <TeX math="\blacksquare" />
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "算出非空子集个数 2¹⁰ − 1 = 1023" },
      { pts: 3, text: "正确估计子集和的取值范围：下界 10、上界 90+91+…+99 = 945，得至多 936 个可能值" },
      { pts: 2, text: "用抽屉原理得到两个不同的非空子集和相等" },
      { pts: 3, text: "去掉公共元素得到不相交子集，并严格论证去掉后两者仍非空（这一步最常丢分）" },
    ],
    extensions: [
      {
        kind: "陷阱",
        title: "抽屉给的是「不同」，不是「不相交」",
        body: (
          <p>
            抽屉原理只保证 <TeX math="A\ne B" />，它们完全可能有公共元素——
            比如 <TeX math="A=\{12,34\}" />、<TeX math="B=\{12,20,14\}" /> 和相等，
            却共享 12。题目要的是<b>不相交</b>，所以「作差」这一步是解答的必要组成部分，
            不是可以一笔带过的细节。
            而且作差之后还必须回头验证非空——万一 <TeX math="A\subseteq B" />，
            差集就空了，答案不成立。
            <b>竞赛里这道题的失分，八成不在抽屉原理，而在最后这两行。</b>
          </p>
        ),
      },
      {
        kind: "变式",
        title: "把「和相等」换成「和的差是某个数的倍数」",
        body: (
          <>
            <p>
              经典变式：任给 n 个整数，必存在若干个<b>连续</b>的（在某个排列下）
              或某个非空子集，其和能被 n 整除。
            </p>
            <p>
              证法：考虑前缀和 <TeX math="S_0=0,S_1,\dots,S_n" /> 共 <TeX math="n+1" /> 个，
              按模 n 的余数分类，只有 n 个抽屉，必有两个同余{" "}
              <TeX math="S_i\equiv S_j\ (i<j)" />，则{" "}
              <TeX math="n\mid S_j-S_i=a_{i+1}+\cdots+a_j" />。
            </p>
            <p>
              「<b>造一列前缀和，再按模分类</b>」是抽屉原理在数论里最常见的用法，
              和本题「按子集和分类」是同一个动作。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "十个换成九个，还成立吗",
        body: (
          <>
            <p>
              抽屉原理这条路会<b>断掉</b>：九个数有 <TeX math="2^{9}-1=511" /> 个非空子集，
              而和的范围是 <TeX math="10" /> 到 <TeX math="91+92+\cdots+99=855" />，
              共 846 种取值。<TeX math="511<846" />，鸽子比抽屉<b>少</b>，
              原理彻底失效。
            </p>
            <p>
              但「证明方法失效」<b>不等于</b>「结论不成立」。
              要么找到九个两位数使全部 511 个子集和互不相同（推翻结论），
              要么另想办法证明它仍成立。相关的已知数据是 <b>Conway–Guy 序列</b>：
              使 n 个正整数的全部子集和互不相同所需的最大元下界，
              增长得比 <TeX math="2^{n}/\sqrt n" /> 还快。
            </p>
            <p>
              顺带一提，Erdős 悬赏过一个相关问题（这样的 n 个数的最大元是否必须{" "}
              <TeX math="\ge c\cdot2^{n}" />），至今未解决。
              <b>一道 1972 年的 IMO 第一题，往旁边走一步就是开放问题。</b>
            </p>
          </>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "imo-1979-p1": {
    statement: (
      <>
        <p>
          设 <TeX math="p,q" /> 是正整数，满足
        </p>
        <TeX block math="\frac pq=1-\frac12+\frac13-\frac14+\cdots-\frac1{1318}+\frac1{1319}." />
        <p>
          证明 <TeX math="1979\mid p" />。
        </p>
      </>
    ),
    hint: (
      <p>
        交错和不好处理，先把它变成<b>正号的和</b>：
        减去两倍的偶数项，会得到一个漂亮的恒等式。
        变完之后看看求和的<b>首尾两项分母加起来</b>等于多少——那个数会让你眼前一亮。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 记 <TeX math="H_n=\sum_{k=1}^{n}\frac1k" />。用
        </p>
        <TeX block math="\sum_{k=1}^{N}\frac{(-1)^{k+1}}{k}=H_N-2\Big(\frac12+\frac14+\cdots\Big)=H_N-H_{\lfloor N/2\rfloor}" />
        <p>
          把交错和化成 <TeX math="H_{1319}-H_{659}=\sum_{k=660}^{1319}\frac1k" />。
        </p>
        <p>
          ② 注意 <TeX math="660+1319=1979" />。首尾配对：
        </p>
        <TeX block math="\frac1k+\frac1{1979-k}=\frac{1979}{k(1979-k)}." />
        <p>③ 660 项恰好配成 330 对，每一对都带一个因子 1979。</p>
        <p>
          ④ 最后一步是关键：<b>验证 1979 是素数</b>，从而通分后的分母不含 1979，
          约分约不掉那个因子。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>第一步：交错和化正和。</b>记 <TeX math="H_n=\sum_{k=1}^{n}\frac1k" />。
          把偶数项单独提出：
        </p>
        <TeX block math="S:=\sum_{k=1}^{1319}\frac{(-1)^{k+1}}{k}=H_{1319}-2\sum_{j=1}^{659}\frac{1}{2j}=H_{1319}-\sum_{j=1}^{659}\frac1j=H_{1319}-H_{659}." />
        <p>于是</p>
        <TeX block math="S=\sum_{k=660}^{1319}\frac1k." />
        <p className="text-zinc-500">
          小例子验证：<TeX math="1-\frac12+\frac13=\frac56" />，
          而 <TeX math="H_3-H_1=\frac12+\frac13=\frac56" />。对上了。
        </p>

        <p className="mt-4">
          <b>第二步：首尾配对。</b>关键观察：
        </p>
        <TeX block math="660+1319=1979." />
        <p>
          所以映射 <TeX math="k\mapsto 1979-k" /> 把区间 <TeX math="[660,1319]" /> 映到自身。
          该区间共 <TeX math="1319-660+1=660" /> 个整数；因 1979 是<b>奇数</b>，
          不存在 <TeX math="k=1979-k" /> 的自配对点，故恰好配成 330 对。每一对：
        </p>
        <TeX block math="\frac1k+\frac1{1979-k}=\frac{(1979-k)+k}{k(1979-k)}=\frac{1979}{k(1979-k)}." />
        <p>于是</p>
        <TeX block math="S=1979\sum_{k=660}^{989}\frac{1}{k(1979-k)}." />

        <p className="mt-4">
          <b>第三步：1979 是素数。</b>
          <TeX math="\sqrt{1979}<45" />，只需验证 <TeX math="\le43" /> 的素数：
          1979 是奇数（非 2 的倍数）；各位数字和 <TeX math="1+9+7+9=26" /> 不被 3 整除；
          末位非 0/5；
        </p>
        <TeX block math="1979=7\cdot282+5=11\cdot179+10=13\cdot152+3=17\cdot116+7=19\cdot104+3," />
        <TeX block math="=23\cdot86+1=29\cdot68+7=31\cdot63+26=37\cdot53+18=41\cdot48+11=43\cdot46+1," />
        <p>全都有非零余数，故 1979 为素数。</p>

        <p className="mt-4">
          <b>第四步：收尾。</b>把 <TeX math="\sum_{k=660}^{989}\frac{1}{k(1979-k)}" />{" "}
          通分写成 <TeX math="\frac AB" />，其中
        </p>
        <TeX block math="B=\prod_{k=660}^{989}k(1979-k)" />
        <p>
          （或其任一公分母）。B 的每个因子都是介于 660 与 1319 之间的整数，
          <b>严格小于素数 1979</b>，故 <TeX math="1979\nmid B" />。于是
        </p>
        <TeX block math="\frac pq=S=\frac{1979\,A}{B}." />
        <p>
          交叉相乘得 <TeX math="pB=1979\,Aq" />，所以 <TeX math="1979\mid pB" />。
          由 1979 是素数且 <TeX math="1979\nmid B" />，得
        </p>
        <TeX block math="1979\mid p.\qquad\blacksquare" />
      </>
    ),
    rubric: [
      { pts: 3, text: "把交错和化为 H₁₃₁₉ − H₆₅₉ = Σ_{k=660}^{1319} 1/k（写清偶数项如何合并）" },
      { pts: 3, text: "观察到 660 + 1319 = 1979 并做首尾配对，得 1/k + 1/(1979−k) = 1979/(k(1979−k))" },
      { pts: 2, text: "说明恰好配成 330 对且无自配对（用到 1979 为奇数）" },
      { pts: 2, text: "验证 1979 是素数（给出实际的试除过程，不能只说「已知」）" },
      { pts: 2, text: "由分母各因子都 < 1979 且 1979 为素数，推出 1979 | p（素数整除性质要用对）" },
    ],
    extensions: [
      {
        kind: "推广",
        title: "把 1979 换成一般的数",
        body: (
          <>
            <p>同样的推导给出一般恒等式</p>
            <TeX block math="1-\frac12+\frac13-\cdots+\frac1{2n-1}=\sum_{k=n}^{2n-1}\frac1k," />
            <p>
              而首尾之和为 <TeX math="n+(2n-1)=3n-1" />。于是：
            </p>
            <p>
              <b>只要 <TeX math="3n-1" /> 是素数，它就整除这个和的分子。</b>
            </p>
            <p>
              本题是 <TeX math="n=660" />、<TeX math="3n-1=1979" /> 的情形——
              出题人显然是从年份 1979 倒推出 660 的。
              你可以自己造一道「2027 年版」：<TeX math="2027=3n-1\Rightarrow n=676" />，
              先验证 2027 是否为素数，再写出对应的和。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "如果 3n−1 不是素数会怎样",
        body: (
          <p>
            论证会在最后一步垮掉。设 <TeX math="3n-1=uv" /> 是合数，
            分母 B 里完全可能同时出现 u 的倍数和 v 的倍数，
            约分时把 <TeX math="3n-1" /> 消掉一部分甚至全部。
            换句话说，<b>「素数」这个条件不是为了好看，它是让「p 整除乘积就整除某个因子」
            这条性质生效的唯一保证</b>——而这条性质（Euclid 引理）正是素数的定义性特征。
            做完这道题，可以顺手找个反例：取一个合数形式的 <TeX math="3n-1" />，
            实际算一下分子，看它是否真的不被整除。
          </p>
        ),
      },
      {
        kind: "推广",
        title: "Wolstenholme 定理：还能更强",
        body: (
          <>
            <p>
              对素数 <TeX math="p\ge5" />，调和数 <TeX math="H_{p-1}=1+\frac12+\cdots+\frac1{p-1}" />{" "}
              的分子被 <TeX math="p^{2}" /> 整除（不只是 p）。
            </p>
            <p>
              证明思路正是本题的加强版：先配对得到 p 的一次幂，
              再对剩下的 <TeX math="\sum\frac1{k(p-k)}\equiv-\sum\frac1{k^{2}}\pmod p" />{" "}
              做一次二次幂和的计算，用到{" "}
              <TeX math="\sum_{k=1}^{p-1}k^{2}\equiv0\pmod p" />（<TeX math="p\ge5" /> 时）。
            </p>
            <p>
              Wolstenholme 定理还有一个等价形式：
              <TeX math="\binom{2p-1}{p-1}\equiv1\pmod{p^{3}}" />。
              至今没人知道是否存在使它对 <TeX math="p^{4}" /> 也成立的素数
              （Wolstenholme 素数问题），这也是个开放问题。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "两个小例子，一正一反",
        body: (
          <>
            <p>
              手算两个最小的情形，能立刻看清「素数」这个条件在哪里起作用。
            </p>
            <p>
              <b>正例（<TeX math="n=2" />，<TeX math="3n-1=5" /> 是素数）：</b>
            </p>
            <TeX block math="1-\frac12+\frac13=\frac56,\qquad \sum_{k=2}^{3}\frac1k=\frac12+\frac13=\frac56." />
            <p>
              首尾 <TeX math="2+3=5" />，分子恰是 5，<b>被 5 整除</b>。框架奏效。
            </p>
            <p>
              <b>反例（<TeX math="n=3" />，<TeX math="3n-1=8" /> 是合数）：</b>
            </p>
            <TeX block math="1-\frac12+\frac13-\frac14+\frac15=\sum_{k=3}^{5}\frac1k=\frac13+\frac14+\frac15=\frac{47}{60}." />
            <p>
              首尾 <TeX math="3+5=8" />，但分子 47 <b>不被 8 整除</b>。
              这里配对法在第一步就散了架：<TeX math="8" /> 是<b>偶数</b>，
              中点 <TeX math="k=4" /> 满足 <TeX math="8-k=k" />，自己和自己配，
              落单的 <TeX math="\frac14" /> 提不出因子 8。
              （素数 <TeX math="\ge3" /> 必为奇数，所以正例里绝不会出现自配对——
              解答第二步特意点明「1979 是奇数」，用的就是这个。）
            </p>
            <p>
              动手算这两个例子只要两分钟，却能把「为什么非要 1979 是素数」
              这件事钉死在具体数字上——比再读三遍证明有用。
            </p>
          </>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "putnam-2018-a1": {
    statement: (
      <>
        <p>求所有正整数对 <TeX math="(a,b)" /> 使得</p>
        <TeX block math="\frac1a+\frac1b=\frac{3}{2018}." />
      </>
    ),
    hint: (
      <p>
        通分之后是 <TeX math="3ab-2018a-2018b=0" />。
        它差一点就能因式分解成 <TeX math="(\,\cdot\,)(\,\cdot\,)=" /> 常数——
        问题在于 <TeX math="ab" /> 前面那个碍事的 3。
        <b>先整体乘以 3</b>，再配。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① 通分整理：<TeX math="2018(a+b)=3ab" />，即{" "}
          <TeX math="3ab-2018a-2018b=0" />。
        </p>
        <p>
          ② 乘 3 后配方（Simon 因式分解技巧）：
        </p>
        <TeX block math="(3a-2018)(3b-2018)=2018^{2}." />
        <p>
          ③ 说明两个因子必须<b>同为正</b>（同为负会导致乘积太小）。
        </p>
        <p>
          ④ 分解 <TeX math="2018=2\cdot1009" />（1009 是素数），
          列出 <TeX math="2018^{2}" /> 的全部 9 个正因子，
          筛出满足 <TeX math="d\equiv1\pmod3" /> 的（这样 <TeX math="a=(d+2018)/3" /> 才是整数）。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>第一步：整理。</b>由 <TeX math="a,b>0" />，通分得
        </p>
        <TeX block math="2018(a+b)=3ab\quad\Longleftrightarrow\quad 3ab-2018a-2018b=0." />

        <p className="mt-4">
          <b>第二步：因式分解（SFFT）。</b>两边乘 3：
        </p>
        <TeX block math="9ab-3\cdot2018\,a-3\cdot2018\,b=0." />
        <p>两边加 <TeX math="2018^{2}" /> 以配成乘积：</p>
        <TeX block math="(3a-2018)(3b-2018)=9ab-3\cdot2018a-3\cdot2018b+2018^{2}=2018^{2}.\tag{$\ast$}" />

        <p className="mt-4">
          <b>第三步：两个因子同号且为正。</b>
          令 <TeX math="u=3a-2018,\ v=3b-2018" />，则 <TeX math="uv=2018^{2}>0" />，
          故 u、v 同号。若同为负，则由 <TeX math="a\ge1" /> 得{" "}
          <TeX math="u\ge3-2018=-2015" />，即 <TeX math="|u|\le2015" />，同理{" "}
          <TeX math="|v|\le2015" />，于是
        </p>
        <TeX block math="uv=|u||v|\le2015^{2}<2018^{2}," />
        <p>矛盾。故 <TeX math="u,v>0" />。</p>

        <p className="mt-4">
          <b>第四步：枚举因子。</b><TeX math="2018=2\cdot1009" />，
          其中 1009 是素数（<TeX math="\sqrt{1009}<32" />，逐一试除 <TeX math="2,3,5,\dots,31" />{" "}
          均有余数）。故
        </p>
        <TeX block math="2018^{2}=2^{2}\cdot1009^{2}," />
        <p>共有 <TeX math="(2+1)(2+1)=9" /> 个正因子：</p>
        <TeX block math="1,\ 2,\ 4,\ 1009,\ 2018,\ 4036,\ 1009^{2},\ 2\cdot1009^{2},\ 4\cdot1009^{2}." />
        <p>
          又 <TeX math="a=\frac{u+2018}{3}" /> 须为整数，而{" "}
          <TeX math="2018\equiv2\pmod3" />，故要求
        </p>
        <TeX block math="u\equiv-2018\equiv1\pmod 3." />
        <p>
          由 <TeX math="2\equiv2,\ 1009\equiv1\pmod3" /> 逐个检验，
          满足 <TeX math="u\equiv1\pmod3" /> 的因子恰有 6 个：
        </p>
        <TeX block math="u\in\{1,\ 4,\ 1009,\ 4036,\ 1009^{2},\ 4\cdot1009^{2}\}." />
        <p className="text-zinc-500">
          （注意 <TeX math="uv=2018^{2}\equiv4\equiv1\pmod 3" />，
          所以 <TeX math="u\equiv1" /> 自动蕴含 <TeX math="v\equiv1" />，b 也是整数，
          不必另行检验。）
        </p>

        <p className="mt-4">
          <b>第五步：写出答案。</b>由 <TeX math="a=\frac{u+2018}{3},\ b=\frac{v+2018}{3}" />：
        </p>
        <TeX block math="\begin{array}{c|c|c|c}u&v&a&b\\\hline 1&4072324&673&1358114\\ 4&1018081&674&340033\\ 1009&4036&1009&2018\\ 4036&1009&2018&1009\\ 1018081&4&340033&674\\ 4072324&1&1358114&673\end{array}" />
        <p>即全部 6 组有序解为</p>
        <TeX block math="(673,\,1358114),\ (674,\,340033),\ (1009,\,2018)," />
        <TeX block math="(2018,\,1009),\ (340033,\,674),\ (1358114,\,673)." />
        <p className="text-zinc-500">
          抽查一组：<TeX math="\frac1{1009}+\frac1{2018}=\frac{2}{2018}+\frac1{2018}=\frac3{2018}" />。对。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "通分整理为 3ab − 2018a − 2018b = 0" },
      { pts: 2, text: "乘以 3 并配成 (3a−2018)(3b−2018) = 2018²（说清为什么要先乘 3）" },
      { pts: 2, text: "论证两个因子必须同为正（排除同为负的情形，需要用到 a,b ≥ 1 的界）" },
      { pts: 2, text: "分解 2018² = 2²·1009²（并验证 1009 是素数），用 u ≡ 1 (mod 3) 筛选，列全 6 组解" },
    ],
    extensions: [
      {
        kind: "推广",
        title: "1/a + 1/b = 1/n 有多少组解",
        body: (
          <>
            <p>
              分子是 1 时更干净：<TeX math="\frac1a+\frac1b=\frac1n" /> 等价于
            </p>
            <TeX block math="(a-n)(b-n)=n^{2}," />
            <p>
              不需要乘任何东西。同样可证两个因子必为正，于是
            </p>
            <p>
              <b>有序解的个数 <TeX math="=d(n^{2})" /></b>（<TeX math="n^{2}" /> 的正因子个数）。
              若 <TeX math="n=\prod p_i^{e_i}" />，则 <TeX math="d(n^{2})=\prod(2e_i+1)" />，
              这总是<b>奇数</b>——因为 <TeX math="a=b=2n" /> 那一组解自己和自己配对。
            </p>
            <p>
              分子不是 1 时（如本题的 3）就要多一步同余筛选，
              解的个数不再有这么整齐的公式。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "SFFT 的一般套路",
        body: (
          <>
            <p>
              形如 <TeX math="\alpha xy+\beta x+\gamma y+\delta=0" /> 的方程，
              两边乘 <TeX math="\alpha" /> 再配：
            </p>
            <TeX block math="(\alpha x+\gamma)(\alpha y+\beta)=\beta\gamma-\alpha\delta." />
            <p>
              本题 <TeX math="\alpha=3,\ \beta=\gamma=-2018,\ \delta=0" />，
              右端 <TeX math="=2018^{2}" />。
            </p>
            <p>
              记住这个模板，你就把「解丢番图方程」变成了「分解一个具体整数」——
              后者是有限步骤能穷尽的。
              竞赛里 <b>Simon's Favorite Factoring Trick</b> 出现频率极高，
              值得练到看见 <TeX math="xy+x+y" /> 就条件反射。
            </p>
          </>
        ),
      },
      {
        kind: "反问",
        title: "为什么同余筛选是必需的",
        body: (
          <p>
            <TeX math="(\ast)" /> 只保证 u、v 是整数因子，
            并不保证 <TeX math="a=\frac{u+2018}{3}" /> 是整数。
            比如 <TeX math="u=2" /> 满足 <TeX math="uv=2018^{2}" />，
            但 <TeX math="a=\frac{2020}{3}" /> 不是整数，必须剔除。
            <b>「乘以 3 再分解」这个操作放大了解集</b>——
            原方程的解都在里面，但里面还混进了假解。
            凡是做了非等价变形（两边同乘、平方、去分母），
            <b>回代检验就不是可选项</b>。这是丢番图方程最常见的失分点。
          </p>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "olymp-mutilated-board": {
    statement: (
      <>
        <p>
          把 <TeX math="8\times8" /> 棋盘的<b>左上角</b>和<b>右下角</b>两格挖掉，
          剩下 62 格。证明：无法用 31 张 <TeX math="1\times2" /> 的多米诺骨牌
          （每张恰好盖住两个相邻格）把它完全铺满。
        </p>
      </>
    ),
    hint: (
      <p>
        棋盘本来就是黑白相间的——把这个「本来就有」的结构用起来。
        一张骨牌不管横放竖放，盖住的两格<b>一定</b>是一黑一白。
        那么被挖掉的那两格呢？
      </p>
    ),
    skeleton: (
      <>
        <p>① 按国际象棋方式黑白染色（相邻格异色），黑白各 32 格。</p>
        <p>
          ② 关键观察：一张 <TeX math="1\times2" /> 骨牌无论怎么放，
          都恰好覆盖<b>一黑一白</b>。
        </p>
        <p>
          ③ 关键观察二：棋盘的两个<b>对角</b>格<b>同色</b>。
          所以挖掉后剩下 32 : 30 不平衡。
        </p>
        <p>④ 31 张骨牌必然覆盖 31 : 31，矛盾。</p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>第一步：染色。</b>按国际象棋的方式给 <TeX math="8\times8" /> 棋盘染色：
          位于 <TeX math="(i,j)" /> 的格子，当 <TeX math="i+j" /> 为偶数时染黑，
          为奇数时染白。相邻格必异色，黑白各 32 格。
        </p>

        <p className="mt-4">
          <b>第二步：骨牌的不变量。</b>一张 <TeX math="1\times2" /> 骨牌覆盖两个<b>相邻</b>格，
          而相邻格异色，故<b>每张骨牌恰好覆盖 1 黑 1 白</b>。
          于是 31 张骨牌若能铺满，必覆盖 31 个黑格与 31 个白格。
        </p>

        <p className="mt-4">
          <b>第三步：被挖掉的两格同色。</b>左上角是 <TeX math="(1,1)" />，
          <TeX math="1+1=2" /> 为偶，黑；右下角是 <TeX math="(8,8)" />，
          <TeX math="8+8=16" /> 为偶，也是黑。二者<b>同为黑色</b>。
        </p>
        <p>故剩下的 62 格中：</p>
        <TeX block math="\text{黑格 }32-2=30\ \text{个},\qquad \text{白格 }32\ \text{个}." />

        <p className="mt-4">
          <b>第四步：矛盾。</b>若能用 31 张骨牌铺满，则黑白格数必须相等（各 31）；
          但实际是 30 : 32。矛盾。故不可能铺满。<TeX math="\blacksquare" />
        </p>
        <p className="text-zinc-500">
          注意这个论证有多省事：完全不用讨论骨牌怎么摆。
          染色法的威力就在于，它把「无穷多种摆法」压缩成了<b>一个数</b>，
          而这个数在任何摆法下都不变。
        </p>
      </>
    ),
    rubric: [
      { pts: 2, text: "引入黑白（棋盘）染色，并明确指出每张骨牌恰覆盖一黑一白" },
      { pts: 2, text: "指出被挖掉的两个对角格同色（给出理由，如 i+j 的奇偶性），故剩余为 30 : 32" },
      { pts: 2, text: "由 31 张骨牌必覆盖 31 : 31 导出矛盾，作出结论" },
    ],
    extensions: [
      {
        kind: "推广",
        title: "Gomory 定理：挖掉一黑一白，就一定能铺",
        body: (
          <>
            <p>
              上面证明的是「黑白平衡」是<b>必要</b>条件。惊人的是，对这个棋盘它也<b>充分</b>：
            </p>
            <p>
              <b>Gomory 定理.</b> 从 <TeX math="8\times8" /> 棋盘中任意挖掉<b>一个黑格和一个白格</b>，
              剩下 62 格总能用 31 张骨牌铺满。
            </p>
            <p>
              <b>证明（漂亮得像魔术）：</b>先在棋盘上画一条经过全部 64 格的<b>闭合回路</b>
              （蛇形走完每一行，最后一列回到起点即可）。
              沿回路看，颜色是黑白交替的。挖掉一黑一白两格后，
              回路被切成两段<b>弧</b>；由于原回路上黑白交替，
              每段弧的格数都是<b>偶数</b>。
              于是沿着每段弧两两相邻地铺骨牌，正好铺满。
            </p>
            <p>
              一个必要条件恰好也充分，这在组合里相当罕见——值得记住这个「造一条哈密顿回路」的手法。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "三格骨牌要用三种颜色",
        body: (
          <p>
            把 <TeX math="1\times2" /> 换成 <TeX math="1\times3" /> 时，
            两色染色就没用了（一张骨牌可能盖 2 黑 1 白也可能 1 黑 2 白）。
            这时改用<b>三染色</b>：按 <TeX math="(i+j)\bmod 3" /> 或{" "}
            <TeX math="(i+2j)\bmod3" /> 染色，
            每张 <TeX math="1\times3" /> 骨牌恰好盖住三种颜色各一格。
            数一数三种颜色的格数是否相等，就能判定。
            <b>规律：骨牌有多少格，就试多少种颜色。</b>
            染色法的核心不是「黑白」，是「找一个操作不变的计数」。
          </p>
        ),
      },
      {
        kind: "反问",
        title: "染色论证什么时候会失灵",
        body: (
          <>
            <p>
              染色给出的永远只是<b>必要</b>条件，Gomory 定理那种「恰好也充分」是运气。
              最简单的反例：取棋盘上仅有的两格 <TeX math="(1,1)" /> 与{" "}
              <TeX math="(2,2)" />——一黑一白，完全平衡，
              但它们<b>不相邻</b>，一张骨牌也放不下。
            </p>
            <p>
              真正的充要判据来自图论：把格子看成顶点、相邻关系看成边，
              棋盘图是<b>二部图</b>（黑格一侧、白格一侧），
              「能铺满」<TeX math="\iff" />「存在<b>完美匹配</b>」，
              而 <b>Hall 婚配定理</b>给出完美匹配存在的充要条件：
              任取黑格的一个子集 S，它的邻居集合大小 <TeX math="\ge|S|" />。
            </p>
            <p>
              颜色计数只是 Hall 条件在 <TeX math="S=" />「全体黑格」时的特例——
              难怪它只必要不充分。铺砖问题的完整理论就在二部图匹配里。
            </p>
          </>
        ),
      },
    ],
  },

  // ══════════════════════════════════════════════════
  "olymp-circle-signs": {
    statement: (
      <>
        <p>
          圆周上依次放着 n 个数，每个是 <TeX math="+1" /> 或 <TeX math="-1" />。
          一次<b>操作</b>是：任选<b>相邻</b>的两个数，同时改变它们的符号。
        </p>
        <p>
          <b>(a)</b> 设 <TeX math="n=8" />，初始有 7 个 <TeX math="+1" /> 和 1 个{" "}
          <TeX math="-1" />。能否经过若干次操作把它们全部变成 <TeX math="+1" />？
        </p>
        <p>
          <b>(b)</b> 对一般的 n 与一般的初始状态，给出「能变成全 <TeX math="+1" />」的
          <b>充要条件</b>，并证明。
        </p>
      </>
    ),
    hint: (
      <p>
        找一个<b>操作动不了</b>的量。既然每次改变的是两个数的符号，
        试试把所有数<b>乘</b>起来看看。
      </p>
    ),
    skeleton: (
      <>
        <p>
          ① <b>不变量</b>：全部 n 个数的乘积 P。一次操作把两个数各乘 <TeX math="-1" />，
          故 P 乘以 <TeX math="(-1)^{2}=1" />——<b>P 不变</b>。
        </p>
        <p>
          ② 必要性：目标状态全 <TeX math="+1" />，其 <TeX math="P=+1" />。
          故初始必须 <TeX math="P=+1" />，即 <TeX math="-1" /> 的个数为<b>偶数</b>。
          (a) 中只有 1 个 <TeX math="-1" />，<TeX math="P=-1" />，不可能。
        </p>
        <p>
          ③ 充分性：给一个<b>构造</b>。把 <TeX math="-1" /> 两两配对，
          对每一对沿着它们之间的一条路径依次操作——中间的数会被翻<b>两次</b>，净效果为零。
        </p>
      </>
    ),
    solution: (
      <>
        <p>
          <b>第一步：找出不变量。</b>设当前圆周上的数为{" "}
          <TeX math="\varepsilon_1,\dots,\varepsilon_n\in\{+1,-1\}" />，令
        </p>
        <TeX block math="P=\varepsilon_1\varepsilon_2\cdots\varepsilon_n." />
        <p>
          一次操作把某两个 <TeX math="\varepsilon_i,\varepsilon_{i+1}" /> 同时乘以{" "}
          <TeX math="-1" />，于是 P 被乘以 <TeX math="(-1)\cdot(-1)=1" />。
          <b>P 在任何操作下都不变。</b>
        </p>

        <p className="mt-4">
          <b>第二步：(a) 的答案是「不能」。</b>
          初始有 1 个 <TeX math="-1" />，故 <TeX math="P=(-1)^{1}=-1" />。
          目标状态全为 <TeX math="+1" />，其 <TeX math="P=+1" />。
          由不变性，<TeX math="-1" /> 永远变不成 <TeX math="+1" />。故<b>不可能</b>。
        </p>

        <p className="mt-4">
          <b>第三步：(b) 必要性。</b>由上，能达成的必要条件是初始 <TeX math="P=+1" />，
          等价于
        </p>
        <TeX block math="\#\{i:\varepsilon_i=-1\}\ \text{是偶数}." />

        <p className="mt-4">
          <b>第四步：(b) 充分性（构造）。</b>设 <TeX math="-1" /> 的个数为偶数 <TeX math="2m" />。
          把这 <TeX math="2m" /> 个 <TeX math="-1" /> 的位置任意两两配对。
          对每一对位置 <TeX math="i<j" />，依次对相邻对
        </p>
        <TeX block math="(i,i+1),\ (i+1,i+2),\ \dots,\ (j-1,j)" />
        <p>各做一次操作，共 <TeX math="j-i" /> 次。效果是：</p>
        <p>
          位置 i 只在第一次操作中被翻，共翻 <b>1</b> 次；
          位置 j 只在最后一次操作中被翻，共翻 <b>1</b> 次；
          中间的每个位置 <TeX math="t\ (i<t<j)" /> 在操作{" "}
          <TeX math="(t-1,t)" /> 和 <TeX math="(t,t+1)" /> 中各被翻一次，共 <b>2</b> 次，
          <b>净效果为零</b>。
        </p>
        <p>
          于是这一串操作恰好把位置 i、j 上的两个 <TeX math="-1" /> 变成{" "}
          <TeX math="+1" />，其余位置纹丝不动。
          对 m 对逐一执行，最终全部变成 <TeX math="+1" />。
        </p>

        <p className="mt-4">
          <b>结论。</b>
        </p>
        <TeX block math="\text{可达全 }{+1}\iff P=+1\iff -1\ \text{的个数为偶数}.\qquad\blacksquare" />
      </>
    ),
    rubric: [
      { pts: 2, text: "提出不变量：全部数的乘积 P，并说明一次操作把 P 乘以 (−1)² = 1 故不变" },
      { pts: 2, text: "(a) 由初始 P = −1 而目标 P = +1，用不变性得出不可能" },
      { pts: 3, text: "(b) 充分性：给出把两个 −1 沿路径「对消」的显式操作序列，并说明中间位置恰好被翻两次故不受影响" },
      { pts: 1, text: "(b) 完整写出充要条件（−1 的个数为偶数 / 乘积为 +1）" },
    ],
    extensions: [
      {
        kind: "反问",
        title: "「相邻」这个限制，其实没有增加任何约束",
        body: (
          <p>
            如果把规则放宽成「任选<b>两个</b>数（不必相邻）同时变号」，
            答案完全一样——不变量还是乘积，充要条件还是「<TeX math="-1" /> 的个数为偶数」。
            「相邻」只影响<b>需要多少步</b>，不影响<b>能不能到</b>。
            这一点在第四步的构造里看得很清楚：我们正是用一串相邻操作
            <b>模拟</b>出了一次「任选两个」的操作。
            <br />
            这是个很有价值的直觉：<b>先判断某个限制是影响可达性还是只影响代价</b>。
            很多看起来复杂的规则，剥掉之后不变量是同一个。
          </p>
        ),
      },
      {
        kind: "推广",
        title: "把它翻译成线性代数，问题就自动解决了",
        body: (
          <>
            <p>
              把 <TeX math="+1" /> 记作 0、<TeX math="-1" /> 记作 1，
              状态就是 <TeX math="\mathbb F_2^{n}" /> 中的向量，
              一次操作 = 加上向量 <TeX math="e_i+e_{i+1}" />。于是
            </p>
            <p>
              <b>状态 v 可达 0 <TeX math="\iff" /> v 落在{" "}
              <TeX math="\{e_i+e_{i+1}\}" /> 张成的子空间 W 里。</b>
            </p>
            <p>
              这 n 个生成元每个的重量都是 2，故 W 中每个向量重量为偶；
              又它们只有一个关系式 <TeX math="\sum_i(e_i+e_{i+1})=0" />，
              故 <TeX math="\dim W=n-1" />，恰好等于「偶重量向量」构成的超平面的维数。
              两者维数相同且一个含于另一个，所以<b>相等</b>：
            </p>
            <TeX block math="W=\{v\in\mathbb F_2^{n}:\ \textstyle\sum_i v_i=0\}." />
            <p>
              «<TeX math="-1" /> 的个数为偶数» 这句话，就是 <TeX math="\sum v_i=0" />。
              组合问题变成了线性代数——而且顺带给出了「最少需要几步」的答案
              （把 v 写成生成元的组合，最短表示的长度）。
            </p>
          </>
        ),
      },
      {
        kind: "变式",
        title: "改成一次翻三个，会怎样",
        body: (
          <p>
            规则改为「任选<b>相邻三个</b>同时变号」。这时乘积 P 每次被乘{" "}
            <TeX math="(-1)^{3}=-1" />，<b>不再是不变量</b>——它在每一步<b>翻转</b>。
            于是要么找新的不变量，要么把「P 的值」和「操作次数的奇偶」绑在一起考虑
            （即：<TeX math="P\cdot(-1)^{\text{步数}}" /> 才是不变量）。
            再用上一条的线性代数框架：生成元变成{" "}
            <TeX math="e_i+e_{i+1}+e_{i+2}" />，
            它们张成的子空间维数与 <TeX math="\gcd(n,3)" /> 有关。
            <b>先自己算一算 <TeX math="n=6" /> 和 <TeX math="n=7" /> 两种情形，
            对比一下有什么不同。</b>
          </p>
        ),
      },
      {
        kind: "推广",
        title: "同一个框架下的「关灯游戏」",
        body: (
          <p>
            经典的 <b>Lights Out</b>：<TeX math="5\times5" /> 灯阵，
            按一格会连带翻转它上下左右四格。同样是 <TeX math="\mathbb F_2" /> 上的线性问题，
            生成元变成「十字形」向量。区别在于：这时生成元张成的子空间<b>不再是</b>整个偶重量超平面，
            <TeX math="5\times5" /> 时它的维数是 23（有 2 维的「零模式」），
            于是 <TeX math="2^{25}" /> 个状态里只有 <TeX math="2^{23}" /> 个可达——
            <b>四分之三的初始局面无解</b>。
            同一个数学框架，不同的生成元，结论天差地别。
            凡是「翻转型」谜题（15 数码、魔方、Lights Out），
            第一步都该是问：操作生成的是哪个子群 / 子空间。
          </p>
        ),
      },
    ],
  },
};

export default BODIES;
