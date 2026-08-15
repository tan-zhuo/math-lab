import type { ProblemBody, ProblemMeta, Track } from "../../lib/problems";

/**
 * 题库目录。新增题目 = 在这里加一条元数据 + 在同名 bodies 文件里加正文。
 *
 * 关于出处：source.trust 必须如实填写。数学内容我们负责，
 * 但年份/题号若是凭记忆标注，一律填 medium，页面上会显示「出处待核对」。
 */
export const PROBLEMS: ProblemMeta[] = [
  // ══════════ 本科核心 · 数学分析 ══════════
  {
    id: "ana-monotone-bounded-e",
    title: "单调有界收敛，与 e 的存在性",
    track: "undergrad",
    subject: "数学分析",
    topic: "实数完备性",
    source: { label: "经典 · 各校数分第一学期标准题", trust: "classic" },
    difficulty: 2,
    concepts: ["sequences-limits", "limit-intuition", "exp-log"],
    tags: ["确界原理", "单调有界", "二项式展开", "e"],
    file: "analysis",
  },
  {
    id: "ana-uniform-continuity",
    title: "闭区间上连续必一致连续（Cantor 定理）",
    track: "undergrad",
    subject: "数学分析",
    topic: "一致连续",
    source: { label: "经典 · Cantor 一致连续性定理", trust: "classic" },
    difficulty: 3,
    concepts: ["limit-intuition", "proof-methods", "infinity-countable"],
    tags: ["紧致性", "有限覆盖", "致密性", "反例"],
    file: "analysis",
  },
  {
    id: "ana-uniform-convergence",
    title: "逐点收敛 ≠ 一致收敛：极限与积分能不能交换",
    track: "undergrad",
    subject: "数学分析",
    topic: "一致收敛",
    source: { label: "经典 · 函数列标准反例族", trust: "classic" },
    difficulty: 3,
    concepts: ["limit-intuition", "integral", "lebesgue-integral"],
    tags: ["函数列", "确界", "极限交换", "反例"],
    file: "analysis",
  },
  {
    id: "ana-cauchy-condensation",
    title: "级数 Σ 1/(n·(ln n)^p) 何时收敛：Cauchy 凝聚判别法",
    track: "undergrad",
    subject: "数学分析",
    topic: "级数判敛",
    source: { label: "经典 · Cauchy 凝聚判别法标准应用", trust: "classic" },
    difficulty: 3,
    concepts: ["sequences-limits", "exp-log", "integral"],
    tags: ["级数", "凝聚判别法", "积分判别法", "对数"],
    file: "analysis",
  },
  {
    id: "ana-second-derivative-bound",
    title: "两端为零、二阶有界，能推出导数多小",
    track: "undergrad",
    subject: "数学分析",
    topic: "中值定理",
    source: { label: "经典 · Taylor 中值定理典型应用", trust: "classic" },
    difficulty: 4,
    concepts: ["derivative", "taylor-series", "proof-methods"],
    tags: ["Taylor 展开", "拉格朗日余项", "最优常数", "两点夹逼"],
    file: "analysis",
  },
  {
    id: "ana-dirichlet-integral",
    title: "Dirichlet 积分：(sin x)/x 从 0 积到无穷等于 π/2",
    track: "undergrad",
    subject: "数学分析",
    topic: "含参量积分",
    source: { label: "经典 · Dirichlet 积分（含参量法）", trust: "classic" },
    difficulty: 4,
    concepts: ["integral", "complex-analytic", "hilbert-fourier"],
    tags: ["含参量积分", "求导换序", "一致收敛", "反常积分"],
    file: "analysis",
  },
  {
    id: "ana-basel-parseval",
    title: "Basel 问题：用 Parseval 等式算出 π²/6",
    track: "undergrad",
    subject: "数学分析",
    topic: "Fourier 级数",
    source: { label: "经典 · Basel 问题的 Fourier 解法", trust: "classic" },
    difficulty: 4,
    concepts: ["hilbert-fourier", "sequences-limits", "prime-riemann"],
    tags: ["Fourier 系数", "Parseval", "完备性", "ζ(2)"],
    file: "analysis",
  },
  {
    id: "ana-green-area",
    title: "用 Green 公式把面积变成一条边界积分",
    track: "undergrad",
    subject: "数学分析",
    topic: "曲线积分与 Green 公式",
    source: { label: "经典 · Green 公式的面积形式", trust: "classic" },
    difficulty: 3,
    concepts: ["integral", "gradient", "analytic-geometry"],
    tags: ["Green 公式", "曲线积分", "面积", "参数方程"],
    file: "analysis",
  },

  // ══════════ 本科核心 · 高等代数 ══════════
  {
    id: "alg-sylvester-rank",
    title: "Sylvester 秩不等式 rank(AB) ≥ rank A + rank B − n",
    track: "undergrad",
    subject: "高等代数",
    topic: "秩与线性方程组",
    source: { label: "经典 · Sylvester 秩不等式", trust: "classic" },
    difficulty: 4,
    concepts: ["matrix-composition", "linear-transformation", "linear-combination"],
    tags: ["秩", "维数公式", "核与像", "分块矩阵"],
    file: "algebra",
  },
  {
    id: "alg-solution-structure",
    title: "Ax = b 的解集长什么样",
    track: "undergrad",
    subject: "高等代数",
    topic: "秩与线性方程组",
    source: { label: "经典 · 线性方程组解的结构定理", trust: "classic" },
    difficulty: 2,
    concepts: ["linear-combination", "linear-transformation", "matrix-composition"],
    tags: ["增广矩阵", "秩判别", "基础解系", "仿射子空间"],
    file: "algebra",
  },
  {
    id: "alg-positive-definite",
    title: "调一个参数，让二次型正定",
    track: "undergrad",
    subject: "高等代数",
    topic: "二次型",
    source: { label: "经典 · 顺序主子式判别法标准题型", trust: "classic" },
    difficulty: 3,
    concepts: ["eigen", "dot-product", "determinant"],
    tags: ["二次型", "顺序主子式", "配方法", "正定"],
    file: "algebra",
  },
  {
    id: "alg-spectral-symmetric",
    title: "实对称矩阵：特征值为什么全是实的",
    track: "undergrad",
    subject: "高等代数",
    topic: "谱定理",
    source: { label: "经典 · 实对称矩阵谱定理", trust: "classic" },
    difficulty: 3,
    concepts: ["eigen", "dot-product", "linear-transformation"],
    tags: ["共轭转置", "正交", "谱定理", "对角化"],
    file: "algebra",
  },
  {
    id: "alg-ab-ba-eigen",
    title: "AB 与 BA 的非零特征值完全一样",
    track: "undergrad",
    subject: "高等代数",
    topic: "特征值",
    source: { label: "经典 · AB 与 BA 的谱关系", trust: "classic" },
    difficulty: 4,
    concepts: ["eigen", "matrix-composition", "determinant"],
    tags: ["特征多项式", "分块矩阵", "相似", "稠密性论证"],
    file: "algebra",
  },
  {
    id: "alg-nilpotent-trace",
    title: "所有幂的迹都为零 ⟹ 幂零",
    track: "undergrad",
    subject: "高等代数",
    topic: "Jordan 标准形",
    source: { label: "经典 · 常见于各校高代/资格考", trust: "classic" },
    difficulty: 5,
    concepts: ["eigen", "determinant", "matrix-composition"],
    tags: ["迹", "Vandermonde", "幂零", "特征值重数"],
    file: "algebra",
  },
  {
    id: "alg-jordan-form",
    title: "求 Jordan 标准形，并看清 Aᵏ 的增长",
    track: "undergrad",
    subject: "高等代数",
    topic: "Jordan 标准形",
    source: { label: "经典 · Jordan 标准形标准计算题", trust: "classic" },
    difficulty: 4,
    concepts: ["eigen", "matrix-composition", "markov-chains"],
    tags: ["Jordan 块", "几何重数", "广义特征向量", "幂的渐近"],
    file: "algebra",
  },
  {
    id: "alg-least-squares",
    title: "最小二乘：为什么法方程是 AᵀAx = Aᵀb",
    track: "undergrad",
    subject: "高等代数",
    topic: "内积与投影",
    source: { label: "经典 · 最小二乘的投影推导", trust: "classic" },
    difficulty: 3,
    concepts: ["dot-product", "linear-combination", "gradient"],
    tags: ["正交投影", "法方程", "列空间", "残差"],
    file: "algebra",
  },

  // ══════════ 竞赛真题 ══════════
  {
    id: "imo-1988-p6",
    title: "ab+1 整除 a²+b² ⟹ 商是完全平方",
    track: "olympiad",
    subject: "竞赛",
    topic: "数论 · Vieta 跳跃",
    source: { label: "IMO 1988 · 第 6 题", trust: "high", year: 1988 },
    difficulty: 5,
    concepts: ["modular-arithmetic", "extremal-principle", "invariant-monovariant"],
    tags: ["Vieta 跳跃", "无穷递降", "极端原理", "韦达定理"],
    file: "olympiad",
  },
  {
    id: "imo-1959-p1",
    title: "(21n+4)/(14n+3) 对每个 n 都不可约",
    track: "olympiad",
    subject: "竞赛",
    topic: "数论 · 整除",
    source: { label: "IMO 1959 · 第 1 题", trust: "high", year: 1959 },
    difficulty: 1,
    concepts: ["modular-arithmetic", "proof-methods"],
    tags: ["最大公约数", "辗转相除", "Bézout", "入门"],
    file: "olympiad",
  },
  {
    id: "imo-1964-p2",
    title: "三角形三边的对称不等式",
    track: "olympiad",
    subject: "竞赛",
    topic: "不等式",
    source: { label: "IMO 1964 · 第 2 题", trust: "high", year: 1964 },
    difficulty: 3,
    concepts: ["inequality-toolbox", "pythagorean"],
    tags: ["Ravi 换元", "AM-GM", "Schur", "对称"],
    file: "olympiad",
  },
  {
    id: "imo-1972-p1",
    title: "十个两位数里，一定藏着两个和相等的子集",
    track: "olympiad",
    subject: "竞赛",
    topic: "组合 · 抽屉原理",
    source: { label: "IMO 1972 · 第 1 题", trust: "high", year: 1972 },
    difficulty: 3,
    concepts: ["pigeonhole", "combinatorics-counting"],
    tags: ["抽屉原理", "子集和", "计数估计", "去重"],
    file: "olympiad",
  },
  {
    id: "imo-1979-p1",
    title: "交错调和和的分子被 1979 整除",
    track: "olympiad",
    subject: "竞赛",
    topic: "数论 · 同余",
    source: { label: "IMO 1979 · 第 1 题", trust: "high", year: 1979 },
    difficulty: 4,
    concepts: ["modular-arithmetic", "sequences-limits"],
    tags: ["交错调和级数", "配对求和", "素数模", "有理数同余"],
    file: "olympiad",
  },
  {
    id: "putnam-2018-a1",
    title: "1/a + 1/b = 3/2018 的全部正整数解",
    track: "olympiad",
    subject: "竞赛",
    topic: "数论 · 因数分解",
    source: { label: "Putnam 2018 · A1", trust: "medium", year: 2018 },
    difficulty: 2,
    concepts: ["modular-arithmetic", "combinatorics-counting"],
    tags: ["因数分解", "SFFT", "枚举", "对称解"],
    file: "olympiad",
  },
  {
    id: "olymp-mutilated-board",
    title: "去掉对角两格的棋盘，铺不满",
    track: "olympiad",
    subject: "竞赛",
    topic: "组合 · 染色论证",
    source: { label: "经典 · Gomory 残缺棋盘问题", trust: "classic" },
    difficulty: 2,
    concepts: ["coloring-argument", "invariant-monovariant"],
    tags: ["染色", "奇偶", "不变量", "铺砖"],
    file: "olympiad",
  },
  {
    id: "olymp-circle-signs",
    title: "圆周上翻符号，什么时候能全变成 +1",
    track: "olympiad",
    subject: "竞赛",
    topic: "组合 · 不变量",
    source: { label: "经典 · 不变量论证的标准载体", trust: "classic" },
    difficulty: 3,
    concepts: ["invariant-monovariant", "coloring-argument", "group-symmetry"],
    tags: ["不变量", "乘积守恒", "整除", "可达性"],
    file: "olympiad",
  },
];

