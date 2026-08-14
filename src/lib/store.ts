import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ConceptProgress, MasteryLevel } from "./types";

interface AppState {
  progress: Record<string, ConceptProgress>;
  bookmarks: string[];
  theme: "dark" | "light";
  lastVisited: string | null;

  markVisited: (id: string) => void;
  setLevel: (id: string, level: MasteryLevel) => void;
  toggleBookmark: (id: string) => void;
  toggleTheme: () => void;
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

      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),

      resetProgress: () =>
        set({ progress: {}, bookmarks: [], lastVisited: null }),
    }),
    { name: "math-lab-storage" }
  )
);
