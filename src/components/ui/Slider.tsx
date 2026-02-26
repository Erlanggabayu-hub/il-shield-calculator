import { type InputHTMLAttributes } from "react";
import { clsx } from "clsx";

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  label?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  formatValue,
  className,
  ...props
}: SliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;
  const displayValue = formatValue ? formatValue(value) : String(value);

  return (
    <div className={clsx("space-y-2", className)}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-surface-300">
            {label}
          </label>
          <span className="text-sm font-semibold text-indigo-400 tabular-nums">
            {displayValue}
          </span>
        </div>
      )}
      <div className="relative">
        <div className="absolute top-1/2 -translate-y-1/2 left-0 h-1.5 rounded-full bg-surface-700 w-full" />
        <div
          className="absolute top-1/2 -translate-y-1/2 left-0 h-1.5 rounded-full bg-indigo-500"
          style={{ width: `${percentage}%` }}
        />
        <input
          type="range"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(Number(e.target.value))}
          className="relative w-full cursor-pointer bg-transparent z-10"
          aria-label={label}
          {...props}
        />
      </div>
    </div>
  );
}