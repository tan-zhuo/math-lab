import { useState } from "react";
import { Section } from "../../../components/ui/Section";
import { VizPanel } from "../../../components/ui/VizPanel";
import { Slider } from "../../../components/ui/Slider";
import { Reveal } from "../../../components/ui/Reveal";
import { Misconception } from "../../../components/ui/Misconception";
import { Quiz } from "../../../components/ui/Quiz";
import { TeX } from "../../../components/ui/TeX";

/** 把 0~1 的比例格式化成可读的百分数 */
function fmtPct(p: number): string {
  const pct = p * 100;
  if (pct < 0.1) return pct.toFixed(3) + "%";
  if (pct < 1) return pct.toFixed(2) + "%";
  return pct.toFixed(1) + "%";
}

/** 把「一万人里的人数」格式化 */
function fmtCount(n: number): string {
  if (n >= 100) return Math.round(n).toLocaleString();
  return n.toFixed(1);
}

/** 沙盒一：一万人的人群方块图 —— 医学检测场景 */
function PopulationSandbox() {
  // 患病率用对数滑块：t ∈ [-4, -1]，患病率 = 10^t（0.01% ~ 10%）
  const [logPrev, setLogPrev] = useState(-3); // 默认 0.1%
  const [sens, setSens] = useState(0.99); // 灵敏度 P(阳|病)
  const [fpr, setFpr] = useState(0.01); // 假阳性率 P(阳|健康)
  const [tested, setTested] = useState(false);

  const reset = () => {
    setLogPrev(-3);
    setSens(0.99);
    setFpr(0.01);
    setTested(false);
  };

  const prev = Math.pow(10, logPrev);
  const N = 10000;
  const tp = N * prev * sens; // 真患病·检出
  const fn = N * prev * (1 - sens); // 真患病·漏检
  const fp = N * (1 - prev) * fpr; // 健康·误报
  const tn = N * (1 - prev) * (1 - fpr); // 健康·正常
  const posterior = tp / (tp + fp); // P(病 | 阳)

  // 方块图几何：患病列按真实比例，太窄时给最小可见宽度
  const wTrue = prev * 100;
  const w = Math.max(wTrue, 0.7);
  const dimOpacity = tested ? 0.12 : 1;

  return (
    <VizPanel
      title="10000 人的人群方块图：面积 = 人数"
      onReset={reset}
      controls={
        <>
          <Slider
            label="患病率"
            value={logPrev}
            min={-4}
            max={-1}
            step={0.05}
            onChange={setLogPrev}
            format={() => fmtPct(prev)}
          />
          <Slider
            label="灵敏度"
            value={sens}
            min={0.5}
            max={1}
            step={0.005}
            onChange={setSens}
            format={(v) => fmtPct(v)}
          />
          <Slider
            label="假阳性率"
            value={fpr}
            min={0.001}
            max={0.1}
            step={0.001}
            onChange={setFpr}
            format={(v) => fmtPct(v)}
          />
        </>
      }
    >
      <div className="p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setTested((t) => !t)}
            className={`text-sm px-3 py-1.5 rounded-lg font-medium transition-colors ${
              tested
                ? "bg-indigo-500 text-white hover:bg-indigo-600"
                : "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25"
            }`}
          >
            {tested ? "✓ 只看阳性的人（点击还原）" : "▶ 检测呈阳性"}
          </button>
          <span className="text-xs text-zinc-500">
            {tested
              ? "阴性的人已淡出，剩下的就是「拿到阳性报告」的所有人"
              : "先看全体人群的四块面积，再点按钮筛出阳性"}
          </span>
        </div>

        <svg viewBox="0 0 100 100" className="w-full max-w-sm mx-auto block">
          {/* 患病列（左，宽 = 患病率） */}
          <rect x={0} y={0} width={w} height={sens * 100} className="fill-pink-400" />
          <rect
            x={0}
            y={sens * 100}
            width={w}
            height={100 - sens * 100}
            className="fill-pink-400"
            opacity={0.35 * dimOpacity}
          />
          {/* 健康列（右） */}
          <rect x={w} y={0} width={100 - w} height={fpr * 100} className="fill-amber-400" />
          <rect
            x={w}
            y={fpr * 100}
            width={100 - w}
            height={100 - fpr * 100}
            className="fill-zinc-300 dark:fill-zinc-700"
            opacity={dimOpacity}
          />
          <rect
            x={0}
            y={0}
            width={100}
            height={100}
            fill="none"
            className="stroke-zinc-400 dark:stroke-zinc-600"
            strokeWidth={0.4}
          />
        </svg>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400 justify-center">
          <span>
            <span className="inline-block w-2.5 h-2.5 rounded-sm bg-pink-400 mr-1 align-middle" />
            真患病·检出 ≈ {fmtCount(tp)} 人
          </span>
          <span>
            <span className="inline-block w-2.5 h-2.5 rounded-sm bg-pink-400/40 mr-1 align-middle" />
            真患病·漏检 ≈ {fmtCount(fn)} 人
          </span>
          <span>
            <span className="inline-block w-2.5 h-2.5 rounded-sm bg-amber-400 mr-1 align-middle" />
            健康·误报 ≈ {fmtCount(fp)} 人
          </span>
          <span>
            <span className="inline-block w-2.5 h-2.5 rounded-sm bg-zinc-300 dark:bg-zinc-700 mr-1 align-middle" />
            健康·正常 ≈ {fmtCount(tn)} 人
          </span>
        </div>
        {wTrue < 0.7 && (
          <p className="text-xs text-zinc-500 text-center">
            注意：患病列实际比画出来的还要窄（真实宽度 {wTrue.toFixed(2)}
            /100），这里按最小可见宽度显示。
          </p>
        )}

        {tested && (
          <div className="rounded-xl bg-zinc-100 dark:bg-zinc-800/60 p-3 space-y-2">
            <p className="text-sm">
              阳性人群里，<span className="text-pink-500 font-medium">真患病</span> 和{" "}
              <span className="text-amber-500 font-medium">误报</span> 各占多少？
            </p>
            <svg viewBox="0 0 100 8" className="w-full block rounded overflow-hidden">
              <rect x={0} y={0} width={100} height={8} className="fill-amber-400" />
              <rect x={0} y={0} width={posterior * 100} height={8} className="fill-pink-400" />
            </svg>
            <p className="text-sm font-mono tabular-nums">
              P(病 | 阳) = {fmtCount(tp)} / ({fmtCount(tp)} + {fmtCount(fp)}) ={" "}
              <b className="text-pink-500">{fmtPct(posterior)}</b>
            </p>
          </div>
        )}
      </div>
    </VizPanel>
  );
}

