"use client";

import { useCallback, useEffect, useRef } from "react";

const defaultClassName =
  "theme-input mt-0.5 min-h-[2.75rem] w-full resize-none overflow-hidden rounded px-2 py-1.5 text-sm leading-snug whitespace-pre-wrap break-words";

interface AutoGrowTextareaProps {
  value: string;
  onChange: (value: string) => void;
  minRows?: number;
  className?: string;
}

export function AutoGrowTextarea({
  value,
  onChange,
  minRows = 2,
  className = defaultClassName,
}: AutoGrowTextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const syncHeight = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    const minH = minRows * 22;
    let target = Math.max(el.scrollHeight, minH);
    const label = el.closest("label");
    if (label) {
      const style = getComputedStyle(label);
      const padY =
        parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const span = el.previousElementSibling as HTMLElement | null;
      const spanH = span?.offsetHeight ?? 0;
      const cellFill = label.clientHeight - padY - spanH - 4;
      if (cellFill > 0) target = Math.max(target, cellFill);
    }
    el.style.height = `${target}px`;
  }, [minRows]);

  useEffect(() => {
    syncHeight();
    const label = ref.current?.closest("label");
    if (!label) return;
    const ro = new ResizeObserver(syncHeight);
    ro.observe(label);
    return () => ro.disconnect();
  }, [value, syncHeight]);

  return (
    <textarea
      ref={ref}
      rows={minRows}
      className={className}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
