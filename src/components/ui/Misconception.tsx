import type { ReactNode } from "react";

/** 常见误解卡片：左边是错误说法，下面是纠正与反例。 */
export function Misconception({
  wrong,
  children,
}: {
  wrong: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-rose-300/50 dark:border-rose-500/30 overflow-hidden my-3">
      <div className="px-4 py-2.5 bg-rose-500/10 text-rose-700 dark:text-rose-400 text-sm font-medium">
        ❌ 常见误解：{wrong}
      </div>
      <div className="px-4 py-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
        {children}
      </div>
    </div>
  );
}
