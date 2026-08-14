import { useState, type ReactNode } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 一个「百」：10×10 的大方块 */
function HundredBlock({ x, y }: { x: number; y: number }) {
  const lines: ReactNode[] = [];
  for (let i = 1; i < 10; i++) {
    lines.push(
      <line key={`v${i}`} x1={x + i * 6} y1={y} x2={x + i * 6} y2={y + 60} />,
      <line key={`h${i}`} x1={x} y1={y + i * 6} x2={x + 60} y2={y + i * 6} />
    );
  }
  return (
    <g>
      <rect x={x} y={y} width={60} height={60} rx={2} fill="#818cf8" />
      <g className="stroke-white dark:stroke-zinc-900" strokeOpacity={0.35} strokeWidth={1}>
        {lines}
      </g>
    </g>
  );
}

/** 一个「十」：1×10 的长条 */
function TenRod({ x, y }: { x: number; y: number }) {
  const lines: ReactNode[] = [];
  for (let i = 1; i < 10; i++) {
    lines.push(<line key={i} x1={x} y1={y + i * 6} x2={x + 6} y2={y + i * 6} />);
  }
  return (
    <g>
      <rect x={x} y={y} width={6} height={60} rx={1} fill="#34d399" />
      <g className="stroke-white dark:stroke-zinc-900" strokeOpacity={0.4} strokeWidth={1}>
        {lines}
      </g>
    </g>
  );
}

/** 沙盒一：十进制积木 —— 数量自动打包 */
function BlocksSandbox() {
  const [n, setN] = useState(347);
  const h = Math.floor(n / 100);
  const t = Math.floor((n % 100) / 10);
  const o = n % 10;

  return (
    <VizPanel
      title="拖滑块，看数字自动「打包」"
      onReset={() => setN(347)}
      controls={
        <Slider label="数量" value={n} min={0} max={999} step={1} onChange={setN} />
      }
    >
      <svg viewBox="0 0 500 178" className="w-full">
        {/* 分区标签与分隔线 */}
        <text x={170} y={16} textAnchor="middle" fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
          百（{h} 个大方块）
        </text>
        <text x={396} y={16} textAnchor="middle" fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
          十（{t} 根条）
        </text>
        <text x={472} y={16} textAnchor="middle" fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
          一（{o} 格）
        </text>
        <line x1={342} y1={24} x2={342} y2={166} strokeDasharray="3 4" className="stroke-zinc-300 dark:stroke-zinc-700" />
        <line x1={450} y1={24} x2={450} y2={166} strokeDasharray="3 4" className="stroke-zinc-300 dark:stroke-zinc-700" />

        {Array.from({ length: h }, (_, i) => (
          <HundredBlock key={`h${i}`} x={10 + (i % 5) * 66} y={30 + Math.floor(i / 5) * 66} />
        ))}
        {Array.from({ length: t }, (_, i) => (
          <TenRod key={`t${i}`} x={352 + i * 10} y={100} />
        ))}
        {Array.from({ length: o }, (_, i) => (
          <rect key={`o${i}`} x={466} y={154 - i * 8} width={6} height={6} rx={1} fill="#facc15" />
        ))}
        {n === 0 && (
          <text x={250} y={100} textAnchor="middle" fontSize={13} className="fill-zinc-400 dark:fill-zinc-500">
            0 = 一块积木都没有，但「0」这个位置可重要了！
          </text>
        )}
      </svg>
      <div className="px-4 pb-3 text-center font-medium">
        {n} = {h} 个百 + {t} 个十 + {o} 个一，也就是{" "}
        <TeX math={`${h}\\times 100 + ${t}\\times 10 + ${o}\\times 1`} />
      </div>
    </VizPanel>
  );
}

