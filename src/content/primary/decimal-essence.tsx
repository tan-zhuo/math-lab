import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Slider } from "../../components/ui/Slider";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/** 沙盒一：位值放大镜 —— 把格子十等分，一层层钻进去找目标数 */
function MagnifierSandbox() {
  // 目标数用「千分之几」的整数存，避免小数误差：437 表示 0.437
  const [v, setV] = useState(437);
  const [level, setLevel] = useState(0); // 已放大次数：0、1、2
  const reset = () => {
    setV(437);
    setLevel(0);
  };

  const t = v / 1000;
  const cs = level === 0 ? 100 : level === 1 ? 10 : 1; // 当前每格 = 千分之 cs
  const startInt = Math.floor(v / (cs * 10)) * (cs * 10); // 当前窗口左端（千分数）
  const hi = Math.floor(v / cs) % 10; // 目标住在几号格
  const digits = [Math.floor(v / 100), Math.floor(v / 10) % 10, v % 10];

  const X0 = 35;
  const X1 = 445;
  const cw = (X1 - X0) / 10;
  // 顶部「全景条」上，当前窗口的位置
  const cx0 = X0 + (startInt / 1000) * (X1 - X0);
  const cx1 = X0 + ((startInt + cs * 10) / 1000) * (X1 - X0);
  // 目标点在放大后主轴上的位置
  const dotX = X0 + ((v - startInt) / (cs * 10)) * (X1 - X0);

  const boundaryLabel = (k: number) => {
    const b = startInt + k * cs;
    if (b === 0) return "0";
    if (b === 1000) return "1";
    return (b / 1000).toFixed(level + 1);
  };

  return (
    <VizPanel
      title="位值放大镜：一层层找到目标数住在哪个格子"
      onReset={reset}
      controls={
        <>
          <Slider
            label="目标数"
            value={v}
            min={0}
            max={999}
            step={1}
            onChange={(n) => setV(n)}
            format={(n) => (n / 1000).toFixed(3)}
          />
          <div className="flex flex-wrap items-center gap-2 pt-1 text-sm">
            <button
              onClick={() => setLevel(Math.min(2, level + 1))}
              disabled={level >= 2}
              className="px-3 py-1 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/25 disabled:opacity-40 disabled:hover:bg-indigo-500/15 transition-colors font-medium"
            >
              放大 ×10
            </button>
            <button
              onClick={() => setLevel(Math.max(0, level - 1))}
              disabled={level <= 0}
              className="px-3 py-1 rounded-lg bg-zinc-500/15 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-500/25 disabled:opacity-40 disabled:hover:bg-zinc-500/15 transition-colors"
            >
              缩小
            </button>
            <span className="text-zinc-500">
              {level === 0 && "现在每格是 1/10，粉色点在几号格里？"}
              {level === 1 && "钻进来了！现在每格是 1/100。"}
              {level === 2 && "又钻进一层，每格只有 1/1000 了。"}
            </span>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 480 138" className="w-full">
        {/* 顶部全景条：0 到 1，标出当前窗口在哪 */}
        <line x1={X0} y1={26} x2={X1} y2={26} strokeWidth={2} className="stroke-zinc-400 dark:stroke-zinc-500" />
        <text x={X0} y={16} textAnchor="middle" fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">0</text>
        <text x={X1} y={16} textAnchor="middle" fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">1</text>
        <rect
          x={cx0}
          y={21}
          width={Math.max(cx1 - cx0, 3)}
          height={10}
          rx={2}
          fill="#818cf8"
          opacity={0.75}
          className="transition-all duration-300"
        />
        {/* 放大镜的两条虚线：把小窗口「拉开」成整条主轴 */}
        <line x1={cx0} y1={31} x2={X0} y2={60} strokeDasharray="3 4" className="stroke-indigo-400 transition-all duration-300" />
        <line x1={cx1} y1={31} x2={X1} y2={60} strokeDasharray="3 4" className="stroke-indigo-400 transition-all duration-300" />

        {/* 主轴：当前窗口十等分成 10 个带门牌号的格子 */}
        {Array.from({ length: 10 }, (_, k) => (
          <rect
            key={k}
            x={X0 + k * cw}
            y={62}
            width={cw}
            height={40}
            fill={k === hi ? "#818cf8" : undefined}
            opacity={k === hi ? 0.6 : k % 2 === 0 ? 0.8 : 0.45}
            className={k === hi ? "transition-all duration-200" : "fill-zinc-200 dark:fill-zinc-700"}
          />
        ))}
        {Array.from({ length: 11 }, (_, k) => (
          <line
            key={k}
            x1={X0 + k * cw}
            y1={62}
            x2={X0 + k * cw}
            y2={102}
            strokeWidth={1.5}
            className="stroke-white dark:stroke-zinc-900"
          />
        ))}
        {/* 门牌号：正好就是小数的下一位数字 */}
        {Array.from({ length: 10 }, (_, k) => (
          <text
            key={k}
            x={X0 + k * cw + cw / 2}
            y={87}
            textAnchor="middle"
            fontSize={12}
            fontWeight={k === hi ? "bold" : "normal"}
            className={k === hi ? "fill-white" : "fill-zinc-500 dark:fill-zinc-400"}
          >
            {k}
          </text>
        ))}
        <line x1={X0} y1={102} x2={X1} y2={102} strokeWidth={2} className="stroke-zinc-400 dark:stroke-zinc-500" />
        {Array.from({ length: 11 }, (_, k) => (
          <text
            key={k}
            x={X0 + k * cw}
            y={118}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-zinc-500 dark:fill-zinc-400"
          >
            {boundaryLabel(k)}
          </text>
        ))}
        {/* 目标点 */}
        <circle cx={dotX} cy={102} r={5.5} fill="#f472b6" className="transition-all duration-200" />
        <text x={dotX} y={57} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#f472b6" className="transition-all duration-200">
          {t.toFixed(3)}
        </text>
      </svg>
      <div className="px-4 pb-3 text-center text-sm font-medium">
        <span className="text-zinc-500">套娃地址：</span>
        <span className="font-mono">{t.toFixed(3)}</span>
        {digits.map((d, i) => (
          <span key={i} className={i < level + 1 ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-400 dark:text-zinc-600"}>
            {" "}→ 进 {d} 号格
          </span>
        ))}
        {level === 2 && (
          <div className="mt-1 text-emerald-600 dark:text-emerald-400">
            找到了！三层门牌号 {digits[0]}、{digits[1]}、{digits[2]}，连起来就是小数点后的三位。
          </div>
        )}
      </div>
    </VizPanel>
  );
}

/** 沙盒二 A：两个小数比大小 —— 看长度，别看位数 */
function CompareSandbox() {
  // 同样用整数存：a 是十分之几（0..10），b 是百分之几（0..100）
  const [a, setA] = useState(8);
  const [b, setB] = useState(35);
  const reset = () => {
    setA(8);
    setB(35);
  };
  const X0 = 35;
  const W = 380;
  const aStr = (a / 10).toFixed(1);
  const bStr = (b / 100).toFixed(2);
  const cmp = a * 10 - b; // 都换算成百分数再比

  const bar = (y: number, frac: number, color: string, label: string) => (
    <g>
      <rect x={X0} y={y} width={W} height={28} rx={4} fill="none" strokeWidth={2} className="stroke-zinc-400 dark:stroke-zinc-500" />
      {Array.from({ length: 9 }, (_, k) => (
        <line
          key={k}
          x1={X0 + ((k + 1) / 10) * W}
          y1={y}
          x2={X0 + ((k + 1) / 10) * W}
          y2={y + 28}
          strokeWidth={1}
          opacity={0.5}
          className="stroke-zinc-300 dark:stroke-zinc-600"
        />
      ))}
      {frac > 0 && <rect x={X0} y={y} width={frac * W} height={28} rx={4} fill={color} opacity={0.85} className="transition-all duration-200" />}
      <text x={X0 + W + 8} y={y + 19} fontSize={14} fontWeight="bold" fill={color}>
        {label}
      </text>
    </g>
  );

  return (
    <VizPanel
      title="两条一样长的 0 到 1 长条：谁涂得长，谁就大"
      onReset={reset}
      controls={
        <>
          <Slider label="粉色小数" value={a} min={0} max={10} step={1} onChange={setA} format={(n) => (n / 10).toFixed(1)} />
          <Slider label="蓝色小数" value={b} min={0} max={100} step={1} onChange={setB} format={(n) => (n / 100).toFixed(2)} />
        </>
      }
    >
      <svg viewBox="0 0 480 108" className="w-full">
        {bar(14, a / 10, "#f472b6", aStr)}
        {bar(64, b / 100, "#38bdf8", bStr)}
        {/* 对齐参考线：从粉条末端垂下来，方便对比 */}
        <line
          x1={X0 + (a / 10) * W}
          y1={8}
          x2={X0 + (a / 10) * W}
          y2={98}
          strokeDasharray="3 4"
          className="stroke-zinc-400 dark:stroke-zinc-500 transition-all duration-200"
        />
      </svg>
      <div className="px-4 pb-3 text-center font-medium">
        {cmp === 0 ? (
          <span className="text-emerald-600 dark:text-emerald-400">
            {aStr} ＝ {bStr}，涂色长度一模一样，是同一个数！
          </span>
        ) : (
          <span>
            {aStr} {cmp > 0 ? "＞" : "＜"} {bStr}
            <span className="text-sm text-zinc-500 ml-2">
              （换成一样细的格子：{a * 10} 个 1/100 和 {b} 个 1/100）
            </span>
          </span>
        )}
      </div>
    </VizPanel>
  );
}

/** 沙盒二 B：0.5 = 0.50 = 0.500 —— 同一位置，不同写法 */
function EqualSandbox() {
  const [p, setP] = useState(1); // 写法精度：1、2、3 位小数
  const reset = () => setP(1);
  const X0 = 35;
  const W = 380;
  const label = p === 1 ? "0.5" : p === 2 ? "0.50" : "0.500";
  const desc =
    p === 1
      ? "切 10 格，涂 5 格"
      : p === 2
        ? "切 100 格，涂 50 格"
        : "切 1000 格，涂 500 格";
  const nLines = p === 1 ? 9 : 99; // 千分格太细画不下，用百分格代表

  return (
    <VizPanel
      title="换个写法，点动了吗？"
      onReset={reset}
      controls={
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-zinc-500">把一半写成：</span>
          {[1, 2, 3].map((k) => (
            <button
              key={k}
              onClick={() => setP(k)}
              className={`px-3 py-1 rounded-lg font-mono transition-colors ${
                p === k
                  ? "bg-emerald-500/25 text-emerald-700 dark:text-emerald-300"
                  : "bg-zinc-500/10 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-500/20"
              }`}
            >
              {k === 1 ? "0.5" : k === 2 ? "0.50" : "0.500"}
            </button>
          ))}
        </div>
      }
    >
      <svg viewBox="0 0 480 112" className="w-full">
        <rect x={X0} y={12} width={W} height={30} rx={4} fill="none" strokeWidth={2} className="stroke-zinc-400 dark:stroke-zinc-500" />
        <rect x={X0} y={12} width={W / 2} height={30} rx={4} fill="#34d399" opacity={0.85} />
        {Array.from({ length: nLines }, (_, k) => (
          <line
            key={k}
            x1={X0 + ((k + 1) / (nLines + 1)) * W}
            y1={12}
            x2={X0 + ((k + 1) / (nLines + 1)) * W}
            y2={42}
            strokeWidth={p === 1 ? 1.2 : 0.5}
            opacity={p === 1 ? 0.7 : 0.5}
            className="stroke-white dark:stroke-zinc-900"
          />
        ))}
        <text x={X0 + W / 2} y={62} textAnchor="middle" fontSize={14} fontWeight="bold" fill="#34d399">
          {label}
        </text>
        {/* 数轴：点永远钉在同一个位置 */}
        <line x1={X0} y1={88} x2={X0 + W} y2={88} strokeWidth={2} className="stroke-zinc-400 dark:stroke-zinc-500" />
        {[0, 0.5, 1].map((k) => (
          <g key={k}>
            <line x1={X0 + k * W} y1={88} x2={X0 + k * W} y2={80} strokeWidth={2} className="stroke-zinc-400 dark:stroke-zinc-500" />
            <text x={X0 + k * W} y={104} textAnchor="middle" fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">
              {k === 0.5 ? "" : k}
            </text>
          </g>
        ))}
        <circle cx={X0 + W / 2} cy={88} r={5.5} fill="#34d399" />
      </svg>
      <div className="px-4 pb-3 text-center text-sm font-medium">
        {label} ＝ {desc}。
        {p === 3 && <span className="text-zinc-500">（格子细到画不出来了，每个小格里还藏着 10 个更小的格）</span>}
        <span className="text-emerald-600 dark:text-emerald-400"> 涂色长度没变，数轴上的点一步也没动。</span>
      </div>
    </VizPanel>
  );
}

export default function DecimalEssence() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          量身高的时候，尺子说你「1 米多一点」——多多少？整数说不清。用分数写成{" "}
          <TeX math="1\frac{37}{100}" /> 米又太啰嗦，比大小还费劲。
        </p>
        <p>
          其实办法早就藏在你会的数里了。十进制往大处走是「满十进一」：10 个 1 捆成一个 10，10 个 10 捆成一个 100。
          小数就是<b>反着玩</b>：把 1 拆成 10 份，每份再拆 10 份，一直拆下去。
          小数点右边的每一位，都是又一次「拆成十份」。
        </p>
      </Section>

      <Section title="核心沙盒：位值放大镜">
        <p>
          下面是一条 0 到 1 的数轴，切成了 10 个带门牌号的格子。粉色点是目标数 0.437。
          它在 4 号格里，对吧？点「放大 ×10」，钻进这个格子——里面居然又是 10 个格子！
          再找，再钻。<b>小数点后的每一位数字，就是每一层要进的门牌号</b>。
        </p>
        <MagnifierSandbox />
        <p className="text-sm text-zinc-500">
          试试：把目标数调成 0.900，放大一次——它住在 9 号格的哪里？再调成 0.005，
          第一层它挤在 0 号格里，要放大两次才看得清它的家。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          每个小数都是一个<b>套娃地址</b>：先说进哪个大格（十分位），再说进哪个小格（百分位），
          再说进哪个更小的格（千分位）……
        </p>
        <TeX block math="0.437 = \frac{4}{10} + \frac{3}{100} + \frac{7}{1000}" />
        <p>
          所以小数不是新发明，它就是分母为 10、100、1000……的分数换了件外衣。
          而且位置越靠右，格子越小：百分位的 3 看着比十分位的 4 只小一点，
          其实它管的格子只有前者的十分之一那么大。<b>位置决定大小</b>——这正是十进制一贯的规矩，
          只不过方向反过来，往小处走。
        </p>
      </Section>

      <Section title="动手操作：比大小的陷阱">
        <p>
          0.8 和 0.35 谁大？很多人一看「35 比 8 大」就上当了。别数数字，<b>看长度</b>：
          两条一样长的 0 到 1 长条，各自涂到自己的位置，谁长谁大。
        </p>
        <CompareSandbox />
        <p className="text-sm text-zinc-500">
          试试：把蓝色调到 0.80，两条一样长了——0.8 和 0.80 本来就是同一个数。
          再把蓝色调到 0.79，只比 0.8 短了细细一条。
        </p>
        <p>
          「写法不同、数却相同」还能玩得更明显。同一个「一半」，可以写成 0.5、0.50、0.500——
          切得越来越细，涂的份数也跟着变多，两边正好抵消：
        </p>
        <EqualSandbox />
      </Section>

      <Section title="想一想">
        <Reveal
          question="0.3 和 0.4 之间还有别的数吗？有几个？"
          hint="用放大镜的思路：钻进 0.3 到 0.4 这个格子里看看。"
        >
          钻进去，里面有 0.31、0.32……0.39 这 9 个新住户。可每个新格子还能再放大：
          0.31 和 0.32 之间又有 0.311、0.312……<b>永远拆不完</b>。
          任何两个不一样的小数之间，都挤着数不清的小数——数轴比看起来密得多。
        </Reveal>
        <Reveal
          question="0.437 里的 4 和 7，哪个「管」的地盘大？大多少倍？"
          hint="4 在十分位，7 在千分位。想想每层格子是上一层的几分之一。"
        >
          4 管的是 1/10 的格子，7 管的是 1/1000 的格子。
          每往右一位，格子就缩小到十分之一，隔了两位就是 10 × 10 = 100 倍。
          所以虽然 7 比 4 大，4 号格却是 7 号格的 100 倍大——<b>在小数里，站的位置比数字本身更重要</b>。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「0.35 比 0.8 大，因为 35 比 8 大」">
          比小数不是比「小数点后面那串数字」，而是比在数轴上站得多远。
          换成一样细的格子：0.8 是 80 个 1/100，0.35 只有 35 个 1/100，80 ＞ 35。
          去上面的沙盒摆一摆：粉条 0.8 涂过了大半，蓝条 0.35 才涂到三分之一多一点。
          <b>先比十分位，十分位一样再比百分位</b>——就像查字典先看第一个字母。
        </Misconception>
        <Misconception wrong="「小数点后面加个 0，数就变大了」">
          在<b>末尾</b>添 0 不改变大小：0.5 是 10 格里涂 5 格，0.50 是 100 格里涂 50 格——
          切细了 10 倍，也多涂了 10 倍，正好抵消，点在数轴上一动不动。
          但要小心：0 加在<b>中间</b>就完全不同了！0.5 和 0.05 差了 10 倍，
          因为那个 5 被挤到了更小的格子里。位置，还是位置。
        </Misconception>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question="0.6 和 0.47，谁大？"
          options={[
            {
              text: "0.47 大，因为 47 比 6 大",
              correct: false,
              explain: "掉进陷阱啦！先比十分位：6 ＞ 4，后面的数字再多也追不回来。换成百分格：60 个 1/100 对 47 个 1/100。",
            },
            {
              text: "0.6 大",
              correct: true,
              explain: "对！十分位 6 ＞ 4，一锤定音。0.6 = 0.60，60 ＞ 47，长条也涂得更长。",
            },
            {
              text: "一样大",
              correct: false,
              explain: "不一样：0.6 = 0.60，和 0.47 差了 13 个 1/100，数轴上是两个不同的点。",
            },
          ]}
        />
        <Quiz
          question="0.208 里的 8，表示 8 个什么？"
          options={[
            {
              text: "8 个 1/10",
              correct: false,
              explain: "1/10 归十分位管，那里站的是 2。8 还要再往里钻两层。",
            },
            {
              text: "8 个 1/100",
              correct: false,
              explain: "1/100 归百分位管，那里站的是 0——0 也是重要的占位员，它说「这一层一格都不拿」。",
            },
            {
              text: "8 个 1/1000",
              correct: true,
              explain: "对！8 站在小数点后第三位（千分位），套娃地址是：进 2 号格 → 进 0 号格 → 进 8 号格。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          你已经会在 0 和 1 之间「放大找家」了。到了初中，这条数轴会向左长出<b>负数</b>，
          小数、分数、整数会一起搬进同一条<b>数轴</b>的大家庭。
          而「格子永远拆不完」这个发现，以后会带你遇见更神奇的客人——
          像 <TeX math="\pi = 3.14159\ldots" /> 这样写也写不完的无限小数。放大镜，可以一直用下去。
        </p>
      </Section>
    </>
  );
}
