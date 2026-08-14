import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { conceptById, conceptsOfStage } from "../content/registry";
import { levelOf, plainOf } from "../content/ladder";
import { useAppStore } from "../lib/store";
import {
  STAGE_INFO,
  SUBPATH_TITLES,
  statusOf,
  type ConceptMeta,
  type ConceptStatus,
  type Stage,
} from "../lib/types";

type Filter = "all" | "unfinished" | "mastered";

const STATUS_BADGE: Record<ConceptStatus, { label: string; cls: string }> = {
  "not-started": { label: "未开始", cls: "bg-zinc-500/15 text-zinc-500" },
  "in-progress": {
    label: "学习中",
    cls: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
  mastered: {
    label: "已掌握",
    cls: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  },
};

export function StagePage({ stage }: { stage?: Stage }) {
  const params = useParams();
  const resolved = (stage ?? (params.stage as Stage)) || "primary";
  const info = STAGE_INFO[resolved];
  const list = conceptsOfStage(resolved);
  const progress = useAppStore((s) => s.progress);
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = list.filter((c) => {
    const st = statusOf(progress[c.id]);
    if (filter === "unfinished") return st !== "mastered";
    if (filter === "mastered") return st === "mastered";
    return true;
  });

  // 按子路径分组（大学阶段有线代/微积分）
  const groups = new Map<string, ConceptMeta[]>();
  for (const c of filtered) {
    const key = c.subPath ?? "";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(c);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 pb-24">
      <header className="pt-12 pb-8">
        <h1 className="text-3xl font-bold">{info.title}</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">{info.subtitle}</p>
        <div className="mt-5 flex gap-2">
          {(
            [
              ["all", "全部"],
              ["unfinished", "未完成"],
              ["mastered", "已掌握"],
            ] as [Filter, string][]
          ).map(([f, label]) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-xl text-sm border transition-colors ${
                filter === f
                  ? "bg-indigo-500 border-indigo-500 text-white"
                  : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {filtered.length === 0 && (
        <p className="text-zinc-500 py-10 text-center">这个筛选下暂时没有概念。</p>
      )}

      {[...groups.entries()].map(([subPath, concepts]) => (
        <section key={subPath || "main"} className="mb-10">
          {subPath && (
            <h2 className="text-lg font-bold mb-4 text-zinc-700 dark:text-zinc-300">
              {SUBPATH_TITLES[subPath] ?? subPath}
            </h2>
          )}
          <div className="grid sm:grid-cols-2 gap-3">
            {concepts.map((c) => {
              const st = statusOf(progress[c.id]);
              const badge = STATUS_BADGE[st];
              const deps = c.dependsOn
                .map((d) => conceptById.get(d)?.title)
                .filter(Boolean);
              return (
                <Link
                  key={c.id}
                  to={`/concept/${c.id}`}
                  className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 hover:border-indigo-400 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold leading-snug">{c.title}</h3>
                    <span
                      className={`shrink-0 text-xs px-2 py-0.5 rounded-full ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-400">
                    难度 {levelOf(c.id)} / 10
                  </p>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {plainOf(c.id) ?? c.essence}
                  </p>
                  {deps.length > 0 && (
                    <p className="mt-3 text-xs text-zinc-500">
                      前置：{deps.join("、")}
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
