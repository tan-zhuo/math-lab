import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  PROBLEM_ORDER,
  loadProblemBody,
  problemById,
} from "../content/problems";
import { conceptById } from "../content/registry";
import { useAppStore } from "../lib/store";
import {
  DIFFICULTY_NOTE,
  OUTCOME_INFO,
  TRACK_INFO,
  TRUST_LABEL,
  rubricTotal,
  type Extension,
  type Outcome,
  type ProblemBody,
  type Track,
} from "../lib/problems";
import { SourceBadge, Stars } from "../components/problem/bits";

/** 解答的三层解锁：0 什么都不给 / 1 提示 / 2 思路骨架 / 3 完整解答 */
type Layer = 0 | 1 | 2 | 3;

const EXT_CLS: Record<Extension["kind"], string> = {
  多解: "border-sky-400/50 bg-sky-500/5",
  变式: "border-violet-400/50 bg-violet-500/5",
  推广: "border-emerald-400/50 bg-emerald-500/5",
  反问: "border-amber-400/50 bg-amber-500/5",
  陷阱: "border-rose-400/50 bg-rose-500/5",
  关键直觉: "border-indigo-400/50 bg-indigo-500/5",
};

const EXT_TAG_CLS: Record<Extension["kind"], string> = {
  多解: "bg-sky-500/15 text-sky-700 dark:text-sky-400",
  变式: "bg-violet-500/15 text-violet-700 dark:text-violet-400",
  推广: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  反问: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  陷阱: "bg-rose-500/15 text-rose-700 dark:text-rose-400",
  关键直觉: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400",
};

/** 「先自己写」这一段的文案按训练线换口吻——不能对小学生说「数学专业的训练」。 */
const DRAFT_COPY: Record<Track, string> = {
  primary:
    "先别翻答案，在这里写写看。哪怕只写「我想先画个图」「我打算先假设全是鸡」，也算想过了。想错了完全没关系，下面的提示会一层一层给你。",
  junior:
    "先自己动笔。写下你打算怎么设未知数、打算用哪个公式、或者卡在哪一步——想清楚「我要往哪走」比直接看答案有用得多。下面的解答分三层，慢慢来。",
  undergrad:
    "数学专业的训练在笔尖上，不在眼睛上。哪怕只写下「我打算反证」「我想构造一个……」，也比直接翻答案强得多——下面的解答会一层一层给，先把你想到的写在这里。",
  olympiad:
    "竞赛题的价值全在「自己撞墙」的那半小时。先写下你试过的方向、失败的构造、注意到的特殊情形——这些草稿比最后的解答更值钱。",
};

const PLACEHOLDER: Record<Track, string> = {
  primary: "在这里写你的想法、算式，或者画图的思路……",
  junior: "在这里写你的解题过程：怎么设、怎么列式、卡在哪……",
  undergrad: "在这里写你的解答思路、构造、反例、卡住的地方……",
  olympiad: "在这里写你试过的方向、构造、特殊情形、卡住的地方……",
};

const NUDGE: Record<Track, string> = {
  primary: "上面还一个字都没写呢。先自己想一想，想不出来再往下点。",
  junior: "上面一个字都还没写。先动笔试试，哪怕只写出第一步。",
  undergrad: "上面一个字都还没写。真的想过了吗？想过了就往下点。",
  olympiad: "上面一个字都还没写。竞赛题直接看解答，等于没做。",
};

