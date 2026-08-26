import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Home } from "./pages/Home";
import { StagePage } from "./pages/StagePage";
import { SettingsPage } from "./pages/SettingsPage";
import { LabPage } from "./pages/LabPage";
import { LadderPage } from "./pages/LadderPage";
import { TrainPage } from "./pages/TrainPage";
import { ProblemPage } from "./pages/ProblemPage";
import { ConceptPage } from "./components/ConceptPage";
import { SearchDialog } from "./components/SearchDialog";
import { Header } from "./components/Header";
import { GithubIcon, GlobeIcon } from "./components/ui/icons";
import { useAppStore } from "./lib/store";
import { VercelAnalytics } from "./lib/analytics";

export default function App() {
  const theme = useAppStore((s) => s.theme);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  // 应用主题；选了「跟随系统」就监听系统变化
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const apply = () => {
      const dark = theme === "system" ? !mq.matches : theme === "dark";
      document.documentElement.classList.toggle("dark", dark);
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", dark ? "#09090b" : "#fafafa");
    };
    apply();
    if (theme !== "system") return;
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);

  // 全局快捷键：/ 或 Cmd/Ctrl+K 打开搜索
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = /INPUT|TEXTAREA|SELECT/.test(target.tagName);
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "/" && !typing) {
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
      <Header onOpenSearch={() => setSearchOpen(true)} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/path" element={<LadderPage />} />
          <Route path="/train" element={<TrainPage />} />
          <Route path="/train/:id" element={<ProblemPage />} />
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

      <footer className="border-t border-zinc-200 dark:border-zinc-800 py-8 text-center text-xs text-zinc-500">
        <div className="flex items-center justify-center gap-5 flex-wrap mb-3">
          <a
            href="https://tanzhuo.xyz"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-indigo-500 transition-colors"
          >
            <GlobeIcon className="w-4 h-4" />
            作者博客 tanzhuo.xyz
          </a>
          <a
            href="https://github.com/tan-zhuo/math-lab"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-indigo-500 transition-colors"
          >
            <GithubIcon className="w-4 h-4" />
            开源代码 GitHub
          </a>
        </div>
        <p>Math Lab · 数学直觉实验室 · 所有数据仅保存在本地浏览器</p>
      </footer>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* 流量监控：只在生产构建里加载，本地开发不打点 */}
      {import.meta.env.PROD && <VercelAnalytics />}
    </div>
  );
}
