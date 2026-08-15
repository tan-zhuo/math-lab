import type { ReactNode } from "react";

/** 难度 1-5，★ 数 */
export type Difficulty = 1 | 2 | 3 | 4 | 5;

/** 训练线。顺序即页面上筛选按钮与题目列表的顺序，从易到难。 */
export type Track = "primary" | "junior" | "undergrad" | "olympiad";

export const TRACK_INFO: Record<
  Track,
  { title: string; subtitle: string; color: string }
> = {
  primary: {
    title: "小学",
    subtitle: "鸡兔同笼、植树问题、分数与面积：不用方程也能想明白",
    color: "amber",
  },
  junior: {
    title: "初中",
    subtitle: "方程、函数、勾股、概率：从「算出来」走向「说清楚为什么」",
    color: "emerald",
  },
  undergrad: {
    title: "本科核心",
    subtitle: "数学分析与高等代数：数学系一二年级最吃题的地方",
    color: "violet",
  },
  olympiad: {
    title: "竞赛真题",
    subtitle: "IMO、Putnam 与经典竞赛题：训练「看穿问题」的那一下",
    color: "orange",
  },
};

/**
 * 难度星级是**相对同一条训练线**而言的：
 * 小学线的 ★★★★ 指「小学范围里偏难」，不等于本科线的 ★★★★。
 * 跨线比较难度没有意义，页面上要把这句话讲清楚。
 */
export const DIFFICULTY_NOTE =
  "难度星级是相对同一条训练线而言的：小学线的 ★★★★ 指「在小学范围里偏难」，和本科线的 ★★★★ 不是一回事。";

/**
 * 出处的可信度标注。这个字段是认真的：
 * - high    出处（赛事/年份/题号）可确认，题面为标准表述
 * - medium  出处凭记忆标注，数学内容无误但年份题号建议对照原卷
 * - classic 流传已久的经典题，没有单一原始出处
 */
export type SourceTrust = "high" | "medium" | "classic";

export const TRUST_LABEL: Record<SourceTrust, string> = {
  high: "出处可确认",
  medium: "出处待核对",
  classic: "经典题 · 无单一出处",
};

export interface ProblemSource {
  /** 显示用出处，如 "IMO 1988 · 第 6 题" */
  label: string;
  trust: SourceTrust;
  year?: number;
}

export interface ProblemMeta {
  id: string;
  title: string;
  track: Track;
  /** 科目：数学分析 / 高等代数 / 竞赛 */
  subject: string;
  /** 知识点，如 "一致收敛" */
  topic: string;
  source: ProblemSource;
  difficulty: Difficulty;
  /** 关联的概念页 id（registry 里的） */
  concepts: string[];
  tags: string[];
  /** 题目正文所在的 bodies 文件名（不含扩展名） */
  file: string;
}

/** 扩展思维的类型 */
export type ExtensionKind =
  | "多解"
  | "变式"
  | "推广"
  | "反问"
  | "陷阱"
  | "关键直觉";

export interface Extension {
  kind: ExtensionKind;
  title: string;
  body: ReactNode;
}

export interface RubricItem {
  /** 该得分点的分值 */
  pts: number;
  text: ReactNode;
}

/** 一道题的正文。分层给出，页面按「先想 → 再看」的顺序解锁。 */
export interface ProblemBody {
  statement: ReactNode;
  /** 第 0 层：只点一下方向，不给结构 */
  hint: ReactNode;
  /** 第 1 层：思路骨架，给出证明的骨骼但不写细节 */
  skeleton: ReactNode;
  /** 第 2 层：可以直接写上考卷的完整解答 */
  solution: ReactNode;
  /** 评分要点，用于自评 */
  rubric: RubricItem[];
  /** 扩展思维 */
  extensions: Extension[];
}

export function rubricTotal(rubric: RubricItem[]): number {
  return rubric.reduce((s, r) => s + r.pts, 0);
}

/** 自评结论 */
export type Outcome = "solved" | "partial" | "failed";

export const OUTCOME_INFO: Record<
  Outcome,
  { label: string; short: string; cls: string }
> = {
  solved: {
    label: "独立做出来了",
    short: "已攻克",
    cls: "text-emerald-600 dark:text-emerald-400",
  },
  partial: {
    label: "想到一半，看了提示",
    short: "半懂",
    cls: "text-amber-600 dark:text-amber-400",
  },
  failed: {
    label: "没做出来，直接看的解答",
    short: "待重做",
    cls: "text-rose-600 dark:text-rose-400",
  },
};

export interface ProblemAttempt {
  /** 用户自己写的解答草稿 */
  draft?: string;
  /** 自评勾选的 rubric 条目下标 */
  checked?: number[];
  outcome?: Outcome;
  /** 手动标记「加入错题本」 */
  flagged?: boolean;
  updatedAt?: string;
}

/** 是否该进错题本：自评没做出来 / 半懂，或手动标记 */
export function inWrongBook(a: ProblemAttempt | undefined): boolean {
  if (!a) return false;
  if (a.flagged) return true;
  return a.outcome === "failed" || a.outcome === "partial";
}

export type ProblemStatus = "todo" | "drafting" | Outcome;

export function statusOfAttempt(a: ProblemAttempt | undefined): ProblemStatus {
  if (!a) return "todo";
  if (a.outcome) return a.outcome;
  if (a.draft && a.draft.trim()) return "drafting";
  return "todo";
}
