import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import { SUBPATH_ORDER, type ConceptMeta, type Stage } from "../lib/types";

/**
 * 全站概念目录。新增概念 = 在这里加一条元数据 + 在 content/ 下建对应文件。
 * file 字段是相对 content/ 的路径（不含 .tsx）。
 */
export const CONCEPTS: ConceptMeta[] = [
  // ── 小学 ─────────────────────────────────────────
  {
    id: "number-sense",
    title: "数是什么：数感与十进制",
    essence: "数不是符号，是「多少」的感觉；十进制是给大数「打包」的办法。",
    stage: "primary",
    order: 1,
    dependsOn: [],
    keywords: ["数感", "十进制", "位值", "计数", "进位"],
    file: "primary/number-sense",
  },
  {
    id: "multiplication-area",
    title: "乘法就是面积",
    essence: "3×4 不是背出来的，是一个 3 行 4 列的方块阵，也是一块长方形的面积。",
    stage: "primary",
    order: 2,
    dependsOn: ["number-sense"],
    keywords: ["乘法", "面积", "阵列", "交换律", "分配律"],
    file: "primary/multiplication-area",
  },
  {
    id: "fraction-essence",
    title: "分数的本质",
    essence: "分数不是两个数摞在一起，而是「把 1 切开后取几份」——它自己就是一个数。",
    stage: "primary",
    order: 3,
    dependsOn: ["number-sense"],
    keywords: ["分数", "等分", "通分", "数轴", "比较"],
    file: "primary/fraction-essence",
  },
  {
    id: "decimal-essence",
    title: "小数：十进制往小处走",
    essence: "小数不是新发明，是十进制反着玩：把 1 十等分、再十等分，一直拆下去。",
    stage: "primary",
    order: 4,
    dependsOn: ["number-sense", "fraction-essence"],
    keywords: ["小数", "位值", "十分位", "数轴", "十进制", "比较"],
    file: "primary/decimal-essence",
  },
  {
    id: "shapes-symmetry",
    title: "图形与对称",
    essence: "图形的「好看」是有数学原因的：对折能重合，转一转还是它自己。",
    stage: "primary",
    order: 5,
    dependsOn: [],
    keywords: ["图形", "对称", "轴对称", "旋转", "空间"],
    file: "primary/shapes-symmetry",
  },
  {
    id: "chance-intro",
    title: "可能性：运气也有规律",
    essence: "转盘转一次没法预测，转一千次却出奇地守规矩——这就是可能性的秘密。",
    stage: "primary",
    order: 6,
    dependsOn: [],
    keywords: ["可能性", "概率", "统计", "转盘", "随机"],
    file: "primary/chance-intro",
  },

  // ── 初中 ─────────────────────────────────────────
  {
    id: "number-line",
    title: "数轴：给所有数安排座位",
    essence: "负数不是「欠的数」这么简单——数轴让每个数都有位置，加减变成左右移动。",
    stage: "junior",
    order: 1,
    dependsOn: ["number-sense"],
    keywords: ["数轴", "负数", "有理数", "绝对值", "相反数"],
    file: "junior/number-line",
  },
  {
    id: "letter-algebra",
    title: "用字母代替数：代数的第一步",
    essence: "算术是算出答案，代数是先给不知道的数起个名字——从此你能写下「关系」，而不只是「结果」。",
    stage: "junior",
    order: 2,
    dependsOn: ["number-line", "multiplication-area"],
    keywords: ["代数", "字母", "未知数", "代数式", "合并同类项", "分配律"],
    file: "junior/letter-algebra",
  },
  {
    id: "equation-balance",
    title: "方程就是天平",
    essence: "解方程不是套步骤，是保持天平平衡：两边同时做同样的事，x 就会自己现身。",
    stage: "junior",
    order: 3,
    dependsOn: ["letter-algebra"],
    keywords: ["方程", "天平", "等式", "移项", "未知数"],
    file: "junior/equation-balance",
  },
  {
    id: "function-machine",
    title: "函数是什么：输入输出的机器",
    essence: "函数就是一台机器：丢一个数进去，吐一个数出来，同一个输入永远给同一个输出。",
    stage: "junior",
    order: 4,
    dependsOn: ["letter-algebra"],
    keywords: ["函数", "映射", "输入", "输出", "定义域", "对应"],
    file: "junior/function-machine",
  },
  {
    id: "linear-function",
    title: "一次函数：变化的节奏",
    essence: "y = kx + b 是一台机器：k 是变化的快慢，b 是出发的位置。",
    stage: "junior",
    order: 5,
    dependsOn: ["function-machine", "equation-balance"],
    keywords: ["一次函数", "斜率", "截距", "图像", "正比例"],
    file: "junior/linear-function",
  },
  {
    id: "quadratic-function",
    title: "二次函数：抛物线的心脏",
    essence: "y = ax²+bx+c 不是三个系数的堆砌——a 管开口，顶点是它的心脏，对称是它的天性。",
    stage: "junior",
    order: 6,
    dependsOn: ["linear-function"],
    keywords: ["二次函数", "抛物线", "顶点", "对称轴", "开口", "配方"],
    file: "junior/quadratic-function",
  },
  {
    id: "geometric-transform",
    title: "几何变换：图形的运动",
    essence: "全等就是「搬得动」，相似就是「缩放得像」——变换是看几何的第二双眼睛。",
    stage: "junior",
    order: 7,
    dependsOn: ["shapes-symmetry"],
    keywords: ["平移", "旋转", "轴对称", "全等", "相似", "变换"],
    file: "junior/geometric-transform",
  },
  {
    id: "pythagorean",
    title: "勾股定理：三个正方形的秘密",
    essence: "a²+b²=c² 说的不是数字戏法，而是直角边上两个正方形恰好拼成斜边上那个。",
    stage: "junior",
    order: 8,
    dependsOn: ["multiplication-area", "shapes-symmetry"],
    keywords: ["勾股定理", "直角三角形", "面积证明", "距离"],
    file: "junior/pythagorean",
  },
  {
    id: "probability-tree",
    title: "概率初步：把所有可能摊开数",
    essence: "概率不靠感觉，靠数：把每种可能都摊在桌上，数一数你要的占几份。",
    stage: "junior",
    order: 9,
    dependsOn: ["chance-intro", "fraction-essence"],
    keywords: ["概率", "树状图", "等可能", "样本空间", "骰子", "列举"],
    file: "junior/probability-tree",
  },

  // ── 高中 ─────────────────────────────────────────
  {
    id: "combinatorics-counting",
    title: "计数：有多少种可能",
    essence: "分步就相乘、分类就相加；讲顺序用排列，不讲顺序用组合——数清楚了，概率才算得准。",
    stage: "senior",
    order: 1,
    dependsOn: ["probability-tree"],
    keywords: ["计数", "排列", "组合", "乘法原理", "加法原理", "阶乘"],
    file: "senior/combinatorics-counting",
  },
  {
    id: "function-transform",
    title: "函数变换：图像的平移与伸缩",
    essence: "f(x)+2、f(x+2)、2f(x)、f(2x)——四种改法，四种完全不同的图像运动。",
    stage: "senior",
    order: 2,
    dependsOn: ["linear-function", "function-machine"],
    keywords: ["函数", "平移", "伸缩", "图像变换", "复合"],
    file: "senior/function-transform",
  },
  {
    id: "exp-log",
    title: "指数与对数：增长的语言",
    essence: "指数是「乘出来的增长」，对数是它的倒影：问的不是多少，而是翻了几番。",
    stage: "senior",
    order: 3,
    dependsOn: ["function-transform", "quadratic-function"],
    keywords: ["指数", "对数", "增长", "翻倍", "半衰期", "复利"],
    file: "senior/exp-log",
  },
  {
    id: "trig-circle",
    title: "三角函数：圆上的影子",
    essence: "sin 和 cos 不是三角形专属——它们是一个点绕圆转动时，影子上下左右的舞蹈。",
    stage: "senior",
    order: 4,
    dependsOn: ["pythagorean", "function-transform"],
    keywords: ["三角函数", "单位圆", "正弦", "余弦", "周期"],
    file: "senior/trig-circle",
  },
  {
    id: "sequences-limits",
    title: "数列与极限萌芽",
    essence: "一步走一半，永远走不到？极限告诉你：无限多步加起来，可以是一个有限的数。",
    stage: "senior",
    order: 5,
    dependsOn: ["number-line"],
    keywords: ["数列", "极限", "无穷", "收敛", "等比"],
    file: "senior/sequences-limits",
  },
  {
    id: "analytic-geometry",
    title: "解析几何：用方程驯服曲线",
    essence: "圆和椭圆不是画出来的，是「距离规则」长出来的——坐标把几何变成代数。",
    stage: "senior",
    order: 6,
    dependsOn: ["pythagorean", "function-transform"],
    keywords: ["解析几何", "圆", "椭圆", "距离", "轨迹", "坐标", "圆锥曲线"],
    file: "senior/analytic-geometry",
  },
  {
    id: "vectors-space",
    title: "空间向量初步",
    essence: "从平面到空间只差一个坐标——向量让立体几何从「想象力比赛」变成计算。",
    stage: "senior",
    order: 7,
    dependsOn: ["pythagorean", "number-line"],
    keywords: ["向量", "空间", "立体几何", "坐标", "3D"],
    file: "senior/vectors-space",
  },

  // ── 大学 · 数学基础（通向抽象数学的三级台阶）────
  {
    id: "set-map-basics",
    title: "集合与映射：数学的通用语",
    essence: "现代数学只用两个词说话：一堆东西（集合），和从这堆指到那堆的箭（映射）。",
    stage: "university",
    subPath: "foundations",
    order: 1,
    dependsOn: ["function-machine"],
    keywords: ["集合", "映射", "函数", "单射", "满射", "一一对应", "交并补"],
    file: "university/foundations/set-map-basics",
  },
  {
    id: "proof-methods",
    title: "证明的方法：从算对到说服",
    essence: "中学数学要你算对，大学数学要你说服人——反证、归纳、举反例，就是换的那副脑子。",
    stage: "university",
    subPath: "foundations",
    order: 2,
    dependsOn: ["set-map-basics", "letter-algebra"],
    keywords: ["证明", "反证法", "数学归纳法", "反例", "充分必要", "逻辑"],
    file: "university/foundations/proof-methods",
  },
  {
    id: "infinity-countable",
    title: "无穷也分大小：可数与不可数",
    essence: "整数和分数能排队报数，实数排不了——同样是无穷，后者是货真价实的更大。",
    stage: "university",
    subPath: "foundations",
    order: 3,
    dependsOn: ["proof-methods", "sequences-limits"],
    keywords: ["无穷", "可数", "不可数", "对角线论证", "康托", "基数", "希尔伯特旅馆"],
    file: "university/foundations/infinity-countable",
  },

  // ── 大学 · 线性代数 ──────────────────────────────
  {
    id: "vector-essence",
    title: "向量的本质",
    essence: "向量不是一列数字，是空间里一支可以自由平移的箭——数字只是它的地址。",
    stage: "university",
    subPath: "linear-algebra",
    order: 1,
    dependsOn: ["vectors-space"],
    keywords: ["向量", "线性代数", "箭头", "坐标", "加法", "数乘"],
    file: "university/linear-algebra/vector-essence",
  },
  {
    id: "dot-product",
    title: "点积：投影与相似度",
    essence: "点积回答一个问题：两支箭有多「同向」？它是投影，也是一切相似度的原型。",
    stage: "university",
    subPath: "linear-algebra",
    order: 2,
    dependsOn: ["vector-essence"],
    keywords: ["点积", "内积", "投影", "夹角", "余弦", "相似度", "正交"],
    file: "university/linear-algebra/dot-product",
  },
  {
    id: "linear-combination",
    title: "线性组合与张成空间",
    essence: "两支箭的伸缩相加，能到达哪里？答案定义了「张成」——线性代数的活动范围。",
    stage: "university",
    subPath: "linear-algebra",
    order: 3,
    dependsOn: ["vector-essence"],
    keywords: ["线性组合", "张成", "span", "基", "线性相关"],
    file: "university/linear-algebra/linear-combination",
  },
  {
    id: "linear-transformation",
    title: "线性变换：矩阵在做什么",
    essence: "矩阵不是数字表格，是一份「空间搬家指南」：它把整张网格拉伸、旋转、翻转。",
    stage: "university",
    subPath: "linear-algebra",
    order: 4,
    dependsOn: ["linear-combination"],
    keywords: ["矩阵", "线性变换", "网格", "基向量", "映射"],
    file: "university/linear-algebra/linear-transformation",
  },
  {
    id: "matrix-composition",
    title: "矩阵乘法 = 变换的接力",
    essence: "矩阵相乘不是格子游戏，是两次空间变换先后发生——所以顺序不能换。",
    stage: "university",
    subPath: "linear-algebra",
    order: 5,
    dependsOn: ["linear-transformation"],
    keywords: ["矩阵乘法", "复合", "变换", "不可交换"],
    file: "university/linear-algebra/matrix-composition",
  },
  {
    id: "determinant",
    title: "行列式：面积的缩放率",
    essence: "行列式是变换的「体检报告」：空间被放大几倍？有没有被翻面？有没有被压扁？",
    stage: "university",
    subPath: "linear-algebra",
    order: 6,
    dependsOn: ["linear-transformation"],
    keywords: ["行列式", "面积", "缩放", "定向", "退化"],
    file: "university/linear-algebra/determinant",
  },
  {
    id: "eigen",
    title: "特征向量：变换中不转向的方向",
    essence: "空间被搅动时，有些方向只被拉伸、不被扭转——抓住它们，就抓住了变换的骨架。",
    stage: "university",
    subPath: "linear-algebra",
    order: 7,
    dependsOn: ["linear-transformation", "determinant"],
    keywords: ["特征向量", "特征值", "eigenvector", "不变方向"],
    file: "university/linear-algebra/eigen",
  },

  // ── 大学 · 微积分 ────────────────────────────────
  {
    id: "limit-intuition",
    title: "极限：无限逼近的艺术",
    essence: "极限不问「到没到」，只问「越来越接近谁」——这是微积分全部大厦的地基。",
    stage: "university",
    subPath: "calculus",
    order: 1,
    dependsOn: ["sequences-limits"],
    keywords: ["极限", "逼近", "epsilon", "连续", "微积分"],
    file: "university/calculus/limit-intuition",
  },
  {
    id: "derivative",
    title: "导数的多重意义",
    essence: "导数同时是：曲线的坡度、变化的快慢、最好的直线近似——三张面孔，一个本质。",
    stage: "university",
    subPath: "calculus",
    order: 2,
    dependsOn: ["limit-intuition", "linear-function"],
    keywords: ["导数", "切线", "斜率", "变化率", "线性近似"],
    file: "university/calculus/derivative",
  },
  {
    id: "integral",
    title: "积分：累积的艺术",
    essence: "积分是无数薄片的总和；它和求导互为逆运算，是微积分最美的惊喜。",
    stage: "university",
    subPath: "calculus",
    order: 3,
    dependsOn: ["derivative"],
    keywords: ["积分", "面积", "黎曼和", "累积", "微积分基本定理"],
    file: "university/calculus/integral",
  },
  {
    id: "taylor-series",
    title: "泰勒级数：多项式伪装者",
    essence: "任何光滑函数在一点附近都能被多项式冒充——项数越多，冒充得越像。",
    stage: "university",
    subPath: "calculus",
    order: 4,
    dependsOn: ["derivative", "sequences-limits"],
    keywords: ["泰勒", "级数", "多项式", "近似", "展开", "麦克劳林"],
    file: "university/calculus/taylor-series",
  },
  {
    id: "gradient",
    title: "梯度：曲面上最陡的方向",
    essence: "站在山坡上，梯度指向最陡的上坡——机器学习的「下山」就是反着它走。",
    stage: "university",
    subPath: "calculus",
    order: 5,
    dependsOn: ["derivative", "vectors-space"],
    keywords: ["梯度", "偏导数", "曲面", "梯度下降", "3D", "优化"],
    file: "university/calculus/gradient",
  },

  // ── 大学 · 概率与随机 ────────────────────────────
  {
    id: "expectation-lln",
    title: "期望：随机的重心",
    essence: "单次结果不可预测，但「平均下来值多少」是个确定的数——期望是随机世界的重心。",
    stage: "university",
    subPath: "probability",
    order: 1,
    dependsOn: ["probability-tree"],
    keywords: ["期望", "平均", "大数定律", "方差", "赌局", "随机变量"],
    file: "university/probability/expectation-lln",
  },
  {
    id: "bayes-intuition",
    title: "贝叶斯：用证据更新信念",
    essence: "看到证据后该信多少？贝叶斯说：先看基础比例，再看证据把它放大几倍。",
    stage: "university",
    subPath: "probability",
    order: 2,
    dependsOn: ["probability-tree", "expectation-lln"],
    keywords: ["贝叶斯", "条件概率", "先验", "后验", "假阳性", "基率谬误"],
    file: "university/probability/bayes-intuition",
  },

  // ── 研究生 · 分析学 ──────────────────────────────
  {
    id: "lebesgue-integral",
    title: "勒贝格积分：换个方向切面积",
    essence: "黎曼按定义域竖着切，勒贝格按值域横着切——于是狄利克雷那样的怪函数也能积了。",
    stage: "graduate",
    subPath: "analysis",
    order: 1,
    dependsOn: ["integral", "infinity-countable"],
    keywords: ["勒贝格", "测度", "黎曼积分", "狄利克雷函数", "零测集", "单调收敛"],
    file: "graduate/analysis/lebesgue-integral",
  },
  {
    id: "hilbert-fourier",
    title: "希尔伯特空间：函数也是向量",
    essence: "把函数当向量、积分当点积，傅里叶级数就成了「向坐标轴投影」——巴塞尔问题顺手告破。",
    stage: "graduate",
    subPath: "analysis",
    order: 2,
    dependsOn: ["dot-product", "taylor-series", "trig-circle"],
    keywords: ["希尔伯特空间", "傅里叶级数", "正交基", "内积", "Parseval", "巴塞尔问题"],
    file: "graduate/analysis/hilbert-fourier",
  },
  {
    id: "complex-analytic",
    title: "复分析：解析函数的刚性",
    essence: "复可导远比实可导苛刻：局部知道一点，整体全被锁死——柯西积分公式是这份刚性的引擎。",
    stage: "graduate",
    subPath: "analysis",
    order: 3,
    dependsOn: ["taylor-series", "trig-circle"],
    keywords: ["复分析", "解析函数", "共形映射", "柯西积分", "刘维尔", "代数基本定理"],
    file: "graduate/analysis/complex-analytic",
  },

  // ── 研究生 · 代数 ────────────────────────────────
  {
    id: "group-symmetry",
    title: "群论：对称的代数",
    essence: "群不是集合加运算的官样定义——它是「所有对称操作」的清单，乘法就是接连做两次。",
    stage: "graduate",
    subPath: "algebra",
    order: 1,
    dependsOn: ["geometric-transform", "matrix-composition"],
    keywords: ["群论", "对称", "二面体群", "拉格朗日定理", "置换", "凯莱表"],
    file: "graduate/algebra/group-symmetry",
  },

  // ── 研究生 · 几何与拓扑 ──────────────────────────
  {
    id: "gauss-curvature",
    title: "高斯曲率与绝妙定理",
    essence: "曲率是内在的：住在曲面里的蚂蚁不用探头也能量出弯曲——所以地图永远画不平。",
    stage: "graduate",
    subPath: "geometry-topology",
    order: 1,
    dependsOn: ["gradient", "vectors-space"],
    keywords: ["高斯曲率", "绝妙定理", "微分几何", "测地线", "Gauss-Bonnet", "地图投影"],
    file: "graduate/geometry-topology/gauss-curvature",
  },
  {
    id: "euler-topology",
    title: "拓扑：橡皮泥几何与欧拉示性数",
    essence: "拓扑只认「怎么连」不认「多长多直」——V−E+F 这个数，怎么揉捏都不变。",
    stage: "graduate",
    subPath: "geometry-topology",
    order: 2,
    dependsOn: ["shapes-symmetry"],
    keywords: ["拓扑", "欧拉示性数", "正多面体", "亏格", "七桥问题", "不变量"],
    file: "graduate/geometry-topology/euler-topology",
  },

  // ── 研究生 · 随机过程 ────────────────────────────
  {
    id: "brownian-clt",
    title: "中心极限定理与布朗运动",
    essence: "无数独立小扰动叠加，钟形曲线必然浮现；把随机游走越走越细，就走成了布朗运动。",
    stage: "graduate",
    subPath: "stochastics",
    order: 1,
    dependsOn: ["expectation-lln", "integral"],
    keywords: ["中心极限定理", "正态分布", "随机游走", "布朗运动", "高尔顿板", "√n"],
    file: "graduate/stochastics/brownian-clt",
  },
  {
    id: "markov-chains",
    title: "马尔可夫链：遗忘过去的随机",
    essence: "只看现在、不问来路的随机系统，长跑之后必被平稳分布接管——那是转移矩阵的特征向量。",
    stage: "graduate",
    subPath: "stochastics",
    order: 2,
    dependsOn: ["eigen", "expectation-lln"],
    keywords: ["马尔可夫链", "转移矩阵", "平稳分布", "赌徒破产", "首达时间", "PageRank"],
    file: "graduate/stochastics/markov-chains",
  },
];

