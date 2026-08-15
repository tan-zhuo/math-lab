import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：把糖分成几堆，剩下的就是余数 */
function ShareSandbox() {
  const [total, setTotal] = useState(17);
  const [groups, setGroups] = useState(5);
  const reset = () => {
    setTotal(17);
    setGroups(5);
  };
  const each = Math.floor(total / groups);
  const rest = total % groups;

  const W = 420;
  const colW = W / groups;

  return (
    <VizPanel
      title="核心沙盒：分一分，剩下的就是余数"
      onReset={reset}
      controls={
        <>
          <Slider label="一共几颗糖" value={total} min={5} max={30} step={1} onChange={setTotal} format={(v) => String(v)} />
          <Slider label="分给几个人" value={groups} min={2} max={7} step={1} onChange={setGroups} format={(v) => String(v)} />
          <div className="text-sm font-mono text-zinc-600 dark:text-zinc-400 pt-1">
            <TeX math={`${total}\\div${groups}=${each}\\ \\cdots\\cdots\\ ${rest}`} />
          </div>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 200`} className="w-full select-none">
        {Array.from({ length: groups }, (_, g) => (
          <g key={g}>
            <rect
              x={g * colW + 6}
              y={20}
              width={colW - 12}
              height={130}
              rx={8}
              fill="none"
              className="stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth={1.4}
            />
            {Array.from({ length: each }, (_, i) => (
              <circle
                key={i}
                cx={g * colW + colW / 2}
                cy={138 - i * 20}
                r={8}
                fill="#818cf8"
                opacity={0.85}
              />
            ))}
            <text x={g * colW + colW / 2} y={168} textAnchor="middle" fontSize={12} className="fill-zinc-500">
              {each} 颗
            </text>
          </g>
        ))}
        {/* 剩下的 */}
        {rest > 0 && (
          <g>
            {Array.from({ length: rest }, (_, i) => (
              <circle key={i} cx={26 + i * 22} cy={188} r={8} fill="#facc15" />
            ))}
            <text x={26 + rest * 22 + 8} y={193} fontSize={12} fill="#facc15" fontWeight="600">
              ← 剩下 {rest} 颗，分不动了
            </text>
          </g>
        )}
        {rest === 0 && (
          <text x={20} y={193} fontSize={12} fill="#34d399" fontWeight="600">
            正好分完，一颗不剩（余数是 0）
          </text>
        )}
      </svg>
      <p className="mt-1 text-xs text-zinc-500 text-center">
        <b>注意黄色那几颗：它们永远不到 {groups} 颗</b>——够 {groups} 颗的话，每人还能再分一颗。
      </p>
    </VizPanel>
  );
}

/** 沙盒二：余数的周期性 —— 转圈圈 */
function CycleSandbox() {
  const [n, setN] = useState(17);
  const d = 4;
  const reset = () => setN(17);
  const items = ["红", "黄", "蓝", "绿"];
  const idx = n % d;

  return (
    <VizPanel
      title="动手操作：余数会转圈"
      onReset={reset}
      controls={
        <Slider label="第几个" value={n} min={1} max={30} step={1} onChange={setN} format={(v) => `第 ${v} 个`} />
      }
    >
      <div className="py-3">
        <div className="flex flex-wrap gap-1.5 justify-center">
          {Array.from({ length: 30 }, (_, i) => {
            const k = i + 1;
            const c = k % d;
            const colors = ["#a1a1aa", "#f43f5e", "#facc15", "#38bdf8"];
            return (
              <div
                key={k}
                className={`w-8 h-8 rounded-lg grid place-items-center text-xs font-mono transition-all ${
                  k === n ? "ring-2 ring-indigo-500 scale-110" : ""
                }`}
                style={{ background: `${colors[c]}55`, color: "inherit" }}
              >
                {k}
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-3 text-center text-sm">
        <p className="font-mono text-zinc-600 dark:text-zinc-400">
          <TeX math={`${n}\\div4=${Math.floor(n / d)}\\ \\cdots\\cdots\\ ${idx}`} />
        </p>
        <p className="mt-1">
          第 {n} 个是<b>{items[(idx + d - 1) % d]}</b>色
          {idx === 0 ? "（余 0 对应最后一个）" : ""}
        </p>
        <p className="text-xs text-zinc-500 mt-2">
          颜色按「红黄蓝绿」循环。<b>余数一样的，颜色就一样</b>——
          不用一个一个数到第 100 个，算个余数就知道了。
        </p>
      </div>
    </VizPanel>
  );
}

export default function DivisionRemainder() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          12 块糖分给 4 个人，每人 3 块，正好。
          可要是 <b>13</b> 块呢？每人 3 块，还剩 1 块，
          这一块分不动了——它就是<b>余数</b>。
        </p>
        <p>
          除法其实在问两种问题，长得不一样但算法一样：
        </p>
        <p className="pl-4">
          <b>平均分</b>：12 块糖分给 4 个人，<b>每人几块</b>？<br />
          <b>包含除</b>：12 块糖，每人 4 块，<b>能分给几个人</b>？
        </p>
        <p>
          两个问题的算式都是 <TeX math="12\div4=3" />，但意思完全不同：
          第一个的 3 是「块数」，第二个的 3 是「人数」。
          <b>做应用题时一定要想清楚算出来的 3 到底是什么。</b>
        </p>
      </Section>

      <Section title="核心沙盒：亲手分一分">
        <ShareSandbox />
        <p className="text-sm text-zinc-500">
          试试：<b>①</b> 拖动糖的总数，看每人分几颗、剩几颗。
          <b>②</b> 特别注意黄色的那几颗——
          不管怎么拖，<b>它们永远不到「人数」那么多</b>。
        </p>
        <p>
          这就是余数最重要的一条规矩：
        </p>
        <TeX block math="0\le\text{余数}<\text{除数}." />
        <p>
          <b>为什么？</b>因为如果剩下的够再分一轮，那就还没分完，
          应该继续分。<b>剩到不能再分为止，剩下的才叫余数。</b>
        </p>
        <p className="text-sm text-zinc-500">
          所以「<TeX math="17\div5" /> 商 2 余 7」一定是错的——余 7 比除数 5 还大，
          还能再分一轮。正确答案是商 3 余 2。
          <b>算完先看一眼余数够不够小，这是最快的自查。</b>
        </p>
      </Section>

      <Section title="关键直觉：验算公式说的是什么">
        <p>有余数的除法有个验算公式：</p>
        <TeX block math="\text{被除数}=\text{商}\times\text{除数}+\text{余数}." />
        <p>
          比如 <TeX math="17\div5=3\cdots2" />，验算是{" "}
          <TeX math="3\times5+2=17" />。
        </p>
        <p>
          <b>这个公式不用背，它就是把「分糖」这件事倒着说了一遍</b>：
          「5 个人每人拿了 3 颗（<TeX math="3\times5" />），
          再加上没分出去的 2 颗，就是原来的 17 颗。」
        </p>
        <p>
          <b>写完每一道有余数的除法，都花五秒验一遍。</b>
          这一步能抓住绝大部分计算错误，性价比极高。
        </p>
        <p className="text-sm text-zinc-500">
          顺带说一个常见的坑：<b>竖式除法要从最高位开始除</b>，
          而加减乘都是从最低位开始。方向反了，是因为除法要先看
          「最大的那部分能分几份」。
        </p>
      </Section>

      <Section title="动手操作：余数会转圈">
        <p>
          余数最有用的地方，是它能<b>预测循环</b>：
        </p>
        <CycleSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖动滑块。颜色按「红黄蓝绿」四个一循环，
          而<b>余数相同的位置，颜色一定相同</b>。
        </p>
        <p>
          于是不用数到第 100 个，只要算 <TeX math="100\div4=25\cdots0" />，
          余 0 就对应循环里的<b>最后一个</b>（绿色）。
        </p>
        <p>这类题在生活里到处都是：</p>
        <p className="pl-4 text-sm">
          今天星期三，<b>100 天后</b>是星期几？
          （<TeX math="100\div7=14\cdots2" />，往后数 2 天，星期五。）<br />
          灯按「红绿黄」循环，<b>第 50 盏</b>是什么颜色？<br />
          「国庆快乐国庆快乐……」<b>第 30 个字</b>是什么？
        </p>
        <p>
          <b>套路完全一样</b>：找出一个循环有几个（这就是除数），
          用总数除以它，<b>看余数落在循环的第几位</b>。
          余数是 0 的话，对应的是循环里的<b>最后一个</b>。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="22 个同学去划船，每条船最多坐 4 人，至少要租几条船？"
          hint="先算 22÷4，再想想剩下的人怎么办。"
        >
          <TeX math="22\div4=5\cdots2" />。
          <p className="mt-2">
            5 条船坐满了 20 人，<b>还剩 2 人</b>。这 2 人不能不管，
            得再租一条船。所以答案是 <b>6 条</b>。
          </p>
          <p className="mt-2">
            这叫<b>「进一法」</b>——余数不管多小，都要多加一份。
          </p>
          <p className="mt-2">
            <b>但不是所有题都这样。</b>换个问法：
            「22 米布，每件衣服要 4 米，最多做几件？」
            答案是 <b>5 件</b>——剩下的 2 米做不成一件衣服，
            只能扔掉。这叫<b>「去尾法」</b>。
          </p>
          <p className="mt-2">
            <b>同一个算式，两个答案。</b>区别在于：
            剩下的那部分<b>还需不需要处理</b>？
            人必须都上船（进一），布不够就做不了（去尾）。
            <b>做完除法一定回到题目里问一句：余数怎么办？</b>
          </p>
        </Reveal>
        <Reveal
          question="一个数除以 6 余 4，那么这个数除以 3 余几？"
          hint="先随便写几个「除以 6 余 4」的数出来，挨个除以 3 试试。"
        >
          <b>余 1。</b>
          <p className="mt-2">
            先找几个例子：4、10、16、22、28……
            挨个除以 3：<TeX math="4\div3=1\cdots1" />、
            <TeX math="10\div3=3\cdots1" />、
            <TeX math="16\div3=5\cdots1" />——都余 1。
          </p>
          <p className="mt-2">
            <b>为什么一定是这样？</b>用验算公式：这个数 = <TeX math="6a+4" />。
            而 <TeX math="6a" /> 是 3 的倍数（因为 6 是 3 的倍数），
            所以整个数除以 3 的余数，就等于 <b>4 除以 3 的余数</b>，也就是 1。
          </p>
          <p className="mt-2">
            <b>这个「先举几个例子找规律，再想清楚为什么」的过程，
            就是数学最真实的样子。</b>光举例子不够（万一第一百个不一样呢），
            但没有例子又想不出方向。
          </p>
          <p className="mt-2">
            初中会给这套东西起个正式的名字，叫<b>同余</b>。
          </p>
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「17 ÷ 5 = 2 余 7」">
          <b>余数比除数还大，说明没分完。</b>
          剩下的 7 颗还能再分一轮（每人 1 颗，用掉 5 颗），
          所以正确答案是 <b>商 3 余 2</b>。
          <p className="mt-2">
            <b>自查方法</b>：写完答案立刻看一眼——
            <b>余数是不是比除数小</b>？不小就说明商写小了。
          </p>
          <p className="mt-2">
            这个错误在竖式除法里表现为「某一位的商试小了」。
            养成习惯：每写一个商就在心里乘一下，看剩下的够不够再分。
          </p>
        </Misconception>
        <Misconception wrong="「除法就是把大数除以小数」">
          <b>不一定。</b><TeX math="3\div12" /> 完全合法，
          答案是 <TeX math="0.25" />（或 <TeX math="\frac14" />）——
          意思是「3 个东西分给 12 个人，每人分到四分之一个」。
          <p className="mt-2">
            现在你只学到整数除法，所以碰到的都是大除小。
            但学了分数和小数之后，<b>任何两个数都能相除</b>
            （除数不为 0）。
          </p>
          <p className="mt-2">
            <b>不要把「暂时还没学到」当成「不可以」。</b>
            数学里很多「不能做」的事，往后学了新工具就能做了——
            就像减法一开始「大数减小数」，学了负数以后就没这个限制了。
          </p>
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              今天是星期二，<b>再过 50 天</b>是星期几？
            </>
          }
          options={[
            { text: "星期三", correct: true, explain: "一周 7 天一循环。50÷7 = 7…1，也就是「整整 7 周，再多 1 天」。整周不改变星期几，所以只需从星期二往后数 1 天 —— 星期三。" },
            { text: "星期二", correct: false, explain: "那要求 50 正好是 7 的倍数。可 50÷7 余 1，多出这 1 天，就会往后错开一位。" },
            { text: "星期四", correct: false, explain: "往后数多了一天。余数是 1 不是 2，只往后挪一位。" },
          ]}
        />
        <Quiz
          question={
            <>
              38 个苹果装箱，每箱最多装 8 个，<b>至少</b>需要几个箱子？
            </>
          }
          options={[
            { text: "4 个", correct: false, explain: "4 个箱子只能装 32 个，还剩 6 个苹果没地方放。「至少」意味着所有苹果都要装下。" },
            { text: "5 个", correct: true, explain: "38÷8 = 4…6，4 箱装满后还剩 6 个，这 6 个还要再用 1 个箱子。这是「进一法」：余数不为 0 就要多加一个。" },
            { text: "4 个多一点", correct: false, explain: "箱子不能用「4.75 个」——它是不能拆开的东西。凡是遇到人、船、箱子这类整份的东西，答案必须是整数。" },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          余数看着不起眼，其实是数学里一条大主干的起点。
        </p>
        <p>
          往下一页走，<b>因数与倍数</b>说的就是「余数为 0」的情况——
          「4 是 12 的因数」的意思正是「12 除以 4 余 0」。
          再往后的<b>分数</b>，本质上是「分不尽时，把剩下的那点也算清楚」。
        </p>
        <p>
          往上走，初中会把「余数相同」这件事正式命名为<b>同余</b>，
          写成 <TeX math="a\equiv b\ (\mathrm{mod}\ n)" />。
          用它能判断整除、能解密码题、能证明竞赛难题。
        </p>
        <p>
          最远的地方：你每天用的网上支付和聊天加密，
          底层算法（RSA）算的全是<b>余数</b>——
          几百位的大数相乘取余，正是你今天分糖时做的那件事，
          只不过糖的数量大到没有电脑算不出来。
        </p>
      </Section>
    </>
  );
}
