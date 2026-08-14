import { useState, type ReactNode } from "react";

/**
 * 「自己试一试」选择题。选错给解释，可以重选。
 * 用法：
 * <Quiz
 *   question="……？"
 *   options={[
 *     { text: "A", correct: false, explain: "……" },
 *     { text: "B", correct: true, explain: "……" },
 *   ]}
 * />
 */
export interface QuizOption {
  text: ReactNode;
  correct: boolean;
  explain?: ReactNode;
}

export function Quiz({
  question,
  options,
}: {
  question: ReactNode;
  options: QuizOption[];
}) {
  const [picked, setPicked] = useState<number | null>(null);

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 my-3">
      <p className="font-medium mb-3">{question}</p>
      <div className="space-y-2">
        {options.map((opt, i) => {
          const isPicked = picked === i;
          const cls = isPicked
            ? opt.correct
              ? "border-emerald-500 bg-emerald-500/10"
              : "border-rose-500 bg-rose-500/10"
            : "border-zinc-200 dark:border-zinc-700 hover:border-indigo-400 dark:hover:border-indigo-500";
          return (
            <button
              key={i}
              onClick={() => setPicked(i)}
              className={`block w-full text-left text-sm px-3 py-2 rounded-lg border transition-colors ${cls}`}
            >
              <span className="mr-2 font-mono text-zinc-400">
                {String.fromCharCode(65 + i)}.
              </span>
              {opt.text}
              {isPicked && (
                <span
                  className={`ml-2 font-bold ${
                    opt.correct
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {opt.correct ? "✓ 对" : "✗ 不对"}
                </span>
              )}
              {isPicked && opt.explain && (
                <div className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                  {opt.explain}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
