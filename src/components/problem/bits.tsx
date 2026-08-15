import { Link } from "react-router-dom";
import {
  OUTCOME_INFO,
  TRUST_LABEL,
  statusOfAttempt,
  type Difficulty,
  type ProblemAttempt,
  type ProblemMeta,
  type ProblemSource,
} from "../../lib/problems";

/** 难度星级 */
export function Stars({ n, className = "" }: { n: Difficulty; className?: string }) {
  return (
    <span
      className={`font-mono tracking-tight text-amber-500 dark:text-amber-400 ${className}`}
      title={`难度 ${n} / 5`}
      aria-label={`难度 ${n} 星，满分 5 星`}
    >
      {"★".repeat(n)}
      <span className="text-zinc-300 dark:text-zinc-700">{"★".repeat(5 - n)}</span>
    </span>
  );
}

const TRUST_CLS: Record<ProblemSource["trust"], string> = {
  high: "border-emerald-400/50 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10",
  medium: "border-amber-400/50 text-amber-700 dark:text-amber-400 bg-amber-500/10",
  classic: "border-zinc-300 dark:border-zinc-700 text-zinc-500 bg-zinc-500/5",
};

/** 出处标签，带可信度。medium 会明确提示需要核对原卷。 */
export function SourceBadge({ source }: { source: ProblemSource }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg border text-xs ${TRUST_CLS[source.trust]}`}
      title={TRUST_LABEL[source.trust]}
    >
      {source.label}
      {source.trust === "medium" && <span className="opacity-70">· 待核对</span>}
    </span>
  );
}

/** 作答状态圆点 */
export function StatusDot({ attempt }: { attempt: ProblemAttempt | undefined }) {
  const st = statusOfAttempt(attempt);
  const map: Record<string, [string, string]> = {
    todo: ["bg-zinc-300 dark:bg-zinc-700", "未做"],
    drafting: ["bg-sky-500", "写了一半"],
    solved: ["bg-emerald-500", OUTCOME_INFO.solved.short],
    partial: ["bg-amber-500", OUTCOME_INFO.partial.short],
    failed: ["bg-rose-500", OUTCOME_INFO.failed.short],
  };
  const [cls, label] = map[st];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 shrink-0">
      <span className={`w-2 h-2 rounded-full ${cls}`} aria-hidden />
      {label}
    </span>
  );
}

/** 题库列表里的一行 */
export function ProblemCard({
  meta,
  attempt,
}: {
  meta: ProblemMeta;
  attempt: ProblemAttempt | undefined;
}) {
  return (
    <Link
      to={`/train/${meta.id}`}
      className="block rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors"
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-medium leading-snug">{meta.title}</p>
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <SourceBadge source={meta.source} />
            <span className="text-xs text-zinc-500">
              {meta.subject} · {meta.topic}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <Stars n={meta.difficulty} className="text-sm" />
          <StatusDot attempt={attempt} />
        </div>
      </div>
    </Link>
  );
}
