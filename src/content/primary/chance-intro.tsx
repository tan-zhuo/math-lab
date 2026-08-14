import { useEffect, useRef, useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/* ---------------- 转盘沙盒 ---------------- */

type ColorKey = "red" | "blue" | "yellow";

const SEGMENTS: { key: ColorKey; frac: number; color: string; label: string; tex: string }[] = [
  { key: "red", frac: 1 / 2, color: "#f87171", label: "红", tex: "\\frac{1}{2}" },
  { key: "blue", frac: 1 / 3, color: "#38bdf8", label: "蓝", tex: "\\frac{1}{3}" },
  { key: "yellow", frac: 1 / 6, color: "#facc15", label: "黄", tex: "\\frac{1}{6}" },
];

/** 从正上方开始、顺时针，画出 [s, e]（0..1 的圈占比）这一段扇形 */
function arcPath(cx: number, cy: number, r: number, s: number, e: number): string {
  const a0 = ((-90 + s * 360) * Math.PI) / 180;
  const a1 = ((-90 + e * 360) * Math.PI) / 180;
  const large = e - s > 0.5 ? 1 : 0;
  return `M ${cx} ${cy} L ${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${
    cx + r * Math.cos(a1)
  } ${cy + r * Math.sin(a1)} Z`;
}

/** 一次随机结果落在哪个颜色（r 是 0..1 的随机数） */
function pickColor(r: number): ColorKey {
  if (r < 1 / 2) return "red";
  if (r < 1 / 2 + 1 / 3) return "blue";
  return "yellow";
}

function SpinnerSandbox() {
  const [counts, setCounts] = useState<Record<ColorKey, number>>({ red: 0, blue: 0, yellow: 0 });
  const [angle, setAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const rafRef = useRef(0);

  // 组件卸载时取消还没跑完的动画
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const reset = () => {
    cancelAnimationFrame(rafRef.current);
    setSpinning(false);
    setCounts({ red: 0, blue: 0, yellow: 0 });
    setAngle(0);
  };

  /** 转一次：真的把盘转起来，停在随机位置 */
  const spinOnce = () => {
    if (spinning) return;
    const r = Math.random();
    const color = pickColor(r);
    // 指针固定在正上方：盘转 θ 度后，指针指向圈上 (360-θ)/360 的位置
    const desired = (360 - 360 * r) % 360;
    const start = angle % 360;
    const delta = 3 * 360 + ((((desired - start) % 360) + 360) % 360);
    const t0 = performance.now();
    setSpinning(true);
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / 1200);
      const e = 1 - Math.pow(1 - t, 3); // 先快后慢，像真转盘
      setAngle(start + delta * e);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setSpinning(false);
        setCounts((c) => ({ ...c, [color]: c[color] + 1 }));
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  /** 快进：一口气转 100 次（不放动画，直接记账） */
  const spin100 = () => {
    if (spinning) return;
    setCounts((c) => {
      const next = { ...c };
      for (let i = 0; i < 100; i++) next[pickColor(Math.random())]++;
      return next;
    });
    setAngle((a) => (a % 360) + 360 * Math.random());
  };

  const total = counts.red + counts.blue + counts.yellow;
  const barX = [252, 330, 408];
  const baseY = 186;
  const maxH = 140;

  let acc = 0;
  const sectors = SEGMENTS.map((seg) => {
    const s = acc;
    acc += seg.frac;
    return { ...seg, s, e: acc };
  });

  return (
    <VizPanel
      title="转盘：一次没规律，一千次有规律"
      onReset={reset}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={spinOnce}
            disabled={spinning}
            className="text-sm px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 disabled:opacity-40 transition-colors"
          >
            ▶ 转一次
          </button>
          <button
            onClick={spin100}
            disabled={spinning}
            className="text-sm px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25 disabled:opacity-40 transition-colors"
          >
            ⏩ 快进：转 100 次
          </button>
          <span className="text-sm text-zinc-500 dark:text-zinc-400 ml-auto font-mono tabular-nums">
            已转 {total} 次
          </span>
        </div>
      }
    >
      <svg viewBox="0 0 480 220" className="w-full">
        {/* 转盘本体（旋转的是扇区，指针不动） */}
        <g transform={`rotate(${angle} 110 112)`}>
          {sectors.map((seg) => (
            <path key={seg.key} d={arcPath(110, 112, 82, seg.s, seg.e)} fill={seg.color} />
          ))}
          <circle cx={110} cy={112} r={82} fill="none" strokeWidth={3} className="stroke-zinc-400 dark:stroke-zinc-500" />
          <circle cx={110} cy={112} r={6} className="fill-zinc-500 dark:fill-zinc-400" />
        </g>
        {/* 固定指针 */}
        <polygon points="110,44 101,22 119,22" className="fill-zinc-700 dark:fill-zinc-200" />
        <text x={110} y={212} textAnchor="middle" fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
          红占一半，蓝占三分之一，黄占六分之一
        </text>

        {/* 实时柱状图：出现次数的占比 */}
        {sectors.map((seg, i) => {
          const frac = total === 0 ? 0 : counts[seg.key] / total;
          const h = frac * maxH;
          const targetY = baseY - seg.frac * maxH;
          return (
            <g key={seg.key}>
              <rect x={barX[i]} y={baseY - h} width={52} height={h} rx={4} fill={seg.color} opacity={0.9} />
              {/* 虚线 = 扇区大小（占比应该靠近的目标线） */}
              <line
                x1={barX[i] - 8}
                y1={targetY}
                x2={barX[i] + 60}
                y2={targetY}
                strokeWidth={1.5}
                strokeDasharray="5 4"
                className="stroke-zinc-500 dark:stroke-zinc-400"
              />
              <text
                x={barX[i] + 26}
                y={baseY - h - 6}
                textAnchor="middle"
                fontSize={12}
                className="fill-zinc-600 dark:fill-zinc-300 font-mono"
              >
                {total === 0 ? "—" : `${Math.round(frac * 100)}%`}
              </text>
              <text x={barX[i] + 26} y={baseY + 16} textAnchor="middle" fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
                {seg.label} {counts[seg.key]} 次
              </text>
            </g>
          );
        })}
        <line x1={238} y1={baseY} x2={472} y2={baseY} strokeWidth={2} className="stroke-zinc-400 dark:stroke-zinc-500" />
        <text x={355} y={212} textAnchor="middle" fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
          虚线 = 扇区的大小，柱子会慢慢贴上去
        </text>
      </svg>
    </VizPanel>
  );
}

/* ---------------- 抛硬币沙盒 ---------------- */

type Face = "正" | "反";

function trailingRun(seq: Face[]): { face: Face | null; len: number } {
  if (seq.length === 0) return { face: null, len: 0 };
  const face = seq[seq.length - 1];
  let len = 0;
  for (let i = seq.length - 1; i >= 0 && seq[i] === face; i--) len++;
  return { face, len };
}

function CoinSandbox() {
  const [st, setSt] = useState<{ seq: Face[]; after: { h: number; t: number } }>({
    seq: [],
    after: { h: 0, t: 0 },
  });

  const reset = () => setSt({ seq: [], after: { h: 0, t: 0 } });

  /** 抛 n 次。顺便记一笔账：每次「连着 3 个正面之后」的那一抛，结果是什么 */
  const flip = (n: number) => {
    setSt((prev) => {
      const seq = [...prev.seq];
      const after = { ...prev.after };
      for (let i = 0; i < n; i++) {
        const run = trailingRun(seq);
        const f: Face = Math.random() < 0.5 ? "正" : "反";
        if (run.face === "正" && run.len >= 3) {
          if (f === "正") after.h++;
          else after.t++;
        }
        seq.push(f);
      }
      return { seq, after };
    });
  };

  const heads = st.seq.filter((f) => f === "正").length;
  const total = st.seq.length;
  const run = trailingRun(st.seq);
  const shown = st.seq.slice(-24);
  const afterTotal = st.after.h + st.after.t;

  return (
    <VizPanel
      title="抛硬币：硬币没有记性"
      onReset={reset}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => flip(1)}
            className="text-sm px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
          >
            ▶ 抛一次
          </button>
          <button
            onClick={() => flip(20)}
            className="text-sm px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25 transition-colors"
          >
            ⏩ 连抛 20 次
          </button>
          <span className="text-sm text-zinc-500 dark:text-zinc-400 ml-auto font-mono tabular-nums">
            共 {total} 次
          </span>
        </div>
      }
    >
      <div className="px-4 py-4 space-y-3">
        {/* 最近的抛掷序列 */}
        <div className="flex flex-wrap gap-1.5 min-h-9 items-center">
          {shown.length === 0 && (
            <span className="text-sm text-zinc-400 dark:text-zinc-500">点「抛一次」，硬币的故事从这里开始……</span>
          )}
          {shown.map((f, i) => (
            <span
              key={total - shown.length + i}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold select-none ${
                f === "正"
                  ? "bg-yellow-400/90 text-yellow-950"
                  : "bg-zinc-300 dark:bg-zinc-600 text-zinc-700 dark:text-zinc-200"
              }`}
            >
              {f}
            </span>
          ))}
          {total > 24 && <span className="text-xs text-zinc-400 dark:text-zinc-500">（只显示最近 24 次）</span>}
        </div>

        {/* 正反面占比条 */}
        {total > 0 && (
          <div>
            <div className="flex h-5 rounded-full overflow-hidden text-[10px] font-bold">
              <div
                className="bg-yellow-400/90 text-yellow-950 flex items-center justify-center transition-all duration-300"
                style={{ width: `${Math.max(4, (heads / total) * 100)}%` }}
              >
                正
              </div>
              <div
                className="bg-zinc-300 dark:bg-zinc-600 text-zinc-700 dark:text-zinc-200 flex items-center justify-center transition-all duration-300"
                style={{ width: `${Math.max(4, ((total - heads) / total) * 100)}%` }}
              >
                反
              </div>
            </div>
            <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
              正面 {heads} 次（{Math.round((heads / total) * 100)}%） · 反面 {total - heads} 次（
              {Math.round(((total - heads) / total) * 100)}%）
            </p>
          </div>
        )}

        {/* 连出提醒：破除「该轮到反面了」 */}
        {run.len >= 3 && (
          <p className="text-sm rounded-lg px-3 py-2 bg-amber-500/10 text-amber-700 dark:text-amber-400">
            已经连着 {run.len} 个<b>{run.face}</b>面了！猜猜下一次？——机会还是一半一半。硬币不记得刚才发生了什么。
          </p>
        )}

        {/* 「连 3 个正面之后」的账本 */}
        {afterTotal > 0 && (
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            📒 账本：到目前为止，「连着 3 个及以上正面」之后的那一抛，出了正面 <b>{st.after.h}</b> 次、反面{" "}
            <b>{st.after.t}</b> 次。抛得越多，这两个数越接近——「该出反面了」并不存在。
          </p>
        )}
      </div>
    </VizPanel>
  );
}

/* ---------------- 页面正文 ---------------- */

export default function ChanceIntro() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          明天会不会下雨？石头剪刀布谁会赢？转盘会停在哪个颜色？这些事没人能提前知道答案。
          但「不知道」不等于「没规律」——有些事情<b>更容易发生</b>，有些事情<b>很难发生</b>。
        </p>
        <p>
          数学有一个专门的本领，用来给「容易」和「难」称重量，这就是<b>可能性</b>。
          它的秘密藏在一个反差里：一次的结果乱糟糟，很多次的结果却整整齐齐。下面亲眼看看。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：转盘里的秘密">
        <p>
          这个转盘上，红色占了一半（<TeX math="\frac{1}{2}" />
          ），蓝色占三分之一（<TeX math="\frac{1}{3}" />
          ），黄色只占一小角（<TeX math="\frac{1}{6}" />
          ）。右边的柱子记录每种颜色出现的次数占比，虚线是每个扇区本来的大小。
        </p>
        <SpinnerSandbox />
        <p className="text-sm text-zinc-500">
          试试：先只按「转一次」，转 5 次——柱子和虚线差得远吧？再连按几下「快进」，转到几百次，注意看柱子怎么悄悄贴向虚线。
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          转 5 次，可能红色一次都没出——就像抓一小把彩色糖豆，颜色全凭运气。
          但转 500 次，红色差不多就是一半——就像把整罐糖豆倒出来数，比例基本跑不掉。
          <b>次数越多，偶然的忽多忽少互相抵消，规律就露出来了。</b>
        </p>
        <p>
          所以可能性说的不是「下一次会怎样」，而是「<b>长远看，大约多常发生</b>」。
          扇区越大，可能性越大：红色占一半，长远看差不多每 2 次出 1 次；黄色占{" "}
          <TeX math="\frac{1}{6}" />
          ，长远看差不多每 6 次出 1 次。可能性就是一块「机会蛋糕」里你分到的那一角。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：硬币有记性吗">
        <p>
          硬币正反两面一样大，所以正面的可能性是一半。现在做个实验：一直抛，
          等出现「连着好几个正面」的时候，停下来猜一猜——下一次是不是「该出反面」了？
        </p>
        <CoinSandbox />
        <p className="text-sm text-zinc-500">
          试试：连抛几百次，看看「连 3 个正面之后」的账本——之后出正面和出反面的次数，是不是差不多一样多？
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="转 10 次，红色的占比可能离一半很远；转 1000 次却总是很接近一半。为什么次数多了反而『听话』？"
          hint="想想抓一小把糖豆和倒出一整罐糖豆的区别。"
        >
          转得少的时候，一两次的运气就能把占比拽得东倒西歪：10 次里多出 2 次红，占比就多了 20%。
          转得多的时候，一两次的运气几乎不算什么：1000 次里多 2 次，占比只动 0.2%。
          这次偏多、下次偏少，大量的偶然互相抵消，剩下的就是扇区大小定好的规律。
          这个现象长大后有个响亮的名字，叫<b>大数定律</b>。
        </Reveal>
        <Reveal
          question="黄色占六分之一。那转 6 次，是不是保证能出一次黄色？"
          hint="转盘记得你前 5 次转了什么吗？"
        >
          不保证。每一次转，黄色都只有 <TeX math="\frac{1}{6}" /> 的机会，转盘完全不记得之前发生过什么，
          所以 6 次全不是黄色，完全可能（其实还挺常见）。「六分之一」说的是长远的平均：
          转 600 次，黄色大约出 100 次上下——但绝不是掐着点每 6 次报到一次。
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「转了 3 次都是红色，下次肯定不是红色了！」">
          转盘没有记性。每一次转都是全新的开始，红色的机会永远是一半，跟前面转出过什么毫无关系。
          你可以在沙盒里验证：等出现连着 3 个红色（或者硬币连着 3 个正面），盯着「下一次」看——
          账本会告诉你，下一次出红和不出红的次数其实差不多。觉得「该换颜色了」，是大人也常犯的错误，
          它有个名字叫「赌徒谬误」。
        </Misconception>
        <Misconception wrong="「可能性是一半，就是每两次必出一次。」">
          「一半」是长远的平均，不是排好的值日表。抛 2 次硬币，可能两次都是正面，也可能两次都是反面——
          「恰好一正一反」反而只有一半的机会。在沙盒里连抛 20 次看看：正面很少恰好是 10 次，
          但抛上几百次，占比会稳稳地待在 50% 附近。可能性管得住「大约多常」，管不住「哪一次」。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question="转盘一半是红色。转 2 次，会怎样？"
          options={[
            {
              text: "一定恰好出 1 次红色",
              correct: false,
              explain: "不一定！两次都红、两次都不红，都很正常。「一半」不是排班表。",
            },
            {
              text: "说不准，但转很多很多次后，红色大约占一半",
              correct: true,
              explain: "对！可能性管的是长远的占比，不是某一次、某两次的结果。",
            },
            {
              text: "红色一次也不会出",
              correct: false,
              explain: "红色占一半，机会很大，说「一次也不会出」肯定不对。",
            },
          ]}
        />
        <Quiz
          question="抛硬币，已经连着出了 4 个正面。下一次出正面的可能性是多少？"
          options={[
            {
              text: "比一半小，该轮到反面了",
              correct: false,
              explain: "硬币没有记性，不存在「轮到」。这正是赌徒谬误。",
            },
            {
              text: "比一半大，正面「手气正旺」",
              correct: false,
              explain: "也不对。硬币不会发热也不会走运，每一次都是全新的一半一半。",
            },
            {
              text: "还是一半",
              correct: true,
              explain: "对！硬币两面没变，每一次抛都和之前无关，正面永远是一半的机会。",
            },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          今天你用眼睛看出了规律：<b>扇区多大，长远占比就多大</b>。到了初中，这个感觉会变成一个精确的数——
          概率。比如红色的概率写成 <TeX math="P(\text{红}) = \frac{1}{2}" />
          ，黄色是 <TeX math="P(\text{黄}) = \frac{1}{6}" />
          。再往后，你还会学怎么把几件事的概率加起来、乘起来，去算复杂得多的运气问题——
          天气预报里的「降水概率 70%」，就是这套本领的作品。
        </p>
      </Section>
    </>
  );
}
