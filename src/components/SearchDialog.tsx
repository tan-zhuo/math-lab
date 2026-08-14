import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CONCEPTS } from "../content/registry";
import { STAGE_INFO } from "../lib/types";

/** 全局搜索弹窗（快捷键 / 打开），按标题、本质、关键词匹配。 */
export function SearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CONCEPTS.slice(0, 8);
    return CONCEPTS.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.essence.toLowerCase().includes(q) ||
        c.keywords.some((k) => k.toLowerCase().includes(q))
    ).slice(0, 10);
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => setActive(0), [results.length]);

  if (!open) return null;

  const go = (id: string) => {
    onClose();
    navigate(`/concept/${id}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-[15vh] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") onClose();
            else if (e.key === "ArrowDown")
              setActive((a) => Math.min(a + 1, results.length - 1));
            else if (e.key === "ArrowUp") setActive((a) => Math.max(a - 1, 0));
            else if (e.key === "Enter" && results[active]) go(results[active].id);
          }}
          placeholder="搜索概念：向量、分数、导数…"
          className="w-full px-5 py-4 bg-transparent outline-none text-lg border-b border-zinc-200 dark:border-zinc-800"
        />
        <ul className="max-h-80 overflow-y-auto py-2">
          {results.length === 0 && (
            <li className="px-5 py-6 text-center text-zinc-500 text-sm">
              没有匹配的概念
            </li>
          )}
          {results.map((c, i) => (
            <li key={c.id}>
              <button
                onClick={() => go(c.id)}
                onMouseEnter={() => setActive(i)}
                className={`w-full text-left px-5 py-2.5 transition-colors ${
                  i === active ? "bg-indigo-500/10" : ""
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>{STAGE_INFO[c.stage].emoji}</span>
                  <span className="font-medium">{c.title}</span>
                  <span className="ml-auto text-xs text-zinc-500">
                    {STAGE_INFO[c.stage].title}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                  {c.essence}
                </p>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