/** 由先验和一串证据算出信念曲线（用赔率形式逐步更新） */
function beliefCurve(prior: number, evidence: number[], lrFor: number, lrAgainst: number): number[] {
  let odds = prior / (1 - prior);
  const beliefs = [prior];
  for (const e of evidence) {
    odds *= e > 0 ? lrFor : 1 / lrAgainst;
    beliefs.push(odds / (1 + odds));
  }
  return beliefs;
}

/** 沙盒二：信念更新链 —— 证据一条条积累，信念一步步搬家 */
function BeliefChainSandbox() {
  const [priorA, setPriorA] = useState(0.2);
  const [priorB, setPriorB] = useState(0.8);
  const [lrFor, setLrFor] = useState(4); // 支持证据的似然比
  const [lrAgainst, setLrAgainst] = useState(4); // 反对证据的似然比（信念被除以它）
  const [evidence, setEvidence] = useState<number[]>([]); // +1 支持 / -1 反对

  const reset = () => {
    setPriorA(0.2);
    setPriorB(0.8);
    setLrFor(4);
    setLrAgainst(4);
    setEvidence([]);
  };

  const curveA = beliefCurve(priorA, evidence, lrFor, lrAgainst);
  const curveB = beliefCurve(priorB, evidence, lrFor, lrAgainst);
  const steps = Math.max(evidence.length, 8);

  // 绘图区：x ∈ [40, 440]，y ∈ [15, 195]
  const px = (i: number) => 40 + (i / steps) * 400;
  const py = (b: number) => 195 - b * 180;
  const toPoints = (curve: number[]) => curve.map((b, i) => `${px(i)},${py(b)}`).join(" ");

  return (
    <VizPanel
      title="信念更新链：每条证据把信念搬一步"
      onReset={reset}
      controls={
        <>
          <Slider label="甲的先验" value={priorA} min={0.01} max={0.99} step={0.01} onChange={setPriorA} format={(v) => fmtPct(v)} />
          <Slider label="乙的先验" value={priorB} min={0.01} max={0.99} step={0.01} onChange={setPriorB} format={(v) => fmtPct(v)} />
          <Slider label="支持力度" value={lrFor} min={1} max={20} step={0.5} onChange={setLrFor} format={(v) => "×" + v.toFixed(1)} />
          <Slider label="反对力度" value={lrAgainst} min={1} max={20} step={0.5} onChange={setLrAgainst} format={(v) => "÷" + v.toFixed(1)} />
        </>
      }
    >
      <div className="p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setEvidence((ev) => [...ev, 1])}
            className="text-sm px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25 transition-colors font-medium"
          >
            ▲ 收到一条支持证据
          </button>
          <button
            onClick={() => setEvidence((ev) => [...ev, -1])}
            className="text-sm px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-400 hover:bg-rose-500/25 transition-colors font-medium"
          >
            ▼ 收到一条反对证据
          </button>
          {evidence.length > 0 && (
            <button
              onClick={() => setEvidence((ev) => ev.slice(0, -1))}
              className="text-sm px-3 py-1.5 rounded-lg bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors"
            >
              撤销一条
            </button>
          )}
        </div>

        <svg viewBox="0 0 460 230" className="w-full block">
          {/* 网格与坐标 */}
          {[0, 0.5, 1].map((v) => (
            <g key={v}>
              <line x1={40} y1={py(v)} x2={440} y2={py(v)} className="stroke-zinc-200 dark:stroke-zinc-700" strokeWidth={1} />
              <text x={34} y={py(v) + 3} textAnchor="end" fontSize={10} className="fill-zinc-400 font-mono">
                {v.toFixed(1)}
              </text>
            </g>
          ))}
          <text x={240} y={228} textAnchor="middle" fontSize={10} className="fill-zinc-400">
            证据条数 →
          </text>
          {/* 两条信念折线 */}
          <polyline points={toPoints(curveB)} fill="none" stroke="#f472b6" strokeWidth={2} opacity={0.75} />
          <polyline points={toPoints(curveA)} fill="none" stroke="#818cf8" strokeWidth={2.5} />
          {curveA.map((b, i) => (
            <circle key={`a${i}`} cx={px(i)} cy={py(b)} r={3} fill="#818cf8" />
          ))}
          {curveB.map((b, i) => (
            <circle key={`b${i}`} cx={px(i)} cy={py(b)} r={2.5} fill="#f472b6" opacity={0.75} />
          ))}
          {/* 证据序列标记 */}
          {evidence.map((e, i) => (
            <text
              key={`e${i}`}
              x={px(i + 1)}
              y={212}
              textAnchor="middle"
              fontSize={10}
              className={e > 0 ? "fill-emerald-500" : "fill-rose-500"}
            >
              {e > 0 ? "▲" : "▼"}
            </text>
          ))}
        </svg>

        <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm font-mono tabular-nums">
          <span style={{ color: "#818cf8" }}>甲：{fmtPct(priorA)} → {fmtPct(curveA[curveA.length - 1])}</span>
          <span style={{ color: "#f472b6" }}>乙：{fmtPct(priorB)} → {fmtPct(curveB[curveB.length - 1])}</span>
        </div>
      </div>
    </VizPanel>
  );
}