export function ProblemPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const meta = id ? problemById.get(id) : undefined;

  const [body, setBody] = useState<ProblemBody | null>(null);
  const [loading, setLoading] = useState(true);
  const [layer, setLayer] = useState<Layer>(0);
  const [showExt, setShowExt] = useState(false);

  const attempt = useAppStore((s) => (id ? s.attempts[id] : undefined));
  const setDraft = useAppStore((s) => s.setDraft);
  const toggleRubric = useAppStore((s) => s.toggleRubric);
  const setOutcome = useAppStore((s) => s.setOutcome);
  const toggleFlag = useAppStore((s) => s.toggleFlag);
  const clearAttempt = useAppStore((s) => s.clearAttempt);

  // 换题时重置解锁层级并回到顶部
  useEffect(() => {
    setLayer(0);
    setShowExt(false);
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    let alive = true;
    if (!meta) {
      setLoading(false);
      return;
    }
    setLoading(true);
    loadProblemBody(meta).then((b) => {
      if (alive) {
        setBody(b);
        setLoading(false);
      }
    });
    return () => {
      alive = false;
    };
  }, [meta]);

  const idx = useMemo(
    () => (meta ? PROBLEM_ORDER.findIndex((p) => p.id === meta.id) : -1),
    [meta]
  );

  if (!meta) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-zinc-500">
        没有找到这道题。
        <Link to="/train" className="text-indigo-500 ml-2">
          回到题库
        </Link>
      </div>
    );
  }

  const draft = attempt?.draft ?? "";
  const hasDraft = draft.trim().length > 0;
  const checked = attempt?.checked ?? [];
  const total = body ? rubricTotal(body.rubric) : 0;
  const got = body
    ? checked.reduce((s, i) => s + (body.rubric[i]?.pts ?? 0), 0)
    : 0;

  const prev = idx > 0 ? PROBLEM_ORDER[idx - 1] : null;
  const next = idx >= 0 && idx < PROBLEM_ORDER.length - 1 ? PROBLEM_ORDER[idx + 1] : null;

  return (
    <div className="max-w-3xl mx-auto px-4 pb-24 pt-8">
      {/* ── 题头 ────────────────────────────── */}
      <Link
        to="/train"
        className="text-sm text-zinc-500 hover:text-indigo-500 transition-colors"
      >
        ← 题库
      </Link>

      <div className="mt-3 flex items-start gap-4 flex-wrap">
        <h1 className="text-2xl font-bold leading-snug flex-1 min-w-0">
          {meta.title}
        </h1>
        <Stars n={meta.difficulty} />
      </div>

      <div className="mt-3 flex items-center gap-2 flex-wrap">
        <SourceBadge source={meta.source} />
        <span className="text-xs text-zinc-500">
          {meta.subject} · {meta.topic}
        </span>
        {meta.tags.map((t) => (
          <span
            key={t}
            className="text-xs px-2 py-0.5 rounded-lg bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
          >
            {t}
          </span>
        ))}
      </div>

      <p className="mt-2 text-xs text-zinc-500">
        {TRACK_INFO[meta.track].title}线 · {DIFFICULTY_NOTE}
      </p>

      <p className="mt-1 text-xs text-zinc-500">
        出处可信度：{TRUST_LABEL[meta.source.trust]}
        {meta.source.trust !== "classic" &&
          "。题面为标准表述的中文重写，正式引用请对照原卷。"}
      </p>

      {loading && (
        <div className="py-20 text-center text-zinc-500 animate-pulse">加载中…</div>
      )}

      {!loading && !body && (
        <div className="py-20 text-center text-zinc-500">这道题还没写正文。</div>
      )}

      {body && (
        <>
          {/* ── 题面 ──────────────────────────── */}
          <div className="mt-6 rounded-2xl border-2 border-zinc-300 dark:border-zinc-700 p-5 leading-relaxed">
            <p className="text-xs font-medium text-zinc-500 mb-3">题目</p>
            <div className="space-y-3">{body.statement}</div>
          </div>

          {/* ── 自己写 ─────────────────────────── */}
          <section className="mt-8">
            <div className="flex items-baseline justify-between gap-3 flex-wrap mb-3">
              <h2 className="text-lg font-bold">先自己写</h2>
              <span className="text-xs text-zinc-500">
                自动保存在本地浏览器 · {draft.length} 字
              </span>
            </div>
            <p className="text-sm text-zinc-500 mb-3">{DRAFT_COPY[meta.track]}</p>
            <textarea
              value={draft}
              onChange={(e) => setDraft(meta.id, e.target.value)}
              rows={8}
              spellCheck={false}
              placeholder={PLACEHOLDER[meta.track]}
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-4 text-sm leading-relaxed font-mono resize-y focus:outline-none focus:border-indigo-400 transition-colors"
            />
          </section>

          {/* ── 分层解答 ───────────────────────── */}
          <section className="mt-8">
            <h2 className="text-lg font-bold mb-3">卡住了就往下走一层</h2>

            {!hasDraft && layer === 0 && (
              <p className="text-sm text-amber-700 dark:text-amber-400 mb-3">
                {NUDGE[meta.track]}
              </p>
            )}

            <div className="space-y-3">
              <LayerBlock
                open={layer >= 1}
                onOpen={() => setLayer(1)}
                label="第 1 层 · 一句话方向"
                desc="只给一个方向，不给结构"
              >
                {body.hint}
              </LayerBlock>

              <LayerBlock
                open={layer >= 2}
                onOpen={() => setLayer(2)}
                label="第 2 层 · 思路骨架"
                desc="证明的骨骼，细节留给你"
                disabled={layer < 1}
              >
                {body.skeleton}
              </LayerBlock>

              <LayerBlock
                open={layer >= 3}
                onOpen={() => setLayer(3)}
                label="第 3 层 · 完整解答"
                desc="可以直接写上考卷的版本"
                disabled={layer < 2}
              >
                {body.solution}
              </LayerBlock>
            </div>
          </section>

          {/* ── 自评 ──────────────────────────── */}
          {layer >= 3 && (
            <section className="mt-8">
              <div className="flex items-baseline justify-between gap-3 flex-wrap mb-3">
                <h2 className="text-lg font-bold">对着评分要点给自己打分</h2>
                <span className="text-sm font-mono">
                  <span
                    className={
                      got === total
                        ? "text-emerald-600 dark:text-emerald-400"
                        : got >= total / 2
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-rose-600 dark:text-rose-400"
                    }
                  >
                    {got}
                  </span>
                  <span className="text-zinc-500"> / {total} 分</span>
                </span>
              </div>
              <p className="text-sm text-zinc-500 mb-3">
                照着你自己写的那份，逐条勾。这些是阅卷真正看的点——
                「想到了」和「写出来了」之间的差距，就在这张表上。
              </p>
              <div className="space-y-2">
                {body.rubric.map((r, i) => {
                  const on = checked.includes(i);
                  return (
                    <button
                      key={i}
                      onClick={() => toggleRubric(meta.id, i)}
                      className={`flex w-full text-left gap-3 items-start px-3.5 py-2.5 rounded-xl border text-sm transition-colors ${
                        on
                          ? "border-emerald-500 bg-emerald-500/10"
                          : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`mt-0.5 grid place-items-center w-5 h-5 rounded shrink-0 border text-xs ${
                          on
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-zinc-300 dark:border-zinc-600"
                        }`}
                      >
                        {on ? "✓" : ""}
                      </span>
                      <span className="flex-1">{r.text}</span>
                      <span className="font-mono text-xs text-zinc-500 shrink-0 mt-0.5">
                        {r.pts} 分
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5">
                <p className="text-sm font-medium mb-2">这道题对你来说是——</p>
                <div className="flex gap-2 flex-wrap">
                  {(Object.keys(OUTCOME_INFO) as Outcome[]).map((o) => {
                    const on = attempt?.outcome === o;
                    return (
                      <button
                        key={o}
                        onClick={() => setOutcome(meta.id, on ? null : o)}
                        className={`px-3.5 py-2 rounded-xl border text-sm transition-colors ${
                          on
                            ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-medium"
                            : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
                        }`}
                      >
                        {OUTCOME_INFO[o].label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-zinc-500">
                  选「半懂」或「没做出来」会自动进错题本。
                </p>
              </div>
            </section>
          )}

          {/* ── 扩展思维 ───────────────────────── */}
          <section className="mt-10">
            <div className="flex items-baseline justify-between gap-3 flex-wrap mb-3">
              <h2 className="text-lg font-bold">扩展思维</h2>
              {!showExt && (
                <button
                  onClick={() => setShowExt(true)}
                  className="text-sm px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
                >
                  展开 {body.extensions.length} 条
                </button>
              )}
            </div>
            <p className="text-sm text-zinc-500 mb-3">
              一道题真正的价值不在答案，在「这个手法还能用在哪、条件去掉会怎样、
              反过来还成立吗」。做完再想一遍这几条，这道题才算吃透。
            </p>
            {showExt && (
              <div className="space-y-3">
                {body.extensions.map((e, i) => (
                  <div
                    key={i}
                    className={`rounded-xl border p-4 ${EXT_CLS[e.kind]}`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`text-xs px-2 py-0.5 rounded font-medium ${EXT_TAG_CLS[e.kind]}`}
                      >
                        {e.kind}
                      </span>
                      <span className="font-medium text-sm">{e.title}</span>
                    </div>
                    <div className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 space-y-2">
                      {e.body}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* ── 关联概念 ───────────────────────── */}
          {meta.concepts.length > 0 && (
            <section className="mt-10">
              <h2 className="text-lg font-bold mb-3">这道题用到的概念</h2>
              <div className="flex gap-2 flex-wrap">
                {meta.concepts.map((cid) => {
                  const c = conceptById.get(cid);
                  if (!c) return null;
                  return (
                    <Link
                      key={cid}
                      to={`/concept/${cid}`}
                      className="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-sm hover:border-indigo-400 transition-colors"
                    >
                      {c.title}
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* ── 底部操作 ───────────────────────── */}
          <div className="mt-10 pt-6 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-3 flex-wrap">
            <button
              onClick={() => toggleFlag(meta.id)}
              className={`px-3.5 py-2 rounded-xl border text-sm transition-colors ${
                attempt?.flagged
                  ? "border-rose-400 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                  : "border-zinc-200 dark:border-zinc-800 hover:border-rose-400"
              }`}
            >
              {attempt?.flagged ? "已在错题本" : "加入错题本"}
            </button>
            {attempt && (
              <button
                onClick={() => {
                  clearAttempt(meta.id);
                  setLayer(0);
                }}
                className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-500 hover:border-zinc-400 transition-colors"
              >
                清空这道题的记录
              </button>
            )}
          </div>

          <div className="mt-6 flex justify-between gap-3">
            {prev ? (
              <button
                onClick={() => navigate(`/train/${prev.id}`)}
                className="text-left text-sm px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-indigo-400 transition-colors max-w-[48%]"
              >
                <span className="block text-xs text-zinc-500">← 上一题</span>
                <span className="block truncate">{prev.title}</span>
              </button>
            ) : (
              <span />
            )}
            {next && (
              <button
                onClick={() => navigate(`/train/${next.id}`)}
                className="text-right text-sm px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-indigo-400 transition-colors max-w-[48%] ml-auto"
              >
                <span className="block text-xs text-zinc-500">下一题 →</span>
                <span className="block truncate">{next.title}</span>
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/** 一层解答：没解锁时只显示一个按钮，解锁后展开内容 */
function LayerBlock({
  open,
  onOpen,
  label,
  desc,
  disabled = false,
  children,
}: {
  open: boolean;
  onOpen: () => void;
  label: string;
  desc: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  if (!open) {
    return (
      <button
        onClick={onOpen}
        disabled={disabled}
        className={`w-full text-left px-4 py-3 rounded-xl border border-dashed transition-colors ${
          disabled
            ? "border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed"
            : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 hover:bg-indigo-500/5"
        }`}
      >
        <span className="font-medium text-sm">{label}</span>
        <span className="block text-xs text-zinc-500 mt-0.5">
          {disabled ? "先看上一层" : desc}
        </span>
      </button>
    );
  }
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100/50 dark:bg-zinc-900/50 p-4">
      <p className="text-xs font-medium text-zinc-500 mb-2">{label}</p>
      <div className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 space-y-3">
        {children}
      </div>
    </div>
  );
}
