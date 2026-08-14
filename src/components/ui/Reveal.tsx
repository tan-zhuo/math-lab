import { useState, type ReactNode } from "react";

/**
 * 引导式思考问题：先给问题，用户想过之后再点开提示/答案。
 * 用法：<Reveal question="为什么……？" hint="试着……">答案解释</Reveal>
 */
export function Reveal({
  question,
  hint,
  children,
}: {
  question: string;
  hint?: string;
  children: ReactNode;
}) {
  const [step, setStep] = useState(0); // 0 只看问题 1 看提示 2 看答案

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100/50 dark:bg-zinc-900/50 p-4 my-3">
      <p className="font-medium">🤔 {question}</p>
      {step >= 1 && hint && (
        <p className="mt-2 text-sm text-amber-700 dark:text-amber-400">
          💡 提示：{hint}
        </p>
      )}
      {step >= 2 && (
        <div className="mt-2 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
          {children}
        </div>
      )}
      <div className="mt-3 flex gap-2">
        {step < 1 && hint && (
          <button
            onClick={() => setStep(1)}
            className="text-xs px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-400 hover:bg-amber-500/25 transition-colors"
          >
            看提示
          </button>
        )}
        {step < 2 && (
          <button
            onClick={() => setStep(2)}
            className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 transition-colors"
          >
            看解释
          </button>
        )}
        {step > 0 && (
          <button
            onClick={() => setStep(0)}
            className="text-xs px-2.5 py-1 rounded-lg text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
          >
            收起
          </button>
        )}
      </div>
    </div>
  );
}
