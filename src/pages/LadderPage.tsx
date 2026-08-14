import { Link } from "react-router-dom";
import { CONCEPTS, ORDERED } from "../content/registry";
import { LEVEL_CAPTIONS, levelOf, plainOf } from "../content/ladder";
import { useAppStore } from "../lib/store";
import { STAGE_INFO, statusOf, type ConceptMeta } from "../lib/types";

/**
 * 学习阶梯：把全站概念排成一条从 1 到 10 的连续难度梯子。
 * 目的是让「下一步该学什么」永远只有一个很小的台阶。
 */

const LEVEL_TINT: Record<number, string> = {
  1: "bg-amber-500",
  2: "bg-amber-500",
  3: "bg-emerald-500",
  4: "bg-emerald-500",
  5: "bg-sky-500",
  6: "bg-violet-500",
  7: "bg-violet-500",
  8: "bg-rose-500",
  9: "bg-rose-500",
  10: "bg-rose-500",
};

export function LadderPage() {
  const progress = useAppStore((s) => s.progress);

  // 按难度分组
  const byLevel = new Map<number, ConceptMeta[]>();
  for (const c of CONCEPTS) {
    const l = levelOf(c.id);
    if (!byLevel.has(l)) byLevel.set(l, []);
    byLevel.get(l)!.push(c);
  }
  const levels = [...byLevel.keys()].sort((a, b) => a - b);

  // 推荐的下一步：全站顺序里第一个还没掌握的概念
  const nextUp = ORDERED.find((c) => statusOf(progress[c.id]) !== "mastered");
  const masteredCount = CONCEPTS.filter(
    (c) => statusOf(progress[c.id]) === "mastered"
  ).length;

  return (
    <div className="max-w-4xl mx-auto px-4 pb-24">
      <header className="pt-12 pb-8">
        <h1 className="text-3xl font-bold">学习阶梯</h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400 leading-relaxed">
          全部 {CONCEPTS.length} 个概念按难度排成一条梯子，从 1 级到 10
          级。每一级只比上一级难一点点， 一级里有好几个概念可以慢慢走。
          不用管它属于小学还是研究生——顺着梯子往上爬就行。
        </p>
        <div className="mt-5 flex items-center gap-4 flex-wrap">
          <div className="text-sm text-zinc-500">
            已掌握 {masteredCount} / {CONCEPTS.length}
          </div>
          {nextUp && (
            <Link
              to={`/concept/${nextUp.id}`}
              className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium transition-colors"
            >
              从这里继续：{nextUp.title} →
            </Link>
          )}
        </div>
      </header>

      <div className="space-y-8">
        {levels.map((lv) => {
          const items = byLevel.get(lv)!;
          const done = items.filter(
            (c) => statusOf(progress[c.id]) === "mastered"
          ).length;
          return (
            <section key={lv} className="relative">
              {/* 级别标题 */}
              <div className="flex items-center gap-3 mb-3">
                <div
                  className={`w-9 h-9 rounded-xl ${LEVEL_TINT[lv] ?? "bg-zinc-500"} text-white font-bold grid place-items-center text-sm shrink-0`}
                >
                  {lv}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-bold leading-tight">
                    第 {lv} 级
                    <span className="ml-2 font-normal text-sm text-zinc-500">
                      {LEVEL_CAPTIONS[lv]}
                    </span>
                  </h2>
                </div>
                <span className="text-xs text-zinc-500 shrink-0 font-mono">
                  {done}/{items.length}
                </span>
              </div>

              {/* 该级的概念 */}
              <div className="ml-[18px] border-l-2 border-dashed border-zinc-200 dark:border-zinc-800 pl-6 space-y-2">
                {items.map((c) => {
                  const st = statusOf(progress[c.id]);
                  const plain = plainOf(c.id);
                  return (
                    <Link
                      key={c.id}
                      to={`/concept/${c.id}`}
                      className={`block rounded-xl border p-4 transition-colors ${
                        st === "mastered"
                          ? "border-emerald-400/50 bg-emerald-500/5"
                          : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
                      }`}
                    >
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="font-medium">{c.title}</span>
                        <span className="text-xs text-zinc-400">
                          {STAGE_INFO[c.stage].title}
                        </span>
                        {st === "mastered" && (
                          <span className="text-xs text-emerald-600 dark:text-emerald-400">
                            已掌握
                          </span>
                        )}
                        {st === "in-progress" && (
                          <span className="text-xs text-amber-600 dark:text-amber-400">
                            学习中
                          </span>
                        )}
                      </div>
                      {plain && (
                        <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                          {plain}
                        </p>
                      )}
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
