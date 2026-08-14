import type { ReactNode } from "react";

/**
 * 可视化容器：标题栏 + 重置按钮 + 内容区。
 * 所有交互沙盒都包在这个面板里，保证视觉统一。
 */
export function VizPanel({
  title,
  onReset,
  children,
  controls,
}: {
  title?: string;
  onReset?: () => void;
  children: ReactNode;
  /** 滑块等控件区域，渲染在可视化下方 */
  controls?: ReactNode;
}) {
  return (
    <div className="my-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm">
      {(title || onReset) && (
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800">
          <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            {title}
          </span>
          {onReset && (
            <button
              onClick={onReset}
              className="text-xs px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            >
              ↺ 重置
            </button>
          )}
        </div>
      )}
      <div>{children}</div>
      {controls && (
        <div className="px-4 py-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2.5">
          {controls}
        </div>
      )}
    </div>
  );
}