export const problemById = new Map(PROBLEMS.map((p) => [p.id, p]));

// ── 正文按需加载 ───────────────────────────────────
const bodyModules = import.meta.glob("./*.tsx") as Record<
  string,
  () => Promise<{ default: Record<string, ProblemBody> }>
>;

const bodyCache = new Map<string, Record<string, ProblemBody>>();

/** 加载某道题的正文；文件或条目缺失时返回 null。 */
export async function loadProblemBody(
  meta: ProblemMeta
): Promise<ProblemBody | null> {
  const key = `./${meta.file}.tsx`;
  let bundle = bodyCache.get(key);
  if (!bundle) {
    const loader = bodyModules[key];
    if (!loader) return null;
    bundle = (await loader()).default;
    bodyCache.set(key, bundle);
  }
  return bundle[meta.id] ?? null;
}

export function problemsOfTrack(track: Track): ProblemMeta[] {
  return PROBLEMS.filter((p) => p.track === track);
}

/** 全站题目顺序，用于上一题/下一题 */
export const PROBLEM_ORDER: ProblemMeta[] = PROBLEMS;

/** 某个概念页关联的题目 */
export function problemsForConcept(conceptId: string): ProblemMeta[] {
  return PROBLEMS.filter((p) => p.concepts.includes(conceptId));
}

/** 全部科目（按题库出现顺序去重） */
export const SUBJECTS: string[] = [...new Set(PROBLEMS.map((p) => p.subject))];

/** 某科目下的全部知识点 */
export function topicsOfSubject(subject: string): string[] {
  return [
    ...new Set(PROBLEMS.filter((p) => p.subject === subject).map((p) => p.topic)),
  ];
}
