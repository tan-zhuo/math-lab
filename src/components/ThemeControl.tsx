import { useAppStore, type ThemeSetting } from "../lib/store";
import { MonitorIcon, MoonIcon, SunIcon } from "./ui/icons";

const OPTIONS: { value: ThemeSetting; label: string; Icon: typeof SunIcon }[] = [
  { value: "light", label: "浅色", Icon: SunIcon },
  { value: "dark", label: "深色", Icon: MoonIcon },
  { value: "system", label: "跟随系统", Icon: MonitorIcon },
];

/** 顶栏用：一个按钮循环切换，图标显示当前选择 */
export function ThemeButton({ className = "" }: { className?: string }) {
  const theme = useAppStore((s) => s.theme);
  const cycleTheme = useAppStore((s) => s.cycleTheme);
  const current = OPTIONS.find((o) => o.value === theme) ?? OPTIONS[1];
  const next =
    OPTIONS[(OPTIONS.findIndex((o) => o.value === current.value) + 1) % 3];

  return (
    <button
      onClick={cycleTheme}
      title={`主题：${current.label}（点击切到${next.label}）`}
      aria-label={`主题：${current.label}，点击切到${next.label}`}
      className={`grid place-items-center w-9 h-9 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-colors ${className}`}
    >
      <current.Icon />
    </button>
  );
}

/** 设置页用：三选一，选项和当前状态都一目了然 */
export function ThemeSegmented() {
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);

  return (
    <div className="inline-flex gap-1 p-1 rounded-2xl bg-zinc-200/60 dark:bg-zinc-800/60">
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          onClick={() => setTheme(value)}
          aria-pressed={theme === value}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm transition-colors ${
            theme === value
              ? "bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 font-medium shadow-sm"
              : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
          }`}
        >
          <Icon />
          {label}
        </button>
      ))}
    </div>
  );
}
