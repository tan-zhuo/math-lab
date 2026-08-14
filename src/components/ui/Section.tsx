import type { ReactNode } from "react";

/**
 * 概念页的结构化小节。content 组件用它组织十段式内容。
 * 用法：<Section title="为什么需要它">...</Section>
 */
export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="my-10">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2.5">
        <span
          aria-hidden
          className="inline-block w-1 h-5 rounded-full bg-indigo-500"
        />
        {title}
      </h2>
      <div className="space-y-4 leading-relaxed text-zinc-700 dark:text-zinc-300">
        {children}
      </div>
    </section>
  );
}
