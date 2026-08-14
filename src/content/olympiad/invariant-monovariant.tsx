import { useState } from "react";
import { Section } from "../../components/ui/Section";
import { VizPanel } from "../../components/ui/VizPanel";
import { Reveal } from "../../components/ui/Reveal";
import { Misconception } from "../../components/ui/Misconception";
import { Quiz } from "../../components/ui/Quiz";
import { TeX } from "../../components/ui/TeX";

/* ================================================================== */
/* 沙盒一：15 数码 —— 逆序数 + 空格行号 的奇偶性                        */
/* ================================================================== */

const SOLVED: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
const SWAPPED: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 0];

/** 逆序数：把 15 块按「从左到右、从上到下」读成一串，数有多少对前大后小（空格不参与） */
function inversions(board: number[]): number {
  const t = board.filter((v) => v !== 0);
  let inv = 0;
  for (let i = 0; i < t.length; i++) {
    for (let j = i + 1; j < t.length; j++) {
      if (t[i]! > t[j]!) inv++;
    }
  }
  return inv;
}

/** 空格所在行号，从上往下数，1..4 */
function blankRow(board: number[]): number {
  return Math.floor(board.indexOf(0) / 4) + 1;
}

/** 不变量：(逆序数 + 空格行号) mod 2 */
function invariantOf(board: number[]): number {
  return (inversions(board) + blankRow(board)) % 2;
}

function neighborsOf(i: number): number[] {
  const r = Math.floor(i / 4);
  const c = i % 4;
  const out: number[] = [];
  if (r > 0) out.push(i - 4);
  if (r < 3) out.push(i + 4);
  if (c > 0) out.push(i - 1);
  if (c < 3) out.push(i + 1);
  return out;
}

function sameBoard(a: number[], b: number[]): boolean {
  return a.every((v, i) => v === b[i]);
}