// ── 组件按需加载 ───────────────────────────────────
const modules = import.meta.glob("./**/*.tsx") as Record<
  string,
  () => Promise<{ default: ComponentType }>
>;

const componentCache = new Map<string, LazyExoticComponent<ComponentType>>();

/** 按概念取其内容组件（懒加载）；文件缺失时返回 null。 */
export function conceptComponent(
  meta: ConceptMeta
): LazyExoticComponent<ComponentType> | null {
  const key = `./${meta.file}.tsx`;
  const loader = modules[key];
  if (!loader) return null;
  let comp = componentCache.get(key);
  if (!comp) {
    comp = lazy(loader);
    componentCache.set(key, comp);
  }
  return comp;
}

export const conceptById = new Map(CONCEPTS.map((c) => [c.id, c]));

export function conceptsOfStage(stage: Stage): ConceptMeta[] {
  return CONCEPTS.filter((c) => c.stage === stage).sort((a, b) => {
    if (a.subPath !== b.subPath) {
      const oa = SUBPATH_ORDER[a.subPath ?? ""] ?? 99;
      const ob = SUBPATH_ORDER[b.subPath ?? ""] ?? 99;
      if (oa !== ob) return oa - ob;
      return (a.subPath ?? "").localeCompare(b.subPath ?? "");
    }
    return a.order - b.order;
  });
}

/** 全站顺序（用于上一个/下一个导航） */
export const ORDERED: ConceptMeta[] = (
  ["primary", "junior", "senior", "university", "graduate"] as Stage[]
).flatMap(conceptsOfStage);
