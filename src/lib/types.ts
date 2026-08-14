export type Stage = "primary" | "junior" | "senior" | "university";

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
  { title: string; subtitle: string; color: string; emoji: string }
> = {
  primary: {
    title: "小学",
    subtitle: "数感、分数、图形与空间的第一直觉",
    color: "amber",
    emoji: "🧮",
  },
  junior: {
    title: "初中",
    subtitle: "数轴、方程、函数与几何变换",
    color: "emerald",
    emoji: "📐",
  },
  senior: {
    title: "高中",
    subtitle: "函数图像、三角、数列与极限萌芽",
    color: "sky",
    emoji: "📈",
  },
  university: {
    title: "大学核心",
    subtitle: "线性代数、微积分、概率与优化直觉",
    color: "violet",
    emoji: "🎓",
  },
};
