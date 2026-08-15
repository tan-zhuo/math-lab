import { Suspense, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { conceptById, conceptComponent, ORDERED } from "../content/registry";
import { problemsForConcept } from "../content/problems";
import { ProblemCard } from "./problem/bits";
import { levelOf, plainOf } from "../content/ladder";
import { useAppStore } from "../lib/store";
import { STAGE_INFO, SUBPATH_TITLES, type MasteryLevel } from "../lib/types";

const LEVEL_LABELS: { level: MasteryLevel; label: string }[] = [
  { level: 1, label: "了解" },
  { level: 2, label: "有感觉" },
  { level: 3, label: "掌握" },
];

export function ConceptPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const meta = id ? conceptById.get(id) : undefined;
  const markVisited = useAppStore((s) => s.markVisited);
  const setLevel = useAppStore((s) => s.setLevel);
  const level = useAppStore((s) => (id ? s.progress[id]?.level ?? 0 : 0));
  const bookmarked = useAppStore((s) => !!id && s.bookmarks.includes(id));
  const toggleBookmark = useAppStore((s) => s.toggleBookmark);

  useEffect(() => {
    if (meta) {
      markVisited(meta.id);
      window.scrollTo(0, 0);
    }
  }, [meta, markVisited]);

  // 键盘快捷键：← / → 切换概念，1/2/3 标记掌握程度，b 收藏
  useEffect(() => {
    if (!meta) return;
    const idx = ORDERED.findIndex((c) => c.id === meta.id);
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (/INPUT|TEXTAREA|SELECT/.test(target.tagName)) return;
      if (e.key === "ArrowLeft" && idx > 0)
        navigate(`/concept/${ORDERED[idx - 1].id}`);
      else if (e.key === "ArrowRight" && idx < ORDERED.length - 1)
        navigate(`/concept/${ORDERED[idx + 1].id}`);
      else if (["1", "2", "3"].includes(e.key))
        setLevel(meta.id, Number(e.key) as MasteryLevel);
      else if (e.key === "b") toggleBookmark(meta.id);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [meta, navigate, setLevel, toggleBookmark]);

  if (!meta) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-zinc-500">
        没有找到这个概念。
        <Link to="/" className="text-indigo-500 ml-2">返回首页</Link>
      </div>
    );
  }

  const Body = conceptComponent(meta);
  const stage = STAGE_INFO[meta.stage];
  const plain = plainOf(meta.id);
  const idx = ORDERED.findIndex((c) => c.id === meta.id);
  const prev = idx > 0 ? ORDERED[idx - 1] : null;
  const next = idx < ORDERED.length - 1 ? ORDERED[idx + 1] : null;
  const deps = meta.dependsOn
    .map((d) => conceptById.get(d))
    .filter((d) => d !== undefined);

  return (
    <article className="max-w-3xl mx-auto px-4 pb-24">
      {/* 页眉 */}
      <header className="pt-10 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2 text-sm text-zinc-500 mb-3">
          <Link
            to={`/${meta.stage}`}
            className="hover:text-indigo-500 transition-colors"
          >
            {stage.title}
          </Link>
          {meta.subPath && (
            <>
              <span>/</span>
              <span>{SUBPATH_TITLES[meta.subPath] ?? meta.subPath}</span>
            </>
          )}
          <button
            onClick={() => toggleBookmark(meta.id)}
            className={`ml-auto text-xs px-2.5 py-1 rounded-lg border transition-colors ${
              bookmarked
                ? "border-indigo-400 text-indigo-600 dark:text-indigo-400 bg-indigo-500/10"
                : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400"
            }`}
            title="收藏（快捷键 b）"
          >
            {bookmarked ? "已收藏" : "收藏"}
          </button>
        </div>
        <div className="flex items-start gap-3">
          <h1 className="text-3xl font-bold mb-3 flex-1">{meta.title}</h1>
          <Link
            to="/path"
            title="在学习阶梯里的位置"
            className="shrink-0 mt-1.5 text-xs px-2 py-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-indigo-500 transition-colors"
          >
            难度 {levelOf(meta.id)} / 10
          </Link>
        </div>
        <p className="text-lg text-indigo-600 dark:text-indigo-400 leading-relaxed">
          「{meta.essence}」
        </p>
        {plain && (
          <div className="mt-4 rounded-2xl border border-emerald-300/50 dark:border-emerald-500/25 bg-emerald-500/5 px-5 py-4">
            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1.5">
              先用大白话说一遍
            </p>
            <p className="text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
              {plain}
            </p>
          </div>
        )}
        {deps.length > 0 && (
          <p className="mt-3 text-sm text-zinc-500">
            建议先看：
            {deps.map((d, i) => (
              <span key={d.id}>
                {i > 0 && "、"}
                <Link
                  to={`/concept/${d.id}`}
                  className="text-indigo-500 hover:underline"
                >
                  {d.title}
                </Link>
              </span>
            ))}
          </p>
        )}
      </header>

      {/* 内容主体 */}
      {Body ? (
        <Suspense
          fallback={
            <div className="py-20 text-center text-zinc-500 animate-pulse">
              加载中…
            </div>
          }
        >
          <Body />
        </Suspense>
      ) : (
        <div className="py-20 text-center text-zinc-500">
          这个概念的内容正在建设中
        </div>
      )}

      {/* 相关真题 */}
      <RelatedProblems conceptId={meta.id} />

      {/* 掌握标记 */}
      <div className="mt-12 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
        <p className="text-sm text-zinc-500 mb-3">
          你对这个概念的感觉如何？（快捷键 1 / 2 / 3）
        </p>
        <div className="flex gap-2 flex-wrap">
          {LEVEL_LABELS.map(({ level: l, label }) => (
            <button
              key={l}
              onClick={() => setLevel(meta.id, level === l ? 0 : l)}
              className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                level === l
                  ? "bg-indigo-500 border-indigo-500 text-white"
                  : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 上一个 / 下一个 */}
      <nav className="mt-8 flex gap-3">
        {prev && (
          <Link
            to={`/concept/${prev.id}`}
            className="flex-1 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 hover:border-indigo-400 transition-colors"
          >
            <div className="text-xs text-zinc-500 mb-1">← 上一个</div>
            <div className="text-sm font-medium">{prev.title}</div>
          </Link>
        )}
        {next && (
          <Link
            to={`/concept/${next.id}`}
            className="flex-1 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 text-right hover:border-indigo-400 transition-colors"
          >
            <div className="text-xs text-zinc-500 mb-1">下一个 →</div>
            <div className="text-sm font-medium">{next.title}</div>
          </Link>
        )}
      </nav>
    </article>
  );
}

/** 概念页底部的「拿这个概念去做题」入口 */
function RelatedProblems({ conceptId }: { conceptId: string }) {
  const attempts = useAppStore((s) => s.attempts);
  const list = problemsForConcept(conceptId);
  if (list.length === 0) return null;
  return (
    <section className="mt-12">
      <h2 className="text-xl font-bold mb-2 flex items-center gap-2.5">
        <span
          aria-hidden
          className="inline-block w-1 h-5 rounded-full bg-indigo-500"
        />
        拿这个概念去做题
      </h2>
      <p className="text-sm text-zinc-500 mb-4">
        理解了不等于会做。下面 {list.length} 道题要用到这一页的东西——
        每道都要求你先自己写，再一层层解锁解答。
      </p>
      <div className="space-y-2.5">
        {list.map((p) => (
          <ProblemCard key={p.id} meta={p} attempt={attempts[p.id]} />
        ))}
      </div>
    </section>
  );
}
