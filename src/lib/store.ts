import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ConceptProgress, MasteryLevel } from "./types";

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

  markVisited: (id: string) => void;
  setLevel: (id: string, level: MasteryLevel) => void;
  toggleBookmark: (id: string) => void;
  setTheme: (t: ThemeSetting) => void;
  /** 在 浅色 → 深色 → 跟随系统 之间循环（顶栏按钮用） */
  cycleTheme: () => void;
  resetProgress: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      progress: {},
      bookmarks: [],
      theme: "dark",
      lastVisited: null,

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
        set({ progress: {}, bookmarks: [], lastVisited: null }),
    }),
    { name: "math-lab-storage" }
  )
);