function PuzzleBoard({
  board,
  cell,
  movable,
  onTile,
}: {
  board: number[];
  cell: number;
  movable?: number[];
  onTile?: (i: number) => void;
}) {
  const pad = Math.max(2, Math.round(cell / 14));
  const size = pad + 4 * (cell + pad);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full">
      <rect
        x="0"
        y="0"
        width={size}
        height={size}
        rx={pad * 2}
        className="fill-zinc-100 dark:fill-zinc-800/60"
      />
      {board.map((v, i) => {
        if (v === 0) return null;
        const r = Math.floor(i / 4);
        const c = i % 4;
        const x = pad + c * (cell + pad);
        const y = pad + r * (cell + pad);
        const canMove = movable?.includes(i) ?? false;
        return (
          <g
            key={i}
            onClick={onTile ? () => onTile(i) : undefined}
            className={onTile && canMove ? "cursor-pointer" : undefined}
          >
            <rect
              x={x}
              y={y}
              width={cell}
              height={cell}
              rx={Math.round(cell / 7)}
              fill={canMove ? "#38bdf8" : "#818cf8"}
              fillOpacity={canMove ? 0.95 : 0.8}
              stroke={canMove ? "#0ea5e9" : "#6366f1"}
              strokeWidth="1"
            />
            <text
              x={x + cell / 2}
              y={y + cell / 2 + cell * 0.13}
              textAnchor="middle"
              fontSize={cell * 0.42}
              fontWeight="600"
              fill="#18181b"
            >
              {v}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function FifteenPuzzle() {
  const [board, setBoard] = useState<number[]>(SOLVED);
  const [moves, setMoves] = useState(0);
  const [goalSwapped, setGoalSwapped] = useState(true);

  const blank = board.indexOf(0);
  const movable = neighborsOf(blank);
  const goal = goalSwapped ? SWAPPED : SOLVED;

  const inv = inversions(board);
  const row = blankRow(board);
  const mine = invariantOf(board);
  const theirs = invariantOf(goal);
  const solved = sameBoard(board, goal);

  const click = (i: number) => {
    if (!movable.includes(i)) return;
    const next = [...board];
    next[blank] = next[i]!;
    next[i] = 0;
    setBoard(next);
    setMoves((m) => m + 1);
  };

  const shuffle = () => {
    const next = [...board];
    let b = next.indexOf(0);
    for (let k = 0; k < 200; k++) {
      const ns = neighborsOf(b);
      const pick = ns[Math.floor(Math.random() * ns.length)]!;
      next[b] = next[pick]!;
      next[pick] = 0;
      b = pick;
    }
    setBoard(next);
    setMoves((m) => m + 200);
  };

  const reset = () => {
    setBoard(SOLVED);
    setMoves(0);
  };

  const btn =
    "text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors";
  const tab = (on: boolean) =>
    `text-xs px-3 py-1.5 rounded-lg border transition-colors ${
      on
        ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-400"
        : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 dark:hover:border-indigo-500"
    }`;

  return (
    <VizPanel
      title="15 数码：不变量是 (逆序数 + 空格行号) 的奇偶性"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            <button onClick={shuffle} className={btn}>
              ▶ 随机打乱 200 步
            </button>
            <button onClick={() => setGoalSwapped(true)} className={tab(goalSwapped)}>
              目标：14 和 15 被换过
            </button>
            <button onClick={() => setGoalSwapped(false)} className={tab(!goalSwapped)}>
              目标：正常复原
            </button>
          </div>
          <div className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
            已走 {moves} 步 · 逆序数 = {inv} · 空格行号 = {row} · 和 = {inv + row}（
            {mine === 0 ? "偶" : "奇"}）
          </div>
          <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {mine === theirs ? (
              solved ? (
                <span className="text-emerald-700 dark:text-emerald-400">
                  ✓ 拼成了。不变量一致时，目标是真的可以达到的。
                </span>
              ) : (
                <>
                  你的不变量是「{mine === 0 ? "偶" : "奇"}」，目标也是「
                  {theirs === 0 ? "偶" : "奇"}」—— 两边相同，慢慢挪总能拼出来。
                </>
              )
            ) : (
              <span className="text-rose-700 dark:text-rose-400">
                ✗ 你的不变量是「{mine === 0 ? "偶" : "奇"}」，目标是「
                {theirs === 0 ? "偶" : "奇"}」。每一步滑动都改不了它，所以无论走多少步、多聪明地走，
                都到不了这个目标。不是你笨，是数学上不可能。
              </span>
            )}
          </p>
        </>
      }
    >
      <div className="p-4 flex flex-col sm:flex-row gap-5 items-center">
        <div className="w-full sm:w-3/5">
          <PuzzleBoard board={board} cell={56} movable={movable} onTile={click} />
          <p className="mt-2 text-center text-xs text-zinc-500">
            点亮蓝色的块可以滑动（当前棋盘）
          </p>
        </div>
        <div className="w-32 shrink-0">
          <PuzzleBoard board={goal} cell={26} />
          <p className="mt-2 text-center text-xs text-zinc-500">
            目标 · 不变量「{theirs === 0 ? "偶" : "奇"}」
          </p>
        </div>
      </div>
    </VizPanel>
  );
}

/* ================================================================== */
/* 沙盒二：±1 棋子，每次翻转相邻两枚 —— 乘积不变                        */
/* ================================================================== */

const CHIPS = 7;

function SignFlip() {
  const [chips, setChips] = useState<number[]>(() => Array<number>(CHIPS).fill(1));
  const [ops, setOps] = useState(0);

  const flipPair = (i: number) => {
    const next = [...chips];
    next[i] = -next[i]!;
    next[i + 1] = -next[i + 1]!;
    setChips(next);
    setOps((n) => n + 1);
  };

  const randomOps = () => {
    const next = [...chips];
    for (let k = 0; k < 30; k++) {
      const i = Math.floor(Math.random() * (CHIPS - 1));
      next[i] = -next[i]!;
      next[i + 1] = -next[i + 1]!;
    }
    setChips(next);
    setOps((n) => n + 30);
  };

  const reset = () => {
    setChips(Array<number>(CHIPS).fill(1));
    setOps(0);
  };

  const product = chips.reduce((a, b) => a * b, 1);
  const negCount = chips.filter((v) => v === -1).length;

  const cx = (i: number) => 32 + i * 49;

  return (
    <VizPanel
      title="一排 ±1：每次必须同时翻转相邻两枚"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap gap-2 items-center">
            <button
              onClick={randomOps}
              className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
            >
              ▶ 随机操作 30 次
            </button>
            <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
              已操作 {ops} 次
            </span>
          </div>
          <div className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
            全体乘积 = {product > 0 ? "+1" : "−1"} · −1 的个数 = {negCount}（
            {negCount % 2 === 0 ? "偶" : "奇"}）
          </div>
          <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            目标是「恰好一枚 −1」，那时乘积应该是 −1。但每次操作把两个数同时变号，乘积乘上
            (−1)×(−1) = +1 —— 乘积<b>纹丝不动</b>，永远是 +1。所以 −1 的个数永远是偶数，
            「恰好一枚 −1」这个状态根本不在你能到达的世界里。
          </p>
        </>
      }
    >
      <svg viewBox="0 0 360 110" className="w-full">
        {chips.map((v, i) => (
          <g key={i}>
            <circle
              cx={cx(i)}
              cy={38}
              r={19}
              fill={v > 0 ? "#34d399" : "#f472b6"}
              fillOpacity={0.9}
              stroke={v > 0 ? "#10b981" : "#ec4899"}
              strokeWidth="1"
            />
            <text
              x={cx(i)}
              y={43}
              textAnchor="middle"
              fontSize="14"
              fontWeight="600"
              fill="#18181b"
            >
              {v > 0 ? "+1" : "−1"}
            </text>
          </g>
        ))}
        {chips.slice(0, CHIPS - 1).map((_, i) => {
          const mid = (cx(i) + cx(i + 1)) / 2;
          return (
            <g key={i} onClick={() => flipPair(i)} className="cursor-pointer">
              <rect
                x={mid - 22}
                y={72}
                width={44}
                height={20}
                rx={7}
                className="fill-zinc-200 dark:fill-zinc-800 stroke-zinc-300 dark:stroke-zinc-700 hover:fill-sky-400/40"
                strokeWidth="1"
              />
              <text
                x={mid}
                y={86}
                textAnchor="middle"
                fontSize="10"
                className="fill-zinc-600 dark:fill-zinc-300 pointer-events-none"
              >
                翻这两枚
              </text>
            </g>
          );
        })}
      </svg>
    </VizPanel>
  );
}

/* ================================================================== */
/* 沙盒三：单变量 —— 辗转相减一定会停                                   */
/* ================================================================== */

const START_NUMS = [24, 18, 30];

function gcd2(a: number, b: number): number {
  return b === 0 ? a : gcd2(b, a % b);
}
function gcdAll(xs: number[]): number {
  return xs.reduce((g, v) => gcd2(g, v), 0);
}
function firstMove(xs: number[]): [number, number] | null {
  for (let i = 0; i < xs.length; i++) {
    for (let j = 0; j < xs.length; j++) {
      if (i !== j && xs[i]! > xs[j]!) return [i, j];
    }
  }
  return null;
}

function MonovariantLab() {
  const [nums, setNums] = useState<number[]>(START_NUMS);
  const [sums, setSums] = useState<number[]>([START_NUMS.reduce((a, b) => a + b, 0)]);

  const apply = (i: number, j: number) => {
    const next = [...nums];
    next[i] = next[i]! - next[j]!;
    setNums(next);
    setSums((s) => [...s, next.reduce((a, b) => a + b, 0)]);
  };

  const runAll = () => {
    const cur = [...nums];
    const trace: number[] = [];
    for (let guard = 0; guard < 400; guard++) {
      const mv = firstMove(cur);
      if (!mv) break;
      cur[mv[0]] = cur[mv[0]]! - cur[mv[1]]!;
      trace.push(cur.reduce((a, b) => a + b, 0));
    }
    setNums(cur);
    setSums((s) => [...s, ...trace]);
  };

  const reset = () => {
    setNums(START_NUMS);
    setSums([START_NUMS.reduce((a, b) => a + b, 0)]);
  };

  const sum = nums.reduce((a, b) => a + b, 0);
  const g = gcdAll(nums);
  const moves: [number, number][] = [];
  for (let i = 0; i < nums.length; i++) {
    for (let j = 0; j < nums.length; j++) {
      if (i !== j && nums[i]! > nums[j]!) moves.push([i, j]);
    }
  }
  const done = moves.length === 0;
  const scale = 118 / Math.max(...START_NUMS);

  return (
    <VizPanel
      title="辗转相减：总和只减不增，所以一定会停"
      onReset={reset}
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            {moves.map(([i, j], k) => (
              <button
                key={k}
                onClick={() => apply(i, j)}
                className="text-xs px-2.5 py-1.5 rounded-lg font-mono border border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors"
              >
                {nums[i]} − {nums[j]} → {nums[i]! - nums[j]!}
              </button>
            ))}
            {!done && (
              <button
                onClick={runAll}
                className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
              >
                ▶ 一路走到底
              </button>
            )}
          </div>
          <div className="text-xs font-mono text-zinc-600 dark:text-zinc-400 break-all">
            总和（单变量）：{sums.join(" → ")}
          </div>
          <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {done ? (
              <span className="text-emerald-700 dark:text-emerald-400">
                ✓ 没有可操作的一对了，三个数全变成 {nums[0]} —— 正是一开始那个不变的最大公因数。
                总和从 {sums[0]} 一路降到 {sum}，降不动了，过程就停了。
              </span>
            ) : (
              <>
                当前最大公因数 = {g}（不变量：把大数减去小数，公因数一个也不会丢）。
                当前总和 = {sum}（单变量：每步至少减 1，而它又永远是正整数 —— 不可能一直减下去）。
              </>
            )}
          </p>
        </>
      }
    >
      <svg viewBox="0 0 320 160" className="w-full">
        <line
          x1="10"
          y1="140"
          x2="310"
          y2="140"
          className="stroke-zinc-300 dark:stroke-zinc-700"
          strokeWidth="1.5"
        />
        {nums.map((v, i) => {
          const x = 40 + i * 90;
          const h = Math.max(3, v * scale);
          return (
            <g key={i}>
              <rect
                x={x}
                y={140 - h}
                width={54}
                height={h}
                rx="4"
                fill={done ? "#34d399" : "#818cf8"}
                fillOpacity="0.85"
              />
              <text
                x={x + 27}
                y={140 - h - 6}
                textAnchor="middle"
                fontSize="13"
                fontWeight="600"
                className="fill-zinc-700 dark:fill-zinc-200"
              >
                {v}
              </text>
            </g>
          );
        })}
      </svg>
    </VizPanel>
  );
}

/* ================================================================== */

export default function InvariantMonovariant() {
  return (
    <>
      <Section title="为什么需要它">
        <p>
          有一类题目，读完你会本能地开始试：能不能这样挪？那样翻？试了二十种走法都不行，
          于是心里犯嘀咕——<b>究竟是我没找到那条路，还是根本就没有路？</b>
        </p>
        <p>
          穷举帮不上忙：操作序列有无穷多种，你试到明年也试不完。
          不变量给的是另一条路子：找一个「每做一步操作都不会改变」的量。
          如果起点的这个量和终点的不一样，那么<b>所有</b>操作序列一次性全被排除——
          一句话就杀掉了无穷种可能。这就是奥数里证明「做不到」的标准武器。
        </p>
      </Section>

      <Section title="核心沙盒：拼不出来的 15 数码">
        <p>
          15 个方块加一个空格。规则只有一条：把空格旁边的方块滑进空格里。
          右边那个小盘子是<b>目标</b>——它和正常复原只差一点点：14 和 15 被对调了。
          随便玩，怎么走都行。
        </p>
        <p>
          屏幕下方实时显示两个数：<b>逆序数</b>（把 15 个方块按「从左到右、从上到下」读成一串数字，
          数一数有多少对是「前面的比后面的大」）和<b>空格所在行号</b>（从上往下数）。
          注意看它们的<b>和的奇偶性</b>。
        </p>
        <FifteenPuzzle />
        <p className="text-sm text-zinc-500">
          试试：连按几次「随机打乱 200 步」，看那个奇偶性动没动。再切到「目标：正常复原」，
          看看不变量对上了之后，说法怎么变。
        </p>
      </Section>

      <Section title="关键直觉">
        <p>
          为什么那个和的奇偶性雷打不动？只需要检查一步操作：
        </p>
        <p>
          <b>横着滑一格</b>：某个方块和空格左右互换。在「从左到右、从上到下」的那串读法里，
          这个方块只是和空格换了位置，<b>它和其他 14 个方块的先后顺序一个也没变</b>——
          逆序数不变，空格行号也不变。和不变。
        </p>
        <p>
          <b>竖着滑一格</b>：某个方块跳过了整整一行的宽度。在那串读法里，它<b>跨过了 3 个</b>其他方块，
          每跨过一个，逆序数就 +1 或 −1，所以逆序数的奇偶性被翻了 3 次 = 翻了一次。
          同时空格行号也变了 1，奇偶性也翻了一次。<b>两个都翻面，加起来的奇偶性就抵消回来了。</b>
        </p>
        <p>
          复原状态：逆序数 0，空格在第 4 行，和 = 4，偶。
          被换了两块的目标：逆序数 1（15 排在 14 前面），空格还在第 4 行，和 = 5，奇。
          一个偶一个奇，而每步操作都保持奇偶性——所以从一个走到另一个，
          <b>不是难，是不可能</b>。1880 年代这个「拼不出的 15 数码」曾被悬赏 1000 美元，
          没人能领走，原因就在这一行奇偶性上。
        </p>
      </Section>

      <Section title="动手操作：翻不出来的那枚棋子">
        <p>
          换一个更干净的例子。一排 7 枚棋子，每枚要么是 <TeX math="+1" /> 要么是{" "}
          <TeX math="-1" />，一开始全是 <TeX math="+1" />。
          规则：每次操作必须<b>同时翻转相邻的两枚</b>（不能只翻一枚）。
          目标：变成「恰好有一枚 <TeX math="-1" />」。
        </p>
        <SignFlip />
        <p className="text-sm text-zinc-500">
          试试：随便点，看能不能凑出一枚 −1。注意底下那个「全体乘积」——它自始至终是 +1。
        </p>
        <p>
          道理一眼就能写清楚：设 7 个数的乘积为{" "}
          <TeX math="P = a_1 a_2 \cdots a_7" />。一次操作把某两个数同时变号，
          于是 <TeX math="P" /> 被乘上 <TeX math="(-1) \times (-1) = 1" />。
        </p>
        <TeX block math="P_{\text{新}} = P_{\text{旧}} \cdot (-1)^2 = P_{\text{旧}}" />
        <p>
          起点 <TeX math="P = +1" />，目标 <TeX math="P = -1" />。不相等，收工。
          换个说法完全一样：<TeX math="-1" /> 的个数<b>永远是偶数</b>，
          而「恰好一枚」是奇数。
        </p>
      </Section>

      <Section title="单变量：证明「一定会停」">
        <p>
          不变量回答「能不能到」。还有一类问题问的是另一件事：
          <b>这个过程会不会永远做下去？</b>这时要找的是<b>单变量（monovariant）</b>——
          一个只增不减、或者只减不增的量。
        </p>
        <p>
          诀窍在于：如果一个量<b>每步都严格变小，而且它是非负整数</b>，
          那它不可能一直变小下去（正整数没法无限下降），所以过程必然在有限步内停住。
          下面这个盘子里三个正整数，每次挑一对，用大的减去小的（小的不动）。
        </p>
        <MonovariantLab />
        <p className="text-sm text-zinc-500">
          试试：手点几步，看总和那一串数字一路往下掉；再按「一路走到底」。停下来的时候，
          三个数全都变成了 6——正是 24、18、30 的最大公因数。
        </p>
        <p>
          这一个演示里其实<b>两件武器都在场</b>：最大公因数是<b>不变量</b>（把大数减去小数，
          全体的公因数一个都不会丢，也不会凭空多出来），它决定了<b>终点是什么</b>；
          总和是<b>单变量</b>（每步至少减 1，又永远是正数），它保证了<b>一定会有终点</b>。
          这就是辗转相减法为什么能算最大公因数的全部原因。
        </p>
      </Section>

      <Section title="想一想">
        <Reveal
          question="如果允许你作弊一次：把盒子里任意两块方块抠出来对调，那个原本拼不出的目标，还拼不出吗？"
          hint="对调两块，逆序数会发生什么？空格没动。"
        >
          <b>拼得出了。</b>把两个方块对调（数学上叫一次「对换」），逆序数的奇偶性一定翻面——
          可以这么看：设被换的两块在读法里中间隔着 <TeX math="k" /> 个方块，
          这次对调等价于做 <TeX math="2k+1" /> 次相邻交换，而每次相邻交换让逆序数恰好 ±1，
          总共翻了奇数次，所以奇偶性必翻。空格没动，行号不变。于是整个不变量翻了面，
          正好和目标对上，就能拼出来了。
          <br />
          这也说明了一件更有意思的事：那个不变量<b>不只是一个障碍，它是唯一的障碍</b>。
          15 数码的完整结论是：不变量相同 <TeX math="\Leftrightarrow" /> 可以互相到达。
        </Reveal>
        <Reveal
          question="不变量对上了，是不是就一定拼得出来？"
          hint="「A 到不了 B」和「A 到得了 B」，这两句话的证明责任一样吗？"
        >
          <b>不一定。</b>不变量相同只是<b>必要条件</b>，不是充分条件。
          不变量能做的事只有一件：排除。它说「不一样就到不了」，从来没承诺「一样就到得了」。
          <br />
          举个极端的例子：规则改成「棋盘上什么都不许动」，那么任何量都是不变量，
          但除了原地不动，你哪儿也去不了。
          <br />
          想证明「到得了」，只有一条路：<b>真的把路走出来</b>（给出构造，或者给出一个能到达任意目标的算法）。
          15 数码之所以能说「不变量相同就一定拼得出」，是因为有人另外证明了这个方向——
          那是一份构造性的工作，和不变量论证无关。奥数题里，
          「不可能」用不变量，「可能」用构造，这是两套活。
        </Reveal>
      </Section>

      <Section title="常见误解">
        <Misconception wrong="「我找不到不变量，说明这件事能做到」">
          找不到只说明<b>你这次没找到</b>，推不出任何结论。
          现成的例子就在下面那道竞赛题里：3×3 的硬币，每次翻一整行或一整列。
          最自然的想法是数「反面朝上的个数的奇偶性」——可惜每次操作翻 3 枚，
          这个奇偶性每步都要翻一次面，<b>它根本不是不变量</b>，这条路当场死掉。
          <br />
          但换一个角度：<b>任取两行两列，交出的那 4 个格子里反面的个数</b>，
          每次操作要么不受影响、要么恰好被翻 2 个，奇偶性纹丝不动——这才是能用的不变量，
          而且它一举证明了那件事做不到。
          <b>第一个不变量失败，不等于不存在不变量。</b>
        </Misconception>
        <Misconception wrong="「不变量必须是一个数」">
          不变量是「每步操作都不改变的<b>任何特征</b>」，是不是数字完全无所谓。常见的有：
          <br />
          <b>奇偶性</b>（15 数码、翻硬币）；<b>模 m 的余数</b>（比如某个和永远除以 3 余 1）；
          <b>颜色</b>（棋盘染色后，马每跳一步必然换色）；<b>集合</b>（哪些元素始终留在场上）；
          <b>置换的符号</b>（<TeX math="\mathrm{sgn} \in \{+1,-1\}" />，15 数码的本质就是它）；
          甚至是一句<b>性质</b>（「这三个点始终共线」「这个图始终连通」）。
          <br />
          只要它满足「操作前后一致」，它就能拿来排除。
          你甚至可以让不变量是一个<b>向量</b>或者一整张<b>表</b>——只要能算、能比。
        </Misconception>
      </Section>

      <Section title="竞赛题精讲">
        <div className="rounded-xl border border-indigo-300/50 dark:border-indigo-500/30 overflow-hidden my-4">
          <div className="px-4 py-2.5 bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 text-sm font-medium">
            题 1 · 黑板上的差
          </div>
          <div className="px-4 py-3 text-sm leading-relaxed">
            黑板上写着 <TeX math="1, 2, 3, \dots, 2n" /> 这 <TeX math="2n" /> 个数。
            每次操作：任意擦掉两个数 <TeX math="a" />、<TeX math="b" />，
            然后写上 <TeX math="|a-b|" />。这样一直做下去，
            最后黑板上只会剩下一个数。问：<b>这个数的奇偶性是确定的吗？</b>
            如果是，它由什么决定？
          </div>
        </div>
        <Reveal
          question="题 1 切入点：每次操作让黑板上「什么」没变？"
          hint="盯住所有数的总和。一次操作把 a + b 换成了 |a−b|，这两者差多少？"
        >
          先看数量：每次操作，黑板上的数少一个（擦两个、写一个）。
          从 <TeX math="2n" /> 个开始，做 <TeX math="2n-1" /> 次之后必然只剩 1 个——
          这是<b>单变量</b>，它保证了「最后剩一个数」这句话有意义。
          <br />
          再看总和 <TeX math="S" />。一次操作把 <TeX math="a+b" /> 换成了{" "}
          <TeX math="|a-b|" />，二者之差是
          <TeX math="\;(a+b)-|a-b| = 2\min(a,b)" />，是个<b>偶数</b>。
          总和本身会变小，但<b>总和的奇偶性一步也没变</b>——这就是不变量。
        </Reveal>
        <Reveal
          question="题 1 完整解答"
          hint="算出初始总和 1+2+…+2n 的奇偶性，它就是答案。"
        >
          <b>解答。</b>设黑板上所有数之和为 <TeX math="S" />。
          <br />
          <b>第一步：找不变量。</b>一次操作把 <TeX math="a" />、<TeX math="b" /> 换成{" "}
          <TeX math="|a-b|" />，总和的变化量是
          <TeX
            block
            math="\Delta S = |a-b| - (a+b) = -2\min(a,b)"
          />
          这是偶数，所以 <TeX math="S \bmod 2" /> 在每次操作后都不变。
          （另外，所有数始终是非负整数，因为 <TeX math="|a-b| \ge 0" />。）
          <br />
          <b>第二步：算初值。</b>
          <TeX
            block
            math="S_0 = 1+2+\cdots+2n = \frac{2n(2n+1)}{2} = n(2n+1)"
          />
          因为 <TeX math="2n+1" /> 是奇数，所以{" "}
          <TeX math="S_0 \equiv n \pmod 2" />。
          <br />
          <b>第三步：收网。</b>每次操作数的个数减少 1，做 <TeX math="2n-1" /> 次后恰好剩下一个数{" "}
          <TeX math="m" />，此时总和就是 <TeX math="m" /> 本身。由不变量：
          <TeX block math="m \equiv S_0 \equiv n \pmod 2" />
          <b>所以奇偶性完全确定，而且就等于 <TeX math="n" /> 的奇偶性。</b>
          <TeX math="n" /> 是奇数时最后剩奇数，<TeX math="n" /> 是偶数时最后剩偶数。
          <br />
          <b>一个推论。</b>取 <TeX math="1" /> 到 <TeX math="10" />（<TeX math="n=5" />），
          <TeX math="S_0 = 55" /> 是奇数，所以最后剩下的一定是奇数，
          <b>永远不可能是 0</b>——不管你按什么顺序擦。
          <br />
          注意这个证明的威力：<TeX math="2n" /> 个数的操作顺序有天文数字般多种，
          我们一种都没试，就把所有结果的奇偶性钉死了。
        </Reveal>

        <div className="rounded-xl border border-indigo-300/50 dark:border-indigo-500/30 overflow-hidden my-4">
          <div className="px-4 py-2.5 bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 text-sm font-medium">
            题 2 · 3×3 的硬币
          </div>
          <div className="px-4 py-3 text-sm leading-relaxed">
            3×3 的方格里放着 9 枚硬币，开始时<b>全部正面朝上</b>。
            每次操作：任选<b>一整行</b>或<b>一整列</b>，把这一行（列）的 3 枚硬币<b>全部翻面</b>。
            问：能不能经过若干次操作，变成<b>恰好有一枚硬币反面朝上</b>，其余 8 枚都正面朝上？
          </div>
        </div>
        <Reveal
          question="题 2 切入点：先试试最自然的「反面个数的奇偶性」，会撞上什么墙？"
          hint="每次翻 3 枚，反面的个数会怎么变？0 和 1 的奇偶性又是什么关系？"
        >
          每次操作翻 3 枚硬币。设这 3 枚里原本有 <TeX math="k" /> 枚反面，
          操作后它们变成 <TeX math="3-k" /> 枚反面，反面总数的变化是{" "}
          <TeX math="3-2k" />，<b>永远是奇数</b>。也就是说反面个数的奇偶性<b>每步都翻面</b>——
          它不是不变量。
          <br />
          起点 0 枚反面（偶），目标 1 枚反面（奇）。只要走奇数步，奇偶性就能对上。
          所以<b>这个角度什么也排除不掉</b>，此路不通。
          <br />
          别灰心，这恰恰说明我们的不变量选粗了。换一个思路：
          与其看整个棋盘，不如<b>只盯住其中某几个格子</b>——挑一小块区域，
          看看行翻转和列翻转对这块区域的影响有没有规律。
          提示：挑<b>两行两列交出的那 4 个格子</b>试试。
        </Reveal>
        <Reveal
          question="题 2 完整解答"
          hint="任取两行两列，交点的 4 个格子。一次行翻转会动到其中几个？"
        >
          <b>答案：不可能。</b>
          <br />
          <b>构造不变量。</b>任意固定两行 <TeX math="i_1 \ne i_2" /> 和两列{" "}
          <TeX math="j_1 \ne j_2" />，它们交出 4 个格子{" "}
          <TeX math="(i_1,j_1),(i_1,j_2),(i_2,j_1),(i_2,j_2)" />，构成一个 2×2 的矩形。
          令 <TeX math="T" /> = 这 4 个格子里反面朝上的枚数。断言：
          <b><TeX math="T" /> 的奇偶性是不变量。</b>
          <br />
          <b>验证。</b>看一次操作对这 4 个格子的影响：
          <br />
          · 翻第 <TeX math="i" /> 行：若 <TeX math="i \notin \{i_1,i_2\}" />，
          这 4 个格子一个也没被碰到，<TeX math="T" /> 不变；
          若 <TeX math="i" /> 正是 <TeX math="i_1" /> 或 <TeX math="i_2" />，
          则这一行里恰好有 2 个格子属于我们的矩形（列 <TeX math="j_1" /> 和{" "}
          <TeX math="j_2" /> 各一个），它们同时翻面，<TeX math="T" /> 变化 <TeX math="0" /> 或{" "}
          <TeX math="\pm 2" />。
          <br />
          · 翻某一列：完全同理，要么碰不到，要么恰好碰到 2 个。
          <br />
          两种情况下 <TeX math="T" /> 的改变量都是偶数，所以{" "}
          <TeX math="T \bmod 2" /> 永远不变。
          <br />
          <b>收网。</b>起点全是正面，任何这样的 2×2 矩形里 <TeX math="T = 0" />，<b>偶数</b>。
          假设能到达「恰好一枚反面」的状态，设那枚反面在第 <TeX math="r" /> 行第{" "}
          <TeX math="c" /> 列。因为棋盘有 3 行 3 列，我们可以另挑一行{" "}
          <TeX math="r' \ne r" /> 和一列 <TeX math="c' \ne c" />。
          看由 <TeX math="\{r,r'\}" /> 和 <TeX math="\{c,c'\}" /> 交出的那个 2×2 矩形：
          它包含 <TeX math="(r,c)" /> 这枚反面，另外三个格子都是正面，
          于是 <TeX math="T = 1" />，<b>奇数</b>。与不变量矛盾。
          <br />
          <b>所以永远做不到。</b>
          <br />
          <b>顺带一提。</b>行翻转和列翻转互相可交换，且翻两次等于没翻，
          所以任何可达状态只由「哪些行翻了、哪些列翻了」决定：设翻了 <TeX math="R" /> 行、
          <TeX math="C" /> 列，则格子 <TeX math="(i,j)" /> 反面当且仅当它所在的行、列恰好只被翻了一个，
          于是反面总数为
          <TeX block math="R(3-C) + (3-R)C = 3R + 3C - 2RC" />
          把 <TeX math="R, C \in \{0,1,2,3\}" /> 全部代进去，得到的值只有{" "}
          <TeX math="0,3,4,5,6,9" />——<b>压根没有 1、2</b>。
          这印证了上面的结论，还多告诉我们一件事：非零的反面数最少是 3（翻一整行）。
          注意这个 2×2 的不变量对任意 <TeX math="m \times n" />（<TeX math="m,n \ge 2" />）棋盘都成立，
          所以「从全正面变出恰好一枚反面」在任何这样的棋盘上都办不到。
        </Reveal>
      </Section>

      <Section title="自己试一试">
        <Quiz
          question={
            <>
              黑板上写着 <TeX math="1, 2, \dots, 10" />，每次擦掉两个数{" "}
              <TeX math="a, b" /> 写上 <TeX math="|a-b|" />。最后剩下的那个数<b>可能是 0 吗</b>？
            </>
          }
          options={[
            {
              text: "可能，只要擦的顺序安排得巧",
              correct: false,
              explain:
                "顺序再巧也没用。总和的奇偶性是不变量：一次操作让总和改变 −2·min(a,b)，是偶数。初始总和 1+2+…+10 = 55 是奇数，所以最后那个数也必须是奇数。",
            },
            {
              text: "不可能，最后剩的一定是奇数",
              correct: true,
              explain:
                "对。总和奇偶性不变，初始总和 55 为奇，最后只剩一个数时它就是总和，所以它是奇数，当然不可能是 0。顺带说：它至少是 1，而且不超过 10。",
            },
            {
              text: "不一定，要看具体擦的是哪两个数",
              correct: false,
              explain:
                "最后剩下的数具体是几，确实取决于顺序（可能是 1、3、5…）；但它的奇偶性和顺序无关，被不变量钉死了。这正是不变量的力量：不管过程，只管结论。",
            },
          ]}
        />
        <Quiz
          question="要证明「这个操作过程一定会在有限步内停下来」，该找什么？"
          options={[
            {
              text: "找一个不变量",
              correct: false,
              explain:
                "不变量说的是「哪些状态到不了」，它对「会不会停」一个字也没说。一个量一直不变，过程完全可以永远转圈下去。",
            },
            {
              text: "找一个单变量：每步严格下降、又不能无限下降的量",
              correct: true,
              explain:
                "对。比如非负整数值的量，每步至少减 1 —— 它不可能一直减下去，所以过程必停。辗转相减里的总和、题 1 里的「黑板上数的个数」，都是这种量。",
            },
            {
              text: "把所有可能的操作序列都试一遍",
              correct: false,
              explain:
                "操作序列通常有无穷多种，试不完。而且如果真存在一条无限长的序列，你也永远试不到头 —— 恰恰需要单变量来一次性排除这种可能。",
            },
          ]}
        />
      </Section>

      <Section title="它通向哪里">
        <p>
          你已经握住了「证明做不到」的通用套路：<b>盯住操作，找不变量；不变量对不上，就永远到不了。</b>
          下一站「染色论证」是这套思想最漂亮的一个特例——给棋盘涂上黑白，
          「黑格数减白格数」就是那个不变量，于是「缺两个角的棋盘能不能用多米诺骨牌铺满」
          这种看上去要枚举到天荒地老的题，一句话就结束了。
          再往后，「同余」会给你一个批量生产不变量的工厂：任何一个模 <TeX math="m" /> 的余数，
          只要在操作下不变，都是一把现成的锁。
        </p>
      </Section>
    </>
  );
}
