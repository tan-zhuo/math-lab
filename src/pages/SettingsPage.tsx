import { useState } from "react";
import { ThemeSegmented } from "../components/ThemeControl";
import { GithubIcon, GlobeIcon } from "../components/ui/icons";
import { useAppStore } from "../lib/store";
import { CONCEPTS } from "../content/registry";
import { PROBLEMS } from "../content/problems";
import { inWrongBook, statusOfAttempt } from "../lib/problems";
import { statusOf } from "../lib/types";

export function SettingsPage() {
  const { progress, bookmarks, attempts, resetProgress } = useAppStore();
  const [confirming, setConfirming] = useState(false);

  const mastered = CONCEPTS.filter(
    (c) => statusOf(progress[c.id]) === "mastered"
  ).length;
  const started = CONCEPTS.filter(
    (c) => statusOf(progress[c.id]) !== "not-started"
  ).length;
  const attempted = PROBLEMS.filter(
    (p) => statusOfAttempt(attempts[p.id]) !== "todo"
  ).length;
  const solvedProblems = PROBLEMS.filter(
    (p) => statusOfAttempt(attempts[p.id]) === "solved"
  ).length;
  const wrongBook = PROBLEMS.filter((p) => inWrongBook(attempts[p.id])).length;

  const exportData = () => {
    const blob = new Blob(
      [JSON.stringify({ progress, bookmarks, attempts }, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "math-lab-progress.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 pb-24 pt-12">
      <h1 className="text-3xl font-bold mb-8">设置</h1>

      <section className="space-y-6">
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5">
          <h2 className="font-bold">主题</h2>
          <p className="text-sm text-zinc-500 mt-1 mb-4">
            默认深色。选「跟随系统」后会随你的系统设置自动切换。
          </p>
          <ThemeSegmented />
        </div>

        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5">
          <h2 className="font-bold">学习数据</h2>
          <p className="text-sm text-zinc-500 mt-1">
            共 {CONCEPTS.length} 个概念 · 已开始 {started} · 已掌握 {mastered} ·
            收藏 {bookmarks.length}
          </p>
          <p className="text-sm text-zinc-500 mt-1">
            共 {PROBLEMS.length} 道题 · 已开始 {attempted} · 独立做出{" "}
            {solvedProblems} · 错题本 {wrongBook}
          </p>
          <p className="text-xs text-zinc-500 mt-2">
            导出的 JSON 里包含你为每道题写的解答草稿，换设备时可以留个底。
          </p>
          <div className="mt-4 flex gap-3 flex-wrap">
            <button
              onClick={exportData}
              className="px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 transition-colors text-sm"
            >
              导出进度 (JSON)
            </button>
            {!confirming ? (
              <button
                onClick={() => setConfirming(true)}
                className="px-4 py-2 rounded-xl border border-rose-300 dark:border-rose-500/50 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors text-sm"
              >
                重置全部进度
              </button>
            ) : (
              <span className="flex items-center gap-2 text-sm">
                确定清空所有进度？
                <button
                  onClick={() => {
                    resetProgress();
                    setConfirming(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-500 text-white"
                >
                  确定
                </button>
                <button
                  onClick={() => setConfirming(false)}
                  className="px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700"
                >
                  取消
                </button>
              </span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-300/50 dark:border-amber-500/30 bg-amber-500/5 p-5 text-sm leading-relaxed">
          <h2 className="font-bold mb-2">关于你的数据</h2>
          <p className="text-zinc-700 dark:text-zinc-300">
            Math Lab 没有服务器，也不需要登录。所有学习进度、掌握标记、收藏，
            以及你在训练页写下的<b>全部解答草稿</b>，
            <b>都仅保存在当前浏览器的本地存储（localStorage）中</b>。
            清除浏览器缓存、换浏览器或换设备都会导致进度丢失。
            重要数据请用上面的「导出进度」备份。
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 text-sm">
          <h2 className="font-bold mb-2">关于</h2>
          <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4">
            Math Lab 是一个开源的数学直觉实验室，从小学算术一路做到研究生课程，
            全部内容可交互、无需注册。欢迎提 issue、纠错或贡献新的概念页。
          </p>
          <div className="flex gap-3 flex-wrap">
            <a
              href="https://tanzhuo.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 transition-colors"
            >
              <GlobeIcon className="w-4 h-4" />
              作者博客 · tanzhuo.xyz
            </a>
            <a
              href="https://github.com/tan-zhuo/math-lab"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 transition-colors"
            >
              <GithubIcon className="w-4 h-4" />
              开源代码 · GitHub
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 text-sm">
          <h2 className="font-bold mb-2">键盘快捷键</h2>
          <ul className="space-y-1.5 text-zinc-600 dark:text-zinc-400">
            <li><kbd className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 font-mono text-xs">←</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 font-mono text-xs">→</kbd> 上一个 / 下一个概念</li>
            <li><kbd className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 font-mono text-xs">1</kbd> <kbd className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 font-mono text-xs">2</kbd> <kbd className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 font-mono text-xs">3</kbd> 标记 了解 / 有感觉 / 掌握</li>
            <li><kbd className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 font-mono text-xs">b</kbd> 收藏当前概念</li>
            <li><kbd className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 font-mono text-xs">/</kbd> 打开搜索</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