/** 沙盒二：打包 / 拆包 —— 进位的本质 */
function PackSandbox() {
  const [tens, setTens] = useState(1);
  const [ones, setOnes] = useState(13);
  const total = tens * 10 + ones;
  const reset = () => {
    setTens(1);
    setOnes(13);
  };

  return (
    <VizPanel title="打包和拆包：总数永远不变" onReset={reset}>
      <svg viewBox="0 0 420 120" className="w-full">
        <text x={70} y={18} textAnchor="middle" fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
          {tens} 根「十」
        </text>
        {/* 横放的十条 */}
        {Array.from({ length: tens }, (_, i) => (
          <g key={`t${i}`}>
            <rect x={20} y={30 + i * 12} width={100} height={8} rx={2} fill="#34d399" />
            {Array.from({ length: 9 }, (_, k) => (
              <line
                key={k}
                x1={20 + (k + 1) * 10}
                y1={30 + i * 12}
                x2={20 + (k + 1) * 10}
                y2={38 + i * 12}
                className="stroke-white dark:stroke-zinc-900"
                strokeOpacity={0.4}
              />
            ))}
          </g>
        ))}
        <text x={290} y={18} textAnchor="middle" fontSize={12} className="fill-zinc-500 dark:fill-zinc-400">
          {ones} 个「一」
        </text>
        {/* 散装的一，10 个一行 —— 满 10 就该打包啦 */}
        {Array.from({ length: ones }, (_, i) => (
          <rect
            key={`o${i}`}
            x={200 + (i % 10) * 12}
            y={30 + Math.floor(i / 10) * 12}
            width={9}
            height={9}
            rx={2}
            fill="#facc15"
          />
        ))}
        <text x={210} y={112} fontSize={12} className="fill-zinc-600 dark:fill-zinc-300" textAnchor="middle">
          总数一直是 {total}，一个没多，一个没少
        </text>
      </svg>
      <div className="px-4 pb-4 flex flex-wrap gap-2 justify-center">
        <button
          onClick={() => ones >= 10 && (setOnes(ones - 10), setTens(tens + 1))}
          disabled={ones < 10}
          className="text-sm px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          📦 打包：10 个一 → 1 个十
        </button>
        <button
          onClick={() => tens >= 1 && (setTens(tens - 1), setOnes(ones + 10))}
          disabled={tens < 1}
          className="text-sm px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-400 hover:bg-amber-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          ✂️ 拆包：1 个十 → 10 个一
        </button>
      </div>
    </VizPanel>
  );
}

