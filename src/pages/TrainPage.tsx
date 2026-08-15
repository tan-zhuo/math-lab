import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PROBLEMS, SUBJECTS } from "../content/problems";
import { useAppStore } from "../lib/store";
import {
  DIFFICULTY_NOTE,
  TRACK_INFO,
  inWrongBook,
  statusOfAttempt,
  type Difficulty,
  type ProblemMeta,
  type Track,
} from "../lib/problems";
import { ProblemCard } from "../components/problem/bits";

type View = "all" | "wrong" | "todo";

const VIEWS: { key: View; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "todo", label: "还没做" },
  { key: "wrong", label: "错题本" },
];

export function TrainPage() {
  const navigate = useNavigate();
  const attempts = useAppStore((s) => s.attempts);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [view, setView] = useState<View>("all");
  const [track, setTrack] = useState<Track | "all">("all");
  const [subject, setSubject] = useState<string | "all">("all");
  const [topic, setTopic] = useState<string | "all">("all");
  const [maxDiff, setMaxDiff] = useState<Difficulty>(5);

  // 当前科目下可选的知识点
  const topics = useMemo(() => {
    const pool = PROBLEMS.filter(
      (p) =>
        (track === "all" || p.track === track) &&
        (subject === "all" || p.subject === subject)
    );
    return [...new Set(pool.map((p) => p.topic))];
  }, [track, subject]);

  const list = useMemo(() => {
    return PROBLEMS.filter((p) => {
      if (track !== "all" && p.track !== track) return false;
      if (subject !== "all" && p.subject !== subject) return false;
      if (topic !== "all" && p.topic !== topic) return false;
      if (p.difficulty > maxDiff) return false;
      const a = attempts[p.id];
      if (view === "wrong" && !inWrongBook(a)) return false;
      if (view === "todo" && statusOfAttempt(a) !== "todo") return false;
      return true;
    });
  }, [track, subject, topic, maxDiff, view, attempts]);

  const stats = useMemo(() => {
    let solved = 0;
    let started = 0;
    let wrong = 0;
    for (const p of PROBLEMS) {
      const a = attempts[p.id];
      const st = statusOfAttempt(a);
      if (st !== "todo") started++;
      if (st === "solved") solved++;
      if (inWrongBook(a)) wrong++;
    }
    return { solved, started, wrong, total: PROBLEMS.length };
  }, [attempts]);

  /** 从当前筛选结果里随机抽一道，优先抽还没做的 */
  const pickRandom = () => {
    const pool = list.length ? list : PROBLEMS;
    const fresh = pool.filter((p) => statusOfAttempt(attempts[p.id]) === "todo");
    const from = fresh.length ? fresh : pool;
    const p = from[Math.floor(Math.random() * from.length)];
    if (p) navigate(`/train/${p.id}`);
  };

  // 按科目分组展示
  const grouped = useMemo(() => {
    const m = new Map<string, ProblemMeta[]>();
    for (const p of list) {
      const arr = m.get(p.subject) ?? [];
      arr.push(p);
      m.set(p.subject, arr);
    }
    return [...m.entries()];
  }, [list]);

  return (
    <div className="max-w-4xl mx-auto px-4 pb-24 pt-10">
      <h1 className="text-3xl font-bold">训练</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400 leading-relaxed">
        理解了不等于会做。从小学的鸡兔同笼到 IMO 压轴题，
        这里的每道题都要求你<b>先自己写</b>，
        再一层一层解锁提示、骨架、完整解答，最后对着评分要点给自己打分。
        做完还有「一题多解 / 变式 / 推广 / 反问」，把一道题榨干。
      </p>

      {/* 进度条 */}
      <div className="mt-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5">
        <div className="flex items-baseline justify-between gap-3 flex-wrap">
          <p className="font-medium">
            共 {stats.total} 题 · 已开始 {stats.started} · 独立做出 {stats.solved}
          </p>
          <button
            onClick={pickRandom}
            className="px-4 py-2 rounded-xl bg-indigo-500 text-white text-sm hover:bg-indigo-600 transition-colors"
          >
            随机抽一题
          </button>
        </div>
        <div className="mt-3 h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden flex">
          <div
            className="bg-emerald-500 h-full transition-all"
            style={{ width: `${(stats.solved / stats.total) * 100}%` }}
          />
          <div
            className="bg-amber-500 h-full transition-all"
            style={{
              width: `${((stats.started - stats.solved) / stats.total) * 100}%`,
            }}
          />
        </div>
        {stats.wrong > 0 && (
          <p className="mt-2.5 text-sm text-rose-600 dark:text-rose-400">
            错题本里有 {stats.wrong} 道等着重做。
          </p>
        )}
      </div>

      {/* 筛选 */}
      <div className="mt-6 space-y-3">
        <Chips
          label=""
          value={view}
          options={VIEWS.map((v) => ({ key: v.key, label: v.label }))}
          onChange={(v) => setView(v as View)}
        />
        <Chips
          label="训练线"
          value={track}
          options={[
            { key: "all", label: "全部" },
            ...(Object.keys(TRACK_INFO) as Track[]).map((t) => ({
              key: t,
              label: TRACK_INFO[t].title,
            })),
          ]}
          onChange={(v) => {
            setTrack(v as Track | "all");
            setSubject("all");
            setTopic("all");
          }}
        />
        <Chips
          label="科目"
          value={subject}
          options={[
            { key: "all", label: "全部" },
            ...SUBJECTS.map((s) => ({ key: s, label: s })),
          ]}
          onChange={(v) => {
            setSubject(v);
            setTopic("all");
          }}
        />
        <Chips
          label="知识点"
          value={topic}
          options={[
            { key: "all", label: "全部" },
            ...topics.map((t) => ({ key: t, label: t })),
          ]}
          onChange={setTopic}
        />
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-xs font-medium text-zinc-500 w-12 shrink-0">
            难度
          </span>
          <div className="flex gap-1.5">
            {([1, 2, 3, 4, 5] as Difficulty[]).map((d) => (
              <button
                key={d}
                onClick={() => setMaxDiff(d)}
                title={`只看 ${d} 星及以下`}
                className={`px-2.5 py-1 rounded-lg border text-sm font-mono transition-colors ${
                  maxDiff === d
                    ? "border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    : "border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:border-amber-400"
                }`}
              >
                ≤{d}★
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-zinc-500 pl-[3.75rem]">{DIFFICULTY_NOTE}</p>
      </div>

      {/* 列表 */}
      <div className="mt-8 space-y-8">
        {grouped.length === 0 && (
          <p className="py-16 text-center text-zinc-500">
            {view === "wrong"
              ? "错题本是空的。做几道题，做错了会自动进来。"
              : "这个筛选下没有题目。"}
          </p>
        )}
        {grouped.map(([subj, items]) => (
          <section key={subj}>
            <h2 className="text-lg font-bold mb-3">
              {subj}
              <span className="ml-2 text-sm font-normal text-zinc-500">
                {items.length} 题
              </span>
            </h2>
            <div className="space-y-2.5">
              {items.map((p) => (
                <ProblemCard key={p.id} meta={p} attempt={attempts[p.id]} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-amber-300/50 dark:border-amber-500/30 bg-amber-500/5 p-5 text-sm leading-relaxed">
        <h2 className="font-bold mb-2">关于题目出处</h2>
        <p className="text-zinc-700 dark:text-zinc-300">
          每道题都标了出处和可信度。标「<b>出处可确认</b>」的是赛事、年份、题号都能对上的真题；
          标「<b>出处待核对</b>」的表示数学内容无误、但年份题号是凭记忆写的，正式引用前请对照原卷；
          标「<b>经典题</b>」的是流传已久、没有单一原始出处的标准题（数学分析与高等代数的核心训练题大多属于这一类）。
          所有题面都是中文重写，不是原卷影印。
        </p>
      </div>
    </div>
  );
}

function Chips({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { key: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className="text-xs font-medium text-zinc-500 w-12 shrink-0">
        {label}
      </span>
      <div className="flex gap-1.5 flex-wrap">
        {options.map((o) => (
          <button
            key={o.key}
            onClick={() => onChange(o.key)}
            className={`px-3 py-1 rounded-lg border text-sm transition-colors ${
              value === o.key
                ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-medium"
                : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-indigo-400"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