export default function BayesIntuition() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          「体检报告是阳性」「朋友迟到了半小时」「实验数据支持假说」——生活里我们不断收到
          <b>证据</b>，然后要回答同一个问题：<b>现在该信多少？</b>
          直觉常常答错，而且错得很有规律：我们盯着证据本身有多可靠，却忘了问事情本来有多罕见。
        </p>
        <p>
          贝叶斯定理就是「用证据更新信念」的唯一一套自洽算法。它说的其实很朴素：
          先看<b>基础比例</b>（这事本来多常见），再看<b>证据的放大倍数</b>（这证据在真假两种世界里出现的频率差多少），两者相乘才是答案。
        </p>
      </Section>

      <Section title="核心沙盒：一万人做同一个检测">
        <p>
          想象 10000 个人排成一个大方块去做某种疾病的检测。方块按比例切成四块：左边窄条是
          <b>真患病</b>的人（亮粉 = 被检出，淡粉 = 被漏检），右边大块是<b>健康</b>的人（亮黄 = 被误报成阳性，灰色 = 正常阴性）。
          现在你拿到一份<b>阳性</b>报告——点按钮，看看你到底站在哪群人里。
        </p>
        <PopulationSandbox />
        <p className="text-sm text-zinc-500">
          试试：保持灵敏度 99%、假阳性率 1% 不动，把患病率从 10% 一路拖到
          0.01%，盯住阳性人群里粉色和黄色的面积对比——P(病|阳) 怎么塌下去的？
        </p>
        <p>
          用面积说话，贝叶斯定理就只是一句大白话：
        </p>
        <TeX block math="P(\text{病}\mid\text{阳}) \;=\; \frac{\text{真阳的人数}}{\text{真阳的人数} + \text{假阳的人数}}" />
        <p>
          分母里那块黄色的「假阳」来自庞大的健康人群——哪怕误报率只有
          1%，基数一大，误报的<b>人数</b>就轻松压过真正患病的人数。
        </p>
      </Section>

      <Section title="关键直觉：基础比例是地基">
        <p>
          检测再准，也只是在<b>放大</b>你原有的信念，而不是无中生有地制造确定性。灵敏度
          99%、假阳性率 1% 的检测，大约把「患病的赔率」放大 99 倍——听起来很猛，但如果地基是
          0.1% 的患病率（赔率约 1:999），放大 99 倍后也只有约 1:10，折算回概率才 9% 左右。
        </p>
        <p>
          这就是为什么医生看到罕见病的阳性报告，第一反应往往是「复检」而不是「确诊」：
          <b>先验太小时，一条好证据只能把「几乎不可能」抬到「值得怀疑」</b>。
          楼能盖多高，先看地基有多厚——基础比例就是那个地基。
        </p>
      </Section>

      <Section title="动手操作：信念一步步搬家">
        <p>
          换个视角：把信念画成一条 0 到 1 之间的线。每收到一条证据，贝叶斯就把信念搬一步——用赔率形式写出来特别干净：
        </p>
        <TeX block math="\underbrace{\frac{P(H\mid E)}{P(\neg H\mid E)}}_{\text{后验赔率}} \;=\; \underbrace{\frac{P(H)}{P(\neg H)}}_{\text{先验赔率}} \times \underbrace{\frac{P(E\mid H)}{P(E\mid \neg H)}}_{\text{似然比}}" />
        <p>
          支持证据把赔率<b>乘以</b>似然比，反对证据把赔率<b>除以</b>似然比。下面的甲（紫线）和乙（粉线）先验不同，但收到的是同一串证据。
        </p>
        <BeliefChainSandbox />
        <p className="text-sm text-zinc-500">
          试试：① 先点 3 条支持再点 2 条反对，重置后改成先 2 条反对再 3
          条支持——最后落点一样吗？（乘除法不挑顺序）② 把甲乙先验拉到 5% 和
          95%，连点七八条支持证据，两条线怎么了？
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="在核心沙盒里，把假阳性率一路拖到最小，P(病|阳) 会发生什么？为什么患病率再低也拦不住它？"
          hint="盯住贝叶斯分数的分母：假阳那块黄色面积去哪了？"
        >
          假阳性率趋近 0 时，黄色的「误报」块消失，阳性人群里<b>只剩下真患病的人</b>，P(病|阳)
          冲向 100%。基率谬误的病根从来不是「先验小」本身，而是「先验小 +
          误报存在」的组合：只要证据在「没病的世界」里几乎不会出现（似然比趋于无穷），再小的先验也能被一条证据推到接近确定。
        </Reveal>
        <Reveal
          question="第一次检测阳性后 P(病|阳) 只有 9%，为什么再做一次独立检测、又是阳性，把握就能大幅提高？"
          hint="第二次检测开始时，你的「先验」还是 0.1% 吗？"
        >
          不是。<b>第一次的后验就是第二次的先验</b>：地基已经从 0.1% 换成了
          9%（赔率约 1:10）。同样的检测再放大约 99 倍，赔率变成约
          10:1，概率跳到 90% 上下。这就是贝叶斯的「链式」用法——证据不必一次定乾坤，可以一条一条把信念搬过去，信念更新链画的正是这个过程。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「检测准确率 99%，那我阳性就有 99% 的概率患病」">
          这是经典的<b>基率谬误</b>——把 P(阳|病) 当成了 P(病|阳)，两个条件概率方向相反。反例：患病率
          0.1%、灵敏度 99%、假阳性率 1% 时，一万人里真阳约 10 人、假阳约 100
          人，P(病|阳) = 10/(10+100) ≈ 9%。99% 说的是「病人几乎都会被检出」，没说「阳性的几乎都是病人」——在沙盒里把患病率拖到
          0.1%，面积对比会替你记住这件事。
        </Misconception>
        <Misconception wrong="「先验是主观瞎猜，所以贝叶斯不科学」">
          先验确实可以带主观成分，但它<b>会被证据冲刷掉</b>。在信念更新链里把甲、乙的先验拉到 5% 和
          95%——分歧悬殊——然后连续喂同一串证据：两条线会越靠越近，最后几乎重合。先验只是出发点，证据够多时，不同出发点的人会被推到同一个结论。真正不科学的反而是：收到证据后<b>拒绝更新</b>。
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question="某罕见病患病率 0.5%。检测的灵敏度 100%（患病必阳），假阳性率 5%。随机筛查中某人呈阳性，他患病的概率最接近："
          options={[
            {
              text: "95%",
              correct: false,
              explain: "这是 1 − 假阳性率，说的是「健康人有 95% 概率阴性」，方向反了。",
            },
            {
              text: "约 9%",
              correct: true,
              explain: "一万人里：真阳 = 50 人，假阳 ≈ 9950 × 5% ≈ 498 人。50/(50+498) ≈ 9%。庞大健康人群的 5% 误报，压过了小小的患病人群。",
            },
            {
              text: "约 50%",
              correct: false,
              explain: "只有当真阳与假阳人数恰好相等时才是 50%，这里假阳（约 498 人）是真阳（50 人）的近 10 倍。",
            },
          ]}
        />
        <Quiz
          question={
            <>
              一条证据 E 满足 <TeX math="P(E\mid H) = P(E\mid \neg H)" />
              （假说真假时它出现得一样频繁）。收到 E 后，你对 H 的信念应该：
            </>
          }
          options={[
            {
              text: "上调，因为多了一条证据",
              correct: false,
              explain: "「有证据」不等于「有支持」。E 在两种世界里同样常见，它分辨不出你在哪个世界。",
            },
            {
              text: "完全不变",
              correct: true,
              explain: "似然比 = 1，后验赔率 = 先验赔率 × 1。这样的 E 没有信息量——比如「病人会咳嗽」对诊断没用，如果健康人也同样常咳嗽。",
            },
            {
              text: "下调，因为证据不够有力",
              correct: false,
              explain: "下调需要似然比小于 1，即 E 在假说为假时更常出现。等于 1 时既不奖也不罚。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          「先验 × 似然比 = 后验」这一步乘法，往前接着你学过的<b>条件概率</b>与<b>期望</b>，往后是一整片大陆：垃圾邮件过滤和朴素贝叶斯分类器靠它给每个词算似然比；医学与法庭上的证据评估靠它避开基率谬误；机器学习里的贝叶斯推断，则把「信念」从一个数升级成一整条分布——但骨架始终是这一页的两幅图：<b>面积对比</b>和<b>信念搬家</b>。
        </p>
      </Section>
    </>
  );
}
