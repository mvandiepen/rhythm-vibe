import type { InputHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  showValue?: boolean;
  formatValue?: (value: number) => string;
}

export function Slider({
  label,
  showValue = true,
  formatValue,
  className,
  id,
  value,
  min = 0,
  max = 100,
  ...props
}: SliderProps) {
  const sliderId = id || `slider-${Math.random().toString(36).substr(2, 9)}`;
  const numericValue = typeof value === 'number' ? value : parseFloat(value as string) || 0;
  const displayValue = formatValue ? formatValue(numericValue) : numericValue.toString();

  return (
    <div className="w-full">
      {(label || showValue) && (
        <div className="flex items-center justify-between mb-2">
          {label && (
            <label
              htmlFor={sliderId}
              className="text-sm font-medium text-surface-300"
            >
              {label}
            </label>
          )}
          {showValue && (
            <span className="text-sm text-surface-400 font-mono">
              {displayValue}
            </span>
          )}
        </div>
      )}
      <input
        type="range"
        id={sliderId}
        value={value}
        min={min}
        max={max}
        className={cn(
          'w-full h-2 bg-surface-700 rounded-lg appearance-none cursor-pointer',
          'accent-primary-500',
          '[&::-webkit-slider-thumb]:appearance-none',
          '[&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4',
          '[&::-webkit-slider-thumb]:bg-primary-500 [&::-webkit-slider-thumb]:rounded-full',
          '[&::-webkit-slider-thumb]:cursor-pointer',
          '[&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-150',
          '[&::-webkit-slider-thumb]:hover:scale-110',
          className
        )}
        {...props}
      />
    </div>
  );
}
