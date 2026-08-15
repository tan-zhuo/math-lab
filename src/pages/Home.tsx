import { Link } from "react-router-dom";
import { CONCEPTS, conceptById, conceptsOfStage } from "../content/registry";
import { PROBLEMS } from "../content/problems";
import { useAppStore } from "../lib/store";
import { inWrongBook, statusOfAttempt } from "../lib/problems";
import { STAGE_INFO, statusOf, type Stage } from "../lib/types";

const STAGES: Stage[] = [
  "primary",
  "junior",
  "senior",
  "university",
  "graduate",
];

/** 不按学段排、可以随时插进来玩的两条专题线 */
const SIDE_TRACKS: Stage[] = ["olympiad", "frontier"];

const STAGE_ACCENT: Record<Stage, string> = {
  primary: "from-amber-500/15 to-orange-500/5 hover:border-amber-400",
  junior: "from-emerald-500/15 to-teal-500/5 hover:border-emerald-400",
  senior: "from-sky-500/15 to-blue-500/5 hover:border-sky-400",
  university: "from-violet-500/15 to-purple-500/5 hover:border-violet-400",
  graduate: "from-rose-500/15 to-pink-500/5 hover:border-rose-400",
  olympiad: "from-orange-500/15 to-red-500/5 hover:border-orange-400",
  frontier: "from-cyan-500/15 to-teal-500/5 hover:border-cyan-400",
};

export function Home() {
  const progress = useAppStore((s) => s.progress);
  const lastVisited = useAppStore((s) => s.lastVisited);
  const bookmarks = useAppStore((s) => s.bookmarks);
  const attempts = useAppStore((s) => s.attempts);
  const solved = PROBLEMS.filter(
    (p) => statusOfAttempt(attempts[p.id]) === "solved"
  ).length;
  const wrongCount = PROBLEMS.filter((p) => inWrongBook(attempts[p.id])).length;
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
        <div className="mt-8 flex gap-3 justify-center flex-wrap">
          {lastMeta && (
            <Link
              to={`/concept/${lastMeta.id}`}
              className="px-6 py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-medium transition-colors"
            >
              继续学习：{lastMeta.title} →
            </Link>
          )}
          <Link
            to="/path"
            className="px-6 py-3 rounded-2xl border border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 font-medium transition-colors"
          >
            {lastMeta ? "看学习阶梯" : "从第 1 级开始 →"}
          </Link>
        </div>
        <p className="mt-4 text-sm text-zinc-500">
          不知道从哪开始？「学习阶梯」把 {CONCEPTS.length} 个概念排成 1 到 10
          级，一级只比上一级难一点点。
        </p>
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

      {/* 两条专题线 */}
      <section className="mt-4 grid sm:grid-cols-2 gap-4">
        {SIDE_TRACKS.map((stage) => {
          const info = STAGE_INFO[stage];
          const list = conceptsOfStage(stage);
          const mastered = list.filter(
            (c) => statusOf(progress[c.id]) === "mastered"
          ).length;
          return (
            <Link
              key={stage}
              to={`/${stage}`}
              className={`rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br ${STAGE_ACCENT[stage]} p-5 transition-colors`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold">{info.title}</h2>
                <span className="text-xs font-mono text-zinc-500">
                  {mastered}/{list.length}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {info.subtitle}
              </p>
              <p className="mt-2 text-xs text-zinc-500">
                独立专题，学到哪一级都可以随时进来玩
              </p>
            </Link>
          );
        })}
      </section>

      {/* 训练：真题 */}
      <section className="mt-4">
        <Link
          to="/train"
          className="block rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br from-indigo-500/15 to-blue-500/5 hover:border-indigo-400 p-6 transition-colors"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">训练：真题与扩展思维</h2>
              <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                理解了不等于会做。{PROBLEMS.length} 道题，从小学的鸡兔同笼一路排到 IMO 压轴题，
                每道都先要你<b>自己写</b>，再一层层解锁提示、骨架、完整解答，
                最后对着评分要点自评——做完还有一题多解、变式、推广、反问。
              </p>
            </div>
            <span className="text-sm font-mono text-zinc-500 shrink-0">
              {solved}/{PROBLEMS.length}
            </span>
          </div>
          <p className="mt-3 text-xs text-zinc-500">
            {wrongCount > 0
              ? `错题本里有 ${wrongCount} 道等着重做`
              : "小学 · 初中 · 数学分析 · 高等代数 · IMO 与 Putnam"}
          </p>
        </Link>
      </section>

      {/* 收藏的概念 */}
      {bookmarkedConcepts.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg font-bold mb-4">我的收藏</h2>
          <div className="flex flex-wrap gap-2">
            {bookmarkedConcepts.map((c) => (
              <Link
                key={c.id}
                to={`/concept/${c.id}`}
                className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm hover:border-indigo-400 transition-colors"
              >
                <span className="text-zinc-400 mr-1.5">
                  {STAGE_INFO[c.stage].title}
                </span>
                {c.title}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 为什么要培养数学感觉 */}
      <section className="mt-16 grid sm:grid-cols-3 gap-4 text-sm">
        {[
          {
            title: "先看见，再计算",
            desc: "每个概念都有可以拖动的可视化。公式是最后一步，不是第一步。",
          },
          {
            title: "读完就练，练完再想",
            desc: `${CONCEPTS.length} 个概念建立直觉，${PROBLEMS.length} 道真题逼你动笔——每道题后面还有变式与推广。`,
          },
          {
            title: "无需注册，数据在本地",
            desc: "打开即用。进度只存在你的浏览器里，分享链接给任何人都能直接玩。",
          },
        ].map((f) => (
          <div
            key={f.title}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5"
          >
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
