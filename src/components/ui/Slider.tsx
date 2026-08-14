/** 带标签和数值显示的参数滑块，交互沙盒的标准控件。 */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <label className="flex items-center gap-3 text-sm select-none">
      <span className="w-24 shrink-0 text-zinc-600 dark:text-zinc-400">{label}</span>
      <input
        type="range"
        className="flex-1"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span className="w-16 shrink-0 text-right font-mono tabular-nums">
        {format ? format(value) : value}
      </span>
    </label>
  );
}