export default function NumberSense() {
  return (
    <>
      <Section icon="🎯" title="为什么需要它">
        <p>
          很久很久以前，牧羊人数羊：一只、两只、三只……羊多了怎么办？总不能发明一万个不同的名字吧！
          于是人们想了个聪明办法：<b>满 10 个就捆成一捆</b>。捆多了，再把 10 捆捆成一大捆。
        </p>
        <p>
          这就是十进制。我们只用 0 到 9 这十个符号，就能写出任何大数——秘密全在
          <b>「一个数字站在哪个位置」</b>上。
        </p>
      </Section>

      <Section icon="🧪" title="核心沙盒：十进制积木">
        <p>
          想象你有一大堆小积木。每凑够 10 个小格，就拼成 1 根长条；每凑够 10 根长条，就拼成 1 块大方块。
          注意看：数字变大时，积木是怎么自动「打包」的。
        </p>
        <BlocksSandbox />
        <p className="text-sm text-zinc-500">
          试试：拖到 99，再拖到 100，看积木「哗」地变成一整块大方块！再试试 505，中间的「十」区为什么空空的？
        </p>
      </Section>

      <Section icon="💡" title="关键直觉">
        <p>
          数不是纸上的符号，是<b>「多少」的感觉</b>。347 不是「三四七」三个字，
          而是 3 块大方块、4 根长条、7 个小格——闭上眼睛你都能「看见」它有多少。
        </p>
        <p>
          同一个数字「3」，站在不同的位置，身价完全不同：在个位它是 3 个小格，
          在百位它是 300 个小格！这就是<b>位值</b>——位置决定价值。
        </p>
      </Section>

      <Section icon="➕" title="动手操作：打包与拆包">
        <p>
          竖式里神秘的「进位 1」到底是什么？其实就是<b>打包</b>：个位凑够了 10 个，
          打包成 1 根「十」条，搬到十位去。借位则是反过来<b>拆包</b>。按按下面的按钮试试。
        </p>
        <PackSandbox />
        <p className="text-sm text-zinc-500">
          试试：一直打包，能包到几根条？一直拆包，会有多少散块？不管怎么折腾，总数为什么一动不动？
        </p>
      </Section>

      <Section icon="🤔" title="想一想">
        <Reveal
          question="「10」这个数里，1 和 0 各自在说什么悄悄话？"
          hint="想想积木：数到十的时候，散块都去哪了？"
        >
          1 站在十位，说的是「这里有 1 捆（1 根十条）」；0 站在个位，说的是「散块一个都不剩」。
          所以 10 的意思是：<b>正好打成了一包，零头为零</b>。0 不是「没有意义」，它在帮 1 占好位置呢。
        </Reveal>
        <Reveal
          question="如果外星人有 5 根手指，喜欢 5 个 5 个打包，那他们会把「7」写成什么样？"
          hint="7 个积木，先尽量捆成 5 个一捆的，剩下几个散的？"
        >
          7 = 1 捆（5 个）+ 2 个散的，所以外星人会写成「12」——1 表示一捆五，2 表示两个一。
          瞧，<b>打包方式变了，写法就变了，但东西的多少没变</b>。我们用十进制，只是因为人类正好有 10 根手指！
        </Reveal>
      </Section>

      <Section icon="⚠️" title="常见误解">
        <Misconception wrong="「37 和 73 用的数字一样，所以差不多大」">
          位置完全不同！37 是 3 捆加 7 个散的；73 是 7 捆加 3 个散的。
          用积木一摆就露馅了：73 比 37 整整多出 36 个小格。
          <b>数字的位置比数字本身更重要</b>——这就是为什么 19 比 91 小得多。
        </Misconception>
        <Misconception wrong="「0 什么都不是，写不写无所谓」">
          试试把 305 里的 0 扔掉——变成 35 了！差了 270 呢。
          0 是最尽职的「占位员」：它站在十位，是在大声宣布「十位上一根条都没有」，
          这样 3 才能稳稳站在百位上。没有 0，整个十进制都要乱套。
        </Misconception>
      </Section>

      <Section icon="✏️" title="自己试一试">
        <Quiz
          question="10 根「十」条打包在一起，变成什么？"
          options={[
            { text: "1 个「百」大方块", correct: true, explain: "对！10 个十就是 100。满 10 就打包，是十进制永远的规矩。" },
            { text: "20 个「一」", correct: false, explain: "10 根十条是 100 个小格，不是 20 个哦。每根条里藏着 10 个小格呢。" },
            { text: "1 根更长的「十」条", correct: false, explain: "十进制里没有「超长条」——凑满 10 根就要升级成大方块，搬去百位。" },
          ]}
        />
        <Quiz
          question="用 4、0、7 三张数字卡片，能摆出的最大的数是多少？"
          options={[
            { text: "740", correct: true, explain: "最大的数字要站最值钱的位置：7 站百位、4 站十位、0 站个位，就是 740。" },
            { text: "704", correct: false, explain: "很接近了！但 4 站十位比站个位更值钱：740 比 704 大 36。" },
            { text: "047", correct: false, explain: "这其实就是 47——0 站在最前面帮不上忙，等于浪费了一张卡片。" },
          ]}
        />
      </Section>

      <Section icon="🔗" title="它通向哪里">
        <p>
          有了「数是多少、位置定价值」的感觉，下一步就好玩了：把积木<b>摆成方阵</b>，
          你会发现乘法根本不用死记硬背——它就是数一块长方形有多大。下一站：「乘法就是面积」。
        </p>
      </Section>
    </>
  );
}
