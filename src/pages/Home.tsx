import { Link } from "react-router-dom";
import { CONCEPTS, conceptById, conceptsOfStage } from "../content/registry";
import { useAppStore } from "../lib/store";
import { STAGE_INFO, statusOf, type Stage } from "../lib/types";

const STAGES: Stage[] = ["primary", "junior", "senior", "university"];

const STAGE_ACCENT: Record<Stage, string> = {
  primary: "from-amber-500/15 to-orange-500/5 hover:border-amber-400",
  junior: "from-emerald-500/15 to-teal-500/5 hover:border-emerald-400",
  senior: "from-sky-500/15 to-blue-500/5 hover:border-sky-400",
  university: "from-violet-500/15 to-purple-500/5 hover:border-violet-400",
};

export function Home() {
  const progress = useAppStore((s) => s.progress);
  const lastVisited = useAppStore((s) => s.lastVisited);
  const bookmarks = useAppStore((s) => s.bookmarks);
  const lastMeta = lastVisited ? conceptById.get(lastVisited) : null;
  const bookmarkedConcepts = bookmarks
    .map((id) => conceptById.get(id))
    .filter((c) => c !== undefined);

  return (
    <div className="max-w-5xl mx-auto px-4 pb-24">
      {/* Hero */}
      <section className="pt-16 pb-12 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
          Math Lab
          <span className="block mt-3 text-xl sm:text-2xl font-normal text-zinc-500 dark:text-zinc-400">
            随时打开就能玩的数学直觉实验室
          </span>
        </h1>
        <p className="mt-6 max-w-2xl mx-auto text-zinc-600 dark:text-zinc-400 leading-relaxed">
          从小学算术到线性代数与微积分，全部可交互。
          不刷题、不背公式——通过<b>看见、拖动、试错</b>，让数学在手里长出感觉。
          所有进度保存在你的浏览器本地，无需注册。
        </p>
        {lastMeta && (
          <Link
            to={`/concept/${lastMeta.id}`}
            className="inline-block mt-8 px-6 py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-medium transition-colors"
          >
            继续学习：{lastMeta.title} →
          </Link>
        )}
      </section>

      {/* 四大阶段 */}
      <section className="grid sm:grid-cols-2 gap-4">
        {STAGES.map((stage) => {
          const info = STAGE_INFO[stage];
          const list = conceptsOfStage(stage);
          const mastered = list.filter(
            (c) => statusOf(progress[c.id]) === "mastered"
          ).length;
          const started = list.filter(
            (c) => statusOf(progress[c.id]) !== "not-started"
          ).length;
          const pct = list.length ? Math.round((mastered / list.length) * 100) : 0;
          return (
            <Link
              key={stage}
              to={`/${stage}`}
              className={`rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br ${STAGE_ACCENT[stage]} p-6 transition-colors`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-3xl mb-2">{info.emoji}</div>
                  <h2 className="text-xl font-bold">{info.title}</h2>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {info.subtitle}
                  </p>
                </div>
                <span className="text-sm font-mono text-zinc-500">
                  {mastered}/{list.length}
                </span>
              </div>
              <div className="mt-4 h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-indigo-500 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-zinc-500">
                {started > 0
                  ? `已掌握 ${pct}% · ${started} 个概念在学`
                  : `${list.length} 个概念等你探索`}
              </p>
            </Link>
          );
        })}
      </section>

      {/* 收藏的概念 */}
      {bookmarkedConcepts.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg font-bold mb-4">⭐ 我的收藏</h2>
          <div className="flex flex-wrap gap-2">
            {bookmarkedConcepts.map((c) => (
              <Link
                key={c.id}
                to={`/concept/${c.id}`}
                className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm hover:border-indigo-400 transition-colors"
              >
                {STAGE_INFO[c.stage].emoji} {c.title}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 为什么要培养数学感觉 */}
      <section className="mt-16 grid sm:grid-cols-3 gap-4 text-sm">
        {[
          {
            emoji: "👁️",
            title: "先看见，再计算",
            desc: "每个概念都有可以拖动的可视化。公式是最后一步，不是第一步。",
          },
          {
            emoji: "🧗",
            title: "从小学一路爬到大学",
            desc: `${CONCEPTS.length} 个概念串成一条完整的直觉之路：数感 → 方程 → 函数 → 向量 → 微积分。`,
          },
          {
            emoji: "🔒",
            title: "无需注册，数据在本地",
            desc: "打开即用。进度只存在你的浏览器里，分享链接给任何人都能直接玩。",
          },
        ].map((f) => (
          <div
            key={f.title}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5"
          >
            <div className="text-2xl mb-2">{f.emoji}</div>
            <h3 className="font-bold mb-1">{f.title}</h3>
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {f.desc}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
