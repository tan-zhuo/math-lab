import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ConceptProgress, MasteryLevel } from "./types";
import type { Outcome, ProblemAttempt } from "./problems";

/** 用户的主题选择；system 表示跟随操作系统 */
export type ThemeSetting = "dark" | "light" | "system";

/** 把用户选择解析成实际生效的主题 */
export function resolveTheme(t: ThemeSetting): "dark" | "light" {
  if (t !== "system") return t;
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

interface AppState {
  progress: Record<string, ConceptProgress>;
  bookmarks: string[];
  theme: ThemeSetting;
  lastVisited: string | null;
  /** 题库作答记录，key 是题目 id */
  attempts: Record<string, ProblemAttempt>;

  markVisited: (id: string) => void;
  setLevel: (id: string, level: MasteryLevel) => void;
  toggleBookmark: (id: string) => void;
  setTheme: (t: ThemeSetting) => void;
  /** 在 浅色 → 深色 → 跟随系统 之间循环（顶栏按钮用） */
  cycleTheme: () => void;
  resetProgress: () => void;

  /** 保存某题的解答草稿 */
  setDraft: (id: string, draft: string) => void;
  /** 勾选/取消勾选某个评分点 */
  toggleRubric: (id: string, idx: number) => void;
  /** 设置自评结论；传 null 撤销 */
  setOutcome: (id: string, outcome: Outcome | null) => void;
  /** 手动加入/移出错题本 */
  toggleFlag: (id: string) => void;
  /** 清空某题的全部记录 */
  clearAttempt: (id: string) => void;
}

/** 取出某题记录并盖上时间戳，供各 action 复用 */
function touch(
  attempts: Record<string, ProblemAttempt>,
  id: string,
  patch: Partial<ProblemAttempt>
): Record<string, ProblemAttempt> {
  return {
    ...attempts,
    [id]: {
      ...attempts[id],
      ...patch,
      updatedAt: new Date().toISOString(),
    },
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      progress: {},
      bookmarks: [],
      theme: "dark",
      lastVisited: null,
      attempts: {},

      markVisited: (id) =>
        set((s) => ({
          lastVisited: id,
          progress: {
            ...s.progress,
            [id]: {
              level: s.progress[id]?.level ?? 0,
              visitedAt: s.progress[id]?.visitedAt ?? new Date().toISOString(),
            },
          },
        })),

      setLevel: (id, level) =>
        set((s) => ({
          progress: {
            ...s.progress,
            [id]: {
              level,
              visitedAt: s.progress[id]?.visitedAt ?? new Date().toISOString(),
            },
          },
        })),

      toggleBookmark: (id) =>
        set((s) => ({
          bookmarks: s.bookmarks.includes(id)
            ? s.bookmarks.filter((b) => b !== id)
            : [...s.bookmarks, id],
        })),

      setTheme: (t) => set({ theme: t }),

      cycleTheme: () =>
        set((s) => ({
          theme:
            s.theme === "light" ? "dark" : s.theme === "dark" ? "system" : "light",
        })),

      resetProgress: () =>
        set({ progress: {}, bookmarks: [], lastVisited: null, attempts: {} }),

      setDraft: (id, draft) =>
        set((s) => ({ attempts: touch(s.attempts, id, { draft }) })),

      toggleRubric: (id, idx) =>
        set((s) => {
          const cur = s.attempts[id]?.checked ?? [];
          const checked = cur.includes(idx)
            ? cur.filter((i) => i !== idx)
            : [...cur, idx].sort((a, b) => a - b);
          return { attempts: touch(s.attempts, id, { checked }) };
        }),

      setOutcome: (id, outcome) =>
        set((s) => ({
          attempts: touch(s.attempts, id, { outcome: outcome ?? undefined }),
        })),

      toggleFlag: (id) =>
        set((s) => ({
          attempts: touch(s.attempts, id, { flagged: !s.attempts[id]?.flagged }),
        })),

      clearAttempt: (id) =>
        set((s) => {
          const next = { ...s.attempts };
          delete next[id];
          return { attempts: next };
        }),
    }),
    { name: "math-lab-storage" }
  )
);
