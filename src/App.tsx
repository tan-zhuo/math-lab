import { useEffect, useState } from "react";
import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import { Home } from "./pages/Home";
import { StagePage } from "./pages/StagePage";
import { SettingsPage } from "./pages/SettingsPage";
import { LabPage } from "./pages/LabPage";
import { LadderPage } from "./pages/LadderPage";
import { ConceptPage } from "./components/ConceptPage";
import { SearchDialog } from "./components/SearchDialog";
import { useAppStore } from "./lib/store";

const NAV = [
  { to: "/path", label: "学习阶梯" },
  { to: "/primary", label: "小学" },
  { to: "/junior", label: "初中" },
  { to: "/senior", label: "高中" },
  { to: "/university", label: "大学" },
  { to: "/graduate", label: "研究生" },
  { to: "/olympiad", label: "奥数" },
  { to: "/frontier", label: "前沿" },
];

export default function App() {
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  // 全局快捷键：/ 打开搜索
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (/INPUT|TEXTAREA|SELECT/.test(target.tagName)) return;
      if (e.key === "/") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => setSearchOpen(false), [location]);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/80 backdrop-blur">
        <nav className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-1">
          <NavLink to="/" className="font-bold text-lg mr-4 shrink-0">
            Math Lab
          </NavLink>
          <div className="flex gap-1 overflow-x-auto">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-sm transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-medium"
                      : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800"
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-1">
            <button
              onClick={() => setSearchOpen(true)}
              className="px-3 py-1.5 rounded-lg text-sm text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
              title="搜索（快捷键 /）"
            >
              搜索
            </button>
            <button
              onClick={toggleTheme}
              className="px-2.5 py-1.5 rounded-lg text-sm text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
              title="切换主题"
            >
              {theme === "dark" ? "浅色" : "深色"}
            </button>
            <NavLink
              to="/settings"
              className="px-2.5 py-1.5 rounded-lg text-sm text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
              title="设置"
            >
              设置
            </NavLink>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/path" element={<LadderPage />} />
          <Route path="/primary" element={<StagePage stage="primary" />} />
          <Route path="/junior" element={<StagePage stage="junior" />} />
          <Route path="/senior" element={<StagePage stage="senior" />} />
          <Route path="/university" element={<StagePage stage="university" />} />
          <Route
            path="/university/:subPath"
            element={<StagePage stage="university" />}
          />
          <Route path="/graduate" element={<StagePage stage="graduate" />} />
          <Route
            path="/graduate/:subPath"
            element={<StagePage stage="graduate" />}
          />
          <Route path="/olympiad" element={<StagePage stage="olympiad" />} />
          <Route path="/frontier" element={<StagePage stage="frontier" />} />
          <Route path="/concept/:id" element={<ConceptPage />} />
          <Route path="/lab/:id" element={<LabPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>

      <footer className="border-t border-zinc-200 dark:border-zinc-800 py-6 text-center text-xs text-zinc-500">
        Math Lab · 数学直觉实验室 · 所有数据仅保存在本地浏览器
      </footer>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
