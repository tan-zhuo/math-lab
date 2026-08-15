import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ThemeButton, ThemeSegmented } from "./ThemeControl";
import {
  CloseIcon,
  MenuIcon,
  SearchIcon,
  SettingsIcon,
  StepsIcon,
  TargetIcon,
} from "./ui/icons";

/** 学段主线 */
const STAGES = [
  { to: "/primary", label: "小学" },
  { to: "/junior", label: "初中" },
  { to: "/senior", label: "高中" },
  { to: "/university", label: "大学" },
  { to: "/graduate", label: "研究生" },
];

/** 独立专题线 */
const TRACKS = [
  { to: "/olympiad", label: "奥数" },
  { to: "/frontier", label: "前沿" },
];

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-1.5 rounded-lg text-sm transition-colors whitespace-nowrap ${
    isActive
      ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-medium"
      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
  }`;

export function Header({ onOpenSearch }: { onOpenSearch: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // 换页就收起抽屉
  useEffect(() => setMenuOpen(false), [location]);

  // 抽屉打开时锁滚动，Esc 关闭
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/85 dark:bg-zinc-950/85 backdrop-blur-md">
      <nav className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-2">
        <NavLink
          to="/"
          className="font-bold text-lg mr-1 shrink-0 hover:text-indigo-500 transition-colors"
        >
          Math Lab
        </NavLink>

        {/* 桌面导航：阶梯 | 学段 | 专题 三组，中间用分隔线区分 */}
        <div className="hidden lg:flex items-center gap-1">
          <NavLink to="/path" className={linkCls}>
            <span className="inline-flex items-center gap-1.5">
              <StepsIcon className="w-4 h-4" />
              学习阶梯
            </span>
          </NavLink>

          <NavLink to="/train" className={linkCls}>
            <span className="inline-flex items-center gap-1.5">
              <TargetIcon className="w-4 h-4" />
              训练
            </span>
          </NavLink>

          <span className="w-px h-4 bg-zinc-300 dark:bg-zinc-700 mx-1.5" />

          {STAGES.map((n) => (
            <NavLink key={n.to} to={n.to} className={linkCls}>
              {n.label}
            </NavLink>
          ))}

          <span className="w-px h-4 bg-zinc-300 dark:bg-zinc-700 mx-1.5" />

          {TRACKS.map((n) => (
            <NavLink key={n.to} to={n.to} className={linkCls}>
              {n.label}
            </NavLink>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-1">
          {/* 搜索：宽屏给一个带快捷键提示的输入框样式，窄屏只留图标 */}
          <button
            onClick={onOpenSearch}
            title="搜索概念（快捷键 /）"
            aria-label="搜索概念"
            className="hidden md:flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-500 hover:border-indigo-400 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
          >
            <SearchIcon className="w-4 h-4" />
            <span>搜索</span>
            <kbd className="ml-2 px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 font-mono text-[11px] leading-none">
              /
            </kbd>
          </button>
          <button
            onClick={onOpenSearch}
            title="搜索概念"
            aria-label="搜索概念"
            className="md:hidden grid place-items-center w-9 h-9 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-colors"
          >
            <SearchIcon />
          </button>

          <ThemeButton className="hidden sm:grid" />

          <NavLink
            to="/settings"
            title="设置"
            aria-label="设置"
            className={({ isActive }) =>
              `hidden sm:grid place-items-center w-9 h-9 rounded-xl transition-colors ${
                isActive
                  ? "text-indigo-600 dark:text-indigo-400 bg-indigo-500/15"
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
              }`
            }
          >
            <SettingsIcon />
          </NavLink>

          {/* 窄屏菜单按钮 */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "关闭菜单" : "打开菜单"}
            aria-expanded={menuOpen}
            className="lg:hidden grid place-items-center w-9 h-9 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-colors"
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {/* 窄屏抽屉：分组列出，不再横向滚动 */}
      {menuOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 top-14 z-30 bg-black/30"
            onClick={() => setMenuOpen(false)}
            aria-hidden
          />
          <div className="lg:hidden relative z-40 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 max-h-[calc(100vh-3.5rem)] overflow-y-auto">
            <div className="max-w-6xl mx-auto px-4 py-5 space-y-5">
              <NavLink
                to="/path"
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-4 py-3 rounded-xl border transition-colors ${
                    isActive
                      ? "border-indigo-400 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                      : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
                  }`
                }
              >
                <StepsIcon />
                <span className="font-medium">学习阶梯</span>
                <span className="ml-auto text-xs text-zinc-500">
                  59 个概念排成 1-10 级
                </span>
              </NavLink>

              <NavLink
                to="/train"
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-4 py-3 rounded-xl border transition-colors ${
                    isActive
                      ? "border-indigo-400 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                      : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
                  }`
                }
              >
                <TargetIcon />
                <span className="font-medium">训练</span>
                <span className="ml-auto text-xs text-zinc-500">
                  真题 · 自己写 · 自评
                </span>
              </NavLink>

              <MenuGroup title="按学段" items={STAGES} />
              <MenuGroup title="专题线" items={TRACKS} />

              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 flex-wrap">
                <ThemeSegmented />
                <NavLink
                  to="/settings"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-sm hover:border-indigo-400 transition-colors"
                >
                  <SettingsIcon className="w-4 h-4" />
                  设置
                </NavLink>
              </div>
            </div>
          </div>
        </>
      )}
    </header>
  );
}

function MenuGroup({
  title,
  items,
}: {
  title: string;
  items: { to: string; label: string }[];
}) {
  return (
    <div>
      <p className="text-xs font-medium text-zinc-500 mb-2">{title}</p>
      <div className="grid grid-cols-3 gap-2">
        {items.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            className={({ isActive }) =>
              `px-3 py-2.5 rounded-xl border text-sm text-center transition-colors ${
                isActive
                  ? "border-indigo-400 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-medium"
                  : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-400"
              }`
            }
          >
            {n.label}
          </NavLink>
        ))}
      </div>
    </div>
  );
}
