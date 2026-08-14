export type Stage =
  | "primary"
  | "junior"
  | "senior"
  | "university"
  | "graduate"
  | "olympiad"
  | "frontier";

/** 用户对一个概念的掌握程度：0 未标记 / 1 了解 / 2 有感觉 / 3 掌握 */
export type MasteryLevel = 0 | 1 | 2 | 3;

export interface ConceptMeta {
  id: string;
  title: string;
  /** 一句话本质（大白话） */
  essence: string;
  stage: Stage;
  /** 大学阶段的子路径，如 "linear-algebra" */
  subPath?: string;
  order: number;
  dependsOn: string[];
  /** 搜索关键词 */
  keywords: string[];
  /** 内容组件相对 content/ 的路径（不含扩展名），如 "primary/number-sense" */
  file: string;
}

export interface ConceptProgress {
  level: MasteryLevel;
  /** ISO 时间戳，首次访问时间 */
  visitedAt?: string;
}

export type ConceptStatus = "not-started" | "in-progress" | "mastered";

export function statusOf(p: ConceptProgress | undefined): ConceptStatus {
  if (!p) return "not-started";
  if (p.level === 3) return "mastered";
  if (p.level > 0 || p.visitedAt) return "in-progress";
  return "not-started";
}

export const STAGE_INFO: Record<
  Stage,
  { title: string; subtitle: string; color: string }
> = {
  primary: {
    title: "小学",
    subtitle: "数感、分数、图形与空间的第一直觉",
    color: "amber",
  },
  junior: {
    title: "初中",
    subtitle: "数轴、方程、函数与几何变换",
    color: "emerald",
  },
  senior: {
    title: "高中",
    subtitle: "函数图像、三角、数列与极限萌芽",
    color: "sky",
  },
  university: {
    title: "大学核心",
    subtitle: "线性代数、微积分、概率与优化直觉",
    color: "violet",
  },
  graduate: {
    title: "研究生 · 博士",
    subtitle: "分析、代数、几何拓扑与随机过程的深水区",
    color: "rose",
  },
  olympiad: {
    title: "奥数专题",
    subtitle: "竞赛不靠刷题，靠这几套「看穿问题」的思想",
    color: "orange",
  },
  frontier: {
    title: "前沿专题",
    subtitle: "今天的数学家在想什么：素数、算法、密码、高维与形状",
    color: "cyan",
  },
};

/** 大学/研究生阶段子路径的显示名 */
export const SUBPATH_TITLES: Record<string, string> = {
  foundations: "数学基础",
  "linear-algebra": "线性代数",
  calculus: "微积分与分析",
  probability: "概率与随机",
  analysis: "分析学",
  algebra: "代数",
  "geometry-topology": "几何与拓扑",
  stochastics: "随机过程",
};

/** 子路径在阶段页里的展示顺序（越小越靠前） */
export const SUBPATH_ORDER: Record<string, number> = {
  foundations: 0,
  "linear-algebra": 1,
  calculus: 2,
  probability: 3,
  analysis: 1,
  algebra: 2,
  "geometry-topology": 3,
  stochastics: 4,
};
